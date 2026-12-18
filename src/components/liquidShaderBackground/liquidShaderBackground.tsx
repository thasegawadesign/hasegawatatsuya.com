"use client";

import {
  backgroundRoot,
  canvasElement,
  canvasHidden,
  canvasReady,
  fallbackImageAsset,
  fallbackLayer,
} from "@/components/liquidShaderBackground/liquidShaderBackground.css";
import {
  LIQUID_FRAGMENT_SHADER,
  LIQUID_VERTEX_SHADER,
} from "@/components/liquidShaderBackground/liquidShaderGlsl";
import { bgmTempo, sampleBgmLevels } from "@/lib/bgmReactive";
import { getBlurredBackdropRect } from "@/lib/blurredBackdrop";
import { advanceRestPhase, EXHALE_END, lungVolume, sampleScrollFill } from "@/lib/breath";
import { getCanvasPixelRatio } from "@/lib/canvasPixelRatio";
import { createGlProgram, type Gl } from "@/lib/glProgram";
import { notifyLiquidBackgroundReveal } from "@/lib/liquidBackgroundReveal";
import { LIQUID_BOOT_CANVAS_ID } from "@/lib/liquidBootCanvasId";
import { subscribeLiquidShockwave } from "@/lib/liquidShockwave";
import clsx from "clsx";
import Image from "next/image";
import { startTransition, useLayoutEffect, useRef, useState } from "react";

type Vec2 = { x: number; y: number };

const MAX_FRAME_DELTA = 1 / 30;
// 吸い込み〜封印の包絡はシェーダー側（suctionVortex）が age から決めるので、ここは終了判定だけ持つ
const SHOCK_DURATION = 1.5;
// 起動直後はハイドレーションやチャンク評価で長いタスクが断続的に続く。途中で本体に切り替えると次のタスクで止まって見えるので、
// rAF が詰まらずに続くまで Worker の boot に描かせる。上限はそれでも落ち着かない環境向け。
// 引き継ぎの瞬間に拍動を打つ。読み込み直後すぎると慌ただしく、遅すぎると間延びするので、ページを開いてから一呼吸おいた所で引き継ぐ
const SMOOTH_FRAMES_TO_REVEAL = 4;
const SMOOTH_FRAME_GAP_MS = 34;
const MIN_REVEAL_AT_MS = 800;
const MAX_REVEAL_WAIT_MS = 1000;
const BREATH_REST_PERIOD_S = 6.5;
const BREATH_REST_DEPTH = 0.025;
const BREATH_SCROLL_DEPTH = -0.08;
const BREATH_SCROLL_TEMPO = 0.5;

// boot と本体は同じ絵を描いても、ドライバや精度の差で引き継ぎの瞬間にわずかに揺れる。消し切れない揺れを隠すより、
// 心臓が打ち始めたように二拍打たせて意図した動きにする。二拍目の間と強さは毎回少し揺らし、機械的に見せない
const HEARTBEAT_DURATION = 1.2;
const HEARTBEAT_ATTACK = 0.035;
const HEARTBEAT_DECAY = 7;

function heartbeatKick(age: number, at: number) {
  if (age < at) return 0;
  const s = age - at;
  // 引き継ぎの 1 枚目は boot と同じ絵にしたいので、0 から立ち上げる
  return (1 - Math.exp(-s / HEARTBEAT_ATTACK)) * Math.exp(-s * HEARTBEAT_DECAY);
}

function createHeartbeat() {
  const dubAt = 0.24 + Math.random() * 0.06;
  const dubStrength = 0.55 + Math.random() * 0.15;
  return (age: number) => heartbeatKick(age, 0) + heartbeatKick(age, dubAt) * dubStrength;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function stopLiquidBoot() {
  window.__liquidBoot?.stop();
  const boot = document.getElementById(LIQUID_BOOT_CANVAS_ID);
  // React 管理ノードは remove せず非表示に留める（再レンダーで空 canvas が復活するのを防ぐ）
  if (boot instanceof HTMLElement) boot.style.display = "none";
  delete window.__liquidBoot;
}

function bindLiquidPointer(
  mount: HTMLElement,
  pointerTarget: Vec2,
  uPointerStrength: { value: number },
) {
  const syncFromEvent = (ev: PointerEvent) => {
    const rect = mount.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const x = (ev.clientX - rect.left) / rect.width;
    const y = 1 - (ev.clientY - rect.top) / rect.height;
    pointerTarget.x = clamp01(x);
    pointerTarget.y = clamp01(y);
    uPointerStrength.value = Math.min(0.33, uPointerStrength.value + 0.052);
  };

  window.addEventListener("pointermove", syncFromEvent, { passive: true });
  window.addEventListener("pointerdown", syncFromEvent, { passive: true });

  return () => {
    window.removeEventListener("pointermove", syncFromEvent);
    window.removeEventListener("pointerdown", syncFromEvent);
  };
}

function bindLiquidShockwave(
  mount: HTMLElement,
  uShockCenter: { value: Vec2 },
  uShockAge: { value: number },
  uShockStrength: { value: number },
  isReducedMotion: () => boolean,
) {
  return subscribeLiquidShockwave((clientX, clientY) => {
    if (isReducedMotion()) return;
    const rect = mount.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const x = (clientX - rect.left) / rect.width;
    const y = 1 - (clientY - rect.top) / rect.height;
    uShockCenter.value.x = clamp01(x);
    uShockCenter.value.y = clamp01(y);
    uShockAge.value = 0;
    uShockStrength.value = 1;
  });
}

function advanceShockwave(
  uShockAge: { value: number },
  uShockStrength: { value: number },
  delta: number,
) {
  if (uShockStrength.value <= 0) return;
  uShockAge.value += delta;
  if (uShockAge.value >= SHOCK_DURATION) uShockStrength.value = 0;
}

function smoothPointerToward(current: Vec2, target: Vec2, delta: number) {
  const k = 1 - Math.exp(-delta * 3.0);
  current.x += (target.x - current.x) * k;
  current.y += (target.y - current.y) * k;
}

function decayPointerStrength(uPointerStrength: { value: number }, delta: number) {
  uPointerStrength.value *= Math.exp(-delta * 2.05);
}

function advanceBreath(
  out: { x: number; y: number },
  breath: { phase: number },
  delta: number,
  motion: number,
) {
  const fill = sampleScrollFill() * motion;
  breath.phase = advanceRestPhase(breath.phase, (delta * motion) / BREATH_REST_PERIOD_S, fill);
  const resting = BREATH_REST_DEPTH * lungVolume(breath.phase) * (1 - fill);
  out.x = (resting + BREATH_SCROLL_DEPTH * fill) * motion;
  out.y = fill;
}

function hasDrawableSize(el: HTMLElement) {
  return el.clientWidth >= 1 && el.clientHeight >= 1;
}

const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  antialias: false,
  alpha: false,
  depth: false,
  stencil: false,
  powerPreference: "high-performance",
  preserveDrawingBuffer: false,
};

const QUAD = new Float32Array([
  -1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, -1, 1, 0, 1, 1, -1, 1, 0, 1, 1, 1, 1,
]);

const BLURRED_SCALE = 0.25;
const BLURRED_EDGE_INSET_PX = 2;
const BLURRED_SCROLL_MARGIN_PX = 200;
const BLURRED_SCROLL_LEAD_FRAMES = 3;
const ATTRIBUTES = ["position", "uv"];
const BLIT_FRAGMENT_SHADER =
  "precision mediump float;uniform sampler2D uTexture;varying vec2 vUv;void main(){gl_FragColor=texture2D(uTexture,vUv);}";

function getGl(canvas: HTMLCanvasElement): Gl | null {
  try {
    return (
      canvas.getContext("webgl2", CONTEXT_ATTRIBUTES) ??
      canvas.getContext("webgl", CONTEXT_ATTRIBUTES)
    );
  } catch {
    return null;
  }
}

function createLiquidProgram(gl: Gl) {
  const program = createGlProgram(gl, LIQUID_VERTEX_SHADER, LIQUID_FRAGMENT_SHADER, ATTRIBUTES);
  const blit = createGlProgram(gl, LIQUID_VERTEX_SHADER, BLIT_FRAGMENT_SHADER, ATTRIBUTES);
  if (!program || !blit) return null;

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const location = (name: string) => gl.getUniformLocation(program, name);
  return {
    program,
    blit,
    buffer,
    texture,
    framebuffer,
    uTime: location("uTime"),
    uResolution: location("uResolution"),
    uMotion: location("uMotion"),
    uPointer: location("uPointer"),
    uPointerStrength: location("uPointerStrength"),
    uShockCenter: location("uShockCenter"),
    uShockAge: location("uShockAge"),
    uShockStrength: location("uShockStrength"),
    uBgm: location("uBgm"),
    uBgmFlash: location("uBgmFlash"),
    uBreath: location("uBreath"),
  };
}

/**
 * 最初の paint は layout の同期 boot スクリプトが担当。
 * このコンポーネントは takeover 後のループ・ポインタを担う。
 */
export default function LiquidShaderBackground() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [mainReady, setMainReady] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let disposed = false;
    let frame = 0;
    let loopStarted = false;

    const showStaticFallback = () => {
      if (disposed) return;
      stopLiquidBoot();
      document.body.style.backgroundColor = "transparent";
      startTransition(() => setUseStaticFallback(true));
      notifyLiquidBackgroundReveal();
    };

    const gl = getGl(canvas);
    let liquid = gl && createLiquidProgram(gl);
    if (!gl || !liquid) {
      showStaticFallback();
      return;
    }

    // boot と同じ位相を引き継ぐ（無い場合はリロード用にランダム）
    const uTime = { value: window.__liquidBoot?.time() ?? Math.random() * 60 };
    const uResolution = { value: { x: 1, y: 1 } };
    const uMotion = { value: 1 };
    const uPointer = { value: { x: 0.5, y: 0.5 } };
    const pointerTarget = { x: 0.5, y: 0.5 };
    const uPointerStrength = { value: 0 };
    const uShockCenter = { value: { x: 0.5, y: 0.5 } };
    const uShockAge = { value: 0 };
    const uShockStrength = { value: 0 };
    // BGM 停止中は全成分 0 で、シェーダーは BGM 反応を入れる前と同じ絵になる
    const uBgm = { value: { x: 0, y: 0, z: 0, w: 0 } };
    const uBgmFlash = { value: { x: 0.5, y: 0.5, z: 0 } };
    const uBreath = { value: { x: 0, y: 0 } };
    const breath = { phase: EXHALE_END };

    let lastScrollY = window.scrollY;
    const blurredRegion = () => {
      const scrolled = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      const rect = getBlurredBackdropRect();
      if (!rect) return null;
      const margin = BLURRED_SCROLL_MARGIN_PX + scrolled * BLURRED_SCROLL_LEAD_FRAMES;
      const { width, height } = canvas;
      const pixelRatio = width / root.clientWidth;
      const clampX = (value: number) => Math.min(width, Math.max(0, value));
      const clampY = (value: number) => Math.min(height, Math.max(0, value));
      const x0 = clampX(Math.ceil((rect.left + BLURRED_EDGE_INSET_PX) * pixelRatio));
      const x1 = clampX(Math.floor((rect.right - BLURRED_EDGE_INSET_PX) * pixelRatio));
      const top = clampY(Math.ceil((rect.top + margin) * pixelRatio));
      const bottom = clampY(Math.floor((rect.bottom - margin) * pixelRatio));
      if (x1 <= x0 || bottom <= top) return null;
      return { x0, x1, y0: height - bottom, y1: height - top };
    };

    const drawWithin = (x: number, y: number, width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      gl.scissor(x, y, width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const draw = () => {
      if (!liquid) return false;
      gl.useProgram(liquid.program);
      gl.uniform1f(liquid.uTime, uTime.value);
      gl.uniform2f(liquid.uResolution, uResolution.value.x, uResolution.value.y);
      gl.uniform1f(liquid.uMotion, uMotion.value);
      gl.uniform2f(liquid.uPointer, uPointer.value.x, uPointer.value.y);
      gl.uniform1f(liquid.uPointerStrength, uPointerStrength.value);
      gl.uniform2f(liquid.uShockCenter, uShockCenter.value.x, uShockCenter.value.y);
      gl.uniform1f(liquid.uShockAge, uShockAge.value);
      gl.uniform1f(liquid.uShockStrength, uShockStrength.value);
      gl.uniform4f(liquid.uBgm, uBgm.value.x, uBgm.value.y, uBgm.value.z, uBgm.value.w);
      gl.uniform3f(liquid.uBgmFlash, uBgmFlash.value.x, uBgmFlash.value.y, uBgmFlash.value.z);
      gl.uniform2f(liquid.uBreath, uBreath.value.x, uBreath.value.y);

      const region = blurredRegion();
      if (!region) {
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        return true;
      }

      const { width, height } = canvas;
      const { x0, x1, y0, y1 } = region;
      gl.enable(gl.SCISSOR_TEST);

      gl.bindFramebuffer(gl.FRAMEBUFFER, liquid.framebuffer);
      gl.viewport(0, 0, lowSize.width, lowSize.height);
      const scaleX = lowSize.width / width;
      const scaleY = lowSize.height / height;
      const lowX = Math.max(0, Math.floor(x0 * scaleX) - 1);
      const lowY = Math.max(0, Math.floor(y0 * scaleY) - 1);
      drawWithin(lowX, lowY, Math.ceil(x1 * scaleX) + 1 - lowX, Math.ceil(y1 * scaleY) + 1 - lowY);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      drawWithin(0, 0, x0, height);
      drawWithin(x1, 0, width - x1, height);
      drawWithin(x0, 0, x1 - x0, y0);
      drawWithin(x0, y1, x1 - x0, height - y1);

      gl.useProgram(liquid.blit);
      drawWithin(x0, y0, x1 - x0, y1 - y0);
      gl.disable(gl.SCISSOR_TEST);
      return true;
    };

    const lowSize = { width: 1, height: 1 };
    const setSize = () => {
      if (!hasDrawableSize(root)) return false;
      const w = root.clientWidth;
      const h = root.clientHeight;
      const pr = getCanvasPixelRatio();
      // 描画バッファは floor される。boot も floor した値で縦横比を出しているので揃える
      const width = Math.floor(w * pr);
      const height = Math.floor(h * pr);
      uResolution.value.x = width;
      uResolution.value.y = height;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      lowSize.width = Math.ceil(width * BLURRED_SCALE);
      lowSize.height = Math.ceil(height * BLURRED_SCALE);
      if (liquid) {
        gl.bindTexture(gl.TEXTURE_2D, liquid.texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          lowSize.width,
          lowSize.height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
      }
      return true;
    };

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      uMotion.value = mqReduce.matches ? 0 : 1;
    };
    syncMotion();
    mqReduce.addEventListener("change", syncMotion);

    const removePointer = bindLiquidPointer(root, pointerTarget, uPointerStrength);
    const removeShockwave = bindLiquidShockwave(
      root,
      uShockCenter,
      uShockAge,
      uShockStrength,
      () => mqReduce.matches,
    );
    let lastFrameAt: number | null = null;
    const frameDelta = (timestamp?: number) => {
      const now = timestamp ?? performance.now();
      const elapsed = lastFrameAt === null ? 0 : (now - lastFrameAt) / 1000;
      lastFrameAt = now;
      return Math.min(Math.max(elapsed, 0), MAX_FRAME_DELTA);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      liquid = null;
    };
    const onContextRestored = () => {
      liquid = createLiquidProgram(gl);
      if (!liquid) {
        showStaticFallback();
        return;
      }
      setSize();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const releaseGl = () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (!liquid) return;
      gl.deleteProgram(liquid.program);
      gl.deleteProgram(liquid.blit);
      gl.deleteTexture(liquid.texture);
      gl.deleteFramebuffer(liquid.framebuffer);
      gl.deleteBuffer(liquid.buffer);
      liquid = null;
    };

    const heartbeat = createHeartbeat();
    let heartbeatAge: number | null = null;

    const paint = (timestamp?: number) => {
      if (!hasDrawableSize(root)) return false;
      const motion = mqReduce.matches ? 0 : 1;
      const delta = frameDelta(timestamp);
      uTime.value += delta * motion;
      smoothPointerToward(uPointer.value, pointerTarget, delta);
      decayPointerStrength(uPointerStrength, delta);
      advanceShockwave(uShockAge, uShockStrength, delta);
      sampleBgmLevels(uBgm.value, uBgmFlash.value, delta, motion > 0);
      uTime.value += delta * motion * bgmTempo();
      advanceBreath(uBreath.value, breath, delta, motion);
      uTime.value += delta * uBreath.value.y * BREATH_SCROLL_TEMPO;
      // groove を時間の進みに足した後で重ねる（拍動で流れまで速めると、打つというより早送りに見える）
      if (heartbeatAge !== null) {
        heartbeatAge += delta;
        if (heartbeatAge >= HEARTBEAT_DURATION || motion === 0) heartbeatAge = null;
        else {
          const beat = heartbeat(heartbeatAge);
          uBgm.value.x = Math.min(1, uBgm.value.x + beat * 0.85);
          uBgm.value.w = Math.min(1, uBgm.value.w + beat * 0.9);
          uBgm.value.y = Math.min(1, uBgm.value.y + beat * 0.35);
        }
      }
      return draw();
    };

    let revealed = false;
    let smoothFrames = 0;
    let lastTick = -1;
    let firstTick = -1;
    const reveal = (timestamp: number) => {
      // boot は壁時計で進み続けているので、引き継ぐ瞬間に時刻を揃え直さないと絵が巻き戻る
      const bootTime = window.__liquidBoot?.time();
      if (bootTime !== undefined) uTime.value = bootTime;
      lastFrameAt = timestamp;
      heartbeatAge = 0;
      if (!paint(timestamp)) return;
      // boot を消す前に本体の canvas を見せる（間に body 単色が挟まないように）
      canvas.classList.add(canvasReady);
      setMainReady(true);
      stopLiquidBoot();
      notifyLiquidBackgroundReveal();
      revealed = true;
    };

    const startLoop = () => {
      if (loopStarted || disposed || document.hidden) return;
      loopStarted = true;
      const tick = (timestamp: number) => {
        if (!loopStarted || disposed) return;
        frame = requestAnimationFrame(tick);
        if (revealed) {
          paint(timestamp);
          return;
        }
        if (firstTick < 0) firstTick = timestamp;
        const gap = lastTick < 0 ? Infinity : timestamp - lastTick;
        lastTick = timestamp;
        smoothFrames = gap < SMOOTH_FRAME_GAP_MS ? smoothFrames + 1 : 0;
        // rAF の timestamp はページを開いた時刻（timeOrigin）起点
        const smooth = smoothFrames >= SMOOTH_FRAMES_TO_REVEAL;
        if (
          timestamp >= MIN_REVEAL_AT_MS &&
          (smooth || timestamp - firstTick > MAX_REVEAL_WAIT_MS)
        ) {
          reveal(timestamp);
        }
      };
      frame = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      loopStarted = false;
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // takeOver はハイドレーションの長いタスクの途中で走るので、ここでは boot を止めず、切り替えは reveal に任せる。
    // シェーダーのコンパイルは重いが、どうせ塞がっているこのタスク内（createLiquidProgram）で済んでいるので、reveal の瞬間には詰まらない
    const takeOver = () => {
      if (disposed) return false;
      if (!setSize()) return false;
      startLoop();
      return true;
    };

    let tookOver = takeOver();
    const onResize = () => {
      if (!tookOver) {
        tookOver = takeOver();
        return;
      }
      setSize();
      paint();
    };
    window.addEventListener("resize", onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(root);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisibility);
      stopLoop();
      removePointer();
      removeShockwave();
      mqReduce.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
      setUseStaticFallback(false);
      releaseGl();
    };
  }, []);

  return (
    <div ref={rootRef} className={backgroundRoot} aria-hidden>
      {useStaticFallback && (
        <div className={fallbackLayer}>
          <Image
            src="/images/bg.avif"
            alt=""
            fill
            priority
            sizes="100vw"
            className={fallbackImageAsset}
          />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={clsx(canvasElement, mainReady && canvasReady, useStaticFallback && canvasHidden)}
      />
    </div>
  );
}

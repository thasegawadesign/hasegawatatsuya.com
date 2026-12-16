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
import { advanceRestPhase, EXHALE_END, lungVolume, sampleScrollFill } from "@/lib/breath";
import { getCanvasPixelRatio } from "@/lib/canvasPixelRatio";
import { notifyLiquidBackgroundReveal } from "@/lib/liquidBackgroundReveal";
import { LIQUID_BOOT_CANVAS_ID } from "@/lib/liquidBootCanvasId";
import { subscribeLiquidShockwave } from "@/lib/liquidShockwave";
import clsx from "clsx";
import Image from "next/image";
import { startTransition, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";

const CLEAR = 0x0613d1;
const MAX_FRAME_DELTA = 1 / 30;
// 吸い込み〜封印の包絡はシェーダー側（suctionVortex）が age から決めるので、ここは終了判定だけ持つ
const SHOCK_DURATION = 1.5;
// 起動直後はハイドレーションやチャンク評価で長いタスクが断続的に続く。途中で Three に切り替えると次のタスクで止まって見えるので、
// rAF が詰まらずに続くまで Worker の boot に描かせる。上限はそれでも落ち着かない環境向け。
// 引き継ぎの瞬間に拍動を打つ。読み込み直後すぎると慌ただしく、遅すぎると間延びするので、ページを開いてから一呼吸おいた所で引き継ぐ
const SMOOTH_FRAMES_TO_REVEAL = 4;
const SMOOTH_FRAME_GAP_MS = 34;
const MIN_REVEAL_AT_MS = 800;
const MAX_REVEAL_WAIT_MS = 1000;
const BREATH_REST_PERIOD_S = 6.5;
const BREATH_REST_DEPTH = 0.025;
const BREATH_SCROLL_DEPTH = 0.08;
const BREATH_SCROLL_TEMPO = 0.5;

// boot と Three は同じ絵を描いても、ドライバや精度の差で引き継ぎの瞬間にわずかに揺れる。消し切れない揺れを隠すより、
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

function stopLiquidBoot() {
  window.__liquidBoot?.stop();
  const boot = document.getElementById(LIQUID_BOOT_CANVAS_ID);
  // React 管理ノードは remove せず非表示に留める（再レンダーで空 canvas が復活するのを防ぐ）
  if (boot instanceof HTMLElement) boot.style.display = "none";
  delete window.__liquidBoot;
}

function bindLiquidPointer(
  mount: HTMLElement,
  pointerTarget: THREE.Vector2,
  uPointerStrength: { value: number },
) {
  const syncFromEvent = (ev: PointerEvent) => {
    const rect = mount.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const x = (ev.clientX - rect.left) / rect.width;
    const y = 1 - (ev.clientY - rect.top) / rect.height;
    pointerTarget.set(THREE.MathUtils.clamp(x, 0, 1), THREE.MathUtils.clamp(y, 0, 1));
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
  uShockCenter: { value: THREE.Vector2 },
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
    uShockCenter.value.set(THREE.MathUtils.clamp(x, 0, 1), THREE.MathUtils.clamp(y, 0, 1));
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

function smoothPointerToward(current: THREE.Vector2, target: THREE.Vector2, delta: number) {
  const k = 1 - Math.exp(-delta * 3.0);
  current.lerp(target, k);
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

function advanceTimer(
  timer: THREE.Timer,
  uTime: { value: number },
  motion: number,
  timestamp?: number,
) {
  timer.update(timestamp ?? performance.now());
  const delta = Math.min(timer.getDelta(), MAX_FRAME_DELTA);
  uTime.value += delta * motion;
  return delta;
}

function canCreateWebGl() {
  try {
    const probe = document.createElement("canvas");
    return !!(probe.getContext("webgl2") || probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * 最初の paint は layout の同期 boot スクリプトが担当。
 * このコンポーネントは takeover 後のループ・ポインタを担う。
 */
export default function LiquidShaderBackground() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [threeReady, setThreeReady] = useState(false);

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

    if (!canCreateWebGl()) {
      showStaticFallback();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
    } catch {
      showStaticFallback();
      return;
    }
    if (!renderer.getContext()) {
      renderer.dispose();
      showStaticFallback();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    // boot と同じ位相を引き継ぐ（無い場合はリロード用にランダム）
    const uTime = { value: window.__liquidBoot?.time() ?? Math.random() * 60 };
    const uResolution = { value: new THREE.Vector2(1, 1) };
    const uMotion = { value: 1 };
    const uPointer = { value: new THREE.Vector2(0.5, 0.5) };
    const pointerTarget = new THREE.Vector2(0.5, 0.5);
    const uPointerStrength = { value: 0 };
    const uShockCenter = { value: new THREE.Vector2(0.5, 0.5) };
    const uShockAge = { value: 0 };
    const uShockStrength = { value: 0 };
    // BGM 停止中は全成分 0 で、シェーダーは BGM 反応を入れる前と同じ絵になる
    const uBgm = { value: new THREE.Vector4() };
    const uBgmFlash = { value: new THREE.Vector3(0.5, 0.5, 0) };
    const uBreath = { value: new THREE.Vector2() };
    const breath = { phase: EXHALE_END };

    const material = new THREE.RawShaderMaterial({
      vertexShader: LIQUID_VERTEX_SHADER,
      fragmentShader: LIQUID_FRAGMENT_SHADER,
      uniforms: {
        uTime,
        uResolution,
        uMotion,
        uPointer,
        uPointerStrength,
        uShockCenter,
        uShockAge,
        uShockStrength,
        uBgm,
        uBgmFlash,
        uBreath,
      },
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geometry, material));
    renderer.setClearColor(CLEAR, 1);

    const setSize = () => {
      if (!hasDrawableSize(root)) return false;
      const w = root.clientWidth;
      const h = root.clientHeight;
      const pr = getCanvasPixelRatio();
      // 描画バッファは floor される。boot も floor した値で縦横比を出しているので揃える
      uResolution.value.set(Math.floor(w * pr), Math.floor(h * pr));
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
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
    const timer = new THREE.Timer();
    timer.connect(document);

    const heartbeat = createHeartbeat();
    let heartbeatAge: number | null = null;

    const paint = (timestamp?: number) => {
      if (!hasDrawableSize(root)) return false;
      const motion = mqReduce.matches ? 0 : 1;
      const delta = advanceTimer(timer, uTime, motion, timestamp);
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
      renderer.render(scene, camera);
      return true;
    };

    let revealed = false;
    let smoothFrames = 0;
    let lastTick = -1;
    let firstTick = -1;
    const reveal = (timestamp: number) => {
      // boot は壁時計で進み続けているので、引き継ぐ瞬間に時刻を揃え直さないと絵が巻き戻る
      const bootTime = window.__liquidBoot?.time();
      if (bootTime !== undefined) uTime.value = bootTime;
      // reset() は performance.now() 基準なので、直後に rAF の timestamp で update すると delta が負になり一瞬巻き戻る
      timer.update(timestamp);
      heartbeatAge = 0;
      if (!paint(timestamp)) return;
      // boot を消す前に Three canvas を見せる（間に body 単色が挟まないように）
      canvas.classList.add(canvasReady);
      setThreeReady(true);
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
    // シェーダーのコンパイルは重いので、どうせ塞がっているこのタスク内で済ませ、reveal の瞬間に詰まらないようにする
    const takeOver = () => {
      if (disposed) return false;
      if (!setSize()) return false;
      renderer.compile(scene, camera);
      startLoop();
      return true;
    };

    if (!takeOver()) {
      const bootObserver = new ResizeObserver(() => {
        if (takeOver()) bootObserver.disconnect();
      });
      bootObserver.observe(root);
      return () => {
        disposed = true;
        bootObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        stopLoop();
        removePointer();
        removeShockwave();
        mqReduce.removeEventListener("change", syncMotion);
        timer.dispose();
        setUseStaticFallback(false);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    }

    const onResize = () => {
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
      timer.dispose();
      setUseStaticFallback(false);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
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
        className={clsx(
          canvasElement,
          threeReady && canvasReady,
          useStaticFallback && canvasHidden,
        )}
      />
    </div>
  );
}

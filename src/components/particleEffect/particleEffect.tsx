"use client";

import {
  canvasContainerStyle,
  canvasStyle,
  containerStyle,
} from "@/components/particleEffect/particleEffect.css";
import { getCanvasPixelRatio } from "@/lib/canvasPixelRatio";
import { createGlProgram, type Gl } from "@/lib/glProgram";
import { minifyShader } from "@/lib/minifyShader";
import { useEffect, useRef } from "react";

interface ParticleEffectProps {
  isEnabled?: boolean;
}

const PARTICLE_COUNT = 32;
const CAMERA_DISTANCE = 8;
const CAMERA_FOV_DEG = 75;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 1000;

const VERTEX_SHADER = minifyShader(`
  precision highp float;
  attribute vec3 position;
  attribute float size;
  attribute float phase;
  uniform mat4 uView;
  uniform mat4 uProjection;
  uniform float uTime;
  varying float vPhase;

  void main() {
    vPhase = phase;
    vec4 mvPosition = uView * vec4(position, 1.0);
    float pulse = 0.99 + 0.01 * sin(uTime * 0.8 + phase);
    gl_PointSize = size * pulse * (320.0 / -mvPosition.z);
    gl_Position = uProjection * mvPosition;
  }
`);

const FRAGMENT_SHADER = minifyShader(`
  precision highp float;
  varying float vPhase;
  uniform float uTime;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float radial = length(coord);

    float mask = 1.0 - smoothstep(0.4, 0.49, radial);
    if (mask < 0.001) discard;

    float dist = radial * 2.0;
    float falloff = exp(-dist * dist * 1.1);

    float shimmer = 0.98 + 0.02 * sin(uTime * 1.2 + vPhase);

    vec3 color = vec3(1.0) * shimmer;
    float alpha = falloff * mask * 0.32;
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(color, alpha);
  }
`);

function getGl(canvas: HTMLCanvasElement): Gl | null {
  const attributes: WebGLContextAttributes = { antialias: false, alpha: true, depth: false };
  try {
    return canvas.getContext("webgl2", attributes) ?? canvas.getContext("webgl", attributes);
  } catch {
    return null;
  }
}

function setProjection(out: Float32Array, aspect: number) {
  const f = 1 / Math.tan((CAMERA_FOV_DEG * Math.PI) / 360);
  const range = CAMERA_FAR - CAMERA_NEAR;
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = -(CAMERA_FAR + CAMERA_NEAR) / range;
  out[11] = -1;
  out[14] = (-2 * CAMERA_FAR * CAMERA_NEAR) / range;
}

function setLookAtOrigin(out: Float32Array, ex: number, ey: number, ez: number) {
  const zLength = Math.hypot(ex, ey, ez);
  const zx = ex / zLength;
  const zy = ey / zLength;
  const zz = ez / zLength;
  const xLength = Math.hypot(zz, zx);
  const xx = zz / xLength;
  const xz = -zx / xLength;
  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;
  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = 0;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * ex + xz * ez);
  out[13] = -(yx * ex + yy * ey + yz * ez);
  out[14] = -(zx * ex + zy * ey + zz * ez);
  out[15] = 1;
}

function createParticleProgram(gl: Gl, positions: Float32Array, traits: Float32Array) {
  const program = createGlProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
  if (!program) return null;
  gl.useProgram(program);

  const traitBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, traitBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, traits, gl.STATIC_DRAW);
  const size = gl.getAttribLocation(program, "size");
  const phase = gl.getAttribLocation(program, "phase");
  gl.enableVertexAttribArray(size);
  gl.enableVertexAttribArray(phase);
  gl.vertexAttribPointer(size, 1, gl.FLOAT, false, 8, 0);
  gl.vertexAttribPointer(phase, 1, gl.FLOAT, false, 8, 4);

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);

  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);

  return {
    program,
    traitBuffer,
    positionBuffer,
    uView: gl.getUniformLocation(program, "uView"),
    uProjection: gl.getUniformLocation(program, "uProjection"),
    uTime: gl.getUniformLocation(program, "uTime"),
  };
}

export default function ParticleEffect({ isEnabled = true }: ParticleEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isEnabled || !canvas) return;

    const gl = getGl(canvas);
    if (!gl) return;

    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const traits = new Float32Array(PARTICLE_COUNT * 2);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      positions[i3] = (Math.random() - 0.5) * 15;
      positions[i3 + 1] = (Math.random() - 0.5) * 15;
      positions[i3 + 2] = (Math.random() - 0.5) * 15;

      velocities[i3] = (Math.random() - 0.5) * 0.001;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.001;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.001;

      traits[i * 2] = Math.random() * 0.14 + 0.12;
      traits[i * 2 + 1] = Math.random() * Math.PI * 2;
    }

    let particles = createParticleProgram(gl, positions, traits);
    if (!particles) return;

    const view = new Float32Array(16);
    const projection = new Float32Array(16);
    const mouse = { x: 0, y: 0 };

    const handleMouseMove = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleResize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width < 1 || height < 1) return;
      const pixelRatio = getCanvasPixelRatio();
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      setProjection(projection, width / height);
    };
    handleResize();

    window.addEventListener("resize", handleResize);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      particles = null;
    };
    const onContextRestored = () => {
      particles = createParticleProgram(gl, positions, traits);
      handleResize();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    let raf = 0;
    let running = false;

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const startLoop = () => {
      if (running || document.hidden) return;
      running = true;
      const animate = (timestamp: number) => {
        if (!running) return;
        raf = requestAnimationFrame(animate);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;

          positions[i3] += velocities[i3];
          positions[i3 + 1] += velocities[i3 + 1];
          positions[i3 + 2] += velocities[i3 + 2];

          const mouseInfluence = 0.001;
          positions[i3] += mouse.x * mouseInfluence;
          positions[i3 + 1] += mouse.y * mouseInfluence;

          if (Math.abs(positions[i3]) > 8) velocities[i3] *= -1;
          if (Math.abs(positions[i3 + 1]) > 8) velocities[i3 + 1] *= -1;
          if (Math.abs(positions[i3 + 2]) > 8) velocities[i3 + 2] *= -1;
        }

        if (!particles) return;

        setLookAtOrigin(
          view,
          Math.sin(timestamp * 0.0001) * 0.5,
          Math.cos(timestamp * 0.0001) * 0.5,
          CAMERA_DISTANCE,
        );

        gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
        gl.uniformMatrix4fv(particles.uView, false, view);
        gl.uniformMatrix4fv(particles.uProjection, false, projection);
        gl.uniform1f(particles.uTime, timestamp * 0.001);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
      };
      raf = requestAnimationFrame(animate);
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    startLoop();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stopLoop();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);

      if (particles) {
        gl.deleteProgram(particles.program);
        gl.deleteBuffer(particles.traitBuffer);
        gl.deleteBuffer(particles.positionBuffer);
      }
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <div className={containerStyle}>
      <div className={canvasContainerStyle}>
        <canvas ref={canvasRef} className={canvasStyle} />
      </div>
    </div>
  );
}

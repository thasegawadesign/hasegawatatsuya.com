import { minifyShader } from "@/lib/minifyShader";

/**
 * boot スクリプトと RawShaderMaterial が同じフラグメントを共有する。
 * brandPlum = #8F2C71 / brandF70 = #f70
 */

export const LIQUID_VERTEX_SHADER = minifyShader(`
precision highp float;
attribute vec3 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`);

export const LIQUID_FRAGMENT_SHADER = minifyShader(`
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform float uMotion;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform vec2 uShockCenter;
uniform float uShockAge;
uniform float uShockStrength;
uniform vec4 uBgm;
uniform vec3 uBgmFlash;
uniform vec2 uBreath;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float hash3(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.08;
    a *= 0.5;
  }
  return v;
}

float fbmRidged(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    float n = noise(p);
    n = 1.0 - abs(n * 2.0 - 1.0);
    v += a * n * n;
    p *= 2.1;
    a *= 0.52;
  }
  return v;
}

vec2 domainWarp(vec2 p, float t) {
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.08)), fbm(p + vec2(5.2, 3.1 + t * 0.06)));
  vec2 r = vec2(
    fbm(p + 3.8 * q + vec2(1.7, 9.2)),
    fbm(p + 3.8 * q + vec2(8.3, 2.8))
  );
  vec2 s = vec2(
    fbm(p + 2.2 * r + vec2(t * 0.11, -t * 0.09)),
    fbm(p + 2.2 * r + vec2(-t * 0.1, t * 0.12))
  );
  return p + (s - 0.5) * 1.15 + (r - 0.5) * 0.55;
}

vec2 vortexTwist(vec2 p, vec2 center, float t, float strength) {
  vec2 d = p - center;
  float r = length(d) + 1e-4;
  float falloff = (1.0 - smoothstep(0.0, 1.35, r)) * strength;
  float a = atan(d.y, d.x);
  a += falloff * (2.8 / (r + 0.35) + sin(t * 0.25 + r * 4.0) * 1.4);
  return center + vec2(cos(a), sin(a)) * r;
}

float beatKick(float age, float at) {
  return step(at, age) * exp(-(age - at) * 14.0);
}

// 竜巻状に渦を巻きながら中心へ吸い込み、最後に蓋を閉じた反動の波紋を一度だけ出す。
// 各時刻は sfx/success の発音に合わせてある: 0.10s 立ち上がり → 0.19s アタック →
// 0.28s 最大音量（以降 0.66s まで高い駆動音が続く）→ 0.67s 停止のクランク → 0.84s 最後の低い打撃（最も強く、0.85s で切れて 1.27s まで余韻）。
// 段ごとに吸い込みを一段強め、最後の打撃で封じる。
// 変化が発音より後から始まると遅れて見えるので、各遷移は発音時刻を中心にまたぐ幅で取り、さらに描画遅れと体感に合わせて LEAD で前倒しする
const float SHOCK_LEAD = 0.1;
const float SHOCK_SEAL = 0.84;

vec2 suctionVortex(vec2 p, vec2 center, float age, float strength) {
  age += SHOCK_LEAD;
  const float CLICK = 0.10;
  const float N1 = 0.19;
  const float N2 = 0.28;
  const float N3 = 0.67;
  const float SEAL = SHOCK_SEAL;
  vec2 d = p - center;
  float r = length(d) + 1e-4;
  float level =
    0.5 * smoothstep(N1 - 0.02, N1 + 0.02, age) +
    0.25 * smoothstep(N2 - 0.02, N2 + 0.02, age) +
    0.25 * smoothstep(N3 - 0.02, N3 + 0.02, age);
  float body = level * (1.0 - smoothstep(SEAL - 0.04, SEAL + 0.04, age));
  float beat = beatKick(age, N1) + beatKick(age, N2) + beatKick(age, N3);
  float click = beatKick(age, CLICK) * 0.3;
  float env = (body * (1.0 + beat * 0.35) + click) * strength;
  // 吸い込み区間の長さが音源で変わっても封じる直前の加速量が変わらないよう、N1→SEAL を 0..1 に正規化する
  float la = clamp((age - N1) / (SEAL - N1), 0.0, 1.0);
  // 画面全体を巻き込むため、半径は画面対角（16:9 で約 4.1）より広く取り、遠方でも 6 割の強さを残す
  float reach = mix(0.6, 1.0, 1.0 - smoothstep(0.0, 4.5, r));

  float accel = 0.9 + la * 1.9;
  float swirl = env * reach * (2.4 / (r + 0.28) + 1.6) * accel;
  swirl += env * reach * sin(r * 8.0 - age * 24.0) * 0.55;
  float a = atan(d.y, d.x) + swirl;
  float rr = r * (1.0 + env * reach * (1.1 + la * 1.52)) + env * reach * 0.14;
  vec2 q = center + vec2(cos(a), sin(a)) * rr;

  float since = age - SEAL;
  float thud = step(0.0, since) * exp(-since * 4.0) * strength;
  float front = r - since * 6.0;
  float band = exp(-front * front * 14.0);
  return q + (d / r) * sin(front * 18.0) * band * 0.18 * thud;
}

float heightAt(vec2 p) {
  return fbm(p) * 0.55 + fbmRidged(p * 1.4) * 0.45;
}

void main() {
  vec2 uv = vUv;
  float aspect = max(uResolution.x / uResolution.y, 0.5);
  vec2 p = (uv - 0.5) * vec2(aspect * 2.0, 2.0);

  float t = uTime * uMotion;

  vec2 vc = vec2(-aspect * 0.52, 0.42);
  p = vortexTwist(p, vc, t, 0.85);

  vec2 pPointer = (uPointer - 0.5) * vec2(aspect * 2.0, 2.0);
  p = vortexTwist(p, pPointer, t * 0.82, 0.17 * uPointerStrength);

  vec2 pShock = (uShockCenter - 0.5) * vec2(aspect * 2.0, 2.0);
  // 吸い込みは画面外の遠い座標を参照するので、ビネットを歪み後の p で取ると画面全体が暗く落ちる
  vec2 pVig = p;
  p = suctionVortex(p, pShock, uShockAge, uShockStrength);

  float rb = length(p) + 1e-4;
  float sway = uBgm.z * (0.4 + 0.2 * uBgm.x) * (1.0 - smoothstep(0.0, 3.2, rb));
  p = vec2(cos(sway) * p.x - sin(sway) * p.y, sin(sway) * p.x + cos(sway) * p.y);
  p += (p / rb) * sin(rb * 7.0 - uTime * 4.0) * (0.085 + 0.05 * uBgm.x) * uBgm.w;

  vec2 w = domainWarp(p * (0.95 - uBgm.x * 0.08 - uBreath.x) + vec2(sin(t * 0.15), cos(t * 0.12)) * 0.08, t);
  w += vec2(sin(t * 0.22 + p.y * 3.0), cos(t * 0.19 + p.x * 3.0)) * (0.12 + uBgm.x * 0.17 + uBreath.y * 0.07);

  float e = 0.0045 * (0.6 + 0.4 * sin(t * 0.1));
  float h0 = heightAt(w + vec2(t * 0.04, -t * 0.035));
  float hx = heightAt(w + vec2(e, 0.0)) - heightAt(w - vec2(e, 0.0));
  float hy = heightAt(w + vec2(0.0, e)) - heightAt(w - vec2(0.0, e));
  vec3 N = normalize(vec3(-hx * 8.0, -hy * 8.0, 1.0));

  float h1 = fbm(w * 2.3 - vec2(t * 0.06, t * 0.05));
  float h2 = fbm(w * 1.1 + vec2(17.3, 9.1));
  float ridge = fbmRidged(w * 2.8 + t * 0.05);

  vec3 lightDir = normalize(vec3(0.35, 0.55, 0.76));
  vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
  vec3 H = normalize(lightDir + viewDir);
  float ndl = max(0.0, dot(N, lightDir));
  float spec = pow(max(0.0, dot(N, H)), 64.0) * (1.0 + uBgm.y * 0.8 + uBgm.w * 0.4);
  float fres = pow(1.0 - max(0.0, dot(N, viewDir)), 3.5);

  vec3 baseBlue = vec3(0.023529, 0.074510, 0.819608);
  vec3 brandPlum = vec3(0.560784, 0.172549, 0.443137);
  vec3 abyss = mix(vec3(0.0, 0.02, 0.08), baseBlue, 0.38);
  vec3 navy = mix(vec3(0.02, 0.08, 0.22), baseBlue, 0.62);
  vec3 deepBlue = mix(baseBlue, vec3(0.2, 0.55, 1.0), 0.35);
  vec3 electricCyan = vec3(0.3, 0.88, 1.0);
  vec3 magenta = mix(vec3(0.98, 0.22, 0.62), brandPlum, 0.45);
  vec3 hotPink = mix(vec3(1.0, 0.45, 0.78), brandPlum, 0.38);
  vec3 sunTint = vec3(1.0, 0.92, 0.58);
  vec3 brandF70 = vec3(1.0, 0.4666667, 0.0);

  float heightMix = smoothstep(0.15, 0.9, h0);
  float swirlAccent = smoothstep(0.4, 0.95, h1) * smoothstep(0.12, 0.88, ridge);
  float magMask = smoothstep(0.5, 0.95, h2) * (0.55 + 0.45 * sin(h0 * 18.0 + h1 * 9.0 + t * 0.8));

  vec3 col = mix(abyss, navy, heightMix);
  col = mix(col, deepBlue, smoothstep(0.2, 0.68, h0) * 0.92);
  col = mix(col, electricCyan, smoothstep(0.32, 0.85, h0 + ridge * 0.28) * (0.58 + 0.42 * ndl));
  col = mix(col, mix(magenta, hotPink, h1), swirlAccent * 0.82);
  col = mix(col, hotPink, magMask * 0.62);
  col = mix(col, brandPlum, magMask * 0.22 + swirlAccent * 0.14);

  col += vec3(0.05, 0.2, 0.48) * (0.35 + 0.65 * ndl);
  col += vec3(0.88, 0.96, 1.0) * spec * 1.75;
  col += sunTint * spec * 0.62;
  col += vec3(0.25, 0.55, 1.0) * fres * 0.48 * (0.45 + h0);

  float f70Mask =
    smoothstep(0.26, 0.86, h0 + ridge * 0.12) *
    (0.32 + 0.68 * ndl) *
    (0.65 + 0.35 * swirlAccent);
  col = mix(col, mix(col, brandF70, 0.5), f70Mask * 0.4);
  col += brandF70 * spec * 0.4;

  float emissive = smoothstep(0.45, 0.95, h0 + ridge * 0.35);
  vec2 dFlash = pVig - (uBgmFlash.xy - 0.5) * vec2(aspect * 2.0, 2.0);
  float flashReach = exp(-dot(dFlash, dFlash) * 0.45) + 0.2 + max(uBgmFlash.z - 1.0, 0.0) * 0.7;
  col += mix(electricCyan, sunTint, 0.35 + 0.3 * h1) * (emissive * 0.85 + spec * 1.2 + 0.08) * uBgmFlash.z * flashReach;

  float sinceSeal = uShockAge + SHOCK_LEAD - SHOCK_SEAL;
  // 吸い込みは SHOCK_DURATION（liquidShaderBackground.tsx）で打ち切られるので、その前に光を引き切っておかないと最後に途切れて見える
  float seal = step(0.0, sinceSeal) * exp(-sinceSeal * 2.6) * (1.0 - smoothstep(0.45, 0.72, sinceSeal)) * uShockStrength;
  float rSeal = length(pVig - pShock);
  float sealFront = rSeal - sinceSeal * 6.0;
  float sealGlow = seal * (0.3 * exp(-rSeal * rSeal * 0.35) + exp(-sealFront * sealFront * 2.5));
  col += mix(sunTint, electricCyan, 0.3 + 0.4 * h1) * (emissive * 0.9 + spec * 1.4 + 0.1) * sealGlow;

  float edgeChroma = (abs(hx) + abs(hy)) * 3.0 * (1.0 + uBgm.w * 1.2 + uBgm.y * 0.6);
  col.r += edgeChroma * 0.04;
  col.b -= edgeChroma * 0.03;

  float g = hash3(vec3(uv * uResolution.xy * 0.85, t * 30.0)) - 0.5;
  col += g * 0.035;

  col = pow(col, vec3(0.97));
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.12);

  float lumAfter = dot(col, vec3(0.299, 0.587, 0.114));
  float shadowCrush = mix(0.56, 1.0, smoothstep(0.0, 0.48, lumAfter));
  col *= shadowCrush;

  vec3 shadowWine = vec3(150.0 / 255.0, 4.0 / 255.0, 59.0 / 255.0);
  float darkForWine = 1.0 - smoothstep(0.0, 0.48, lumAfter);
  col = mix(col, shadowWine, 0.1 * darkForWine);

  float vig = 1.0 - dot(pVig * 0.28, pVig * 0.28);
  col *= clamp(vig * 0.9 + 0.24, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`);

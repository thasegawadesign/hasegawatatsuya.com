const FULL_FILL_SPEED = 2600;
const FILL_RISE_S = 0.22;
const FILL_FALL_S = 0.4;
const FILL_EASE_S = 0.25;
const MIN_SAMPLE_GAP_S = 0.004;
const MAX_STEP_S = 0.1;
const RESTING_BELOW_FILL = 0.6;

export const INHALE_END = 0.3;
export const EXHALE_END = 0.78;
const CYCLE_END = 1 - Number.EPSILON;
const INHALE_BIAS = 0.75;
const EXHALE_BIAS = 0.6;

const scroll = { raw: 0, fill: 0, lastScrollY: 0, lastTime: -1 };

export function approach(current: number, target: number, dt: number, timeConstant: number) {
  return current + (target - current) * (1 - Math.exp(-dt / timeConstant));
}

function easeInOut(t: number) {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

export function lungVolume(phase: number) {
  if (phase < INHALE_END) return easeInOut(Math.pow(phase / INHALE_END, INHALE_BIAS));
  if (phase < EXHALE_END) {
    return 1 - easeInOut(Math.pow((phase - INHALE_END) / (EXHALE_END - INHALE_END), EXHALE_BIAS));
  }
  return 0;
}

export function advanceRestPhase(phase: number, step: number, fill: number) {
  if (fill > RESTING_BELOW_FILL && phase >= EXHALE_END) return CYCLE_END;
  return (phase + step) % 1;
}

export function sampleScrollFill() {
  const now = performance.now() / 1000;
  const scrollY = window.scrollY;
  if (scroll.lastTime < 0) {
    scroll.lastTime = now;
    scroll.lastScrollY = scrollY;
    return scroll.fill;
  }

  const elapsed = now - scroll.lastTime;
  if (elapsed < MIN_SAMPLE_GAP_S) return scroll.fill;

  const speed = Math.abs(scrollY - scroll.lastScrollY) / elapsed;
  const target = Math.sqrt(Math.min(speed / FULL_FILL_SPEED, 1));
  const step = Math.min(elapsed, MAX_STEP_S);
  scroll.raw = approach(scroll.raw, target, step, target > scroll.raw ? FILL_RISE_S : FILL_FALL_S);
  scroll.fill = approach(scroll.fill, scroll.raw, step, FILL_EASE_S);
  scroll.lastTime = now;
  scroll.lastScrollY = scrollY;
  return scroll.fill;
}

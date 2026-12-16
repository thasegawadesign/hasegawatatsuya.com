import gsap from "gsap";

const REST_PERIOD_S = 4.6;
const REST_DEPTH = 0.035;
const EXERTED_RATE = 2.8;
const EXERTED_DEPTH = 0.1;
const FULL_EXERTION_SPEED = 2600;
const EXERTION_RISE_S = 0.3;
const EXERTION_RECOVER_S = 2.6;

const INHALE_END = 0.34;
const EXHALE_END = 0.86;

const HOLD_DEPTH = 0.05;
const HOLD_IN_S = 0.18;
const HOLD_OUT_S = 0.5;

const INDIVIDUAL_SPREAD = 0.16;
const MAX_FRAME_S = 0.1;

interface Breather {
  el: HTMLElement;
  held: boolean;
  phase: number;
  rate: number;
  depth: number;
  hold: number;
  wasHeld: boolean;
  visible: boolean;
}

const breathers = new Map<HTMLElement, Breather>();
const driver: { observer: IntersectionObserver | null; exertion: number; lastScrollY: number } = {
  observer: null,
  exertion: 0,
  lastScrollY: 0,
};

function easeInOut(t: number) {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

function lungVolume(phase: number) {
  if (phase < INHALE_END) return easeInOut(phase / INHALE_END);
  if (phase < EXHALE_END) return 1 - easeInOut((phase - INHALE_END) / (EXHALE_END - INHALE_END));
  return 0;
}

function approach(current: number, target: number, dt: number, timeConstant: number) {
  return current + (target - current) * (1 - Math.exp(-dt / timeConstant));
}

function individual() {
  return 1 + (Math.random() * 2 - 1) * INDIVIDUAL_SPREAD;
}

function tick(_time: number, deltaMs: number) {
  const dt = Math.min(deltaMs / 1000, MAX_FRAME_S);
  if (dt <= 0) return;

  const scrollY = window.scrollY;
  const speed = Math.abs(scrollY - driver.lastScrollY) / dt;
  driver.lastScrollY = scrollY;

  const effort = Math.min(speed / FULL_EXERTION_SPEED, 1);
  const exertion = approach(
    driver.exertion,
    effort,
    dt,
    effort > driver.exertion ? EXERTION_RISE_S : EXERTION_RECOVER_S,
  );
  driver.exertion = exertion;

  const rate = (1 + (EXERTED_RATE - 1) * exertion) / REST_PERIOD_S;
  const depth = REST_DEPTH + (EXERTED_DEPTH - REST_DEPTH) * exertion;

  for (const breather of breathers.values()) {
    if (breather.held) {
      breather.hold = approach(breather.hold, 1, dt, HOLD_IN_S);
    } else {
      if (breather.wasHeld) breather.phase = INHALE_END;
      breather.hold = approach(breather.hold, 0, dt, HOLD_OUT_S);
      breather.phase = (breather.phase + dt * rate * breather.rate) % 1;
    }
    breather.wasHeld = breather.held;

    if (!breather.visible) continue;

    const volume = lungVolume(breather.phase);
    const filled = volume + (1 - volume) * breather.hold;
    const scale = 1 + depth * breather.depth * (filled - 0.5) + HOLD_DEPTH * breather.hold;
    breather.el.style.scale = scale.toFixed(4);
  }
}

function start() {
  if (driver.observer) return;
  driver.lastScrollY = window.scrollY;
  driver.observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const breather = breathers.get(entry.target as HTMLElement);
        if (breather) breather.visible = entry.isIntersecting;
      }
    },
    { rootMargin: "20% 0px" },
  );
  gsap.ticker.add(tick);
}

function stop() {
  if (!driver.observer) return;
  gsap.ticker.remove(tick);
  driver.observer.disconnect();
  driver.observer = null;
  driver.exertion = 0;
}

export interface IconBreath {
  setHeld: (held: boolean) => void;
  remove: () => void;
}

// transform はホバーの拡大がトランジションで使う。呼吸は scale プロパティに書く
export function addIconBreath(el: HTMLElement): IconBreath | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  start();
  const breather: Breather = {
    el,
    held: false,
    phase: Math.random(),
    rate: individual(),
    depth: individual(),
    hold: 0,
    wasHeld: false,
    visible: false,
  };
  breathers.set(el, breather);
  driver.observer?.observe(el);

  return {
    setHeld(held) {
      breather.held = held;
    },
    remove() {
      driver.observer?.unobserve(el);
      breathers.delete(el);
      el.style.scale = "";
      if (breathers.size === 0) stop();
    },
  };
}

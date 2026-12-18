import { advanceRestPhase, approach, INHALE_END, lungVolume, sampleScrollFill } from "@/lib/breath";
import gsap from "gsap";

const REST_PERIOD_S = 4.6;
const REST_DEPTH = 0.08;
const SCROLL_DEPTH = -0.13;
const HOLD_DEPTH = 0.02;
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
const driver: { observer: IntersectionObserver | null } = { observer: null };

function individual() {
  return 1 + (Math.random() * 2 - 1) * INDIVIDUAL_SPREAD;
}

function tick(_time: number, deltaMs: number) {
  const dt = Math.min(deltaMs / 1000, MAX_FRAME_S);
  if (dt <= 0) return;

  const fill = sampleScrollFill();

  for (const breather of breathers.values()) {
    if (breather.held) {
      breather.hold = approach(breather.hold, 1, dt, HOLD_IN_S);
    } else {
      if (breather.wasHeld) breather.phase = INHALE_END;
      breather.hold = approach(breather.hold, 0, dt, HOLD_OUT_S);
      breather.phase = advanceRestPhase(breather.phase, (dt * breather.rate) / REST_PERIOD_S, fill);
    }
    breather.wasHeld = breather.held;

    if (!breather.visible) continue;

    const volume = lungVolume(breather.phase);
    const filled = volume + (1 - volume) * breather.hold;
    const resting = REST_DEPTH * (filled - 0.5) * (1 - fill);
    const scale = 1 + breather.depth * (resting + SCROLL_DEPTH * fill) + HOLD_DEPTH * breather.hold;
    breather.el.style.scale = scale.toFixed(4);
  }
}

function start() {
  if (driver.observer) return;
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
}

export interface IconBreath {
  setHeld: (held: boolean) => void;
  remove: () => void;
}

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

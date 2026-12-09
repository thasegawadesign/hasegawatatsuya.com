"use client";

import {
  blurred,
  caret,
  carving,
  char,
  faceted,
  glyph,
  outlined,
  grabbable,
  pressable,
  root,
  sheenBandEm,
  sheening,
  swaying,
  tuggable,
  untyped,
  visuallyHidden,
  word,
} from "@/components/playfulText/playfulText.css";
import { haptic } from "@/lib/haptic";
import { triggerLiquidShockwave } from "@/lib/liquidShockwave";
import { createSpring, type Spring } from "@/lib/spring";
import clsx from "clsx";
import gsap from "gsap";
import { Fragment, useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from "react";

type Variant =
  | "lift"
  | "break"
  | "press"
  | "sway"
  | "breathe"
  | "facets"
  | "drift"
  | "free"
  | "magnify"
  | "strike"
  | "join"
  | "unite"
  | "tend"
  | "firm"
  | "steady"
  | "piece"
  | "cushion"
  | "respond"
  | "web"
  | "walk"
  | "track"
  | "type"
  | "draft"
  | "sheen"
  | "carve"
  | "discern"
  | "place"
  | "deliver"
  | ScoreVariant;

type ScoreVariant = "untangle" | "open" | "key" | "lock" | "dash" | "dive";

interface Props {
  readonly text: string;
  readonly variant: Variant;
  readonly className?: string;
  readonly autoPlayDelay?: number;
}

type Pose = { x: number; y: number; rotation: number; scale: number };
type CharSpring = Spring<keyof Pose>;

const REST: Pose = { x: 0, y: 0, rotation: 0, scale: 1 };
const SPRING = { tension: 260, friction: 14 };
const PRESS_SPRING = { tension: 260, friction: 6 };

const WAVE_STAGGER_MS = 38;
const WAVE_HOLD_MS = 130;
const BREAK_WINDUP_MS = 55;
const BREAK_DENT_REACH = 3;
const BREAK_KICK = 0.012;
const BREAK_HOLD_MS = 900;
const BREAK_EDGE_PX = 12;
const BREAK_RETURN_STAGGER_MS = 34;
const PRESS_RADIUS_EM = 1.6;
const PRESS_SINK_EM = 0.26;
const PRESS_SHRINK = 0.3;
const PRESS_PULL_EM = 0.14;
const PRESS_TILT_DEG = 20;
const PRESS_HOVER_DEPTH = 0.5;
const PRESS_HOLD_MS = 150;
const PRESS_REBOUND_MS_PER_EM = 14;
const SWAY_FULL_SPEED = 0.9;
const SWAY_QUIET = 0.3;
const SWAY_SCROLL_GAIN = 0.35;
const SWAY_TILT_DEG = 36;
const SWAY_DRAG_EM = 0.24;
const SWAY_SETTLE_MS = 120;
const SWAY_RISE_STAGGER_MS = 35;
const SWAY_GUST_STAGGER_MS = 40;
const SWAY_GUST_MS = 260;
const BREATHE_PERIOD_MS = 2600;
const BREATHE_PHASE_STEP = 0.7;
const BREATHE_SWELL = 0.11;
const BREATHE_RISE_EM = 0.07;
const BREATHE_SWAY_DEG = 4;
const BREATHE_FLINCH = 0.3;
const BREATHE_FLINCH_RADIUS_EM = 1.4;
const BREATHE_STARTLE_SCALE = 0.7;
const BREATHE_STARTLE_MS = 520;
const FACET_GAP_MS = 380;
const FACET_REST_MS = 600;
const FOCUS_SCALE = 1.25;
const FOCUS_HOLD_MS = 260;
const FOCUS_CLEAR_MS = 400;
const STACK_DROP_EM = 1;
const STACK_WAIT_S = 0.08;
const STACK_STAGGER_S = 0.12;
const STACK_FALL_S = 0.16;
const FLOURISH_SPRING = { tension: 200, friction: 8 };
const FLOURISH_RISE_EM = 0.55;
const FLOURISH_TILT_DEG = 16;
const FLOURISH_SCALE = 1.7;
const FLOURISH_STAGGER_MS = 60;
const FLOURISH_HOLD_MS = 150;
const FLOURISH_SETTLE_MS = 700;
const GEAR_TEETH = 6;
const GEAR_TOOTH_S = 0.07;
const GEAR_PAUSE_S = 0.02;
const DRIFT_SPRING = { tension: 12, friction: 12 };
const DRIFT_RADIUS_EM = 1.4;
const DRIFT_MAX_SPEED = 2;
const DRIFT_PUSH = 0.12;
const DRIFT_SPIN = 0.15;
const DRIFT_GAP_MS = 100;
const DRIFT_BREEZE = 0.16;
const DRIFT_BREEZE_STAGGER_MS = 70;
const FREE_FOLLOW = 0.5;
const FREE_REACH_EM = 0.5;
const FREE_DRAG_SLOP_PX = 4;
const FREE_ORBIT_EM = 0.6;
const FREE_ORBIT_STEPS = 16;
const FREE_ORBIT_STEP_MS = 40;
const MAGNIFY_SPRING = { tension: 300, friction: 24 };
const MAGNIFY_RADIUS_EM = 1.1;
const MAGNIFY_SCALE = 0.9;
const MAGNIFY_RISE_EM = 0.12;
const MAGNIFY_SPREAD_EM = 0.5;
const MAGNIFY_SWEEP_STEPS = 24;
const MAGNIFY_SWEEP_STEP_MS = 30;
const STRIKE_TURN_S = 0.42;
const STRIKE_STAGGER_S = 0.06;
const JOIN_SPRING = { tension: 320, friction: 22 };
const JOIN_GAP_EM = 0.7;
const JOIN_HOLD_MS = 420;
const JOIN_CONTACT_MS = 150;
const JOIN_RIPPLE_EM = 0.14;
const JOIN_RIPPLE_STAGGER_MS = 35;
const JOIN_RIPPLE_HOLD_MS = 90;
const UNITE_SPRING = { tension: 260, friction: 20 };
const UNITE_FUSE_MS = 450;
const UNITE_STEP_EM = 0.18;
const UNITE_STEP_HOLD_MS = 140;
const UNITE_HOLD_MS = 1100;
const TEND_SPRING = { tension: 200, friction: 18 };
const TEND_MIN_MS = 2200;
const TEND_JITTER_MS = 1400;
const TEND_FIX_MS = 700;
const TEND_TIDY_WAIT_MS = 250;
const TEND_TIDY_STAGGER_MS = 70;
const FIRM_SPRING = { tension: 1200, friction: 40 };
const FIRM_JOLT_EM = 0.09;
const FIRM_JOLTS = 6;
const FIRM_JOLT_MS = 30;
const STEADY_SPRING = { tension: 340, friction: 15 };
const STEADY_SWINGS = 7;
const STEADY_SWING_MS = 130;
const STEADY_STAGGER_MS = 16;
const STEADY_TILT_DEG = 13;
const STEADY_REACH_EM = 0.1;
const STEADY_LIFT_EM = 0.08;
const STEADY_SETTLE_EM = 0.04;
const STEADY_SETTLE_MS = 140;
const PIECE_SPRING = { tension: 420, friction: 26 };
const PIECE_GAP_EM = 0.3;
const PIECE_DRIFT_EM = 0.16;
const PIECE_REST_EM = 0.1;
const PIECE_TILT_DEG = 18;
const PIECE_LYING = 0.9;
const PIECE_SCATTER_MS = 380;
const PIECE_STEP_MS = 190;
const PIECE_LIFT_EM = 0.3;
const PIECE_LIFT = 1.12;
const PIECE_CARRY_MS = 70;
const PIECE_PRESS_MS = 150;
const PIECE_PRESS_EM = 0.05;
const PIECE_PRESS = 0.95;
const PIECE_RELEASE_MS = 210;
const PIECE_NUDGE_EM = 0.04;
const CUSHION_SPRING = { tension: 60, friction: 22 };
const CUSHION_RADIUS_EM = 2.2;
const CUSHION_SINK_EM = 0.3;
const CUSHION_SHRINK = 0.22;
const CUSHION_HOLD_MS = 500;
const RESPOND_SPRING = { tension: 260, friction: 18 };
const RESPOND_RANGE_EM = 4;
const RESPOND_WINDOW_MS = 260;
const RESPOND_TRAVEL_EM = 1.6;
const RESPOND_BIAS = 1.5;
const DELIVER_SPRING = { tension: 300, friction: 15 };
const DELIVER_STAGGER_MS = 42;
const DELIVER_SINK_MS = 150;
const DELIVER_HOLD_MS = 190;
const DELIVER_SINK = 0.2;
const DELIVER_SINK_FLOOR = 0.35;
const DELIVER_SINK_RADIUS_EM = 2.4;
const DELIVER_GATHER_EM = 0.07;
const DELIVER_DIP_EM = 0.1;
const DELIVER_SWELL = 0.42;
const DELIVER_SWELL_FLOOR = 0.6;
const DELIVER_SWELL_FALLOFF = 0.35;
const DELIVER_SPREAD_EM = 0.16;
const DELIVER_RISE_EM = 0.12;
const DELIVER_TILT_DEG = 5;
const NOD_DIP_EM = 0.22;
const NOD_BEAT_MS = 150;
const SHAKE_REACH_EM = 0.18;
const SHAKE_TILT_DEG = 5;
const SHAKE_BEAT_MS = 110;
const WEB_SPRING = { tension: 170, friction: 9 };
const WEB_FALLOFF = 0.45;
const WEB_STRETCH_EM = 3;
const WEB_TILT_DEG = 14;
const WEB_SNAP_STAGGER_MS = 25;
const WEB_DEMO_HOLD_MS = 260;
const WEB_PRESS_EM = 0.22;
const WEB_PLUCK = 0.14;
const WALK_STEPS = 4;
const WALK_STRIDE_EM = 0.38;
const WALK_STEP_MS = 270;
const WALK_LAND_MS = 130;
const WALK_FOLLOW_MS = 80;
const WALK_PAUSE_MS = 450;
const TRACK_HOLD_MS = 420;
const TRACK_RETURN_STAGGER_MS = 26;
const TYPE_KEY_MIN_MS = 30;
const TYPE_KEY_JITTER_MS = 32;
const TYPE_SPACE_MS = 60;
const TYPE_GLYPH_MS = 60;
const TYPE_GLYPH_STEPS = 3;
const TYPE_GLYPH_SCALE = 0.62;
const TYPE_CARET_LINGER_MS = 260;
const TYPE_GLYPHS = "<>/{}()[];:=.$&|!#";
const SCORE_REST_MS = 160;
const UNTANGLE_HOLD_MS = 520;
const UNTANGLE_STAGGER_MS = 110;
const UNTANGLE_SLACK_MS = 260;
const SCORE_FRAME_CAP_MS = 34;
const CARVE_CUTS = [
  "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
  "polygon(0 0, 64% 0, 100% 34%, 100% 100%, 0 100%)",
  "polygon(0 22%, 30% 0, 64% 0, 100% 34%, 100% 100%, 36% 100%, 0 62%)",
  "polygon(14% 30%, 38% 8%, 62% 10%, 86% 40%, 80% 84%, 44% 92%, 12% 64%)",
];
const CARVE_WAIT_MS = 320;
const CARVE_STAGGER_MS = 230;
const CARVE_STRIKE_MS = 110;
const CARVE_FADE_MS = 200;
const CARVE_KICK = 0.09;
const CARVE_TWIST = 0.05;
const SHEEN_S = 1.1;
const SHEEN_GLOW = 0.75;
const SHEEN_GLOW_EM = 0.28;
const KEY_GAP_MS = 20;
const KEY_HOLD_MS = 55;
const PLACE_SPRING = { tension: 600, friction: 44 };
const PLACE_LIFT = 1.05;
const PLACE_HINT_MS = 140;
const PLAYFUL_BOUNDS_ATTRIBUTE = "data-playful-bounds";
const DISCERN_ROUGH_SPRING = { tension: 160, friction: 16 };
const DISCERN_EDGE_SPRING = { tension: 900, friction: 38 };
const DISCERN_SPREAD_EM = 0.2;
const DISCERN_JITTER_EM = 0.08;
const DISCERN_TILT_DEG = 9;
const DISCERN_SWELL = 0.08;
const DISCERN_BLUR_EM = 0.14;
const DISCERN_ROUGH_MS = 260;
const DISCERN_HONE_EM = 0.05;
const DISCERN_HONE_SCALE = 0.96;
const DISCERN_HONE_MS = 380;
const DISCERN_SETTLE_MS = 300;
const DRAFT_HOLD_MS = 520;
const DRAFT_STAGGER_MS = 90;
const DRAFT_POP = 1.16;
const DRAFT_POP_MS = 110;
const OPTICAL_KERN_EM: Record<string, number> = { We: -0.03 };
const ASCII_WORD = /^[\x21-\x7e]+$/;
const AUTOPLAY_START_MARGIN = "12%";
const AUTOPLAY_GAP_MS = 500;
const AUTOPLAY_RUSH_LINE = 0.5;
const WORD_BREAK = /[ \u200b]/;

interface QueuedAutoPlay {
  readonly el: Element;
  readonly delay: number;
  readonly hold: number;
  readonly run: () => void;
  timer?: ReturnType<typeof setTimeout>;
  cancelled: boolean;
}

let autoPlayQueue: QueuedAutoPlay[] = [];
let autoPlayWaiting: QueuedAutoPlay[] = [];
let autoPlayFlush: ReturnType<typeof setTimeout> | undefined;
let autoPlayRushFrame = 0;
let autoPlaySlot = 0;

const leaveAutoPlayQueue = (entry: QueuedAutoPlay) => {
  clearTimeout(entry.timer);
  autoPlayWaiting = autoPlayWaiting.filter((waiting) => waiting !== entry);
  if (autoPlayWaiting.length === 0) window.removeEventListener("scroll", requestAutoPlayRush);
};

const startAutoPlay = (entry: QueuedAutoPlay) => {
  leaveAutoPlayQueue(entry);
  if (!entry.cancelled) entry.run();
};

const rushAutoPlay = () => {
  autoPlayRushFrame = 0;
  const line = window.innerHeight * AUTOPLAY_RUSH_LINE;
  for (const entry of autoPlayWaiting) {
    if (entry.el.getBoundingClientRect().top < line) startAutoPlay(entry);
  }
};

const requestAutoPlayRush = () => {
  autoPlayRushFrame ||= requestAnimationFrame(rushAutoPlay);
};

const queueAutoPlay = (el: Element, delay: number, hold: number, run: () => void) => {
  const queued: QueuedAutoPlay = { el, delay, hold, run, cancelled: false };
  autoPlayQueue.push(queued);
  autoPlayFlush ??= setTimeout(() => {
    autoPlayFlush = undefined;
    const batch = autoPlayQueue.sort((a, b) =>
      a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    autoPlayQueue = [];
    const now = performance.now();
    for (const entry of batch) {
      if (entry.cancelled) continue;
      const at = Math.max(now + entry.delay, autoPlaySlot);
      autoPlaySlot = at + entry.hold;
      entry.timer = setTimeout(() => startAutoPlay(entry), at - now);
      autoPlayWaiting.push(entry);
    }
    if (autoPlayWaiting.length > 0) {
      window.addEventListener("scroll", requestAutoPlayRush, { passive: true });
    }
  }, 0);
  return () => {
    queued.cancelled = true;
    leaveAutoPlayQueue(queued);
  };
};

type Cue = readonly [at: number, index: number, pose: Partial<Pose>];
type Score = (em: number, tilts: readonly number[]) => Cue[];

const SCORE_SPRINGS: Partial<Record<Variant, { tension: number; friction: number }>> = {
  untangle: { tension: 90, friction: 14 },
  open: { tension: 140, friction: 18 },
  key: { tension: 600, friction: 30 },
  lock: { tension: 700, friction: 34 },
  dash: { tension: 900, friction: 40 },
  dive: { tension: 70, friction: 13 },
};

const SCORES: Record<ScoreVariant, Score> = {
  untangle: (em, tilts) => {
    const center = (tilts.length - 1) / 2;
    const wander = () => Math.random() * 2 - 1;
    return tilts.flatMap((_, i): Cue[] => {
      const freed = UNTANGLE_HOLD_MS + i * UNTANGLE_STAGGER_MS;
      return [
        [
          0,
          i,
          {
            x: (center - i) * 0.55 * em + wander() * 0.5 * em,
            y: wander() * 0.38 * em,
            rotation: wander() * 70,
          },
        ],
        [freed, i, { x: 0, y: (i % 2 ? 1 : -1) * 0.12 * em, rotation: (i % 2 ? -1 : 1) * 9 }],
        [freed + UNTANGLE_SLACK_MS, i, REST],
      ];
    });
  },
  open: (em, tilts) => {
    const center = (tilts.length - 1) / 2;
    return tilts.flatMap((_, i): Cue[] => [
      [0, i, { x: (i - center) * 0.16 * em, scale: 1.18 }],
      [760, i, REST],
    ]);
  },
  key: (em, tilts) =>
    tilts.flatMap((_, i): Cue[] => [
      [i * KEY_GAP_MS, i, { y: 0.13 * em, scale: 0.88 }],
      [i * KEY_GAP_MS + KEY_HOLD_MS, i, REST],
    ]),
  lock: (em, tilts) => {
    const center = (tilts.length - 1) / 2;
    const closed = (i: number) => (center - i) * 0.1 * em;
    return tilts.flatMap((_, i): Cue[] => [
      [0, i, { x: closed(i), scale: 0.94 }],
      ...[-1, 1, -0.6, 0.6, 0].map((side, beat): Cue => [
        260 + beat * 70,
        i,
        { x: closed(i) + side * 0.1 * em },
      ]),
      [820, i, REST],
    ]);
  },
  dash: (em, tilts) =>
    tilts.flatMap((_, i): Cue[] => [
      [0, i, { x: 0.3 * em, rotation: 12 }],
      [70, i, REST],
    ]),
  dive: (em, tilts) =>
    tilts.flatMap((tilt, i): Cue[] => [
      [i * 60, i, { y: 0.5 * em, rotation: tilt * 12, scale: 0.7 }],
      [720 + i * 60, i, { y: -0.1 * em, rotation: 0, scale: 1.05 }],
      [900 + i * 60, i, REST],
    ]),
};

const isScored = (variant: Variant): variant is ScoreVariant => variant in SCORES;

const springConfig = (variant: Variant, tilt: number, facet: number) => {
  if (variant === "press") return PRESS_SPRING;
  if (variant === "discern") return DISCERN_ROUGH_SPRING;
  if (variant === "place") return PLACE_SPRING;
  if (variant === "facets" && facet % 4 === 2) return FLOURISH_SPRING;
  if (variant === "sway") return { tension: 50 + 30 * (0.5 + 0.5 * tilt), friction: 8 };
  if (variant === "drift") return DRIFT_SPRING;
  if (variant === "magnify") return MAGNIFY_SPRING;
  if (variant === "join") return JOIN_SPRING;
  if (variant === "unite") return UNITE_SPRING;
  if (variant === "tend") return TEND_SPRING;
  if (variant === "firm") return FIRM_SPRING;
  if (variant === "steady") return STEADY_SPRING;
  if (variant === "piece") return PIECE_SPRING;
  if (variant === "cushion") return CUSHION_SPRING;
  if (variant === "web") return WEB_SPRING;
  if (variant === "respond") return RESPOND_SPRING;
  if (variant === "deliver") return DELIVER_SPRING;
  if (variant === "free") return { tension: 700 + 200 * tilt, friction: 50 };
  return SCORE_SPRINGS[variant] ?? SPRING;
};

// 変形中の文字の getBoundingClientRect は位置がぶれる
const charPoints = (els: (HTMLElement | null)[]) => {
  const centers: number[] = [];
  const middles: number[] = [];
  els.forEach((el, i) => {
    const wordEl = el?.parentElement;
    if (!el || !wordEl) {
      centers[i] = 0;
      middles[i] = 0;
      return;
    }
    const rect = wordEl.getBoundingClientRect();
    const scale = wordEl.offsetWidth ? rect.width / wordEl.offsetWidth : 1;
    centers[i] = rect.left + (el.offsetLeft + el.offsetWidth / 2) * scale;
    middles[i] = rect.top + rect.height / 2;
  });
  return { centers, middles };
};

const askewPose = (fontSize: number): Partial<Pose> => ({
  x: (Math.random() - 0.5) * fontSize * 0.12,
  y: (Math.random() - 0.5) * fontSize * 0.2,
  rotation: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 8),
});

const leanPose = (amount: number, tilt: number, fontSize: number): Partial<Pose> => ({
  x: amount * tilt * fontSize * 0.06,
  y: amount * fontSize * SWAY_DRAG_EM,
  rotation: amount * SWAY_TILT_DEG * (0.7 + 0.3 * tilt),
});

export default function PlayfulText({ text, variant, className, autoPlayDelay }: Props) {
  const words = useMemo(() => {
    let start = 0;
    return text.split(WORD_BREAK).map((w, wi, all) => {
      const wordChars = Array.from(w);
      const offset = all.slice(0, wi).join("").length + wi;
      const entry = {
        chars: wordChars,
        start,
        latin: ASCII_WORD.test(w),
        spaced: wi > 0 && text[offset - 1] === " ",
      };
      start += wordChars.length;
      return entry;
    });
  }, [text]);
  const chars = useMemo(() => words.flatMap((w) => w.chars), [words]);
  const tilts = useMemo(
    () => chars.map((_, i) => Math.sin(i * 12.9898) * 0.5 + Math.cos(i * 4.1414) * 0.5),
    [chars],
  );

  const facets = useMemo(() => {
    const groups: number[][] = [[]];
    chars.forEach((c, i) => {
      if (c === "・") groups.push([]);
      else groups[groups.length - 1].push(i);
    });
    return groups.filter((group) => group.length > 0);
  }, [chars]);

  const facetCount = facets.length;

  const rootRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const springsRef = useRef<CharSpring[]>([]);
  const hoverPosesRef = useRef<Pose[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busyRef = useRef(false);
  const armedRef = useRef(false);
  const pressingRef = useRef(false);
  const reboundAtRef = useRef(0);
  const sunkAtRef = useRef(0);
  const flinchRef = useRef<number[]>([]);
  const startledUntilRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const grabRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const draggedRef = useRef(false);
  const tugRef = useRef<{ x: number; y: number; index: number; moved: boolean } | null>(null);
  const strikeRef = useRef<gsap.core.Timeline | null>(null);
  const facetBusyRef = useRef<boolean[]>([]);
  const hoveredFacetRef = useRef(-1);
  const sheenRef = useRef<gsap.core.Tween | null>(null);
  const heldOpenRef = useRef(false);
  const honeRef = useRef<gsap.core.Tween | null>(null);
  const placedRef = useRef<{ x: number; y: number } | null>(null);
  const heldRef = useRef<{
    x: number;
    y: number;
    moved: boolean;
    at?: { x: number; y: number };
  } | null>(null);
  const scoreTickRef = useRef<gsap.TickerCallback | null>(null);
  const facetTweensRef = useRef<(gsap.core.Timeline | undefined)[]>([]);
  const caretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const els = charRefs.current.slice(0, chars.length);
    const springs = els.map((el, i) =>
      createSpring(
        el!,
        REST,
        springConfig(
          variant,
          tilts[i],
          facets.findIndex((group) => group.includes(i)),
        ),
      ),
    );
    springsRef.current = springs;
    hoverPosesRef.current = chars.map(() => REST);
    const timeouts = timeoutsRef.current;
    const rootEl = rootRef.current;
    return () => {
      for (const s of springs) s.stop();
      gsap.set(
        els.filter((el) => el !== null),
        { clearProps: "transform" },
      );
      for (const el of els) el?.classList.remove(outlined, carving);
      for (const t of timeouts) clearTimeout(t);
      timeouts.length = 0;
      springsRef.current = [];
      placedRef.current = null;
      heldRef.current = null;
      busyRef.current = false;
      facetBusyRef.current = [];
      for (const tween of facetTweensRef.current) tween?.kill();
      facetTweensRef.current = [];
      strikeRef.current?.kill();
      sheenRef.current?.kill();
      honeRef.current?.kill();
      rootEl?.classList.remove(sheening);
      for (const el of els) el?.style.removeProperty("filter");
      if (scoreTickRef.current) gsap.ticker.remove(scoreTickRef.current);
      scoreTickRef.current = null;
    };
  }, [chars, facets, tilts, variant]);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (variant !== "sway" || !rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let fontSize = 0;
    let held = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    let rises: ReturnType<typeof setTimeout>[] = [];
    const onScroll = () => {
      const now = performance.now();
      const elapsed = now - lastTime;
      const moved = window.scrollY - lastY;
      lastY = window.scrollY;
      lastTime = now;
      if (!armedRef.current || !fontSize || elapsed <= 0 || busyRef.current) return;
      const pace = Math.max(-1, Math.min(1, moved / elapsed / SWAY_FULL_SPEED));
      if (Math.abs(pace) < SWAY_QUIET) return;
      const amount = pace * SWAY_SCROLL_GAIN;
      if (Math.abs(amount) > Math.abs(held)) held = amount;
      for (const rise of rises) clearTimeout(rise);
      for (const t of timeoutsRef.current) clearTimeout(t);
      timeoutsRef.current.length = 0;
      springsRef.current.forEach((spring, i) => spring.start(leanPose(held, tilts[i], fontSize)));
      clearTimeout(settle);
      settle = setTimeout(() => {
        held = 0;
        rises = springsRef.current.map((spring, i) =>
          setTimeout(() => spring.start(REST), i * SWAY_RISE_STAGGER_MS),
        );
      }, SWAY_SETTLE_MS);
    };
    const observer = new IntersectionObserver(([entry]) => {
      fontSize = entry?.isIntersecting ? parseFloat(getComputedStyle(rootEl).fontSize) : 0;
    });
    observer.observe(rootEl);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(settle);
      for (const rise of rises) clearTimeout(rise);
    };
  }, [variant, tilts]);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (variant !== "breathe" || !rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let fontSize = 0;
    const tick = (time: number) => {
      if (!armedRef.current || performance.now() < startledUntilRef.current) return;
      const turn = ((time * 1000) / BREATHE_PERIOD_MS) * Math.PI * 2;
      springsRef.current.forEach((spring, i) => {
        const breath = Math.sin(turn - i * BREATHE_PHASE_STEP - tilts[i] * 0.6);
        const flinch = flinchRef.current[i] ?? 0;
        spring.start({
          y: -breath * fontSize * BREATHE_RISE_EM,
          rotation: tilts[i] * breath * BREATHE_SWAY_DEG,
          scale: 1 + breath * BREATHE_SWELL - flinch * BREATHE_FLINCH,
        });
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      if (!entry?.isIntersecting) return;
      fontSize = parseFloat(getComputedStyle(rootEl).fontSize);
      gsap.ticker.add(tick);
    });
    observer.observe(rootEl);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [variant, tilts]);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (variant !== "tend" || !rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let next: ReturnType<typeof setTimeout> | undefined;
    let fix: ReturnType<typeof setTimeout> | undefined;
    let last = -1;
    const loop = () => {
      next = setTimeout(
        () => {
          const springs = springsRef.current;
          if (armedRef.current && !busyRef.current && springs.length > 0) {
            let i = Math.floor(Math.random() * springs.length);
            if (i === last) i = (i + 1) % springs.length;
            last = i;
            springs[i].start(askewPose(parseFloat(getComputedStyle(rootEl).fontSize)));
            fix = setTimeout(() => {
              if (!busyRef.current) springs[i].start(REST);
            }, TEND_FIX_MS);
          }
          loop();
        },
        TEND_MIN_MS + Math.random() * TEND_JITTER_MS,
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(next);
      if (entry?.isIntersecting) loop();
    });
    observer.observe(rootEl);
    return () => {
      observer.disconnect();
      clearTimeout(next);
      clearTimeout(fix);
    };
  }, [variant]);

  const respondRef = useRef<(vertical: boolean) => void>(() => {});
  useEffect(() => {
    const rootEl = rootRef.current;
    if (variant !== "respond" || !rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let trail: { x: number; y: number; time: number }[] = [];
    let visible = false;
    const onPointer = (e: globalThis.PointerEvent) => {
      if (!visible) return;
      const now = performance.now();
      trail = trail.filter((point) => now - point.time < RESPOND_WINDOW_MS);
      trail.push({ x: e.clientX, y: e.clientY, time: now });
      const fontSize = parseFloat(getComputedStyle(rootEl).fontSize);
      const range = fontSize * RESPOND_RANGE_EM;
      const rect = rootEl.getBoundingClientRect();
      if (
        e.clientX < rect.left - range ||
        e.clientX > rect.right + range ||
        e.clientY < rect.top - range ||
        e.clientY > rect.bottom + range
      ) {
        trail = [];
        return;
      }
      let across = 0;
      let down = 0;
      for (let i = 1; i < trail.length; i++) {
        across += Math.abs(trail[i].x - trail[i - 1].x);
        down += Math.abs(trail[i].y - trail[i - 1].y);
      }
      const travel = fontSize * RESPOND_TRAVEL_EM;
      if (down > travel && down > across * RESPOND_BIAS) {
        trail = [];
        respondRef.current(true);
      } else if (across > travel && across > down * RESPOND_BIAS) {
        trail = [];
        respondRef.current(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
    });
    observer.observe(rootEl);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [variant]);

  // 一文字ずつ inline-block に分けるとフォントのペアカーニングが効かない。
  // px で持つと文字サイズが変わるたびに測り直しが要るので em にしている
  useEffect(() => {
    let cancelled = false;
    const applyKerning = () => {
      const rootEl = rootRef.current;
      const ctx = document.createElement("canvas").getContext("2d");
      if (cancelled || !rootEl || !ctx) return;
      const cs = getComputedStyle(rootEl);
      const fontSize = parseFloat(cs.fontSize);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const width = (t: string) => ctx.measureText(t).width;
      for (const w of words) {
        if (!w.latin) continue;
        for (let j = 1; j < w.chars.length; j++) {
          const el = charRefs.current[w.start + j];
          if (!el) continue;
          const [prev, cur] = [w.chars[j - 1], w.chars[j]];
          const kern = width(prev + cur) - width(prev) - width(cur);
          el.style.marginLeft = `${kern / fontSize + (OPTICAL_KERN_EM[prev + cur] ?? 0)}em`;
        }
      }
    };
    void document.fonts.ready.then(applyKerning);
    return () => {
      cancelled = true;
    };
  }, [words]);

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const later = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(setTimeout(fn, ms));
  };

  const clearTimers = () => {
    for (const t of timeoutsRef.current) clearTimeout(t);
    timeoutsRef.current.length = 0;
  };

  const measure = () => {
    const rootEl = rootRef.current;
    if (!rootEl) return null;
    return {
      fontSize: parseFloat(getComputedStyle(rootEl).fontSize),
      ...charPoints(charRefs.current.slice(0, chars.length)),
    };
  };

  const nearestIndex = (centers: number[], clientX: number) => {
    let nearest = 0;
    centers.forEach((cx, i) => {
      if (Math.abs(clientX - cx) < Math.abs(clientX - centers[nearest])) nearest = i;
    });
    return nearest;
  };

  const wave = (clientX: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const origin = nearestIndex(centers, clientX);
    clearTimers();
    centers.forEach((_, i) => {
      const distance = Math.abs(i - origin);
      const falloff = 1 / (1 + distance * 0.16);
      later(() => {
        springsRef.current[i]?.start({
          y: -fontSize * 0.95 * falloff,
          rotation: tilts[i] * 26 * falloff,
          scale: 1 + 0.42 * falloff,
        });
      }, distance * WAVE_STAGGER_MS);
      later(
        () => springsRef.current[i]?.start(hoverPosesRef.current[i]),
        distance * WAVE_STAGGER_MS + WAVE_HOLD_MS,
      );
    });
  };

  const shatter = (clientX: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const origin = nearestIndex(centers, clientX);
    clearTimers();
    busyRef.current = true;
    hoverPosesRef.current = chars.map(() => REST);
    // transform ではみ出した分も横スクロール幅に入る
    const minX = BREAK_EDGE_PX;
    const maxX = window.innerWidth - BREAK_EDGE_PX;
    let longest = 0;
    centers.forEach((cx, i) => {
      const spring = springsRef.current[i];
      const distance = Math.abs(i - origin);
      const near = 1 / (1 + distance * 0.18);
      if (distance <= BREAK_DENT_REACH) {
        const dent = 1 - distance / (BREAK_DENT_REACH + 1);
        spring?.start({ scale: 1 - 0.34 * dent });
        spring?.impulse({ scale: -0.012 * dent });
      }
      const side = cx === clientX ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(cx - clientX);
      const elevation = (Math.random() - 0.5) * 2 * (0.5 + 0.9 * near);
      const reach = fontSize * (1.5 + Math.random() * 3.5) * (0.45 + near);
      const x = Math.min(maxX, Math.max(minX, cx + side * reach * Math.cos(elevation))) - cx;
      const y = reach * Math.sin(elevation);
      const spin = (Math.random() - 0.5) * 540;
      later(() => {
        spring?.start({ x, y, rotation: spin, scale: 0.6 + Math.random() * 0.9 });
        spring?.impulse({
          x: x * BREAK_KICK,
          y: y * BREAK_KICK,
          rotation: spin * BREAK_KICK,
        });
      }, BREAK_WINDUP_MS);
      const back = BREAK_HOLD_MS + distance * BREAK_RETURN_STAGGER_MS;
      longest = Math.max(longest, back);
      later(() => spring?.start(REST), back);
    });
    later(() => {
      busyRef.current = false;
    }, longest);
  };

  const dent = (clientX: number, clientY: number, depth: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers, middles } = measured;
    const radius = fontSize * PRESS_RADIUS_EM;
    clearTimers();
    centers.forEach((cx, i) => {
      const dx = (clientX - cx) / radius;
      const dy = (clientY - middles[i]) / radius;
      const influence = Math.exp(-(dx * dx + dy * dy)) * depth;
      springsRef.current[i]?.start({
        x: dx * influence * fontSize * PRESS_PULL_EM,
        y: influence * fontSize * PRESS_SINK_EM,
        rotation: dx * influence * PRESS_TILT_DEG,
        scale: 1 - influence * PRESS_SHRINK,
      });
    });
  };

  const rebound = (clientX: number, clientY: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers, middles } = measured;
    clearTimers();
    centers.forEach((cx, i) => {
      const distance = Math.hypot(clientX - cx, clientY - middles[i]) / fontSize;
      later(() => springsRef.current[i]?.start(REST), distance * PRESS_REBOUND_MS_PER_EM);
    });
  };

  const press = (clientX: number, clientY: number) => {
    dent(clientX, clientY, 1);
    later(() => rebound(clientX, clientY), PRESS_HOLD_MS);
  };

  const letGo = ({ clientX, clientY }: PointerEvent, hovering: boolean) => {
    pressingRef.current = false;
    clearTimers();
    later(
      () => {
        if (hovering) dent(clientX, clientY, PRESS_HOVER_DEPTH);
        else rebound(clientX, clientY);
      },
      Math.max(0, reboundAtRef.current - performance.now()),
    );
  };

  const gust = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    clearTimers();
    springsRef.current.forEach((spring, i) => {
      later(() => spring.start(leanPose(1, tilts[i], measured.fontSize)), i * SWAY_GUST_STAGGER_MS);
      later(() => spring.start(REST), i * SWAY_GUST_STAGGER_MS + SWAY_GUST_MS);
    });
  };

  const startle = () => {
    startledUntilRef.current = performance.now() + BREATHE_STARTLE_MS;
    springsRef.current.forEach((spring, i) => {
      spring.start({ y: 0, rotation: tilts[i] * 14, scale: BREATHE_STARTLE_SCALE });
    });
  };

  const playFacet = (k: number) => {
    const indices = facets[k];
    const measured = measure();
    if (!indices || !measured || facetBusyRef.current[k]) return;
    const { fontSize } = measured;
    const els = indices.map((i) => charRefs.current[i]);
    const kind = k % 4;
    let duration = 0;
    facetBusyRef.current[k] = true;
    facetTweensRef.current[k]?.progress(1).kill();
    if (kind === 0) {
      indices.forEach((i, j) => {
        els[j]?.classList.add(blurred);
        springsRef.current[i]?.start({ scale: FOCUS_SCALE });
      });
      later(() => {
        indices.forEach((i, j) => {
          els[j]?.classList.remove(blurred);
          springsRef.current[i]?.start(REST);
        });
      }, FOCUS_HOLD_MS);
      duration = FOCUS_HOLD_MS + FOCUS_CLEAR_MS;
    } else if (kind === 1) {
      const timeline = gsap.timeline();
      els.forEach((el, j) => {
        if (!el) return;
        timeline.fromTo(
          el,
          { y: -fontSize * STACK_DROP_EM, opacity: 0 },
          { y: 0, opacity: 1, duration: STACK_FALL_S, ease: "power3.in" },
          STACK_WAIT_S + j * STACK_STAGGER_S,
        );
      });
      facetTweensRef.current[k] = timeline;
      duration = (STACK_WAIT_S + els.length * STACK_STAGGER_S + STACK_FALL_S) * 1000;
    } else if (kind === 2) {
      indices.forEach((i, j) => {
        later(() => {
          springsRef.current[i]?.start({
            y: -fontSize * FLOURISH_RISE_EM,
            rotation: (j % 2 ? 1 : -1) * FLOURISH_TILT_DEG,
            scale: FLOURISH_SCALE,
          });
        }, j * FLOURISH_STAGGER_MS);
        later(() => springsRef.current[i]?.start(REST), j * FLOURISH_STAGGER_MS + FLOURISH_HOLD_MS);
      });
      duration = indices.length * FLOURISH_STAGGER_MS + FLOURISH_HOLD_MS + FLOURISH_SETTLE_MS;
    } else {
      const timeline = gsap.timeline();
      const step = GEAR_TOOTH_S + GEAR_PAUSE_S;
      els.forEach((el, j) => {
        if (!el) return;
        const turn = ((j % 2 ? -1 : 1) * 360) / GEAR_TEETH;
        for (let tooth = 0; tooth < GEAR_TEETH; tooth++) {
          timeline.to(
            el,
            { rotation: turn * (tooth + 1), duration: GEAR_TOOTH_S, ease: "power2.inOut" },
            tooth * step,
          );
        }
        timeline.set(el, { rotation: 0 }, GEAR_TEETH * step);
      });
      facetTweensRef.current[k] = timeline;
      duration = GEAR_TEETH * step * 1000;
    }
    later(() => {
      facetBusyRef.current[k] = false;
    }, duration);
  };

  const playFacets = () => {
    facets.forEach((_, k) => later(() => playFacet(k), k * FACET_GAP_MS));
  };

  const facetAt = (clientX: number) => {
    const measured = measure();
    if (!measured) return -1;
    const nearest = nearestIndex(measured.centers, clientX);
    return facets.findIndex((group) => group.includes(nearest));
  };

  const breeze = () => {
    clearTimers();
    springsRef.current.forEach((spring, i) => {
      later(() => {
        spring.impulse({
          x: DRIFT_BREEZE,
          y: -DRIFT_BREEZE * 0.3,
          rotation: tilts[i] * DRIFT_BREEZE * 0.6,
        });
      }, i * DRIFT_BREEZE_STAGGER_MS);
    });
  };

  const orbit = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const radius = measured.fontSize * FREE_ORBIT_EM;
    for (let step = 1; step <= FREE_ORBIT_STEPS; step++) {
      later(() => {
        springsRef.current.forEach((spring, i) => {
          const phase = i * Math.PI;
          const angle = (step / FREE_ORBIT_STEPS) * Math.PI * 2 + phase;
          spring.start({
            x: radius * (Math.cos(angle) - Math.cos(phase)),
            y: radius * (Math.sin(angle) - Math.sin(phase)),
          });
        });
      }, step * FREE_ORBIT_STEP_MS);
    }
    later(
      () => {
        for (const spring of springsRef.current) spring.start(REST);
        busyRef.current = false;
      },
      (FREE_ORBIT_STEPS + 1) * FREE_ORBIT_STEP_MS,
    );
  };

  const lens = (clientX: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const radius = fontSize * MAGNIFY_RADIUS_EM;
    centers.forEach((cx, i) => {
      const dx = (clientX - cx) / radius;
      const influence = Math.exp(-dx * dx);
      springsRef.current[i]?.start({
        x: -dx * influence * fontSize * MAGNIFY_SPREAD_EM,
        y: -influence * fontSize * MAGNIFY_RISE_EM,
        scale: 1 + influence * MAGNIFY_SCALE,
      });
    });
  };

  const sweep = () => {
    const rootEl = rootRef.current;
    const measured = measure();
    if (busyRef.current || !rootEl || !measured) return;
    busyRef.current = true;
    clearTimers();
    const rect = rootEl.getBoundingClientRect();
    const margin = measured.fontSize * MAGNIFY_RADIUS_EM;
    const from = rect.left - margin;
    const span = rect.width + margin * 2;
    for (let step = 0; step <= MAGNIFY_SWEEP_STEPS; step++) {
      later(() => lens(from + (span * step) / MAGNIFY_SWEEP_STEPS), step * MAGNIFY_SWEEP_STEP_MS);
    }
    later(
      () => {
        for (const spring of springsRef.current) spring.start(REST);
        busyRef.current = false;
      },
      (MAGNIFY_SWEEP_STEPS + 1) * MAGNIFY_SWEEP_STEP_MS,
    );
  };

  const strike = () => {
    if (strikeRef.current?.isActive()) return;
    const els = charRefs.current.slice(0, chars.length).filter((el) => el !== null);
    strikeRef.current = gsap
      .timeline()
      .to(els, {
        rotation: 360,
        duration: STRIKE_TURN_S,
        ease: "power4.out",
        stagger: STRIKE_STAGGER_S,
      })
      .set(els, { rotation: 0 });
  };

  const join = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const { fontSize } = measured;
    const seam = Math.ceil(chars.length / 2);
    const gap = fontSize * JOIN_GAP_EM;
    springsRef.current.forEach((spring, i) => spring.start({ x: i < seam ? -gap : gap }));
    later(() => {
      for (const spring of springsRef.current) spring.start({ x: 0 });
    }, JOIN_HOLD_MS);
    let longest = 0;
    springsRef.current.forEach((spring, i) => {
      const distance = i < seam ? seam - 1 - i : i - seam;
      const at = JOIN_HOLD_MS + JOIN_CONTACT_MS + distance * JOIN_RIPPLE_STAGGER_MS;
      longest = Math.max(longest, at + JOIN_RIPPLE_HOLD_MS);
      later(() => spring.start({ y: -fontSize * JOIN_RIPPLE_EM }), at);
      later(() => spring.start(REST), at + JOIN_RIPPLE_HOLD_MS);
    });
    later(() => {
      busyRef.current = false;
    }, longest);
  };

  const unite = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const { fontSize } = measured;
    const dots = chars.flatMap((c, i) => (c === "・" ? [i] : []));
    const dotWidth = charRefs.current[dots[0]]?.offsetWidth ?? 0;
    chars.forEach((_, i) => {
      const before = dots.filter((dot) => dot < i).length;
      springsRef.current[i]?.start(
        dots.includes(i) ? { scale: 0 } : { x: (dots.length / 2 - before) * dotWidth },
      );
    });
    later(() => {
      for (const spring of springsRef.current) spring.start({ y: -fontSize * UNITE_STEP_EM });
    }, UNITE_FUSE_MS);
    later(() => {
      for (const spring of springsRef.current) spring.start({ y: 0 });
    }, UNITE_FUSE_MS + UNITE_STEP_HOLD_MS);
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, UNITE_HOLD_MS);
  };

  const tidy = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    springsRef.current.forEach((spring, i) => {
      spring.start(askewPose(measured.fontSize));
      later(() => spring.start(REST), TEND_TIDY_WAIT_MS + i * TEND_TIDY_STAGGER_MS);
    });
    later(
      () => {
        busyRef.current = false;
      },
      TEND_TIDY_WAIT_MS + chars.length * TEND_TIDY_STAGGER_MS,
    );
  };

  const shudder = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const reach = measured.fontSize * FIRM_JOLT_EM;
    for (let jolt = 0; jolt < FIRM_JOLTS; jolt++) {
      const x = (jolt % 2 ? -1 : 1) * reach * (1 - jolt / FIRM_JOLTS);
      later(() => {
        for (const spring of springsRef.current) spring.start({ x });
      }, jolt * FIRM_JOLT_MS);
    }
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, FIRM_JOLTS * FIRM_JOLT_MS);
  };

  // 揺れ幅を線形に絞ると終盤がすぐ止まり、落ち着いていく間が出ない
  const steady = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const { fontSize } = measured;
    for (let swing = 0; swing < STEADY_SWINGS; swing++) {
      const left = 1 - swing / STEADY_SWINGS;
      const amp = left * left;
      const side = swing % 2 ? -1 : 1;
      springsRef.current.forEach((spring, i) => {
        const grain = 0.75 + 0.25 * Math.abs(tilts[i]);
        later(
          () =>
            spring.start({
              x: side * fontSize * STEADY_REACH_EM * amp,
              y: -Math.abs(tilts[i]) * fontSize * STEADY_LIFT_EM * amp,
              rotation: side * STEADY_TILT_DEG * amp * grain,
            }),
          swing * STEADY_SWING_MS + i * STEADY_STAGGER_MS,
        );
      });
    }
    const end = STEADY_SWINGS * STEADY_SWING_MS + chars.length * STEADY_STAGGER_MS;
    later(() => {
      for (const spring of springsRef.current)
        spring.start({ ...REST, y: fontSize * STEADY_SETTLE_EM });
    }, end);
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, end + STEADY_SETTLE_MS);
  };

  const assemble = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const { fontSize } = measured;
    const springs = springsRef.current;
    const center = (springs.length - 1) / 2;
    springs.forEach((spring, i) => {
      spring.start({
        x:
          ((i - center) * PIECE_GAP_EM + tilts[(i + 3) % tilts.length] * PIECE_DRIFT_EM) * fontSize,
        y: (PIECE_REST_EM + tilts[(i + 2) % tilts.length] * PIECE_DRIFT_EM) * fontSize,
        rotation: tilts[i] * PIECE_TILT_DEG,
        scale: PIECE_LYING,
      });
    });
    springs.forEach((spring, i) => {
      const at = PIECE_SCATTER_MS + i * PIECE_STEP_MS;
      later(
        () =>
          spring.start({
            y: -PIECE_LIFT_EM * fontSize,
            rotation: tilts[i] * PIECE_TILT_DEG * 0.4,
            scale: PIECE_LIFT,
          }),
        at,
      );
      later(() => spring.start({ x: 0, rotation: 0 }), at + PIECE_CARRY_MS);
      later(() => {
        spring.start({ y: PIECE_PRESS_EM * fontSize, scale: PIECE_PRESS });
        springs[i - 1]?.start({ x: -PIECE_NUDGE_EM * fontSize });
      }, at + PIECE_PRESS_MS);
      later(() => {
        spring.start(REST);
        springs[i - 1]?.start(REST);
      }, at + PIECE_RELEASE_MS);
    });
    later(
      () => {
        busyRef.current = false;
      },
      PIECE_SCATTER_MS + (springs.length - 1) * PIECE_STEP_MS + PIECE_RELEASE_MS * 2,
    );
  };

  const sinkAt = (clientX: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const radius = fontSize * CUSHION_RADIUS_EM;
    centers.forEach((cx, i) => {
      const dx = (clientX - cx) / radius;
      const influence = Math.exp(-dx * dx);
      springsRef.current[i]?.start({
        y: influence * fontSize * CUSHION_SINK_EM,
        scale: 1 - influence * CUSHION_SHRINK,
      });
    });
  };

  const cushion = () => {
    const rootEl = rootRef.current;
    if (busyRef.current || !rootEl) return;
    busyRef.current = true;
    clearTimers();
    const rect = rootEl.getBoundingClientRect();
    sinkAt(rect.left + rect.width / 2);
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, CUSHION_HOLD_MS);
  };

  const vanish = (centers: number[], fontSize: number, clientX: number) =>
    centers.map((cx) => Math.max(-1, Math.min(1, (cx - clientX) / fontSize)));

  const recede = (clientX: number) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const radius = fontSize * DELIVER_SINK_RADIUS_EM;
    const away = vanish(centers, fontSize, clientX);
    centers.forEach((cx, i) => {
      const dx = (clientX - cx) / radius;
      const influence = Math.exp(-dx * dx);
      const depth = DELIVER_SINK_FLOOR + (1 - DELIVER_SINK_FLOOR) * influence;
      springsRef.current[i]?.start({
        x: -away[i] * depth * fontSize * DELIVER_GATHER_EM,
        y: influence * fontSize * DELIVER_DIP_EM,
        rotation: 0,
        scale: 1 - depth * DELIVER_SINK,
      });
    });
  };

  const deliver = (clientX: number, sunkFor = 0) => {
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    busyRef.current = true;
    clearTimers();
    recede(clientX);
    const from = nearestIndex(centers, clientX);
    const away = vanish(centers, fontSize, clientX);
    const sink = Math.max(0, DELIVER_SINK_MS - sunkFor);
    let end = 0;
    centers.forEach((_, i) => {
      const steps = Math.abs(i - from);
      const at = sink + steps * DELIVER_STAGGER_MS;
      const force =
        DELIVER_SWELL_FLOOR + (1 - DELIVER_SWELL_FLOOR) * Math.exp(-steps * DELIVER_SWELL_FALLOFF);
      later(() => {
        springsRef.current[i]?.start({
          x: away[i] * force * fontSize * DELIVER_SPREAD_EM,
          y: -force * fontSize * DELIVER_RISE_EM,
          rotation: tilts[i] * DELIVER_TILT_DEG,
          scale: 1 + force * DELIVER_SWELL,
        });
      }, at);
      later(() => springsRef.current[i]?.start(REST), at + DELIVER_HOLD_MS);
      end = Math.max(end, at + DELIVER_HOLD_MS);
    });
    later(() => {
      busyRef.current = false;
    }, end);
  };

  const pull = (index: number, x: number, y: number, fontSize: number) => {
    springsRef.current.forEach((spring, i) => {
      const hold = Math.exp(-Math.abs(i - index) * WEB_FALLOFF);
      spring.start({
        x: x * hold,
        y: y * hold,
        rotation: Math.sign(index - i) * (y / fontSize) * hold * WEB_TILT_DEG,
      });
    });
  };

  const snap = (index: number) => {
    clearTimers();
    springsRef.current.forEach((spring, i) => {
      later(() => spring.start(REST), Math.abs(i - index) * WEB_SNAP_STAGGER_MS);
    });
  };

  const tug = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    const index = Math.floor(chars.length / 2);
    pull(index, measured.fontSize * 0.4, -measured.fontSize * 1.1, measured.fontSize);
    later(() => {
      snap(index);
      later(() => {
        busyRef.current = false;
      }, chars.length * WEB_SNAP_STAGGER_MS);
    }, WEB_DEMO_HOLD_MS);
  };

  const nod = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const dip = measured.fontSize * NOD_DIP_EM;
    [dip, 0, dip * 0.7, 0].forEach((y, beat) => {
      later(() => {
        for (const spring of springsRef.current) spring.start({ y });
      }, beat * NOD_BEAT_MS);
    });
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, 4 * NOD_BEAT_MS);
  };

  const shake = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const reach = measured.fontSize * SHAKE_REACH_EM;
    [-1, 1, -0.6, 0.6, 0].forEach((side, beat) => {
      later(() => {
        for (const spring of springsRef.current) {
          spring.start({ x: side * reach, rotation: side * SHAKE_TILT_DEG });
        }
      }, beat * SHAKE_BEAT_MS);
    });
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
      busyRef.current = false;
    }, 5 * SHAKE_BEAT_MS);
  };

  const stroll = () => {
    if (busyRef.current) return;
    const measured = measure();
    if (!measured) return;
    const { fontSize } = measured;
    busyRef.current = true;
    const count = chars.length;
    const stride = fontSize * WALK_STRIDE_EM;
    const step = (i: number, at: number, toStep: number, foot: number) => {
      later(() => {
        springsRef.current[i]?.start({
          x: stride * toStep,
          y: -fontSize * 0.17,
          rotation: foot * 9,
        });
      }, at);
      later(() => springsRef.current[i]?.start({ y: 0, rotation: -foot * 3 }), at + WALK_LAND_MS);
    };
    const arrive = WALK_STEPS * WALK_STEP_MS + (count - 1) * WALK_FOLLOW_MS;
    const depart = arrive + WALK_PAUSE_MS;
    for (let i = 0; i < count; i++) {
      const outLag = (count - 1 - i) * WALK_FOLLOW_MS;
      const backLag = i * WALK_FOLLOW_MS;
      for (let k = 1; k <= WALK_STEPS; k++) {
        step(i, outLag + (k - 1) * WALK_STEP_MS, k, (i + k) % 2 ? 1 : -1);
      }
      later(() => springsRef.current[i]?.start({ rotation: -8 }), arrive + 60 + i * 30);
      later(() => springsRef.current[i]?.start({ rotation: 6 }), arrive + 260 + i * 30);
      for (let k = WALK_STEPS - 1; k >= 0; k--) {
        const at = depart + backLag + (WALK_STEPS - 1 - k) * WALK_STEP_MS;
        step(i, at, k, (i + k) % 2 ? -1 : 1);
      }
      later(() => springsRef.current[i]?.start(REST), depart + backLag + WALK_STEPS * WALK_STEP_MS);
    }
    later(
      () => {
        busyRef.current = false;
      },
      depart + (count - 1) * WALK_FOLLOW_MS + WALK_STEPS * WALK_STEP_MS,
    );
  };

  const track = () => {
    const rootEl = rootRef.current;
    if (busyRef.current || !rootEl) return;
    const measured = measure();
    if (!measured) return;
    const { fontSize } = measured;
    busyRef.current = true;
    const align = getComputedStyle(rootEl).textAlign;
    const last = chars.length - 1;
    const anchor = align === "left" || align === "start" ? 0 : last / 2;
    chars.forEach((_, i) => {
      springsRef.current[i]?.start({ x: (i - anchor) * fontSize * 0.07 });
      later(
        () => springsRef.current[i]?.start(REST),
        TRACK_HOLD_MS + Math.abs(i - anchor) * TRACK_RETURN_STAGGER_MS,
      );
    });
    later(
      () => {
        busyRef.current = false;
      },
      TRACK_HOLD_MS + Math.max(anchor, last - anchor) * TRACK_RETURN_STAGGER_MS,
    );
  };

  const type = () => {
    const caretEl = caretRef.current;
    if (busyRef.current || !caretEl) return;
    busyRef.current = true;
    const els = charRefs.current.slice(0, chars.length);
    for (const el of els) el?.classList.add(untyped);
    const edge = (i: number, after: boolean) => {
      const el = els[i];
      const wordEl = el?.parentElement;
      if (!el || !wordEl) return 0;
      return wordEl.offsetLeft + el.offsetLeft + (after ? el.offsetWidth : 0);
    };
    const moveCaret = (x: number) => {
      caretEl.style.transform = `translateX(${x}px)`;
    };
    caretEl.style.opacity = "1";
    moveCaret(edge(0, false));

    let at = 0;
    words.forEach((w, wi) => {
      w.chars.forEach((_, j) => {
        const i = w.start + j;
        at +=
          TYPE_KEY_MIN_MS +
          Math.random() * TYPE_KEY_JITTER_MS +
          (wi > 0 && j === 0 ? TYPE_SPACE_MS : 0);
        for (let k = 0; k <= TYPE_GLYPH_STEPS; k++) {
          later(
            () => {
              const el = els[i];
              if (!el) return;
              if (k === TYPE_GLYPH_STEPS) {
                el.classList.remove(glyph);
                springsRef.current[i]?.start(REST);
                return;
              }
              el.dataset.glyph = TYPE_GLYPHS[Math.floor(Math.random() * TYPE_GLYPHS.length)];
              if (k > 0) return;
              el.classList.remove(untyped);
              el.classList.add(glyph);
              springsRef.current[i]?.start({ scale: TYPE_GLYPH_SCALE });
              moveCaret(edge(i, true));
            },
            at + k * TYPE_GLYPH_MS,
          );
        }
      });
    });
    later(
      () => {
        caretEl.style.opacity = "0";
        busyRef.current = false;
      },
      at + TYPE_GLYPH_STEPS * TYPE_GLYPH_MS + TYPE_CARET_LINGER_MS,
    );
  };

  const perform = (score: Score) => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    const cues = score(measured.fontSize, tilts).sort((first, second) => first[0] - second[0]);
    const end = (cues[cues.length - 1]?.[0] ?? 0) + SCORE_REST_MS;
    let elapsed = 0;
    let next = 0;
    const tick = (_time: number, deltaTime: number) => {
      for (; next < cues.length && cues[next][0] <= elapsed; next++) {
        springsRef.current[cues[next][1]]?.start(cues[next][2]);
      }
      if (elapsed >= end) {
        gsap.ticker.remove(tick);
        scoreTickRef.current = null;
        for (const spring of springsRef.current) spring.start(REST);
        busyRef.current = false;
        return;
      }
      // 重いフレームの経過時間をそのまま進めると、同じ文字の合図がまとめて流れ、その文字は動かずに終わる
      elapsed += Math.min(deltaTime, SCORE_FRAME_CAP_MS);
    };
    scoreTickRef.current = tick;
    gsap.ticker.add(tick);
  };

  const sheen = () => {
    const rootEl = rootRef.current;
    const measured = measure();
    if (busyRef.current || !rootEl || !measured) return;
    busyRef.current = true;
    const els = charRefs.current.slice(0, chars.length);
    const lefts = els.map((el) => (el?.parentElement?.offsetLeft ?? 0) + (el?.offsetLeft ?? 0));
    els.forEach((el, i) => el?.style.setProperty("--left", `${lefts[i]}px`));
    const band = measured.fontSize * sheenBandEm;
    const light = { x: -band };
    const shine = () => {
      rootEl.style.setProperty("--sheen", `${light.x}px`);
      els.forEach((el, i) => {
        if (!el) return;
        const distance = (light.x - lefts[i] - el.offsetWidth / 2) / band;
        const glow = SHEEN_GLOW * Math.exp(-distance * distance);
        el.style.filter = `drop-shadow(0 0 ${SHEEN_GLOW_EM}em rgba(255, 255, 255, ${glow.toFixed(3)}))`;
      });
    };
    shine();
    rootEl.classList.add(sheening);
    sheenRef.current = gsap.to(light, {
      x: rootEl.offsetWidth + band,
      duration: SHEEN_S,
      ease: "sine.inOut",
      onUpdate: shine,
      onComplete: () => {
        rootEl.classList.remove(sheening);
        for (const el of els) el?.style.removeProperty("filter");
        busyRef.current = false;
      },
    });
  };

  // 柔らかいばね1本のままだと、締めて収める瞬間がもったりして輪郭が立たない
  const hone = () => {
    const measured = measure();
    if (busyRef.current || !measured) return;
    busyRef.current = true;
    clearTimers();
    const { fontSize } = measured;
    const els = charRefs.current.slice(0, chars.length).filter((el) => el !== null);
    const center = (chars.length - 1) / 2;
    springsRef.current.forEach((spring, i) => {
      spring.config(DISCERN_ROUGH_SPRING);
      spring.start({
        x: ((i - center) * DISCERN_SPREAD_EM + tilts[i] * DISCERN_JITTER_EM) * fontSize,
        y: tilts[(i + 1) % tilts.length] * DISCERN_JITTER_EM * fontSize,
        rotation: tilts[i] * DISCERN_TILT_DEG,
        scale: 1 + tilts[i] * DISCERN_SWELL,
      });
    });
    honeRef.current?.kill();
    honeRef.current = gsap.fromTo(
      els,
      { filter: "blur(0px)" },
      {
        filter: `blur(${fontSize * DISCERN_BLUR_EM}px)`,
        duration: DISCERN_ROUGH_MS / 1000,
        ease: "power1.out",
      },
    );
    later(() => {
      springsRef.current.forEach((spring, i) => {
        spring.config(DISCERN_EDGE_SPRING);
        spring.start({
          x: -(i - center) * DISCERN_HONE_EM * fontSize,
          y: 0,
          rotation: 0,
          scale: DISCERN_HONE_SCALE,
        });
      });
      honeRef.current?.kill();
      honeRef.current = gsap.to(els, {
        filter: "blur(0px)",
        duration: DISCERN_HONE_MS / 1000,
        ease: "power3.in",
        onComplete: () => {
          for (const el of els) el.style.removeProperty("filter");
        },
      });
    }, DISCERN_ROUGH_MS);
    later(() => {
      for (const spring of springsRef.current) spring.start(REST);
    }, DISCERN_ROUGH_MS + DISCERN_HONE_MS);
    later(
      () => {
        for (const spring of springsRef.current) spring.config(DISCERN_ROUGH_SPRING);
        busyRef.current = false;
      },
      DISCERN_ROUGH_MS + DISCERN_HONE_MS + DISCERN_SETTLE_MS,
    );
  };

  const arrange = () => {
    if (placedRef.current) {
      placedRef.current = null;
      for (const spring of springsRef.current) spring.start(REST);
      return;
    }
    clearTimers();
    for (const spring of springsRef.current) spring.start({ scale: PLACE_LIFT });
    later(() => {
      for (const spring of springsRef.current) spring.start({ scale: 1 });
    }, PLACE_HINT_MS);
  };

  const carve = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    clearTimers();
    const els = charRefs.current.slice(0, chars.length);
    const strike = (i: number) => {
      springsRef.current[i]?.impulse({ y: CARVE_KICK, rotation: tilts[i] * CARVE_TWIST });
    };
    els.forEach((el, i) => {
      if (!el) return;
      el.style.setProperty("--cut", CARVE_CUTS[0]);
      el.style.setProperty("--block", "1");
      el.style.setProperty("--flip", i % 2 ? "-1" : "1");
      el.classList.add(carving);
      const start = CARVE_WAIT_MS + i * CARVE_STAGGER_MS;
      CARVE_CUTS.forEach((cut, k) => {
        if (k === 0) return;
        later(
          () => {
            el.style.setProperty("--cut", cut);
            strike(i);
          },
          start + (k - 1) * CARVE_STRIKE_MS,
        );
      });
      later(
        () => {
          el.style.setProperty("--block", "0");
          strike(i);
        },
        start + (CARVE_CUTS.length - 1) * CARVE_STRIKE_MS,
      );
    });
    later(
      () => {
        for (const el of els) el?.classList.remove(carving);
        busyRef.current = false;
      },
      CARVE_WAIT_MS +
        (chars.length - 1) * CARVE_STAGGER_MS +
        (CARVE_CUTS.length - 1) * CARVE_STRIKE_MS +
        CARVE_FADE_MS,
    );
  };

  const draft = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    clearTimers();
    const els = charRefs.current.slice(0, chars.length);
    for (const el of els) el?.classList.add(outlined);
    els.forEach((el, i) => {
      const at = DRAFT_HOLD_MS + i * DRAFT_STAGGER_MS;
      later(() => {
        el?.classList.remove(outlined);
        springsRef.current[i]?.start({ scale: DRAFT_POP });
      }, at);
      later(() => springsRef.current[i]?.start(REST), at + DRAFT_POP_MS);
    });
    later(
      () => {
        busyRef.current = false;
      },
      DRAFT_HOLD_MS + chars.length * DRAFT_STAGGER_MS + DRAFT_POP_MS,
    );
  };

  const play = () => {
    if (isScored(variant)) perform(SCORES[variant]);
    else if (variant === "draft") draft();
    else if (variant === "sheen") sheen();
    else if (variant === "carve") carve();
    else if (variant === "discern") hone();
    else if (variant === "place") arrange();
    else if (variant === "walk") stroll();
    else if (variant === "track") track();
    else if (variant === "type") type();
    else if (variant === "sway") gust();
    else if (variant === "breathe") startle();
    else if (variant === "facets") playFacets();
    else if (variant === "drift") breeze();
    else if (variant === "free") orbit();
    else if (variant === "magnify") sweep();
    else if (variant === "strike") strike();
    else if (variant === "join") join();
    else if (variant === "unite") unite();
    else if (variant === "tend") tidy();
    else if (variant === "firm") shudder();
    else if (variant === "steady") steady();
    else if (variant === "piece") assemble();
    else if (variant === "cushion") cushion();
    else if (variant === "web") tug();
    else if (variant === "respond") nod();
    else if (variant === "deliver") {
      const rect = rootRef.current?.getBoundingClientRect();
      if (rect) deliver(rect.left + rect.width / 2);
    }
  };

  const followsPointer =
    variant === "lift" ||
    variant === "break" ||
    variant === "press" ||
    variant === "breathe" ||
    variant === "facets" ||
    variant === "drift" ||
    variant === "free" ||
    variant === "magnify" ||
    variant === "cushion" ||
    variant === "respond" ||
    variant === "place" ||
    variant === "web";

  const autoPlayRef = useRef<() => void>(() => {});
  useEffect(() => {
    respondRef.current = (vertical) => {
      if (vertical) nod();
      else shake();
    };
    autoPlayRef.current = () => {
      const rootEl = rootRef.current;
      if (!rootEl || reducedMotion()) return;
      armedRef.current = true;
      const rect = rootEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      if (variant === "lift") wave(centerX);
      else if (variant === "break") shatter(centerX);
      else if (variant === "press") {
        press(centerX, rect.top + rect.height / 2);
      } else play();
    };
  });

  useEffect(() => {
    const rootEl = rootRef.current;
    if (autoPlayDelay === undefined || !rootEl) return;
    const hold = variant === "facets" ? facetCount * FACET_GAP_MS + FACET_REST_MS : AUTOPLAY_GAP_MS;
    let cancel: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        cancel = queueAutoPlay(rootEl, autoPlayDelay, hold, () => autoPlayRef.current());
      },
      { rootMargin: `0px 0px -${AUTOPLAY_START_MARGIN} 0px` },
    );
    observer.observe(rootEl);
    return () => {
      observer.disconnect();
      cancel?.();
    };
  }, [autoPlayDelay, facetCount, variant]);

  const onPointerEnter = (e: PointerEvent) => {
    armedRef.current = true;
    if (followsPointer || e.pointerType !== "mouse" || reducedMotion()) return;
    if (variant === "deliver") {
      if (!busyRef.current) deliver(e.clientX);
      return;
    }
    const measured = measure();
    if (variant !== "open" || !measured) {
      play();
      return;
    }
    heldOpenRef.current = true;
    for (const [at, i, pose] of SCORES.open(measured.fontSize, tilts)) {
      if (at === 0) springsRef.current[i]?.start(pose);
    }
  };

  const release = () => {
    const tugged = tugRef.current;
    if (tugged) {
      draggedRef.current = tugged.moved;
      tugRef.current = null;
      snap(tugged.index);
      if (!tugged.moved) {
        springsRef.current.forEach((spring, i) => {
          spring.impulse({ y: -WEB_PLUCK * Math.exp(-Math.abs(i - tugged.index) * WEB_FALLOFF) });
        });
      }
    }
    const held = heldRef.current;
    if (held) {
      draggedRef.current = held.moved;
      heldRef.current = null;
      if (held.at) placedRef.current = held.at;
      for (const spring of springsRef.current) spring.start({ scale: 1 });
    }
    const grab = grabRef.current;
    if (!grab) return;
    draggedRef.current = grab.moved;
    grabRef.current = null;
    for (const spring of springsRef.current) spring.start(REST);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (variant === "web") {
      const measured = measure();
      if (!measured || reducedMotion()) return;
      clearTimers();
      busyRef.current = false;
      draggedRef.current = false;
      tugRef.current = {
        x: e.clientX,
        y: e.clientY,
        index: nearestIndex(measured.centers, e.clientX),
        moved: false,
      };
      pull(tugRef.current.index, 0, measured.fontSize * WEB_PRESS_EM, measured.fontSize);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (variant === "place") {
      if (reducedMotion()) return;
      clearTimers();
      draggedRef.current = false;
      heldRef.current = { x: e.clientX, y: e.clientY, moved: false };
      for (const spring of springsRef.current) spring.start({ scale: PLACE_LIFT });
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (variant === "free") {
      if (reducedMotion()) return;
      clearTimers();
      busyRef.current = false;
      draggedRef.current = false;
      grabRef.current = { x: e.clientX, y: e.clientY, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (variant === "cushion" && !busyRef.current && !reducedMotion()) sinkAt(e.clientX);
    if (variant === "deliver" && !reducedMotion()) {
      clearTimers();
      busyRef.current = false;
      sunkAtRef.current = performance.now();
      recede(e.clientX);
    }
    if (variant !== "press" || reducedMotion()) return;
    pressingRef.current = true;
    reboundAtRef.current = performance.now() + PRESS_HOLD_MS;
    dent(e.clientX, e.clientY, 1);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (variant === "free" || variant === "web" || variant === "place") release();
    if (variant !== "press" || !pressingRef.current) return;
    letGo(e, e.pointerType === "mouse");
  };

  const onPointerCancel = (e: PointerEvent) => {
    if (variant === "free" || variant === "web" || variant === "place") release();
    if (variant === "press") letGo(e, false);
    if (variant === "deliver") for (const spring of springsRef.current) spring.start(REST);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (variant === "press") {
      if (reducedMotion()) return;
      if (pressingRef.current) dent(e.clientX, e.clientY, 1);
      else if (e.pointerType === "mouse") dent(e.clientX, e.clientY, PRESS_HOVER_DEPTH);
      return;
    }
    if (variant === "web") {
      const tugged = tugRef.current;
      const measured = measure();
      if (!tugged || !measured) return;
      const limit = measured.fontSize * WEB_STRETCH_EM;
      const stretch = (moved: number) => limit * Math.tanh(moved / limit);
      const x = e.clientX - tugged.x;
      const y = e.clientY - tugged.y;
      if (Math.hypot(x, y) > FREE_DRAG_SLOP_PX) tugged.moved = true;
      if (!tugged.moved) return;
      pull(tugged.index, stretch(x), stretch(y), measured.fontSize);
      return;
    }
    if (variant === "magnify") {
      if (e.pointerType !== "mouse" || busyRef.current || reducedMotion()) return;
      lens(e.clientX);
      return;
    }
    if (variant === "cushion") {
      if (e.pointerType !== "mouse" || busyRef.current || reducedMotion()) return;
      sinkAt(e.clientX);
      return;
    }
    if (variant === "drift") {
      if (e.pointerType !== "mouse" || reducedMotion()) return;
      const now = performance.now();
      const last = lastPointerRef.current;
      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
      const measured = measure();
      if (!last || !measured) return;
      const elapsed = now - last.time;
      if (elapsed <= 0 || elapsed > DRIFT_GAP_MS) return;
      const speed = (moved: number) =>
        Math.max(-DRIFT_MAX_SPEED, Math.min(DRIFT_MAX_SPEED, moved / elapsed));
      const vx = speed(e.clientX - last.x);
      const vy = speed(e.clientY - last.y);
      const radius = measured.fontSize * DRIFT_RADIUS_EM;
      measured.centers.forEach((cx, i) => {
        const dx = (e.clientX - cx) / radius;
        const dy = (e.clientY - measured.middles[i]) / radius;
        const influence = Math.exp(-(dx * dx + dy * dy));
        springsRef.current[i]?.impulse({
          x: vx * influence * DRIFT_PUSH,
          y: vy * influence * DRIFT_PUSH,
          rotation: vx * influence * tilts[i] * DRIFT_SPIN,
        });
      });
      return;
    }
    if (variant === "place") {
      const held = heldRef.current;
      const measured = measure();
      const rootEl = rootRef.current;
      if (!held || !measured || !rootEl) return;
      const x = e.clientX - held.x;
      const y = e.clientY - held.y;
      if (Math.hypot(x, y) > FREE_DRAG_SLOP_PX) held.moved = true;
      if (!held.moved) return;
      const from = placedRef.current ?? { x: 0, y: 0 };
      const rect = rootEl.getBoundingClientRect();
      // transform ではみ出した分もスクロール範囲に入る
      const bounds = rootEl.closest(`[${PLAYFUL_BOUNDS_ATTRIBUTE}]`)?.getBoundingClientRect() ?? {
        top: -window.scrollY,
        right: window.innerWidth,
        bottom: document.documentElement.scrollHeight - window.scrollY,
        left: 0,
      };
      const within = (moved: number, min: number, max: number) =>
        Math.max(Math.min(min, 0), Math.min(Math.max(max, 0), moved));
      held.at = {
        x: within(
          from.x + x,
          bounds.left + BREAK_EDGE_PX - rect.left,
          bounds.right - BREAK_EDGE_PX - rect.right,
        ),
        y: within(
          from.y + y,
          bounds.top + BREAK_EDGE_PX - rect.top,
          bounds.bottom - BREAK_EDGE_PX - rect.bottom,
        ),
      };
      for (const spring of springsRef.current) spring.start({ ...held.at });
      return;
    }
    if (variant === "free") {
      if (reducedMotion()) return;
      const grab = grabRef.current;
      if (grab) {
        const x = e.clientX - grab.x;
        const y = e.clientY - grab.y;
        if (Math.hypot(x, y) > FREE_DRAG_SLOP_PX) grab.moved = true;
        for (const spring of springsRef.current) spring.start({ x, y });
        return;
      }
      const measured = measure();
      if (e.pointerType !== "mouse" || busyRef.current || !measured) return;
      const reach = measured.fontSize * FREE_REACH_EM;
      const toward = (offset: number) => Math.max(-reach, Math.min(reach, offset * FREE_FOLLOW));
      measured.centers.forEach((cx, i) => {
        springsRef.current[i]?.start({
          x: toward(e.clientX - cx),
          y: toward(e.clientY - measured.middles[i]),
        });
      });
      return;
    }
    if (variant === "facets") {
      if (e.pointerType !== "mouse" || reducedMotion()) return;
      const k = facetAt(e.clientX);
      if (k === hoveredFacetRef.current) return;
      hoveredFacetRef.current = k;
      playFacet(k);
      return;
    }
    if (variant === "breathe") {
      if (e.pointerType !== "mouse" || reducedMotion()) return;
      const measured = measure();
      if (!measured) return;
      const radius = measured.fontSize * BREATHE_FLINCH_RADIUS_EM;
      flinchRef.current = measured.centers.map((cx) =>
        Math.exp(-(((e.clientX - cx) / radius) ** 2)),
      );
      return;
    }
    // タップでは pointerleave が来ず、変形したまま残る
    if (!followsPointer || e.pointerType !== "mouse" || busyRef.current || reducedMotion()) {
      return;
    }
    const measured = measure();
    if (!measured) return;
    const { fontSize, centers } = measured;
    const radius = fontSize * 1.6;
    centers.forEach((cx, i) => {
      const d = (e.clientX - cx) / radius;
      const influence = Math.exp(-d * d);
      const pose: Pose =
        variant === "lift"
          ? {
              x: 0,
              y: -influence * fontSize * 0.42,
              rotation: influence * tilts[i] * 16,
              scale: 1 + influence * 0.34,
            }
          : {
              x: influence * fontSize * (Math.random() - 0.5) * 0.5,
              y: influence * fontSize * (Math.random() - 0.5) * 0.5,
              rotation: influence * tilts[i] * 26,
              scale: 1,
            };
      hoverPosesRef.current[i] = pose;
      springsRef.current[i]?.start(pose);
    });
  };

  const onPointerLeave = (e: PointerEvent) => {
    heldOpenRef.current = false;
    if (variant === "press") {
      letGo(e, false);
      return;
    }
    flinchRef.current = [];
    lastPointerRef.current = null;
    if (variant === "drift" || variant === "respond" || variant === "web" || variant === "place") {
      return;
    }
    if (variant === "free" && grabRef.current) return;
    if (variant === "facets") {
      hoveredFacetRef.current = -1;
      return;
    }
    hoverPosesRef.current = chars.map(() => REST);
    if (busyRef.current) return;
    for (const s of springsRef.current) s.start(REST);
  };

  const onClick = (e: MouseEvent) => {
    haptic();
    triggerLiquidShockwave(e.clientX, e.clientY);
    if (reducedMotion()) return;
    if (variant === "lift") wave(e.clientX);
    else if (variant === "break") shatter(e.clientX);
    else if (variant === "facets") playFacet(facetAt(e.clientX));
    else if (variant === "deliver") {
      deliver(e.clientX, performance.now() - sunkAtRef.current);
      sunkAtRef.current = 0;
    } else if (variant !== "web" && !draggedRef.current && !heldOpenRef.current) play();
    draggedRef.current = false;
  };

  return (
    <span
      ref={rootRef}
      className={clsx(
        root,
        variant === "press" && pressable,
        variant === "sway" && swaying,
        variant === "facets" && faceted,
        (variant === "free" || variant === "place") && grabbable,
        variant === "web" && tuggable,
        className,
      )}
      onPointerEnter={onPointerEnter}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
    >
      <span className={visuallyHidden}>{text.replaceAll("\u200b", "")}</span>
      {variant === "type" && <span ref={caretRef} aria-hidden="true" className={caret} />}
      {words.map((w, wi) => (
        <Fragment key={wi}>
          {wi > 0 && (w.spaced ? " " : <wbr />)}
          <span aria-hidden="true" className={word}>
            {w.chars.map((c, j) => (
              <span
                key={j}
                className={char}
                ref={(el) => {
                  charRefs.current[w.start + j] = el;
                }}
              >
                {c}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

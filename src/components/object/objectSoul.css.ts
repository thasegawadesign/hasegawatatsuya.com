import { createVar, keyframes, style } from "@vanilla-extract/css";

export const soulCore = createVar();
export const soulMid = createVar();
export const soulVeil = createVar();
export const soulRim = createVar();
/** 3つの動きが揃って見えないよう、オブジェクトごとに変える */
export const soulPace = createVar();

const turn = keyframes({
  to: { transform: "rotate(1turn)" },
});

// 等間隔の拍は機械的に見えるので不揃いにしている
const breathe = keyframes({
  "0%": { transform: "translate(-4%, 3%) scale(0.86)", opacity: 0.42 },
  "23%": { transform: "translate(3%, -2%) scale(1.06)", opacity: 0.7 },
  "41%": { transform: "translate(5%, 4%) scale(0.92)", opacity: 0.5 },
  "68%": { transform: "translate(-2%, -5%) scale(1.12)", opacity: 0.7 },
  "84%": { transform: "translate(-5%, 1%) scale(0.9)", opacity: 0.45 },
  "100%": { transform: "translate(-4%, 3%) scale(0.86)", opacity: 0.42 },
});

const reducedMotion = "(prefers-reduced-motion: reduce)";

export const soulBody = style({
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  background: `radial-gradient(circle at 50% 50%, ${soulMid} 0%, ${soulVeil} 100%)`,
});

const wispBase = {
  position: "absolute",
  inset: "-18%",
  borderRadius: "100%",
  filter: "blur(26px)",
  mixBlendMode: "soft-light",
  animationName: turn,
  animationTimingFunction: "linear",
  animationIterationCount: "infinite",
  "@media": {
    [reducedMotion]: { animationName: "none" },
  },
} as const;

// 2枚の周期が割り切れると同じ模様が繰り返して見える
export const soulWispA = style({
  ...wispBase,
  background: `conic-gradient(from 40deg, transparent 0%, ${soulRim} 14%, transparent 31%, transparent 52%, ${soulCore} 63%, transparent 78%)`,
  opacity: 0.55,
  animationDuration: `calc(${soulPace} * 3.7)`,
});
export const soulWispB = style({
  ...wispBase,
  inset: "-6%",
  background: `conic-gradient(from 200deg, transparent 0%, ${soulCore} 9%, transparent 24%, transparent 61%, ${soulRim} 72%, transparent 88%)`,
  opacity: 0.4,
  animationDuration: `calc(${soulPace} * 2.3)`,
  animationDirection: "reverse",
});

export const soulHeart = style({
  position: "absolute",
  inset: "8%",
  borderRadius: "100%",
  background: `radial-gradient(circle at 50% 50%, ${soulCore} 0%, transparent 64%)`,
  animationName: breathe,
  animationDuration: soulPace,
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  "@media": {
    [reducedMotion]: { animationName: "none" },
  },
});

export const soulEdge = style({
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  boxShadow: `inset 0 0 0 1px rgba(255, 255, 255, 0.32), inset 0 0 28px ${soulRim}`,
  pointerEvents: "none",
});

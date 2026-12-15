import { soulCore, soulMid, soulPace, soulRim, soulVeil } from "@/components/object/objectSoul.css";
import { LAYER } from "@/styles/layers";
import { breakpoints } from "@/styles/styles.css";
import { keyframes, style } from "@vanilla-extract/css";

export const animateObject2 = keyframes({
  "0%": { transform: "translateY(-3%)" },
  "100%": { transform: "translateY(3%)" },
});
export const object2 = style({
  position: "fixed",
  zIndex: LAYER.orb,
  top: "43%",
  right: "4%",
  isolation: "isolate",
  borderRadius: "100%",
  width: "clamp(240px,24vw,400px)",
  height: "clamp(240px,24vw,400px)",
  overflow: "hidden",
  vars: {
    [soulCore]: "#f1ffe6",
    [soulMid]: "rgb(30, 207, 80)",
    [soulVeil]: "rgb(214, 244, 224)",
    [soulRim]: "rgb(204, 250, 220)",
    [soulPace]: "14s",
  },
  animationName: animateObject2,
  animationDuration: "20s",
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  animationDirection: "alternate-reverse",
  "@media": {
    [breakpoints["2xl"]]: {
      right: "2%",
    },
    [breakpoints["md"]]: {
      right: "0",
    },
    [breakpoints["sm"]]: {
      display: "none",
    },
  },
});

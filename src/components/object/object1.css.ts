import { soulCore, soulMid, soulPace, soulRim, soulVeil } from "@/components/object/objectSoul.css";
import { LAYER } from "@/styles/layers";
import { breakpoints } from "@/styles/styles.css";
import { keyframes, style } from "@vanilla-extract/css";

export const animateObject1 = keyframes({
  "0%": { transform: "translateY(-1%)" },
  "100%": { transform: "translateY(1%)" },
});
export const object1 = style({
  position: "fixed",
  zIndex: LAYER.orb,
  top: "3%",
  left: "42%",
  isolation: "isolate",
  borderRadius: "100%",
  width: "clamp(200px,20vw,360px)",
  height: "clamp(200px,20vw,360px)",
  overflow: "hidden",
  vars: {
    [soulCore]: "#e6f5ff",
    [soulMid]: "rgb(48, 130, 244)",
    [soulVeil]: "rgb(214, 230, 250)",
    [soulRim]: "rgb(196, 226, 255)",
    [soulPace]: "11s",
  },
  animationName: animateObject1,
  animationDuration: "12s",
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  animationDirection: "alternate-reverse",
  "@media": {
    [breakpoints["2xl"]]: {
      top: "2%",
    },
    [breakpoints["md"]]: {
      top: "0",
    },
    [breakpoints["sm"]]: {
      display: "none",
    },
  },
});

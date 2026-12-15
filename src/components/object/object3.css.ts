import { soulCore, soulMid, soulPace, soulRim, soulVeil } from "@/components/object/objectSoul.css";
import { LAYER } from "@/styles/layers";
import { breakpoints } from "@/styles/styles.css";
import { keyframes, style } from "@vanilla-extract/css";

export const animateObject3 = keyframes({
  "0%": { transform: "translateY(-5%)" },
  "100%": { transform: "translateY(5%)" },
});
export const object3 = style({
  position: "fixed",
  zIndex: LAYER.orb,
  bottom: "-20%",
  left: "4%",
  isolation: "isolate",
  borderRadius: "100%",
  width: "clamp(300px,28vw,460px)",
  height: "clamp(300px,28vw,460px)",
  overflow: "hidden",
  vars: {
    [soulCore]: "#ffecfb",
    [soulMid]: "rgb(182, 53, 202)",
    [soulVeil]: "rgb(240, 218, 246)",
    [soulRim]: "rgb(250, 208, 244)",
    [soulPace]: "17s",
  },
  animationName: animateObject3,
  animationDuration: "24s",
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  animationDirection: "alternate-reverse",
  "@media": {
    [breakpoints["2xl"]]: {
      left: "2%",
    },
    [breakpoints["md"]]: {
      bottom: "0",
      left: "0",
    },
    [breakpoints["sm"]]: {
      display: "none",
    },
  },
});

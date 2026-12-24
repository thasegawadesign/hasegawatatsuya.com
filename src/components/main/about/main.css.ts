import {
  CUBIC_BEZIER,
  DURATION_M,
  PROFILE_IMAGE_BRIGHTNESS,
  PROFILE_IMAGE_SATURATION,
} from "@/constants/constants";
import { LAYER } from "@/styles/layers";
import { squircleCorners } from "@/styles/squircle";
import { breakpoints, hoverable, vars } from "@/styles/styles.css";
import { globalStyle, keyframes, style } from "@vanilla-extract/css";

globalStyle("@property --photo-rotate", {
  syntax: '"<angle>"',
  initialValue: "132deg",
  inherits: false,
} as Parameters<typeof globalStyle>[1]);

const photoMagicSpin = keyframes({
  from: { ["--photo-rotate"]: "0deg" } as Record<string, string>,
  to: { ["--photo-rotate"]: "360deg" } as Record<string, string>,
});

export const main = style({
  position: "relative",
  zIndex: LAYER.content,
  // inview の回転でテキストが画面幅をはみ出すと、モバイルで表示領域が広がって View Transition が中断されるため切る
  overflowX: "clip",
});

export const aboutHero = style({
  position: "relative",
  margin: "140px auto 96px",
  height: 480,
  "@media": {
    [breakpoints["xl"]]: {
      margin: "120px auto 60px",
      height: 420,
    },
    [breakpoints["sm"]]: {
      margin: "108px auto 40px",
    },
  },
});
// 遷移中の名前は、写し取ったときの箱の大きさに切り抜かれて描かれる。名前の高さしかないと
// 上下から飛んでくる文字がほとんど見えず、完成形が現れるだけになるので、余白で箱を画面の縦いっぱいまで広げる
// （横は main の overflow-x: clip で直接開いたときも同じ幅に切られるので広げない）
const NAME_STAGE_TOP = "100vh";
const NAME_STAGE_BOTTOM = "50vh";

export const nameBox = style({
  position: "absolute",
  zIndex: 50,
  top: `calc(260px - ${NAME_STAGE_TOP})`,
  right: 0,
  left: 0,
  paddingTop: NAME_STAGE_TOP,
  paddingBottom: NAME_STAGE_BOTTOM,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  pointerEvents: "none",
  // 遷移中も写真（profile-photo）より手前に描画させる
  viewTransitionName: "about-name",
});
export const nameJa = style({
  position: "relative",
  zIndex: 50,
  marginBottom: "-0.6em",
  letterSpacing: "-0.16em",
  color: vars.color.text,
  fontFamily:
    'var(--font-noto-serif-jp), "Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "MS PMincho", "Noto Serif JP", serif',
  fontSize: "clamp(4rem, 7.5vw + 2.5rem, 15.4rem)",
  fontWeight: 700,
  "@media": {
    [breakpoints["sm"]]: {
      marginBottom: "-0.5em",
    },
  },
});
export const nameEn = style({
  position: "relative",
  zIndex: 30,
  background: `linear-gradient(180deg, #5f83d9 0%, #a3bad3 38%, ${vars.color.text} 58%)`,
  padding: "0 16px",
  width: "fit-content",
  height: "1.2em",
  letterSpacing: "-0.09em",
  fontSize: "clamp(5.2rem, 8.6vw + 2.6rem, 17.6rem)",
  fontWeight: 700,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
});
export const tilt = style({
  position: "relative",
  zIndex: 10,
  margin: "-120px auto",
  paddingTop: 108,
  width: "100%",
  height: "100vh",
  "@media": {
    [breakpoints["sm"]]: {
      marginTop: -120,
    },
  },
});
const PHOTO_WIDTH = { base: 320, xl: 280, sm: 240 } as const;
const photoSize = (width: number) => ({ width, height: width * 1.5 });
const PHOTO_PADDING = 2;
const PHOTO_RADIUS = { base: 20, sm: 14 } as const;
const PHOTO_RING = { base: { spread: 4, radius: 24 }, sm: { spread: 2, radius: 16 } } as const;
const photoSquircle = (width: number, offset: number, radius: number) =>
  squircleCorners(width + offset * 2, width * 1.5 + offset * 2, radius);
const photoInnerCorners = (width: number, radius: number) =>
  photoSquircle(width, -PHOTO_PADDING, radius);
const photoRingCorners = (width: number, ring: { spread: number; radius: number }) => ({
  inset: -ring.spread,
  ...photoSquircle(width, ring.spread, ring.radius),
});

export const photoBox = style({
  position: "relative",
  margin: "0 auto",
  ...photoSize(PHOTO_WIDTH.base),
  "@media": {
    [breakpoints["xl"]]: photoSize(PHOTO_WIDTH.xl),
    [breakpoints["sm"]]: photoSize(PHOTO_WIDTH.sm),
  },
});
export const photoMagic = style({
  boxSizing: "border-box",
  position: "relative",
  isolation: "isolate",
  backfaceVisibility: "hidden",
  borderRadius: PHOTO_RADIUS.base,
  padding: PHOTO_PADDING,
  width: "100%",
  height: "100%",
  overflow: "visible",
  WebkitBackfaceVisibility: "hidden",
  selectors: {
    "&::before": {
      position: "absolute",
      zIndex: 1,
      transform: "translateZ(0)",
      ...photoRingCorners(PHOTO_WIDTH.base, PHOTO_RING.base),
      background:
        "linear-gradient(var(--photo-rotate, 132deg), #6dd5ed, #5b6cf0 36%, #1747d6 92%, #cb2ed6 100%)",
      animation: `${photoMagicSpin} 12s linear infinite`,
      content: '""',
    },
    "&::after": {
      position: "absolute",
      zIndex: 0,
      inset: "-20px",
      transform: "translateZ(0) scale(0.6)",
      opacity: 0.82,
      filter: "blur(60px)",
      borderRadius: 24,
      background:
        "linear-gradient(var(--photo-rotate, 132deg), #6dd5ed, #5b6cf0 36%, #1747d6 92%, #cb2ed6 100%)",
      pointerEvents: "none",
      animation: `${photoMagicSpin} 12s linear infinite`,
      content: '""',
    },
    // 遷移中は写真のスナップショットが毎フレーム再描画されるので、グラデーションの回転を止める
    "html:active-view-transition &::before, html:active-view-transition &::after": {
      animationPlayState: "paused",
    },
    "&[data-offscreen]::before, &[data-offscreen]::after": {
      animationPlayState: "paused",
    },
  },
  "@media": {
    [breakpoints["xl"]]: {
      selectors: {
        "&::before": photoRingCorners(PHOTO_WIDTH.xl, PHOTO_RING.base),
      },
    },
    [breakpoints["sm"]]: {
      borderRadius: PHOTO_RADIUS.sm,
      selectors: {
        "&::before": photoRingCorners(PHOTO_WIDTH.sm, PHOTO_RING.sm),
      },
    },
    "(min-resolution: 2dppx)": {
      selectors: {
        "&::after": {
          filter: "blur(24px)",
          animation: "none",
        },
      },
    },
    "(prefers-reduced-motion: reduce)": {
      selectors: {
        "&::before, &::after": {
          animation: "none",
        },
      },
    },
  },
});

export const photoMagicInner = style({
  position: "relative",
  zIndex: 2,
  backfaceVisibility: "hidden",
  backgroundColor: "#93c5ff",
  width: "100%",
  height: "100%",
  overflow: "hidden",
  WebkitBackfaceVisibility: "hidden",
  ...photoInnerCorners(PHOTO_WIDTH.base, PHOTO_RADIUS.base),
  "@media": {
    [breakpoints["xl"]]: photoInnerCorners(PHOTO_WIDTH.xl, PHOTO_RADIUS.base),
    [breakpoints["sm"]]: photoInnerCorners(PHOTO_WIDTH.sm, PHOTO_RADIUS.sm),
  },
});

export const photo = style({
  position: "relative",
  zIndex: 0,
  display: "block",
  filter: `saturate(${PROFILE_IMAGE_SATURATION}) brightness(${PROFILE_IMAGE_BRIGHTNESS})`,
  borderRadius: PHOTO_RADIUS.base,
  boxShadow: "8px 8px 16px 4px rgba(53, 53, 147, 0.26)",
  objectFit: "cover",
  pointerEvents: "none",
  width: "100%",
  height: "100%",
  userSelect: "none",
  "@media": {
    [breakpoints["sm"]]: {
      borderRadius: PHOTO_RADIUS.sm,
    },
  },
});

export const profileLinkBox = style({
  position: "relative",
  zIndex: 20,
  display: "flex",
  justifyContent: "center",
  marginTop: 140,
  marginRight: "auto",
  marginBottom: "clamp(40px, 4vw, 58px)",
  marginLeft: "auto",
  width: "fit-content",
  "@media": {
    [breakpoints["sm"]]: {
      marginTop: 80,
    },
  },
});
export const profileLink = style({
  display: "block",
  // gap で空けると、隙間ではどれも指していない状態になり、隣へ移るたびに全体が戻りかける
  paddingInline: 8,
  // 列から一瞬外れただけで戻り始めると明滅するので、戻る向きだけ遅らせる
  transition: `opacity ${DURATION_M}s ${CUBIC_BEZIER} 0.16s`,
  border: "none",
  backgroundColor: "transparent",
  cursor: "pointer",
  // 指しているものを薄くすると押せなく見えるので、指していない側を引かせる
  selectors: {
    [`${profileLinkBox}:has(&:focus-visible) &:not(:focus-visible)`]: {
      opacity: 0.5,
      transitionDelay: "0s",
    },
    "&:focus-visible": {
      transitionDelay: "0s",
      transitionDuration: "0.4s",
    },
  },
  "@media": {
    [breakpoints["sm"]]: {
      paddingInline: 6,
    },
    [hoverable]: {
      selectors: {
        [`${profileLinkBox}:has(&:hover) &:not(:hover)`]: {
          opacity: 0.5,
          transitionDelay: "0s",
        },
        "&:hover": {
          transitionDelay: "0s",
          transitionDuration: "0.4s",
        },
      },
    },
  },
});
export const profileLinkIcon = style({
  width: 28,
  height: 28,
  color: vars.color.text,
  "@media": {
    [breakpoints["sm"]]: {
      width: 26,
      height: 26,
    },
  },
});
// IoMail の描画域は viewBox の縦 69% しかなく、他のアイコンと並べると小さく見える。
// 拡大すると横幅いっぱいまで広がり左の note に寄って見えるので、その分だけ左に余白を足す
export const profileLinkIconMail = style({
  scale: 1.15,
  marginLeft: 4,
});

export const animateLine = keyframes({
  "0%": { transform: "translateY(-100%)" },
  "100%": { transform: "translateY(100%)" },
});
export const line = style({
  position: "relative",
  margin: "0 auto clamp(60px, 5vw, 80px)",
  backgroundColor: "rgba(19, 0, 89, .3)",
  width: 1,
  height: 60,
  overflow: "hidden",
  ":before": {
    position: "absolute",
    backgroundColor: vars.color.text,
    width: 1,
    height: 60,
    animationName: animateLine,
    animationDuration: "1.6s",
    animationTimingFunction: "ease",
    animationIterationCount: "infinite",
    content: "",
  },
  "@media": {
    [breakpoints["2xl"]]: {
      height: 56,
      ":before": {
        height: 56,
      },
    },
    [breakpoints["xl"]]: {
      height: 48,
      ":before": {
        height: 48,
      },
    },
    [breakpoints["lg"]]: {
      height: 40,
      ":before": {
        height: 40,
      },
    },
    [breakpoints["sm"]]: {
      marginLeft: "8vw",
    },
  },
});

export const occupation = style({
  position: "relative",
  zIndex: 20,
  marginBottom: "clamp(60px, 5vw, 80px)",
  padding: "0 4vw",
  textAlign: "center",
  lineHeight: 1.2,
  letterSpacing: "-0.08em",
  color: vars.color.text,
  fontSize: "clamp(3.2rem, 3.6vw + 2.4rem, 7.2rem)",
  fontWeight: 600,
  "@media": {
    [breakpoints["sm"]]: {
      padding: "0 8vw",
      textAlign: "left",
      // 7.654 は 2 行目の幅（7.582em）＋末尾の字が箱の右へはみ出す分（0.072em）。
      // 文言・書体・字間を変えたら測り直す。
      // 100vw 基準はスクロールバーの幅だけ広くなり、2 行目が折り返すので使わない
      fontSize: "calc((100cqi - 16vw) / 7.654)",
    },
  },
});

export const occupationContainer = style({
  containerType: "inline-size",
});

export const description = style({
  position: "relative",
  zIndex: 20,
  marginBottom: "clamp(60px, 5vw, 80px)",
  padding: "0 4vw",
  textAlign: "center",
  lineHeight: 1.7,
  letterSpacing: "-0.04em",
  color: vars.color.text,
  fontSize: "clamp(1.8rem, 0.72vw + 1.2rem, 2.4rem)",
  fontWeight: 300,
  "@media": {
    [breakpoints["sm"]]: {
      padding: "0 8vw",
      textAlign: "left",
      lineHeight: 1.6,
    },
  },
});

export const smBr = style({
  display: "none",
  "@media": {
    [breakpoints["sm"]]: {
      display: "block",
    },
  },
});

export const wideBr = style({
  "@media": {
    [breakpoints["sm"]]: {
      display: "none",
    },
  },
});

export const section = style({
  padding: "0 4vw",
  "@media": {
    [breakpoints["sm"]]: {
      padding: "0 8vw",
    },
  },
});
export const sectionHeading = style({
  marginBottom: 16,
  textAlign: "center",
  letterSpacing: "-0.02em",
  color: vars.color.text,
  fontSize: "1.6rem",
  fontWeight: 300,
  "@media": {
    [breakpoints["xl"]]: {
      marginBottom: 12,
      fontSize: "1.4rem",
    },
    [breakpoints["sm"]]: {
      textAlign: "left",
    },
  },
});

export const historySection = style({
  marginBottom: "clamp(60px, 5vw, 80px)",
});
export const history = style({
  position: "relative",
  zIndex: 20,
  display: "flex",
  flexDirection: "column",
  gap: 16,
  textAlign: "center",
  color: vars.color.text,
  fontWeight: 300,
  "@media": {
    [breakpoints["sm"]]: {
      gap: 12,
      textAlign: "left",
    },
  },
});

export const certificationsSection = style({
  marginBottom: "clamp(60px, 5vw, 80px)",
});
export const certifications = style({
  position: "relative",
  zIndex: 20,
  display: "flex",
  flexDirection: "column",
  gap: 16,
  textAlign: "center",
  color: vars.color.text,
  fontWeight: 300,
  "@media": {
    [breakpoints["sm"]]: {
      gap: 12,
      textAlign: "left",
    },
  },
});

export const contributionsSection = style({
  marginBottom: "clamp(200px, 13.9vw, 220px)",
});
export const contributions = style({
  position: "relative",
  zIndex: 20,
  display: "flex",
  flexDirection: "column",
  gap: 16,
  textAlign: "center",
  color: vars.color.text,
  fontWeight: 300,
  "@media": {
    [breakpoints["sm"]]: {
      gap: 12,
      textAlign: "left",
    },
  },
});
export const year = style({
  marginBottom: 4,
  lineHeight: 1.2,
  letterSpacing: "-0.02em",
  fontSize: "clamp(1.6rem, 0.72vw + 1rem, 2rem)",
});
export const event = style({
  lineHeight: 1.3,
  letterSpacing: "-0.04em",
  fontSize: "clamp(1.8rem, 0.72vw + 1.2rem, 2.4rem)",
});

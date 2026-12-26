import { AUDIO_BUTTON_SIZE } from "@/components/audio/audioPlayer.css";
import { CUBIC_BEZIER, DURATION_M, SITE_BASE_COLOR } from "@/constants/constants";
import { LAYER } from "@/styles/layers";
import {
  edgeMedia,
  HAMBURGER_BREAKPOINT,
  HAMBURGER_EDGE_KEYS,
  hamburgerSlotInset,
  SITE_EDGE,
  type SiteEdge,
} from "@/styles/siteEdge";
import { squircleBottomCorners } from "@/styles/squircle";
import { breakpoints, vars } from "@/styles/styles.css";
import { createVar, style } from "@vanilla-extract/css";

// 画面端を覆うために上下左右へはみ出しているので、余白にその分を足して hamburgerSlot と同じ基準に揃える
const BLEED = 5;
const menuPadding = (edge: SiteEdge) => {
  const inset = hamburgerSlotInset(edge);
  return {
    paddingTop: `calc(${inset.top} + ${BLEED}px)`,
    paddingRight: `calc(${inset.right} + ${BLEED}px)`,
    paddingLeft: `calc(${inset.right} + ${BLEED}px)`,
  };
};

export const mobileNav = style({
  position: "fixed",
  zIndex: LAYER.chrome,
  // 幅を 100vw で取るとスクロールバーの分だけ右にずれ、fixed の hamburgerSlot と揃わなくなるので inset で張る
  inset: -BLEED,
  backgroundColor: SITE_BASE_COLOR,
  overflowY: "auto",
  "@media": edgeMedia(HAMBURGER_EDGE_KEYS, menuPadding),
});
const CROSS_BOX_HEIGHT = "38px";
// 閉じるボタン自体は hamburgerSlot で固定配置されるので、ここはリンクを下げるための場所取りだけをする
export const mobileNavCrossBox = style({
  height: CROSS_BOX_HEIGHT,
  listStyleType: "none",
});
export const mobileNavCross = style({
  display: "block",
  border: "none",
  backgroundColor: "transparent",
  cursor: "pointer",
  ":before": {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%) rotate(45deg)",
    backgroundColor: vars.color.text,
    width: 2,
    height: 40,
    content: "",
  },
  ":after": {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%) rotate(-45deg)",
    backgroundColor: vars.color.text,
    width: 2,
    height: 40,
    content: "",
  },
});
export const linkCount = createVar();
const barHeight = createVar();

const LINK_LINE_HEIGHT = 1.5;
const AUDIO_BUTTON_CLEARANCE = 24;

type LinkScale = { maxFontSize: string; gap: number; bar: number };
const LOW_SCREEN = `${HAMBURGER_BREAKPOINT} and (max-height: 480px)`;
const LINK_SCALE: LinkScale = { maxFontSize: "4.4rem", gap: 0.5, bar: 0.72 };
const LINK_SCALE_SM: LinkScale = { maxFontSize: "3.6rem", gap: 0.44, bar: 0.87 };

const fitAboveAudioButton = (edge: SiteEdge, { maxFontSize, gap, bar }: LinkScale) => {
  const above = `${hamburgerSlotInset(edge).top} + ${CROSS_BOX_HEIGHT}`;
  const below = `${edge.top} + ${AUDIO_BUTTON_SIZE + AUDIO_BUTTON_CLEARANCE}px`;
  const available = `100svh - (${above}) - (${below})`;
  const heightInEm = `${linkCount} * ${LINK_LINE_HEIGHT + gap} + ${bar - gap}`;
  return {
    gap: `${gap}em`,
    fontSize: `min(${maxFontSize}, calc((${available}) / (${heightInEm})))`,
    vars: { [barHeight]: `${bar}em` },
  };
};

export const mobileNavLinkBox = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  // ×印に揃えると大きなリンクが内側に寄って見えるので、開閉ボタンの位置は変えずにリンクだけ外へ出す
  marginRight: -12,
  listStyleType: "none",
  lineHeight: LINK_LINE_HEIGHT,
  "@media": {
    [breakpoints["xl"]]: fitAboveAudioButton(SITE_EDGE.xl, LINK_SCALE),
    [breakpoints["md"]]: fitAboveAudioButton(SITE_EDGE.md, LINK_SCALE),
    [breakpoints["sm"]]: fitAboveAudioButton(SITE_EDGE.sm, LINK_SCALE_SM),
    [LOW_SCREEN]: {
      flexFlow: "row wrap",
      justifyContent: "flex-end",
      gap: "0.5em 1em",
      fontSize: "2.8rem",
    },
  },
});
export const mobileNavLink = style({
  position: "relative",
  transition: `height ${DURATION_M}s ${CUBIC_BEZIER}`,
  textDecoration: "none",
  letterSpacing: "0.02em",
  color: vars.color.text,
  fontWeight: 100,
  selectors: {
    "&::before": {
      position: "absolute",
      top: "1em",
      display: "block",
      transition: `height ${DURATION_M}s ${CUBIC_BEZIER}`,
      ...squircleBottomCorners(12),
      backgroundColor: vars.color.text,
      width: "100%",
      height: barHeight,
      content: "",
    },
    "&:focus-visible": {
      paddingBottom: barHeight,
    },
    "&:focus-visible::before": {
      height: 1,
    },
    "&:hover": {
      paddingBottom: barHeight,
    },
    "&:hover::before": {
      height: 1,
    },
  },
});

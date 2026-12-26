import { PLAYGROUNDS } from "@/constants/playgrounds";
import { TOOLS } from "@/constants/tools";
import { WORKS } from "@/constants/works";

const FEATURED_IDS = ["work-tomosho-unyu", "tool-shader-mandala", "playground-the-rest"];

const ALL_ITEMS = [
  ...WORKS.map((work) => ({ ...work, external: false })),
  ...TOOLS,
  ...PLAYGROUNDS,
];

export const FEATURED = FEATURED_IDS.flatMap((id) => ALL_ITEMS.filter((item) => item.id === id));

import { COLOR } from "./articles/color";
import { DESIGN } from "./articles/design";
import { USE } from "./articles/use";
import type { Guide } from "./types";

const ORDER = ["pick-a-color-from-a-picture", "palette-from-a-photo", "why-yellow-and-blue-make-green", "contrast-ratio-explained", "tailwind-shades-from-one-color", "hex-rgb-hsl-oklch", "color-blind-friendly-palettes", "a-tour-of-the-studio", "how-to-play-match-the-pan", "color-harmonies", "why-your-color-looks-different", "export-a-palette", "how-to-name-colors", "halfpan-on-a-phone"];

const DAY = "2027-01-01";
export const guides: Guide[] = [...USE, ...COLOR, ...DESIGN]
  .map((d) => ({ published: DAY, updated: DAY, ...d, minutes: Math.max(2, Math.round(d.body.split(/\s+/).length / 210)) }))
  .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

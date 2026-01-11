/** Match the pan: a target mixed from a hidden recipe, and five pots to copy it
 *  with. The target always comes from whole drops, so a perfect match exists. */

import { hexDelta, hexLch, mixPaint } from "./color";

export const POTS = [
  { id: "r", name: "Crimson", hex: "#e0334f", strength: 0.7 },
  { id: "y", name: "Lemon", hex: "#f8dc1a", strength: 1.3 },
  { id: "b", name: "Cobalt", hex: "#3c64cc", strength: 0.8 },
  { id: "w", name: "White", hex: "#fafafa", strength: 2 },
  { id: "k", name: "Black", hex: "#1c1c1c", strength: 0.35 },
] as const;
export type Recipe = [number, number, number, number, number];
export const EMPTY: Recipe = [0, 0, 0, 0, 0];
export const MAX_DROPS = 12;
export const LOOKS = 6;
export const WIN = 96;

export const drops = (r: Recipe) => r.reduce((a, b) => a + b, 0);
export const brew = (r: Recipe) => mixPaint(POTS.map((p, i) => ({ hex: p.hex, amount: r[i] * p.strength })).filter((p) => p.amount));
export const closeness = (a: string, b: string) => Math.round(Math.max(0, 100 - hexDelta(a, b) * 1.8));

/** Same numbers on every device for the same seed. */
export function dice(seed: string) {
  let h = 1779033703;
  for (const c of seed) {
    h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function target(seed: string): { recipe: Recipe; hex: string } {
  const roll = dice(seed);
  for (;;) {
    const recipe: Recipe = [0, 0, 0, 0, 0];
    const total = 3 + Math.floor(roll() * 4);
    for (let i = 0; i < total; i++) recipe[Math.floor(roll() ** 0.9 * 4.35)]++;
    const kinds = recipe.filter(Boolean).length;
    const divisor = recipe.reduce((a, b) => { while (b) [a, b] = [b, a % b]; return a; }, 0);
    const hex = brew(recipe);
    const { l } = hexLch(hex);
    if (kinds >= 2 && kinds <= 4 && divisor === 1 && recipe[4] <= 1 && l > 0.3 && l < 0.93) return { recipe, hex };
  }
}

/** What a painter beside you would say. */
export function advice(mine: string, goal: string): string {
  const a = hexLch(mine);
  const b = hexLch(goal);
  const dl = b.l - a.l;
  const dc = b.c - a.c;
  let dh = b.h - a.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const hueGap = Math.abs(dh) * Math.min(a.c, b.c) * 0.0175;
  const options = [
    { size: Math.abs(dl), text: dl > 0 ? "Too dark. It wants something lighter." : "Too light. It needs more weight." },
    { size: Math.abs(dc) * 1.3, text: dc > 0 ? "Too dull. Go easier on the white and black." : "Too strong. Calm it down." },
    { size: hueGap * 1.6, text: `The hue leans the wrong way. Turn it toward ${toward(b.h)}.` },
  ].sort((p, q) => q.size - p.size);
  return options[0].size < 0.012 ? "A hair away. One drop will do it." : options[0].text;
}
const toward = (h: number) => (h < 50 || h > 350 ? "red" : h < 85 ? "orange" : h < 115 ? "yellow" : h < 170 ? "green" : h < 285 ? "blue" : "purple");

/* ---------------------------------- days ---------------------------------- */

export const FIRST_DAY = "2027-01-01";
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const utc = (key: string) => Date.parse(`${key}T00:00:00Z`);
export const dayNumber = (key: string) => Math.round((utc(key) - utc(FIRST_DAY)) / 864e5) + 1;
export const shiftDay = (key: string, by: number) => new Date(utc(key) + by * 864e5).toISOString().slice(0, 10);

export type Result = { score: number; looks: number; mine: string };
export function streak(results: Record<string, Result>, today = dayKey()) {
  let day = results[today] ? today : shiftDay(today, -1);
  let n = 0;
  while (results[day]) {
    n++;
    day = shiftDay(day, -1);
  }
  return n;
}

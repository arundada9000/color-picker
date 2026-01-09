/** Finds the colors a person would name in a picture. Pixels are grouped in
 *  OKLab, where distance matches what the eye sees, and every answer is a color
 *  that is really in the picture, never an average that is not. */

import { rgbToHex, rgbToOklab, type Lab } from "./color";

type Bin = { lab: Lab; r: number; g: number; b: number; n: number };
const gap = (p: Lab, q: Lab) => (p.L - q.L) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;

export type Found = { hex: string; share: number; x: number; y: number };

export function extract(data: Uint8ClampedArray, width: number, count: number): Found[] {
  const bins = new Map<number, Bin>();
  let seen = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    seen++;
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    const bin = bins.get(key);
    if (bin) {
      bin.r += data[i];
      bin.g += data[i + 1];
      bin.b += data[i + 2];
      bin.n++;
    } else bins.set(key, { lab: { L: 0, a: 0, b: 0 }, r: data[i], g: data[i + 1], b: data[i + 2], n: 1 });
  }
  if (!seen) return [];
  const list = [...bins.values()];
  for (const b of list) b.lab = rgbToOklab({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n });
  // Small bright spots matter to people, so color strength adds a little weight.
  const weight = (b: Bin) => Math.sqrt(b.n) * (1 + 6 * Math.hypot(b.lab.a, b.lab.b));

  // Start from the heaviest color, then always from the one worst served.
  const first = list.reduce((a, b) => (weight(b) > weight(a) ? b : a));
  let centers: Lab[] = [first.lab];
  while (centers.length < Math.min(count, list.length)) {
    let best = list[0];
    let score = -1;
    for (const b of list) {
      const s = Math.min(...centers.map((c) => gap(c, b.lab))) * weight(b);
      if (s > score) [score, best] = [s, b];
    }
    if (score < 1e-5) break;
    centers.push(best.lab);
  }
  let groups: Bin[][] = [];
  for (let round = 0; round < 10; round++) {
    groups = centers.map(() => []);
    for (const b of list) {
      let at = 0;
      for (let i = 1; i < centers.length; i++) if (gap(centers[i], b.lab) < gap(centers[at], b.lab)) at = i;
      groups[at].push(b);
    }
    centers = centers.map((old, i) => {
      const w = groups[i].reduce((n, b) => n + weight(b), 0);
      if (!w) return old;
      const sum = (k: keyof Lab) => groups[i].reduce((n, b) => n + b.lab[k] * weight(b), 0) / w;
      return { L: sum("L"), a: sum("a"), b: sum("b") };
    });
  }

  // Snap every center to the closest real pixel, and remember where it was.
  const best = centers.map(() => ({ d: Infinity, at: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const lab = rgbToOklab({ r: data[i], g: data[i + 1], b: data[i + 2] });
    for (let c = 0; c < centers.length; c++) {
      const d = gap(centers[c], lab);
      if (d < best[c].d) best[c] = { d, at: i };
    }
  }
  const found = centers.map((_, i) => {
    const at = best[i].at;
    const p = at / 4;
    return { hex: rgbToHex({ r: data[at], g: data[at + 1], b: data[at + 2] }), share: groups[i].reduce((n, b) => n + b.n, 0) / seen, x: ((p % width) + 0.5) / width, y: (Math.floor(p / width) + 0.5) / (data.length / 4 / width) };
  });
  return found.filter((f, i) => f.share > 0 && found.findIndex((g) => g.hex === f.hex) === i).sort((a, b) => b.share - a.share);
}

/** Average of a square around a point, worked out the way image editors do it,
 *  so the numbers agree with theirs. */
export function sample(data: Uint8ClampedArray, w: number, h: number, x: number, y: number, size: number): string | null {
  const half = size >> 1;
  let [r, g, b, n] = [0, 0, 0, 0];
  for (let j = y - half; j <= y + half; j++) {
    for (let i = x - half; i <= x + half; i++) {
      if (i < 0 || j < 0 || i >= w || j >= h) continue;
      const at = (j * w + i) * 4;
      if (data[at + 3] < 8) continue;
      r += data[at];
      g += data[at + 1];
      b += data[at + 2];
      n++;
    }
  }
  return n ? rgbToHex({ r: r / n, g: g / n, b: b / n }) : null;
}

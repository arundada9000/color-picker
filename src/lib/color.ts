/** Color math. No libraries, no screen code, so the studio, the game, the
 *  articles and the tests all share it. Channels are 0 to 255 unless noted. */

export type RGB = { r: number; g: number; b: number };
export type HSL = { h: number; s: number; l: number };
export type HSV = { h: number; s: number; v: number };
export type CMYK = { c: number; m: number; y: number; k: number };
export type Lab = { L: number; a: number; b: number };
export type LCH = { l: number; c: number; h: number };

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mod = (n: number, m: number) => ((n % m) + m) % m;
const two = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");

/* ------------------------------ hex and rgb ------------------------------ */

export const rgbToHex = ({ r, g, b }: RGB) => `#${two(r)}${two(g)}${two(b)}`;

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/.test(v);

export const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
export const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);

/* ------------------------------- hsl, hsv -------------------------------- */

function hueOf({ r, g, b }: RGB, max: number, d: number) {
  if (!d) return 0;
  const h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return mod(h * 60, 360);
}

export function rgbToHsl(rgb: RGB): HSL {
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const min = Math.min(rgb.r, rgb.g, rgb.b);
  const l = (max + min) / 510;
  const d = max - min;
  return { h: hueOf(rgb, max, d), s: d ? d / 255 / (1 - Math.abs(2 * l - 1)) * 100 : 0, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const S = clamp(s / 100);
  const L = clamp(l / 100);
  const f = (n: number) => {
    const k = mod(n + h / 30, 12);
    return 255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return { r: f(0), g: f(8), b: f(4) };
}

export function rgbToHsv(rgb: RGB): HSV {
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const d = max - Math.min(rgb.r, rgb.g, rgb.b);
  return { h: hueOf(rgb, max, d), s: max ? (d / max) * 100 : 0, v: (max / 255) * 100 };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const f = (n: number) => {
    const k = mod(n + h / 60, 6);
    return 255 * (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return { r: f(5), g: f(3), b: f(1) };
}

/* --------------------------------- cmyk ---------------------------------- */

/** The plain formula. Real printing needs an ink profile, and the UI says so. */
export function rgbToCmyk({ r, g, b }: RGB): CMYK {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const f = (v: number) => ((1 - v / 255 - k) / (1 - k)) * 100;
  return { c: f(r), m: f(g), y: f(b), k: k * 100 };
}

export const cmykToRgb = ({ c, m, y, k }: CMYK): RGB => {
  const f = (v: number) => 255 * (1 - v / 100) * (1 - k / 100);
  return { r: f(c), g: f(m), b: f(y) };
};

/* ------------------------------ oklab, oklch ------------------------------ */

export function rgbToOklab({ r, g, b }: RGB): Lab {
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

const oklabToLinear = ({ L, a, b }: Lab) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};

export function oklabToRgb(lab: Lab): RGB {
  const [r, g, b] = oklabToLinear(lab).map((v) => clamp(fromLinear(v), 0, 255));
  return { r, g, b };
}

export function rgbToOklch(rgb: RGB): LCH {
  const { L, a, b } = rgbToOklab(rgb);
  const c = Math.hypot(a, b);
  return { l: L, c: c < 1e-4 ? 0 : c, h: c < 1e-4 ? 0 : mod((Math.atan2(b, a) * 180) / Math.PI, 360) };
}

const lchToLab = ({ l, c, h }: LCH): Lab => ({ L: l, a: c * Math.cos((h * Math.PI) / 180), b: c * Math.sin((h * Math.PI) / 180) });
export const inGamut = (lch: LCH) => oklabToLinear(lchToLab(lch)).every((v) => v > -0.0005 && v < 1.0005);

/** Keeps hue and lightness and gives up only as much chroma as the screen needs. */
export function oklchToRgb(lch: LCH): RGB {
  const l = clamp(lch.l);
  if (inGamut({ ...lch, l })) return oklabToRgb(lchToLab({ ...lch, l }));
  let lo = 0;
  let hi = lch.c;
  for (let i = 0; i < 18; i++) {
    const c = (lo + hi) / 2;
    if (inGamut({ l, c, h: lch.h })) lo = c;
    else hi = c;
  }
  return oklabToRgb(lchToLab({ l, c: lo, h: lch.h }));
}

export const lchHex = (lch: LCH) => rgbToHex(oklchToRgb(lch));
export const hexLch = (hex: string) => rgbToOklch(hexToRgb(hex));

/* ------------------------- cie lab and differences ------------------------ */

export function rgbToLab({ r, g, b }: RGB): Lab {
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((0.4123908 * R + 0.35758434 * G + 0.18048079 * B) / 0.95045593);
  const y = f(0.21263901 * R + 0.71516868 * G + 0.07219232 * B);
  const z = f((0.01933082 * R + 0.11919478 * G + 0.95053215 * B) / 1.08905775);
  return { L: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
}

/** CIEDE2000. About 1 is the smallest step most people notice. */
export function deltaE(p: Lab, q: Lab): number {
  const rad = Math.PI / 180;
  const C = (Math.hypot(p.a, p.b) + Math.hypot(q.a, q.b)) / 2;
  const G = 0.5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)));
  const a1 = p.a * (1 + G);
  const a2 = q.a * (1 + G);
  const C1 = Math.hypot(a1, p.b);
  const C2 = Math.hypot(a2, q.b);
  const h1 = C1 ? mod(Math.atan2(p.b, a1) / rad, 360) : 0;
  const h2 = C2 ? mod(Math.atan2(q.b, a2) / rad, 360) : 0;
  const dL = q.L - p.L;
  const dC = C2 - C1;
  let dh = C1 * C2 ? h2 - h1 : 0;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad);
  const Lm = (p.L + q.L) / 2;
  const Cm = (C1 + C2) / 2;
  let hm = h1 + h2;
  if (C1 * C2) hm = Math.abs(h1 - h2) <= 180 ? hm / 2 : hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const Sc = 1 + 0.045 * Cm;
  const Sh = 1 + 0.015 * Cm * T;
  const Rt = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
}

export const hexDelta = (a: string, b: string) => deltaE(rgbToLab(hexToRgb(a)), rgbToLab(hexToRgb(b)));

/* -------------------------------- contrast -------------------------------- */

export const luminance = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

export function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Near black or white, whichever reads better on the color. */
export const inkOn = (hex: string) => (contrast(hex, "#161616") >= contrast(hex, "#ffffff") ? "#161616" : "#ffffff");

/** The nearest lightness of `hex` that reaches `target` against `ground`, or null. */
export function fixContrast(hex: string, ground: string, target: number): string | null {
  if (contrast(hex, ground) >= target) return hex;
  const lch = hexLch(hex);
  let best: { hex: string; d: number } | null = null;
  for (const dir of [1, -1]) {
    for (let d = 0.004; d <= 1; d += 0.004) {
      const l = lch.l + dir * d;
      if (l < 0 || l > 1) break;
      const next = lchHex({ ...lch, l });
      if (contrast(next, ground) >= target) {
        if (!best || d < best.d) best = { hex: next, d };
        break;
      }
    }
  }
  return best?.hex ?? null;
}

/* --------------------------------- mixing --------------------------------- */

/** Even steps to the eye, the way light and gradients blend. */
export function mixLight(a: string, b: string, t: number) {
  const p = rgbToOklab(hexToRgb(a));
  const q = rgbToOklab(hexToRgb(b));
  return rgbToHex(oklabToRgb({ L: p.L + (q.L - p.L) * t, a: p.a + (q.a - p.a) * t, b: p.b + (q.b - p.b) * t }));
}

const absorb = (v: number) => (1 - v) ** 2 / (2 * v);
const reflect = (k: number) => 1 + k - Math.sqrt(k * k + 2 * k);

/** Kubelka and Munk's paint formula on three bands. Yellow and blue make green. */
export function mixPaint(parts: { hex: string; amount: number }[]) {
  const total = parts.reduce((n, p) => n + p.amount, 0);
  if (!total) return "#ffffff";
  const band = (key: keyof RGB) => {
    let k = 0;
    for (const p of parts) k += (p.amount / total) * absorb(clamp(toLinear(hexToRgb(p.hex)[key]), 0.004, 0.996));
    return fromLinear(reflect(k));
  };
  return rgbToHex({ r: band("r"), g: band("g"), b: band("b") });
}

/* --------------------------- shades and harmonies ------------------------- */

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const LIGHTS = [0.975, 0.945, 0.89, 0.82, 0.725, 0.64, 0.555, 0.475, 0.395, 0.325, 0.24];

/** Eleven steps of one hue. Your own color sits on the step nearest its lightness. */
export function ramp(hex: string) {
  const base = hexLch(hex);
  let home = 0;
  LIGHTS.forEach((l, i) => {
    if (Math.abs(l - base.l) < Math.abs(LIGHTS[home] - base.l)) home = i;
  });
  return STEPS.map((step, i) => {
    if (i === home) return { step, hex, base: true };
    const l = LIGHTS[i];
    const fade = l > base.l ? (1 - l) / Math.max(1 - base.l, 0.02) : 0.45 + (0.55 * l) / Math.max(base.l, 0.02);
    return { step, hex: lchHex({ l, c: base.c * clamp(fade, 0, 1), h: base.h }), base: false };
  });
}

export const HARMONIES = [
  { id: "complement", label: "Opposite", turns: [0, 180], note: "The strongest pull. Good for one thing that must stand out." },
  { id: "analogous", label: "Neighbors", turns: [-30, 0, 30], note: "Close relatives. Calm, and hard to get wrong." },
  { id: "split", label: "Split", turns: [0, 150, 210], note: "The opposite, softened into two." },
  { id: "triad", label: "Triad", turns: [0, 120, 240], note: "Three even corners. Let one lead." },
  { id: "square", label: "Square", turns: [0, 90, 180, 270], note: "Four corners. Busy, so use small amounts." },
] as const;

export const harmony = (hex: string, turns: readonly number[]) => {
  const base = hexLch(hex);
  return turns.map((t) => (t ? lchHex({ ...base, h: mod(base.h + t, 360) }) : hex));
};

/* ------------------------------ color vision ------------------------------ */

export const VISIONS = [
  { id: "typical", label: "Typical", note: "Three working cone types" },
  { id: "protan", label: "No red cones", note: "Protanopia, about 1 man in 100" },
  { id: "deutan", label: "No green cones", note: "Deuteranopia, about 1 man in 100" },
  { id: "tritan", label: "No blue cones", note: "Tritanopia, very rare" },
  { id: "mono", label: "No color", note: "Brightness alone" },
] as const;
export type Vision = (typeof VISIONS)[number]["id"];

/** Machado, Oliveira and Fernandes, 2009, at full strength, on linear light. */
export const CVD: Record<Exclude<Vision, "typical">, number[]> = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  mono: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};

export function seenAs(hex: string, vision: Vision) {
  if (vision === "typical") return hex;
  const { r, g, b } = hexToRgb(hex);
  const v = [toLinear(r), toLinear(g), toLinear(b)];
  const m = CVD[vision];
  const out = [0, 3, 6].map((i) => fromLinear(clamp(m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2])));
  return rgbToHex({ r: out[0], g: out[1], b: out[2] });
}

/* --------------------------- writing and reading -------------------------- */

const n0 = (v: number) => String(Math.round(v) + 0);
const n3 = (v: number) => String(+v.toFixed(3));
const n1 = (v: number) => String(+v.toFixed(1));

export const FORMATS = ["hex", "rgb", "hsl", "oklch", "hsv", "cmyk"] as const;
export type Format = (typeof FORMATS)[number];

export function write(hex: string, format: Format): string {
  const rgb = hexToRgb(hex);
  switch (format) {
    case "hex":
      return hex;
    case "rgb":
      return `rgb(${rgb.r} ${rgb.g} ${rgb.b})`;
    case "hsl": {
      const { h, s, l } = rgbToHsl(rgb);
      return `hsl(${n1(h)} ${n1(s)}% ${n1(l)}%)`;
    }
    case "oklch": {
      const { l, c, h } = rgbToOklch(rgb);
      return `oklch(${n3(l)} ${n3(c)} ${n1(h)})`;
    }
    case "hsv": {
      const { h, s, v } = rgbToHsv(rgb);
      return `hsv(${n0(h)}, ${n0(s)}%, ${n0(v)}%)`;
    }
    case "cmyk": {
      const { c, m, y, k } = rgbToCmyk(rgb);
      return `cmyk(${n0(c)}%, ${n0(m)}%, ${n0(y)}%, ${n0(k)}%)`;
    }
  }
}

/** Reads anything a person is likely to paste. Returns null when it is not a color. */
export function read(text: string, names?: Record<string, string>): string | null {
  const s = text.trim().toLowerCase().replace(/;$/, "");
  const hex = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/)?.[1];
  if (hex) {
    const full = hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex;
    return `#${full.slice(0, 6)}`;
  }
  if (names?.[s.replace(/\s/g, "")]) return names[s.replace(/\s/g, "")];
  const call = s.match(/^(rgb|hsl|hsv|hsb|cmyk|oklch)a?\(?\s*([^)]+)\)?$/) ?? (/^\d{1,3}[\s,]+\d{1,3}[\s,]+\d{1,3}$/.test(s) ? [s, "rgb", s] : null);
  if (!call) return null;
  const parts = call[2].split("/")[0].trim().split(/[\s,]+/);
  const num = parts.map(parseFloat);
  const pct = parts.map((p) => p.endsWith("%"));
  const need = call[1] === "cmyk" ? 4 : 3;
  if (num.length < need || num.slice(0, need).some((n) => !Number.isFinite(n))) return null;
  const [a, b, c, d] = num;
  const cap = (n: number) => clamp(n, 0, 100);
  switch (call[1]) {
    case "rgb":
      return rgbToHex({ r: pct[0] ? a * 2.55 : a, g: pct[1] ? b * 2.55 : b, b: pct[2] ? c * 2.55 : c });
    case "hsl":
      return rgbToHex(hslToRgb({ h: a, s: cap(b), l: cap(c) }));
    case "hsv":
    case "hsb":
      return rgbToHex(hsvToRgb({ h: a, s: cap(b), v: cap(c) }));
    case "cmyk":
      return rgbToHex(cmykToRgb({ c: cap(a), m: cap(b), y: cap(c), k: cap(d) }));
    default:
      return lchHex({ l: pct[0] ? a / 100 : a, c: pct[1] ? b * 0.004 : Math.max(b, 0), h: mod(c, 360) });
  }
}

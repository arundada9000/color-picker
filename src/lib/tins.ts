/** What a tin is, how it leaves the app, and how it comes back. */

import { hexLch, hexToRgb, isHex, ramp, read, write } from "./color";
import { CSS_NAMES, describe } from "./names";

export type Pan = { id: string; hex: string; name?: string };
export type Tin = { id: string; name: string; pans: Pan[]; made: number };
export const MAX_PANS = 24;
export const MAX_TINS = 60;

let n = 0;
export const newId = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const toPans = (hexes: string[]): Pan[] => hexes.slice(0, MAX_PANS).map((hex) => ({ id: newId(), hex }));

/** Safe for CSS, Sass and JSON keys, and never the same twice in one tin. */
export function slugs(pans: Pan[]) {
  const used = new Set<string>();
  return pans.map((p) => {
    const base = (p.name || describe(p.hex)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "color";
    let s = /^\d/.test(base) ? `c-${base}` : base;
    for (let i = 2; used.has(s); i++) s = `${base}-${i}`;
    used.add(s);
    return s;
  });
}

export const EXPORTS = [
  { id: "css", label: "CSS variables", ext: "css", for: "Any website" },
  { id: "tailwind", label: "Tailwind theme", ext: "css", for: "Tailwind 4, as an @theme block" },
  { id: "shades", label: "Tailwind with shades", ext: "css", for: "Eleven steps of every pan" },
  { id: "scss", label: "Sass variables", ext: "scss", for: "Sass projects" },
  { id: "tokens", label: "Design tokens", ext: "json", for: "Token tools and Figma plugins" },
  { id: "gpl", label: "GIMP palette", ext: "gpl", for: "GIMP, Inkscape and Krita" },
  { id: "ase", label: "Adobe swatches", ext: "ase", for: "Photoshop, Illustrator, InDesign" },
  { id: "svg", label: "SVG sheet", ext: "svg", for: "A picture that stays sharp" },
  { id: "hex", label: "Plain list", ext: "txt", for: "One code per line" },
] as const;
export type ExportId = (typeof EXPORTS)[number]["id"];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function exportText(tin: Tin, id: Exclude<ExportId, "ase">, format: "hex" | "rgb" | "hsl" | "oklch" = "hex"): string {
  const keys = slugs(tin.pans);
  const each = (f: (key: string, hex: string, i: number) => string) => tin.pans.map((p, i) => f(keys[i], p.hex, i)).join("\n");
  switch (id) {
    case "css":
      return `:root {\n${each((k, h) => `  --${k}: ${write(h, format)};`)}\n}\n`;
    case "tailwind":
      return `@theme {\n${each((k, h) => `  --color-${k}: ${write(h, format)};`)}\n}\n`;
    case "shades":
      return `@theme {\n${each((k, h) => ramp(h).map((s) => `  --color-${k}-${s.step}: ${write(s.hex, format)};`).join("\n"))}\n}\n`;
    case "scss":
      return `${each((k, h) => `$${k}: ${write(h, format)};`)}\n`;
    case "tokens":
      return `${JSON.stringify({ [slugs([{ id: "", hex: "#000000", name: tin.name }])[0]]: Object.fromEntries(tin.pans.map((p, i) => [keys[i], { $type: "color", $value: p.hex }])) }, null, 2)}\n`;
    case "gpl":
      return `GIMP Palette\nName: ${tin.name.replace(/\n/g, " ")}\nColumns: ${Math.min(tin.pans.length, 8)}\n#\n${tin.pans.map((p) => { const { r, g, b } = hexToRgb(p.hex); return `${[r, g, b].map((v) => String(v).padStart(3)).join(" ")}\t${p.name || describe(p.hex)}`; }).join("\n")}\n`;
    case "svg": {
      const cols = Math.min(6, Math.max(tin.pans.length, 1));
      const rows = Math.ceil(tin.pans.length / cols);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * 160} ${rows * 150}" font-family="monospace" font-size="17">\n${tin.pans.map((p, i) => { const x = (i % cols) * 160; const y = Math.floor(i / cols) * 150; return `  <rect x="${x + 10}" y="${y + 10}" width="140" height="100" rx="18" fill="${p.hex}"/><text x="${x + 14}" y="${y + 134}" fill="#161616">${esc(p.hex)}</text>`; }).join("\n")}\n</svg>\n`;
    }
    case "hex":
      return `${each((_, h) => h)}\n`;
  }
}

/** Adobe Swatch Exchange: big endian blocks, names in UTF-16. */
export function exportAse(tin: Tin): Uint8Array<ArrayBuffer> {
  const keys = tin.pans.map((p) => p.name || describe(p.hex));
  const size = 12 + keys.reduce((s, k) => s + 6 + 2 + (k.length + 1) * 2 + 4 + 12 + 2, 0);
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  let at = 0;
  const ascii = (s: string) => [...s].forEach((c) => view.setUint8(at++, c.charCodeAt(0)));
  const u16 = (v: number) => (view.setUint16(at, v), (at += 2));
  const u32 = (v: number) => (view.setUint32(at, v), (at += 4));
  ascii("ASEF");
  u16(1);
  u16(0);
  u32(tin.pans.length);
  tin.pans.forEach((p, i) => {
    u16(1);
    u32(2 + (keys[i].length + 1) * 2 + 4 + 12 + 2);
    u16(keys[i].length + 1);
    for (const c of keys[i].split("")) u16(c.charCodeAt(0));
    u16(0);
    ascii("RGB ");
    const { r, g, b } = hexToRgb(p.hex);
    for (const v of [r, g, b]) {
      view.setFloat32(at, v / 255);
      at += 4;
    }
    u16(2);
  });
  return out;
}

/** Any text with colors in it: lists, CSS, JSON, GIMP files, share links. */
export function readColors(text: string): string[] {
  const shared = text.match(/[?#&]tin=([^&\s]+)/);
  if (shared) return decodeTin(shared[1])?.pans.map((p) => p.hex) ?? [];
  const found: string[] = [];
  const add = (h: string | null) => h && !found.includes(h) && found.push(h);
  if (/^GIMP Palette/.test(text)) {
    for (const m of text.matchAll(/^\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})/gm)) add(read(`rgb(${m[1]} ${m[2]} ${m[3]})`));
  } else for (const m of text.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|hsv|hsb|cmyk|oklch)a?\([^)]+\)|(?<![\w#-])[0-9a-f]{6}(?![\w-])/gi)) add(read(m[0]));
  if (!found.length) for (const w of text.toLowerCase().split(/[^a-z]+/)) add(CSS_NAMES[w] ?? null);
  return found.slice(0, MAX_PANS);
}

/* Links look like  name~d6246e-0f8a6c  so that people can read and edit them. */
export const encodeTin = (tin: Pick<Tin, "name" | "pans">) => `${encodeURIComponent(tin.name.slice(0, 40)).replace(/~/g, "%7E")}~${tin.pans.map((p) => p.hex.slice(1)).join("-")}`;

export function decodeTin(code: string): { name: string; pans: Pan[] } | null {
  const [raw, list] = code.split("~");
  const hexes = (list ?? "").toLowerCase().split("-").map((h) => `#${h}`).filter(isHex);
  if (!hexes.length) return null;
  let name = "Shared tin";
  try {
    name = decodeURIComponent(raw).slice(0, 40).trim() || name;
  } catch {
    // A damaged name is not worth losing the colors over.
  }
  return { name, pans: toPans(hexes) };
}

export const SORTS = {
  hue: (a: Pan, b: Pan) => {
    const [p, q] = [hexLch(a.hex), hexLch(b.hex)];
    return Number(p.c < 0.02) - Number(q.c < 0.02) || p.h - q.h || q.l - p.l;
  },
  light: (a: Pan, b: Pan) => hexLch(b.hex).l - hexLch(a.hex).l,
  strong: (a: Pan, b: Pan) => hexLch(b.hex).c - hexLch(a.hex).c,
};

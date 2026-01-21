import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contrast, hexToRgb, mixLight, mixPaint, ramp, seenAs, write } from "@/lib/color";
import { brew, type Recipe } from "@/lib/match";
import { guides } from "./guides";
import { HELP } from "./help";
import { PAGES } from "@/lib/site";

const ROOT = join(import.meta.dirname, "..");
const files = readdirSync(ROOT, { recursive: true, encoding: "utf8" }).filter((f) => /\.(tsx?|css)$/.test(f) && !/test\.ts$/.test(f));
const known = new Set(["/", ...PAGES.map((p) => p.href), ...guides.map((g) => `/blog/${g.slug}/`)]);
const text = (slug: string) => guides.find((g) => g.slug === slug)!.body;

describe("guides", () => {
  it("are complete and different from each other", () => {
    expect(guides).toHaveLength(14);
    expect(new Set(guides.map((g) => g.slug)).size).toBe(14);
    for (const g of guides) {
      expect(g.title.length, g.slug).toBeLessThanOrEqual(75);
      expect(g.description.length, g.slug).toBeGreaterThan(90);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(175);
      expect(g.colors, g.slug).toHaveLength(6);
      for (const c of g.colors) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
  it("link only to pages that exist", () => {
    for (const t of [...guides.map((g) => g.body), ...HELP.map((h) => h.body)]) for (const [, href] of t.matchAll(/\]\((\/[^)]*)\)/g)) expect(known, href).toContain(href);
  });
  it("quote numbers the app agrees with", () => {
    const paint = (r: Recipe) => brew(r);
    const play = text("how-to-play-match-the-pan");
    for (const r of [[1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [1, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 2, 0, 0, 1]] as Recipe[]) expect(play).toContain(paint(r));
    const mix = text("why-yellow-and-blue-make-green");
    expect(mix).toContain(mixPaint([{ hex: "#f8dc1a", amount: 1 }, { hex: "#3c64cc", amount: 1 }]));
    expect(mix).toContain(mixLight("#f8dc1a", "#3c64cc", 0.5));
    const codes = text("hex-rgb-hsl-oklch");
    for (const f of ["rgb", "hsl", "oklch"] as const) expect(codes).toContain(write("#e8703a", f));
    for (const h of ["#ffff00", "#0000ff"]) for (const f of ["hsl", "oklch"] as const) expect(codes).toContain(write(h, f));
    for (const h of ["#c8452f", "#5f8f2f"]) expect(text("color-blind-friendly-palettes")).toContain(seenAs(h, "deutan"));
    const steps = ramp("#e8703a");
    for (const s of [50, 500, 950]) expect(text("tailwind-shades-from-one-color")).toContain(`--color-brand-${s}: ${steps.find((x) => x.step === s)!.hex}`);
    expect(contrast("#767676", "#ffffff")).toBeGreaterThan(4.5);
    expect(contrast("#777777", "#ffffff")).toBeLessThan(4.5);
    expect(contrast("#c75214", "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("house rules", () => {
  it("uses no long dashes and no emoji anywhere", () => {
    for (const f of files) expect(readFileSync(join(ROOT, f), "utf8"), f).not.toMatch(/[\u2012-\u2015]|\p{Extended_Pictographic}/u);
  });
  it("never prints a phone number", () => {
    for (const f of files) expect(readFileSync(join(ROOT, f), "utf8"), f).not.toMatch(/98\d{8}|wa\.me/);
  });
  it("keeps the surroundings pure grey", () => {
    const css = readFileSync(join(ROOT, "app/globals.css"), "utf8");
    for (const [, name, hex] of css.matchAll(/--(ground|enamel|well|line|ink|soft|faint|rim|lid): (#[0-9a-f]{6})/g)) {
      const { r, g, b } = hexToRgb(hex);
      expect([r, g, b], name).toEqual([r, r, r]);
    }
  });
});

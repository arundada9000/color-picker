import { describe as suite, expect, it } from "vitest";
import * as C from "./color";
import { CSS_NAMES, describe, nearestCss } from "./names";
import { extract, sample } from "./extract";
import * as T from "./tins";
import * as M from "./match";

const some = Object.values(CSS_NAMES);
const roll = M.dice("tests");
for (let i = 0; i < 300; i++) some.push(C.rgbToHex({ r: roll() * 255, g: roll() * 255, b: roll() * 255 }));

suite("color", () => {
  it("survives a round trip through every model", () => {
    for (const hex of some) {
      const rgb = C.hexToRgb(hex);
      expect(C.rgbToHex(C.hslToRgb(C.rgbToHsl(rgb)))).toBe(hex);
      expect(C.rgbToHex(C.hsvToRgb(C.rgbToHsv(rgb)))).toBe(hex);
      expect(C.rgbToHex(C.cmykToRgb(C.rgbToCmyk(rgb)))).toBe(hex);
      expect(C.rgbToHex(C.oklabToRgb(C.rgbToOklab(rgb)))).toBe(hex);
    }
  });
  it("reads back what it writes, to within one step a person cannot see", () => {
    for (const hex of some) for (const f of C.FORMATS) expect(C.hexDelta(C.read(C.write(hex, f))!, hex), `${hex} ${f}`).toBeLessThan(f === "hex" || f === "rgb" ? 1e-9 : 1.6);
  });
  it("agrees with published values", () => {
    expect(C.contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(C.contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    const red = C.hexLch("#ff0000");
    expect([red.l, red.c, red.h].map((n) => +n.toFixed(2))).toEqual([0.63, 0.26, 29.23]);
    expect(C.write("#ff6347", "hsl")).toBe("hsl(9.1 100% 63.9%)");
  });
  it("matches Sharma's CIEDE2000 test data", () => {
    const rows = [
      [50, 2.6772, -79.7751, 50, 0, -82.7485, 2.0425],
      [50, 2.49, -0.001, 50, -2.49, 0.0011, 7.2195],
      [50, 2.5, 0, 73, 25, -18, 27.1492],
      [60.2574, -34.0099, 36.2677, 60.4626, -34.1751, 39.4387, 1.2644],
      [22.7233, 20.0904, -46.694, 23.0331, 14.973, -42.5619, 2.0373],
      [2.0776, 0.0795, -1.135, 0.9033, -0.0636, -0.5514, 0.9082],
    ];
    for (const [L, a, b, L2, a2, b2, want] of rows) expect(C.deltaE({ L, a, b }, { L: L2, a: a2, b: b2 })).toBeCloseTo(want, 4);
  });
  it("reads what people paste and refuses what is not a color", () => {
    const good: [string, string][] = [["#FFF", "#ffffff"], ["d6246e", "#d6246e"], ["#d6246eff", "#d6246e"], ["rgba(214, 36, 110, .5)", "#d6246e"], ["214, 36, 110", "#d6246e"], ["hsl(0 100% 50%)", "#ff0000"], ["cmyk(0%, 100%, 100%, 0%)", "#ff0000"], ["rgb(999 0 0)", "#ff0000"]];
    for (const [text, hex] of good) expect(C.read(text)).toBe(hex);
    for (const bad of ["", "#12345", "hello", "rgb(1 2)", "rgb(a b c)", "#ggg"]) expect(C.read(bad)).toBeNull();
    expect(C.read("Tomato", CSS_NAMES)).toBe("#ff6347");
  });
  it("repairs contrast or says it cannot", () => {
    for (const hex of some.slice(0, 200)) {
      const fixed = C.fixContrast(hex, "#ffffff", 4.5)!;
      expect(C.contrast(fixed, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    }
    expect(C.fixContrast("#808080", "#808080", 7)).toBeNull();
  });
  it("mixes yellow and blue paint into green, and light into grey", () => {
    const paint = C.hexLch(C.mixPaint([{ hex: "#f8dc1a", amount: 1 }, { hex: "#1f5fc4", amount: 1 }]));
    expect(paint.h).toBeGreaterThan(120);
    expect(paint.h).toBeLessThan(175);
    expect(C.mixLight("#000000", "#ffffff", 0)).toBe("#000000");
    expect(C.mixLight("#000000", "#ffffff", 1)).toBe("#ffffff");
  });
  it("keeps your color in its own ramp and only ever gets darker", () => {
    for (const hex of some) {
      const steps = C.ramp(hex);
      expect(steps.filter((s) => s.base).map((s) => s.hex)).toEqual([hex]);
      for (let i = 1; i < steps.length; i++) expect(C.hexLch(steps[i].hex).l, hex).toBeLessThan(C.hexLch(steps[i - 1].hex).l + 1e-6);
    }
  });
  it("leaves greys alone when it simulates color vision", () => {
    for (const v of C.VISIONS) expect(C.hexDelta(C.seenAs("#808080", v.id), "#808080")).toBeLessThan(1);
  });
  it("names things sensibly", () => {
    expect(nearestCss("#ff6348").name).toBe("tomato");
    expect(describe("#0000ff")).toContain("blue");
    expect(describe("#5a3a1e")).toMatch(/brown|umber/);
    for (const hex of some) expect(describe(hex)).toBeTruthy();
  });
});

suite("pictures", () => {
  const paint = (colors: [number, number, number][], each = 100) => new Uint8ClampedArray(colors.flatMap((c) => Array.from({ length: each }, () => [...c, 255]).flat()));
  it("finds flat colors exactly, white included", () => {
    const found = extract(paint([[255, 255, 255], [214, 36, 110], [10, 90, 200]]), 30, 5);
    expect(found.map((f) => f.hex).sort()).toEqual(["#0a5ac8", "#d6246e", "#ffffff"]);
    expect(found.reduce((n, f) => n + f.share, 0)).toBeCloseTo(1, 5);
  });
  it("keeps a small bright spot", () => {
    const data = new Uint8ClampedArray([...paint([[128, 128, 128]], 9800), ...paint([[230, 40, 30]], 200)]);
    expect(extract(data, 100, 4).map((f) => f.hex)).toContain("#e6281e");
  });
  it("copes with nothing and with one color", () => {
    expect(extract(new Uint8ClampedArray(400), 10, 5)).toEqual([]);
    expect(extract(paint([[9, 9, 9]]), 10, 8)).toHaveLength(1);
  });
  it("averages a square and stops at the edge", () => {
    const d = new Uint8ClampedArray([0, 0, 0, 255, 200, 200, 200, 255]);
    expect(sample(d, 2, 1, 0, 0, 1)).toBe("#000000");
    expect(sample(d, 2, 1, 0, 0, 3)).toBe("#646464");
    expect(sample(new Uint8ClampedArray(4), 1, 1, 0, 0, 1)).toBeNull();
  });
});

suite("tins", () => {
  const tin: T.Tin = { id: "a", name: "Café ~ one", made: 0, pans: T.toPans(["#d6246e", "#0f8a6c", "#0f8a6d"]) };
  const hexes = tin.pans.map((p) => p.hex);
  it("comes back from a link and from every text format", () => {
    const back = T.decodeTin(T.encodeTin(tin))!;
    expect(back.name).toBe(tin.name);
    expect(back.pans.map((p) => p.hex)).toEqual(hexes);
    for (const id of ["css", "tailwind", "scss", "tokens", "gpl", "hex"] as const) expect(T.readColors(T.exportText(tin, id)), id).toEqual(hexes);
    expect(T.readColors(`https://x.y/studio/?tin=${T.encodeTin(tin)}`)).toEqual(hexes);
  });
  it("never repeats a variable name", () => {
    expect(new Set(T.slugs(T.toPans(["#d6246e", "#d6246f", "#d6256e"]))).size).toBe(3);
  });
  it("refuses broken links", () => {
    for (const bad of ["", "x", "x~", "x~zzz", "%E0%A4%A~"]) expect(T.decodeTin(bad)).toBeNull();
    expect(T.decodeTin("%E0%A4%A~d6246e")!.pans).toHaveLength(1);
  });
  it("writes a swatch file of the right shape", () => {
    const ase = T.exportAse(tin);
    expect(String.fromCharCode(...ase.slice(0, 4))).toBe("ASEF");
    const v = new DataView(ase.buffer);
    expect(v.getUint32(8)).toBe(3);
    let at = 12;
    for (let i = 0; i < 3; i++) at += 6 + v.getUint32(at + 2);
    expect(at).toBe(ase.length);
  });
});

suite("match", () => {
  const days = Array.from({ length: 800 }, (_, i) => M.shiftDay(M.FIRST_DAY, i));
  it("gives a solvable pan every day, the same for everyone", () => {
    for (const day of days) {
      const t = M.target(day);
      expect(t).toEqual(M.target(day));
      expect(M.closeness(M.brew(t.recipe), t.hex)).toBe(100);
      expect(M.drops(t.recipe)).toBeLessThanOrEqual(M.MAX_DROPS);
    }
    expect(new Set(days.slice(0, 60).map((d) => M.target(d).hex)).size).toBeGreaterThan(45);
  });
  it("has pots that mix the way painters expect", () => {
    const hue = (r: M.Recipe) => C.hexLch(M.brew(r)).h;
    expect(hue([1, 1, 0, 0, 0]), "crimson and lemon make orange").toBeGreaterThan(30);
    expect(hue([1, 1, 0, 0, 0])).toBeLessThan(65);
    expect(hue([0, 1, 1, 0, 0]), "lemon and cobalt make green").toBeGreaterThan(122);
    expect(hue([0, 1, 1, 0, 0])).toBeLessThan(165);
    expect(hue([1, 0, 1, 0, 0]), "crimson and cobalt make purple").toBeGreaterThan(290);
    expect(hue([1, 0, 1, 0, 0])).toBeLessThan(340);
    expect(C.hexLch(M.brew([1, 1, 1, 0, 0])).c, "all three go dull").toBeLessThan(0.1);
  });
  it("counts days and streaks", () => {
    expect(M.dayNumber(M.FIRST_DAY)).toBe(1);
    expect(M.dayNumber("2028-01-01")).toBe(366);
    const r = { score: 100, looks: 1, mine: "#000000" };
    expect(M.streak({ "2027-01-01": r, "2027-01-02": r }, "2027-01-03")).toBe(2);
    expect(M.streak({ "2027-01-01": r }, "2027-01-03")).toBe(0);
  });
  it("gives useful advice", () => {
    expect(M.advice("#222222", "#eeeeee")).toContain("lighter");
    expect(M.advice("#d6246e", "#d6246e")).toContain("hair");
  });
});

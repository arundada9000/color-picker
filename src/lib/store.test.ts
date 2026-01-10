import { beforeEach, describe, expect, it } from "vitest";
import { clean, useStore } from "./store";

const s = () => useStore.getState();
const pans = () => s().tins.find((t) => t.id === s().tin)!.pans.map((p) => p.hex);

describe("saved data", () => {
  it("survives anything", () => {
    for (const bad of [null, undefined, 4, "x", [], { tins: "no" }, { tins: [null, 3, { id: 1 }] }, { settings: { theme: "neon", volume: 9, size: 4 } }, { results: { nope: {}, "2027-01-01": { score: "a" } } }]) {
      const c = clean(bad);
      expect(c.tins.length).toBeGreaterThan(0);
      expect(c.tins.some((t) => t.id === c.tin)).toBe(true);
      expect(c.settings.theme).toBe("auto");
      expect(c.settings.volume).toBe(0.6);
      expect(c.results).toEqual({});
    }
  });
  it("keeps good parts of a damaged tin", () => {
    const c = clean({ tins: [{ id: "a", name: "", pans: [{ hex: "#d6246e" }, { hex: "red" }, null] }, { id: "a", pans: [] }], tin: "gone" });
    expect(c.tins).toHaveLength(1);
    expect(c.tins[0].name).toBe("Tin");
    expect(c.tins[0].pans.map((p) => p.hex)).toEqual(["#d6246e"]);
    expect(c.tin).toBe("a");
  });
  it("reads back exactly what it writes", () => {
    s().wipe();
    s().keep(["#111111"]);
    const once = clean(JSON.parse(JSON.stringify(s())));
    expect(clean(JSON.parse(JSON.stringify(once)))).toEqual(once);
  });
});

describe("tins", () => {
  beforeEach(() => s().wipe());
  it("refuses repeats and stops at 24", () => {
    expect(s().keep(["#111111", "#111111", "#222222"])).toBe(2);
    expect(s().keep(["#111111"])).toBe(0);
    s().keep(Array.from({ length: 40 }, (_, i) => `#0000${(i + 16).toString(16)}`));
    expect(pans()).toHaveLength(24);
  });
  it("undoes and redoes, including a deleted tin", () => {
    s().keep(["#111111"]);
    const id = s().tin;
    s().dropTin(id);
    expect(pans()).toEqual([]);
    expect(s().undo()).toBe(true);
    expect(pans()).toEqual(["#111111"]);
    s().undo();
    expect(pans()).toEqual([]);
    expect(s().undo()).toBe(false);
    s().redo();
    expect(pans()).toEqual(["#111111"]);
  });
  it("keeps recent colors unique and short", () => {
    for (let i = 0; i < 60; i++) s().setPaint(`#0000${(i % 30 + 16).toString(16)}`);
    expect(s().recent).toHaveLength(24);
    expect(new Set(s().recent).size).toBe(24);
  });
  it("never overwrites a finished day", () => {
    s().finish("2027-01-02", { score: 97, looks: 2, mine: "#111111" });
    s().finish("2027-01-02", { score: 10, looks: 6, mine: "#222222" });
    expect(s().results["2027-01-02"].score).toBe(97);
  });
});

"use client";

import { create } from "zustand";
import { isHex, type Format, FORMATS } from "./color";
import { MAX_PANS, MAX_TINS, newId, toPans, type Pan, type Tin } from "./tins";
import { HOUSE_PAINT } from "./site";
import type { Result } from "./match";

/* ------------------------------ kept on device ---------------------------- */

export const KEY = "halfpan";
const OLD_KEY = "colorHistory";

export const THEMES = ["auto", "light", "dark"] as const;
export type Settings = {
  theme: (typeof THEMES)[number];
  sound: boolean;
  volume: number;
  haptics: boolean;
  calm: boolean;
  brush: boolean;
  format: Format;
  size: number;
  count: number;
};
const DEFAULTS: Settings = { theme: "auto", sound: true, volume: 0.6, haptics: true, calm: false, brush: true, format: "hex", size: 1, count: 6 };

type Kept = {
  paint: string;
  recent: string[];
  tins: Tin[];
  tin: string;
  settings: Settings;
  results: Record<string, Result>;
  best: number;
  toured: boolean;
  reminder: string | null;
};

const starter = (): Tin => ({ id: "first", name: "My first tin", pans: [], made: 0 });
const fresh = (): Kept => ({ paint: HOUSE_PAINT, recent: [], tins: [starter()], tin: "first", settings: DEFAULTS, results: {}, best: 0, toured: false, reminder: null });

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const hexes = (v: unknown) => (Array.isArray(v) ? v.filter(isHex) : []);

/** Saved data can be old, edited or half written. Keep what is sound. */
export function clean(raw: unknown): Kept {
  const d = obj(raw);
  const base = fresh();
  const s = obj(d.settings);
  const pick = <T,>(v: unknown, from: readonly T[], or: T) => (from.includes(v as T) ? (v as T) : or);
  const flag = (k: keyof Settings) => (typeof s[k] === "boolean" ? s[k] : DEFAULTS[k]) as boolean;
  const ids = new Set<string>();
  const tins = (Array.isArray(d.tins) ? d.tins : []).slice(0, MAX_TINS).flatMap((t): Tin[] => {
    const o = obj(t);
    if (typeof o.id !== "string" || ids.has(o.id)) return [];
    ids.add(o.id);
    const pans = (Array.isArray(o.pans) ? o.pans : []).slice(0, MAX_PANS).flatMap((p): Pan[] => {
      const q = obj(p);
      return isHex(q.hex) ? [{ id: typeof q.id === "string" ? q.id : newId(), hex: q.hex, ...(typeof q.name === "string" && q.name ? { name: q.name.slice(0, 40) } : {}) }] : [];
    });
    return [{ id: o.id, name: typeof o.name === "string" && o.name.trim() ? o.name.slice(0, 40) : "Tin", pans, made: Number(o.made) || 0 }];
  });
  if (!tins.length) tins.push(starter());
  const results: Record<string, Result> = {};
  for (const [day, r] of Object.entries(obj(d.results))) {
    const o = obj(r);
    if (/^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(o.score) && isHex(o.mine)) results[day] = { score: Number(o.score), looks: Number(o.looks) || 1, mine: o.mine };
  }
  return {
    paint: isHex(d.paint) ? d.paint : base.paint,
    recent: hexes(d.recent).slice(0, 24),
    tins,
    tin: tins.some((t) => t.id === d.tin) ? (d.tin as string) : tins[0].id,
    settings: {
      theme: pick(s.theme, THEMES, "auto"),
      sound: flag("sound"),
      haptics: flag("haptics"),
      calm: flag("calm"),
      brush: flag("brush"),
      volume: typeof s.volume === "number" && s.volume >= 0 && s.volume <= 1 ? s.volume : DEFAULTS.volume,
      format: pick(s.format, FORMATS, "hex"),
      size: pick(s.size, [1, 3, 5, 11], 1),
      count: pick(s.count, [3, 4, 5, 6, 8, 10, 12], 6),
    },
    results,
    best: Number(d.best) || 0,
    toured: d.toured === true,
    reminder: typeof d.reminder === "string" ? d.reminder : null,
  };
}

type Store = Kept & {
  ready: boolean;
  past: { tins: Tin[]; tin: string }[];
  future: { tins: Tin[]; tin: string }[];
  load: () => void;
  setPaint: (hex: string, remember?: boolean) => void;
  set: (s: Partial<Settings>) => void;
  keep: (hexes: string[], name?: string) => number;
  editTin: (fn: (t: Tin) => Tin) => void;
  addTin: (name: string, pans?: Pan[]) => void;
  openTin: (id: string) => void;
  dropTin: (id: string) => void;
  undo: () => boolean;
  redo: () => boolean;
  finish: (day: string, r: Result) => void;
  patch: (p: Partial<Pick<Kept, "toured" | "reminder" | "best" | "recent">>) => void;
  restore: (raw: unknown) => void;
  wipe: () => void;
};

export const useStore = create<Store>()((set, get) => {
  /** Changes the tins and remembers how they were. */
  const change = (next: Partial<Pick<Kept, "tins" | "tin">>) => set((s) => ({ ...next, past: [...s.past.slice(-49), { tins: s.tins, tin: s.tin }], future: [] }));
  const travel = (from: "past" | "future", to: "past" | "future") => {
    const s = get();
    const step = s[from].at(-1);
    if (!step) return false;
    set({ ...step, [from]: s[from].slice(0, -1), [to]: [...s[to], { tins: s.tins, tin: s.tin }] } as Partial<Store>);
    return true;
  };
  return {
    ...fresh(),
    ready: false,
    past: [],
    future: [],
    load: () => {
      if (get().ready) return;
      let raw: unknown = null;
      try {
        raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
        // Version 1 kept a short list of colors. Bring it along.
        if (!raw) raw = { recent: JSON.parse(localStorage.getItem(OLD_KEY) ?? "[]") };
      } catch {
        raw = null;
      }
      set({ ...clean(raw), ready: true });
    },
    setPaint: (paint, remember = true) => set((s) => (remember ? { paint, recent: [paint, ...s.recent.filter((h) => h !== paint)].slice(0, 24) } : { paint })),
    set: (v) => set((s) => ({ settings: { ...s.settings, ...v } })),
    keep: (list, name) => {
      const s = get();
      const tin = s.tins.find((t) => t.id === s.tin)!;
      const room = list.filter((h, i) => list.indexOf(h) === i && !tin.pans.some((p) => p.hex === h)).slice(0, MAX_PANS - tin.pans.length);
      if (room.length) change({ tins: s.tins.map((t) => (t === tin ? { ...t, pans: [...t.pans, ...toPans(room).map((p) => (name ? { ...p, name } : p))] } : t)) });
      return room.length;
    },
    editTin: (fn) => {
      const s = get();
      change({ tins: s.tins.map((t) => (t.id === s.tin ? fn(t) : t)) });
    },
    addTin: (name, pans = []) => {
      const tin = { id: newId(), name: name.slice(0, 40) || "New tin", pans, made: Date.now() };
      change({ tins: [tin, ...get().tins].slice(0, MAX_TINS), tin: tin.id });
    },
    openTin: (tin) => set({ tin }),
    dropTin: (id) => {
      const s = get();
      const tins = s.tins.filter((t) => t.id !== id);
      if (!tins.length) tins.push({ ...starter(), id: newId() });
      change({ tins, tin: s.tin === id ? tins[0].id : s.tin });
    },
    undo: () => travel("past", "future"),
    redo: () => travel("future", "past"),
    finish: (day, r) => set((s) => (s.results[day] ? {} : { results: { ...s.results, [day]: r } })),
    patch: (p) => set(p),
    restore: (raw) => set({ ...clean(raw), past: [], future: [] }),
    wipe: () => set({ ...fresh(), toured: true, past: [], future: [] }),
  };
});

export const keptOf = (s: Store): Kept => ({ paint: s.paint, recent: s.recent, tins: s.tins, tin: s.tin, settings: s.settings, results: s.results, best: s.best, toured: s.toured, reminder: s.reminder });
export const useTin = () => useStore((s) => s.tins.find((t) => t.id === s.tin) ?? s.tins[0]);

/** Writes shortly after the last change, and at once when the page is hidden. */
export function startSaving() {
  let timer = 0;
  let dirty = false;
  let mine = "";
  const write = () => {
    window.clearTimeout(timer);
    if (!dirty) return;
    dirty = false;
    try {
      mine = JSON.stringify(keptOf(useStore.getState()));
      localStorage.setItem(KEY, mine);
    } catch {
      useUi.getState().toast("This browser is not letting me save. Export your tin to keep it.", "warn");
    }
  };
  const off = useStore.subscribe((s, p) => {
    if (!s.ready || !p.ready) return;
    dirty = true;
    window.clearTimeout(timer);
    timer = window.setTimeout(write, 250);
  });
  // Another tab saved. Take its version unless this one has news of its own.
  const other = (e: StorageEvent) => {
    if (e.key !== KEY || !e.newValue || dirty || e.newValue === mine) return;
    try {
      useStore.setState(clean(JSON.parse(e.newValue)));
      dirty = false;
      window.clearTimeout(timer);
    } catch {
      // Leave this tab as it is.
    }
  };
  const hide = () => document.visibilityState === "hidden" && write();
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", write);
  window.addEventListener("storage", other);
  return () => {
    off();
    write();
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", write);
    window.removeEventListener("storage", other);
  };
}

/* -------------------------------- on screen ------------------------------- */

export type SheetId = "more" | "settings" | "tins" | "export" | "share" | "import" | "keys" | "values" | "install" | "remind" | "tour" | "matchhelp";
export type MenuItem = { label: string; icon?: string; run: () => void; danger?: boolean; hint?: string; off?: boolean } | "line";
export type Menu = { x: number; y: number; title?: string; hex?: string; items: MenuItem[] };
export type Alert = { title: string; body?: string; field?: { value: string; label: string; max?: number }; actions: { label: string; kind?: "go" | "danger" | "stop"; run?: (value: string) => void }[] };
export type Toast = { id: number; text: string; kind: "ok" | "warn" | "info"; hex?: string; action?: { label: string; run: () => void } };

type Ui = {
  sheet: SheetId | null;
  menu: Menu | null;
  alert: Alert | null;
  toasts: Toast[];
  search: boolean;
  update: (() => void) | null;
  install: (() => Promise<boolean>) | null;
  open: (s: SheetId | null) => void;
  ask: (a: Alert | null) => void;
  show: (m: Menu | null) => void;
  find: (on: boolean) => void;
  toast: (text: string, kind?: Toast["kind"], more?: Pick<Toast, "hex" | "action">) => void;
  dismiss: (id: number) => void;
};
let toastId = 0;
export const useUi = create<Ui>()((set, get) => ({
  sheet: null,
  menu: null,
  alert: null,
  toasts: [],
  search: false,
  update: null,
  install: null,
  open: (sheet) => set({ sheet, menu: null, search: false }),
  ask: (alert) => set({ alert, menu: null }),
  show: (menu) => set({ menu }),
  find: (search) => set({ search, menu: null }),
  toast: (text, kind = "ok", more) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.filter((t) => t.text !== text).slice(-1), { id, text, kind, ...more }] }));
    window.setTimeout(() => get().dismiss(id), more?.action ? 6500 : 2800);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

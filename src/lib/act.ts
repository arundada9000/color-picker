"use client";

/** The handful of things that can be done from anywhere: copying, keeping,
 *  saving files and picking from the screen. */

import { hexLch, lchHex, write, type Format } from "./color";
import { feel } from "./feel";
import { describe, title } from "./names";
import { useStore, useUi } from "./store";

export async function copy(text: string, said = `Copied ${text.length > 34 ? "the code" : text}`, hex?: string) {
  const { toast } = useUi.getState();
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Older browsers, and pages without clipboard permission.
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    (document.querySelector("dialog[open]") ?? document.body).append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    if (!ok) {
      feel.no();
      toast("This browser blocked copying. Select the code and copy it by hand.", "warn");
      return false;
    }
  }
  feel.tap();
  toast(said, "ok", { hex });
  return true;
}

export const copyColor = (hex: string, format?: Format) => copy(write(hex, format ?? useStore.getState().settings.format), undefined, hex);

export function load(hex: string, quiet = false) {
  useStore.getState().setPaint(hex);
  if (!quiet) feel.drop(hex);
}

export function keep(list: string[]) {
  const s = useStore.getState();
  const { toast } = useUi.getState();
  const tin = s.tins.find((t) => t.id === s.tin)!;
  const added = s.keep(list);
  if (added) {
    feel.keep(list[0]);
    toast(added === 1 ? `${title(describe(list[0]))} is in the tin` : `${added} colors are in the tin`, "ok", { hex: list[0], action: { label: "Undo", run: () => useStore.getState().undo() } });
  } else {
    feel.no();
    toast(tin.pans.length >= 24 ? "This tin is full. Start another one." : list.length === 1 ? "That color is already in the tin" : "Those are all in the tin already", "info");
  }
  return added;
}

export function saveFile(name: string, body: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

type Dropper = { open: () => Promise<{ sRGBHex: string }> };
const dropperClass = () => (window as unknown as { EyeDropper?: new () => Dropper }).EyeDropper;
export const canDrop = () => typeof window !== "undefined" && !!dropperClass();

export async function pickScreen() {
  const Kind = dropperClass();
  if (!Kind) {
    feel.no();
    useUi.getState().toast("Only Chrome, Edge and Opera on a computer can pick from the screen. Paste a screenshot instead.", "info");
    return;
  }
  try {
    const { sRGBHex } = await new Kind().open();
    const hex = sRGBHex.startsWith("#") ? sRGBHex.slice(0, 7).toLowerCase() : null;
    if (hex) load(hex);
  } catch {
    // Pressing Escape is not an error.
  }
}

export function nudge(part: "l" | "h" | "c", by: number) {
  const s = useStore.getState();
  const c = hexLch(s.paint);
  const next = lchHex({ ...c, [part]: part === "h" ? (c.h + by + 360) % 360 : Math.min(part === "l" ? 1 : 0.37, Math.max(0, c[part] + by)) });
  s.setPaint(next, false);
  feel.tick();
}

let turn = Math.random() * 360;

/** Random, but always well round the wheel from the last one. */
export function surprise() {
  turn = (turn + 110 + Math.random() * 55) % 360;
  load(lchHex({ l: 0.45 + Math.random() * 0.4, c: 0.06 + Math.random() * 0.2, h: turn }));
}

export const calm = () => useStore.getState().settings.calm || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Light and dark, spreading from where you pressed like a drop in water. */
export function flipTheme(x = innerWidth / 2, y = 0) {
  const el = document.documentElement;
  const theme = el.dataset.theme === "dark" ? "light" : "dark";
  const change = () => {
    el.dataset.theme = theme;
    useStore.getState().set({ theme });
  };
  feel.lid(theme === "light");
  if (calm() || !document.startViewTransition) return change();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(change).ready.then(() => {
    el.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 650, easing: "cubic-bezier(.3,0,.1,1)", pseudoElement: "::view-transition-new(root)" });
  }, () => {});
}

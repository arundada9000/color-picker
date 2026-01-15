"use client";

/** What is true on every page: the paint, theme and pointer, the service
 *  worker, menus, shortcuts, search, sheets and toasts. */

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { canDrop, copy, copyColor, flipTheme, keep, load, pickScreen, surprise } from "@/lib/act";
import { fixContrast, FORMATS, inkOn } from "@/lib/color";
import { dayKey } from "@/lib/match";
import { nearestCss, title, describe } from "@/lib/names";
import { startSaving, useStore, useUi, type MenuItem } from "@/lib/store";
import { Layers } from "../ui/layers";
import { VisionFilters } from "../studio/demos";

const Sheets = dynamic(() => import("./sheets"), { ssr: false });
const Finder = dynamic(() => import("./Finder").then((m) => m.Finder), { ssr: false });
export type GuideLink = { slug: string; title: string };

const svgUrl = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const brushSvg = (hex: string, wet: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke="#fff" stroke-width="3" stroke-linejoin="round"><path d="M12 15 26 1l5 5-14 14z"/><path d="M9 17l4-4 6 6-4 4z"/><path d="M1 31c0-7 2-12 8-14l6 6c-2 6-7 8-14 8z"/></g><path d="M12 15 26 1l5 5-14 14z" fill="#222"/><path d="M9 17l4-4 6 6-4 4z" fill="#b9b9b9"/><path d="M1 31c0-7 2-12 8-14l6 6c-2 6-7 8-14 8z" fill="${hex}" stroke="#000" stroke-opacity=".45"/>${wet ? `<path d="M25 18c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="${hex}" stroke="#fff" stroke-width="1.500"/>` : ""}</svg>`;

/** Writes the paint into the page, with versions that stay readable as text. */
function dress() {
  const { paint, settings } = useStore.getState();
  const el = document.documentElement;
  const dark = settings.theme === "dark" || (settings.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  const look = { t: dark ? "dark" : "light", a: settings.theme, p: paint, i: inkOn(paint), l: fixContrast(paint, "#e6e6e6", 4.6) ?? "#161616", d: fixContrast(paint, "#2d2d2d", 4.6) ?? "#f3f3f3" };
  el.dataset.theme = look.t;
  for (const [k, v] of [["--paint", look.p], ["--paint-ink", look.i], ["--pt-light", look.l], ["--pt-dark", look.d], ["--cursor", `${svgUrl(brushSvg(paint, false))} 1 30, auto`], ["--cursor-on", `${svgUrl(brushSvg(paint, true))} 1 30, pointer`]]) el.style.setProperty(k, v);
  el.toggleAttribute("data-brush", settings.brush);
  el.toggleAttribute("data-calm", settings.calm);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#050505" : "#161616");
  try {
    localStorage.setItem("halfpan-look", JSON.stringify(look));
  } catch {
    // Only costs a flash of the house color next time.
  }
}

const typing = (t: EventTarget | null) => !!(t as Element | null)?.closest?.("input:not([type=range]), textarea");

export function Runtime({ guides, children }: { guides: GuideLink[]; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const ready = useStore((s) => s.ready);
  const sheet = useUi((s) => s.sheet);
  const search = useUi((s) => s.search);
  const [sheets, setSheets] = useState(false);
  // The first page is already painted. Only later ones fade in.
  const [first] = useState(path);
  if (sheet && !sheets) setSheets(true);

  /* Saved data in, then the page follows it. */
  useEffect(() => {
    useStore.getState().load();
    dress();
    const stop = startSaving();
    let frame = 0;
    const off = useStore.subscribe((s, p) => {
      if (s.paint === p.paint && s.settings === p.settings) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(dress);
    });
    const dark = matchMedia("(prefers-color-scheme: dark)");
    dark.addEventListener("change", dress);
    return () => {
      stop();
      off();
      dark.removeEventListener("change", dress);
    };
  }, []);

  /* Offline copy, updates, installing, connection. */
  useEffect(() => {
    const { toast } = useUi.getState();
    const prompt = (e: Event) => {
      e.preventDefault();
      const ev = e as Event & { prompt: () => Promise<{ outcome: string }> };
      useUi.setState({
        install: async () => {
          const { outcome } = await ev.prompt();
          useUi.setState({ install: null });
          return outcome === "accepted";
        },
      });
    };
    const installed = () => (useUi.setState({ install: null }), toast("Halfpan is on your device"));
    const offline = () => toast("No connection. Everything here still works.", "info");
    const online = () => toast("Connected again", "info");
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", installed);
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    if (process.env.NODE_ENV === "production" && navigator.serviceWorker) {
      const had = !!navigator.serviceWorker.controller;
      const offer = (w: ServiceWorker) =>
        toast("A fresh version is ready", "info", {
          action: {
            label: "Refresh",
            run: () => {
              navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
              w.postMessage("skip-waiting");
            },
          },
        });
      navigator.serviceWorker.register("/sw.js").then((reg) => {
        if (!reg) return;
        if (reg.waiting && had) offer(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w?.addEventListener("statechange", () => w.state === "installed" && had && offer(w));
        });
      }, () => {});
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", prompt);
      window.removeEventListener("appinstalled", installed);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);

  /* A nudge about today's pan, at most once a day. */
  useEffect(() => {
    if (!ready) return;
    const look = () => {
      const { reminder, results } = useStore.getState();
      const now = new Date();
      const today = dayKey(now);
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (!reminder || results[today] || time < reminder || sessionStorage.getItem("nudged") === today || location.pathname.startsWith("/match")) return;
      sessionStorage.setItem("nudged", today);
      useUi.getState().toast("Today’s pan is still unmatched", "info", { action: { label: "Play", run: () => router.push("/match/") } });
    };
    const first = window.setTimeout(look, 4000);
    const t = window.setInterval(look, 60000);
    return () => (window.clearTimeout(first), window.clearInterval(t));
  }, [ready, router]);

  /* Right click and hold, everywhere. */
  useEffect(() => {
    const open = (e: MouseEvent) => {
      // Something closer to the pointer already has a menu of its own.
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      if (el.closest?.("dialog") && !el.closest("[data-hex], input, textarea")) return e.preventDefault();
      e.preventDefault();
      const { show } = useUi.getState();
      const at = { x: e.clientX, y: e.clientY };
      const field = el.closest<HTMLInputElement>("input:not([type=range]), textarea");
      if (field) {
        const put = (text: string) => {
          field.focus();
          document.execCommand("insertText", false, text);
        };
        const chosen = field.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0);
        show({ ...at, title: "Text", items: [
          { label: "Copy", off: !field.value, run: () => void copy(chosen || field.value) },
          { label: "Paste", run: () => void navigator.clipboard.readText().then(put, () => useUi.getState().toast("This browser wants you to paste with the keyboard", "info")) },
          { label: "Select all", off: !field.value, run: () => { field.focus(); field.select(); } },
        ] });
        return;
      }
      const picked = getSelection()?.toString().trim();
      if (picked && !el.closest("[data-hex]")) return show({ ...at, title: picked.length > 40 ? `${picked.slice(0, 40)}…` : picked, items: [{ label: "Copy", run: () => void copy(picked, "Copied") }] });
      const hex = el.closest<HTMLElement>("[data-hex]")?.dataset.hex;
      if (hex) {
        show({ ...at, title: title(describe(hex)), hex, items: [
          { label: "Load the brush", run: () => load(hex) },
          { label: "Keep in the tin", run: () => void keep([hex]) },
          "line",
          ...FORMATS.filter((f) => f !== "hsv").map((f): MenuItem => ({ label: `Copy ${f.toUpperCase()}`, hint: f === "hex" ? hex : undefined, run: () => void copyColor(hex, f) })),
          { label: "Copy CSS name", hint: nearestCss(hex).name, run: () => void copy(nearestCss(hex).name) },
        ] });
        return;
      }
      const link = el.closest<HTMLAnchorElement>("a[href]");
      if (link) {
        show({ ...at, title: link.textContent?.trim().slice(0, 40) || "Link", items: [
          { label: "Open", run: () => link.click() },
          { label: "Open in a new tab", run: () => void window.open(link.href, "_blank", "noopener") },
          { label: "Copy the address", run: () => void copy(link.href, "Copied the address") },
        ] });
        return;
      }
      const s = useStore.getState();
      show({ ...at, title: `${title(describe(s.paint))} in hand`, hex: s.paint, items: [
        { label: "Copy it", hint: "Ctrl C", run: () => void copyColor(s.paint) },
        { label: "Keep it", run: () => void keep([s.paint]) },
        { label: "Pick from the screen", hint: "D", off: !canDrop(), run: () => void pickScreen() },
        { label: "Surprise me", hint: "R", run: surprise },
        "line",
        location.pathname.startsWith("/studio") ? { label: "Your tins", run: () => useUi.getState().open("tins") } : { label: "Open the studio", hint: "G S", run: () => router.push("/studio/") },
        { label: "Search", hint: "Ctrl K", run: () => useUi.getState().find(true) },
        { label: "Settings", run: () => useUi.getState().open("settings") },
      ] });
    };
    /* iPhones never send contextmenu, so a long touch sends one itself. */
    let timer = 0;
    let from = { x: 0, y: 0 };
    let sent = 0;
    const down = (e: PointerEvent) => {
      window.clearTimeout(timer);
      if (e.pointerType !== "touch" || !e.isPrimary) return;
      const el = (e.target as Element).closest("[data-hex]");
      if (!el || el.closest(".easel-view")) return;
      from = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(() => {
        if (Date.now() - sent < 700 || useUi.getState().menu) return;
        sent = Date.now();
        navigator.vibrate?.(10);
        el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: from.x, clientY: from.y }));
        // Lifting the finger must not also press the pan.
        const eat = (c: Event) => (c.stopPropagation(), c.preventDefault());
        window.addEventListener("click", eat, true);
        window.addEventListener("pointerup", () => window.setTimeout(() => window.removeEventListener("click", eat, true), 50), { once: true });
      }, 480);
    };
    const move = (e: PointerEvent) => Math.hypot(e.clientX - from.x, e.clientY - from.y) > 9 && window.clearTimeout(timer);
    const up = () => window.clearTimeout(timer);
    // Android sends its own as well. One is enough.
    const once = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      if (Date.now() - sent < 900) {
        e.preventDefault();
        e.stopPropagation();
      } else if ((e as unknown as PointerEvent).pointerType === "touch") {
        sent = Date.now();
        window.clearTimeout(timer);
      }
    };
    document.addEventListener("contextmenu", once, true);
    document.addEventListener("contextmenu", open);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    return () => {
      document.removeEventListener("contextmenu", once, true);
      document.removeEventListener("contextmenu", open);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
    };
  }, [router]);

  /* Keys that work on every page. */
  useEffect(() => {
    let went = 0;
    const key = (e: KeyboardEvent) => {
      const ui = useUi.getState();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        return ui.find(!ui.search);
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e.target) || document.querySelector("dialog[open]")) return;
      const k = e.key.toLowerCase();
      const s = useStore.getState();
      if (Date.now() - went < 900) {
        went = 0;
        const to = { s: "/studio/", m: "/match/", b: "/blog/", h: "/" }[k];
        if (to) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return router.push(to);
        }
      }
      if (k === "g") went = Date.now();
      else if (e.key === "?") ui.open("keys");
      else if (k === "t") flipTheme();
      else if (k === "m") {
        s.set({ sound: !s.settings.sound });
        ui.toast(s.settings.sound ? "Sound off" : "Sound on", "info");
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [router]);

  return (
    <>
      <VisionFilters />
      <div key={path} className={path === first ? undefined : "page-in"}>{children}</div>
      {sheets && <Sheets />}
      {search && <Finder guides={guides} />}
      <Layers />
    </>
  );
}

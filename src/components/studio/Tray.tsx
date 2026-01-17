"use client";

/** The open tin: kept colors, in an order you can drag into shape. */

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { copyColor, load } from "@/lib/act";
import { feel } from "@/lib/feel";
import { describe, title } from "@/lib/names";
import { useStore, useTin, useUi } from "@/lib/store";
import { SORTS, type Pan as PanT } from "@/lib/tins";
import { Icon } from "../ui/Icon";
import { Blob, Pan } from "../ui/Pan";

export function askTinName(now = "") {
  useUi.getState().ask({
    title: now ? "Rename this tin" : "A new tin",
    body: now ? undefined : "What will you paint with it?",
    field: { value: now, label: "Tin name" },
    actions: [{ label: "Cancel" }, { label: now ? "Rename" : "Make it", kind: "go", run: (name) => (now ? useStore.getState().editTin((t) => ({ ...t, name })) : useStore.getState().addTin(name)) }],
  });
}

const remove = (id: string, hex: string) => {
  const s = useStore.getState();
  s.editTin((t) => ({ ...t, pans: t.pans.filter((p) => p.id !== id) }));
  feel.stroke();
  useUi.getState().toast("Scraped out", "info", { hex, action: { label: "Undo", run: () => useStore.getState().undo() } });
};

export function Tray() {
  const tin = useTin();
  const tins = useStore((s) => s.tins);
  const paint = useStore((s) => s.paint);
  const { editTin, openTin } = useStore.getState();
  const { open, show, ask } = useUi.getState();
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; x: number; y: number; on: boolean; el: HTMLElement } | null>(null);
  const [order, setOrder] = useState<PanT[] | null>(null);
  const swiped = useRef(0);
  const pans = order ?? tin.pans;

  const panMenu = (p: PanT) => (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = null;
    const i = tin.pans.findIndex((q) => q.id === p.id);
    const shift = (by: number) => editTin((t) => {
      const next = [...t.pans];
      const [x] = next.splice(i, 1);
      next.splice(i + by, 0, x);
      return { ...t, pans: next };
    });
    show({
      x: e.clientX, y: e.clientY, title: p.name || title(describe(p.hex)), hex: p.hex,
      items: [
        { label: "Load the brush", run: () => load(p.hex) },
        { label: "Copy", hint: p.hex, run: () => void copyColor(p.hex) },
        { label: "Name it", run: () => ask({ title: "Name this color", body: "The name is used in exported code.", field: { value: p.name || title(describe(p.hex)), label: "Color name" }, actions: [{ label: "Cancel" }, { label: "Save", kind: "go", run: (name) => editTin((t) => ({ ...t, pans: t.pans.map((q) => (q.id === p.id ? { ...q, name } : q)) })) }] }) },
        { label: "Swap for the color in hand", off: p.hex === paint, run: () => editTin((t) => ({ ...t, pans: t.pans.map((q) => (q.id === p.id ? { ...q, hex: useStore.getState().paint } : q)) })) },
        "line",
        { label: "Move left", off: i === 0, run: () => shift(-1) },
        { label: "Move right", off: i === tin.pans.length - 1, run: () => shift(1) },
        "line",
        { label: "Scrape it out", danger: true, hint: "Del", run: () => remove(p.id, p.hex) },
      ],
    });
  };

  const more = (e: MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    const sort = (by: keyof typeof SORTS) => editTin((t) => ({ ...t, pans: [...t.pans].sort(SORTS[by]) }));
    show({
      x: r.right, y: r.bottom + 6, title: tin.name,
      items: [
        { label: "Rename the tin", run: () => askTinName(tin.name) },
        { label: "Sort by hue", off: tin.pans.length < 2, run: () => sort("hue") },
        { label: "Sort light to dark", off: tin.pans.length < 2, run: () => sort("light") },
        { label: "Sort by strength", off: tin.pans.length < 2, run: () => sort("strong") },
        { label: "Bring colors in", run: () => open("import") },
        "line",
        { label: "Empty the tin", danger: true, off: !tin.pans.length, run: () => { editTin((t) => ({ ...t, pans: [] })); useUi.getState().toast("The tin is empty", "info", { action: { label: "Undo", run: () => useStore.getState().undo() } }); } },
      ],
    });
  };

  /* Dragging a pan. Nothing moves until the pointer does, so taps stay taps. */
  const grab = (p: PanT) => (e: PointerEvent<HTMLElement>) => {
    if (e.button || tin.pans.length < 2) return;
    drag.current = { id: p.id, x: e.clientX, y: e.clientY, on: false, el: e.currentTarget };
  };
  const pull = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
      d.on = true;
      grid.current!.setPointerCapture(e.pointerId);
      d.el.setAttribute("data-drag", "");
      setOrder(tin.pans);
    }
    d.el.style.translate = "";
    const r = d.el.getBoundingClientRect();
    d.el.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2}px`;
    const over = [...grid.current!.querySelectorAll<HTMLElement>("[data-pan]")].find((el) => {
      if (el === d.el) return false;
      const b = el.getBoundingClientRect();
      return e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom;
    });
    if (!over) return;
    setOrder((list) => {
      if (!list) return list;
      const from = list.findIndex((p) => p.id === d.id);
      const to = list.findIndex((p) => p.id === over.dataset.pan);
      if (from === to || to < 0) return list;
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      feel.tick();
      return next;
    });
  };
  const release = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    d.el.removeAttribute("data-drag");
    d.el.style.translate = "";
    // The click that follows a drop is not a tap.
    const swallow = (e: Event) => e.stopPropagation();
    window.addEventListener("click", swallow, true);
    window.setTimeout(() => window.removeEventListener("click", swallow, true), 0);
    if (order) editTin((t) => ({ ...t, pans: order }));
    setOrder(null);
  };

  const turn = (by: number) => {
    const i = tins.findIndex((t) => t.id === tin.id);
    const next = tins[(i + by + tins.length) % tins.length];
    if (next !== tin) {
      openTin(next.id);
      feel.lid(true);
    }
  };

  return (
    <section className="tin" aria-label={`Tin: ${tin.name}`}>
      <div
        className="tin-lid"
        onPointerDown={(e) => (swiped.current = e.clientX)}
        onPointerUp={(e) => {
          const by = e.clientX - swiped.current;
          if (Math.abs(by) > 60 && tins.length > 1) turn(by < 0 ? 1 : -1);
        }}
      >
        <button type="button" className="tin-name" onClick={() => open("tins")}>
          <span>{tin.name}</span>
          <small>{tin.pans.length} of 24{tins.length > 1 ? `, tin ${tins.findIndex((t) => t.id === tin.id) + 1} of ${tins.length}` : ""}</small>
        </button>
        <button type="button" className="ico" aria-label="Share this tin" disabled={!tin.pans.length} onClick={() => open("share")}><Icon name="share" /></button>
        <button type="button" className="ico" aria-label="Export this tin" disabled={!tin.pans.length} onClick={() => open("export")}><Icon name="save" /></button>
        <button type="button" className="ico" aria-label="More for this tin" onClick={more}><Icon name="more" /></button>
      </div>
      <div ref={grid} className="tin-pans" onPointerMove={pull} onPointerUp={release} onPointerCancel={release}>
        {pans.map((p) => (
          <span
            key={p.id}
            data-pan={p.id}
            className="slot"
            onPointerDown={grab(p)}
            onContextMenu={panMenu(p)}
            onKeyDown={(e) => {
              if (e.key === "Delete" || e.key === "Backspace") remove(p.id, p.hex);
            }}
          >
            <Pan hex={p.hex} on={p.hex === paint} size="100%" label={p.name} />
          </span>
        ))}
        {Array.from({ length: Math.max(0, (pans.length < 12 ? 12 : Math.min(24, Math.ceil((pans.length + 1) / 6) * 6)) - pans.length) }, (_, i) => <span key={i} className="slot"><Blob empty size="100%" /></span>)}
      </div>
      {!tin.pans.length && <p className="tin-note">Nothing kept yet. Hold a spot on the picture, or press Keep.</p>}
    </section>
  );
}

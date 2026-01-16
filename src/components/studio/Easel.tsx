"use client";

/**
 * The picture, and the loupe over it.
 *
 *   Mouse    move to look, click to pick, double click to zoom, drag when zoomed
 *   Touch    slide one finger to look, lift to pick, hold still to keep,
 *            two fingers to zoom and move
 *   Keys     arrows move one pixel, Shift ten, Enter picks, plus and minus zoom
 */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Found } from "@/lib/extract";
import { sample } from "@/lib/extract";
import { inkOn, type Vision } from "@/lib/color";
import type { Picture } from "@/lib/picture";
import { useStore } from "@/lib/store";
import { Icon } from "../ui/Icon";

const CELLS = 11;
const LENS = 156;
const MAX_ZOOM = 40;

type Props = { picture: Picture; found?: Found[]; marks?: boolean; vision?: Vision; onPick: (hex: string) => void; onKeep?: (hex: string) => void; tools?: ReactNode; small?: boolean };

export function Easel({ picture, found = [], marks = true, vision = "typical", onPick, onKeep, tools, small }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const size = useStore((s) => s.settings.size);
  const view = useRef({ k: 1, x: 0, y: 0 });
  const spot = useRef({ x: 0, y: 0, hex: "" });
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ mode: "look" | "pan" | "pinch"; x: number; y: number; moved: boolean; hold: number; gap: number; kept: boolean } | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const c = art.current!;
    c.width = picture.w;
    c.height = picture.h;
    c.getContext("2d")!.drawImage(picture.canvas, 0, 0);
    view.current = { k: 1, x: 0, y: 0 };
    spot.current = { x: picture.w >> 1, y: picture.h >> 1, hex: "" };
    c.style.transform = "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follows the canvas that was just redrawn
    setZoom(1);
  }, [picture]);

  const place = useCallback((k: number, x: number, y: number) => {
    const c = art.current!;
    const room = { w: (c.offsetWidth * (k - 1)) / 2, h: (c.offsetHeight * (k - 1)) / 2 };
    const v = { k, x: Math.min(room.w, Math.max(-room.w, x)), y: Math.min(room.h, Math.max(-room.h, y)) };
    view.current = v;
    c.style.transform = `translate(${v.x}px, ${v.y}px) scale(${k})`;
    c.style.imageRendering = (c.offsetWidth * k) / c.width > 3 ? "pixelated" : "auto";
    c.parentElement!.style.setProperty("--k", String(k));
    setZoom(k);
  }, []);

  /** Zooms while the point under (cx, cy) stays where it is. */
  const zoomAt = useCallback((to: number, cx?: number, cy?: number) => {
    const c = art.current!;
    const r = c.getBoundingClientRect();
    const v = view.current;
    const k = Math.min(MAX_ZOOM, Math.max(1, to));
    const dx = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2);
    const dy = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
    place(k, v.x + dx * (1 - k / v.k), v.y + dy * (1 - k / v.k));
  }, [place]);

  const hide = () => glass.current?.removeAttribute("data-on");

  const look = useCallback((px: number, py: number, touch: boolean) => {
    const x = Math.min(picture.w - 1, Math.max(0, Math.floor(px)));
    const y = Math.min(picture.h - 1, Math.max(0, Math.floor(py)));
    const hex = sample(picture.data.data, picture.w, picture.h, x, y, size);
    const g = glass.current;
    const c = lens.current;
    if (!g || !c) return;
    spot.current = { x, y, hex: hex ?? "" };
    const d = Math.min(3, devicePixelRatio || 1);
    const px2 = LENS * d;
    if (c.width !== px2) c.width = c.height = px2;
    const ctx = c.getContext("2d")!;
    const cell = px2 / CELLS;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, px2, px2);
    ctx.drawImage(picture.canvas, x - (CELLS >> 1), y - (CELLS >> 1), CELLS, CELLS, 0, 0, px2, px2);
    ctx.strokeStyle = "rgb(128 128 128 / 0.35)";
    ctx.lineWidth = d;
    ctx.beginPath();
    for (let i = 1; i < CELLS; i++) {
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, px2);
      ctx.moveTo(0, i * cell);
      ctx.lineTo(px2, i * cell);
    }
    ctx.stroke();
    const n = Math.min(size, CELLS);
    const at = ((CELLS - n) / 2) * cell;
    for (const [color, w] of [["#000", 5], ["#fff", 2.2]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w * d;
      ctx.strokeRect(at, at, n * cell, n * cell);
    }
    const b = box.current!.getBoundingClientRect();
    const r = art.current!.getBoundingClientRect();
    const sx = r.left + ((x + 0.5) / picture.w) * r.width - b.left;
    const sy = r.top + ((y + 0.5) / picture.h) * r.height - b.top;
    const half = LENS / 2;
    // Above the finger so the hand never hides it, beside the pointer otherwise.
    let gx = touch ? sx : sx + half + 26;
    let gy = touch ? sy - half - 46 : sy - half - 10;
    if (gx + half > b.width - 6) gx = touch ? b.width - half - 6 : sx - half - 26;
    if (gx - half < 6) gx = half + 6;
    if (gy - half < -b.top + 74) gy = touch ? sy + half + 54 : sy + half + 20;
    g.style.transform = `translate(${gx - half}px, ${gy - half}px)`;
    g.style.setProperty("--c", hex ?? "#808080");
    g.style.setProperty("--i", inkOn(hex ?? "#808080"));
    g.lastElementChild!.textContent = hex ?? "clear";
    g.setAttribute("data-on", "");
  }, [picture, size]);

  const toPixel = (e: { clientX: number; clientY: number }) => {
    const r = art.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * picture.w, ((e.clientY - r.top) / r.height) * picture.h] as const;
  };
  const over = (e: { clientX: number; clientY: number }) => {
    const [x, y] = toPixel(e);
    return x >= 0 && y >= 0 && x < picture.w && y < picture.h;
  };
  const pick = () => spot.current.hex && onPick(spot.current.hex);

  const down = (e: PointerEvent) => {
    if (e.button > 1 || (e.target as Element).closest("button")) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    box.current!.setPointerCapture(e.pointerId);
    window.clearTimeout(gesture.current?.hold);
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()];
      gesture.current = { mode: "pinch", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, moved: true, hold: 0, gap: Math.hypot(a.x - b.x, a.y - b.y), kept: true };
      hide();
      return;
    }
    const touch = e.pointerType !== "mouse";
    gesture.current = { mode: !touch && (e.button === 1 || view.current.k > 1) ? "pan" : "look", x: e.clientX, y: e.clientY, moved: false, hold: 0, gap: 0, kept: false };
    if (!over(e)) return;
    look(...toPixel(e), touch);
    if (touch && onKeep)
      gesture.current.hold = window.setTimeout(() => {
        const g = gesture.current;
        if (!g || g.moved || !spot.current.hex) return;
        g.kept = true;
        onPick(spot.current.hex);
        onKeep(spot.current.hex);
      }, 520);
  };

  const move = (e: PointerEvent) => {
    const g = gesture.current;
    const was = fingers.current.get(e.pointerId);
    if (!was) {
      if (e.pointerType === "mouse") {
        if ((e.target as Element).closest("button") || !over(e)) hide();
        else look(...toPixel(e), false);
      }
      return;
    }
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!g) return;
    if (g.mode === "pinch") {
      if (fingers.current.size < 2) return;
      const [a, b] = [...fingers.current.values()];
      const gap = Math.hypot(a.x - b.x, a.y - b.y);
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      zoomAt(view.current.k * (gap / g.gap), x, y);
      place(view.current.k, view.current.x + x - g.x, view.current.y + y - g.y);
      Object.assign(g, { x, y, gap });
      return;
    }
    if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > (e.pointerType === "mouse" ? 4 : 9)) {
      g.moved = true;
      window.clearTimeout(g.hold);
    }
    if (g.mode === "pan" && g.moved) {
      place(view.current.k, view.current.x + e.clientX - was.x, view.current.y + e.clientY - was.y);
      hide();
    } else look(...toPixel(e), e.pointerType !== "mouse");
  };

  const up = (e: PointerEvent) => {
    const had = fingers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g || !had) return;
    window.clearTimeout(g.hold);
    if (g.mode === "pinch") {
      if (!fingers.current.size) gesture.current = null;
      return;
    }
    gesture.current = null;
    const touch = e.pointerType !== "mouse";
    if (e.type === "pointerup" && !g.kept && e.button !== 1 && (g.mode === "look" || !g.moved) && (touch || over(e))) pick();
    if (touch) hide();
  };

  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const s = spot.current;
    if (by) look(s.x + by[0] * (e.shiftKey ? 10 : 1), s.y + by[1] * (e.shiftKey ? 10 : 1), false);
    else if (e.key === "Enter" || e.key === " ") pick();
    else if (e.key === "+" || e.key === "=") zoomAt(view.current.k * 1.5);
    else if (e.key === "-") zoomAt(view.current.k / 1.5);
    else if (e.key === "0") place(1, 0, 0);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    // React listens passively, and a passive listener cannot stop page zoom.
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && view.current.k === 1) return;
      e.preventDefault();
      zoomAt(view.current.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY);
      hide();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  return (
    <div className={`easel ${small ? "easel-small" : ""}`}>
      <div
        ref={box}
        className="easel-view"
        role="application"
        tabIndex={0}
        aria-label={`${picture.name}. Use the arrow keys to move the loupe and Enter to pick a color.`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={(e) => e.pointerType === "mouse" && !fingers.current.size && hide()}
        onFocus={(e) => e.target === e.currentTarget && e.currentTarget.matches(":focus-visible") && look(spot.current.x, spot.current.y, false)}
        onBlur={hide}
        onDoubleClick={(e) => !(e.target as Element).closest("button") && (view.current.k > 1 ? place(1, 0, 0) : zoomAt(6, e.clientX, e.clientY))}
        onKeyDown={keys}
      >
        <div className="easel-art" style={{ "--w": picture.w, "--h": picture.h } as CSSProperties}>
          <canvas ref={art} style={{ filter: vision === "typical" ? undefined : `url(#see-${vision})` }} />
          {marks && zoom === 1 && found.map((f, i) => <button key={f.hex + i} type="button" className="mark-dot" data-hex={f.hex} aria-label={`Found here: ${f.hex}`} style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%`, "--c": f.hex, animationDelay: `${i * 55}ms` } as CSSProperties} onClick={() => onPick(f.hex)} />)}
        </div>
        <div ref={glass} className="loupe" aria-hidden>
          <canvas ref={lens} />
          <span className="mono" />
        </div>
      </div>
      <div className="easel-tools">
        <div className="zoomer">
          <button type="button" className="ico" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomAt(view.current.k / 1.7)}>
            <Icon name="minus" />
          </button>
          <button type="button" className="mono" aria-label="Fit the picture" onClick={() => place(1, 0, 0)}>
            {zoom < 10 ? zoom.toFixed(1).replace(".0", "") : Math.round(zoom)}x
          </button>
          <button type="button" className="ico" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => zoomAt(view.current.k * 1.7)}>
            <Icon name="plus" />
          </button>
        </div>
        {tools}
      </div>
    </div>
  );
}

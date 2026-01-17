"use client";

/** The color picker itself: a field of strength and brightness, a hue ribbon
 *  around it, and sliders for people who know the number they want. */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { hexLch, hexToRgb, hsvToRgb, lchHex, rgbToHex, rgbToHsv, type HSV } from "@/lib/color";
import { feel } from "@/lib/feel";
import { useStore } from "@/lib/store";
import { Seg, Slide } from "../ui/controls";

const clamp = (n: number) => Math.min(100, Math.max(0, n));
const MODES = [{ id: "lch", label: "By eye" }, { id: "rgb", label: "By RGB" }, { id: "hsv", label: "By HSV" }] as const;

export function MixerPad() {
  const paint = useStore((s) => s.paint);
  const setPaint = useStore((s) => s.setPaint);
  const field = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("lch");
  // Grey has no hue and black has no strength, so the handle remembers both.
  const [hsv, setHsv] = useState<HSV>(() => rgbToHsv(hexToRgb(paint)));
  const mine = useRef(paint);
  useEffect(() => {
    if (paint === mine.current) return;
    mine.current = paint;
    const next = rgbToHsv(hexToRgb(paint));
    setHsv((old) => ({ h: next.s < 1 || next.v < 1 ? old.h : next.h, s: next.v < 1 ? old.s : next.s, v: next.v }));
  }, [paint]);

  const put = (next: HSV, done = false) => {
    const hex = rgbToHex(hsvToRgb(next));
    mine.current = hex;
    setHsv(next);
    setPaint(hex, done);
  };
  const settle = () => setPaint(useStore.getState().paint);
  const at = (e: PointerEvent, done = false) => {
    const r = field.current!.getBoundingClientRect();
    put({ ...hsv, s: clamp(((e.clientX - r.left) / r.width) * 100), v: clamp(100 - ((e.clientY - r.top) / r.height) * 100) }, done);
  };
  const lch = hexLch(paint);
  const rgb = hexToRgb(paint);
  const stops = (f: (t: number) => string) => `linear-gradient(90deg, ${Array.from({ length: 9 }, (_, i) => f(i / 8)).join(",")})`;

  return (
    <div className="pad" onPointerUp={settle} onKeyUp={(e) => e.key.startsWith("Arrow") && settle()}>
      <div
        ref={field}
        className="pad-field"
        role="slider"
        tabIndex={0}
        aria-label="Strength and brightness"
        aria-valuenow={Math.round(hsv.s)}
        aria-valuetext={`strength ${Math.round(hsv.s)}, brightness ${Math.round(hsv.v)}`}
        style={{ "--hue": rgbToHex(hsvToRgb({ h: hsv.h, s: 100, v: 100 })), "--c": paint } as CSSProperties}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); feel.stroke(); }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (!by) return;
          e.preventDefault();
          const k = e.shiftKey ? 10 : 1;
          put({ ...hsv, s: clamp(hsv.s + by[0] * k), v: clamp(hsv.v + by[1] * k) });
        }}
      >
        <span className="pad-tip" style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%` }} />
      </div>
      <input type="range" className="hue" aria-label="Hue" min={0} max={359} value={Math.round(hsv.h) % 360} style={{ "--track": "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)", "--thumb": rgbToHex(hsvToRgb({ h: hsv.h, s: 100, v: 100 })) } as CSSProperties} onChange={(e) => put({ ...hsv, h: e.target.valueAsNumber })} />
      <Seg label="Sliders" options={MODES} value={mode} onChange={setMode} />
      {mode === "lch" && (
        <>
          <Slide label="Lightness" value={lch.l * 100} min={0} max={100} step={0.5} thumb={paint} show={`${Math.round(lch.l * 100)}%`} track={stops((t) => lchHex({ ...lch, l: t }))} onChange={(n) => setPaint(lchHex({ ...lch, l: n / 100 }), false)} />
          <Slide label="Strength" value={lch.c * 1000} min={0} max={330} thumb={paint} show={lch.c.toFixed(3)} track={stops((t) => lchHex({ ...lch, c: t * 0.33 }))} onChange={(n) => setPaint(lchHex({ ...lch, c: n / 1000 }), false)} />
          <Slide label="Hue" value={lch.h} min={0} max={359} thumb={paint} show={`${Math.round(lch.h)}°`} track={stops((t) => lchHex({ l: Math.max(0.5, lch.l), c: Math.max(0.1, lch.c), h: t * 359 }))} onChange={(n) => setPaint(lchHex({ ...lch, c: Math.max(lch.c, 0.02), h: n }), false)} />
        </>
      )}
      {mode === "rgb" && (["r", "g", "b"] as const).map((k) => <Slide key={k} label={{ r: "Red", g: "Green", b: "Blue" }[k]} value={rgb[k]} min={0} max={255} thumb={paint} track={stops((t) => rgbToHex({ ...rgb, [k]: t * 255 }))} onChange={(n) => setPaint(rgbToHex({ ...rgb, [k]: n }), false)} />)}
      {/* eslint-disable-next-line react-hooks/refs -- put runs on input, never while drawing */}
      {mode === "hsv" && (["s", "v"] as const).map((k) => <Slide key={k} label={{ s: "Strength", v: "Brightness" }[k]} value={hsv[k]} min={0} max={100} thumb={paint} show={`${Math.round(hsv[k])}%`} track={stops((t) => rgbToHex(hsvToRgb({ ...hsv, [k]: t * 100 })))} onChange={(n) => put({ ...hsv, [k]: n })} />)}
    </div>
  );
}

"use client";

/** A sheet of paper on the developer page. The name is painted on first, and
 *  then the brush is yours. Strokes use the color in hand and pool at the edge. */

import { useCallback, useEffect, useRef } from "react";
import { calm, saveFile } from "@/lib/act";
import { feel } from "@/lib/feel";
import { useStore } from "@/lib/store";
import { SIGNATURE } from "../art/Signature";
import { Icon } from "../ui/Icon";

type P = { x: number; y: number };
export function Paper() {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<(P & { w: number; t: number }) | null>(null);

  const dab = useCallback((a: P, b: P, w: number, hex: string) => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const k = c.width / c.clientWidth;
    g.globalCompositeOperation = "multiply";
    g.lineCap = "round";
    g.strokeStyle = hex;
    for (const [alpha, scale] of [[0.34, 1], [0.28, 0.72]]) {
      g.globalAlpha = alpha;
      g.lineWidth = w * scale * k;
      g.beginPath();
      g.moveTo(a.x * k, a.y * k);
      g.lineTo(b.x * k, b.y * k);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, []);

  const sign = useCallback((slow: boolean) => {
    const c = ref.current!;
    const k = Math.min(2, devicePixelRatio || 1);
    c.width = c.clientWidth * k;
    c.height = c.clientHeight * k;
    const W = c.clientWidth;
    const hex = useStore.getState().paint;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    // "arun", in one go.
    path.setAttribute("d", SIGNATURE);
    const len = path.getTotalLength();
    const s = W / 420;
    const at = (t: number) => {
      const p = path.getPointAtLength(t * len);
      return { x: p.x * s, y: (p.y + 20) * s };
    };
    const N = 260;
    let i = 0;
    let frame = 0;
    const step = () => {
      for (let n = 0; n < (slow ? 4 : N) && i < N; n++, i++) dab(at(i / N), at((i + 1) / N), (9 + 7 * Math.sin(i / 11) ** 2) * s, hex);
      if (i < N) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [dab]);

  useEffect(() => sign(!calm()), [sign]);

  const point = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp };
  };
  return (
    <div className="paper">
      <canvas
        ref={ref}
        role="img"
        aria-label="The name Arun, painted by hand. You can paint here too."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = point(e);
          last.current = { ...p, w: 14 };
          dab(p, p, 16, useStore.getState().paint);
          feel.stroke();
        }}
        onPointerMove={(e) => {
          const a = last.current;
          if (!a) return;
          const b = point(e);
          const speed = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t);
          // A quick brush runs thin and a slow one leaves a puddle.
          const w = a.w + (Math.max(5, 24 - speed * 9) - a.w) * 0.25;
          dab(a, b, w, useStore.getState().paint);
          last.current = { ...b, w };
        }}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      />
      <p className="paper-note">There is room left. Go on.</p>
      <div className="acts">
        <button type="button" className="btn btn-s" onClick={() => { const c = ref.current!; c.width = c.width; feel.stroke(); }}>New sheet</button>
        <button type="button" className="btn btn-s" onClick={() => { const c = ref.current!; const out = document.createElement("canvas"); out.width = c.width; out.height = c.height; const g = out.getContext("2d")!; g.fillStyle = "#fbfbfb"; g.fillRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); out.toBlob((b) => b && saveFile("halfpan-painting.png", b, "image/png")); }}><Icon name="save" size={18} /> Keep it</button>
      </div>
    </div>
  );
}

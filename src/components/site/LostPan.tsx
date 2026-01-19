"use client";

import { useState } from "react";
import { load, surprise } from "@/lib/act";
import { useStore } from "@/lib/store";

/** An empty pan you can fill. */
export function LostPan({ text }: { text: string }) {
  const [full, setFull] = useState(false);
  const paint = useStore((s) => s.paint);
  return (
    <button type="button" className="pan lost-pan" data-empty={full ? undefined : ""} style={{ color: full ? "var(--paint-ink)" : "#5a5a5a" }} aria-label="Fill the empty pan with a color" onClick={() => { if (full) surprise(); else load(paint); setFull(true); }}>
      {!full && <svg className="fall-in" viewBox="0 0 20 30" width="20" aria-hidden><path d="M10 0c6 10 9 14 9 20a9 9 0 0 1-18 0c0-6 3-10 9-20z" fill="var(--paint)" /></svg>}
      <span className="display">{text}</span>
    </button>
  );
}

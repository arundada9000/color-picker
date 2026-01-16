"use client";

import { useEffect, useState } from "react";
import { calm } from "@/lib/act";

let seen = false;

/** A dry pan is wetted while the studio gets ready. Once per visit, and any
 *  press or key skips it. */
export function Splash() {
  const [on, setOn] = useState(!seen);
  useEffect(() => {
    if (!on) return;
    seen = true;
    const off = () => setOn(false);
    const t = window.setTimeout(off, calm() ? 0 : 1250);
    window.addEventListener("pointerdown", off);
    window.addEventListener("keydown", off);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointerdown", off);
      window.removeEventListener("keydown", off);
    };
  }, [on]);
  if (!on) return null;
  return (
    <div className="splash" role="status" aria-label="Opening the studio">
      <svg viewBox="0 0 120 150" width="150" aria-hidden>
        <defs><clipPath id="splash-pan"><rect x="19" y="49" width="82" height="82" rx="17" /></clipPath></defs>
        <rect x="10" y="40" width="100" height="100" rx="26" fill="var(--rim)" stroke="rgb(0 0 0 / .25)" />
        <rect x="19" y="49" width="82" height="82" rx="17" fill="#bdbdbd" />
        <g clipPath="url(#splash-pan)"><circle className="bloom" cx="60" cy="86" r="62" fill="var(--paint)" /><circle className="bloom b2" cx="60" cy="86" r="30" fill="#fff" opacity=".22" /></g>
        <path className="fall" d="M60 6c6 9 9 13 9 18a9 9 0 0 1-18 0c0-5 3-9 9-18z" fill="var(--paint)" />
      </svg>
    </div>
  );
}

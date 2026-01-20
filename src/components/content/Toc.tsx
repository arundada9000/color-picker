"use client";

/** A contents list whose dab of paint follows what you are reading. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function Toc({ label, items, children }: { label: string; items: [id: string, text: string][]; children?: ReactNode }) {
  const [at, setAt] = useState(-1);
  const [bar, setBar] = useState({ y: 0, h: 0 });
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const marks = items.map(([id]) => document.getElementById(id));
    let frame = 0;
    const look = () => {
      frame = 0;
      const n = marks.findLastIndex((m) => m && m.getBoundingClientRect().top < innerHeight * 0.34);
      setAt(n);
      const li = list.current?.children[n] as HTMLElement | undefined;
      if (li) setBar({ y: li.offsetTop, h: li.offsetHeight });
    };
    const ask = () => (frame ||= requestAnimationFrame(look));
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [items]);
  return (
    <nav className="toc" aria-label={label}>
      <div>
        <div className="toc-list" style={{ "--y": `${bar.y}px`, "--h": `${bar.h}px` } as CSSProperties} data-on={at >= 0 ? "" : undefined}>
          <ol ref={list}>{items.map(([id, text], i) => <li key={id}><a href={`#${id}`} aria-current={i === at ? "location" : undefined}>{text}</a></li>)}</ol>
        </div>
        {children}
      </div>
    </nav>
  );
}

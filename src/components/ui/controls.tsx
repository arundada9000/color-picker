"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { feel } from "@/lib/feel";

type Option<T> = { id: T; label: ReactNode; name?: string };
export function Seg<T extends string | number>({ options, value, onChange, label, tabs }: { options: readonly Option<T>[]; value: T; onChange: (v: T) => void; label: string; tabs?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const at = Math.max(0, options.findIndex((o) => o.id === value));
  const go = (i: number) => {
    const n = (i + options.length) % options.length;
    feel.tap();
    onChange(options[n].id);
    box.current?.querySelectorAll("button")[n].focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    go(at + by);
  };
  return (
    <div ref={box} className="seg" role={tabs ? "tablist" : "radiogroup"} aria-label={label} style={{ "--n": options.length, "--i": at } as CSSProperties} onKeyDown={onKey}>
      <i aria-hidden />
      {options.map((o, i) => (
        <button key={o.id} type="button" role={tabs ? "tab" : "radio"} {...(tabs ? { "aria-selected": i === at, "aria-controls": tabs, id: `${tabs}-${o.id}` } : { "aria-checked": i === at })} aria-label={o.name} tabIndex={i === at ? 0 : -1} onClick={() => i !== at && go(i)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" onClick={() => { onChange(!on); feel.tap(); }} />;
}

export function Slide({ label, value, min, max, step = 1, onChange, track, thumb, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; track?: string; thumb?: string; show?: string }) {
  return (
    <label className="slide">
      <span>
        {label}
        <output className="mono">{show ?? Math.round(value)}</output>
      </span>
      <input type="range" aria-label={label} aria-valuetext={show} min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.valueAsNumber)} style={{ "--v": ((value - min) / (max - min)) * 100, "--track": track, "--thumb": thumb } as CSSProperties} />
    </label>
  );
}

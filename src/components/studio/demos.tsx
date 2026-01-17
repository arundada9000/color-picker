"use client";

/** Working pieces used in the studio, on the front page and inside guides. */

import { useId, useMemo, useState, type CSSProperties } from "react";
import { contrast, CVD, fixContrast, harmony, HARMONIES, hexLch, inkOn, mixLight, mixPaint, ramp, seenAs, VISIONS, write, type Vision } from "@/lib/color";
import { copy, copyColor, keep, load } from "@/lib/act";
import { feel } from "@/lib/feel";
import { describe, title } from "@/lib/names";
import { useStore } from "@/lib/store";
import { Icon } from "../ui/Icon";
import { Blob, Pan } from "../ui/Pan";
import { Seg, Slide } from "../ui/controls";

const v = (o: Record<string, string | number>) => o as CSSProperties;

/* ---------------------------------- mixing -------------------------------- */

export function MixDemo({ a: a0, b: b0, live }: { a?: string; b?: string; live?: boolean }) {
  const paint = useStore((s) => s.paint);
  const [mine, setA] = useState(a0 ?? "#f8dc1a");
  const [b, setB] = useState(b0 ?? "#3c64cc");
  const [t, setT] = useState(50);
  const a = live ? paint : mine;
  const wet = mixPaint([{ hex: a, amount: 100 - t }, { hex: b, amount: t }]);
  const light = mixLight(a, b, t / 100);
  const flip = () => {
    if (live) load(b);
    else setA(b);
    setB(a);
    setT(100 - t);
  };
  return (
    <div className="mix">
      <div className="mix-wells">
        <div className="mix-end">
          <Pan hex={a} size="100%" />
          <button type="button" className="btn btn-s" onClick={() => !live && setA(paint)} hidden={live}>Use mine</button>
          {live && <span className="hint">In hand</span>}
        </div>
        {[{ id: "paint", hex: wet, name: "As paint" }, { id: "light", hex: light, name: "As light" }].map((m) => (
          <button key={m.id} type="button" className="puddle" data-hex={m.hex} style={v({ "--c": m.hex, color: inkOn(m.hex) })} onClick={() => load(m.hex)} onDoubleClick={() => void copyColor(m.hex)} aria-label={`${m.name}: ${m.hex}, ${describe(m.hex)}`}>
            <b>{m.name}</b>
            <span className="mono">{m.hex}</span>
          </button>
        ))}
        <div className="mix-end">
          <Pan hex={b} size="100%" />
          <button type="button" className="btn btn-s" onClick={() => setB(paint)}>Use mine</button>
        </div>
      </div>
      <Slide label="How much of each" value={t} min={0} max={100} show={`${100 - t} to ${t}`} thumb={wet} onChange={(n) => { setT(n); if (n % 10 === 0) feel.tick(); }} track={`linear-gradient(90deg, ${[0, 20, 40, 60, 80, 100].map((p) => mixPaint([{ hex: a, amount: 100 - p }, { hex: b, amount: p }])).join(",")})`} />
      <div className="acts">
        <button type="button" className="btn btn-s" onClick={flip}><Icon name="swap" size={18} /> Swap ends</button>
        <button type="button" className="btn btn-s" onClick={() => keep([wet])}><Icon name="tin" size={18} /> Keep the paint</button>
        <button type="button" className="btn btn-s" onClick={() => keep([light])}>Keep the light</button>
      </div>
    </div>
  );
}

/* ---------------------------------- shades -------------------------------- */

export function RampDemo({ hex: fixed }: { hex?: string }) {
  const paint = useStore((s) => s.paint);
  const hex = fixed ?? paint;
  const steps = useMemo(() => ramp(hex), [hex]);
  return (
    <div>
      <div className="ramp" role="group" aria-label={`Shades of ${hex}`}>
        {steps.map((s, i) => (
          <button key={s.step} type="button" data-hex={s.hex} style={v({ "--c": s.hex, color: inkOn(s.hex), "--i": i })} onClick={() => void copyColor(s.hex)} aria-label={`Copy shade ${s.step}, ${s.hex}`}>
            <b>{s.step}</b>
            <span className="mono">{s.hex.slice(1)}</span>
            {s.base && <i aria-hidden />}
          </button>
        ))}
      </div>
      <div className="acts">
        <button type="button" className="btn btn-s" onClick={() => keep(steps.map((s) => s.hex))}><Icon name="tin" size={18} /> Keep all eleven</button>
        <button type="button" className="btn btn-s" onClick={() => void copy(steps.map((s) => `--color-${s.step}: ${write(s.hex, useStore.getState().settings.format)};`).join("\n"), "Copied eleven shades", hex)}><Icon name="copy" size={18} /> Copy as CSS</button>
      </div>
    </div>
  );
}

export function PairsDemo({ hex: fixed }: { hex?: string }) {
  const paint = useStore((s) => s.paint);
  const hex = fixed ?? paint;
  return (
    <ul className="pairs">
      {HARMONIES.map((h) => {
        const set = harmony(hex, h.turns);
        return (
          <li key={h.id}>
            <div className="pairs-pans">{set.map((c, i) => <Pan key={i} hex={c} size="3.4rem" />)}</div>
            <div className="grow">
              <h3>{h.label}</h3>
              <p>{h.note}</p>
            </div>
            <button type="button" className="ico" aria-label={`Keep the ${h.label.toLowerCase()} set`} onClick={() => keep(set)}><Icon name="tin" /></button>
          </li>
        );
      })}
    </ul>
  );
}

/* --------------------------------- contrast ------------------------------- */

const LEVELS = [
  { need: 4.5, name: "AA", for: "Body text" },
  { need: 3, name: "AA", for: "Large text, icons" },
  { need: 7, name: "AAA", for: "Body text, strict" },
  { need: 4.5, name: "AAA", for: "Large text, strict" },
];

export function ContrastDemo({ ground: g0, live }: { ground?: string; live?: boolean }) {
  const paint = useStore((s) => s.paint);
  const [own, setOwn] = useState("#e08aa9");
  const [ground, setGround] = useState(g0 ?? "#ffffff");
  const text = live ? paint : own;
  const setText = (hex: string) => (live ? load(hex) : setOwn(hex));
  const ratio = contrast(text, ground);
  const fixes = ([4.5, 7] as const).map((need) => ({ need, hex: ratio >= need ? null : fixContrast(text, ground, need) })).filter((f) => f.hex);
  return (
    <div className="contrast">
      <div key={ratio >= 4.5 ? "ok" : "no"} className="sheet-paper" data-swing style={v({ background: ground, color: text })}>
        <p className="display">Wet paint</p>
        <p>Please do not lean on the door until tomorrow. The blue one around the corner is dry.</p>
        <output className="mono">{(Math.floor(ratio * 100) / 100).toFixed(2)}</output>
      </div>
      <div className="contrast-set">
        <div className="two">
          <div><Pan hex={text} size="3.4rem" label="Text color" onClick={() => void copyColor(text)} /><span><b>Text</b><span className="mono">{text}</span></span>{!live && <button type="button" className="btn btn-s" onClick={() => setOwn(paint)}>Use mine</button>}</div>
          <div><Pan hex={ground} size="3.4rem" label="Background color" onClick={() => void copyColor(ground)} /><span><b>Background</b><span className="mono">{ground}</span></span><button type="button" className="btn btn-s" onClick={() => setGround(paint)}>Use mine</button></div>
        </div>
        <div className="acts">
          <button type="button" className="btn btn-s" onClick={() => { setText(ground); setGround(text); feel.stroke(); }}><Icon name="swap" size={18} /> Swap</button>
          {["#ffffff", "#161616"].map((h) => <button key={h} type="button" className="btn btn-s" onClick={() => setGround(h)}>On {h === "#ffffff" ? "white" : "black"}</button>)}
        </div>
        <ul className="levels">
          {LEVELS.map((l) => {
            const ok = ratio >= l.need;
            return (
              <li key={l.name + l.for} data-ok={ok}>
                <Icon name={ok ? "tick" : "close"} size={20} />
                <span>{l.for}</span>
                <b>{l.name}</b>
                <span className="mono">{l.need}</span>
                <span className="sr">{ok ? "passes" : "fails"}</span>
              </li>
            );
          })}
        </ul>
        {fixes.length > 0 && (
          <div className="fixes">
            <p>Nearest shade of the text that passes:</p>
            {fixes.map((f) => <button key={f.need} type="button" className="btn btn-s" onClick={() => setText(f.hex!)}><Blob hex={f.hex!} size="1.5rem" /> <span className="mono">{f.hex}</span> for {f.need}</button>)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- color vision ------------------------------ */

/** Lets any picture be drawn the way another eye would see it. */
export function VisionFilters() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
      {Object.entries(CVD).map(([id, m]) => (
        <filter key={id} id={`see-${id}`} colorInterpolationFilters="linearRGB">
          <feColorMatrix values={`${m.slice(0, 3).join(" ")} 0 0 ${m.slice(3, 6).join(" ")} 0 0 ${m.slice(6).join(" ")} 0 0 0 0 0 1 0`} />
        </filter>
      ))}
    </svg>
  );
}

const DEFAULT_SET = ["#c8452f", "#5f8f2f", "#2a6fc0", "#e3a61b", "#8a4fa8", "#1f9a8a"];

export function VisionDemo({ hexes }: { hexes?: string[] }) {
  const set = hexes?.length ? hexes : DEFAULT_SET;
  const [who, setWho] = useState<Vision>("deutan");
  const id = useId();
  const clashes = useMemo(() => {
    const out: [string, string][] = [];
    for (let i = 0; i < set.length; i++)
      for (let j = i + 1; j < set.length; j++) {
        const d = (x: string, y: string) => { const p = hexLch(x); const q = hexLch(y); return Math.hypot(p.l - q.l, p.c * Math.cos((p.h * Math.PI) / 180) - q.c * Math.cos((q.h * Math.PI) / 180), p.c * Math.sin((p.h * Math.PI) / 180) - q.c * Math.sin((q.h * Math.PI) / 180)); };
        if (d(set[i], set[j]) > 0.1 && d(seenAs(set[i], who), seenAs(set[j], who)) < 0.055) out.push([set[i], set[j]]);
      }
    return out;
  }, [set, who]);
  return (
    <div className="vision">
      <Seg label="Kind of color vision" value={who} onChange={setWho} options={VISIONS.slice(1).map((x) => ({ id: x.id, label: x.label.replace("No ", "").replace(" cones", ""), name: x.label }))} />
      <p className="hint" id={id}>{VISIONS.find((x) => x.id === who)!.label}. {VISIONS.find((x) => x.id === who)!.note}.</p>
      <div className="vision-strips" aria-describedby={id}>
        {[["typical", "Most people"], [who, "These eyes"]].map(([w, label]) => (
          <div key={label}>
            <span>{label}</span>
            <div>{set.map((h, i) => <i key={i} style={{ background: seenAs(h, w as Vision) }} />)}</div>
          </div>
        ))}
      </div>
      {clashes.length ? (
        <div className="clash">
          <p><b>{clashes.length === 1 ? "One pair gets" : `${clashes.length} pairs get`} hard to tell apart.</b> Change how light one of them is, or add a label.</p>
          <ul>{clashes.slice(0, 4).map(([a, b]) => <li key={a + b}><Blob hex={a} size="2rem" /><Blob hex={b} size="2rem" /><Icon name="next" size={16} /><Blob hex={seenAs(a, who)} size="2rem" /><Blob hex={seenAs(b, who)} size="2rem" /></li>)}</ul>
        </div>
      ) : (
        <p className="clash ok"><Icon name="tick" /> Every color here stays apart from the others.</p>
      )}
    </div>
  );
}

/* ---------------------------------- codes --------------------------------- */

export function CodesDemo({ hex: fixed }: { hex?: string }) {
  const paint = useStore((s) => s.paint);
  const hex = fixed ?? paint;
  return <CodeRows hex={hex} />;
}

const LABELS = { hex: "HEX", rgb: "RGB", hsl: "HSL", oklch: "OKLCH", hsv: "HSV", cmyk: "CMYK" } as const;
export function CodeRows({ hex }: { hex: string }) {
  return (
    <div className="group codes">
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((f, i) => (
        <button key={f} type="button" className="row" onClick={() => void copyColor(hex, f)}>
          <b>{LABELS[f]}</b>
          <span className="grow mono">{write(hex, f)}</span>
          <kbd aria-hidden>{i + 1}</kbd>
          <Icon name="copy" size={18} className="end" />
          <span className="sr">Copy</span>
        </button>
      ))}
    </div>
  );
}

export const nameOf = (hex: string) => title(describe(hex));

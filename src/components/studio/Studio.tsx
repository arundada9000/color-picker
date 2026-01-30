"use client";

import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import { canDrop, copyColor, keep, load, nudge, pickScreen, surprise } from "@/lib/act";
import { FORMATS, inkOn, read, VISIONS, type Vision } from "@/lib/color";
import { feel } from "@/lib/feel";
import { CSS_NAMES, nearestCss } from "@/lib/names";
import { lastPicture, SAMPLES, usePicture } from "@/lib/picture";
import { useStore, useTin, useUi } from "@/lib/store";
import { decodeTin, readColors } from "@/lib/tins";
import { Icon, type IconName } from "../ui/Icon";
import { Pan } from "../ui/Pan";
import { Seg } from "../ui/controls";
import { CodeRows, ContrastDemo, MixDemo, nameOf, PairsDemo, RampDemo, VisionDemo } from "./demos";
import { Easel } from "./Easel";
import { MixerPad } from "./MixerPad";
import { Splash } from "./Splash";
import { Tray } from "./Tray";

const VIEWS = [
  { id: "picture", label: "Picture", icon: "picture" },
  { id: "mixer", label: "Mix", icon: "mixer" },
  { id: "shades", label: "Shades", icon: "shades" },
  { id: "check", label: "Check", icon: "check" },
] as const satisfies readonly { id: string; label: string; icon: IconName }[];
type View = (typeof VIEWS)[number]["id"];

export function Studio() {
  const ready = useStore((s) => s.ready);
  const [view, setView] = useState<View>("picture");
  const [dir, setDir] = useState(0);
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const { toast, open: openSheet, ask } = useUi.getState();

  const go = (v: View) => {
    setDir(Math.sign(VIEWS.findIndex((x) => x.id === v) - VIEWS.findIndex((x) => x.id === view)));
    setView(v);
    const q = new URLSearchParams(location.search);
    if (v === "picture") q.delete("view");
    else q.set("view", v);
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}`);
  };
  const take = (f: Blob | null | undefined, name?: string) => {
    if (!f) return;
    go("picture");
    void usePicture.getState().open(f, name ?? (f as File).name);
  };

  /* What the address asked for, then whatever was on the easel last time. */
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams(location.search);
    const v = VIEWS.find((x) => x.id === q.get("view"))?.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is unknown while building
    if (v) setView(v);
    const color = read(q.get("color") ?? "", CSS_NAMES);
    if (color) useStore.getState().setPaint(color);
    const shared = q.get("tin") && decodeTin(location.search.match(/[?&]tin=([^&]+)/)![1]);
    if (shared)
      ask({
        title: `Someone sent you “${shared.name}”`,
        body: `It holds ${shared.pans.length === 1 ? "one color" : `${shared.pans.length} colors`}. It becomes a new tin. Yours stay as they are.`,
        actions: [{ label: "No, thanks" }, { label: "Take it", kind: "go", run: () => { useStore.getState().addTin(shared.name, shared.pans); load(shared.pans[0].hex); } }],
      });
    const wants = q.get("do");
    for (const k of ["color", "tin", "do", "shared"]) q.delete(k);
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}`);
    if (!usePicture.getState().picture && !usePicture.getState().busy) void lastPicture();
    if (wants === "screen") toast(canDrop() ? "Press D to pick from anywhere on the screen" : "Open a picture or paste a screenshot to begin", "info");
    else if (!useStore.getState().toured && !shared && !v) window.setTimeout(() => !useUi.getState().alert && !useUi.getState().sheet && !usePicture.getState().picture && openSheet("tour"), 1500);
    // Pictures opened from the desktop with the installed app.
    (window as unknown as { launchQueue?: { setConsumer: (f: (p: { files?: { getFile: () => Promise<File> }[] }) => void) => void } }).launchQueue?.setConsumer((p) => void p.files?.[0]?.getFile().then((f) => take(f)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  /* The search box can switch tools while the studio is open. */
  useEffect(() => {
    const on = (e: Event) => go((e as CustomEvent<View>).detail);
    window.addEventListener("halfpan-view", on);
    return () => window.removeEventListener("halfpan-view", on);
  });

  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      if ((e.target as Element).closest?.("input, textarea") || document.querySelector("dialog[open]")) return;
      const pic = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"))?.getAsFile();
      if (pic) return take(pic, "Pasted picture");
      const list = readColors(e.clipboardData?.getData("text") ?? "");
      if (list.length === 1) load(list[0]);
      else if (list.length) keep(list);
      else toast("No picture or color on the clipboard", "info");
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || document.querySelector("dialog[open]") || (e.target as Element).closest?.("input:not([type=range]), textarea")) return;
      const s = useStore.getState();
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k === "z") {
          e.preventDefault();
          if (!(e.shiftKey ? s.redo() : s.undo())) toast(e.shiftKey ? "Nothing to redo" : "Nothing to undo", "info");
        } else if (k === "c" && !getSelection()?.toString()) void copyColor(s.paint);
        else if (k === "o") {
          e.preventDefault();
          file.current?.click();
        }
        return;
      }
      const n = Number(e.key);
      const slow = e.shiftKey ? 4 : 1;
      if (n >= 1 && n <= 6) void copyColor(s.paint, FORMATS.find((f) => f === (["hex", "rgb", "hsl", "oklch", "hsv", "cmyk"] as const)[n - 1]));
      else if (k === "k") keep([s.paint]);
      else if (k === "o") file.current?.click();
      else if (k === "d") void pickScreen();
      else if (k === "r") surprise();
      else if (k === "e") openSheet("export");
      else if (k === "s") openSheet("share");
      else if (k === "q") go("picture");
      else if (k === "w") go("mixer");
      else if (k === "a") go("shades");
      else if (k === "x") go("check");
      else if (e.key === "[" || e.key === "{") nudge("l", -0.02 * slow);
      else if (e.key === "]" || e.key === "}") nudge("l", 0.02 * slow);
      else if (e.key === "," || e.key === "<") nudge("h", -4 * slow);
      else if (e.key === "." || e.key === ">") nudge("h", 4 * slow);
      else return;
      e.preventDefault();
    };
    window.addEventListener("paste", paste);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("paste", paste);
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (f) return take(f);
    const list = readColors(e.dataTransfer.getData("text"));
    if (list.length) load(list[0]);
    else toast("Drop a picture file here", "info");
  };

  return (
    <div
      className="studio" data-over={over ? "" : undefined}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => e.currentTarget.contains(e.relatedTarget as Node) || setOver(false)}
      onDrop={drop}
    >
      <Splash />
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="wrap studio-grid">
        <div className="studio-bar">
          <h1 className="sr">Halfpan studio: color picker, mixer, shades and contrast</h1>
          <Seg label="Tools" tabs="bench" value={view} onChange={go} options={VIEWS.map((v) => ({ id: v.id, label: <span className="tool"><Icon name={v.icon} size={20} />{v.label}</span>, name: v.label }))} />
        </div>
        <section
          className="bench"
          id="bench"
          role="tabpanel"
          aria-labelledby={`bench-${view}`}
          onTouchStart={(e) => (swipe.current = e.touches.length === 1 && !(e.target as Element).closest(".easel-view, input, .pad-field, .ramp, .seg") ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null)}
          onTouchEnd={(e) => {
            const from = swipe.current;
            if (!from) return;
            const dx = e.changedTouches[0].clientX - from.x;
            if (Math.abs(dx) < 70 || Math.abs(e.changedTouches[0].clientY - from.y) > 50) return;
            const i = VIEWS.findIndex((v) => v.id === view) + (dx < 0 ? 1 : -1);
            if (!VIEWS[i]) return;
            go(VIEWS[i].id);
            feel.stroke();
          }}
        >
          <div key={view} className="wash" data-dir={dir || undefined}>
            {view === "picture" && <PictureView onFile={() => file.current?.click()} />}
            {view === "mixer" && (
              <div className="bench-two">
                <MixerPad />
                <div>
                  <h2>Mix two colors</h2>
                  <p className="lead">The same pair blended twice: once like paint, once like light on a screen.</p>
                  <MixDemo live />
                </div>
              </div>
            )}
            {view === "shades" && (
              <div className="stack">
                <div>
                  <h2>Shades</h2>
                  <p className="lead">Eleven even steps. Yours is the one with the dot.</p>
                  <RampDemo />
                </div>
                <div>
                  <h2>Goes well with</h2>
                  <PairsDemo />
                </div>
              </div>
            )}
            {view === "check" && <CheckView />}
          </div>
        </section>
        <aside className="side">
          <InHand />
          <Tray />
          <Recent />
        </aside>
      </div>
      {over && (
        <div className="dropzone" aria-hidden>
          <span className="display">Let go, I have it</span>
        </div>
      )}
    </div>
  );
}

/* --------------------------------- picture -------------------------------- */

function PictureView({ onFile }: { onFile: () => void }) {
  const { picture, busy, found, marks, setMarks, find, sample, clear } = usePicture();
  const count = useStore((s) => s.settings.count);
  const size = useStore((s) => s.settings.size);
  const set = useStore((s) => s.set);
  const paint = useStore((s) => s.paint);
  const ready = useStore((s) => s.ready);
  const [vision, setVision] = useState<Vision>("typical");
  const { show } = useUi.getState();

  /* The samples sit lower than the easel, so a picture opened from there would
     start half under the header. */
  useEffect(() => {
    const at = picture && document.querySelector(".studio .easel-view")?.getBoundingClientRect().top;
    if (typeof at === "number" && at < 80) window.scrollBy({ top: at - 130, behavior: "instant" });
  }, [picture]);

  if (!picture)
    return (
      <div className="empty" data-busy={busy || undefined}>
        <div className="empty-art" aria-hidden>
          <svg viewBox="0 0 320 200">
            <path d="M52 190 84 40M268 190 236 40M160 30v-22" stroke="var(--soft)" strokeWidth="9" strokeLinecap="round" />
            <rect x="62" y="26" width="196" height="132" rx="10" fill="var(--well)" stroke="var(--line)" strokeWidth="2" />
            <path d="M44 162h232" stroke="var(--soft)" strokeWidth="10" strokeLinecap="round" />
            <path className="empty-stroke" d="M88 120c26-52 42-58 54-34s20 30 38-4 34-22 50 6" fill="none" stroke="var(--paint)" strokeWidth="17" strokeLinecap="round" pathLength="1" />
            <g className="empty-brush" style={{ offsetPath: 'path("M88 120c26-52 42-58 54-34s20 30 38-4 34-22 50 6")', offsetRotate: "0deg" }}><path d="M7-15 33-58l7 4L16-11z" fill="var(--ink)" /><path d="M-8 9C-7-6-3-12 4-16l12 7C14 1 6 8-8 9z" fill="var(--paint)" stroke="rgb(0 0 0 / .35)" /></g>
          </svg>
        </div>
        <h2>{busy ? "Opening it" : "Put a picture on the easel"}</h2>
        <p className="lead">{busy ? "One moment. Big photos take a second or two." : "Drop one anywhere, paste a screenshot, or choose a file. It never leaves this device."}</p>
        <div className="acts center">
          <button type="button" className="btn btn-paint" onClick={onFile} disabled={busy}><Icon name="open" /> Open a picture</button>
          {ready && canDrop() && <button type="button" className="btn" onClick={() => void pickScreen()}><Icon name="dropper" /> Pick from the screen</button>}
        </div>
        <ul className="samples" aria-label="Or try one of these">
          {SAMPLES.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => void sample(s)} disabled={busy}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/samples/${s.id}-s.webp`} alt="" width={240} height={160} loading="lazy" />
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className="stack tight" data-busy={busy || undefined}>
      <Easel
        picture={picture}
        found={found}
        marks={marks}
        vision={vision}
        onPick={(h) => load(h)}
        onKeep={(h) => keep([h])}
        tools={
          <>
            <button type="button" className="ico" aria-label="Show where the colors were found" aria-pressed={marks} onClick={() => setMarks(!marks)}><Icon name="target" /></button>
            <button
              type="button"
              className="ico"
              aria-label="See it with other eyes"
              aria-pressed={vision !== "typical"}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                show({ x: r.left, y: r.top, title: "See it with other eyes", items: VISIONS.map((v) => ({ label: v.label, hint: v.id === vision ? "now" : undefined, run: () => setVision(v.id) })) });
              }}
            >
              <Icon name="eye" />
            </button>
            <button type="button" className="btn btn-s" aria-label="Open another picture" onClick={onFile}><Icon name="open" size={18} /> <span>Another</span></button>
            <button type="button" className="ico" aria-label="Take the picture down" onClick={clear}><Icon name="close" /></button>
          </>
        }
      />
      <div className="found">
        <div className="found-pans">
          {found.map((f) => (
            <div key={f.hex} style={{ "--share": Math.max(f.share, 0.05) } as CSSProperties}>
              <Pan hex={f.hex} on={f.hex === paint} size="100%" />
              <small className="mono">{f.share < 0.01 ? "<1" : Math.round(f.share * 100)}%</small>
            </div>
          ))}
        </div>
        <div className="acts">
          <button type="button" className="btn btn-paint btn-s" onClick={() => keep(found.map((f) => f.hex))}><Icon name="tin" size={18} /> Keep all {found.length}</button>
          <div className="stepper" role="group" aria-label="How many colors to find">
            <button type="button" aria-label="Fewer colors" disabled={count <= 3} onClick={() => { find([...[3, 4, 5, 6, 8, 10, 12]].reverse().find((n) => n < count)!); feel.tap(); }}><Icon name="minus" size={18} /></button>
            <span>{count} colors</span>
            <button type="button" aria-label="More colors" disabled={count >= 12} onClick={() => { find([3, 4, 5, 6, 8, 10, 12].find((n) => n > count)!); feel.tap(); }}><Icon name="plus" size={18} /></button>
          </div>
          <div className="tip-size">
            <span id="tip-l">Brush tip</span>
            <Seg label="Brush tip size in pixels" value={size} onChange={(n) => set({ size: n })} options={[1, 3, 5, 11].map((n) => ({ id: n, label: String(n), name: n === 1 ? "One pixel" : `Average of ${n} by ${n} pixels` }))} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckView() {
  const tin = useTin();
  return (
    <div className="stack">
      <div>
        <h2>Can people read it?</h2>
        <p className="lead">Your color as text. The number is the contrast ratio, from 1 to 21.</p>
        <ContrastDemo live />
      </div>
      <div>
        <h2>Can people tell them apart?</h2>
        <p className="lead">{tin.pans.length ? `The ${tin.pans.length} in “${tin.name}”` : "A sample set, until your tin has colors"}, seen with other eyes.</p>
        <VisionDemo hexes={tin.pans.map((p) => p.hex)} />
      </div>
    </div>
  );
}

/* ----------------------------------- side --------------------------------- */

function InHand() {
  const ready = useStore((s) => s.ready);
  const paint = useStore((s) => s.paint);
  const format = useStore((s) => s.settings.format);
  const [text, setText] = useState<string | null>(null);
  const bad = text !== null && text.trim() !== "" && !read(text, CSS_NAMES);
  const near = nearestCss(paint);
  const commit = () => {
    const hex = text && read(text, CSS_NAMES);
    if (hex) load(hex);
    else if (text?.trim()) {
      feel.no();
      useUi.getState().toast("I could not read that as a color", "warn");
    }
    setText(null);
  };
  return (
    <section className="hand" aria-label="The color in hand">
      <button type="button" className="hand-well" data-hex={paint} style={{ "--c": paint, color: inkOn(paint) } as CSSProperties} onClick={() => void copyColor(paint)} aria-label={`Copy ${paint} as ${format}`}>
        <span key={paint} className="ripple" aria-hidden />
        <b className="display">{nameOf(paint)}</b>
        <span>{near.distance < 1 ? "Exactly" : "Near"} CSS “{near.name}”</span>
      </button>
      <div className="hand-row">
        <input
          className="field mono"
          aria-label="Color code. Type any format."
          aria-invalid={bad}
          value={text ?? paint}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onFocus={(e) => { setText(paint); requestAnimationFrame(() => e.target.select()); }}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") { setText(null); requestAnimationFrame(() => (document.activeElement as HTMLElement)?.blur()); }
          }}
        />
        <button type="button" className="btn btn-paint" onClick={() => keep([paint])}><Icon name="tin" /> Keep</button>
      </div>
      <div className="hand-codes"><CodeRows hex={paint} /></div>
      <div className="acts">
        <button type="button" className="btn btn-s only-small" onClick={() => useUi.getState().open("values")}><Icon name="copy" size={18} /> All codes</button>
        {ready && canDrop() && <button type="button" className="btn btn-s" onClick={() => void pickScreen()}><Icon name="dropper" size={18} /> Screen</button>}
        <button type="button" className="btn btn-s" onClick={surprise}><Icon name="dice" size={18} /> Surprise me</button>
      </div>
    </section>
  );
}

function Recent() {
  const recent = useStore((s) => s.recent);
  const paint = useStore((s) => s.paint);
  if (recent.length < 2) return null;
  return (
    <section className="recent" aria-label="Recent colors">
      <div><h3>Lately</h3><button type="button" className="link" onClick={() => { const old = recent; useStore.getState().patch({ recent: [] }); useUi.getState().toast("Forgotten", "info", { action: { label: "Undo", run: () => useStore.getState().patch({ recent: old }) } }); }}>Forget these</button></div>
      <div className="recent-row">{recent.map((h) => <Pan key={h} hex={h} on={h === paint} size="2.35rem" />)}</div>
    </section>
  );
}

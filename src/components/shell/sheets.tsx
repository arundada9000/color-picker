"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { copy, keep, load, saveFile } from "@/lib/act";
import { FORMATS, HARMONIES, harmony } from "@/lib/color";
import { feel } from "@/lib/feel";
import { dayKey, LOOKS, MAX_DROPS, WIN } from "@/lib/match";
import { SIGNATURE } from "../art/Signature";
import { AUTHOR_NAME, PAGES, SITE_NAME, SITE_URL, SITE_VERSION } from "@/lib/site";
import { keptOf, useStore, useTin, useUi, type SheetId } from "@/lib/store";
import { encodeTin, EXPORTS, exportAse, exportText, readColors, toPans, type ExportId, type Tin } from "@/lib/tins";
import { GESTURES, KEYS } from "@/content/controls";
import { CodeRows, MixDemo, nameOf } from "../studio/demos";
import { MiniEasel } from "../studio/MiniEasel";
import { KeyList } from "../site/KeyList";
import { askTinName } from "../studio/Tray";
import { Sheet } from "../ui/layers";
import { Icon, type IconName } from "../ui/Icon";
import { Blob, Pan } from "../ui/Pan";
import { Seg, Slide, Switch } from "../ui/controls";

const PAGE_ICONS: Record<string, IconName> = { "/studio/": "dropper", "/match/": "target", "/blog/": "book", "/help/": "help", "/faq/": "search", "/about/": "tin", "/developer/": "user", "/changelog/": "redo", "/contact/": "mail", "/privacy/": "lock", "/terms/": "edit" };

function More({ onClose }: { onClose: () => void }) {
  const { open } = useUi.getState();
  const dark = useStore((s) => s.settings.theme);
  const set = useStore((s) => s.set);
  return (
    <Sheet title="More" onClose={onClose}>
      {(close) => (
        <>
          <div className="group">
            <div className="row"><Icon name={dark === "dark" ? "moon" : "sun"} /><span className="grow">Look</span><div style={{ width: "13rem" }}><Seg label="Look" value={dark} onChange={(theme) => set({ theme })} options={[{ id: "auto", label: "Auto" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }]} /></div></div>
            <button type="button" className="row" onClick={() => close(() => open("settings"))}><Icon name="gear" /><span className="grow">Settings</span><Icon name="next" size={18} className="end" /></button>
            <button type="button" className="row" onClick={() => close(() => open("tins"))}><Icon name="tin" /><span className="grow">Your tins</span><Icon name="next" size={18} className="end" /></button>
            <button type="button" className="row" onClick={() => close(() => open("install"))}><Icon name="phone" /><span className="grow">Put it on your home screen</span><Icon name="next" size={18} className="end" /></button>
            <button type="button" className="row" onClick={() => close(() => useUi.getState().find(true))}><Icon name="search" /><span className="grow">Search</span><Icon name="next" size={18} className="end" /></button>
          </div>
          <div className="group">
            {PAGES.slice(3).map((p) => <Link key={p.href} href={p.href} className="row" onClick={() => close()}><Icon name={PAGE_ICONS[p.href]} /><span className="grow">{p.label}<small>{p.hint}</small></span><Icon name="next" size={18} className="end" /></Link>)}
          </div>
        </>
      )}
    </Sheet>
  );
}

function SettingsSheet({ onClose }: { onClose: () => void }) {
  const s = useStore((x) => x.settings);
  const set = useStore((x) => x.set);
  const file = useRef<HTMLInputElement>(null);
  const { toast, ask, open } = useUi.getState();
  const backup = () => saveFile(`halfpan-backup-${dayKey()}.json`, JSON.stringify({ app: SITE_NAME, version: SITE_VERSION, ...keptOf(useStore.getState()) }, null, 2), "application/json");
  const restore = async (f?: File) => {
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text()) as { app?: string; tins?: unknown[] };
      if (raw.app !== SITE_NAME || !Array.isArray(raw.tins)) throw new Error("not ours");
      ask({ title: "Replace everything here?", body: `The backup holds ${raw.tins.length} ${raw.tins.length === 1 ? "tin" : "tins"}. What is on this device now will be gone.`, actions: [{ label: "Cancel" }, { label: "Replace", kind: "danger", run: () => { useStore.getState().restore(raw); toast("Backup restored"); } }] });
    } catch {
      feel.no();
      toast("That is not a Halfpan backup", "warn");
    }
  };
  return (
    <Sheet title="Settings" onClose={onClose}>
      <div className="group">
        <div className="row"><span className="grow">Look</span><div style={{ width: "13rem" }}><Seg label="Look" value={s.theme} onChange={(theme) => set({ theme })} options={[{ id: "auto", label: "Auto" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }]} /></div></div>
        <div className="row"><span className="grow">Less movement<small>Your device setting is always respected</small></span><Switch label="Less movement" on={s.calm} onChange={(calm) => set({ calm })} /></div>
        <div className="row"><span className="grow">Brush pointer<small>The tip carries the color in hand</small></span><Switch label="Brush pointer" on={s.brush} onChange={(brush) => set({ brush })} /></div>
      </div>
      <div className="group">
        <div className="row"><span className="grow">Sound<small>Every color drips its own note</small></span><Switch label="Sound" on={s.sound} onChange={(sound) => set({ sound })} /></div>
        {s.sound && <div className="row"><Slide label="Volume" value={Math.round(s.volume * 100)} min={0} max={100} show={`${Math.round(s.volume * 100)}%`} onChange={(v) => { set({ volume: v / 100 }); feel.tick(); }} /></div>}
        <div className="row"><span className="grow">Vibration<small>On phones that allow it</small></span><Switch label="Vibration" on={s.haptics} onChange={(haptics) => set({ haptics })} /></div>
      </div>
      <p className="group-title">Copy colors as</p>
      <div className="group pad-in"><Seg label="Copy colors as" value={s.format} onChange={(format) => set({ format })} options={FORMATS.filter((f) => f !== "hsv").map((f) => ({ id: f, label: f.toUpperCase() }))} /></div>
      <p className="group-title">Your things</p>
      <div className="group">
        <button type="button" className="row" onClick={backup}><Icon name="save" /><span className="grow">Save a backup<small>Tins, settings and game results in one file</small></span></button>
        <button type="button" className="row" onClick={() => file.current?.click()}><Icon name="open" /><span className="grow">Bring back a backup</span></button>
        <button type="button" className="row" onClick={() => open("tour")}><Icon name="help" /><span className="grow">See the welcome again</span></button>
        <button type="button" className="row" style={{ color: "var(--bad)" }} onClick={() => ask({ title: "Erase everything?", body: "All tins, recent colors, results and settings on this device. This cannot be undone, so save a backup first if you are unsure.", actions: [{ label: "Keep it" }, { label: "Erase", kind: "danger", run: () => { useStore.getState().wipe(); void caches?.delete("halfpan-picture"); toast("All clean", "info"); } }] })}><Icon name="bin" /><span className="grow">Erase everything</span></button>
      </div>
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ""; }} />
      <p className="hint center">{SITE_NAME} {SITE_VERSION}</p>
    </Sheet>
  );
}

const STARTERS: [string, string[]][] = [
  ["Phewa, early", ["#22395b", "#5f86a8", "#a9c4cf", "#f3d9b8", "#e88f6a", "#3b5a4a"]],
  ["Asan market", ["#c9301f", "#f0a818", "#4a7a2c", "#7a3b1d", "#efe3cd", "#2b2b2b"]],
  ["Newa window", ["#3a2016", "#7b3f26", "#b5643f", "#d9a878", "#40586b", "#efe9df"]],
  ["Night bus", ["#10131c", "#233a72", "#d94a8c", "#ffb52e", "#48c7c0", "#eef0f4"]],
];

function Tins({ onClose }: { onClose: () => void }) {
  const tins = useStore((s) => s.tins);
  const at = useStore((s) => s.tin);
  const { openTin, dropTin, addTin } = useStore.getState();
  const { ask, toast, open } = useUi.getState();
  const [q, setQ] = useState("");
  const [by, setBy] = useState<"new" | "name" | "full">("new");
  const list = useMemo(() => {
    const words = q.toLowerCase().trim();
    const hit = (t: Tin) => !words || t.name.toLowerCase().includes(words) || t.pans.some((p) => p.hex.includes(words) || nameOf(p.hex).toLowerCase().includes(words) || p.name?.toLowerCase().includes(words));
    return tins.filter(hit).sort((a, b) => (by === "name" ? a.name.localeCompare(b.name) : by === "full" ? b.pans.length - a.pans.length : b.made - a.made));
  }, [tins, q, by]);
  return (
    <Sheet title="Your tins" onClose={onClose}>
      {(close) => (
        <>
          <div className="acts" style={{ margin: "0 0 1.1rem" }}>
            <button type="button" className="btn btn-paint btn-s" onClick={() => close(() => askTinName())}><Icon name="plus" size={18} /> New tin</button>
            <button type="button" className="btn btn-s" onClick={() => close(() => open("import"))}><Icon name="open" size={18} /> Bring colors in</button>
          </div>
          {tins.length > 3 && (
            <div className="filters">
              <input className="field" type="search" placeholder="Name, color or code" aria-label="Search your tins" value={q} onChange={(e) => setQ(e.target.value)} />
              <Seg label="Order" value={by} onChange={setBy} options={[{ id: "new", label: "Newest" }, { id: "name", label: "A to Z" }, { id: "full", label: "Fullest" }]} />
            </div>
          )}
          <ul className="tin-list">
            {list.map((t) => (
              <li key={t.id} data-on={t.id === at ? "" : undefined}>
                <button type="button" className="grow" onClick={() => { openTin(t.id); feel.lid(true); close(); }}>
                  <b>{t.name}</b>
                  <span className="strip">{t.pans.length ? t.pans.map((p) => <i key={p.id} style={{ background: p.hex }} />) : <em>Empty</em>}</span>
                </button>
                <button type="button" className="ico" aria-label={`Delete ${t.name}`} onClick={() => ask({ title: `Delete “${t.name}”?`, body: t.pans.length ? `${t.pans.length} ${t.pans.length === 1 ? "color goes" : "colors go"} with it.` : undefined, actions: [{ label: "Keep it" }, { label: "Delete", kind: "danger", run: () => { dropTin(t.id); toast(`“${t.name}” is gone`, "info", { action: { label: "Undo", run: () => useStore.getState().undo() } }); } }] })}><Icon name="bin" size={20} /></button>
              </li>
            ))}
            {!list.length && <li className="hint">No tin matches that.</li>}
          </ul>
          <p className="group-title">Or start from one of these</p>
          <ul className="tin-list">
            {STARTERS.map(([name, set]) => <li key={name}><button type="button" className="grow" onClick={() => { addTin(name, toPans(set)); load(set[1]); close(); }}><b>{name}</b><span className="strip">{set.map((h) => <i key={h} style={{ background: h }} />)}</span></button><Icon name="plus" size={20} className="end" /></li>)}
          </ul>
        </>
      )}
    </Sheet>
  );
}

function ExportSheet({ onClose }: { onClose: () => void }) {
  const tin = useTin();
  const kept = useStore((s) => s.settings.format);
  const [kind, setKind] = useState<ExportId>("css");
  const [format, setFormat] = useState<"hex" | "rgb" | "hsl" | "oklch">(kept === "cmyk" || kept === "hsv" ? "hex" : kept);
  const meta = EXPORTS.find((e) => e.id === kind)!;
  const text = kind === "ase" ? "" : exportText(tin, kind, format);
  const name = tin.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "palette";
  const coded = ["css", "tailwind", "shades", "scss"].includes(kind);
  const save = () => {
    saveFile(`${name}.${meta.ext}`, kind === "ase" ? exportAse(tin) : text, kind === "svg" ? "image/svg+xml" : "application/octet-stream");
    feel.keep(tin.pans[0].hex);
    useUi.getState().toast(`Saved ${name}.${meta.ext}`);
  };
  if (!tin.pans.length) return <Sheet title="Export" onClose={onClose}><p className="lead">This tin is empty. Keep a few colors first.</p></Sheet>;
  return (
    <Sheet title={`Export “${tin.name}”`} wide onClose={onClose}>
      <div className="export">
        <div className="group" role="radiogroup" aria-label="Format">
          {EXPORTS.map((e) => <button key={e.id} type="button" role="radio" aria-checked={e.id === kind} className="row" onClick={() => { setKind(e.id); feel.tap(); }}><span className="grow">{e.label}<small>{e.for}</small></span>{e.id === kind && <Icon name="tick" size={20} />}</button>)}
        </div>
        <div className="export-out">
          {coded && <Seg label="Color format" value={format} onChange={setFormat} options={(["hex", "rgb", "hsl", "oklch"] as const).map((f) => ({ id: f, label: f.toUpperCase() }))} />}
          {kind === "ase" ? (
            <div className="code file"><Icon name="save" size={40} /><p>An .ase file opens in the Swatches panel of Photoshop, Illustrator and InDesign. It is not text, so there is nothing to copy.</p></div>
          ) : kind === "svg" ? (
            // The markup is made by exportText, which escapes every name.
            <div className="code svg" dangerouslySetInnerHTML={{ __html: text }} />
          ) : (
            <pre className="code scroll" tabIndex={0}><code>{text}</code></pre>
          )}
          <div className="acts">
            {kind !== "ase" && <button type="button" className="btn btn-paint" onClick={() => void copy(text, `Copied ${meta.label}`, tin.pans[0].hex)}><Icon name="copy" /> Copy</button>}
            <button type="button" className={`btn ${kind === "ase" ? "btn-paint" : ""}`} onClick={save}><Icon name="save" /> Save .{meta.ext}</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/** A picture of the tin, for places that do not take links or code. */
async function card(tin: Tin): Promise<Blob | null> {
  await document.fonts.ready;
  const cols = tin.pans.length <= 4 ? Math.max(2, tin.pans.length) : tin.pans.length <= 9 ? 3 : tin.pans.length <= 16 ? 4 : 6;
  const rows = Math.ceil(tin.pans.length / cols);
  const c = document.createElement("canvas");
  const W = 1200;
  const cell = (W - 120) / cols;
  c.width = W;
  c.height = 190 + rows * (cell + 44) + 70;
  const g = c.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-display") || "sans-serif";
  const mono = css.getPropertyValue("--font-mono") || "monospace";
  g.fillStyle = "#e6e6e6";
  g.fillRect(0, 0, W, c.height);
  g.fillStyle = "#161616";
  g.fillRect(0, 0, W, 130);
  g.fillStyle = "#f4f4f4";
  g.font = `800 52px ${display}`;
  g.fillText(tin.name, 60, 84, W - 120);
  const box = (x: number, y: number, s: number, fill: string) => {
    g.beginPath();
    g.roundRect(x, y, s, s, s * 0.22);
    g.fillStyle = fill;
    g.fill();
  };
  tin.pans.forEach((p, i) => {
    const x = 60 + (i % cols) * cell + cell * 0.05;
    const y = 180 + Math.floor(i / cols) * (cell + 44);
    const s = cell * 0.9;
    box(x, y, s, "#ffffff");
    box(x + s * 0.07, y + s * 0.07, s * 0.86, p.hex);
    g.fillStyle = "#161616";
    g.font = `600 ${Math.min(30, s * 0.14)}px ${mono}`;
    g.textAlign = "center";
    g.fillText(p.hex, x + s / 2, y + s + 34);
    g.textAlign = "left";
  });
  g.fillStyle = "#4d4d4d";
  g.font = `500 24px ${mono}`;
  g.fillText(SITE_URL.replace("https://", ""), 60, c.height - 34);
  g.textAlign = "right";
  g.fillText(`made with Halfpan by ${AUTHOR_NAME}`, W - 190, c.height - 34);
  g.translate(W - 190, c.height - 76);
  g.scale(0.36, 0.36);
  g.translate(-10, -94);
  g.lineWidth = 12;
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = "#161616";
  g.stroke(new Path2D(SIGNATURE));
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

function Share({ onClose }: { onClose: () => void }) {
  const tin = useTin();
  const url = `${SITE_URL}/studio/?tin=${encodeTin(tin)}`;
  const { toast } = useUi.getState();
  const picture = async () => {
    const blob = await card(tin);
    if (!blob) return toast("The picture could not be made", "warn");
    const file = new File([blob], "halfpan-tin.png", { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: tin.name }).catch(() => {});
    else {
      saveFile("halfpan-tin.png", blob, "image/png");
      toast("Saved halfpan-tin.png");
    }
  };
  if (!tin.pans.length) return <Sheet title="Share" onClose={onClose}><p className="lead">This tin is empty. Keep a few colors first.</p></Sheet>;
  return (
    <Sheet title={`Share “${tin.name}”`} onClose={onClose}>
      <div className="share-tin">{tin.pans.map((p) => <Blob key={p.id} hex={p.hex} size="100%" />)}</div>
      <p className="hint" style={{ margin: "0.9rem 0" }}>The colors are written into the link itself. Nothing is stored anywhere, and the link never runs out.</p>
      <div className="group">
        <button type="button" className="row" onClick={() => void copy(url, "Copied the link", tin.pans[0].hex)}><Icon name="copy" /><span className="grow">Copy the link</span></button>
        {typeof navigator !== "undefined" && "share" in navigator && <button type="button" className="row" onClick={() => void navigator.share({ title: tin.name, text: `${tin.name}, ${tin.pans.length} colors`, url }).catch(() => {})}><Icon name="share" /><span className="grow">Send it somewhere</span></button>}
        <button type="button" className="row" onClick={() => void picture()}><Icon name="picture" /><span className="grow">Make a picture of it</span></button>
      </div>
    </Sheet>
  );
}

function Import({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const found = useMemo(() => readColors(text), [text]);
  return (
    <Sheet title="Bring colors in" onClose={onClose}>
      {(close) => (
        <>
          <p className="lead">Paste anything with colors in it: a list, CSS, JSON, a GIMP palette, or a link someone sent you.</p>
          <textarea className="field mono" rows={6} aria-label="Text with colors in it" placeholder={"#22395b\nrgb(232 143 106)\n--brand: oklch(0.6 0.2 5);"} value={text} spellCheck={false} onChange={(e) => setText(e.target.value)} />
          <div className="share-tin" style={{ marginTop: "1rem" }}>{found.map((h) => <Blob key={h} hex={h} size="100%" />)}</div>
          {text.trim() && !found.length && <p className="hint">No colors in there that I can read.</p>}
          <div className="acts">
            <button type="button" className="btn btn-paint" disabled={!found.length} onClick={() => { useStore.getState().addTin("Brought in", toPans(found)); load(found[0]); close(); }}>Make a tin{found.length ? ` of ${found.length}` : ""}</button>
            <button type="button" className="btn" disabled={!found.length} onClick={() => { if (keep(found)) close(); }}>Add to this tin</button>
            <button type="button" className="btn" onClick={() => file.current?.click()}><Icon name="open" /> From a file</button>
          </div>
          <input ref={file} type="file" accept=".css,.scss,.json,.txt,.gpl,.svg,.html" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText((await f.text()).slice(0, 200000)); e.target.value = ""; }} />
        </>
      )}
    </Sheet>
  );
}

function Keys({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"keys" | "touch">(() => (matchMedia("(pointer: coarse)").matches ? "touch" : "keys"));
  return (
    <Sheet title="Keys and gestures" wide onClose={onClose}>
      {(close) => (
        <>
          <Seg label="Show" value={tab} onChange={setTab} options={[{ id: "touch", label: "Gestures" }, { id: "keys", label: "Keyboard" }]} />
          <div style={{ marginTop: "1.2rem" }}>{tab === "touch" ? <KeyList rows={GESTURES} /> : KEYS.map((k) => <section key={k.title}><p className="group-title" style={{ paddingLeft: 0 }}>{k.title}</p><KeyList rows={k.rows} /></section>)}</div>
          <Link href="/help/" className="btn" onClick={() => close()}>Read the full guide</Link>
        </>
      )}
    </Sheet>
  );
}

function Values({ onClose }: { onClose: () => void }) {
  const paint = useStore((s) => s.paint);
  return (
    <Sheet title={nameOf(paint)} onClose={onClose}>
      <CodeRows hex={paint} />
      <p className="group-title">Goes well with</p>
      <div className="acts" style={{ margin: 0 }}>{[...new Set(HARMONIES.slice(0, 3).flatMap((h) => harmony(paint, h.turns)))].slice(1).map((h) => <Pan key={h} hex={h} size="2.9rem" />)}</div>
    </Sheet>
  );
}

function Install({ onClose }: { onClose: () => void }) {
  const install = useUi((s) => s.install);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
  const installed = matchMedia("(display-mode: standalone)").matches;
  const steps = ios ? ["Press the Share button in Safari", "Choose “Add to Home Screen”", "Press Add"] : ["Open the browser’s menu", "Choose “Install” or “Add to Home screen”", "Confirm"];
  return (
    <Sheet title="Put it on your home screen" onClose={onClose}>
      {(close) => (
        <>
          <div className="install-icon">
            {/* eslint-disable-next-line @next/next/no-img-element -- already the right size */}
            <img src="/icon-192.png" width={96} height={96} alt="" /><p><b>{SITE_NAME}</b><br />Opens without the browser around it, works with no connection, and can receive pictures you share from other apps.</p></div>
          {installed ? <p className="lead">You are already using the installed app.</p> : install ? <button type="button" className="btn btn-paint" style={{ width: "100%" }} onClick={async () => { if (await install()) close(); }}>Install</button> : <ol className="steps">{steps.map((s, i) => <li key={s}><b>{i + 1}</b>{s}</li>)}</ol>}
        </>
      )}
    </Sheet>
  );
}

function Remind({ onClose }: { onClose: () => void }) {
  const saved = useStore((s) => s.reminder);
  const [time, setTime] = useState(saved ?? "08:30");
  const [h, m] = time.split(":").map(Number);
  const { toast } = useUi.getState();
  const two = (n: number) => String(n).padStart(2, "0");
  const step = (dh: number, dm: number) => { setTime(`${two((h + dh + 24) % 24)}:${two((m + dm + 60) % 60)}`); feel.tick(); };
  const calendar = () => {
    const stamp = dayKey().replace(/-/g, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Halfpan//Match the Pan//EN", "BEGIN:VEVENT", `UID:halfpan-daily@easycolorpicker.vercel.app`, `DTSTAMP:${stamp}T000000Z`, `DTSTART:${stamp}T${two(h)}${two(m)}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY", "SUMMARY:Match the Pan", `DESCRIPTION:Today's color is waiting: ${SITE_URL}/match/`, `URL:${SITE_URL}/match/`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Match the Pan", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    saveFile("match-the-pan.ics", ics, "text/calendar");
    toast("Open the file to add it to your calendar");
  };
  return (
    <Sheet title="Remind me to play" onClose={onClose}>
      <div className="clock" role="group" aria-label={`Time: ${time}`}>
        {([["hour", h, 1, 0], ["minute", m, 0, 5]] as const).map(([name, v, dh, dm]) => (
          <div key={name}>
            <button type="button" className="ico" aria-label={`Later ${name}`} onClick={() => step(dh, dm)}><Icon name="plus" /></button>
            <output className="display">{two(v)}</output>
            <button type="button" className="ico" aria-label={`Earlier ${name}`} onClick={() => step(-dh, -dm)}><Icon name="minus" /></button>
          </div>
        ))}
      </div>
      <div className="group">
        <button type="button" className="row" onClick={calendar}><Icon name="bell" /><span className="grow">Add to my calendar<small>Rings every day, even when Halfpan is closed</small></span></button>
        <div className="row"><Icon name="eye" /><span className="grow">Nudge me while I am here<small>A note on screen, if the page is open and today is unplayed</small></span><Switch label="Nudge me while I am here" on={saved !== null} onChange={(on) => useStore.getState().patch({ reminder: on ? time : null })} /></div>
      </div>
      {saved !== null && saved !== time && <button type="button" className="btn btn-paint" onClick={() => { useStore.getState().patch({ reminder: time }); toast(`Moved to ${time}`); }}>Move the nudge to {time}</button>}
    </Sheet>
  );
}

function Tour({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const end = () => {
    useStore.getState().patch({ toured: true });
    onClose();
  };
  const cards = [
    { title: "Touch a color", body: "Slide over the picture. The loupe shows real pixels. Let go, or click, and that color is in your hand.", art: <MiniEasel id="flags" /> },
    { title: "Mix it", body: "Blend it with another, like paint or like light. Move the slider and try.", art: <MixDemo live /> },
    { title: "Keep it in a tin", body: "Press Keep and the color gets a pan of its own. Hold a pan, or right click it, for everything else it can do.", art: <TourTin /> },
  ];
  const c = cards[i];
  return (
    <Sheet title="Welcome to Halfpan" onClose={end}>
      {(close) => (
        <>
          <div key={i} className="wash tour">
            <div className="tour-art">{c.art}</div>
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </div>
          <div className="tour-foot">
            <div className="dots" aria-label={`Step ${i + 1} of ${cards.length}`}>{cards.map((_, n) => <span key={n} data-on={n <= i ? "" : undefined} />)}</div>
            {i > 0 && <button type="button" className="btn" onClick={() => setI(i - 1)}>Back</button>}
            <button type="button" className="btn btn-paint" onClick={() => { feel.tap(); if (i < cards.length - 1) setI(i + 1); else close(); }}>{i < cards.length - 1 ? "Next" : "Start painting"}</button>
          </div>
        </>
      )}
    </Sheet>
  );
}
function TourTin() {
  const paint = useStore((s) => s.paint);
  const tin = useTin();
  return (
    <div>
      <div className="share-tin">{Array.from({ length: 6 }, (_, n) => tin.pans.at(-6 + n) ?? tin.pans[n]).slice(0, 6).map((p, n) => (tin.pans[n] && p ? <Pan key={n} hex={tin.pans[n].hex} size="100%" /> : <Blob key={n} empty size="100%" />))}</div>
      <button type="button" className="btn btn-paint" style={{ width: "100%", marginTop: "1rem" }} onClick={() => keep([paint])}><Icon name="tin" /> Keep {paint}</button>
    </div>
  );
}

function MatchHelp({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Match the Pan" onClose={onClose}>
      {(close) => (
        <>
          <ol className="steps">
            <li><b>1</b>The big pan is the target. Somebody mixed it from a few whole drops of the same five pots you have.</li>
            <li><b>2</b>Tap a pot to add a drop. Tap its number to take one back. The well holds {MAX_DROPS}.</li>
            <li><b>3</b>Press “Hold it up” to compare. You have {LOOKS} looks, and {WIN}% counts as a match.</li>
            <li><b>4</b>Only the proportions matter. Two lemon and two cobalt make the same green as one and one.</li>
          </ol>
          <div className="group pad-in">
            <p><b>A painter’s habit:</b> get the hue right with two colors first, then lighten with white. Black is strong, so one drop is usually plenty.</p>
          </div>
          <Link href="/blog/how-to-play-match-the-pan/" className="link" onClick={() => close()}>Read the full strategy guide</Link>
        </>
      )}
    </Sheet>
  );
}

const ALL: Record<SheetId, (p: { onClose: () => void }) => React.ReactNode> = { more: More, settings: SettingsSheet, tins: Tins, export: ExportSheet, share: Share, import: Import, keys: Keys, values: Values, install: Install, remind: Remind, tour: Tour, matchhelp: MatchHelp };

export default function Sheets() {
  const now = useUi((s) => s.sheet);
  if (!now) return null;
  const S = ALL[now];
  return <S key={now} onClose={() => useUi.getState().sheet === now && useUi.getState().open(null)} />;
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { canDrop, load, pickScreen, surprise } from "@/lib/act";
import { read } from "@/lib/color";
import { CSS_NAMES, describe, title } from "@/lib/names";
import { PAGES } from "@/lib/site";
import { useStore, useUi } from "@/lib/store";
import { Icon, type IconName } from "../ui/Icon";
import { useModal } from "../ui/layers";
import { Blob } from "../ui/Pan";
import type { GuideLink } from "./Runtime";

type Item = { id: string; label: string; hint?: string; words?: string; icon?: IconName; hex?: string; run: () => void };

export function Finder({ guides }: { guides: GuideLink[] }) {
  const { props, close } = useModal(() => useUi.getState().find(false), 130);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  const all = useMemo<Item[]>(() => {
    const { open } = useUi.getState();
    const view = (v: string, label: string, icon: IconName, words: string): Item => ({ id: v, label, hint: "Studio", icon, words, run: () => (location.pathname === "/studio/" ? window.dispatchEvent(new CustomEvent("halfpan-view", { detail: v })) : router.push(`/studio/?view=${v}`)) });
    return [
      ...PAGES.map((p): Item => ({ id: p.href, label: p.label, hint: p.hint, words: p.keywords, icon: p.href === "/studio/" ? "dropper" : p.href === "/match/" ? "target" : "book", run: () => router.push(p.href) })),
      view("mixer", "Mix two colors", "mixer", "blend paint gradient"),
      view("shades", "Shades and harmonies", "shades", "tailwind ramp tint scale complementary"),
      view("check", "Contrast and color blindness", "check", "wcag accessibility aa aaa"),
      { id: "tins", label: "Your tins", icon: "tin", words: "palettes saved library", run: () => open("tins") },
      { id: "export", label: "Export the open tin", icon: "save", words: "css tailwind sass ase gimp download", run: () => open("export") },
      { id: "import", label: "Bring colors in", icon: "open", words: "import paste", run: () => open("import") },
      { id: "settings", label: "Settings", icon: "gear", words: "theme dark sound backup", run: () => open("settings") },
      { id: "keys", label: "Keys and gestures", icon: "key", words: "shortcuts keyboard", run: () => open("keys") },
      { id: "install", label: "Put it on your home screen", icon: "phone", words: "install app pwa", run: () => open("install") },
      { id: "remind", label: "Remind me to play", icon: "bell", words: "reminder calendar notification", run: () => open("remind") },
      { id: "dice", label: "A surprise color", icon: "dice", words: "random", run: surprise },
      ...(canDrop() ? [{ id: "screen", label: "Pick from the screen", icon: "dropper", words: "eyedropper", run: () => void pickScreen() } as Item] : []),
      ...guides.map((g): Item => ({ id: g.slug, label: g.title, hint: "Guide", icon: "book", run: () => router.push(`/blog/${g.slug}/`) })),
      ...useStore.getState().tins.map((t): Item => ({ id: t.id, label: t.name, hint: `Tin with ${t.pans.length}`, icon: "tin", hex: t.pans[0]?.hex, run: () => { useStore.getState().openTin(t.id); router.push("/studio/"); } })),
    ];
  }, [guides, router]);

  const hits = useMemo(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return all.slice(0, 9);
    const found: Item[] = [];
    const hex = read(q, CSS_NAMES);
    if (hex) found.push({ id: "color", label: title(describe(hex)), hint: `Load ${hex}`, hex, run: () => load(hex) });
    else if (q.length > 2) for (const [n, h] of Object.entries(CSS_NAMES).filter(([n]) => n.includes(words.join(""))).slice(0, 5)) found.push({ id: n, label: n, hint: h, hex: h, run: () => load(h) });
    const score = (i: Item) => {
      const label = i.label.toLowerCase();
      const rest = `${label} ${i.hint ?? ""} ${i.words ?? ""}`.toLowerCase();
      return words.every((w) => rest.includes(w)) ? (label.startsWith(words[0]) ? 3 : label.includes(words[0]) ? 2 : 1) : 0;
    };
    return [...found, ...all.map((i) => [score(i), i] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, i]) => i)].slice(0, 24);
  }, [q, all]);

  useEffect(() => {
    // In braces, because newer browsers return a promise here.
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);
  const go = (i?: Item) => i && close(i.run);
  return (
    <dialog {...props} aria-label="Search">
      <div className="find">
        <label>
          <Icon name="search" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={id}
            aria-activedescendant={hits[at] && `${id}-${at}`}
            placeholder="A page, a tool, or a color like tomato"
            value={q}
            onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              if (!by && e.key !== "Enter") return;
              e.preventDefault();
              if (!by) go(hits[at]);
              else if (hits.length) setAt((at + by + hits.length) % hits.length);
            }}
          />
          <kbd>Esc</kbd>
        </label>
        <ul ref={list} id={id} role="listbox" className="scroll">
          {hits.map((h, i) => (
            <li key={h.id + i} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(h)}>
              {h.hex ? <Blob hex={h.hex} size="2.1rem" /> : <Icon name={h.icon ?? "next"} />}
              <span className="grow">{h.label}{h.hint && <small>{h.hint}</small>}</span>
            </li>
          ))}
          {!hits.length && <li role="presentation">Nothing by that name. Try a color, like “sea green”.</li>}
        </ul>
      </div>
    </dialog>
  );
}

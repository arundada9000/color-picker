"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { copy, keep, load, calm } from "@/lib/act";
import { feel } from "@/lib/feel";
import { advice, brew, closeness, dayKey, dayNumber, drops, EMPTY, LOOKS, MAX_DROPS, POTS, shiftDay, streak, target, WIN, type Recipe } from "@/lib/match";
import { SITE_URL } from "@/lib/site";
import { useStore, useUi } from "@/lib/store";
import { Icon } from "../ui/Icon";
import { Cheer } from "./Cheer";
import { Blob } from "../ui/Pan";
import { Seg } from "../ui/controls";

type Look = { hex: string; score: number };
type Round = { seed: string; recipe: Recipe; looks: Look[]; over: boolean };
const start = (seed: string): Round => ({ seed, recipe: EMPTY, looks: [], over: false });
const freeSeed = () => `free-${Math.random().toString(36).slice(2, 9)}`;
const SAVE = "halfpan-round";

export function MatchGame() {
  const ready = useStore((s) => s.ready);
  const results = useStore((s) => s.results);
  const best = useStore((s) => s.best);
  const [mode, setMode] = useState<"day" | "free">("day");
  const [today, setToday] = useState<string | null>(null);
  const [day, setDay] = useState<Round | null>(null);
  const [free, setFree] = useState<Round | null>(null);
  const [splash, setSplash] = useState<{ n: number; hex: string } | null>(null);
  const round = mode === "day" ? day : free;
  const goal = useMemo(() => (round ? target(round.seed) : null), [round]);
  const done = mode === "day" && today ? results[today] : undefined;

  // The date and the saved round only exist in the browser.
  useEffect(() => {
    if (!ready) return;
    const wake = () => {
      const now = dayKey();
      setToday((old) => {
        if (old === now) return old;
        let saved: Round | null = null;
        try {
          const r = JSON.parse(localStorage.getItem(SAVE) ?? "null") as Round | null;
          if (r?.seed === now && Array.isArray(r.recipe) && r.recipe.length === 5 && Array.isArray(r.looks)) saved = r;
        } catch {
          // Start the day again.
        }
        setDay(saved ?? start(now));
        return now;
      });
    };
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, [ready]);
  useEffect(() => {
    if (!day) return;
    try {
      localStorage.setItem(SAVE, JSON.stringify(day));
    } catch {
      // The round still works, it just will not survive a reload.
    }
  }, [day]);

  const put = (next: Round) => (mode === "day" ? setDay(next) : setFree(next));
  const mine = round && drops(round.recipe) ? brew(round.recipe) : null;
  const closed = !round || round.over || !!done;

  const drip = (i: number, by: number) => {
    if (!round || closed) return;
    const n = round.recipe[i] + by;
    if (n < 0) return;
    if (by > 0 && drops(round.recipe) >= MAX_DROPS) {
      feel.no();
      useUi.getState().toast("The well holds twelve drops. Take one out first.", "info");
      return;
    }
    put({ ...round, recipe: round.recipe.map((v, j) => (j === i ? n : v)) as Recipe });
    if (by > 0) {
      feel.drop(POTS[i].hex);
      if (!calm()) setSplash({ n: Date.now(), hex: POTS[i].hex });
    } else feel.stroke();
  };
  const rinse = () => {
    if (!round || closed || !drops(round.recipe)) return;
    put({ ...round, recipe: EMPTY });
    feel.stroke();
  };
  const hold = () => {
    if (!round || !goal || !mine || closed) return;
    if (round.looks.at(-1)?.hex === mine) return useUi.getState().toast("That is the same mix as last time", "info");
    const looks = [...round.looks, { hex: mine, score: closeness(mine, goal.hex) }];
    const score = looks.at(-1)!.score;
    const over = score >= WIN || looks.length >= LOOKS;
    put({ ...round, looks, over });
    if (score >= WIN) feel.win();
    else if (over) feel.no();
    else feel.tap();
    if (!over) return;
    const top = looks.reduce((a, b) => (b.score > a.score ? b : a));
    if (mode === "day" && today) useStore.getState().finish(today, { score: top.score, looks: looks.length, mine: top.hex });
    else if (top.score > best) useStore.getState().patch({ best: top.score });
  };
  const switchTo = (m: "day" | "free") => {
    setMode(m);
    if (m === "free" && !free) setFree(start(freeSeed()));
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const digit = e.code.match(/^(?:Digit|Numpad)([1-5])$/);
      if (digit) drip(Number(digit[1]) - 1, e.shiftKey ? -1 : 1);
      else if (e.key === "Enter" && !(e.target as Element).closest?.("button, a")) hold();
      else if (e.key === "Backspace") rinse();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (!round || !goal || !today)
    return (
      <div className="match" aria-busy="true">
        <div className="match-pair"><div className="match-goal skeleton" /><div className="match-well skeleton" /></div>
        <p className="lead">Mixing the color of the day.</p>
      </div>
    );

  const over = round.over || !!done;
  const top = round.looks.reduce<Look | null>((a, b) => (!a || b.score > a.score ? b : a), null) ?? (done ? { hex: done.mine, score: done.score } : null);
  const won = (top?.score ?? 0) >= WIN;
  const run = streak(results, today);
  const last = round.looks.at(-1);
  const share = () => {
    const text = `Match the Pan, day ${dayNumber(today)}: ${top!.score}% in ${done?.looks ?? round.looks.length} ${(done?.looks ?? round.looks.length) === 1 ? "look" : "looks"}.`;
    const url = `${SITE_URL}/match/`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) void navigator.share({ text, url }).catch(() => {});
    else void copy(`${text} ${url}`, "Copied your result", top!.hex);
  };

  return (
    <div className="match">
      <div className="match-top">
        <Seg label="Kind of round" value={mode} onChange={switchTo} options={[{ id: "day", label: `Day ${dayNumber(today)}` }, { id: "free", label: "Practice" }]} />
        <p>{mode === "day" ? (run ? `${run} ${run === 1 ? "day" : "days"} in a row` : "A new pan every midnight") : best ? `Best so far ${best}%` : "As many as you like"}</p>
        <button type="button" className="ico" aria-label="How to play" onClick={() => useUi.getState().open("matchhelp")}><Icon name="help" /></button>
      </div>

      <div className="match-pair" data-won={over && won ? "" : undefined}>
        <div className="match-goal" style={{ "--c": goal.hex } as CSSProperties}><span>{over ? goal.hex : "Match this"}</span></div>
        <div className="match-well" style={{ "--c": over && top ? top.hex : (mine ?? "transparent") } as CSSProperties} data-empty={!mine && !over ? "" : undefined}>
          {splash && !over && <i key={splash.n} className="splat" style={{ background: splash.hex }} />}
          <span>{over && top ? top.hex : mine ? `${drops(round.recipe)} of ${MAX_DROPS} drops` : "Empty well"}</span>
        </div>
      </div>

      {round.over && won && <Cheer hex={goal.hex} />}

      {over ? (
        <div className="match-end wash">
          <h2>{top!.score === 100 ? "You cannot see the join" : won ? "That is the one" : top!.score >= 88 ? "So close" : "A different color, still a nice one"}</h2>
          <p className="lead">
            {top!.score}% alike after {done?.looks ?? round.looks.length} {(done?.looks ?? round.looks.length) === 1 ? "look" : "looks"}. It was mixed from{" "}
            {goal.recipe.map((n, i) => [n, POTS[i].name.toLowerCase()] as const).filter(([n]) => n).map(([n, name]) => `${n} ${name}`).join(", ").replace(/, ([^,]*)$/, " and $1")}.
          </p>
          <div className="acts">
            {mode === "day" ? <button type="button" className="btn btn-paint" onClick={share}><Icon name="share" /> Share the result</button> : <button type="button" className="btn btn-paint" onClick={() => { setFree(start(freeSeed())); feel.lid(true); }}>Another one</button>}
            <button type="button" className="btn" onClick={() => { keep([goal.hex]); load(goal.hex, true); }}><Icon name="tin" /> Keep the color</button>
            {mode === "day" ? <button type="button" className="btn" onClick={() => switchTo("free")}>Practice</button> : null}
            <button type="button" className="btn" onClick={() => useUi.getState().open("remind")}><Icon name="bell" /> Remind me</button>
          </div>
        </div>
      ) : (
        <>
          <div className="pots" role="group" aria-label="Paint pots">
            {POTS.map((p, i) => (
              <div key={p.id} className="pot" style={{ "--c": p.hex } as CSSProperties}>
                <button type="button" aria-label={`Add a drop of ${p.name}. ${round.recipe[i]} in the well.`} onClick={() => drip(i, 1)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); drip(i, -1); }}>
                  <svg viewBox="0 0 80 84" aria-hidden>
                    <path d="M12 26h56l-5 48a8 8 0 0 1-8 7H25a8 8 0 0 1-8-7z" fill="#f4f4f4" stroke="#00000055" />
                    <clipPath id={`pot-${p.id}`}><path d="M15 36h50l-3 37a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z" /></clipPath>
                    <g clipPath={`url(#pot-${p.id})`}><path className="pot-paint" style={{ transform: `translateY(${round.recipe[i] * 3}px)` }} d="M8 44q8-4 16 0t16 0 16 0 16 0v46H8z" fill={p.hex} /></g>
                    <ellipse cx="40" cy="25" rx="29" ry="11" fill="#dcdcdc" stroke="#00000055" />
                    <ellipse className="pot-top" cx="40" cy="26" rx="24" ry="8" fill={p.hex} />
                  </svg>
                  <b>{p.name}</b>
                </button>
                <button type="button" className="pot-less" disabled={!round.recipe[i]} aria-label={`Take out a drop of ${p.name}`} onClick={() => drip(i, -1)}>
                  <Icon name="minus" size={16} /><span key={round.recipe[i]}>{round.recipe[i]}</span>
                </button>
              </div>
            ))}
          </div>
          <div className="acts center">
            <button type="button" className="btn btn-paint" disabled={!mine} onClick={hold}><Icon name="eye" /> Hold it up</button>
            <button type="button" className="btn" disabled={!mine} onClick={rinse}>Rinse</button>
          </div>
          <p className="match-say" aria-live="polite">{last ? <><b>{last.score}%.</b> {advice(last.hex, goal.hex)}</> : `You have ${LOOKS} looks. Reach ${WIN}% to match it.`}</p>
        </>
      )}

      {round.looks.length > 0 && (
        <ol className="looks" aria-label="Your looks">
          {Array.from({ length: LOOKS }, (_, i) => round.looks[i]).map((l, i) => <li key={i}>{l ? <Blob hex={l.hex} size="100%" /> : <Blob empty size="100%" />}<span>{l ? `${l.score}%` : ""}</span></li>)}
        </ol>
      )}

      {mode === "day" && (
        <div className="week" aria-label="The last seven days">
          {Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6)).map((d) => {
            const r = results[d];
            const name = new Date(`${d}T12:00:00`).toLocaleDateString("en", { weekday: "short" });
            return <div key={d}><Blob hex={r?.mine} empty={!r} size="100%" /><b>{d === today ? "Today" : name}</b><span>{r ? `${r.score}%` : ""}</span></div>;
          })}
        </div>
      )}
    </div>
  );
}

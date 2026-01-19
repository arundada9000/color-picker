"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { dayKey, dayNumber, target } from "@/lib/match";
import { useStore } from "@/lib/store";

export function MatchTeaser() {
  const [day, setDay] = useState<string | null>(null);
  const done = useStore((s) => (day ? s.results[day] : undefined));
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the visitor's date is unknown while building
  useEffect(() => setDay(dayKey()), []);
  return (
    <section className="teaser" style={{ "--c": day ? target(day).hex : "#8a8a8a" } as CSSProperties}>
      <div className="teaser-pan" aria-hidden><i /></div>
      <div>
        <h2 className="swell">Can you mix this?</h2>
        <p className="lead">{done ? `You got ${done.score}% today. There is a new pan at midnight, and practice until then.` : "Five pots, twelve drops, six looks. Everyone gets the same pan today, and it is good training for the eye."}</p>
        <Link href="/match/" className="btn btn-paint btn-l">{done ? "See today’s result" : day ? `Play day ${dayNumber(day)}` : "Play today’s pan"}</Link>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import type { Guide } from "@/content/types";
import { TOPICS } from "@/content/types";
import { Seg } from "../ui/controls";
import { GuideCard } from "./GuideCard";

export function GuideIndex({ guides }: { guides: Omit<Guide, "body" | "faq">[] }) {
  const [topic, setTopic] = useState<"All" | (typeof TOPICS)[number]>("All");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return guides.filter((g) => (topic === "All" || g.topic === topic) && words.every((w) => `${g.title} ${g.description}`.toLowerCase().includes(w)));
  }, [guides, topic, q]);
  return (
    <>
      <div className="filters">
        <Seg label="Topic" value={topic} onChange={setTopic} options={(["All", ...TOPICS] as const).map((t) => ({ id: t, label: t }))} />
        <input className="field" type="search" placeholder="Find a guide" aria-label="Find a guide" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {list.length ? (
        <ul className="guide-grid">{list.map((g, i) => <li key={g.slug}><GuideCard guide={g as Guide} big={i === 0 && !q && topic === "All"} /></li>)}</ul>
      ) : (
        <div className="none"><p>No guide says that. <button type="button" className="link" onClick={() => { setQ(""); setTopic("All"); }}>Show them all</button></p></div>
      )}
    </>
  );
}

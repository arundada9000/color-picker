import Link from "next/link";
import type { CSSProperties } from "react";
import type { Guide } from "@/content/types";

/** A paint chart: the guide's own colors over its title. */
export function GuideCard({ guide, big }: { guide: Guide; big?: boolean }) {
  return (
    <Link href={`/blog/${guide.slug}/`} className={`chart ${big ? "chart-big" : ""}`}>
      <span className="chart-strip" aria-hidden>{guide.colors.map((c, i) => <i key={c + i} style={{ background: c, "--i": i } as CSSProperties} />)}</span>
      <h3>{guide.title}</h3>
      <p>{guide.description}</p>
      <small>{guide.topic}, {guide.minutes} min</small>
    </Link>
  );
}

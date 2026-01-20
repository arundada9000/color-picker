/** Renders the small Markdown the guides use: headings, paragraphs, lists,
 *  tables, code, links, bold, and ":::name" for a working demo. */

import Link from "next/link";
import type { ReactNode } from "react";
import { CodesDemo, ContrastDemo, MixDemo, PairsDemo, RampDemo, VisionDemo } from "../studio/demos";
import { MiniEasel } from "../studio/MiniEasel";
import { MatchTeaser } from "../site/MatchTeaser";
import type { Demo } from "@/content/types";

export const slug = (s: string) => s.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((t, i) => {
    if (t.startsWith("`")) {
      const code = t.slice(1, -1);
      return /^#[0-9a-f]{6}$/.test(code) ? <code key={i} className="chip" data-hex={code}><i style={{ background: code }} />{code}</code> : <code key={i}>{code}</code>;
    }
    if (t.startsWith("**")) return <strong key={i}>{t.slice(2, -2)}</strong>;
    const link = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return link[2].startsWith("/") ? <Link key={i} href={link[2]} className="link">{link[1]}</Link> : <a key={i} href={link[2]} className="link" target="_blank" rel="noopener">{link[1]}</a>;
    return t;
  });
}

const DEMOS: Record<Demo, () => ReactNode> = {
  pick: () => <MiniEasel id="marigold" />,
  mix: () => <MixDemo />,
  ramp: () => <RampDemo />,
  pairs: () => <PairsDemo />,
  contrast: () => <ContrastDemo />,
  vision: () => <VisionDemo />,
  codes: () => <CodesDemo />,
  match: () => <MatchTeaser />,
};

export function Prose({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className="prose">
      {join(blocks).map((b, i) => {
        if (b.startsWith("```")) return <pre key={i} className="code scroll" tabIndex={0}><code>{b.replace(/^```\w*\n/, "").replace(/\n```$/, "")}</code></pre>;
        if (b.startsWith("## ")) return <h2 key={i} id={slug(b.slice(3))}>{b.slice(3)}</h2>;
        if (b.startsWith("### ")) return <h3 key={i}>{b.slice(4)}</h3>;
        if (b.startsWith(":::")) return <div key={i} className="demo">{DEMOS[b.slice(3).trim() as Demo]()}</div>;
        if (b.startsWith("|")) {
          const [head, , ...rows] = b.split("\n").map((r) => r.slice(1, -1).split("|").map((c) => c.trim()));
          return <div key={i} className="table scroll" tabIndex={0}><table><thead><tr>{head.map((c) => <th key={c} scope="col">{inline(c)}</th>)}</tr></thead><tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{inline(c)}</td>)}</tr>)}</tbody></table></div>;
        }
        if (/^- /.test(b)) return <ul key={i}>{b.split("\n").map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>;
        if (/^1\. /.test(b)) return <ol key={i}>{b.split("\n").map((l) => <li key={l}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </div>
  );
}

/** Puts code blocks that contain blank lines back together. */
function join(blocks: string[]) {
  const out: string[] = [];
  let open = false;
  for (const b of blocks) {
    if (open) out[out.length - 1] += `\n\n${b}`;
    else out.push(b);
    if ((b.match(/```/g) ?? []).length % 2) open = !open;
  }
  return out;
}

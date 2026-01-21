import { Toc } from "@/components/content/Toc";
import { Prose } from "@/components/content/Prose";
import { KeyList } from "@/components/site/KeyList";
import { Open } from "@/components/site/Open";
import { PageHead } from "@/components/site/PageHead";
import { GESTURES, KEYS } from "@/content/controls";
import { HELP } from "@/content/help";
import { crumbs, JsonLd, pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "How to use Halfpan", description: "Pick colors from pictures, keep them in tins, play the daily game, and use it offline. Every tool, touch gesture and keyboard shortcut on one page.", path: "/help/", image: "help" });
export default function Page() {
  const parts = [...HELP.slice(0, 4).map((h) => [h.id, h.title]), ["gestures", "Gestures"], ["keys", "Keyboard"], ...HELP.slice(4).map((h) => [h.id, h.title])];
  const block = (h: (typeof HELP)[number]) => <section key={h.id} id={h.id}><h2>{h.title}</h2><Prose text={h.body} /></section>;
  return (
    <div className="wrap">
      <JsonLd data={[crumbs(["How to use", "/help/"])]} />
      <PageHead title="How to use Halfpan">Start with the first part. Come back for the rest when you want to go faster.</PageHead>
      <div className="article">
        <Toc label="On this page" items={parts as [string, string][]}><div className="acts"><Open sheet="tour" className="btn btn-s">Show me the welcome</Open></div></Toc>
        <div className="stack help">
          {HELP.slice(0, 4).map(block)}
          <section id="gestures"><h2>Gestures</h2><KeyList rows={GESTURES} /></section>
          <section id="keys"><h2>Keyboard</h2>{KEYS.map((k) => <div key={k.title}><h3>{k.title}</h3><KeyList rows={k.rows} /></div>)}</section>
          {HELP.slice(4).map(block)}
        </div>
      </div>
    </div>
  );
}

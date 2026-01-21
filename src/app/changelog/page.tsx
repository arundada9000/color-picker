import { Prose } from "@/components/content/Prose";
import { PageHead } from "@/components/site/PageHead";
import { RELEASES } from "@/content/changelog";
import { crumbs, JsonLd, pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "What's new", description: "Every release of Halfpan, from the first version called Chroma to the rebuild with tins, paint mixing, contrast checks and a daily color game.", path: "/changelog/", image: "changelog" });
export default function Page() {
  return (
    <div className="wrap">
      <JsonLd data={[crumbs(["What's new", "/changelog/"])]} />
      <PageHead title="What’s new" />
      {RELEASES.map((r) => <section key={r.version} className="release"><div><b className="mono">{r.version}</b><br /><time dateTime={r.date}>{new Date(`${r.date}T12:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}</time></div><div><h2>{r.title}</h2><Prose text={r.body} /></div></section>)}
    </div>
  );
}

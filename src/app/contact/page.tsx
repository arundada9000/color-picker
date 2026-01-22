import { PageHead } from "@/components/site/PageHead";
import { Write } from "@/components/site/Write";
import { crumbs, JsonLd, pageMeta, personLd } from "@/lib/meta";
import { AUTHOR_LINKS, AUTHOR_NAME, REPO_URL } from "@/lib/site";

export const metadata = pageMeta({ title: "Contact", description: "Report a bug, suggest an idea or say hello to Arun Neupane, who made Halfpan. One person reads every message.", path: "/contact/", image: "contact" });
export default function Page() {
  return (
    <div className="wrap">
      <JsonLd data={[{ "@type": "ContactPage", name: "Contact", about: { "@id": personLd["@id"] } }, personLd, crumbs(["Contact", "/contact/"])]} />
      <PageHead title="Say something">One person reads these: {AUTHOR_NAME}. Nepal is 5 hours and 45 minutes ahead of UTC, so the answer may arrive while you sleep.</PageHead>
      <div className="split" style={{ alignItems: "start" }}>
        <Write />
        <div>
          <h2 style={{ fontSize: "1.5rem" }}>Or somewhere else</h2>
          <ul className="group" style={{ marginTop: "1rem" }}>
            <li><a className="row" href={`${REPO_URL}/issues/new/choose`} target="_blank" rel="noopener"><span className="grow">Open an issue on GitHub<small>Best for bugs you can repeat</small></span></a></li>
            {AUTHOR_LINKS.slice(0, 6).filter((l) => l.id !== "github").map((l) => <li key={l.id}><a className="row" href={l.href} target="_blank" rel="noopener me"><span className="grow">{l.label}</span></a></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

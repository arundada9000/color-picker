import Link from "next/link";
import { Faq } from "@/components/site/Faq";
import { PageHead } from "@/components/site/PageHead";
import { FAQ } from "@/content/faq";
import { crumbs, faqLd, JsonLd, pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Questions and answers", description: "Are pictures uploaded? Which formats open? Where are palettes saved? Short answers about picking colors with Halfpan, offline use, sharing and printing.", path: "/faq/", image: "faq" });
export default function Page() {
  return (
    <div className="wrap narrow">
      <JsonLd data={[faqLd(FAQ.flatMap((g) => g.items)), crumbs(["Questions", "/faq/"])]} />
      <PageHead title="Questions" />
      <div className="stack">{FAQ.map((g) => <section key={g.group}><h2>{g.group}</h2><Faq items={g.items} /></section>)}</div>
      <p style={{ marginTop: "2.5rem" }}>Something else? <Link href="/contact/" className="link">Ask me</Link>.</p>
    </div>
  );
}

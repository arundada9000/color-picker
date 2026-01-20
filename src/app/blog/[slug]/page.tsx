import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCard } from "@/components/content/GuideCard";
import { Prose, slug as anchor } from "@/components/content/Prose";
import { Toc } from "@/components/content/Toc";
import { Strip } from "@/components/content/Strip";
import { Faq } from "@/components/site/Faq";
import { guides } from "@/content/guides";
import { crumbs, faqLd, JsonLd, pageMeta, personLd } from "@/lib/meta";
import { AUTHOR_NAME, SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
const find = async (p: Props["params"]) => {
  const { slug } = await p;
  return guides.find((g) => g.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props) {
  const g = await find(params);
  return pageMeta({ title: g.title, description: g.description, path: `/blog/${g.slug}/`, image: `guide-${g.slug}`, type: "article", published: g.published, modified: g.updated });
}

export default async function Page({ params }: Props) {
  const g = await find(params);
  const url = `${SITE_URL}/blog/${g.slug}/`;
  const at = guides.indexOf(g);
  const near = [...guides.slice(at + 1), ...guides.slice(0, at)].sort((a, b) => Number(b.topic === g.topic) - Number(a.topic === g.topic)).slice(0, 2);
  const parts = [...g.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  return (
    <article className="wrap">
      <JsonLd data={[{ "@type": "BlogPosting", "@id": `${url}#post`, headline: g.title, description: g.description, url, mainEntityOfPage: url, image: `${SITE_URL}/og/guide-${g.slug}.png`, datePublished: g.published, dateModified: g.updated, inLanguage: "en", articleSection: g.topic, wordCount: g.body.split(/\s+/).length, author: { "@id": personLd["@id"] }, publisher: { "@id": personLd["@id"] } }, personLd, crumbs(["Guides", "/blog/"], [g.title, `/blog/${g.slug}/`]), ...(g.faq ? [faqLd(g.faq)] : [])]} />
      <div className="page-head">
        <p style={{ marginBottom: "1rem" }}><Link href="/blog/" className="link">Guides</Link></p>
        <h1>{g.title}</h1>
        <p className="byline">By <Link href="/developer/" className="link" rel="author">{AUTHOR_NAME}</Link>, <time dateTime={g.updated}>{new Date(`${g.updated}T12:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}</time>. {g.minutes} minutes.</p>
        <Strip colors={g.colors} />
      </div>
      <div className="article">
        {parts.length > 2 && <Toc label="In this guide" items={parts.map((p) => [anchor(p), p])} />}
        <div>
          <Prose text={g.body} />
          {g.faq && <section className="narrow" style={{ marginTop: "3rem" }}><h2>Short answers</h2><Faq items={g.faq} /></section>}
          <div className="next-prev">{near.map((n) => <GuideCard key={n.slug} guide={n} />)}</div>
        </div>
      </div>
    </article>
  );
}

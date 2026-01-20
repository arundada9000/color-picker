import { GuideIndex } from "@/components/content/GuideIndex";
import { PageHead } from "@/components/site/PageHead";
import { guides } from "@/content/guides";
import { crumbs, JsonLd, pageMeta, personLd } from "@/lib/meta";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = pageMeta({ title: "Guides to color, with working parts", description: "Short guides to picking, mixing, naming and checking colors. Each one has a working tool inside, so you can try the idea while you read about it.", path: "/blog/", image: "guides" });
export default function Page() {
  return (
    <div className="wrap">
      <JsonLd data={[{ "@type": "Blog", name: `${SITE_NAME} guides`, url: `${SITE_URL}/blog/`, author: { "@id": personLd["@id"] }, blogPost: guides.map((g) => ({ "@type": "BlogPosting", headline: g.title, url: `${SITE_URL}/blog/${g.slug}/`, datePublished: g.published })) }, personLd, crumbs(["Guides", "/blog/"])]} />
      <PageHead title="Guides with working parts">Most of these have a tool inside. Move the sliders. It is quicker than reading.</PageHead>
      <GuideIndex guides={guides.map(({ slug, title, description, topic, colors, published, updated, minutes }) => ({ slug, title, description, topic, colors, published, updated, minutes }))} />
    </div>
  );
}

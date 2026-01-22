import Link from "next/link";
import { Prose } from "@/components/content/Prose";
import { PageHead } from "@/components/site/PageHead";
import { Blob } from "@/components/ui/Pan";
import { crumbs, JsonLd, pageMeta, personLd, siteLd } from "@/lib/meta";

export const metadata = pageMeta({ title: "About Halfpan", description: "A half pan is a small block of watercolor in a painter's tin. Why this color picker is named after one, why everything around your color is grey, and who made it.", path: "/about/", image: "about" });
const TEXT = `
## What a half pan is

Open a travel watercolor set and you find rows of small white trays, each with a block of dried paint. A whole one is called a pan. Most sets use half pans, because you can fit twice as many colors in your pocket.

You do not use them by looking at a menu. You touch the one you want, and it is on your brush. That is how I wanted a color picker to feel.

## Why everything else is grey

Your eye judges a color by what is around it. Put an orange on a blue page and it looks hotter than it is. Most design tools have a brand color, a tinted background and a gradient or two, and every one of them changes what you see.

So Halfpan has no color of its own. The page, the buttons and the panels are exact grey, with equal red, green and blue. The only color on the screen is the one you picked, and the buttons, the links and even the scrollbar wear it until you pick another.

## Why nothing is uploaded

A browser can open a picture and read its pixels without any help. Sending your photos to a server would be slower and would mean asking you to trust me. It is simpler not to have them.

## What it was before

Version 1 was called Chroma. I made it in an evening in January 2026 to see what AI tools could do. It worked, mostly, and it looked like a hundred other dark dashboards. A year later I came back, threw the old screen away and kept the idea.
`;
export default function Page() {
  return (
    <div className="wrap">
      <JsonLd data={[{ "@type": "AboutPage", name: "About Halfpan", mainEntity: { "@id": siteLd["@id"] } }, siteLd, personLd, crumbs(["About", "/about/"])]} />
      <PageHead title="Named after the smallest thing in the tin">Twelve of these fit in a coat pocket.</PageHead>
      <div className="share-tin about-tin">{["#f8dc1a", "#e8703a", "#e0334f", "#d6246e", "#7a3b9a", "#3c64cc", "#2a8fb0", "#1f8a7a", "#5b8723", "#a16939", "#5a3a2a", "#2b2b2b"].map((h) => <Blob key={h} hex={h} size="100%" />)}</div>
      <Prose text={TEXT} />
      <div className="acts" style={{ marginTop: "2.2rem" }}><Link href="/studio/" className="btn btn-paint">Open the studio</Link><Link href="/developer/" className="btn">Meet the developer</Link></div>
    </div>
  );
}

import Link from "next/link";
import { Trail } from "@/components/art/Trail";
import { Signature } from "@/components/art/Signature";
import { HomeHero } from "@/components/site/HomeHero";
import { MatchTeaser } from "@/components/site/MatchTeaser";
import { TakeIt } from "@/components/site/TakeIt";
import { Faq } from "@/components/site/Faq";
import { ContrastDemo, MixDemo, RampDemo } from "@/components/studio/demos";
import { GuideCard } from "@/components/content/GuideCard";
import { FAQ } from "@/content/faq";
import { guides } from "@/content/guides";
import { appLd, faqLd, JsonLd, pageMeta, personLd, siteLd } from "@/lib/meta";
import { AUTHOR_NAME, AUTHOR_SITE, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

const meta = pageMeta({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" });
export const metadata = { ...meta, title: { absolute: SITE_TITLE } };

const asked = [FAQ[0].items[0], FAQ[0].items[1], FAQ[0].items[4], FAQ[2].items[0], FAQ[2].items[1]];

export default function Home() {
  return (
    <>
      <JsonLd data={[siteLd, appLd, personLd, faqLd(asked)]} />
      <HomeHero />
      <Trail n={0} />

      <section className="wrap band split">
        <div>
          <h2 className="swell">Yellow and blue make green here</h2>
          <p className="lead">Most tools blend colors like light, and you get grey. Halfpan can also blend them like paint. Slide and watch both.</p>
        </div>
        <MixDemo />
      </section>

      <section className="band full">
        <div className="wrap">
          <h2 className="swell">One color, eleven shades</h2>
          <p className="lead">Made from whatever is on your brush right now. The steps look even because they are measured the way eyes work. Press one to copy it.</p>
        </div>
        <div className="wrap settle"><RampDemo /></div>
      </section>

      <div className="wrap band"><MatchTeaser /></div>

      <Trail n={1} />

      <section className="wrap band">
        <h2 className="swell">Check it before someone squints</h2>
        <p className="lead">Put text on a background and see if it passes the accessibility rules. When it fails, take the nearest shade that does not.</p>
        <ContrastDemo />
      </section>

      <section className="wrap band split flip">
        <TakeIt />
        <div>
          <h2 className="swell">Then take it with you</h2>
          <p className="lead">A tin goes out as CSS, a Tailwind theme, Sass, design tokens, or swatches for Photoshop, GIMP and Krita. You can also send the whole tin as a link.</p>
          <Link href="/blog/export-a-palette/" className="link">Which format do I need?</Link>
        </div>
      </section>

      <Trail n={2} />

      <section className="wrap band">
        <div className="head-row"><h2 className="swell">Read, and poke at things</h2><Link href="/blog/" className="link">All {guides.length} guides</Link></div>
        <ul className="guide-row">{guides.slice(0, 3).map((g) => <li key={g.slug}><GuideCard guide={g} /></li>)}</ul>
      </section>

      <section className="wrap band">
        <div className="maker">
          <Signature />
          <div>
            <h2 className="swell">Painted by {AUTHOR_NAME}</h2>
            <p className="lead">I’m a frontend developer and UI/UX designer in Kathmandu. Halfpan is mine from the logo to the sound a drop makes.</p>
            <div className="acts"><Link href="/developer/" className="btn btn-paint">Meet the developer</Link><a href={AUTHOR_SITE} target="_blank" rel="noopener me" className="btn">See my portfolio</a></div>
          </div>
        </div>
      </section>

      <section className="wrap band narrow">
        <h2 className="swell">People ask</h2>
        <Faq items={asked} />
        <p style={{ marginTop: "1.2rem" }}><Link href="/faq/" className="link">More answers</Link></p>
      </section>
    </>
  );
}

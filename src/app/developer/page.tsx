import Link from "next/link";
import type { CSSProperties } from "react";
import { Paper } from "@/components/site/Paper";
import { Brand } from "@/components/ui/Icon";
import { Blob } from "@/components/ui/Pan";
import { inkOn } from "@/lib/color";
import { crumbs, JsonLd, pageMeta, personLd } from "@/lib/meta";
import { AUTHOR_EMAIL, AUTHOR_HANDLE, AUTHOR_LINKS, AUTHOR_NAME, AUTHOR_SITE, REPO_URL, SITE_URL } from "@/lib/site";

export const metadata = pageMeta({ title: "Arun Neupane, the developer", description: "Arun Neupane is a frontend developer and UI/UX designer in Kathmandu, Nepal, and co-founder of Grooma and YourSarathi. He designed and built Halfpan.", path: "/developer/", image: "developer", type: "profile" });

const WORKS = [
  { name: "Grooma", what: "Booking and shop software for barbers in Nepal. Co-founder, frontend and design.", href: "https://groomabooking.online", hex: "#22395b" },
  { name: "YourSarathi", what: "Exam preparation with one app for each exam. Co-founder, frontend and design.", href: "https://yoursarathi.app", hex: "#c9301f" },
  { name: "Sajilo Sahayata", what: "Disaster reporting that works offline and falls back to SMS.", href: "https://deer-hack-sajilo-sahayata.vercel.app", hex: "#e8703a" },
  { name: "Easy Minesweeper", what: "Minesweeper that never needs a guess and explains every loss.", href: "https://easyminesweeper.vercel.app", hex: "#4a6fbe" },
  { name: "Easy Sorting", what: "Sorting algorithms you can watch, written without a single library.", href: "https://easysorting.netlify.app", hex: "#1f8a7a" },
];
export default function Page() {
  return (
    <div className="wrap">
      <JsonLd data={[{ "@type": "ProfilePage", name: `${AUTHOR_NAME}, the developer of Halfpan`, url: `${SITE_URL}/developer/`, mainEntity: { "@id": personLd["@id"] } }, personLd, crumbs(["Developer", "/developer/"])]} />
      <section className="dev-hero">
        <Paper />
        <div>
          <h1>{AUTHOR_NAME} painted this</h1>
          <p className="hero-sub">I’m a frontend developer and UI/UX designer from Butwal, now in Kirtipur, Kathmandu. I designed and built Halfpan, and painters sign their work.</p>
          <div className="acts"><a href={AUTHOR_SITE} target="_blank" rel="noopener me" className="btn btn-paint btn-l">See my portfolio</a><a href={`mailto:${AUTHOR_EMAIL}?subject=Halfpan`} className="btn btn-l">Write to me</a></div>
        </div>
      </section>

      <section className="band">
        <h2 className="swell">Dip into any of these</h2>
        <p className="lead">I am {AUTHOR_HANDLE} nearly everywhere.</p>
        <ul className="link-pans">{AUTHOR_LINKS.map((l) => <li key={l.id}><a href={l.href} target="_blank" rel="noopener me"><span className="pan" style={{ "--c": l.hex, color: inkOn(l.hex) } as CSSProperties}><Brand name={l.id} size={34} /></span>{l.label}</a></li>)}</ul>
      </section>

      <section className="band split">
        <div>
          <h2 className="swell">How I got here</h2>
          <p className="lead">I opened my first HTML course in 2023. Nobody handed me a path, so I built one commit by commit, usually well past midnight.</p>
        </div>
        <div className="facts">
          <div><h3>Now</h3><p>Co-founder of Grooma and YourSarathi, where I do the frontend and the design.</p></div>
          <div><h3>Before</h3><p>CTO and Lead Architect at Sajilo Digital until November 2026. I built a case management system for the Area Police Office in Butwal.</p></div>
          <div><h3>Teaching</h3><p>React and Git workshops with Code for Change Rupandehi, with all the material free on GitHub.</p></div>
          <div><h3>Prizes</h3><p>InnovateX National Hackathon, CodeOlympiad 2080 and the Girls in ICT coding competition. BSc. CSIT, 2026.</p></div>
        </div>
      </section>

      <section className="band">
        <h2 className="swell">Other things I made</h2>
        <ul className="works">{WORKS.map((w) => <li key={w.name}><a href={w.href} target="_blank" rel="noopener"><Blob hex={w.hex} size="2.8rem" /><span><b>{w.name}</b><small>{w.what}</small></span><span className="link">Visit</span></a></li>)}</ul>
      </section>

      <section className="band split">
        <div><h2 className="swell">How this one is made</h2><p className="lead">The <a href={REPO_URL} className="link" target="_blank" rel="noopener">source is on GitHub</a>, and the <Link href="/changelog/" className="link">release notes</Link> say what changed when.</p></div>
        <div className="facts">
          <div><h3>The color math</h3><p>Written by hand in TypeScript and tested against published reference values. No color library.</p></div>
          <div><h3>The sounds</h3><p>There are no audio files. Each drop is made in the browser, and a lighter color rings higher.</p></div>
          <div><h3>The pictures</h3><p>Phewa lake, the prayer flags, the garlands and the powders are all drawn in code.</p></div>
          <div><h3>The base</h3><p>Next.js and React, saved as plain files. There is no server to slow down or switch off.</p></div>
        </div>
      </section>
    </div>
  );
}

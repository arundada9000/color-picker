"use client";

/** Header, bottom navigation, water jar and footer. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { calm, flipTheme } from "@/lib/act";
import { harmony, lchHex, hexLch } from "@/lib/color";
import { feel } from "@/lib/feel";
import { AUTHOR_LINKS, AUTHOR_NAME, AUTHOR_SITE, PAGES, REPO_URL, SITE_NAME } from "@/lib/site";
import { useStore, useUi } from "@/lib/store";
import { Logo } from "../art/Logo";
import { Signature } from "../art/Signature";
import { Icon, type IconName } from "../ui/Icon";
import { Pan } from "../ui/Pan";

const on = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href)) || undefined;

export function Header() {
  const path = usePathname();
  return (
    <header className="lid">
      <div className="wrap">
        <Link href="/" className="brand"><Logo />{SITE_NAME}</Link>
        <nav aria-label="Main">
          {[["/studio/", "Studio"], ["/match/", "Match"], ["/blog/", "Guides"], ["/help/", "How to use"], ["/developer/", "Developer"]].map(([href, label]) => <Link key={href} href={href} aria-current={on(path, href) && "page"}>{label}</Link>)}
        </nav>
        <button type="button" className="ico" aria-label="Search" aria-keyshortcuts="Control+K" onClick={() => useUi.getState().find(true)}><Icon name="search" /></button>
        <button type="button" className="ico" aria-label="Switch between light and dark" aria-keyshortcuts="T" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); flipTheme(r.left + r.width / 2, r.top + r.height / 2); }}><Icon name="moon" /></button>
        <button type="button" className="ico" aria-label="More" onClick={() => useUi.getState().open("more")}><Icon name="more" /></button>
      </div>
    </header>
  );
}

const TABS: [string, string, IconName][] = [["/", "Home", "home"], ["/studio/", "Studio", "dropper"], ["/match/", "Match", "target"], ["/blog/", "Guides", "book"]];
export function BottomNav() {
  const path = usePathname();
  const more = !TABS.some(([href]) => on(path, href));
  return (
    <nav className="tray-nav" aria-label="Main, bottom">
      {TABS.map(([href, label, icon]) => <Link key={href} href={href} aria-current={on(path, href) && "page"} onClick={feel.tap}><span className="cell"><Icon name={icon} /></span>{label}</Link>)}
      <button type="button" aria-current={more ? "true" : undefined} onClick={() => useUi.getState().open("more")}><span className="cell"><Icon name="more" /></span>More</button>
    </nav>
  );
}

/** Back to top: the water darkens as you read, and the brush jumps out. */
export function Jar() {
  const ref = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const room = document.documentElement.scrollHeight - innerHeight;
      el.style.setProperty("--level", String(room > 0 ? Math.min(1, scrollY / room) : 0));
      el.toggleAttribute("data-show", scrollY > innerHeight * 0.9);
    };
    const ask = () => (frame ||= requestAnimationFrame(look));
    look();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [path]);
  if (path.startsWith("/studio")) return null;
  return (
    <button ref={ref} type="button" className="jar" aria-label="Back to the top" title="Back to the top" onClick={() => { feel.stroke(); window.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }); }}>
      <svg viewBox="0 0 56 84" aria-hidden>
        <g className="stick"><path d="M25 60 40 4l5 1.500L31 62z" fill="#222" stroke="#fff" strokeWidth="1" /><path d="M24 62l8 2-2 8c-1 3-5 5-7 7 0-4-1-8 0-11z" fill="var(--paint)" /></g>
        <path className="water" d="M8 34h40l-3 41a5 5 0 0 1-5 4H16a5 5 0 0 1-5-4z" fill="var(--paint)" opacity=".72" />
        <path d="M5 26h46l-4 50a6 6 0 0 1-6 5H15a6 6 0 0 1-6-5z" fill="#fff" fillOpacity=".28" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 36l2 30" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      </svg>
    </button>
  );
}

/** Painters sign the corner. This one is in the margin of every page. */
export function Signed() {
  const path = usePathname();
  if (path.startsWith("/developer")) return null;
  return (
    <Link href="/developer/" className="signed" aria-label={`Made by ${AUTHOR_NAME}. Meet the developer.`}>
      <Signature />
      <span>by {AUTHOR_NAME}</span>
    </Link>
  );
}

export function Footer() {
  const paint = useStore((s) => s.paint);
  const base = hexLch(paint);
  const pans = [lchHex({ ...base, l: 0.9, c: base.c * 0.35 }), ...harmony(paint, [-60, -30]), paint, ...harmony(paint, [30, 60, 180])];
  const col = (title: string, hrefs: string[]) => (
    <div>
      <h2>{title}</h2>
      <ul>{PAGES.filter((p) => hrefs.includes(p.href)).map((p) => <li key={p.href}><Link href={p.href}>{p.label}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="foot">
      <div className="foot-pans" role="group" aria-label="Colors near the one in hand">{pans.map((h, i) => <Pan key={i} hex={h} on={undefined} />)}</div>
      <div className="wrap">
        <div className="cols">
          <div>
            <Link href="/" className="brand"><Logo />{SITE_NAME}</Link>
            <p style={{ marginTop: "0.9rem", color: "#cdcdcd", maxWidth: "34ch" }}>A tin of every color you have picked up so far. Your pictures stay with you.</p>
          </div>
          {col("Use it", ["/studio/", "/match/", "/blog/", "/help/", "/faq/"])}
          {col("Behind it", ["/about/", "/developer/", "/changelog/", "/contact/", "/privacy/", "/terms/"])}
          <div>
            <h2>{AUTHOR_NAME}</h2>
            <ul>{AUTHOR_LINKS.slice(0, 6).map((l) => <li key={l.id}><a href={l.href} target="_blank" rel="noopener me">{l.label}</a></li>)}</ul>
          </div>
        </div>
        <Link href="/developer/" className="foot-mark" aria-label={`Painted by ${AUTHOR_NAME}. Meet the developer.`}>
          <Signature />
          <span><b className="display">{AUTHOR_NAME}</b>Designed it, drew it and built it. <em>Meet the developer</em></span>
        </Link>
        <p className="foot-sign"><span>Copyright 2026 to 2027 <a href={AUTHOR_SITE} target="_blank" rel="noopener me">{AUTHOR_NAME}</a>, Kathmandu, Nepal.</span><a href={REPO_URL} target="_blank" rel="noopener">Source on GitHub</a></p>
      </div>
    </footer>
  );
}

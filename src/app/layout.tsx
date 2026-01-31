import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";
import "@/styles/studio.css";
import "@/styles/pages.css";
import "@/styles/motion.css";
import { Runtime } from "@/components/shell/Runtime";
import { BottomNav, Footer, Header, Jar, Signed } from "@/components/site/Chrome";
import { guides } from "@/content/guides";
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

const display = localFont({ src: "../../node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2", variable: "--font-display", weight: "100 900", declarations: [{ prop: "font-stretch", value: "50% 150%" }], display: "swap" });
const body = localFont({ src: "../../node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2", variable: "--font-body", weight: "200 800", display: "swap" });
const mono = localFont({ src: "../../node_modules/@fontsource-variable/atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2", variable: "--font-mono", weight: "200 800", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME, url: `${SITE_URL}/developer/` }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  category: "design",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  verification: { google: "y_iQncnrIS7Nycs-SFAgvF9aPPyozMkTeJhrDnmS2R0" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} guides` }] } },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#161616" };

/* Your last paint and theme, before the first frame. */
const early = `try{var l=JSON.parse(localStorage.getItem("halfpan-look")||"null"),d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)").matches;d.dataset.theme=l&&l.a!=="auto"?(l.a==="dark"?"dark":"light"):m?"dark":"light";if(l&&/^#[0-9a-f]{6}$/.test(l.p)){var s=d.style,h=/^#[0-9a-f]{6}$/;s.setProperty("--paint",l.p);h.test(l.i)&&s.setProperty("--paint-ink",l.i);h.test(l.l)&&s.setProperty("--pt-light",l.l);h.test(l.d)&&s.setProperty("--pt-dark",l.d)}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <a href="#main" className="skip">Skip to the page</a>
        <Header />
        <Runtime guides={guides.map(({ slug, title }) => ({ slug, title }))}>
          <main id="main" tabIndex={-1}>{children}</main>
        </Runtime>
        <Footer />
        <Jar />
        <Signed />
        <BottomNav />
      </body>
    </html>
  );
}

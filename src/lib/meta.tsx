/** Page metadata and structured data, built one way for every page. */

import type { Metadata } from "next";
import { AUTHOR_HANDLE, AUTHOR_LINKS, AUTHOR_NAME, AUTHOR_SITE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SITE_VERSION } from "./site";

type Info = { title: string; description: string; path: string; image?: string; type?: "website" | "article" | "profile"; published?: string; modified?: string };

export function pageMeta({ title, description, path, image, type = "website", published, modified }: Info): Metadata {
  const img = { url: image ? `/og/${image}.png` : "/og.png", width: 1200, height: 630, alt: title };
  return {
    // No need to say the name twice.
    title: title.includes(SITE_NAME) ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, title, description, siteName: SITE_NAME, locale: "en_US", images: [img], ...(type === "article" ? { publishedTime: published, modifiedTime: modified, authors: [`${SITE_URL}/developer/`] } : {}) } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title, description, images: [img.url], creator: "@arundada9000" },
  };
}

export function JsonLd({ data }: { data: object[] }) {
  // `<` is escaped so that article text can never close the script element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c") }} />;
}

export const personLd = {
  "@type": "Person",
  // The id the portfolio uses, so search engines see one person and not two.
  "@id": `${AUTHOR_SITE}#person`,
  name: AUTHOR_NAME,
  alternateName: AUTHOR_HANDLE,
  url: AUTHOR_SITE,
  mainEntityOfPage: `${SITE_URL}/developer/`,
  jobTitle: "Frontend Developer and UI/UX Designer",
  address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
  sameAs: AUTHOR_LINKS.map((l) => l.href),
};

export const siteLd = { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, alternateName: ["Halfpan Color Picker", "easycolorpicker.vercel.app"], url: `${SITE_URL}/`, description: SITE_DESCRIPTION, inLanguage: "en", publisher: { "@id": personLd["@id"] } };

export const appLd = {
  "@type": "WebApplication",
  "@id": `${SITE_URL}/#app`,
  name: SITE_NAME,
  url: `${SITE_URL}/studio/`,
  description: SITE_DESCRIPTION,
  image: `${SITE_URL}/og.png`,
  screenshot: `${SITE_URL}/screens/studio-wide.png`,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  softwareVersion: SITE_VERSION,
  isAccessibleForFree: true,
  inLanguage: "en",
  featureList: ["Pick a color from any pixel of a picture", "Extract a palette from a picture", "Pick from the screen in Chrome, Edge and Opera", "HEX, RGB, HSL, OKLCH, HSV and CMYK codes", "Mix colors like paint or like light", "Eleven step shade scales", "WCAG contrast check with a nearest passing shade", "Color blindness simulation", "Export to CSS, Tailwind, Sass, design tokens, GIMP and Adobe swatches", "Works offline"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@id": personLd["@id"] },
};

export const crumbs = (...trail: [name: string, path: string][]) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })) });
export const faqLd = (items: { q: string; a: string }[]) => ({ "@type": "FAQPage", mainEntity: items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";
import { PAGES, SITE_UPDATED, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: SITE_UPDATED, images: [`${SITE_URL}/og.png`] },
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p.href}`, lastModified: SITE_UPDATED })),
    ...guides.map((g) => ({ url: `${SITE_URL}/blog/${g.slug}/`, lastModified: g.updated, images: [`${SITE_URL}/og/guide-${g.slug}.png`] })),
  ];
}

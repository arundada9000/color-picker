import { guides } from "@/content/guides";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${SITE_NAME} guides</title><link>${SITE_URL}/blog/</link><description>Color, explained with things you can touch.</description><language>en</language><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${guides.map((g) => `<item><title>${esc(g.title)}</title><link>${SITE_URL}/blog/${g.slug}/</link><guid>${SITE_URL}/blog/${g.slug}/</guid><dc:creator>${AUTHOR_NAME}</dc:creator><pubDate>${new Date(g.published).toUTCString()}</pubDate><description>${esc(g.description)}</description></item>`).join("\n")}
</channel></rss>
`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }
  );

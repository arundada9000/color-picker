/**
 * Reads every page of the export and fails on: broken links or files, repeated
 * or missing titles and descriptions, a wrong canonical address, no h1 or
 * several, invalid structured data, and share pictures that do not exist.
 *
 *   npm run build && npm run check
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
const SITE = "https://easycolorpicker.vercel.app";
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === "index.html" ? [join(dir, e.name)] : []));
const problems = [];
const seen = { title: new Map(), description: new Map() };
const plain = (s) => s?.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

const files = walk(OUT).filter((f) => !/[\\/](_not-found|404)[\\/]/.test(f));
const pages = new Map(files.map((f) => [`/${f.slice(OUT.length + 1).replaceAll("\\", "/").replace("index.html", "")}`, readFileSync(f, "utf8")]));

const reaches = (href, from) => {
  const url = new URL(plain(href), `${SITE}${from}`);
  if (url.origin !== SITE) return true;
  const path = decodeURIComponent(url.pathname);
  const file = join(OUT, path);
  if (path.endsWith("/")) {
    if (!pages.has(path)) return false;
    return !url.hash || pages.get(path).includes(`id="${url.hash.slice(1)}"`);
  }
  return existsSync(file) && statSync(file).isFile();
};

for (const [path, html] of pages) {
  const bad = (what) => problems.push(`${path}  ${what}`);
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
  const meta = (name) => plain(html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1]);
  const title = plain(html.match(/<title>([^<]*)<\/title>/)?.[1]);
  const hidden = /noindex/.test(meta("robots") ?? "");
  if (!title) bad("no title");
  else {
    if (seen.title.has(title)) bad(`same title as ${seen.title.get(title)}`);
    seen.title.set(title, path);
    if ((title.match(/Halfpan/g) ?? []).length > 1) bad(`site name twice: ${title}`);
  }
  if (!hidden) {
    const description = meta("description");
    if (!description) bad("no description");
    else if (seen.description.has(description)) bad(`same description as ${seen.description.get(description)}`);
    seen.description.set(description, path);
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (canonical !== `${SITE}${path}`.replace(/\/$/, path === "/" ? "" : "/") && canonical !== `${SITE}${path}`) bad(`canonical is ${canonical}`);
    const image = meta("og:image");
    if (!image || !existsSync(join(OUT, new URL(image).pathname))) bad(`share picture missing: ${image}`);
  }
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) bad(`${h1} h1 elements`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch {
      bad("structured data does not parse");
    }
  }
  for (const [, , href] of body.matchAll(/<(a|link|img|script)[^>]*?(?:href|src)="([^"]+)"/g)) if (!/^(https?:|mailto:|data:|#)/.test(href) || href.startsWith(SITE)) if (!reaches(href, path)) bad(`dead link: ${href}`);
  for (const [, id] of body.matchAll(/href="#([^"]+)"/g)) if (!body.includes(`id="${id}"`)) bad(`dead anchor: #${id}`);
}

const manifest = JSON.parse(readFileSync(join(OUT, "manifest.webmanifest"), "utf8"));
for (const { src } of [...manifest.icons, ...manifest.screenshots]) if (!existsSync(join(OUT, src))) problems.push(`manifest  missing ${src}`);
for (const [, url] of readFileSync(join(OUT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]*)<\/loc>/g)) if (!pages.has(new URL(url).pathname)) problems.push(`sitemap  no page for ${url}`);

console.log(problems.length ? problems.join("\n") : `${pages.size} pages, no problems`);
process.exit(problems.length ? 1 : 0);

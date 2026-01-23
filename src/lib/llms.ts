/** Plain text versions of the site for answer engines. Built from the same
 *  content as the pages, so the two cannot disagree. */

import { GESTURES, KEYS } from "@/content/controls";
import { FAQ } from "@/content/faq";
import { guides } from "@/content/guides";
import { HELP } from "@/content/help";
import { LOOKS, MAX_DROPS, WIN } from "./match";
import { AUTHOR_LINKS, AUTHOR_NAME, PAGES, REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_UPDATED, SITE_URL } from "./site";
import { EXPORTS, MAX_PANS, MAX_TINS } from "./tins";

const plain = (t: string) => t.trim().replace(/^:::\w+\n*/gm, "").replace(/\]\(\//g, `](${SITE_URL}/`);

export const llmsIndex = () => `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Made by ${AUTHOR_NAME} (${SITE_URL}/developer/), a frontend developer and UI/UX designer in Kathmandu, Nepal. Free, no account, no ads, no upload. Last updated ${SITE_UPDATED}.

## Facts

- Pictures are read in the browser and never uploaded.
- Codes: HEX, RGB, HSL, OKLCH, HSV, CMYK, and the nearest CSS name.
- Finds 3 to 12 main colors in a picture. Every one is a color that is really in it.
- Zooms up to 40 times and samples 1, 3, 5 or 11 pixels.
- A tin (palette) holds ${MAX_PANS} colors. Up to ${MAX_TINS} tins are kept in the browser.
- Exports: ${EXPORTS.map((e) => `${e.label} (.${e.ext})`).join(", ")}.
- Picking from the whole screen works in Chrome, Edge and Opera on computers.
- Match the Pan is a daily color mixing game: five pots, ${MAX_DROPS} drops, ${LOOKS} looks, ${WIN}% counts as a match.
- Works offline after one visit and can be installed.
- Formerly called Chroma (version 1, January 2026).

## Pages

${PAGES.map((p) => `- [${p.label}](${SITE_URL}${p.href}): ${p.hint}`).join("\n")}

## Guides

${guides.map((g) => `- [${g.title}](${SITE_URL}/blog/${g.slug}/): ${g.description}`).join("\n")}

## More

- [Everything as one text file](${SITE_URL}/llms-full.txt)
- [Source code](${REPO_URL})
${AUTHOR_LINKS.map((l) => `- [${AUTHOR_NAME} on ${l.label}](${l.href})`).join("\n")}
`;

export const llmsFull = () => `${llmsIndex()}
# How to use ${SITE_NAME}

${HELP.map((h) => `## ${h.title}\n\n${plain(h.body)}`).join("\n\n")}

## Gestures

${GESTURES.map((g) => `- ${g.keys.join(", ")}: ${g.does}`).join("\n")}

## Keys

${KEYS.flatMap((k) => k.rows.map((r) => `- ${k.title}, ${r.keys.join(" ")}: ${r.does}`)).join("\n")}

# Questions and answers

${FAQ.flatMap((g) => g.items).map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}

${guides.map((g) => `# ${g.title}\n\n${SITE_URL}/blog/${g.slug}/ (updated ${g.updated})\n\n${plain(g.body)}${g.faq ? `\n\n${g.faq.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}` : ""}`).join("\n\n---\n\n")}
`;

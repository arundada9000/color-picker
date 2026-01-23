/**
 * Draws everything that is a picture file. No stock images are used.
 *
 *   npm run art samples   four painted scenes for the easel
 *   npm run art icons     app icons and the favicon
 *   npm run art og        one share picture per page, read from the build
 *
 * With no name it does all three. "og" needs `npm run build` first.
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public");
const want = process.argv[2];
const does = (name) => !want || want === name;
for (const d of ["samples", "og", "screens"]) mkdirSync(join(PUBLIC, d), { recursive: true });

/* --------------------------------- samples -------------------------------- */

function dice(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** Paper grain and soft, uneven edges, so that shapes look brushed on. */
const defs = `<filter id="edge" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .7" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 0 0 0 -.36"/></filter>
<filter id="wash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0035 .011" numOctaves="4" seed="21"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.5 0 0 0 -.62"/></filter>`;
const scene = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs>${defs}</defs>${body}<rect width="1200" height="800" filter="url(#wash)" opacity=".28"/><rect width="1200" height="800" filter="url(#grain)" opacity=".34"/></svg>`;
const ridge = (r, y, rough, step = 60) => {
  let d = `M-40 840V${y}`;
  for (let x = -40; x <= 1240; x += step) d += `L${x} ${(y + (r() - 0.5) * rough).toFixed(0)}`;
  return `${d}V840z`;
};

function phewa() {
  const r = dice(11);
  const sky = `<linearGradient id="s" x2="0" y2="1"><stop stop-color="#7fa3c4"/><stop offset=".55" stop-color="#f1cfae"/><stop offset="1" stop-color="#f4a77d"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop stop-color="#eeb48f"/><stop offset=".4" stop-color="#8fb0bd"/><stop offset="1" stop-color="#2d5572"/></linearGradient>`;
  const peak = `<g filter="url(#edge)"><path d="M180 430 420 250l60 40 130-170 46 62 40-20 140 190 70-30 200 130v60H180z" fill="#8fa3bd"/><path d="M610 120l46 62 40-20 88 120-60-22-40 44-36-56-60 50-30-50-44 40z" fill="#fdf6ee"/><path d="M420 250l60 40 20-26 6 60-50-16-50 40-40 2z" fill="#f6e4d6"/></g>`;
  const hills = [["#6f8ba0", 420, 60], ["#4c7077", 455, 50], ["#2f5548", 490, 46]].map(([c, y, k]) => `<path d="${ridge(r, y, k)}" fill="${c}" filter="url(#edge)"/>`).join("");
  let water = `<rect y="505" width="1200" height="300" fill="url(#w)"/>`;
  for (let i = 0; i < 70; i++) { const y = 515 + r() ** 1.3 * 275; water += `<path d="M${r() * 1200} ${y}h${30 + r() * 190}" stroke="${pick(r, ["#f7dcc2", "#5b8aa0", "#dd9f83", "#27485f"])}" stroke-width="${1.5 + (y - 505) / 50}" stroke-linecap="round" opacity=".5"/>`; }
  const boat = (x, y, k, c, c2) => `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#edge)"><path d="M-130 0q130 34 260 0l-34 46H-92z" fill="${c}"/><path d="M-118 8q118 30 236 0l-6 11q-112 26-224 0z" fill="${c2}"/><path d="M-96 54h190l-30 26h-130z" fill="#1d3a4f" opacity=".45"/></g>`;
  return scene(`<defs>${sky}</defs><rect width="1200" height="520" fill="url(#s)"/><circle cx="905" cy="330" r="44" fill="#fff3d8"/>${peak}${hills}${water}${boat(330, 640, 1.15, "#c5302a", "#f3b929")}${boat(770, 590, 0.75, "#1e6fa8", "#f4ede0")}${boat(985, 690, 1.25, "#e7b21f", "#1d7c5a")}`);
}

function flags() {
  const r = dice(5);
  const five = ["#1f63b4", "#f5f1e6", "#cf2b25", "#1f8a4c", "#f4c21d"];
  let out = `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2f6fae"/><stop offset="1" stop-color="#bcd9e6"/></linearGradient></defs><rect width="1200" height="800" fill="url(#s)"/><g filter="url(#edge)"><path d="M-20 650 210 470l90 50 190-210 120 130 100-60 210 210 130-70 200 140v200H-20z" fill="#8ba4b6"/><path d="M490 310l120 130-50-10-34 40-40-50-50 44-40-40z" fill="#fbfbf8"/></g><path d="${ridge(r, 690, 40)}" fill="#76634a" filter="url(#edge)"/><path d="${ridge(r, 742, 30)}" fill="#4c4534" filter="url(#edge)"/>`;
  const line = (x0, y0, x1, y1, sag, n, k) => {
    const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
    out += `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" fill="none" stroke="#3a3128" stroke-width="3"/><g filter="url(#edge)">`;
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.5) / n);
      const [w, h, t] = [62 * k, 74 * k, (r() - 0.5) * 26];
      out += `<g transform="translate(${x} ${y}) rotate(${t})"><path d="M${-w / 2} 0h${w}q${8 * r()} ${h / 2} ${-4 + 12 * r()} ${h}q${-w / 2} ${-14 * r()} ${-w} 0q${-10 * r()} ${-h / 2} 0 ${-h}z" fill="${five[i % 5]}"/>${[0.3, 0.45, 0.6, 0.75].map((f) => `<path d="M${-w * 0.3} ${h * f}h${w * 0.58}" stroke="#2a2a2a" stroke-width="${2.2 * k}" opacity=".32"/>`).join("")}</g>`;
    }
    out += "</g>";
  };
  line(-60, 60, 1260, 20, 90, 17, 0.8);
  line(-60, 250, 1260, 90, 130, 14, 1.15);
  line(-90, 520, 1290, 260, 120, 11, 1.6);
  return scene(out);
}

function marigold() {
  const r = dice(8);
  let out = `<rect width="1200" height="800" fill="#5a1f24"/>`;
  for (let i = 0; i < 26; i++) out += `<path d="M${r() * 1200} -20q${(r() - 0.5) * 120} 420 ${(r() - 0.5) * 60} 860" stroke="${pick(r, ["#6d2a2a", "#45161c", "#7c3530"])}" stroke-width="${20 + r() * 40}" fill="none" opacity=".5"/>`;
  const flower = (x, y, s, hue) => {
    const [dark, mid, light] = hue;
    let f = `<circle cx="${x}" cy="${y}" r="${s}" fill="${dark}"/>`;
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 11 - ring * 2; i++) { const a = (i / (11 - ring * 2)) * 6.283 + ring + r() * 0.3; const d = s * (0.78 - ring * 0.27); f += `<ellipse cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d}" rx="${s * 0.34}" ry="${s * 0.22}" transform="rotate(${(a * 180) / Math.PI + 90} ${x + Math.cos(a) * d} ${y + Math.sin(a) * d})" fill="${ring === 2 ? light : pick(r, [mid, mid, light])}"/>`; }
    return f;
  };
  const orange = ["#c9540c", "#f08a12", "#fbb13a"];
  const yellow = ["#d99a08", "#f7c51e", "#ffe169"];
  for (let c = 0; c < 9; c++) {
    const x = 40 + c * 140 + (r() - 0.5) * 20;
    const hue = c % 3 === 1 ? yellow : orange;
    const end = 500 + r() * 300;
    for (let y = -20; y < end; y += 74) { if (r() < 0.24) out += `<path d="M${x - 50} ${y + 30}q50-44 100 0q-50 40-100 0z" fill="#2f6b34"/>`; out += flower(x + (r() - 0.5) * 12, y, 47, r() < 0.12 ? [hue === orange ? yellow : orange][0] : hue); }
    out += `<path d="M${x - 7} ${end}h14l9 62h-32z" fill="#b71f3a"/>`;
  }
  return scene(out);
}

function powder() {
  const r = dice(31);
  const heaps = [["#d81b72", "#f0579b"], ["#f2b90c", "#ffdb57"], ["#1a8f4f", "#4cc07f"], ["#1f56c0", "#5b8cea"], ["#e4481b", "#ff8350"], ["#7a2fa8", "#aa66d2"], ["#0f9aa8", "#55cbd3"], ["#c41f2c", "#ef5a5c"]];
  let out = `<rect width="1200" height="800" fill="#b9895c"/>`;
  for (let i = 0; i < 9; i++) out += `<path d="M0 ${i * 100 + 4}h1200" stroke="#8d6239" stroke-width="5" opacity=".6"/>`;
  heaps.forEach(([c, l], i) => {
    const x = 165 + (i % 4) * 290;
    const y = 225 + Math.floor(i / 4) * 370;
    out += `<g filter="url(#edge)"><ellipse cx="${x + 10}" cy="${y + 22}" rx="146" ry="150" fill="#4a3018" opacity=".4"/><circle cx="${x}" cy="${y}" r="141" fill="#d9dcdd"/><circle cx="${x}" cy="${y}" r="126" fill="#a3a8ab"/><circle cx="${x}" cy="${y}" r="117" fill="${c}"/><path d="M${x - 84} ${y + 26}q30-128 92-112q66 12 74 92q-50-58-90-48q-46 8-76 68z" fill="${l}"/></g>`;
    for (let k = 0; k < 110; k++) { const a = r() * 6.283; const d = 90 + r() ** 2 * 120; out += `<circle cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d}" r="${1 + r() * 4}" fill="${pick(r, [c, l])}"/>`; }
  });
  return scene(out);
}

if (does("samples"))
  await Promise.all(Object.entries({ phewa, flags, marigold, powder }).map(async ([name, draw]) => {
    const png = await sharp(Buffer.from(draw())).png().toBuffer();
    await sharp(png).webp({ quality: 82 }).toFile(join(PUBLIC, "samples", `${name}.webp`));
    await sharp(png).resize(360).webp({ quality: 76 }).toFile(join(PUBLIC, "samples", `${name}-s.webp`));
  }));

/* ---------------------------------- icons --------------------------------- */

const pan = `<rect x="2" y="2" width="44" height="44" rx="12" fill="#f6f6f6"/><rect x="7" y="7" width="34" height="34" rx="8" fill="#c9c9c9"/><path fill="#d6246e" d="M15 7h18a8 8 0 0 1 8 8v8.500c-5 5.500-9.500 1.500-15 5.500S16 37 7 32.500V15a8 8 0 0 1 8-8z"/><path d="M13 12.500c2-2 5-2 9-2" stroke="#fff" stroke-opacity=".65" stroke-width="2.600" stroke-linecap="round" fill="none"/>`;
const bare = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${pan}</svg>`;
const tile = (rx, k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#161616"/><g transform="translate(32 32) scale(${k}) translate(-24 -24)">${pan}</g></svg>`;
const mono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#fff" fill-rule="evenodd" d="M14 2h20a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12H14A12 12 0 0 1 2 34V14A12 12 0 0 1 14 2zm1 5a8 8 0 0 0-8 8v17.500C16 37 20.500 33 26 29s10 0 15-5.500V15a8 8 0 0 0-8-8z"/></svg>`;
const raster = (svg, size) => sharp(Buffer.from(svg), { density: 900 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let at = head.length;
  images.forEach(({ size, png }, i) => {
    const o = 6 + 16 * i;
    head[o] = head[o + 1] = size;
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(png.length, o + 8);
    head.writeUInt32LE(at, o + 12);
    at += png.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.png)]);
}
if (does("icons")) {
  writeFileSync(join(PUBLIC, "icon.svg"), bare);
  writeFileSync(join(PUBLIC, "icon-mono.svg"), mono);
  await Promise.all([["icon-192.png", tile(15, 0.98), 192], ["icon-512.png", tile(15, 0.98), 512], ["icon-maskable-192.png", tile(0, 0.8), 192], ["icon-maskable-512.png", tile(0, 0.8), 512], ["apple-touch-icon.png", tile(0, 0.98), 180], ["badge.png", mono, 96]].map(async ([name, svg, size]) => writeFileSync(join(PUBLIC, name), await raster(svg, size))));
  writeFileSync(join(PUBLIC, "favicon.ico"), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await raster(bare, size) })))));
}

/* ------------------------------ share pictures ---------------------------- */

if (does("og")) {
  const { chromium } = await import("playwright");
  const { serve } = await import("./serve.mjs");
  const OUT = join(ROOT, "out");
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === "index.html" ? [join(dir, e.name)] : []));
  const tag = (html, name) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1].replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
  const house = ["#22395b", "#1f8a7a", "#f0b51c", "#e8703a", "#d6246e", "#7a3b9a"];
  const jobs = new Map();
  for (const f of walk(OUT)) {
    const html = readFileSync(f, "utf8");
    const image = tag(html, "og:image");
    if (!image) continue;
    const strip = html.match(/class="article-strip"[\s\S]*?<\/div>/)?.[0].match(/#[0-9a-f]{6}/g);
    jobs.set(new URL(image).pathname, { title: tag(html, "og:title"), colors: [...new Set(strip ?? house)].slice(0, 6) });
  }
  const server = await serve(4190);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto("http://localhost:4190/offline/");
  await page.evaluate(() => document.fonts.load(`800 80px ${getComputedStyle(document.querySelector("h1")).fontFamily}`));
  for (const [file, { title, colors }] of jobs) {
    await page.evaluate(({ title, colors, icon }) => {
      const size = title.length > 46 ? 66 : title.length > 28 ? 80 : 98;
      document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:99;background:#161616;display:flex;flex-direction:column">
        <div style="flex:1;margin:34px 34px 0;border-radius:34px 34px 0 0;background:#f4f4f4;color:#161616;padding:46px 54px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="font:820 ${size}px/1 var(--display);font-stretch:118%;letter-spacing:-.03em;text-wrap:balance"></div>
          <div style="display:flex;align-items:center;gap:18px;font:820 34px/1 var(--display);font-stretch:118%"><span style="width:58px">${icon}</span>Halfpan<span style="margin-left:auto;text-align:right;font:500 25px/1.35 var(--body);color:#4d4d4d">by Arun Neupane<br>easycolorpicker.vercel.app</span></div>
        </div>
        <div style="display:flex;gap:20px;padding:24px 34px 30px">${colors.map((c) => `<span class="pan" style="--c:${c};--s:auto;flex:1;aspect-ratio:auto;height:126px;--rim:#fff;border-radius:26px"></span>`).join("")}</div></div>`;
      document.body.querySelector("div div div").textContent = title;
    }, { title, colors, icon: bare });
    await sharp(await page.screenshot()).png({ palette: true, quality: 92 }).toFile(join(PUBLIC, file));
  }
  await browser.close();
  server.close();
  console.log(`${jobs.size} share pictures`);
}

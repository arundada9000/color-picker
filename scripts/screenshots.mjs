/**
 * Takes the pictures used in the README, the docs and the install prompt.
 *
 *   npm run build && npm run screens
 */

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";
import { serve } from "./serve.mjs";

const OUT = join(import.meta.dirname, "..", "public", "screens");
mkdirSync(OUT, { recursive: true });
const PORT = 4188;
const SITE = `http://localhost:${PORT}`;
const TIN = [["#22395b", "Night water"], ["#8fa3bd", "Snow shade"], ["#f1cfae", "First light"], ["#f4a77d", ""], ["#c5302a", "Boat"], ["#e7b21f", "Oars"], ["#2f5548", "Hills"]];
const saved = { paint: "#c5302a", recent: ["#c5302a", "#f4a77d", "#2f5548", "#e7b21f", "#8fa3bd"], tins: [{ id: "a", name: "Phewa, early", made: 1, pans: TIN.map(([hex, name], i) => ({ id: `p${i}`, hex, ...(name ? { name } : {}) })) }], tin: "a", toured: true };
const pick = async (p) => {
  await p.locator(".samples button").first().click();
  await p.locator(".found-pans .pan").first().waitFor();
  const r = await p.locator(".easel-art").boundingBox();
  await p.mouse.move(r.x + r.width * 0.56, r.y + r.height * 0.745);
};
const WIDE = { viewport: { width: 1280, height: 800 } };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const shots = [
  ["home-wide", "/", WIDE],
  ["studio-wide", "/studio/", WIDE, pick],
  ["studio-dark", "/studio/?view=check", { ...WIDE, colorScheme: "dark" }],
  ["mix-wide", "/studio/?view=mixer", WIDE],
  ["guides-wide", "/blog/", WIDE],
  ["developer-wide", "/developer/", WIDE, (p) => p.waitForTimeout(2500)],
  ["studio-phone", "/studio/", PHONE, async (p) => { await pick(p); await p.waitForTimeout(300); }],
  ["shades-phone", "/studio/?view=shades", PHONE],
  ["match-phone", "/match/", PHONE, async (p) => { for (const n of ["Lemon", "Cobalt", "White"]) await p.getByLabel(new RegExp(`Add a drop of ${n}`)).click(); await p.getByRole("button", { name: "Hold it up" }).click(); await p.waitForTimeout(900); }],
];
const server = await serve(PORT);
const browser = await chromium.launch();
await Promise.all(shots.map(async ([name, path, options, act]) => {
  const c = await browser.newContext({ serviceWorkers: "block", ...options });
  await c.addInitScript((s) => localStorage.setItem("halfpan", s), JSON.stringify(saved));
  const p = await c.newPage();
  await p.goto(`${SITE}${path}`);
  await p.waitForTimeout(1800);
  await act?.(p);
  await p.waitForTimeout(600);
  await sharp(await p.screenshot()).png({ palette: true, quality: 90 }).toFile(join(OUT, `${name}.png`));
  await c.close();
}));
await browser.close();
server.close();
console.log(`${shots.length} screenshots`);

/**
 * Uses the built site in a real browser, the way a person would.
 *
 *   npm run build && npm run smoke
 *   npm run smoke phone       only the groups whose name contains "phone"
 *
 * Groups run side by side, each with its own storage.
 */

import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const PORT = 4300 + (process.pid % 200);
const SITE = `http://localhost:${PORT}`;
const only = process.argv[2];
const server = await serve(PORT);
const browser = await chromium.launch();
const failed = [];
let passed = 0;

const DESK = { viewport: { width: 1366, height: 820 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const groups = [];
const group = (name, options, run) => groups.push({ name, options, run });
const need = (ok, what) => {
  if (!ok) throw new Error(what);
};
const same = (a, b, what) => need(JSON.stringify(a) === JSON.stringify(b), `${what}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const saved = (page) => page.evaluate(() => new Promise((r) => setTimeout(() => r(JSON.parse(localStorage.getItem("halfpan") ?? "{}")), 500)));
const pans = (page) => page.locator(".tin-pans [data-pan] .pan");
const sample = async (page) => {
  await page.locator(".samples button").first().click();
  await page.locator(".studio .easel-view canvas").first().waitFor();
  await page.locator(".found-pans .pan").first().waitFor();
};
/** Looks again until it is true. Slow machines deliver input late. */
const until = async (test, what, ms = 4000) => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((ok) => setTimeout(ok, 80))) if (await test()) return;
  need(false, typeof what === "function" ? what() : what);
};
/** Waits for something to stop moving and gives back where it is. */
const resting = async (at) => {
  for (let was = ""; ; await new Promise((ok) => setTimeout(ok, 120))) {
    const r = await at.boundingBox();
    if (JSON.stringify(r) === was) return r;
    was = JSON.stringify(r);
  }
};
const clip = (page) => page.evaluate(() => navigator.clipboard.readText());

group("desktop studio", DESK, async (page, it) => {
  await page.goto(`${SITE}/studio/`);
  await it("opens a sample and finds its colors", async () => {
    await sample(page);
    need((await page.locator(".found-pans .pan").count()) >= 4, "too few colors found");
  });
  await it("picks the exact pixel under the pointer", async () => {
    const r = await resting(page.locator(".easel-art"));
    await page.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.9);
    await page.mouse.click(r.x + r.width * 0.5, r.y + r.height * 0.9);
    const want = await page.evaluate(() => {
      const c = document.querySelector(".easel-art canvas");
      const d = c.getContext("2d").getImageData(Math.floor(c.width * 0.5), Math.floor(c.height * 0.9), 1, 1).data;
      return [d[0], d[1], d[2]];
    });
    let got;
    await until(async () => {
      const { paint } = await saved(page);
      got = [1, 3, 5].map((i) => parseInt(paint.slice(i, i + 2), 16));
      // A pointer can land one pixel to either side.
      return got.every((v, i) => Math.abs(v - want[i]) < 26);
    }, () => `picked ${got}, pixel is ${want}`);
  });
  await it("zooms with the wheel and fits again", async () => {
    const r = await page.locator(".easel-art").boundingBox();
    await page.mouse.move(r.x + 200, r.y + 150);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -150);
    await page.keyboard.up("Control");
    await until(async () => /scale\((?!1\))/.test((await page.locator(".easel-art canvas").first().getAttribute("style")) ?? ""), "did not zoom");
    await page.getByLabel("Fit the picture").click();
  });
  await it("keeps, undoes and redoes", async () => {
    await page.keyboard.press("k");
    await pans(page).first().waitFor();
    await page.keyboard.press("Control+z");
    same(await pans(page).count(), 0, "after undo");
    await page.keyboard.press("Control+Shift+z");
    same(await pans(page).count(), 1, "after redo");
  });
  await it("copies with the number keys", async () => {
    await page.keyboard.press("2");
    need(/^rgb\(/.test(await clip(page)), "no rgb on the clipboard");
  });
  await it("reads typed colors, and / is only a letter in a field", async () => {
    const field = page.getByLabel("Color code. Type any format.");
    await field.fill("tomato");
    await field.press("Enter");
    same((await saved(page)).paint, "#ff6347", "typed name");
    await field.pressSequentially("/");
    need(await field.evaluate((el) => el === document.activeElement), "focus moved away");
    await field.press("Escape");
  });
  await it("drags a pan to a new place", async () => {
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("k");
    await page.keyboard.press("r");
    await page.keyboard.press("k");
    const before = (await saved(page)).tins[0].pans.map((p) => p.hex);
    await page.locator(".tin-pans").scrollIntoViewIfNeeded();
    const a = await pans(page).nth(0).boundingBox();
    const b = await pans(page).nth(2).boundingBox();
    await page.mouse.move(a.x + 20, a.y + 20);
    await page.mouse.down();
    await page.mouse.move(b.x + 22, b.y + 20, { steps: 12 });
    await page.mouse.up();
    const after = (await saved(page)).tins[0].pans.map((p) => p.hex);
    same(after, [before[1], before[2], before[0]], "order");
  });
  await it("has its own menu on right click", async () => {
    await pans(page).first().click({ button: "right" });
    await page.getByRole("menuitem", { name: "Scrape it out" }).click();
    same((await saved(page)).tins[0].pans.length, 2, "pans left");
  });
  await it("exports, shares and brings a shared tin back", async () => {
    await page.getByLabel("Export this tin").click();
    need((await page.locator("dialog[open] .code").innerText()).includes(":root"), "no css");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    await page.getByLabel("Share this tin").click();
    await page.getByRole("button", { name: "Copy the link" }).click();
    await page.waitForTimeout(200);
    const link = await clip(page);
    need(link.includes("tin="), `no link: ${link.slice(0, 80)}`);
    await page.goto(`${SITE}${new URL(link).pathname}${new URL(link).search}`);
    await page.getByRole("button", { name: "Take it" }).click();
    same((await saved(page)).tins.length, 2, "tins");
  });
  await it("switches every tool", async () => {
    await page.goto(`${SITE}/studio/`);
    for (const name of ["Mix", "Shades", "Check", "Picture"]) {
      await page.getByRole("tab", { name }).click();
      need(await page.getByRole("tab", { name, selected: true }).isVisible(), name);
    }
  });
});

group("desktop keys", DESK, async (page, it) => {
  await page.goto(`${SITE}/studio/`);
  await page.waitForTimeout(600);
  await it("opens every sheet and closes it with Escape", async () => {
    for (const [press, title] of [["?", "Keys and gestures"]]) {
      await page.keyboard.press(press);
      await page.getByRole("heading", { name: title }).waitFor();
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({ state: "detached" });
    }
    await page.locator(".tin-name").click();
    await page.getByRole("heading", { name: "Your tins" }).waitFor();
    await page.getByLabel("Close").click();
    await page.locator("dialog[open]").waitFor({ state: "detached" });
  });
  await it("searches for pages and colors", async () => {
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("tomato");
    await page.keyboard.press("Enter");
    same((await saved(page)).paint, "#ff6347", "color from search");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("mix two");
    await page.keyboard.press("Enter");
    await page.getByRole("tab", { name: "Mix", selected: true }).waitFor();
  });
  await it("changes theme with T and remembers it", async () => {
    const was = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.keyboard.press("t");
    await page.waitForTimeout(500);
    await page.reload();
    need((await page.evaluate(() => document.documentElement.dataset.theme)) !== was, "theme was not kept");
  });
  await it("walks the loupe with the arrow keys", async () => {
    await page.getByRole("tab", { name: "Picture" }).click();
    await sample(page);
    await page.locator(".easel-view").focus();
    const was = (await saved(page)).paint;
    for (let i = 0; i < 6; i++) await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("Enter");
    need((await saved(page)).paint !== was, "nothing picked");
  });
});

group("desktop safety", DESK, async (page, it) => {
  await it("survives damaged storage and reads the old history", async () => {
    await page.goto(`${SITE}/about/`);
    await page.evaluate(() => {
      localStorage.setItem("halfpan", "{broken");
      localStorage.setItem("colorHistory", JSON.stringify(["#112233", "nonsense", null]));
    });
    await page.goto(`${SITE}/studio/`);
    await page.getByLabel("Color code. Type any format.").waitFor();
  });
  await it("shows its own 404 page", async () => {
    const r = await page.goto(`${SITE}/nope/`);
    same(r.status(), 404, "status");
    await page.getByRole("heading", { name: "This pan is empty" }).waitFor();
    await page.getByLabel("Fill the empty pan with a color").click();
  });
});

group("desktop offline", { ...DESK, serviceWorkers: "allow" }, async (page, it, context) => {
  await it("works with no connection after one visit", async () => {
    await page.goto(SITE);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    await context.setOffline(true);
    for (const path of ["/studio/", "/match/", "/blog/color-harmonies/"]) {
      await page.goto(`${SITE}${path}`);
      need((await page.locator("h1").count()) === 1, path);
    }
    await page.goto(`${SITE}/studio/`);
    await sample(page);
    await page.goto(`${SITE}/never-seen/`);
    await page.getByRole("heading", { name: "No water in the jar" }).waitFor();
    await context.setOffline(false);
  });
  await it("puts a picture shared from another app on the easel", async () => {
    await page.goto(`${SITE}/about/`);
    await page.evaluate(async () => {
      const blob = await (await fetch("/samples/powder-s.webp")).blob();
      const t = new DataTransfer();
      t.items.add(new File([blob], "shared.webp", { type: "image/webp" }));
      const f = Object.assign(document.createElement("form"), { action: "/studio/", method: "post", enctype: "multipart/form-data" });
      const i = Object.assign(document.createElement("input"), { type: "file", name: "picture" });
      i.files = t.files;
      f.append(i);
      document.body.append(f);
      f.submit();
    });
    await page.waitForURL(/studio/);
    await page.locator(".easel-view").getByRole("img").or(page.locator(".easel-art canvas")).first().waitFor();
  });
});

group("phone studio", PHONE, async (page, it, context) => {
  await page.goto(`${SITE}/studio/`);
  await sample(page);
  const cdp = await context.newCDPSession(page);
  const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const art = async () => {
    await page.locator(".easel-art").scrollIntoViewIfNeeded();
    return page.locator(".easel-art").boundingBox();
  };
  await it("slides the loupe and picks on lift", async () => {
    const r = await art();
    const was = (await saved(page)).paint;
    await touch("touchStart", [[r.x + 40, r.y + 30]]);
    for (let i = 1; i < 9; i++) await touch("touchMove", [[r.x + 40 + i * 15, r.y + 30 + i * 12]]);
    need(await page.locator(".loupe[data-on]").count(), "no loupe");
    await touch("touchEnd", []);
    need((await saved(page)).paint !== was, "nothing picked");
  });
  await it("keeps a color when held", async () => {
    const r = await art();
    await touch("touchStart", [[r.x + 100, r.y + 60]]);
    await page.waitForTimeout(800);
    await touch("touchEnd", []);
    same((await saved(page)).tins[0].pans.length, 1, "pans");
  });
  await it("zooms with a pinch", async () => {
    const r = await art();
    const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    await touch("touchStart", [[x - 20, y], [x + 20, y]]);
    for (let i = 1; i < 8; i++) await touch("touchMove", [[x - 20 - i * 12, y], [x + 20 + i * 12, y]]);
    await touch("touchEnd", []);
    const k = Number((await page.locator(".easel-art canvas").first().getAttribute("style")).match(/scale\(([\d.]+)/)?.[1]);
    need(k > 2, `zoom is ${k}`);
    await page.getByLabel("Fit the picture").click();
  });
  await it("opens the menu when a pan is held", async () => {
    await pans(page).first().scrollIntoViewIfNeeded();
    const b = await pans(page).first().boundingBox();
    await touch("touchStart", [[b.x + b.width / 2, b.y + b.height / 2]]);
    await page.waitForTimeout(750);
    await touch("touchEnd", []);
    const menu = await page.locator(".menu").boundingBox();
    need(menu.y >= 0 && menu.y + menu.height <= 844, `menu runs to ${menu.y + menu.height}`);
    await page.getByRole("menuitem", { name: "Name it" }).click();
    await page.getByLabel("Color name").fill("Sky");
    await page.getByRole("button", { name: "Save" }).click();
    same((await saved(page)).tins[0].pans[0].name, "Sky", "name");
  });
  await it("pulls a sheet down to close it", async () => {
    await page.locator(".tray-nav button").click();
    await page.getByRole("heading", { name: "More" }).waitFor();
    await page.waitForTimeout(700);
    const sheet = await page.locator("dialog[open] .sheet").boundingBox();
    need(Math.abs(sheet.y + sheet.height - 844) < 2, `sheet ends at ${sheet.y + sheet.height}`);
    const b = await page.locator("dialog[open]").getByRole("heading", { name: "More" }).boundingBox();
    await touch("touchStart", [[195, b.y + 5]]);
    for (let i = 1; i < 12; i++) await touch("touchMove", [[195, b.y + 5 + i * 30]]);
    await touch("touchEnd", []);
    await page.locator("dialog[open]").waitFor({ state: "detached" });
  });
});

group("phone match", PHONE, async (page, it) => {
  await page.goto(`${SITE}/match/`);
  await it("fits the game above the bottom bar", async () => {
    const b = await page.getByRole("button", { name: "Hold it up" }).boundingBox();
    const nav = await page.locator(".tray-nav").boundingBox();
    need(b.y + b.height <= nav.y, `button ends at ${b.y + b.height}, bar starts at ${nav.y}`);
  });
  await it("wins with the right recipe and remembers it", async () => {
    const recipe = [0, 1, 2, 2, 0]; // the pan of 1 January 2027, see the clock below
    for (const [i, name] of ["Crimson", "Lemon", "Cobalt", "White", "Black"].entries()) for (let n = 0; n < recipe[i]; n++) await page.getByLabel(new RegExp(`Add a drop of ${name}`)).click();
    await page.getByRole("button", { name: "Hold it up" }).click();
    await page.locator(".match-end").waitFor();
    same((await saved(page)).results["2027-01-01"].score, 100, "score");
    await page.reload();
    await page.locator(".match-end").waitFor();
  });
  await it("has endless practice", async () => {
    await page.getByRole("radio", { name: "Practice" }).or(page.getByRole("button", { name: "Practice" })).first().click();
    await page.getByLabel(/Add a drop of Lemon/).click();
    await page.getByRole("button", { name: "Hold it up" }).click();
    need((await page.locator(".match-say").innerText()).includes("%"), "no score");
  });
});

group("calm desktop", { ...DESK, reducedMotion: "reduce" }, async (page, it) => {
  await it("shows everything when movement is off", async () => {
    await page.goto(SITE);
    await page.waitForTimeout(800);
    const hidden = await page.evaluate(() => [...document.querySelectorAll("main h2, main .ramp button, main .chart, main .facts > div, main .puddle")].filter((e) => { const s = getComputedStyle(e); return Number(s.opacity) < 1 || (s.transform !== "none" && s.transform !== "matrix(1, 0, 0, 1, 0, 0)"); }).length);
    same(hidden, 0, "hidden or shifted parts");
  });
});

group("scrolling phone", PHONE, async (page, it) => {
  for (const path of ["/", "/developer/", "/blog/contrast-ratio-explained/"])
    await it(`${path} stays as wide as the screen and ends fully visible`, async () => {
      await page.goto(`${SITE}${path}`);
      await page.waitForTimeout(500);
      for (let y = 0, end = 1; y < end; y += 300) {
        end = await page.evaluate((to) => (scrollTo({ top: to, behavior: "instant" }), document.documentElement.scrollHeight - innerHeight), y);
        const wide = await page.evaluate(() => Math.max(innerWidth, document.documentElement.scrollWidth));
        need(wide <= 390, `${wide} wide at ${y}`);
      }
      let dim;
      await until(async () => {
        dim = await page.evaluate(() => [...document.querySelectorAll("main :is(h2, p, li, a, button, pre)")].filter((e) => { const r = e.getBoundingClientRect(); let o = 1; for (let n = e; n && n.tagName !== "MAIN"; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return r.width && r.bottom < innerHeight * 0.6 && o < 0.45 && !e.disabled; }).slice(0, 3).map((e) => `${e.tagName} ${e.textContent.slice(0, 30)}`));
        return !dim.length;
      }, () => `still faded after scrolling past: ${dim}`);
    });
});

group("short first visit", { viewport: { width: 1366, height: 560 }, fresh: true }, async (page, it) => {
  await it("brings an opened picture into view and leaves the person alone", async () => {
    // The clock stands still, so a slow machine cannot run into the welcome.
    await page.clock.install({ time: 1_800_000_000_000 });
    await page.clock.pauseAt(1_800_000_001_000);
    await page.goto(`${SITE}/studio/`);
    await page.evaluate(() => {
      const one = document.querySelector(".samples button");
      one.scrollIntoView({ behavior: "instant", block: "center" });
      one.click();
    });
    await until(async () => (await page.clock.runFor(50), (await page.locator(".found-pans .pan").count()) > 0), "nothing opened");
    await page.clock.runFor(4000);
    const top = await page.evaluate(() => document.querySelector(".easel-art").getBoundingClientRect().top);
    need(top > 64, `picture starts at ${Math.round(top)}`);
    same(await page.locator("dialog[open]").count(), 0, "open sheets");
  });
});

group("signature", DESK, async (page, it) => {
  await it("signs every page and links to the developer", async () => {
    for (const path of ["/", "/studio/", "/match/", "/blog/", "/help/"]) {
      await page.goto(`${SITE}${path}`);
      same(await page.locator(".signed, .foot-mark").count(), 2, path);
    }
    await page.locator(".signed").click();
    await page.waitForURL("**/developer/");
    need((await page.locator("h1").innerText()).includes("Arun Neupane"), "name in the heading");
  });
});

const paths = ["/", "/studio/", "/studio/?view=mixer", "/studio/?view=check", "/studio/?view=shades", "/match/", "/blog/", "/blog/why-yellow-and-blue-make-green/", "/blog/hex-rgb-hsl-oklch/", "/blog/contrast-ratio-explained/", "/help/", "/faq/", "/about/", "/developer/", "/changelog/", "/contact/", "/privacy/", "/terms/", "/offline/"];
for (const [name, options] of [["small phone layout", { ...PHONE, viewport: { width: 320, height: 640 } }], ["tablet layout", { viewport: { width: 820, height: 1100 }, colorScheme: "dark" }]])
  group(name, options, async (page, it) => {
    for (const path of paths)
      await it(`${path} fits`, async () => {
        await page.goto(`${SITE}${path}`);
        await page.waitForTimeout(250);
        const over = await page.evaluate(() => {
          const w = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth <= w) return "";
          return [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 4).map((e) => `${e.tagName}.${e.getAttribute("class")} ${Math.round(e.getBoundingClientRect().right)}`).join(", ") || "something";
        });
        need(!over, `sticks out: ${over}`);
      });
  });

await Promise.all(
  groups.filter((g) => !only || g.name.includes(only)).map(async ({ name, options: { fresh, ...options }, run }) => {
    const context = await browser.newContext({ serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"], ...options });
    if (!fresh) await context.addInitScript(() => {
      if (!localStorage.getItem("halfpan")) localStorage.setItem("halfpan", JSON.stringify({ toured: true }));
    });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    if (name.includes("match")) await page.clock.setFixedTime(new Date("2027-01-01T12:00:00"));
    page.on("pageerror", (e) => failed.push(`${name}: page error: ${e.message.slice(0, 200)}`));
    page.on("console", (m) => m.type() === "error" && !/404|ERR_INTERNET|Failed to load/.test(m.text()) && failed.push(`${name}: console: ${m.text().slice(0, 200)}`));
    const it = async (what, go) => {
      try {
        await go();
        passed++;
      } catch (e) {
        failed.push(`${name}: ${what}: ${e.message.split("\n").slice(0, 4).join(" ").slice(0, 400)}`);
      }
    };
    await it("starts", () => run(page, it, context));
    await context.close();
  })
);
await browser.close();
server.close();
console.log([...failed, `${passed} passed, ${failed.length} failed`].join("\n"));
process.exit(failed.length ? 1 : 0);

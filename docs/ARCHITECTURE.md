# Architecture

By [Arun Neupane](https://arundada9000.vercel.app).

Halfpan is a static site. `next build` writes plain files into `out/`, and `scripts/make-sw.mjs` adds a service worker that stores all of them. Nothing runs on a server.

## Where things are

```text
src/
  app/          pages, metadata files, feed, sitemap, llms.txt
  components/
    studio/     Easel, MixerPad, Tray, the studio itself, and demos used in guides
    match/      the daily game
    shell/      Runtime, search, sheets: what every page shares
    ui/         pans, icons, controls, dialogs, menus, toasts
    content/    guide cards, the Markdown renderer
    site/       header, footer, home and smaller pages
  content/      guides, help, questions, releases, shortcuts
  lib/          everything that is not a screen
  styles/       studio, page and motion styles; tokens are in app/globals.css
scripts/        service worker, art, checks, browser tests, screenshots
```

## The parts in `lib`

| File | Job |
|---|---|
| `color.ts` | Conversions, contrast, mixing, shades, harmonies, color vision, CIEDE2000 |
| `extract.ts` | Main colors of a picture, and sampling around a point |
| `names.ts` | CSS names and plain descriptions such as "deep muted blue" |
| `tins.ts` | Export formats, reading colors from text, share links |
| `match.ts` | Targets, scores and hints of the daily game |
| `store.ts` | Saved state, and the state of open sheets, menus and toasts |
| `picture.ts` | Opening, shrinking and remembering the picture on the easel |
| `act.ts` | What buttons do: copy, load, keep, pick from the screen |
| `feel.ts` | Sounds and vibration |
| `meta.tsx`, `llms.ts` | Metadata, structured data and text for answer engines |

## Decisions

**Two stores.** `useStore` holds what is saved (`halfpan` in localStorage). `useUi` holds what is open and is never saved. Everything read from storage, links and files is checked field by field, so damaged data costs a tin and not the page.

**The paint is a CSS variable.** `Runtime` writes `--paint` and two versions of it that stay readable as text. A small script in `layout.tsx` does the same before the first frame, so there is no flash of another color.

**Extraction.** Pixels are grouped in OKLab with k-means, then each group is replaced by the real pixel nearest its center. Small strong colors get extra weight, or a red boat would vanish into a grey lake.

**Mixing.** Paint uses the Kubelka and Munk ratio on linear red, green and blue. Three bands are a sketch of a real pigment, and the guide says so. The pots of the game are tuned so that pairs mix as painters expect, and a test keeps them that way.

**Shades.** Lightness is fixed in OKLCH and your color takes the step nearest to its own. Colors outside sRGB lose strength and keep their hue.

**The daily pan** is worked out from the date with a seeded generator, so everybody has the same one with no server.

**Guides** are text in `src/content/articles`, in a small Markdown dialect. A line such as `:::mix` places a working tool. `content.test.ts` recalculates the numbers the guides quote.

**Service worker.** Pages come from the network first and from storage after 2.5 seconds. A new version waits until the visitor presses Refresh. It also answers the form that Android's share menu posts.

## Checks

`npm test`, then `npm run build`, `npm run check` and `npm run smoke`. CI runs all of them on every push.

## Deploying

Vercel builds `main` with the settings in `vercel.json`. Any host for static files works: upload `out/`.

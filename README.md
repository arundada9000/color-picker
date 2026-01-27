<div align="center">

<img src="public/icon.svg" width="88" alt="">

# Halfpan

**Pick up any color you can see.**

Open a picture, touch the spot you like, and get the code, the shades around it and a tin to keep it in.<br>Nothing is uploaded. It works offline.

[**Open Halfpan**](https://easycolorpicker.vercel.app) · [Match the Pan](https://easycolorpicker.vercel.app/match/) · [Guides](https://easycolorpicker.vercel.app/blog/) · [How to use](https://easycolorpicker.vercel.app/help/)

[![CI](https://github.com/arundada9000/color-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/arundada9000/color-picker/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-161616)](LICENSE)

</div>

![Picking a color from a picture of Phewa lake](public/screens/studio-wide.png)

A half pan is the small block of watercolor in a painter's tin. You do not choose it from a menu. You touch it, and it is on your brush. This color picker works the same way, and everything around your color is exact grey so that nothing changes how you see it.

## What it does

| | |
|---|---|
| **Picture** | Pick any pixel with a loupe, zoom up to 40 times, average up to 11 by 11 pixels, and find the 3 to 12 main colors |
| **Mix** | Blend two colors like paint and like light, side by side |
| **Shades** | Eleven even steps from 50 to 950, and five sets of colors that go together |
| **Check** | Contrast for WCAG AA and AAA with the nearest shade that passes, and your tin through color blind eyes |
| **Tins** | Keep palettes, drag them into order, undo anything, share one as a link |
| **Export** | CSS, Tailwind 4, Tailwind with shades, Sass, design tokens, GIMP, Adobe swatches, SVG, PNG |
| **Match the Pan** | A daily game: copy today's color with five pots of paint and six looks |

It reads and writes HEX, RGB, HSL, OKLCH, HSV and CMYK. It installs on phones and computers, and on Android it accepts pictures from the share menu.

<p align="center">
  <img src="public/screens/studio-phone.png" width="30%" alt="The studio on a phone">
  <img src="public/screens/shades-phone.png" width="30%" alt="Shades of one color on a phone">
  <img src="public/screens/match-phone.png" width="30%" alt="Match the Pan on a phone">
</p>

| Dark theme, checking contrast | Mixing like paint and like light |
|---|---|
| ![Contrast check in the dark theme](public/screens/studio-dark.png) | ![Two colors mixed as paint and as light](public/screens/mix-wide.png) |

## Run it

You need Node 22 or newer.

```bash
git clone https://github.com/arundada9000/color-picker.git
cd color-picker
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `out/` and writes the service worker |
| `npm start` | Serves `out/` the way the host does |
| `npm test` | Color math, palettes, storage and the facts quoted in the guides |
| `npm run check` | Dead links, titles, share pictures and structured data on every page |
| `npm run smoke` | Uses the built site in a real browser, on desktop and phone |
| `npm run art` | Draws the sample pictures, icons and share pictures |
| `npm run screens` | Takes the screenshots on this page |

## How it is made

Next.js and React, exported as plain files. There is no server, no account and no analytics. The color math, the palette finder, the paint mixing and the sounds are written by hand, and the pictures are drawn in code. At run time it uses React, Next.js, [zustand](https://github.com/pmndrs/zustand) and three open fonts, and nothing else.

- [Architecture](docs/ARCHITECTURE.md): where things are and why
- [Design system](docs/DESIGN-SYSTEM.md): grey enamel, one paint, and the rules
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md), [security](SECURITY.md), [support](SUPPORT.md)

Version 1 was called Chroma. Its notes are kept in [docs/first-build](docs/first-build).

## Developer

Designed and built by **Arun Neupane**, a frontend developer and UI/UX designer in Kathmandu, Nepal. Co-founder of [Grooma](https://groomabooking.online) and [YourSarathi](https://yoursarathi.app).

[Portfolio](https://arundada9000.vercel.app) · [GitHub](https://github.com/arundada9000) · [Email](mailto:arunneupane0000@gmail.com) · [About me, in Halfpan](https://easycolorpicker.vercel.app/developer/)

## License

The code is under the [MIT License](LICENSE). The name Halfpan, the logo, the drawings and the guides belong to Arun Neupane.

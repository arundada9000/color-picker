export const RELEASES: { version: string; date: string; title: string; body: string }[] = [
  {
    version: "2.0.0",
    date: "2027-01-01",
    title: "Chroma becomes Halfpan",
    body: `
Rebuilt from the beginning, with a new name, a new look and a lot more to do.

- **A real loupe.** It shows the actual pixels, follows your finger, and zooms up to 40 times. The old one was a plain colored circle.
- **Tins.** Keep as many palettes as you like, with undo, sorting, sharing by link, and backups.
- **Mixing** like paint or like light, **shades** from 50 to 950, **contrast** checks that suggest a fix, and a view through color blind eyes.
- **Exports** for CSS, Tailwind 4, Sass, design tokens, GIMP, Adobe and SVG.
- **Match the Pan**, a small daily game about mixing colors.
- **Paint that moves.** A brush follows you down the page, shades pour in, and a match throws paint. Turn it off in Settings if you like things still.
- **Works offline**, installs on phones and computers, and accepts photos shared from other Android apps.
- Fourteen guides, a full help page, keyboard shortcuts and touch gestures.

### Fixed

- Light areas of a picture could produce broken codes such as \`#104104104\`.
- Extracted colors were rounded, so they were often not in the picture at all.
- Picking did not work on touch screens.
- Pressing / while typing in a field jumped somewhere else.
- A damaged history in the browser stopped the page from opening.
- The sample picture was loaded from another company's server.
`,
  },
  { version: "1.0.0", date: "2026-01-04", title: "Chroma", body: "The first version, made in an evening to see what AI tools could do. It could extract colors from a picture, convert codes and write CSS or Tailwind snippets." },
];

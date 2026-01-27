# Changelog

The same notes, for people who do not read repositories: [What's new](https://easycolorpicker.vercel.app/changelog/).

## 2.0.0, 1 January 2027

Chroma becomes Halfpan. Rebuilt from the beginning on Next.js.

### Added

- Loupe with real pixels, zoom up to 40 times, sampling of 1 to 11 pixels, touch and keyboard control
- Tins with undo, redo, sorting, dragging, sharing by link, and backups
- Mixing like paint (Kubelka and Munk) and like light (OKLab)
- Shades from 50 to 950 and five harmonies, all in OKLCH
- Contrast checks with the nearest shade that passes, and color vision simulation
- Exports: CSS, Tailwind 4, Tailwind with shades, Sass, design tokens, GPL, ASE, SVG, PNG
- Match the Pan, a daily color mixing game
- Fourteen guides with working tools inside, help, questions, developer page
- Offline use, install, share target and file handling
- Movement that follows scrolling, drawn in paint, with a switch to turn it off
- The developer's signature on every page, share image and exported palette
- Sound, vibration, brush pointer, menus, sheets, search, shortcuts and a dark theme
- Unit tests, site check, browser tests and CI

### Fixed

- Light areas could produce codes with too many digits, such as `#104104104`
- Extracted colors were rounded and often not in the picture
- Picking did not work on touch screens
- `/` could not be typed in a field
- A damaged history stopped the page from opening
- Pictures were decoded twice and never released from memory
- The sample picture was loaded from another server

### Changed

- The license is now stated once: MIT. The old README had an MIT badge and "fair use" in the text.

## 1.0.0, 5 January 2026

Chroma, the first version: palette extraction, color codes, CSS and Tailwind snippets, a right click menu and pasting pictures.

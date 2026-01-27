# Design system

By [Arun Neupane](https://arundada9000.vercel.app).

## The idea

A watercolor tin: grey enamel, black lid, white trays, and one wet color. The color is always the visitor's.

## Color

Every surface is pure grey, with equal red, green and blue. A tint would change how people see the colors they pick, so a test fails if one slips in.

| Token | Light | Use |
|---|---|---|
| `--ground` | `#e6e6e6` | The page |
| `--enamel` | `#f6f6f6` | Panels |
| `--well` | `#ffffff` | Buttons and fields |
| `--ink`, `--soft`, `--faint` | | Text, in three weights of importance |
| `--paint` | the picked color | Main buttons, links, focus, selection, scrollbar |
| `--paint-ink` | | Text on the paint, black or white, whichever reads better |
| `--paint-text` | | The paint, moved in lightness until it passes 4.5 on the page |

The house paint is `#d6246e`. It shows only until somebody picks a color. `--good` and `--bad` are the two exceptions, and both come with a mark or a word.

## Type

- **Anybody** for headings, wide and heavy, tighter as it scrolls into view
- **Atkinson Hyperlegible Next** for reading
- **Atkinson Hyperlegible Mono** for codes, where 0 and O must differ

## Shapes

- A **pan** is a rounded square with a light rim and paint inside. It is the only way a color is shown that can be pressed.
- A **well** is a soft, uneven blob. It shows a mixture.
- The **lid** is black: header, footer, and the top of a tin.

## Movement and sound

All of it is in `src/styles/motion.css`, and the page is complete without it.

- **Scrolling paints.** A brush crosses the gaps on the front page and leaves its stroke. Shades and guide charts are poured in. The tin closes as you leave it. These use view timelines, so no script runs while scrolling.
- **Pictures show the situation.** The easel's brush works faster while a photo opens and leans in when you drag one over it. Pots empty as you use them. A missing page drips into an empty pan, an offline page dries its last drop, and an error knocks the glass over.
- **Small answers.** Each icon moves the way its object would. The theme spreads from the button like a drop. A match throws paint.
- **Direction means something.** Tools slide from the side they are on, and the dab in a contents list follows your reading.

Pans spring, sheets slide, drops fall. Sounds are made from the color: lighter is higher, stronger is wetter. "Less movement" in the system or in Settings turns motion off, and sound and vibration have their own switches.

## Touch

Targets are at least 44 pixels high, or have that much room around them. Everything a hold does is also in a menu or behind a button, and everything a gesture does has a key.

## Dialogs

Nothing from the browser shows: no default alert, menu, tooltip or select. Sheets slide up and can be pulled down, alerts sit in the middle, menus open from the finger. All are real `<dialog>` elements, so Escape, focus and screen readers work.

## Words

Short and plain. Buttons say what happens: "Keep", "Scrape it out", "Hold it up". No exclamation marks, no long dashes, no emoji. Errors say what to do next. American spelling for "color".

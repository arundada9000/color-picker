import type { Draft } from "../types";

export const DESIGN: Draft[] = [
  {
    slug: "contrast-ratio-explained",
    title: "Contrast ratio, explained with one wet paint sign",
    description: "What 4.5 to 1 means, which WCAG level you need, and how to fix a color that fails without giving up on it.",
    topic: "Design",
    colors: ["#ffffff", "#e08aa9", "#d6246e", "#8f1247", "#4a0a25", "#161616"],
    body: `
Contrast ratio compares how bright two colors are. It runs from 1, which is the same color twice, to 21, which is black on white. Body text needs at least **4.5**. Large text, icons and the borders of controls need at least **3**.

Here is a sign that fails. Try the two suggestions under it, or put in your own color.

:::contrast

## The levels

WCAG is the accessibility standard that most laws point to. Level AA is what nearly everyone is asked to meet.

| What it is | AA | AAA |
|---|---|---|
| Body text | 4.5 | 7 |
| Large text | 3 | 4.5 |
| Icons, form borders, focus rings | 3 | no rule |

"Large" means 24 pixels and up, or about 18.7 pixels and up in bold. Logos and disabled controls are exempt.

## How it is worked out

Each color gets a luminance from 0 to 1, with green counting most, then red, then blue. Then:

\`\`\`text
(lighter + 0.05) / (darker + 0.05)
\`\`\`

Hue and strength play no part. That is why a bright yellow on white, which feels loud, scores only 1.07.

## Fixing a color that fails

Keep the hue and change the lightness. Halfpan looks for the nearest shade that passes, going darker and lighter, and offers the smaller change. The orange \`#e8703a\` scores 3.08 on white, which is enough for a headline and too low for a paragraph. Its nearest passing shade is \`#c75214\`.

If you cannot change the color, change its job. Use it for a large heading, a shape or a border, and set the text in something darker.

## Do not round up

4.49 is a fail. Some tools show it as 4.5 and some tests will not agree. Halfpan cuts the number short instead of rounding it, so what you see is never kinder than the truth. The lightest grey that passes on white is \`#767676\`, at 4.54.

## Passing is not the same as easy to read

The ratio does not know that your text is thin, tiny or sitting on a busy photo. Treat 4.5 as the floor. Aim for 7 wherever people read for more than a few seconds.
`,
    faq: [
      { q: "What contrast ratio do I need?", a: "For WCAG AA, 4.5 to 1 for body text and 3 to 1 for large text, icons and form borders. For AAA, 7 to 1 and 4.5 to 1." },
      { q: "Does white text on my brand color pass?", a: "Put white as the background and your color as the text in Halfpan. The ratio is the same either way round." },
    ],
  },
  {
    slug: "color-blind-friendly-palettes",
    title: "How to make a palette that works for color blind people",
    description: "About 1 man in 12 sees some colors differently. Which pairs go wrong, how to test yours in a minute, and three fixes that always help.",
    topic: "Design",
    colors: ["#c8452f", "#8b7c2a", "#5f8f2f", "#8e8137", "#2a6fc0", "#e3a61b"],
    body: `
Roughly 1 man in 12 and 1 woman in 200 has some form of color blindness, going by figures for people of northern European descent. Most of them have trouble with red and green. Make sure that no two colors in your palette differ only in hue, and never let color be the only thing that carries a meaning.

Choose a kind of vision to see what happens to a typical chart palette.

:::vision

## What goes wrong

To someone without green cones, the red \`#c8452f\` looks like \`#8b7c2a\`, and the green \`#5f8f2f\` looks like \`#8e8137\`. On a chart those are the same line. These pairs cause the most trouble:

- red and green of similar lightness
- orange and lime green
- blue and purple
- pink and grey
- teal and grey

Notice that it is the **similar lightness** that does the damage. A dark red and a pale green stay easy to tell apart.

## Three fixes

1. **Spread the lightness.** Give each color its own step from light to dark. If the chart still reads in black and white, it reads for everybody.
2. **Lean on blue.** Blue against orange or yellow survives the two most common kinds.
3. **Add a second signal.** Labels on the lines, different dashes, icons, words such as "late" beside the red. This also helps people in bright sun and people who print in grey.

## Test yours in a minute

1. Put the palette in a tin. You can paste a CSS file straight into the studio.
2. Open **Check** and go through the kinds of vision.
3. Halfpan lists the pairs that become hard to tell apart. Change how light one of them is and look again.

For a whole screen, paste a screenshot onto the easel and press the eye button.

## How far to trust it

The simulation uses a model published by Machado, Oliveira and Fernandes in 2009, at full strength. Most color blind people have a milder form, so they see more than this shows. It is good at catching problems. It is not a replacement for asking someone.
`,
    faq: [
      { q: "What is the most common kind of color blindness?", a: "Deuteranomaly, where the green cones respond differently but still work. It mainly affects telling reds, greens and browns apart." },
    ],
  },
  {
    slug: "palette-from-a-photo",
    title: "Turn a photo into a palette you can actually use",
    description: "Six extracted colors are not a palette yet. How to choose the photo, which colors to keep, and how to give each one a job.",
    topic: "Design",
    colors: ["#7fa3c4", "#f1cfae", "#f4a77d", "#8fa3bd", "#2f5548", "#c5302a"],
    body: `
Extracting colors takes a second. Making them work takes five minutes: choose a photo with a clear mood, keep four or five colors, and give each one a job.

## Choose the right photo

Look for a photo with one light source and a few big areas of color. A lake at dawn is easy. A crowded street gives you forty colors that all want attention. If you love a busy photo, crop it to the part you love.

Halfpan comes with four pictures to practice on. Open the [studio](/studio/) and try "Phewa lake, early".

## Ask for more than you need

Set the count to 8 or 10 and delete. It is easier to remove a color than to miss one. Small bright spots, such as a red boat on a grey lake, often turn out to be the accent, and a low count can skip them.

## Give each color a job

| Job | What to look for |
|---|---|
| Background | The lightest or darkest, and the least strong |
| Text | The opposite end from the background |
| Main | The color you would name if asked what the photo looks like |
| Support | A neighbor of the main color, quieter |
| Accent | The small bright one |

If a job is empty, make the color yourself. Photos rarely contain a background light enough for a page. Load the quietest color, open **Shades**, and take the 50 or 100 step. It will carry a trace of the photo, which is what ties everything together.

:::ramp

## Check before you fall in love

Put the text color on the background in **Check**. Photo colors tend to sit in the middle of the scale, so the first try often fails. Move the text darker until it passes and the palette will look better too.

## Name the pans

Hold each pan and name it by its job: "page", "ink", "accent". The names go into the exported code. \`--accent\` stays true when you change your mind about the color, and \`--boat-red\` does not.

## One more thing

The colors are yours to use. The photo may not be. A palette cannot be owned the way a picture can, but if you want to publish the photo beside it, ask whoever took it.
`,
  },
  {
    slug: "tailwind-shades-from-one-color",
    title: "Make a full set of Tailwind shades from one color",
    description: "Turn a brand color into steps 50 to 950, paste them into a Tailwind 4 theme, and know which step to use for what.",
    topic: "Design",
    colors: ["#fee7de", "#f7b194", "#e8703a", "#b74f1d", "#772a00", "#3b0f00"],
    body: `
Load your color in the [studio](/studio/), open **Shades**, and press **Copy as CSS**. You get eleven steps from 50 to 950, with your exact color on the step that matches its lightness.

:::ramp

## Put them in Tailwind 4

Keep the color in a tin, name the pan "brand", and export **Tailwind with shades**. Paste the block into your main CSS file:

\`\`\`css
@import "tailwindcss";

@theme {
  --color-brand-50: #fff4f0;
  --color-brand-500: #e8703a;
  --color-brand-950: #3b0f00;
}
\`\`\`

Three of the eleven lines are shown here. Classes such as \`bg-brand-500\` and \`text-brand-950\` work at once. There is no config file to edit.

## Your color is not always 500

Many generators force your color onto step 500. If your brand is a pale mint, that squeezes all the light steps together and leaves a jump at the dark end. Halfpan puts your color where it belongs by lightness, so a pale mint may land on 200. The dot marks the spot.

## What each step is for

| Steps | Use |
|---|---|
| 50 and 100 | Page tints, hover on white |
| 200 and 300 | Borders, disabled fills |
| 400 and 500 | Icons, large shapes, accents |
| 600 and 700 | Buttons with white text, links |
| 800 and 900 | Text on a tint |
| 950 | Text on white, dark backgrounds |

Check the exact pair before you ship it. A 500 in yellow and a 500 in blue have the same lightness here, but the contrast rule weighs hues differently, so the numbers will not be identical.

## Why the steps look even

The lightness of every step is fixed in OKLCH, which matches what people see. Strength fades toward both ends, because very light and very dark colors cannot hold much of it. The hue stays the same all the way, so a blue does not drift toward purple as it darkens, which is what happens in HSL.

## Dark mode

You do not need a second set. Use the same one from the other end: 950 or 900 for the page, 100 for text, and 400 instead of 600 for links.
`,
    faq: [
      { q: "Does this work with Tailwind 3?", a: "Yes. Copy the values into theme.extend.colors in your tailwind.config.js instead of an @theme block." },
    ],
  },
  {
    slug: "how-to-name-colors",
    title: "How to name colors so that you still understand them next year",
    description: "Names by look, names by job, and why good projects use both. With a small system you can copy.",
    topic: "Design",
    colors: ["#22395b", "#3c64cc", "#1c7c43", "#f0a818", "#c02a1c", "#e6e6e6"],
    body: `
Use two layers. Name the raw colors by what they **look like**, name the ones you use by the **job** they do, and point the second at the first.

\`\`\`css
:root {
  --blue-700: #22395b;
  --red-600: #c02a1c;

  --text-link: var(--blue-700);
  --border-error: var(--red-600);
}
\`\`\`

In the rest of your code, use only the second layer. When the brand changes from blue to green, you edit one line instead of two hundred.

## Names by look

Keep them boring: a hue and a number. "blue-700" can be sorted and guessed. "Ocean whisper" cannot, and within a year there will be an "ocean whisper 2".

If you want words, describe the color plainly. Halfpan does this for every color you load, with names such as "deep muted blue" or "vivid orange". They are made from lightness, strength and hue, in that order, and they become the variable names when you export.

## Names by job

Say where it goes, then what it means:

- \`text-body\`, \`text-quiet\`, \`text-link\`
- \`surface-page\`, \`surface-raised\`
- \`border-field\`, \`border-error\`
- \`action-main\`, \`action-main-hover\`

Avoid \`primary\`, \`secondary\` and \`tertiary\` if you can. People read them as "first choice, second choice", and nobody remembers which grey is tertiary.

## A color can have several jobs

\`text-link\` and \`action-main\` may both be the same blue today. Keep them separate. They will part ways the first time someone asks for a darker link.

## What about CSS names?

CSS has 148 named colors, from \`tomato\` to \`lightgoldenrodyellow\`. They are handy for a quick test. They are poor for a system, because there is no order to them: \`darkgray\` is lighter than \`gray\`. The studio shows the nearest CSS name under every color, in case you want it.

## In practice

1. Hold a pan and choose **Name it**.
2. Use job names if the tin is for one project. Leave the plain descriptions if it is a collection.
3. Export. Names become valid variable names, and repeats get a number so that nothing collides.
`,
  },
];

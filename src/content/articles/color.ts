import type { Draft } from "../types";

export const COLOR: Draft[] = [
  {
    slug: "hex-rgb-hsl-oklch",
    title: "HEX, RGB, HSL and OKLCH: which one should you write?",
    description: "Four ways to write the same color, what each number means, and when each one is the right choice. With a live converter.",
    topic: "Color",
    colors: ["#e8703a", "#b74f1d", "#f7b194", "#fcd0be", "#983b07", "#5b1e00"],
    body: `
Use **HEX** to pass a color around, **RGB** when you need the raw channels, and **OKLCH** when you want to adjust a color or build a set of shades. **HSL** is common and easy to read, but its lightness number misleads you.

They all describe the same colors on a normal screen. Here is the one in your hand, written six ways. Press a line to copy it.

:::codes

## HEX

\`#e8703a\` is three numbers written in base 16: \`e8\` for red, \`70\` for green, \`3a\` for blue. Each goes from \`00\` to \`ff\`, which is 0 to 255. It is short and every tool accepts it. You cannot tell much by looking at it.

## RGB

\`rgb(232 112 58)\` is the same three numbers in ordinary digits. Modern CSS separates them with spaces. The older commas still work.

## HSL

\`hsl(18.6 79.1% 56.9%)\` is hue, saturation and lightness. Hue is an angle on the color wheel, so you can read this one as "orange, fairly strong, a little above the middle".

The trouble is the lightness. Pure yellow and pure blue are both \`50%\` light in HSL:

| Color | HSL | OKLCH |
|---|---|---|
| \`#ffff00\` | hsl(60 100% 50%) | oklch(0.968 0.211 109.8) |
| \`#0000ff\` | hsl(240 100% 50%) | oklch(0.452 0.313 264.1) |

Nobody would call those two equally light. On white, the yellow is almost invisible, with a contrast of 1.07, and the blue reads perfectly at 8.59.

## OKLCH

\`oklch(0.678 0.164 43.1)\` is lightness, chroma and hue. Chroma is how strong the color is. Björn Ottosson published the OKLab color space behind it in December 2020, and every current browser supports it in CSS.

Its lightness is built to match what people see. If you change only the hue, the color stays about as light as it was. That makes it good for shades, gradients and sets of chart colors.

One thing to know: not every OKLCH color fits on every screen. If you ask for more chroma than a screen can show, the browser has to pick something nearby. Halfpan keeps the hue and lightness and gives up only the chroma.

## And CMYK?

CMYK describes ink, not light. The numbers Halfpan gives are a plain conversion and a fair start, but real results depend on the press and the paper. Send a printer the RGB or HEX value and ask for a proof.

## Quick answer

- Sending a color to someone: HEX
- Writing CSS you will adjust later: OKLCH
- Working with code that handles pixels: RGB
- Editing an older stylesheet: whatever it already uses
`,
    faq: [
      { q: "Is OKLCH better than HEX?", a: "For adjusting colors, yes, because its lightness matches what you see. For sharing a single color, HEX is shorter and works everywhere. The color itself is the same." },
      { q: "How do I convert HEX to RGB by hand?", a: "Split the code into three pairs and convert each from base 16. For e8, 14 times 16 plus 8 is 232." },
    ],
  },
  {
    slug: "why-yellow-and-blue-make-green",
    title: "Why yellow and blue make green in paint and grey on a screen",
    description: "Paint removes light and screens add it. What that means for mixing, for gradients, and for the muddy middle in your CSS.",
    topic: "Color",
    colors: ["#f8dc1a", "#a5ae22", "#517d27", "#95a79e", "#6b86b5", "#3c64cc"],
    body: `
Paint takes light away. A screen adds it. Yellow paint absorbs blue light and blue paint absorbs red and orange light, so when you stir them together the only light that survives both is green. A screen blending the same two colors just finds the middle, and the middle of yellow and blue is a greyish one.

Move the slider and watch the two puddles.

:::mix

At an even split, the paint is \`#517d27\` and the light is \`#95a79e\`. Same two colors, different question.

## What paint does

Every pigment absorbs some wavelengths and scatters the rest. In 1931 Paul Kubelka and Franz Munk published a formula for this. It compares how much light a layer absorbs with how much it scatters, and it says that those ratios add up when you mix pigments.

Halfpan uses that formula on three bands of light, red, green and blue. Real pigments have much finer detail than three bands, so treat the result as a good sketch and not as a recipe for the shop.

## What a screen does

A pixel has no pigment. To blend two colors, software takes a step from one set of numbers toward the other. Which numbers it uses matters a lot.

Blending plain RGB values, as CSS gradients do by default, often gives a dull, dark middle. Blending in OKLab gives even steps to the eye. In modern CSS you can ask for it:

\`\`\`css
.sky {
  background: linear-gradient(in oklab, #f8dc1a, #3c64cc);
}
\`\`\`

## How to avoid a muddy gradient

The middle goes grey when the two ends are opposite each other on the color wheel, because the straight line between them passes through the grey center. You have three ways around it:

- **Add a stop.** Put a color you like in the middle. The paint puddle above is a good source of ideas.
- **Go around the wheel.** \`linear-gradient(in oklch, ...)\` walks along the hues instead of across.
- **Pick closer ends.** Two colors within a third of the wheel rarely go muddy.

## Why black paint is not just "darker"

Add black to yellow paint and you get olive, not a darker yellow. The same formula explains it: black absorbs everything, and the little light that survives is weighted toward green. You can use that to your advantage in [Match the Pan](/blog/how-to-play-match-the-pan/).
`,
    faq: [
      { q: "What are the primary colors, then?", a: "It depends on what you mix. Screens use red, green and blue light. Printers use cyan, magenta and yellow ink. Red, yellow and blue is the painters' tradition, and it works, though it cannot reach every color." },
    ],
  },
  {
    slug: "color-harmonies",
    title: "Color harmonies, and how to use them without a clash",
    description: "Opposite, neighbors, split, triad and square: what each does to a design, and the proportion trick that makes any of them work.",
    topic: "Color",
    colors: ["#1f8a7a", "#4b8859", "#118797", "#a55f75", "#816aa8", "#a16939"],
    body: `
A harmony is a set of hues at fixed distances around the color wheel. It is a starting point, not a law. The distance tells you how much tension the set will have: close hues are calm, opposite hues are loud.

These are made from the color in your hand. Press any pan to load it, and the whole list follows.

:::pairs

## Neighbors

Hues within about 30 degrees of each other. You see this set in a hillside or a sunset, so it always feels natural. The risk is that nothing stands out. Make one of them much lighter or darker than the rest.

## Opposite

Two hues on opposite sides. Each makes the other look stronger, which is why it suits the one button that matters. Used in equal amounts it is tiring. Used as nine parts and one part it is lively.

## Split

Take the opposite and replace it with the two hues beside it. You keep most of the energy and lose the harshness. If you are unsure, start here.

## Triad and square

Three or four evenly spaced hues. These are playful and busy. They suit charts, games and things for children. Let one color lead and keep the others small.

## Proportion matters more than hue

Most sets that "clash" are fine in the wrong amounts. A well worn split is 60, 30 and 10:

- **60%** a quiet color, often close to grey
- **30%** a supporting color
- **10%** the strong one

Before you change a color, try changing how much of it there is.

## Why ours look more even than usual

Many tools turn the hue in HSL. Turn a blue to yellow that way and it becomes far lighter, because HSL does not notice. Halfpan turns the hue in OKLCH, so every color in a set stays about as light as the one you started from, as far as your screen can show it.
`,
  },
  {
    slug: "why-your-color-looks-different",
    title: "Why the same color looks different everywhere",
    description: "Same code, different look. Screens, night mode, color profiles, JPG files and the color next door all have a part in it. What to check first.",
    topic: "Color",
    colors: ["#6e6e6e", "#8a8a8a", "#a6a6a6", "#c2a58a", "#8aa3c2", "#e6e6e6"],
    body: `
If the code is the same and the color looks different, the cause is nearly always one of five things. Here they are in the order worth checking.

## 1. A warm screen mode

Night Shift, Night Light, True Tone and eye comfort modes all tint the whole screen. Turn them off before you judge a color. The numbers Halfpan reads are not affected, only what you see.

## 2. The other screen

Phones are often set to a vivid mode out of the box. Cheap laptop screens may not reach strong reds and greens at all. You cannot fix other people's screens, so choose colors that still work when they are a bit off, and [check the contrast](/blog/contrast-ratio-explained/) with room to spare.

## 3. The color next to it

Your eye judges a color against its neighbors. A mid grey looks light on black and dark on white. The same orange looks calmer beside red than beside blue.

That is why everything in Halfpan except your color is pure grey. A tinted page would quietly change how you see every swatch on it. For a fair look at a color, put it on a plain grey and give it some space.

## 4. The color profile

Photos from recent phones are often saved in Display P3, which holds stronger colors than sRGB. Programs that ignore the profile show the photo dull. Browsers convert it properly, and Halfpan reads the converted sRGB value, so a very strong red or green in the photo may read slightly softer than on a wide screen.

## 5. The file format

JPG keeps brightness in detail and color roughly. Flat areas move by a step or two, and thin colored lines can be quite wrong. Pick from a PNG or the original file if you have one. If you only have a JPG, use a larger brush tip, which averages the noise.

## And the light in the room

If you photographed a real object, the camera guessed the light. Warm bulbs, green tubes and open shade all shift the result. Include a white sheet of paper in the photo. If it does not come out neutral, neither did anything else.

## A quick test

1. Load the color in the [studio](/studio/) and compare the code with the one you expect.
2. If the codes match, the file is fine. Look at the screen mode and the neighbors.
3. If they differ by a few steps, suspect JPG or a color profile.
4. If they differ a lot, you picked an edge or a shadow. Zoom in and try again.
`,
  },
];

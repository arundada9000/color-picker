import type { Draft } from "../types";

export const USE: Draft[] = [
  {
    slug: "pick-a-color-from-a-picture",
    title: "How to get the exact color from a picture",
    description: "Open a photo, touch a pixel, copy the code. How to do it well on a computer and on a phone, and how to avoid the two mistakes that give you the wrong color.",
    topic: "Use it",
    colors: ["#5a1f24", "#c9540c", "#f08a12", "#fbb13a", "#f7c51e", "#2f6b34"],
    body: `
To get a color from a picture, open it in the [studio](/studio/), move over the spot you want, and click. The HEX code appears beside the picture and one more press copies it. Nothing is uploaded, because the picture is read on your own device.

You can try it here. Move over the garlands, or slide a finger across them.

:::pick

## Step by step

1. Open the studio and press **Open a picture**. You can also drop a file anywhere on the page, or paste a screenshot with Ctrl V.
2. Move over the picture. The loupe shows an 11 by 11 block of real pixels, and the ring around it shows the color in the middle.
3. Click to pick. On a phone, slide until the loupe is right, then lift your finger.
4. Press the big swatch to copy the code, or press **Keep** to put the color in your tin.

## Get one exact pixel

Small details are hard to hit at normal size. Pinch, double tap, or use the plus button to zoom up to 40 times. On a keyboard, press Tab until the picture is selected, then walk the loupe one pixel at a time with the arrow keys and press Enter.

## Mistake one: trusting a single pixel of a photo

Photos are full of noise. Two pixels side by side on a plain wall can differ by ten steps or more. Set **Brush tip** to 5 or 11 and Halfpan averages a small square instead, which is much closer to the color you think you see.

For logos, icons and screenshots, leave the tip at 1. Those have flat areas, and the exact pixel is the right answer.

## Mistake two: picking from an edge

Edges are smoothed. The pixel between a red letter and a white page is pink, and nobody chose that pink. Zoom in and pick from the middle of the shape.

## When the picture is not a file

On a computer with Chrome, Edge or Opera, press D and click anywhere on your screen, even outside the browser. Everywhere else, take a screenshot and paste it in.
`,
    faq: [
      { q: "Can I get a color from a picture on my phone?", a: "Yes. Open the studio in your phone's browser, choose the photo, slide your finger until the loupe shows the right pixel, then lift." },
      { q: "Is the code exact?", a: "It is the exact value stored in the picture, converted to sRGB. Whether the picture shows the real object's color depends on the light and the camera." },
    ],
  },
  {
    slug: "a-tour-of-the-studio",
    title: "A tour of the studio, one tool at a time",
    description: "What Picture, Mix, Shades and Check each do, how tins work, and the small habits that make Halfpan quick to use.",
    topic: "Use it",
    colors: ["#161616", "#d6246e", "#f6f6f6", "#3c64cc", "#f8dc1a", "#8a8a8a"],
    body: `
The [studio](/studio/) has four tools along the top and a tin at the side. All of them work on the same thing: the color in your hand, which is the one on the big swatch.

## Picture

This is the easel. Besides picking single spots, it finds the main colors of the picture for you. Use the minus and plus beside **Keep all** to ask for anything from 3 to 12 colors. The percentage under each one is how much of the picture it covers.

The round target button shows where each color was found. The eye button shows the picture the way people with different color vision see it.

## Mix

On one side is a classic picker. The sliders under it can work by eye, by RGB or by HSV. **By eye** is the one to use when you want to change a single thing: move Lightness and the hue stays put.

Beside it are two mixing wells. They blend the color in hand with a second one.

:::mix

## Shades

Eleven steps from almost white to almost black, and five sets of colors that go well with yours. Press a shade to copy it, or keep the whole set.

## Check

Your color as text on a background, with the contrast ratio and a pass or fail for each rule. Below it, your tin as other eyes see it, with a warning when two colors become hard to tell apart.

## Tins

A tin holds up to 24 colors. Tap a pan to load it, tap twice to copy it, drag it to move it, and hold it or right click for everything else. Press the tin's name to see all your tins or start a new one, or swipe the lid to flip through them.

Made a mistake? Ctrl Z takes back any change to your tins, including a deleted tin.

## Three habits worth having

- **Paste first.** Ctrl V takes a picture, a color code, or a whole CSS file with colors in it.
- **Use the number keys.** 1 to 6 copy the color as HEX, RGB, HSL, OKLCH, HSV and CMYK.
- **Search everything.** Ctrl K finds pages, tools and tins. Type a color such as "tomato" and it loads.

The [help page](/help/) lists every key and gesture.
`,
  },
  {
    slug: "how-to-play-match-the-pan",
    title: "How to play Match the Pan, and get good at it",
    description: "The rules of the daily color mixing game, what each pot does, and a four step method that matches most pans in three looks.",
    topic: "Use it",
    colors: ["#e0334f", "#f8dc1a", "#3c64cc", "#fafafa", "#1c1c1c", "#5b8723"],
    body: `
In [Match the Pan](/match/) you see one color and mix it yourself from five pots. Everyone gets the same pan each day, and it changes at midnight where you are.

:::match

## The rules

1. Tap a pot to add a drop. Tap its number to take one back. The well holds twelve drops.
2. Press **Hold it up** to compare. You get a percentage and a hint.
3. You have six looks. A score of 96% or more is a match.

The target is always made from three to six whole drops of the same pots, so a perfect 100% is possible every day.

## Only the balance counts

One lemon and one cobalt make the same green as two and two. That helps in the middle of a round: if you need a slightly yellower green, go from one and one to three lemon and two cobalt.

## What the pots do

| Mix | You get |
|---|---|
| Crimson and lemon | Orange, \`#eb5221\` |
| Lemon and cobalt | Leaf green, \`#5b8723\` |
| Crimson and cobalt | Dull purple, \`#4f4269\` |
| All three | Brown, \`#655627\` |
| Lemon and a little black | Olive, \`#52521a\` |

Lemon and black surprises most people. Black paint leans the yellow toward green, which is how painters get olive without any blue.

## A method in four steps

1. **Name the hue.** Ignore how light or dull the target is. Is it nearer orange, green or purple? Start with the two pots that make it.
2. **Fix the lean.** Adjust those two until the hue feels right, even if it is far too strong.
3. **Add white.** Most targets contain some. White lightens and softens at once.
4. **Touch black last.** One drop is strong, and no target has more than one.

## Reading the hint

The hint names the biggest difference first. "Too dark" before "the hue leans" means you should lighten before you touch the balance. Fix one thing per look and you will usually be done in three.

## Practice

Practice mode has no limit and no calendar. It is the quickest way to learn what each pot does. If you want the daily pan to become a habit, press **Remind me** and add it to your calendar.
`,
    faq: [
      { q: "When does the daily pan change?", a: "At midnight in your own time zone." },
      { q: "Does everyone get the same color?", a: "Yes. The pan is worked out from the date, so everyone with the same date has the same target." },
    ],
  },
  {
    slug: "export-a-palette",
    title: "Which palette format do I need?",
    description: "CSS variables, a Tailwind theme, Sass, design tokens, ASE or GPL: what each file is for, what it looks like, and where to put it.",
    topic: "Use it",
    colors: ["#22395b", "#5f86a8", "#a9c4cf", "#f3d9b8", "#e88f6a", "#3b5a4a"],
    body: `
Choose by where the colors are going. For a website use **CSS variables**. With Tailwind 4 use the **Tailwind theme**. For Photoshop, Illustrator or InDesign use **Adobe swatches**. For GIMP, Inkscape or Krita use a **GIMP palette**.

| You work in | Export | File |
|---|---|---|
| Any website | CSS variables | .css |
| Tailwind 4 | Tailwind theme | .css |
| Sass | Sass variables | .scss |
| Token tools, Figma plugins | Design tokens | .json |
| Photoshop, Illustrator, InDesign | Adobe swatches | .ase |
| GIMP, Inkscape, Krita | GIMP palette | .gpl |
| A document or a chat | SVG sheet or picture | .svg, .png |

## CSS variables

\`\`\`css
:root {
  --deep-muted-blue: #22395b;
  --light-orange: #e88f6a;
}
\`\`\`

Use them as \`color: var(--deep-muted-blue)\`. The names come from the colors. Hold a pan and choose **Name it** to use your own, such as "brand" or "danger".

## Tailwind

Tailwind 4 reads colors from an \`@theme\` block in your main CSS file, after the import.

\`\`\`css
@import "tailwindcss";

@theme {
  --color-brand: #e88f6a;
}
\`\`\`

That gives you \`bg-brand\`, \`text-brand\`, \`border-brand\` and the rest. **Tailwind with shades** writes eleven steps of each color, so you also get \`bg-brand-100\` to \`bg-brand-950\`. There is a [separate guide to shades](/blog/tailwind-shades-from-one-color/).

## Design tokens

This is JSON in the shape the Design Tokens Community Group describes, with \`$type\` and \`$value\` on each color. Token tools such as Style Dictionary can turn it into code for several platforms at once.

## Adobe swatches

In Photoshop, open the Swatches panel, then its menu, then **Import Swatches**. In Illustrator, use **Open Swatch Library**, then **Other Library**.

## GIMP, Inkscape and Krita

GIMP: open the Palettes dialog, right click, **Import Palette**. Inkscape: put the file in the palettes folder inside your preferences folder. Krita: use the import button of the Palette docker.

## Sending it to a person

Press **Share** instead. The link contains the colors, so the other person sees the same tin without an account, and it never runs out.
`,
  },
  {
    slug: "halfpan-on-a-phone",
    title: "Using Halfpan on a phone",
    description: "Put it on your home screen, share photos straight into it, and use it with no signal. Plus every gesture, and what differs between Android and iPhone.",
    topic: "Use it",
    colors: ["#10131c", "#233a72", "#d94a8c", "#ffb52e", "#48c7c0", "#eef0f4"],
    body: `
Halfpan works in the browser, but it is nicer as an app. Once it is on your home screen it opens without the address bar, starts faster, and works with no signal.

## Put it on your home screen

**Android, in Chrome.** Open the browser menu and choose **Install** or **Add to Home screen**.

**iPhone, in Safari.** Press the Share button, then **Add to Home Screen**, then **Add**.

## Share a photo straight into it

On Android, the installed app appears in the share menu. Open a photo in your gallery, press Share, and choose Halfpan. The photo lands on the easel.

Apple does not allow this for web apps yet. On an iPhone, copy the photo and paste it, or open it from the studio.

## Gestures on the picture

- **Slide** one finger. The loupe floats above it, so your hand is never in the way.
- **Lift** to pick the color.
- **Hold still** for half a second to pick it and keep it in the tin.
- **Pinch** to zoom, and use two fingers to move around.
- **Double tap** to zoom in and out.

## Gestures everywhere else

- Tap a pan to load it, tap twice to copy it, hold it for its menu.
- Drag a pan to move it in the tin.
- Swipe the tin's lid to see the next tin.
- Swipe the page to move between Picture, Mix, Shades and Check.
- Pull a sheet down to close it.

## With no signal

Open the app once while you are connected and everything is stored on the phone: the tools, the game and these guides. That makes it useful in a fabric shop or on a building site, where you often want to match a color and rarely have a good connection.

## A note about photos of real things

A camera guesses the color of the light. Under a yellow bulb a white wall comes out cream. For a fair reading, take the photo in shade or by a window, and put a sheet of white paper in the frame. If the paper does not look white in the photo, the other colors are off as well. [Why your color looks different](/blog/why-your-color-looks-different/) has more about this.
`,
  },
];

export const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: "Pictures",
    items: [
      { q: "How do I get the color of one spot in a picture?", a: "Open the picture in the studio, move over the spot, and click. On a phone, slide your finger until the loupe shows the pixel you want, then lift. The code appears beside the picture, ready to copy." },
      { q: "Are my pictures uploaded?", a: "No. Your browser opens and reads the picture on your own device. Halfpan has no server that could receive it." },
      { q: "Which picture formats can I open?", a: "JPG, PNG, WebP, GIF, SVG and AVIF in every current browser. HEIC photos from an iPhone open in Safari only, so save them as JPG for other browsers, or paste a screenshot." },
      { q: "Is there a size limit?", a: "No file limit. Pictures above 12 million pixels are made smaller for the easel, so single pixels in a very large photo are averages of a few." },
      { q: "Can I pick a color from outside the browser?", a: "Yes, in Chrome, Edge and Opera on a computer. Press D or Screen, then click anywhere on your screen. Firefox and Safari do not offer this yet, so paste a screenshot there." },
      { q: "Why does the code differ from my design file?", a: "Usually the picture was saved as JPG, which shifts colors slightly, or it carries a wide color profile that the browser converts to sRGB. A larger brush tip averages the JPG noise away." },
    ],
  },
  {
    group: "Colors and tins",
    items: [
      { q: "How are the main colors of a picture found?", a: "Pixels are grouped by how similar they look, using the OKLab color space. Each answer is then moved to the nearest pixel that is really in the picture, so you never get a color that is not there." },
      { q: "Where are my tins saved?", a: "In this browser, on this device. Clearing the site's data removes them, so use Settings, Save a backup, if they matter to you." },
      { q: "How do I move a tin to another device?", a: "Press Share on the tin and copy the link. The colors are written into the link, so opening it anywhere gives you the whole tin." },
      { q: "Are the CMYK numbers good enough to print with?", a: "They are a fair starting point. They come from a plain formula, and real printing depends on ink and paper. Ask your printer for a proof before a large run." },
      { q: "What is the difference between paint and light mixing?", a: "Paint mixing follows how pigments absorb light, so yellow and blue give green. Light mixing blends evenly for the eye, which is what gradients on a screen need." },
    ],
  },
  {
    group: "The app",
    items: [
      { q: "Is Halfpan free?", a: "Yes. There is no account, no paid version and no advertising." },
      { q: "Does it work offline?", a: "Yes. After one visit every page and tool is stored on your device. You can also put it on your home screen and open it like an app." },
      { q: "Can I use the colors in commercial work?", a: "Yes. Colors you pick and palettes you make are yours. If you pick from someone else's picture, their picture is still theirs." },
      { q: "Who made Halfpan?", a: "Arun Neupane, a frontend developer and UI/UX designer in Kathmandu, Nepal. The source code is on GitHub." },
      { q: "Was this site called Chroma before?", a: "Yes. Version 1 was called Chroma. Version 2 was rebuilt from the beginning in January 2027 and got its own name. Colors in your old history are brought along." },
    ],
  },
];

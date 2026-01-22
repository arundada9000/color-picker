import { Prose } from "@/components/content/Prose";
import { PageHead } from "@/components/site/PageHead";
import { crumbs, JsonLd, pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Terms", description: "The rules for using Halfpan, in plain words: it is free, the colors you make are yours, and it comes without a guarantee.", path: "/terms/", image: "terms" });
const TEXT = `
## Using it

Halfpan is free for personal and commercial work. You do not need an account. By using it you agree to this page.

## What is yours

Colors you pick and palettes you make are yours to use however you like, without credit. Pictures you open stay yours, and somebody else's picture stays theirs. Make sure that you are allowed to use it.

## What is mine

The name Halfpan, the logo, the drawings and the guides belong to Arun Neupane. The source code is published under the MIT License, which is included in the [repository](https://github.com/arundada9000/color-picker).

## No guarantee

I test it with care, but it is provided as it is. Screens, cameras and printers differ. Check anything expensive with a proof before you order it. Contrast and color blindness results are a help, not a legal certificate.

As far as the law allows, I am not responsible for losses that come from using it. That includes tins lost when a browser's data is cleared, so save a backup of anything that matters.

## Please do not

Attack the site, or pass it off as your own.

## Changes

These terms may change. The current version is always on this page.

Last changed: 1 January 2027. Questions: [write to me](/contact/).
`;
export default function Page() {
  return <div className="wrap"><JsonLd data={[crumbs(["Terms", "/terms/"])]} /><PageHead title="Terms, in plain words" /><Prose text={TEXT} /></div>;
}

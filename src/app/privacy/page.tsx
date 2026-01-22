import { Prose } from "@/components/content/Prose";
import { PageHead } from "@/components/site/PageHead";
import { crumbs, JsonLd, pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Privacy", description: "Halfpan has no accounts, no cookies, no analytics and no upload. What stays on your device, what the host can see, and how to erase it all.", path: "/privacy/", image: "privacy" });
const TEXT = `
**In short:** your pictures and colors stay on your device. There is no account, no cookie, no advertising and no analytics.

## Your pictures

A picture you open is read by your own browser. It is not sent anywhere. The last one is stored on your device so that it is there when you come back. Press the cross on the easel to remove it.

## What is saved on your device

- your tins, recent colors and the color in hand
- your settings
- your Match the Pan results
- a copy of the site, so that it works offline

This is kept in your browser's own storage. I cannot see it.

## Links you share

A shared link contains the name and colors of the tin. Anybody with the link can read them, so do not put anything private in a tin's name.

## What the host can see

The site is hosted by Vercel. Like any web host, it receives your IP address and browser name when you load a page, and it may keep them for a short time for security. See [Vercel's privacy policy](https://vercel.com/legal/privacy-policy).

## The clipboard and your screen

Halfpan reads the clipboard only when you paste. Picking from the screen is done by your browser, which hands over a single color after you click and nothing else.

## Email

If you write to me, I use your address to answer you and for nothing else.

## Erase everything

Open Settings and choose **Erase everything**. Clearing the site's data in your browser also removes the offline copy.

## Changes

If this page changes, the date below changes with it, and the [release notes](/changelog/) will say so.

Last changed: 1 January 2027. Questions: [write to me](/contact/).
`;
export default function Page() {
  return <div className="wrap"><JsonLd data={[crumbs(["Privacy", "/privacy/"])]} /><PageHead title="Your pictures stay yours" /><Prose text={TEXT} /></div>;
}

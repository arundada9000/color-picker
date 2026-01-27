# Security

## Reporting a problem

Please do not open a public issue. Write to Arun Neupane privately, through the message link on the [contact page](https://easycolorpicker.vercel.app/contact/). Say what the problem is, how to make it happen, and in which browser. You will get an answer as soon as possible, usually within a few days.

Please give me time to fix it before you tell others. I will not take action against anybody who reports in good faith.

## What is covered

The live site and the code on `main`. Only the newest version gets fixes.

Halfpan has no server, no accounts and no tracking. The parts worth testing are what comes from outside:

- shared tin links (`/studio/?tin=`) and other address parameters
- pictures, including SVG files, and pasted text
- backup files
- saved data in the browser
- the service worker, what it stores, and the share form it answers

Problems in browsers, in Vercel or in GitHub belong to them.

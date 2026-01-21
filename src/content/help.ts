export const HELP: { id: string; title: string; body: string }[] = [
  { id: "start", title: "Start in one minute", body: `
1. Open the [studio](/studio/) and put a picture on the easel: drop it, paste it, or press **Open a picture**.
2. Move over the spot you want and click. On a phone, slide and lift.
3. Press the big swatch to copy the code.
4. Press **Keep** to put the color in your tin.

No picture? Choose **Mix** and make a color, or type a code into the field under the swatch. It reads HEX, RGB, HSL, HSV, OKLCH, CMYK and CSS names.` },
  { id: "pictures", title: "Work with pictures", body: `
- **Brush tip** sets how many pixels are averaged. Use 1 for logos and screenshots, 5 or 11 for photos.
- **Minus and plus** choose how many main colors to find, from 3 to 12.
- The **target** button shows where those colors are.
- The **eye** button shows the picture as people with other color vision see it.
- Your last picture is still there when you come back. Press the cross to take it down and forget it.` },
  { id: "tins", title: "Keep colors in tins", body: `
- A tin holds 24 colors, and you can have 60 tins.
- Tap a pan to load it. Tap twice to copy it. Drag it to move it.
- Hold a pan or right click for its menu: name it, swap it, move it, or scrape it out.
- Press the tin's name for all your tins. Swipe the lid to flip through them.
- **Ctrl Z** undoes any change to a tin, even deleting one.
- **Share** makes a link that contains the colors, or a picture of the tin.` },
  { id: "match", title: "Play Match the Pan", body: `
Mix the target color from five pots in six looks or fewer. Tap a pot to add a drop, and its number to take one out. 96% counts as a match. The [strategy guide](/blog/how-to-play-match-the-pan/) explains what each pot does, and **Remind me** on the result adds it to your calendar.` },
  { id: "offline", title: "Install it and use it offline", body: `
After one visit, everything is stored on your device and works with no connection. To get an icon, open **More**, then **Put it on your home screen**. On Android and on computers the installed app can also open pictures straight from other apps.` },
  { id: "safe", title: "Keep your things safe", body: `
Everything you make lives in this browser. Clearing the site's data erases it, and private windows forget it when they close. **Settings**, then **Save a backup**, writes one file with all your tins, results and settings. **Bring back a backup** reads it again, on this device or another.` },
  { id: "trouble", title: "When something does not work", body: `
- **The picture will not open.** HEIC photos open only in Safari. Save the photo as JPG, or paste a screenshot of it.
- **Pick from the screen is missing.** Only Chrome, Edge and Opera on a computer have it. Paste a screenshot instead.
- **There is no sound.** Check the volume in Settings, and the silent switch on an iPhone.
- **Something looks old.** Close every Halfpan tab and open it again. A new version waits until you let it in.
- **Still stuck?** [Write to me](/contact/) and say which browser you use.` },
];

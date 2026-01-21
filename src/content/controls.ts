/** Every gesture and key, listed once. Help, the shortcut sheet and the text
 *  for answer engines all read this list. */

export type Row = { keys: string[]; does: string };
export const KEYS: { title: string; rows: Row[] }[] = [
  {
    title: "Anywhere",
    rows: [
      { keys: ["Ctrl K"], does: "Search pages, tools and colors" },
      { keys: ["?"], does: "Show this list" },
      { keys: ["T"], does: "Light or dark" },
      { keys: ["M"], does: "Sound on or off" },
      { keys: ["G", "S"], does: "Go to the studio. G then M for the game, G then B for guides, G then H for home" },
      { keys: ["Esc"], does: "Close whatever is open" },
    ],
  },
  {
    title: "Studio",
    rows: [
      { keys: ["O"], does: "Open a picture" },
      { keys: ["Ctrl V"], does: "Paste a picture, a color or a list of colors" },
      { keys: ["D"], does: "Pick from anywhere on the screen (Chrome, Edge and Opera)" },
      { keys: ["Ctrl C"], does: "Copy the color in hand" },
      { keys: ["1", "6"], does: "Copy as HEX, RGB, HSL, OKLCH, HSV or CMYK" },
      { keys: ["K"], does: "Keep the color in the tin" },
      { keys: ["[", "]"], does: "Darker, lighter. Hold Shift for bigger steps" },
      { keys: [",", "."], does: "Turn the hue" },
      { keys: ["R"], does: "A surprise color" },
      { keys: ["Q", "W", "A", "X"], does: "Picture, Mix, Shades, Check" },
      { keys: ["E"], does: "Export the tin" },
      { keys: ["S"], does: "Share the tin" },
      { keys: ["Ctrl Z"], does: "Undo a change to your tins. Add Shift to redo" },
    ],
  },
  {
    title: "On the picture",
    rows: [
      { keys: ["←", "→"], does: "Move the loupe one pixel, or ten with Shift. Up and down work too" },
      { keys: ["Enter"], does: "Pick the pixel under the loupe" },
      { keys: ["+", "-"], does: "Zoom. 0 fits the picture again" },
    ],
  },
  {
    title: "Match the Pan",
    rows: [
      { keys: ["1", "5"], does: "Add a drop from a pot. Hold Shift to take one out" },
      { keys: ["Enter"], does: "Hold it up to the target" },
      { keys: ["Backspace"], does: "Rinse the well" },
    ],
  },
];

export const GESTURES: Row[] = [
  { keys: ["Slide on the picture"], does: "The loupe follows your finger. Lift to pick" },
  { keys: ["Hold on the picture"], does: "Pick that spot and keep it in the tin" },
  { keys: ["Pinch the picture"], does: "Zoom up to 40 times. Two fingers also move the picture" },
  { keys: ["Double tap the picture"], does: "Zoom in, and out again" },
  { keys: ["Tap a pan"], does: "Load that color" },
  { keys: ["Double tap a pan"], does: "Copy it" },
  { keys: ["Hold a pan, or right click"], does: "Name it, move it, copy it in another format, or scrape it out" },
  { keys: ["Drag a pan"], does: "Put the tin in order" },
  { keys: ["Swipe the tin's lid"], does: "Go to the next tin" },
  { keys: ["Swipe the studio"], does: "Move between Picture, Mix, Shades and Check" },
  { keys: ["Pull a sheet down"], does: "Close it" },
];

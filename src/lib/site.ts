/** Public facts about the product and its maker. Anything that prints a name,
 *  a link or a version reads it from here. */

export const SITE_URL = "https://easycolorpicker.vercel.app";
export const SITE_NAME = "Halfpan";
export const SITE_TITLE = "Halfpan: pick colors from any picture";
export const SITE_DESCRIPTION =
  "Free color picker for pictures. Touch any pixel to get its HEX, RGB, HSL or OKLCH code, pull out a palette, mix paint, check contrast and export. Nothing is uploaded.";
export const SITE_VERSION = "2.0.0";
export const SITE_UPDATED = "2027-01-01";
export const REPO_URL = "https://github.com/arundada9000/color-picker";
export const HOUSE_PAINT = "#d6246e";

export const AUTHOR_NAME = "Arun Neupane";
export const AUTHOR_HANDLE = "arundada9000";
export const AUTHOR_SITE = "https://arundada9000.vercel.app/";
export const AUTHOR_EMAIL = "arunneupane0000@gmail.com";
export const AUTHOR_LINKS = [
  { id: "site", label: "Portfolio", href: AUTHOR_SITE, hex: "#d6246e" },
  { id: "github", label: "GitHub", href: "https://github.com/arundada9000", hex: "#3c3f45" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/arundada9000", hex: "#1f6fb8" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@arundada9000", hex: "#e0311f" },
  { id: "x", label: "X", href: "https://x.com/arundada9000", hex: "#5d666b" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/arundada9000", hex: "#e8703a" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/arundada9000", hex: "#2a8f7b" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@arundada9000", hex: "#f0b51c" },
] as const;

/** Every page that is not a guide, in the order menus list them. */
export const PAGES = [
  { href: "/studio/", label: "Studio", hint: "Pick, mix, shade and check", keywords: "app tool picker eyedropper image palette contrast" },
  { href: "/match/", label: "Match the Pan", hint: "Mix today's color from five pots", keywords: "game daily puzzle play streak" },
  { href: "/blog/", label: "Guides", hint: "Color, explained with things you can touch", keywords: "blog articles learn guides" },
  { href: "/help/", label: "How to use", hint: "Every gesture, key and feature", keywords: "help manual shortcuts keyboard gestures support" },
  { href: "/faq/", label: "Questions", hint: "Short answers", keywords: "faq answers" },
  { href: "/about/", label: "About", hint: "Why it looks like a paint tin", keywords: "story name" },
  { href: "/developer/", label: "The Developer", hint: "Arun Neupane, who made this", keywords: "arun neupane author creator arundada9000" },
  { href: "/changelog/", label: "What's new", hint: "Every release", keywords: "changelog version updates" },
  { href: "/contact/", label: "Contact", hint: "Bugs, ideas, hello", keywords: "email report bug" },
  { href: "/privacy/", label: "Privacy", hint: "What is kept, and where", keywords: "data cookies policy" },
  { href: "/terms/", label: "Terms", hint: "The rules of use", keywords: "legal license conditions" },
] as const;

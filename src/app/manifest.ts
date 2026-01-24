import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";
const icon = [{ src: "/icon-192.png", sizes: "192x192" }];
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Halfpan color picker",
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/studio/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#e6e6e6",
    theme_color: "#161616",
    lang: "en",
    dir: "ltr",
    categories: ["design", "graphics", "utilities"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon-mono.svg", sizes: "any", type: "image/svg+xml", purpose: "monochrome" },
    ],
    shortcuts: [
      { name: "Mix a color", url: "/studio/?view=mixer", icons: icon },
      { name: "Check contrast", url: "/studio/?view=check", icons: icon },
      { name: "Match the Pan", url: "/match/", icons: icon },
    ],
    screenshots: [
      { src: "/screens/studio-wide.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: "Picking a color from a picture" },
      { src: "/screens/studio-phone.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Picking a color on a phone" },
      { src: "/screens/match-phone.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Match the Pan" },
      { src: "/screens/shades-phone.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Shades of one color" },
    ],
    // Answered by the service worker, which puts the picture on the easel.
    share_target: { action: "/studio/", method: "post", enctype: "multipart/form-data", params: { title: "title", files: [{ name: "picture", accept: ["image/*"] }] } },
    file_handlers: [{ action: "/studio/", accept: { "image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"], "image/webp": [".webp"], "image/gif": [".gif"], "image/svg+xml": [".svg"] } }],
  } as MetadataRoute.Manifest;
}

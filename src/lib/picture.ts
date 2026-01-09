"use client";

/** The picture on the easel. It is decoded and read on this device only. */

import { create } from "zustand";
import { extract, type Found } from "./extract";
import { useStore, useUi } from "./store";
import { feel } from "./feel";

export type Picture = { canvas: HTMLCanvasElement; data: ImageData; w: number; h: number; name: string };
type State = { picture: Picture | null; busy: boolean; found: Found[]; marks: boolean; open: (file: Blob, name?: string, quiet?: boolean) => Promise<boolean>; sample: (s: (typeof SAMPLES)[number]) => Promise<void>; find: (count: number) => void; setMarks: (on: boolean) => void; clear: () => void };

export const SAMPLES = [
  { id: "phewa", name: "Phewa lake, early" },
  { id: "flags", name: "Prayer flags" },
  { id: "marigold", name: "Marigold garlands" },
  { id: "powder", name: "Holi powders" },
] as const;

const SHELF = "halfpan-picture";
/** More than this only costs memory. It is still 12 million pixels. */
const MAX_PIXELS = 12e6;

function read(picture: Picture, count: number) {
  const scale = Math.min(1, 200 / Math.max(picture.w, picture.h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(picture.w * scale));
  c.height = Math.max(1, Math.round(picture.h * scale));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  g.drawImage(picture.canvas, 0, 0, c.width, c.height);
  return extract(g.getImageData(0, 0, c.width, c.height).data, c.width, count);
}

/** SVG files without a size decode to nothing in some browsers, so go through an element. */
async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (file.type !== "image/svg+xml") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall through to the element, which knows a few more formats.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export const usePicture = create<State>()((set, get) => ({
  picture: null,
  busy: false,
  found: [],
  marks: true,
  open: async (file, name = "picture", quiet = false) => {
    const { toast } = useUi.getState();
    if (file.type && !file.type.startsWith("image/")) {
      feel.no();
      toast("That file is not a picture", "warn");
      return false;
    }
    set({ busy: true });
    try {
      const src = await decode(file);
      const w0 = src.width || 1200;
      const h0 = src.height || 900;
      const k = Math.min(1, Math.sqrt(MAX_PIXELS / (w0 * h0)));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w0 * k));
      canvas.height = Math.max(1, Math.round(h0 * k));
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(src, 0, 0, canvas.width, canvas.height);
      if ("close" in src) src.close();
      const picture = { canvas, data: g.getImageData(0, 0, canvas.width, canvas.height), w: canvas.width, h: canvas.height, name };
      const found = read(picture, useStore.getState().settings.count);
      set({ picture, found, busy: false });
      if (found[0] && !quiet) {
        const lively = [...found].sort((a, b) => strength(b.hex) - strength(a.hex))[0];
        useStore.getState().setPaint(lively.hex);
        feel.drop(lively.hex);
      }
      if (!quiet) void caches?.open(SHELF).then((c) => c.put("/__picture", new Response(file, { headers: { "x-name": encodeURIComponent(name) } }))).catch(() => {});
      return true;
    } catch {
      set({ busy: false });
      feel.no();
      toast(/hei[cf]/i.test(file.type + name) ? "This browser cannot open HEIC photos. Save it as JPG first, or paste a screenshot of it." : "That picture would not open. It may be damaged, or a format this browser does not know.", "warn");
      return false;
    }
  },
  sample: async ({ id, name }) => {
    set({ busy: true });
    try {
      const r = await fetch(`/samples/${id}.webp`);
      if (!r.ok) throw new Error(String(r.status));
      await get().open(await r.blob(), name);
    } catch {
      set({ busy: false });
      useUi.getState().toast("The sample did not arrive. Check your connection.", "warn");
    }
  },
  find: (count) => {
    useStore.getState().set({ count });
    const { picture } = get();
    if (picture) set({ found: read(picture, count) });
  },
  setMarks: (marks) => set({ marks }),
  clear: () => {
    set({ picture: null, found: [] });
    void caches?.delete(SHELF).catch(() => {});
  },
}));

const strength = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return Math.max(...c) - Math.min(...c);
};

/** Brings back the last picture, or one shared from another app. */
export async function lastPicture() {
  if (typeof caches === "undefined") return false;
  const saved = await (await caches.open(SHELF)).match("/__picture").catch(() => undefined);
  if (!saved) return false;
  return usePicture.getState().open(await saved.blob(), decodeURIComponent(saved.headers.get("x-name") ?? "picture"), true);
}

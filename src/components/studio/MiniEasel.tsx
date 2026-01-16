"use client";

/** A sample picture with the real loupe over it, for the front page, the
 *  welcome and the guides. The plain image shows until the loupe is ready. */

import { useEffect, useRef, useState } from "react";
import { load } from "@/lib/act";
import { extract, type Found } from "@/lib/extract";
import { SAMPLES, type Picture } from "@/lib/picture";
import { Easel } from "./Easel";

type Id = (typeof SAMPLES)[number]["id"];
export function MiniEasel({ id, onFound, eager }: { id: Id; onFound?: (f: Found[]) => void; eager?: boolean }) {
  const [picture, setPicture] = useState<Picture | null>(null);
  const tell = useRef(onFound);
  const name = SAMPLES.find((s) => s.id === id)!.name;
  useEffect(() => {
    tell.current = onFound;
  });
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.src = `/samples/${id}.webp`;
    img.decode().then(() => {
      if (!live) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, canvas.width, canvas.height);
      const small = document.createElement("canvas");
      small.width = 150;
      small.height = Math.round((150 * canvas.height) / canvas.width);
      const s = small.getContext("2d", { willReadFrequently: true })!;
      s.drawImage(canvas, 0, 0, small.width, small.height);
      const found = extract(s.getImageData(0, 0, small.width, small.height).data, small.width, 6);
      setPicture({ canvas, data, w: canvas.width, h: canvas.height, name });
      tell.current?.(found);
    }, () => {});
    return () => {
      live = false;
    };
  }, [id, name]);
  return (
    <div className="mini">
      {picture ? (
        <Easel small marks={false} picture={picture} onPick={(h) => load(h)} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/samples/${id}.webp`} alt={name} width={1200} height={800} fetchPriority={eager ? "high" : undefined} />
      )}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { canDrop, pickScreen } from "@/lib/act";
import type { Found } from "@/lib/extract";
import { SAMPLES, usePicture } from "@/lib/picture";
import { useStore } from "@/lib/store";
import { MiniEasel } from "../studio/MiniEasel";
import { Icon } from "../ui/Icon";
import { Blob, Pan } from "../ui/Pan";

/** The open tin: a picture clipped into the lid, and its colors in the tray. */
export function HomeHero() {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState(0);
  const [found, setFound] = useState<Found[]>([]);
  const paint = useStore((s) => s.paint);
  const ready = useStore((s) => s.ready);
  const open = (f?: File) => {
    if (!f) return;
    void usePicture.getState().open(f, f.name).then((ok) => ok && router.push("/studio/"));
  };
  return (
    <section className="hero wrap">
      <div className="hero-say">
        <h1>Pick up any <span className="dab">color</span> you can see</h1>
        <p className="hero-sub">Drop in a picture and touch the spot you like. You get the code, the shades around it, and a tin to keep it in. Your picture never leaves your device.</p>
        <div className="acts">
          <button type="button" className="btn btn-paint btn-l" onClick={() => file.current?.click()}><Icon name="open" /> Open a picture</button>
          <button type="button" className="btn btn-l" onClick={() => router.push("/studio/")}>Go to the studio</button>
        </div>
        <p className="hint">{ready && canDrop() ? <>Or <button type="button" className="link" onClick={() => void pickScreen()}>pick from your screen</button>. </> : null}Free, no account, works offline.</p>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <div className="box">
        <div className="box-lid">
          <MiniEasel key={SAMPLES[at].id} id={SAMPLES[at].id} onFound={setFound} eager={at === 0} />
        </div>
        <div className="box-hinge" aria-hidden><i /><i /></div>
        <div className="box-tray">
          <div className="box-pans">
            {Array.from({ length: 6 }, (_, i) => found[i]).map((f, i) => <span key={f ? f.hex : i} style={{ "--i": i } as CSSProperties} className={f ? "wet-in" : undefined}>{f ? <Pan hex={f.hex} on={f.hex === paint} size="100%" /> : <Blob empty size="100%" />}</span>)}
          </div>
          <div className="box-foot">
            <span className="box-well" style={{ "--c": paint } as CSSProperties} data-hex={paint}><span className="mono">{paint}</span></span>
            <button type="button" className="btn btn-s" onClick={() => setAt((at + 1) % SAMPLES.length)}>Next picture <Icon name="next" size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { CSSProperties } from "react";
import { POTS } from "@/lib/match";

/** Paint thrown in the air for a match. */
export const Cheer = ({ hex }: { hex: string }) => (
  <div className="cheer" aria-hidden>
    {Array.from({ length: 26 }, (_, i) => {
      const turn = (i / 26) * Math.PI * 2 + (i % 3) * 0.4;
      const far = 130 + ((i * 53) % 150);
      return <i key={i} style={{ "--x": `${Math.cos(turn) * far * 1.5}px`, "--y": `${Math.sin(turn) * far - 90}px`, "--t": `${(i * 37) % 180}ms`, "--z": `${0.6 + ((i * 29) % 90) / 100}rem`, background: i % 3 ? hex : POTS[i % 3].hex } as CSSProperties} />;
    })}
  </div>
);

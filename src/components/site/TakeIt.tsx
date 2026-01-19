"use client";

import { useState } from "react";
import { copy } from "@/lib/act";
import { harmony } from "@/lib/color";
import { useStore } from "@/lib/store";
import { exportText, toPans } from "@/lib/tins";
import { Icon } from "../ui/Icon";
import { Seg } from "../ui/controls";

const KINDS = [{ id: "css", label: "CSS" }, { id: "tailwind", label: "Tailwind" }, { id: "scss", label: "Sass" }, { id: "tokens", label: "Tokens" }, { id: "gpl", label: "GIMP" }] as const;
export function TakeIt() {
  const paint = useStore((s) => s.paint);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("css");
  const text = exportText({ id: "", name: "Home", made: 0, pans: toPans(harmony(paint, [0, 30, 180, 210])) }, kind);
  return (
    <div className="take">
      <Seg label="Format" options={KINDS} value={kind} onChange={setKind} />
      <pre className="code scroll" tabIndex={0}><code>{text}</code></pre>
      <button type="button" className="btn btn-s" onClick={() => void copy(text, "Copied", paint)}><Icon name="copy" size={18} /> Copy</button>
    </div>
  );
}

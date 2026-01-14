"use client";

import type { CSSProperties, ReactNode } from "react";
import { load, copyColor } from "@/lib/act";
import { describe } from "@/lib/names";

type Props = { hex: string; on?: boolean; size?: string; label?: string; className?: string; children?: ReactNode; onClick?: () => void };

/** A color you can use: press to load it, press twice to copy it, hold or
 *  right click for the rest. The menu itself lives in Runtime. */
export function Pan({ hex, on, size, label, className = "", children, onClick }: Props) {
  return (
    <button
      type="button"
      className={`pan ${className}`}
      data-hex={hex}
      data-on={on ? "" : undefined}
      aria-label={`${label ?? describe(hex)}, ${hex}`}
      title={`${describe(hex)} ${hex}`}
      style={{ "--c": hex, "--s": size } as CSSProperties}
      onClick={onClick ?? (() => load(hex))}
      onDoubleClick={() => void copyColor(hex)}
    >
      {children}
    </button>
  );
}

export const Blob = ({ hex, size, empty }: { hex?: string; size?: string; empty?: boolean }) => <span aria-hidden className="pan" data-empty={empty ? "" : undefined} style={{ "--c": hex ?? "var(--paint)", "--s": size } as CSSProperties} />;

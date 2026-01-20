"use client";

import type { CSSProperties } from "react";
import { load } from "@/lib/act";

export const Strip = ({ colors }: { colors: string[] }) => <div className="article-strip">{colors.map((c) => <button key={c} type="button" data-hex={c} aria-label={`Load ${c}`} style={{ "--c": c } as CSSProperties} onClick={() => load(c)} />)}</div>;

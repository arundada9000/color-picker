"use client";

import type { ReactNode } from "react";
import { useUi, type SheetId } from "@/lib/store";
/** Lets a plain page open one of the sheets. */
export const Open = ({ sheet, children, className = "btn" }: { sheet: SheetId; children: ReactNode; className?: string }) => <button type="button" className={className} onClick={() => useUi.getState().open(sheet)}>{children}</button>;

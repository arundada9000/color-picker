import type { Metadata } from "next";
import Link from "next/link";
import { LostPan } from "@/components/site/LostPan";

export const metadata: Metadata = { title: "This pan is empty", robots: { index: false } };
export default function NotFound() {
  return (
    <div className="wrap lost">
      <LostPan text="404" />
      <h1>This pan is empty</h1>
      <p className="hero-sub">Somebody used up this page, or it was never here. Press the pan if you would like to fill it.</p>
      <div className="acts center"><Link href="/" className="btn btn-paint">Go home</Link><Link href="/studio/" className="btn">Open the studio</Link><Link href="/blog/" className="btn">Read a guide</Link></div>
    </div>
  );
}

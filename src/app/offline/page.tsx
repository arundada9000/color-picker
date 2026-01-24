import type { Metadata } from "next";
import Link from "next/link";
import { DryJar } from "@/components/art/Scenes";
import { Reload } from "@/components/site/Reload";

export const metadata: Metadata = { title: "No connection", robots: { index: false } };
export default function Offline() {
  return (
    <div className="wrap lost">
      <DryJar />
      <h1>No water in the jar</h1>
      <p className="hero-sub">You are offline, and this page was not stored on your device. The tools were, so you can keep painting.</p>
      <div className="acts center"><Link href="/studio/" className="btn btn-paint">Open the studio</Link><Link href="/match/" className="btn">Play Match the Pan</Link><Reload /></div>
    </div>
  );
}

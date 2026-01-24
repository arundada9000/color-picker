"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Spill } from "@/components/art/Scenes";
import { Icon } from "@/components/ui/Icon";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wrap lost">
      <Spill />
      <h1>I knocked the water over</h1>
      <p className="hero-sub">Something broke on this page. Your tins are safe, because they are saved apart from it.</p>
      <div className="acts center"><button type="button" className="btn btn-paint" onClick={reset}><Icon name="redo" /> Try again</button><Link href="/" className="btn">Go home</Link><Link href="/contact/" className="btn">Tell me about it</Link></div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { copy } from "@/lib/act";
import { feel } from "@/lib/feel";
import { AUTHOR_EMAIL, SITE_VERSION } from "@/lib/site";
import { Icon } from "../ui/Icon";
import { Seg } from "../ui/controls";

const KINDS = [{ id: "Bug", label: "A bug" }, { id: "Idea", label: "An idea" }, { id: "Hello", label: "Hello" }] as const;
/** Writes the email for you. Nothing is sent from here. */
export function Write() {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("Bug");
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const send = () => {
    if (!text.trim()) {
      setBad(true);
      feel.no();
      return;
    }
    const body = kind === "Bug" ? `${text}\n\nHalfpan ${SITE_VERSION}\n${navigator.userAgent}\n${innerWidth} by ${innerHeight}` : text;
    location.href = `mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent(`Halfpan: ${kind}`)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className="write" noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
      <Seg label="What is it about" options={KINDS} value={kind} onChange={setKind} />
      <label>{kind === "Bug" ? "What happened, and what did you expect?" : kind === "Idea" ? "What should it do?" : "Your message"}
        <textarea className="field" rows={6} value={text} aria-invalid={bad} aria-describedby={bad ? "w-bad" : undefined} onChange={(e) => { setText(e.target.value); setBad(false); }} />
      </label>
      {bad && <p id="w-bad" role="alert" style={{ color: "var(--bad)" }}>Write a few words first.</p>}
      <div className="acts" style={{ margin: 0 }}>
        <button type="submit" className="btn btn-paint"><Icon name="mail" /> Open in my email app</button>
        <button type="button" className="btn" onClick={() => void copy(AUTHOR_EMAIL)}><Icon name="copy" /> Copy the address</button>
      </div>
      <p className="hint">{kind === "Bug" ? "Your browser’s name and window size are added to the email, so I can find the problem. You see it all before you send it." : "This opens your own email app. Nothing is sent from this page."}</p>
    </form>
  );
}

import type { Row } from "@/content/controls";

export function KeyList({ rows }: { rows: Row[] }) {
  return <dl className="keys">{rows.map((r) => <div key={r.does}><dt>{r.keys.map((k, i) => <span key={k}>{i > 0 && (/^\d$/.test(k) ? " to " : " ")}{k.length < 10 && !k.includes(" a ") ? k.split(" ").map((x) => <kbd key={x}>{x}</kbd>) : <b>{k}</b>}</span>)}</dt><dd>{r.does}</dd></div>)}</dl>;
}

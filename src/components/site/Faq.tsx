/** Native details, so answers open without script and can be found in page. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} name="faq">
          <summary><span>{f.q}</span><i aria-hidden /></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

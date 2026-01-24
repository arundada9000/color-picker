"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#e6e6e6", color: "#161616", font: "18px/1.5 system-ui, sans-serif", textAlign: "center" }}>
        <title>Something broke | Halfpan</title>
        <div style={{ padding: 24 }}>
          <div style={{ width: 120, height: 120, margin: "0 auto 28px", borderRadius: 30, background: "#d6246e", border: "12px solid #fff", boxShadow: "0 2px 8px #0005" }} />
          <h1 style={{ margin: 0 }}>I knocked the water over</h1>
          <p>The whole page broke. Your tins are still saved on this device.</p>
          <button type="button" onClick={reset} style={{ padding: "12px 22px", border: 0, borderRadius: 14, background: "#161616", color: "#fff", font: "inherit", cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}

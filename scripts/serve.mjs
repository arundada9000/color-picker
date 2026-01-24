/** Serves the finished export the way the host does: folders, 404 page, gzip. */

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(import.meta.dirname, "..", "out");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };
const cache = new Map();

export function serve(port = 4173) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = normalize(join(OUT, path));
    let status = 200;
    if (!file.startsWith(OUT)) file = OUT;
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith("/")) {
        res.writeHead(308, { Location: `${path}/` }).end();
        return;
      }
      file = join(file, "index.html");
    }
    // Next on Windows writes route data into folders where other systems use dots.
    if (!existsSync(file) && path.includes("__next.")) {
      const [dir, name] = path.split("__next.");
      file = join(OUT, dir, `__next.${name.replace(/\.txt$/, "").replaceAll(".", "/")}.txt`);
    }
    if (!existsSync(file)) {
      file = join(OUT, "404.html");
      status = 404;
    }
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const zip = /text|json|javascript|xml|svg/.test(type);
    if (!cache.has(file)) cache.set(file, zip ? gzipSync(readFileSync(file)) : readFileSync(file));
    res.writeHead(status, { "Content-Type": type, ...(zip ? { "Content-Encoding": "gzip" } : {}), "Cache-Control": path.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache" });
    res.end(cache.get(file));
  });
  return new Promise((ok) => server.listen(port, () => ok(server)));
}

if (process.argv[1]?.endsWith("serve.mjs")) {
  const port = Number(process.env.PORT) || 4173;
  await serve(port);
  console.log(`http://localhost:${port}`);
}

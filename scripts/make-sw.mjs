/** Runs after `next build`: lists the export and writes out/sw.js. */

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/* Out: share pictures, screenshots, files for crawlers, and route data (.txt).
   Without route data the router loads the stored page itself, which is enough. */
const SKIP = /^\/(og\/|screens\/|og\.png|sitemap\.xml|robots\.txt|feed\.xml|sw\.js|404|_not-found|google)|\.map$|\.(woff|txt)$/;

const hash = createHash("sha256");
let bytes = 0;
const files = [];
for (const file of walk(OUT).sort()) {
  const path = `/${relative(OUT, file).split(sep).join("/")}`;
  if (SKIP.test(path)) continue;
  const body = readFileSync(file);
  hash.update(path).update(body);
  bytes += body.length;
  files.push(path.replace(/index\.html$/, ""));
}
const version = hash.digest("hex").slice(0, 10);
const source = readFileSync(join(import.meta.dirname, "sw.js"), "utf8");
writeFileSync(join(OUT, "sw.js"), source.replace("__VERSION__", version).replace("__FILES__", JSON.stringify(files)));
console.log(`sw.js ${version}: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB`);

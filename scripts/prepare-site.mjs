import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "site-build");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const entries = [
  ".nojekyll",
  "assets",
  "css",
  "data",
  "discover.html",
  "index.html",
  "js",
  "manifest.webmanifest",
  "p",
  "resources.html",
  "robots.txt",
  "sitemap.xml",
  "sw.js",
];

for (const entry of entries) {
  await cp(path.join(root, entry), path.join(output, entry), { recursive: true });
}

await cp(path.join(root, "yalda.html"), path.join(output, "yalda-legacy.html"));
console.log("Prepared existing pages; the React build will provide /yalda.html.");

import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const content = JSON.parse(await readFile(path.join(root, "data/content.json"), "utf8"));
const fallbacks = JSON.parse(await readFile(path.join(root, "data/hafez-fallbacks.json"), "utf8"));
const items = [...content, ...fallbacks];
for (const item of items) {
  await access(path.join(root, "p", item.id, "index.html"));
  const html = await readFile(path.join(root, "p", item.id, "index.html"), "utf8");
  const escapedText = String(item.text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  assert.ok(html.includes(escapedText), "missing text for " + item.id);
  assert.ok(html.includes('<meta property="og:title"'), "missing OG title for " + item.id);
  assert.ok(html.includes('<link rel="canonical"'), "missing canonical for " + item.id);
}
const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");
assert.ok(sitemap.includes("/p/"), "sitemap must include static content URLs");
console.log("✓ " + items.length + " content preview pages and sitemap checked.");

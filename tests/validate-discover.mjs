import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const items = JSON.parse(await readFile(path.join(root, "data/content.json"), "utf8"));
const page = await readFile(path.join(root, "discover.html"), "utf8");
const home = await readFile(path.join(root, "index.html"), "utf8");
const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");

const cards = [...page.matchAll(/<article class="content-tile discover-tile"/g)];
assert.equal(cards.length, items.length, "all content must be present in static discovery HTML");
assert.ok(page.includes("<title>کشف و جست‌وجوی شعر و نوشته‌های فارسی | نقطه‌مکث</title>"));
assert.ok(page.includes('<meta name="description"'));
assert.ok(page.includes('<link rel="canonical" href="https://amiralisatvati.github.io/noqte-maks/discover.html">'));
assert.ok(page.includes('"@type": "CollectionPage"'), "discovery page needs CollectionPage structured data");
assert.ok(page.includes('id="discover-search"'));
assert.ok(page.includes('id="discover-author"'));
assert.ok(page.includes('id="discover-filters"'));
assert.ok(page.includes('id="discover-results-count"'));
assert.ok(sitemap.includes("/discover.html"), "discovery page must be in sitemap");
assert.ok(!home.includes('id="discover"'), "discovery section must not remain on the home page");
assert.ok(home.includes('href="discover.html"'), "home navigation must link to the discovery page");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

for (const item of items) {
  assert.ok(page.includes('data-item-id="' + escapeHtml(item.id) + '"'), "missing card for " + item.id);
  assert.ok(page.includes('./?item=' + encodeURIComponent(item.id)), "missing open link for " + item.id);
  assert.ok(page.includes(escapeHtml(item.text)), "missing static text for " + item.id);
}

const jsonLdMatch = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(jsonLdMatch, "missing JSON-LD");
const jsonLd = JSON.parse(jsonLdMatch[1]);
assert.equal(jsonLd["@type"], "CollectionPage");
assert.equal(jsonLd.url, "https://amiralisatvati.github.io/noqte-maks/discover.html");

console.log("✓ Discovery page: SEO metadata, structured data, navigation and all " + cards.length + " static cards checked.");

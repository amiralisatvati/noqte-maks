import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeSearchText, matchesDiscoveryFilters } from "../js/discover-utils.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const items = JSON.parse(await readFile(path.join(root, "data/content.json"), "utf8"));
const page = await readFile(path.join(root, "discover.html"), "utf8");
const home = await readFile(path.join(root, "index.html"), "utf8");
const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");
const serviceWorker = await readFile(path.join(root, "sw.js"), "utf8");
const stylesheet = await readFile(path.join(root, "css/style.css"), "utf8");
const discoverScript = await readFile(path.join(root, "js/discover.js"), "utf8");
const appScript = await readFile(path.join(root, "js/app.js"), "utf8");
const hafezHome = home.slice(home.indexOf('id="hafez"'), home.indexOf('id="favorites"'));

assert.equal(normalizeSearchText("  كِتاب   يَسْري "), "کتاب یسری");
assert.equal(normalizeSearchText("يى ك"), "یی ک");
assert.equal(matchesDiscoveryFilters({
  query: "عِشق",
  author: "حافظ",
  activeCategory: "عاشقانه",
  cardAuthor: "حافظ",
  categories: ["عاشقانه", "تأمل‌برانگیز"],
  searchableText: "شعری دربارهٔ عشق و دلبستگی"
}), true);
assert.equal(matchesDiscoveryFilters({
  query: "آزادی",
  author: "حافظ",
  activeCategory: "عاشقانه",
  cardAuthor: "سعدی",
  categories: ["حکمت"],
  searchableText: "شعری دربارهٔ آزادی"
}), false);
assert.ok(discoverScript.includes("matchesDiscoveryFilters"), "discover UI must use tested search logic");
assert.ok(appScript.includes("function revealQuoteWords") && appScript.includes("function setupQuoteSwipe"), "home quote must reveal words and support swipe navigation");
assert.ok(home.includes('<div class="stage">') && home.includes('<svg class="mandala"'), "the home quote must have a decorative mandala stage");
assert.ok(stylesheet.includes("@keyframes spin") && stylesheet.includes("animation: spin 120s"), "the mandala must rotate slowly");
assert.ok(stylesheet.includes("@keyframes orbit-point") && stylesheet.includes("offset-path:ellipse"), "the heading accent point must orbit around the title");
assert.ok(stylesheet.includes("@keyframes pulse") && stylesheet.includes("@keyframes intent"), "the Hafez star must pulse and animate during intention");
assert.ok(stylesheet.includes("translateY(10px) scale(.98)") && appScript.includes("}, 220);"), "the quote card must fade and move when content changes");
assert.ok(hafezHome.includes('class="prompt-ornament star" id="star"'), "the Hafez intention star must be present");
assert.ok(appScript.includes('faalStar: $("#star")') && appScript.includes('setTimeout(resolve, 1400)'), "the Hafez star animation must be triggered before loading a poem");
assert.ok(stylesheet.includes("@media (prefers-reduced-motion: reduce)"), "decorative motion must respect reduced-motion preferences");
assert.ok(stylesheet.includes("--bg: #17263f") && stylesheet.includes("--surface: #2a4160"), "the refreshed palette must be lighter than the previous midnight theme");
assert.ok(serviceWorker.includes('"./discover.html"') && serviceWorker.includes('"./js/discover.js"') && serviceWorker.includes('"./js/discover-utils.js"'));
assert.ok(!appScript.includes("ui.searchResults") && !appScript.includes("activePoet"), "home app must not depend on removed discovery controls");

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
assert.ok(page.includes('id="discover-current-year"'));
assert.ok(page.includes('aria-current="page"'), "discovery navigation must expose the current page");
assert.equal((page.match(/<h1/g) || []).length, 1, "discovery page must have one primary heading");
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

console.log("✓ Discovery SEO/search, lighter palette, mandala, quote transitions, Hafez intention animation and reduced-motion behavior checked.");

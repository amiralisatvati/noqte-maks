import { readFile, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://amiralisatvati.github.io/noqte-maks/";
const content = JSON.parse(await readFile(path.join(root, "data/content.json"), "utf8"));
const fallbacks = JSON.parse(await readFile(path.join(root, "data/hafez-fallbacks.json"), "utf8"));
const discoverTemplate = await readFile(path.join(root, "templates/discover.html"), "utf8");
const allItems = [...content, ...fallbacks];
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[char]);

const discoverCards = content.map((item, index) => {
  const categories = item.categories || [];
  const tags = categories.map((category) => '<span>' + escapeHtml(category) + '</span>').join('');
  const searchText = [item.text, item.author, item.source, ...categories, ...(item.tags || [])].join(' ');
  const source = item.sourceUrl
    ? '<a class="tile-source-link" href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">مشاهدهٔ منبع ↗</a>'
    : '<span class="tile-source-original">متن تألیفی نقطه‌مکث</span>';
  const typeLabel = item.type === "original" ? "متن تألیفی" : "شعر";
  const itemUrl = './?item=' + encodeURIComponent(item.id);
  return '<article class="content-tile discover-tile" data-discover-card data-item-id="' + escapeHtml(item.id) +
    '" data-author="' + escapeHtml(item.author) + '" data-type="' + escapeHtml(item.type) +
    '" data-categories="' + escapeHtml(categories.join('|')) + '" data-search="' + escapeHtml(searchText) +
    '" style="--tile-index:' + index + '">' +
    '<div class="tile-meta"><span class="tile-categories">' + tags + '</span><span class="tile-kind">' + typeLabel + '</span></div>' +
    '<p class="tile-text">' + escapeHtml(item.text) + '</p>' +
    '<div class="tile-credit"><span>— ' + escapeHtml(item.author) + '</span>' +
    '<a class="tile-open" href="' + itemUrl + '" aria-label="بازکردن نوشته از ' + escapeHtml(item.author) + '">↗</a></div>' +
    '<div class="tile-source">' + source + '</div>' +
    '</article>';
}).join('\n');

const discoverCount = content.length.toLocaleString("fa-IR");
const discoverHtml = discoverTemplate
  .replaceAll('<!-- DISCOVER_COUNT -->۳۵', '<!-- DISCOVER_COUNT -->' + discoverCount)
  .replace('<!-- DISCOVER_CARDS -->', discoverCards);
await writeFile(path.join(root, "discover.html"), discoverHtml, "utf8");

const pagesRoot = path.join(root, "p");
await rm(pagesRoot, { recursive: true, force: true });
const urls = [base, new URL("discover.html", base).href, new URL("yalda.html", base).href, new URL("resources.html", base).href];

for (const item of allItems) {
  const id = encodeURIComponent(item.id);
  const route = "p/" + id + "/";
  const pageUrl = new URL(route, base).href;
  const titleText = String(item.text).replace(/\s+/g, " ").slice(0, 62);
  const title = titleText + " — " + item.author + " | نقطه‌مکث";
  const description = String(item.text).replace(/\s+/g, " ").slice(0, 155);
  const attribution = item.sourceUrl
    ? '<a href="' + escapeHtml(item.sourceUrl) + '" rel="noopener noreferrer">مشاهدهٔ منبع</a>'
    : "متن تألیفی نقطه‌مکث";
  const page = '<!doctype html>\n' +
'<html lang="fa" dir="rtl">\n<head>\n' +
'<meta charset="utf-8">\n' +
'<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
'<link rel="stylesheet" href="../../css/style.css">\n' +
'<meta name="robots" content="index,follow">\n' +
'<title>' + escapeHtml(title) + '</title>\n' +
'<meta name="description" content="' + escapeHtml(description) + '">\n' +
'<link rel="canonical" href="' + escapeHtml(pageUrl) + '">\n' +
'<meta property="og:type" content="article">\n' +
'<meta property="og:locale" content="fa_IR">\n' +
'<meta property="og:site_name" content="نقطه‌مکث">\n' +
'<meta property="og:title" content="' + escapeHtml(title) + '">\n' +
'<meta property="og:description" content="' + escapeHtml(description) + '">\n' +
'<meta property="og:url" content="' + escapeHtml(pageUrl) + '">\n' +
'<meta property="og:image" content="' + base + 'assets/og-cover.png">\n' +
'<meta name="twitter:card" content="summary_large_image">\n' +
'<meta http-equiv="refresh" content="18;url=../../?item=' + id + '">\n' +
'<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0,rgba(34,211,238,.10),transparent 45%),#0b1020;color:#e6eaf5;font:16px/2 Vazirmatn,Tahoma,sans-serif}main{max-width:760px;margin:8vh auto;padding:32px}article{background:linear-gradient(145deg,#1b2545,#131a33);color:#e6eaf5;padding:clamp(24px,6vw,58px);border:1px solid #243056;border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.35)}blockquote{white-space:pre-line;font:500 24px/2.2 "Noto Naskh Arabic",Tahoma,serif;text-align:center}a{color:#67e8f9}article a{color:#22d3ee}small{display:block;color:#93a0c4;text-align:center;margin-top:24px}</style>\n' +
'</head>\n<body><main><article>\n' +
'<p>نقطه‌مکث · ' + (item.type === "original" ? "متن تألیفی" : String(item.id).startsWith("hafez-") ? "غزل حافظ" : "گزیدهٔ ادبی") + '</p>\n' +
'<blockquote>' + escapeHtml(item.text) + '</blockquote>\n' +
'<p>— ' + escapeHtml(item.author) + '</p>\n' +
'<p>' + attribution + '</p>\n' +
'<p><a href="../../?item=' + id + '">بازکردن در نقطه‌مکث ↗</a></p>\n' +
'</article><small>این صفحه برای پیش‌نمایش لینک و موتورهای جست‌وجو ساخته شده است.</small></main></body>\n</html>';
  const target = path.join(root, route, "index.html");
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, page, "utf8");
  urls.push(pageUrl);
}

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
urls.map((url) => '  <url><loc>' + escapeHtml(url) + '</loc></url>').join("\n") +
'\n</urlset>\n';
await writeFile(path.join(root, "sitemap.xml"), sitemap, "utf8");
console.log("Generated " + allItems.length + " static content and offline Hafez pages plus the searchable discovery page.");

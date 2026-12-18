import { readFile, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://amiralisatvati.github.io/noqte-maks/";
const content = JSON.parse(await readFile(path.join(root, "data/content.json"), "utf8"));
const fallbacks = JSON.parse(await readFile(path.join(root, "data/hafez-fallbacks.json"), "utf8"));
const allItems = [...content, ...fallbacks];
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[char]);
const pagesRoot = path.join(root, "p");
await rm(pagesRoot, { recursive: true, force: true });
const urls = [base];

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
'<style>body{margin:0;background:#0d1b2a;color:#edf0eb;font:16px/2 Vazirmatn,Tahoma,sans-serif}main{max-width:760px;margin:9vh auto;padding:32px}article{background:#f4ecda;color:#30271e;padding:clamp(24px,6vw,58px);border:1px solid #d9b46a;outline:1px solid #d9b46a;outline-offset:6px}blockquote{white-space:pre-line;font:500 24px/2.2 "Noto Naskh Arabic",Tahoma,serif;text-align:center}a{color:#d9b46a}article a{color:#76552a}small{display:block;color:#9daeb4;text-align:center;margin-top:24px}</style>\n' +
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
console.log("Generated " + allItems.length + " static content and offline Hafez pages.");

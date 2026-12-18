import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { isValidItem } from "../js/data.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = async (relative) => JSON.parse(await readFile(path.join(root, relative), "utf8"));
const content = await readJson("data/content.json");
const fallbacks = await readJson("data/hafez-fallbacks.json");
const interpretations = await readJson("data/interpretations.json");

const fail = (message) => { console.error(`✗ ${message}`); process.exitCode = 1; };
const ids = new Set();
const textSet = new Set();
let verifiedCount = 0;
let originalCount = 0;

if (!Array.isArray(content) || content.length === 0) fail("بانک محتوا باید آرایه‌ای غیرخالی باشد.");
for (const item of content) {
  if (!item || typeof item !== "object") { fail("یک رکورد نامعتبر در بانک محتوا پیدا شد."); continue; }
  if (!isValidItem(item)) fail(`رکورد با فیلتر برنامه سازگار نیست: ${item.id || "بدون شناسه"}`);
  if (!item.id || typeof item.id !== "string") fail("رکوردی بدون شناسهٔ متنی یکتا وجود دارد.");
  if (ids.has(item.id)) fail(`شناسهٔ تکراری: ${item.id}`);
  ids.add(item.id);
  if (typeof item.text !== "string" || !item.text.trim()) fail(`متن خالی/نامعتبر: ${item.id}`);
  const normalized = (item.text || "").replace(/[\u200c\s]+/g, " ").trim();
  if (textSet.has(normalized)) fail(`متن تکراری: ${item.id}`);
  textSet.add(normalized);
  if (typeof item.author !== "string" || !item.author.trim()) fail(`نویسندهٔ خالی: ${item.id}`);
  if (!Array.isArray(item.categories) || !item.categories.length) fail(`دسته‌بندی ندارد: ${item.id}`);
  if (item.verified === true) {
    verifiedCount += 1;
    try {
      const source = new URL(item.sourceUrl);
      if (source.protocol !== "https:" || source.hostname !== "ganjoor.net") fail(`منبع HTTPS گنجور معتبر ندارد: ${item.id}`);
    } catch { fail(`نشانی منبع نامعتبر است: ${item.id}`); }
    if (typeof item.source !== "string" || !item.source.trim()) fail(`نام منبع خالی است: ${item.id}`);
  } else {
    originalCount += 1;
    if (item.type !== "original" || item.author !== "نقطه‌مکث · متن تألیفی" || item.source !== "متن تألیفی نقطه‌مکث") fail(`متن تألیفی درست برچسب‌گذاری نشده: ${item.id}`);
  }
}

const fallbackIds = new Set();
for (const item of fallbacks) {
  if (!item.id || fallbackIds.has(item.id)) fail(`شناسهٔ پشتیبان نامعتبر یا تکراری: ${item.id}`);
  fallbackIds.add(item.id);
  if (!item.text?.trim()) fail(`غزل پشتیبان بدون متن: ${item.id}`);
  if (item.author !== "حافظ" || item.verified !== true || !/^https:\/\//.test(item.sourceUrl || "")) {
    fail(`انتساب/منبع غزل پشتیبان کامل نیست: ${item.id}`);
  }
}

if (!fallbacks.length) fail("حداقل یک غزل پشتیبان لازم است.");
if (!Array.isArray(interpretations)) fail("بانک تعبیرها باید یک آرایهٔ JSON باشد.");
for (const interpretation of interpretations) {
  if (!interpretation.poemId || !interpretation.interpretation?.trim() || interpretation.verified !== true) fail("هر تعبیر باید شناسه، متن و وضعیت تأیید داشته باشد.");
  if (!/^https:\/\//.test(interpretation.sourceUrl || "")) fail(`منبع تعبیر معتبر نیست: ${interpretation.poemId}`);
}
if (content.length !== 20) console.warn(`توجه: تعداد نوشته‌ها ${content.length} است؛ README را با این مقدار هماهنگ کنید.`);
if (process.exitCode) {
  console.error("\nبررسی داده‌ها ناموفق بود.");
} else {
  console.log("✓ ساختار JSON معتبر است.");
  console.log(`✓ ${content.length} نوشته: ${verifiedCount} مورد دارای منبع، ${originalCount} متن تألیفی.`);
  console.log(`✓ ${fallbacks.length} غزل پشتیبان حافظ، دارای منبع مشخص.`);
  console.log(`✓ ${interpretations.length} تعبیر تأییدشده (بدون تعبیر ساختگی).`);
  console.log("✓ شناسه‌ها و متن‌ها تکراری نیستند.");
}

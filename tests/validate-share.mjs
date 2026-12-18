import assert from "node:assert/strict";
import { createShareUrl, shareHeading, shareText, drawShareCard } from "../js/share.js";

globalThis.window = { location: { href: "https://amiralisatvati.github.io/noqte-maks/?old=1#about" } };
globalThis.document = { fonts: { ready: Promise.resolve() } };
const item = {
  id: "verse-hafez-184-01",
  text: Array.from({ length: 10 }, (_, i) => `مصراع آزمایشی شمارهٔ ${i + 1}`).join("\n"),
  author: "حافظ",
  source: "گنجور · غزلیات حافظ · غزل ۱۸۴",
  sourceUrl: "https://ganjoor.net/hafez/ghazal/sh184"
};

const shared = createShareUrl(item);
assert.equal(shared, "https://amiralisatvati.github.io/noqte-maks/p/verse-hafez-184-01/");
assert.match(shareText(item), /حافظ/);
assert.match(shareText(item), /ganjoor\.net/);
const hafezItem = { ...item, id: "hafez-2130", type: "hafez", text: "غزل حافظ" };
assert.equal(shareHeading(hafezItem, "سارا"), "فالِ سارا");
assert.equal(createShareUrl({ ...hafezItem, id: "hafez-2313", offlineFallback: true }), "https://amiralisatvati.github.io/noqte-maks/p/hafez-2313/");
assert.equal(createShareUrl({ ...hafezItem, id: "hafez-9999", offlineFallback: false }), "https://amiralisatvati.github.io/noqte-maks/?item=hafez-9999");
assert.equal(shareHeading(item, "سارا"), "نقطهٔ سارا");
assert.match(shareText(hafezItem, { displayName: "سارا" }), /^فالِ سارا/);
assert.match(shareText(item, { displayName: "سارا" }), /^نقطهٔ سارا/);

const drawn = [];
const context = {
  measureText: (value) => ({ width: String(value).length * 12 }),
  fillRect: () => {},
  strokeRect: () => {},
  fillText: (...args) => drawn.push(args[0])
};
const canvas = { width: 0, height: 0, getContext: () => context };
await drawShareCard(canvas, item, "1200x630");
assert.equal(canvas.width, 1200);
assert.equal(canvas.height, 630);
assert.ok(drawn.some((line) => String(line).includes("…")), "متن افقی باید برای جلوگیری از هم‌پوشانی کوتاه شود.");
await assert.rejects(() => drawShareCard(canvas, item, "1080x630"), /اندازهٔ تصویر پشتیبانی نمی‌شود/);
console.log("✓ پیوند اختصاصی، متن قابل اشتراک و اندازه/کوتاه‌سازی کارت تصویری بررسی شد.");

import assert from "node:assert/strict";
import { getRandomFaal, getHafezPoemById } from "../js/hafez.js";

const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async (url, options = {}) => {
    assert.match(String(url), /\/api\/ganjoor\/hafez\/faal$/);
    assert.equal(options.method, "GET");
    return new Response(JSON.stringify({
      id: 184,
      title: "غزل شمارهٔ ۱۸۴",
      plainText: "الا یا ایها الساقی ادر کاساً و ناولها\\nکه عشق آسان نمود اول ولی افتاد مشکل‌ها",
      fullUrl: "/hafez/ghazal/sh184"
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const poem = await getRandomFaal([]);
  assert.equal(poem.id, "hafez-184");
  assert.equal(poem.author, "حافظ");
  assert.equal(poem.offlineFallback, false);
  assert.match(poem.sourceUrl, /^https:\/\/ganjoor\.net\//);
  assert.match(poem.text, /الساقی/);

  const originalFetchForId = globalThis.fetch;
  globalThis.fetch = async (url) => new Response(JSON.stringify({
    id: 184,
    title: "غزل شمارهٔ ۱۸۴",
    plainText: "متن غزل",
    fullUrl: "/hafez/ghazal/sh184"
  }), { status: 200, headers: { "content-type": "application/json" } });
  const sharedPoem = await getHafezPoemById(184);
  assert.equal(sharedPoem.id, "hafez-184");
  globalThis.fetch = async () => new Response(JSON.stringify({
    id: 66,
    plainText: "متن نامرتبط",
    fullUrl: "/saadi/divan/ghazals/sh66"
  }), { status: 200, headers: { "content-type": "application/json" } });
  await assert.rejects(() => getHafezPoemById(66), /تعلق ندارد/);
  globalThis.fetch = async () => { throw new TypeError("network unavailable"); };
  const fallback = await getRandomFaal([{
    id: "hafez-184",
    title: "غزل شمارهٔ ۱۸۴",
    text: "متن غزل پشتیبان",
    author: "حافظ",
    source: "گنجور · غزلیات حافظ · غزل ۱۸۴",
    sourceUrl: "https://ganjoor.net/hafez/ghazal/sh184",
    verified: true
  }]);
  assert.equal(fallback.offlineFallback, true);
  assert.equal(fallback.id, "hafez-184");
  assert.match(fallback.source, /نسخهٔ محلی پشتیبان/);
  globalThis.fetch = originalFetchForId;
  console.log("✓ فال تصادفی و لینک اشتراکی حافظ پردازش شد؛ شناسهٔ شاعر دیگر رد و پشتیبان محلی در خطا فعال شد.");
} finally {
  globalThis.fetch = originalFetch;
}

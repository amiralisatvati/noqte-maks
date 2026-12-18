export async function loadLocalContent() {
  const url = new URL("../data/content.json", import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error("بانک محتوای محلی بارگذاری نشد.");
  const items = await response.json();
  if (!Array.isArray(items)) throw new TypeError("ساختار بانک محتوا معتبر نیست.");
  return items.filter(isValidItem);
}

export async function loadHafezFallbacks() {
  const url = new URL("../data/hafez-fallbacks.json", import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error("بانک پشتیبان حافظ در دسترس نیست.");
  const items = await response.json();
  if (!Array.isArray(items)) throw new TypeError("ساختار بانک پشتیبان حافظ معتبر نیست.");
  return items.filter((item) => item && typeof item.id === "string" && typeof item.text === "string" && item.verified === true);
}

export function isValidItem(item) {
  return Boolean(
    item &&
    typeof item.id === "string" &&
    typeof item.text === "string" &&
    item.text.trim() &&
    typeof item.author === "string" &&
    Array.isArray(item.categories) &&
    typeof item.verified === "boolean" &&
    (item.verified ? typeof item.sourceUrl === "string" : item.source === "متن تألیفی نقطه‌مکث")
  );
}

export function normalizeSearch(value = "") {
  return String(value)
    .toLocaleLowerCase("fa-IR")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۀة]/g, "ه")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\u200c\s]+/g, " ")
    .trim();
}

export function searchContent(items, query) {
  const needle = normalizeSearch(query);
  if (!needle) return items;
  const terms = needle.split(" ").filter(Boolean);
  return items.filter((item) => {
    const haystack = normalizeSearch([
      item.text,
      item.author,
      item.source,
      ...(item.categories || []),
      ...(item.tags || [])
    ].join(" "));
    return terms.every((term) => haystack.includes(term));
  });
}

export function getContentLabel(item) {
  if (item.type === "original") return "متن تألیفی";
  if ((item.text || "").split("\n").filter(Boolean).length <= 2) return "بیت منتخب";
  return "شعر";
}

export function buildShareId(item) {
  return item.shareId || item.id;
}

export async function loadInterpretations() {
  const url = new URL("../data/interpretations.json", import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error("برداشت‌های ادبی بارگذاری نشدند.");
  const items = await response.json();
  if (!Array.isArray(items)) throw new TypeError("ساختار برداشت‌های ادبی معتبر نیست.");
  return items.filter((item) => item && typeof item.poemId === "string" && typeof item.interpretation === "string");
}

const API_ROOT = "https://api.ganjoor.net/api/ganjoor";
let activeFaalRequest = null;
let lastRequestAt = 0;

function pick(object, keys) {
  for (const key of keys) {
    if (object && object[key] !== undefined && object[key] !== null && object[key] !== "") return object[key];
  }
  return null;
}

function plainVerses(verses) {
  if (!Array.isArray(verses)) return "";
  return verses.map((verse) => {
    if (typeof verse === "string") return verse;
    const one = pick(verse, ["verse1", "Verse1", "v1", "V1", "first", "First", "hemistich1", "Hemistich1"]);
    const two = pick(verse, ["verse2", "Verse2", "v2", "V2", "second", "Second", "hemistich2", "Hemistich2"]);
    if (one || two) return [one, two].filter(Boolean).join("     ");
    return pick(verse, ["text", "Text", "plainText", "PlainText"]) || "";
  }).filter(Boolean).join("\n");
}

function toPoem(raw, { requireHafezPath = false } = {}) {
  if (!raw || typeof raw !== "object") throw new TypeError("پاسخ گنجور ساختار قابل‌شناسی ندارد.");
  const text = pick(raw, ["plainText", "PlainText"]) || plainVerses(pick(raw, ["verses", "Verses"]));
  const id = pick(raw, ["id", "Id"]);
  if (typeof text !== "string" || !text.trim() || !id) {
    throw new TypeError("متن کامل غزل در پاسخ گنجور پیدا نشد.");
  }
  const fullUrl = pick(raw, ["fullUrl", "FullUrl"]);
  let sourceUrl = "https://ganjoor.net";
  let sourcePath = "";
  if (typeof fullUrl === "string" && fullUrl.trim()) {
    try {
      const parsed = new URL(fullUrl, "https://ganjoor.net");
      if (parsed.protocol === "https:" && ["ganjoor.net", "www.ganjoor.net"].includes(parsed.hostname)) {
        sourcePath = parsed.pathname;
        sourceUrl = parsed.href;
      }
    } catch {
      sourcePath = "";
    }
  }
  if (requireHafezPath && !/^\/hafez\//i.test(sourcePath)) {
    throw new TypeError("این شناسه به غزل حافظ تعلق ندارد یا منبع آن قابل تأیید نیست.");
  }
  return {
    id: `hafez-${id}`,
    apiId: Number(id),
    title: pick(raw, ["title", "Title", "fullTitle", "FullTitle"]) || `غزل شمارهٔ ${id}`,
    text: text.trim(),
    author: "حافظ",
    type: "hafez",
    source: "گنجور · فال حافظ (API زنده)",
    sourceUrl,
    verified: true,
    offlineFallback: false,
    categories: ["حافظ", "فال حافظ"]
  };
}

async function requestJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP_${response.status}`);
    const body = await response.json();
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getRandomFaal(fallbacks = []) {
  if (activeFaalRequest) return activeFaalRequest;
  const now = Date.now();
  const delay = Math.max(0, 2200 - (now - lastRequestAt));
  activeFaalRequest = (async () => {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    lastRequestAt = Date.now();
    try {
      const raw = await requestJson(`${API_ROOT}/hafez/faal`);
      return toPoem(raw);
    } catch (error) {
      if (fallbacks.length) {
        const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        return {
          ...fallback,
          id: fallback.id,
          type: "hafez",
          categories: ["حافظ", "فال حافظ"],
          offlineFallback: true,
          source: `${fallback.source} · نسخهٔ محلی پشتیبان`,
          errorCode: error?.name === "AbortError" ? "timeout" : "network-or-api"
        };
      }
      throw error;
    }
  })();
  try {
    return await activeFaalRequest;
  } finally {
    activeFaalRequest = null;
  }
}

export async function getHafezPoemById(id) {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId < 1) throw new TypeError("شناسهٔ غزل معتبر نیست.");
  const raw = await requestJson(`${API_ROOT}/poem/${numericId}`);
  return toPoem(raw, { requireHafezPath: true });
}

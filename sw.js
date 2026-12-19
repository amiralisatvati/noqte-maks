const CACHE = "noqte-maks-v22";
const CORE = [
  "./", "./index.html", "./discover.html", "./yalda.html", "./resources.html", "./css/style.css", "./css/yalda.css", "./css/yalda-extras.css", "./css/yalda-plus.css", "./js/yalda-plus.js", "./css/yalda-wishes.css", "./js/yalda-wishes-config.js", "./js/yalda-wishes.js",
  "./js/app.js", "./js/site-mood.js", "./js/yalda.js", "./js/yalda-extras.js", "./js/discover.js", "./js/discover-utils.js", "./js/data.js", "./js/hafez.js", "./js/share.js",
  "./js/storage.js", "./js/profile.js", "./data/content.json",
  "./data/hafez-fallbacks.json", "./data/interpretations.json",
  "./manifest.webmanifest", "./assets/favicon.svg", "./assets/pwa-icon.svg",
  "./assets/logo/mark.svg",
  "./assets/fonts/Vazirmatn-Regular.woff2",
  "./assets/fonts/Vazirmatn-Medium.woff2",
  "./assets/fonts/Vazirmatn-Bold.woff2",
  "./assets/fonts/ArefRuqaa-Regular.ttf",
  "./assets/fonts/ArefRuqaa-Bold.ttf",
  "./assets/fonts/NotoNaskhArabic-Regular.ttf",
  "./assets/fonts/NotoNaskhArabic-Medium.ttf",
  "./assets/fonts/IranNastaliq.ttf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && (request.destination === "document" || url.pathname.endsWith(".json") || url.pathname.endsWith(".css") || url.pathname.endsWith(".js"))) {
        const cache = await caches.open(CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
      throw error;
    }
  })());
});

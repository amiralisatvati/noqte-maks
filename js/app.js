import { loadLocalContent, loadHafezFallbacks, loadInterpretations, searchContent, getContentLabel } from "./data.js";
import {
  getFavorites, saveFavorite, removeFavorite, getHistory, addHistory,
  clearHistory, registerView, isFavorite
} from "./storage.js";
import { getRandomFaal, getHafezPoemById } from "./hafez.js";
import { createShareUrl, shareHeading, shareText, copyText, drawShareCard, canvasToBlob } from "./share.js";
import { getDisplayName, saveDisplayName, clearDisplayName } from "./profile.js";

const $ = (selector, root = document) => root.querySelector(selector);
const state = {
  items: [],
  fallbacks: [],
  interpretations: [],
  profileName: "",
  current: null,
  currentFaal: null,
  activeFilter: "all",
  activePoet: "all",
  recentIds: [],
  faalHistory: [],
  toastTimer: null,
  shareItem: null
};

const ui = {
  quoteCard: $(".quote-card"),
  quoteText: $("#content-text"),
  quoteAuthor: $("#content-author"),
  quoteKind: $("#content-kind"),
  quoteSource: $("#content-source"),
  quoteSerial: $("#content-serial"),
  nextContent: $("#next-content"),
  shareContent: $("#share-content"),
  favoriteContent: $("#favorite-content"),
  imageContent: $("#image-content"),
  filters: $("#category-filters"),
  searchInput: $("#search-input"),
  searchResults: $("#search-results"),
  resultsCount: $("#results-count"),
  discoverRandom: $("#discover-random"),
  favoritesList: $("#favorites-list"),
  favoritesCount: $("#favorites-count"),
  historyList: $("#history-list"),
  clearHistory: $("#clear-history"),
  faalPrompt: $("#hafez-prompt"),
  faalResult: $("#hafez-result"),
  getFaal: $("#get-faal"),
  hafezTitle: $("#hafez-poem-title"),
  hafezText: $("#hafez-poem-text"),
  hafezSource: $("#hafez-source"),
  hafezMode: $("#hafez-mode"),
  hafezStatus: $("#hafez-status"),
  poetFilter: $("#poet-filter"),
  focusButton: $("#focus-content"),
  focusDialog: $("#focus-dialog"),
  focusText: $("#focus-text"),
  focusAuthor: $("#focus-author"),
  retryLoad: null,
  faalHistoryList: $("#faal-history-list"),
  newFaal: $("#new-faal"),
  copyFaal: $("#copy-faal"),
  shareFaal: $("#share-faal"),
  printFaal: $("#print-faal"),
  favoriteFaal: $("#favorite-faal"),
  imageDialog: $("#image-dialog"),
  imageSize: $("#image-size"),
  shareCanvas: $("#share-canvas"),
  downloadImage: $("#download-image"),
  shareImage: $("#share-image"),
  shareDialog: $("#share-dialog"),
  shareDialogPreview: $("#share-dialog-preview"),
  hafezInterpretation: $("#hafez-interpretation"),
  profileOpen: $("#profile-open"),
  profileDialog: $("#profile-dialog"),
  profileForm: $("#profile-form"),
  profileNameInput: $("#profile-name"),
  profileBadge: $("#profile-badge"),
  todayButton: $("#today-content"),
  todayDate: $("#today-date"),
  exportFavorites: $("#export-favorites"),
  importFavorites: $("#import-favorites"),
  importFavoriteFile: $("#favorite-import-file")
};

function updateProfileBadge() {
  ui.profileBadge.textContent = state.profileName ? `سلام، ${state.profileName}` : "ثبت نام / نام شما";
  ui.profileOpen.setAttribute("aria-label", state.profileName ? `ویرایش نام نمایشی: ${state.profileName}` : "ثبت نام با نام نمایشی");
}

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function setSource(target, item) {
  target.replaceChildren();
  const label = item.verified ? "منبع:" : "";
  if (label) {
    const prefix = document.createElement("span");
    prefix.textContent = `${label} `;
    target.append(prefix);
  }
  if (item.sourceUrl) {
    const link = document.createElement("a");
    link.href = item.sourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.source || "مشاهدهٔ منبع";
    target.append(link);
  } else {
    const text = document.createElement("span");
    text.textContent = item.source || "متن تألیفی";
    target.append(text);
  }
}

function renderCurrent(item, { addToHistory = true, scroll = false } = {}) {
  if (!item || typeof item.text !== "string") return;
  state.current = item;
  ui.quoteCard.classList.add("is-changing");
  window.setTimeout(() => {
    ui.quoteText.textContent = item.text;
    ui.quoteAuthor.textContent = item.author ? `— ${item.author}` : "";
    ui.quoteKind.textContent = getContentLabel(item);
    ui.quoteSerial.textContent = `NO. ${String(item.id).slice(-3).toUpperCase()}`;
    setSource(ui.quoteSource, item);
    ui.favoriteContent.setAttribute("aria-pressed", String(isFavorite(item.id)));
    ui.favoriteContent.setAttribute("aria-label", isFavorite(item.id) ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها");
    ui.favoriteContent.title = isFavorite(item.id) ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها";
    ui.quoteText.style.fontSize = item.text.split("\n").filter(Boolean).length > 4 ? "21px" : "";
    ui.quoteCard.classList.remove("is-changing");
  }, 130);
  if (addToHistory) {
    addHistory(item);
    registerView(item.id);
    state.recentIds = [item.id, ...state.recentIds.filter((id) => id !== item.id)].slice(0, 7);
    renderHistory();
  }
  if (scroll) document.querySelector("#home").scrollIntoView({ behavior: "smooth", block: "start" });
}

function matchesFilter(item, filter) {
  if (filter === "all") return true;
  if (filter === "شعر") return item.type === "poem";
  if (filter === "جمله‌های کوتاه") return item.type === "original";
  return (item.categories || []).includes(filter);
}

function filteredItems() {
  return state.items.filter((item) =>
    matchesFilter(item, state.activeFilter) &&
    (state.activePoet === "all" || item.author === state.activePoet)
  );
}

function renderStats() {
  const count = state.items.length;
  const poets = new Set(state.items.filter((item) => item.verified === true).map((item) => item.author));
  const itemStat = document.querySelector('[data-stat="items"]');
  const authorStat = document.querySelector('[data-stat="authors"]');
  if (itemStat) itemStat.textContent = count.toLocaleString("fa-IR");
  if (authorStat) authorStat.textContent = poets.size.toLocaleString("fa-IR");
}

function renderPoetOptions() {
  const current = state.activePoet;
  ui.poetFilter.replaceChildren(new Option("همهٔ شاعران", "all"));
  const poets = [...new Set(state.items.filter((item) => item.verified === true).map((item) => item.author))].sort((a,b) => a.localeCompare(b, "fa"));
  poets.forEach((poet) => ui.poetFilter.add(new Option(poet, poet)));
  ui.poetFilter.value = poets.includes(current) ? current : "all";
}

function showToday() {
  if (!state.items.length) return;
  const now = new Date();
  const dayKey = now.getFullYear() * 372 + now.getMonth() * 31 + now.getDate();
  const item = state.items[Math.abs(dayKey) % state.items.length];
  ui.todayDate.textContent = now.toLocaleDateString("fa-IR", { dateStyle: "long" });
  renderCurrent(item, { scroll: true });
}

function chooseRandom(items, prioritizeLowViews = false) {
  if (!items.length) return null;
  let candidates = items.filter((item) => item.id !== state.current?.id && !state.recentIds.includes(item.id));
  if (!candidates.length) candidates = items.filter((item) => item.id !== state.current?.id);
  if (!candidates.length) candidates = items;
  if (prioritizeLowViews) {
    const views = readViews();
    const minCount = Math.min(...candidates.map((item) => Number(views[item.id]) || 0));
    candidates = candidates.filter((item) => (Number(views[item.id]) || 0) <= minCount + 1);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function readViews() {
  try { return JSON.parse(localStorage.getItem("noqte-maks:v1:views") || "{}"); }
  catch { return {}; }
}

function showRandom() {
  const item = chooseRandom(filteredItems());
  if (!item) {
    notify("در این دسته هنوز محتوایی ثبت نشده است.");
    return;
  }
  renderCurrent(item);
}

function createTile(item, { favorite = false } = {}) {
  const article = document.createElement("article");
  article.className = "content-tile";
  const meta = document.createElement("div");
  meta.className = "tile-meta";
  const tags = document.createElement("span");
  tags.className = "tile-categories";
  for (const category of (item.categories || []).slice(0, 2)) {
    const chip = document.createElement("span");
    chip.textContent = category;
    tags.append(chip);
  }
  const kind = document.createElement("span");
  kind.textContent = item.type === "original" ? "تألیفی" : "شعر";
  meta.append(tags, kind);
  const text = document.createElement("p");
  text.className = "tile-text";
  text.textContent = item.text.length > 150 ? `${item.text.slice(0, 150).trim()}…` : item.text;
  const credit = document.createElement("div");
  credit.className = "tile-credit";
  const author = document.createElement("span");
  author.textContent = item.author || "بی‌نام";
  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.alignItems = "center";
  const open = document.createElement("button");
  open.type = "button";
  open.className = "tile-open";
  open.textContent = "↗";
  open.setAttribute("aria-label", "نمایش این متن");
  open.addEventListener("click", () => renderCurrent(item, { scroll: true }));
  actions.append(open);
  if (favorite) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "tile-open";
    remove.textContent = "♡";
    remove.title = "حذف از علاقه‌مندی‌ها";
    remove.setAttribute("aria-label", "حذف از علاقه‌مندی‌ها");
    remove.addEventListener("click", () => {
      removeFavorite(item.id);
      renderFavorites();
      if (state.current?.id === item.id) {
        ui.favoriteContent.setAttribute("aria-pressed", "false");
        ui.favoriteContent.setAttribute("aria-label", "افزودن به علاقه‌مندی‌ها");
      }
      notify("از علاقه‌مندی‌ها حذف شد.");
    });
    actions.append(remove);
  }
  credit.append(author, actions);
  article.append(meta, text, credit);
  return article;
}

function renderResults(items = filteredItems()) {
  ui.searchResults.replaceChildren();
  ui.resultsCount.textContent = `${items.length.toLocaleString("fa-IR")} نوشته`;
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "چیزی با این مشخصات پیدا نشد. واژهٔ دیگری را امتحان کن.";
    ui.searchResults.append(empty);
    return;
  }
  const fragment = document.createDocumentFragment();
  items.forEach((item) => fragment.append(createTile(item)));
  ui.searchResults.append(fragment);
}

function downloadFavorites() {
  const favorites = getFavorites();
  const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), favorites }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "noqte-maks-favorites.json";
  link.click();
  URL.revokeObjectURL(url);
  notify(`خروجی ${favorites.length.toLocaleString("fa-IR")} علاقه‌مندی آماده شد.`);
}

async function importFavorites(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const entries = Array.isArray(parsed) ? parsed : parsed?.favorites;
    if (!Array.isArray(entries)) throw new TypeError("ساختار فایل باید آرایهٔ علاقه‌مندی‌ها باشد.");
    const allowed = new Map([...state.items, ...state.fallbacks].map((item) => [item.id, item]));
    let imported = 0;
    for (const candidate of entries) {
      if (!candidate || typeof candidate.id !== "string" || !allowed.has(candidate.id)) continue;
      const result = saveFavorite(allowed.get(candidate.id));
      if (result.saved) imported += 1;
    }
    renderFavorites();
    notify(`${imported.toLocaleString("fa-IR")} مورد وارد شد؛ موارد نامعتبر نادیده گرفته شدند.`);
  } catch (error) {
    notify(error.message || "فایل JSON معتبر نیست.");
  } finally {
    ui.importFavoriteFile.value = "";
  }
}

function openFocusMode() {
  if (!state.current) return;
  ui.focusText.textContent = state.current.text;
  ui.focusAuthor.textContent = state.current.author ? `— ${state.current.author}` : "";
  if (typeof ui.focusDialog.showModal === "function") ui.focusDialog.showModal();
}

function renderFavorites() {
  const favorites = getFavorites();
  ui.favoritesList.replaceChildren();
  ui.favoritesCount.textContent = `${favorites.length.toLocaleString("fa-IR")} مورد`;
  if (!favorites.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "هنوز چیزی اینجا نگذاشته‌ای. هر متنی را دوست داشتی، با نشان قلب نگهش دار.";
    ui.favoritesList.append(empty);
    return;
  }
  favorites.forEach((item) => ui.favoritesList.append(createTile(item, { favorite: true })));
}

function renderHistory() {
  const history = getHistory();
  ui.historyList.replaceChildren();
  if (!history.length) {
    const empty = document.createElement("span");
    empty.className = "small-muted";
    empty.textContent = "هنوز مکثی ثبت نشده است.";
    ui.historyList.append(empty);
    return;
  }
  history.slice(0, 8).forEach((entry) => {
    const button = document.createElement("button");
    button.className = "history-chip";
    button.type = "button";
    button.textContent = `${entry.title} · ${entry.author}`;
    button.addEventListener("click", async () => {
      const local = state.items.find((item) => item.id === entry.id);
      if (local) {
        renderCurrent(local, { scroll: true });
        return;
      }
      if (entry.id.startsWith("hafez-")) {
        const fallback = state.fallbacks.find((item) => item.id === entry.id);
        if (fallback) renderCurrent({ ...fallback, type: "hafez", categories: ["حافظ", "فال حافظ"] }, { scroll: true });
      }
    });
    ui.historyList.append(button);
  });
}

function addToFavorites(item) {
  const result = saveFavorite(item);
  renderFavorites();
  if (result.saved) notify("به گوشهٔ دنجت اضافه شد.");
  else notify("این نوشته از قبل در علاقه‌مندی‌هاست.");
  return result.saved;
}

function selectFilter(filter) {
  state.activeFilter = filter;
  ui.filters.querySelectorAll("[data-filter]").forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderResults();
}

function openShareDialog(item) {
  if (!item) return;
  state.shareItem = item;
  ui.shareDialog.querySelector("#share-dialog-title").textContent = shareHeading(item, state.profileName);
  ui.shareDialogPreview.textContent = `${shareHeading(item, state.profileName)}\n\n${item.text.slice(0, 115)}${item.text.length > 115 ? "…" : ""} — ${item.author || "نقطه‌مکث"}`;
  if (typeof ui.shareDialog.showModal === "function") ui.shareDialog.showModal();
  else notify("اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود.");
}

function shareTo(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function addFaalHistory(item) {
  state.faalHistory = [item, ...state.faalHistory.filter((entry) => entry.id !== item.id)].slice(0, 8);
  ui.faalHistoryList.replaceChildren();
  state.faalHistory.forEach((entry) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "faal-history-item";
    button.textContent = entry.title;
    button.addEventListener("click", () => renderHafez(entry, { history: false }));
    ui.faalHistoryList.append(button);
  });
}

function renderHafez(item, { history = true } = {}) {
  state.currentFaal = item;
  ui.faalPrompt.hidden = true;
  ui.faalResult.hidden = false;
  ui.hafezTitle.textContent = item.title || "غزل حافظ";
  ui.hafezText.textContent = item.text;
  ui.hafezSource.href = item.sourceUrl || "https://ganjoor.net";
  ui.hafezSource.textContent = item.sourceUrl ? "مشاهدهٔ اثر در گنجور ↗" : "گنجور ↗";
  ui.hafezMode.hidden = !item.offlineFallback;
  ui.hafezMode.textContent = "نسخهٔ محلی پشتیبان";
  const reading = state.interpretations.find((entry) => entry.poemId === item.id);
  $("#hafez-interpretation-label").textContent = reading?.label || "برداشت ادبی نقطه‌مکث";
  ui.hafezInterpretation.textContent = reading?.interpretation
    || "برای این غزل هنوز برداشتی در دفتر نقطه‌مکث ثبت نشده است. متن کامل غزل را می‌توانی از پیوند گنجور بخوانی.";
  $("#hafez-interpretation-note").textContent = reading
    ? "این یک خوانش ادبی مستقل از نقطه‌مکث است؛ نه پیش‌گویی و نه تعبیر قطعی یا نقل‌قول از حافظ."
    : "برداشت مستقل این غزل هنوز آماده نشده است.";
  ui.favoriteFaal.setAttribute("aria-pressed", String(isFavorite(item.id)));
  ui.favoriteFaal.textContent = isFavorite(item.id) ? "♥ ذخیره شده" : "♡ ذخیره فال";
  ui.hafezStatus.textContent = item.offlineFallback
    ? "اتصال زنده به گنجور برقرار نشد؛ این غزل از بانک محلیِ تأییدشده نمایش داده شده است."
    : "فال از گنجور دریافت شد.";
  if (history) addFaalHistory(item);
}

async function handleFaal() {
  ui.getFaal.disabled = true;
  ui.newFaal.disabled = true;
  ui.hafezStatus.textContent = "چند لحظه برای نیت کردن…";
  ui.faalPrompt.classList.add("is-thinking");
  try {
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      await new Promise((resolve) => window.setTimeout(resolve, 1150));
    }
    const item = await getRandomFaal(state.fallbacks);
    renderHafez(item);
  } catch (error) {
    ui.hafezStatus.textContent = "در حال حاضر دسترسی به فال حافظ ممکن نیست. کمی بعد دوباره تلاش کن.";
    notify("ارتباط با گنجور برقرار نشد.");
  } finally {
    ui.faalPrompt.classList.remove("is-thinking");
    ui.getFaal.disabled = false;
    ui.newFaal.disabled = false;
  }
}

async function copyFaal() {
  if (!state.currentFaal) return;
  const copied = await copyText(shareText(state.currentFaal, { displayName: state.profileName }));
  notify(copied ? "متن فال کپی شد." : "کپی متن در این مرورگر ممکن نشد.");
}

async function openImageDialog(item) {
  if (!item) return;
  state.shareItem = item;
  try {
    await drawShareCard(ui.shareCanvas, item, ui.imageSize.value, state.profileName);
    if (typeof ui.imageDialog.showModal === "function") ui.imageDialog.showModal();
  } catch (error) {
    notify(error.message || "ساخت کارت تصویری ممکن نشد.");
  }
}

async function refreshImagePreview() {
  if (!state.shareItem) return;
  try { await drawShareCard(ui.shareCanvas, state.shareItem, ui.imageSize.value, state.profileName); }
  catch (error) { notify(error.message || "ساخت پیش‌نمایش ممکن نشد."); }
}

async function downloadShareImage() {
  if (!state.shareItem) return;
  try {
    await refreshImagePreview();
    const blob = await canvasToBlob(ui.shareCanvas);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `noqte-maks-${state.shareItem.id}.png`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    notify("کارت تصویری آماده شد.");
  } catch (error) { notify(error.message || "ذخیرهٔ تصویر ممکن نشد."); }
}

async function shareImageFile() {
  if (!state.shareItem) return;
  try {
    await refreshImagePreview();
    const blob = await canvasToBlob(ui.shareCanvas);
    const file = new File([blob], `noqte-maks-${state.shareItem.id}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({ files: [file], title: shareHeading(state.shareItem, state.profileName), text: shareText(state.shareItem, { displayName: state.profileName }) });
    } else {
      await downloadShareImage();
      notify("امکان ارسال مستقیم تصویر نبود؛ فایل ذخیره شد.");
    }
  } catch (error) {
    if (error?.name !== "AbortError") notify("اشتراک‌گذاری تصویر انجام نشد.");
  }
}

async function openSharedItem() {
  const id = new URLSearchParams(window.location.search).get("item");
  if (!id) return false;
  const localItem = state.items.find((item) => item.id === id);
  if (localItem) {
    renderCurrent(localItem, { scroll: false });
    notify("همان نوشته‌ای که برایت فرستاده‌اند نمایش داده شد.");
    return true;
  }
  if (id.startsWith("hafez-")) {
    const fallback = state.fallbacks.find((item) => item.id === id);
    const num = id.slice("hafez-".length);
    try {
      const item = await getHafezPoemById(num);
      renderHafez(item);
      document.querySelector("#hafez").scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    } catch {
      if (fallback) {
        renderHafez({ ...fallback, type: "hafez", categories: ["حافظ", "فال حافظ"], offlineFallback: true });
        document.querySelector("#hafez").scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      ui.hafezStatus.textContent = "برای بازکردن این فال، ارتباط با گنجور لازم است و در حال حاضر برقرار نیست.";
      document.querySelector("#hafez").scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
  }
  notify("این نوشته در بانک فعلی نقطه‌مکث پیدا نشد.");
  return false;
}

function setupNavigation() {
  const links = [...document.querySelectorAll(".nav-link")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-25% 0px -60% 0px" });
  sections.forEach((section) => observer.observe(section));
}

function bindEvents() {
  ui.nextContent.addEventListener("click", showRandom);
  ui.filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) selectFilter(button.dataset.filter);
  });
  ui.searchInput.addEventListener("input", () => {
    const queryResults = searchContent(state.items, ui.searchInput.value);
    renderResults(queryResults.filter((item) =>
      matchesFilter(item, state.activeFilter) &&
      (state.activePoet === "all" || item.author === state.activePoet)
    ));
  });
  ui.poetFilter.addEventListener("change", () => {
    state.activePoet = ui.poetFilter.value;
    renderResults(filteredItems());
  });
  ui.todayButton.addEventListener("click", showToday);
  ui.focusButton.addEventListener("click", openFocusMode);
  $("#focus-close").addEventListener("click", () => ui.focusDialog.close());
  $("#focus-exit").addEventListener("click", () => ui.focusDialog.close());
  ui.exportFavorites.addEventListener("click", downloadFavorites);
  ui.importFavorites.addEventListener("click", () => ui.importFavoriteFile.click());
  ui.importFavoriteFile.addEventListener("change", () => importFavorites(ui.importFavoriteFile.files?.[0]));
  ui.discoverRandom.addEventListener("click", () => {
    const item = chooseRandom(state.items, true);
    if (item) {
      renderCurrent(item, { scroll: true });
      notify("یک نوشتهٔ کمتر دیده‌شده پیدا شد.");
    }
  });
  ui.favoriteContent.addEventListener("click", () => {
    if (!state.current) return;
    if (isFavorite(state.current.id)) {
      removeFavorite(state.current.id);
      notify("از علاقه‌مندی‌ها حذف شد.");
    } else addToFavorites(state.current);
    renderFavorites();
    const active = isFavorite(state.current.id);
    ui.favoriteContent.setAttribute("aria-pressed", String(active));
    ui.favoriteContent.setAttribute("aria-label", active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها");
  });
  ui.shareContent.addEventListener("click", () => openShareDialog(state.current));
  ui.imageContent.addEventListener("click", () => openImageDialog(state.current));
  ui.clearHistory.addEventListener("click", () => { clearHistory(); renderHistory(); notify("تاریخچه پاک شد."); });

  ui.getFaal.addEventListener("click", handleFaal);
  ui.profileOpen.addEventListener("click", () => {
    ui.profileNameInput.value = state.profileName;
    if (typeof ui.profileDialog.showModal === "function") ui.profileDialog.showModal();
  });
  ui.profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = saveDisplayName(ui.profileNameInput.value);
    if (!result.saved) { notify(result.reason === "storage" ? "ذخیرهٔ نام در این مرورگر ممکن نشد." : "یک نام کوتاه وارد کن."); return; }
    state.profileName = result.name;
    updateProfileBadge();
    ui.profileDialog.close();
    notify("نام نمایشی ذخیره شد.");
  });
  $("#profile-clear").addEventListener("click", () => {
    clearDisplayName();
    state.profileName = "";
    updateProfileBadge();
    ui.profileNameInput.value = "";
    ui.profileDialog.close();
    notify("نام نمایشی پاک شد.");
  });
  ui.newFaal.addEventListener("click", handleFaal);
  ui.copyFaal.addEventListener("click", copyFaal);
  ui.shareFaal.addEventListener("click", () => openShareDialog(state.currentFaal));
  ui.printFaal.addEventListener("click", () => window.print());
  ui.favoriteFaal.addEventListener("click", () => {
    if (!state.currentFaal) return;
    if (isFavorite(state.currentFaal.id)) {
      removeFavorite(state.currentFaal.id);
      notify("فال از علاقه‌مندی‌ها حذف شد.");
    } else addToFavorites(state.currentFaal);
    const saved = isFavorite(state.currentFaal.id);
    ui.favoriteFaal.setAttribute("aria-pressed", String(saved));
    ui.favoriteFaal.textContent = saved ? "♥ ذخیره شده" : "♡ ذخیره فال";
  });

  $("#close-image-dialog").addEventListener("click", () => ui.imageDialog.close());
  $("#close-profile-dialog").addEventListener("click", () => ui.profileDialog.close());
  ui.imageSize.addEventListener("change", refreshImagePreview);
  ui.downloadImage.addEventListener("click", downloadShareImage);
  ui.shareImage.addEventListener("click", shareImageFile);

  $("#close-share-dialog").addEventListener("click", () => ui.shareDialog.close());
  $("#share-copy-link").addEventListener("click", async () => {
    if (!state.shareItem) return;
    const copied = await copyText(createShareUrl(state.shareItem));
    notify(copied ? "لینک اختصاصی کپی شد." : "کپی لینک ممکن نشد.");
  });
  $("#share-copy-text").addEventListener("click", async () => {
    if (!state.shareItem) return;
    const copied = await copyText(shareText(state.shareItem, { displayName: state.profileName }));
    notify(copied ? "متن و منبع کپی شد." : "کپی متن ممکن نشد.");
  });
  $("#share-telegram").addEventListener("click", () => {
    if (!state.shareItem) return;
    const url = createShareUrl(state.shareItem);
    shareTo(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareHeading(state.shareItem, state.profileName))}`);
  });
  $("#share-whatsapp").addEventListener("click", () => {
    if (!state.shareItem) return;
    shareTo(`https://wa.me/?text=${encodeURIComponent(`${shareText(state.shareItem, { displayName: state.profileName })}\n${createShareUrl(state.shareItem)}`)}`);
  });
  $("#share-native").addEventListener("click", async () => {
    if (!state.shareItem) return;
    if (!navigator.share) {
      const copied = await copyText(`${shareText(state.shareItem, { displayName: state.profileName })}\n${createShareUrl(state.shareItem)}`);
      notify(copied ? "متن و لینک کپی شد." : "اشتراک‌گذاری دستگاه پشتیبانی نمی‌شود.");
      return;
    }
    try {
      await navigator.share({ title: shareHeading(state.shareItem, state.profileName), text: shareText(state.shareItem, { displayName: state.profileName }), url: createShareUrl(state.shareItem) });
    } catch (error) { if (error?.name !== "AbortError") notify("اشتراک‌گذاری انجام نشد."); }
  });
}

async function loadAndRender() {
  try {
    [state.items, state.fallbacks, state.interpretations] = await Promise.all([
      loadLocalContent(), loadHafezFallbacks(), loadInterpretations()
    ]);
  } catch (error) {
    ui.quoteText.textContent = "بارگذاری نوشته‌ها ممکن نشد. اتصال را بررسی کن و دوباره تلاش کن.";
    ui.searchResults.replaceChildren();
    const warning = document.createElement("div");
    warning.className = "empty-state";
    const message = document.createElement("p");
    message.textContent = "بانک محتوای نقطه‌مکث در دسترس نیست. ممکن است شبکه یا فایل‌های داده موقتاً مشکل داشته باشند.";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "button button-primary";
    retry.textContent = "تلاش دوباره";
    retry.addEventListener("click", loadAndRender);
    warning.append(message, retry);
    ui.searchResults.append(warning);
    notify(error.message || "خطا در بارگذاری اطلاعات.");
    return false;
  }
  renderStats();
  renderPoetOptions();
  renderFavorites();
  renderHistory();
  renderResults();
  showToday();
  const shared = await openSharedItem();
  if (!shared) renderCurrent(chooseRandom(state.items));
  return true;
}

async function init() {
  $("#current-year").textContent = String(new Date().getFullYear());
  state.profileName = getDisplayName();
  updateProfileBadge();
  bindEvents();
  setupNavigation();
  await loadAndRender();
  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}


init();

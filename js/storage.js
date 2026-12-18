const PREFIX = "noqte-maks:v1:";

export function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getFavorites() {
  const value = readStore("favorites", []);
  return Array.isArray(value) ? value : [];
}

export function saveFavorite(item) {
  const current = getFavorites();
  if (current.some((entry) => entry.id === item.id)) return { saved: false, favorites: current };
  const favorites = [item, ...current].slice(0, 150);
  writeStore("favorites", favorites);
  return { saved: true, favorites };
}

export function removeFavorite(id) {
  const favorites = getFavorites().filter((item) => item.id !== id);
  writeStore("favorites", favorites);
  return favorites;
}

export function getHistory() {
  const value = readStore("history", []);
  return Array.isArray(value) ? value : [];
}

export function addHistory(item) {
  const history = getHistory().filter((entry) => entry.id !== item.id);
  history.unshift({
    id: item.id,
    title: item.title || item.text?.split("\n")[0] || "یک مکث",
    author: item.author || "",
    type: item.type || "poem",
    visitedAt: Date.now()
  });
  writeStore("history", history.slice(0, 15));
  return history.slice(0, 15);
}

export function clearHistory() {
  writeStore("history", []);
  return [];
}

export function getViewCounts() {
  const value = readStore("views", {});
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function registerView(id) {
  const views = getViewCounts();
  views[id] = (Number(views[id]) || 0) + 1;
  writeStore("views", views);
  return views[id];
}

export function isFavorite(id) {
  return getFavorites().some((item) => item.id === id);
}

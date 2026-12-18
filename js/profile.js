const KEY = "noqte-maks:v1:display-name";
const MAX_LENGTH = 28;

export function cleanDisplayName(value = "") {
  return String(value).normalize("NFC")
    .replace(/[<>\\u0000-\\u001f\\u007f]/g, "")
    .replace(/\\s+/g, " ").trim().slice(0, MAX_LENGTH);
}

export function getDisplayName() {
  try { return cleanDisplayName(localStorage.getItem(KEY) || ""); }
  catch { return ""; }
}

export function saveDisplayName(value) {
  const name = cleanDisplayName(value);
  if (!name) return { saved: false, name: "", reason: "empty" };
  try { localStorage.setItem(KEY, name); return { saved: true, name }; }
  catch { return { saved: false, name: "", reason: "storage" }; }
}

export function clearDisplayName() {
  try { localStorage.removeItem(KEY); return true; }
  catch { return false; }
}

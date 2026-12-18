import assert from "node:assert/strict";
import {
  getFavorites, saveFavorite, removeFavorite, getHistory,
  addHistory, clearHistory, registerView, isFavorite
} from "../js/storage.js";

const values = new Map();
globalThis.localStorage = {
  getItem: (key) => values.has(key) ? values.get(key) : null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key)
};

const item = { id: "sample-001", text: "یک مکث", author: "نقطه‌مکث", type: "original", categories: ["تأمل‌برانگیز"] };
assert.equal(saveFavorite(item).saved, true);
assert.equal(saveFavorite(item).saved, false);
assert.equal(getFavorites().length, 1);
assert.equal(isFavorite(item.id), true);
removeFavorite(item.id);
assert.equal(getFavorites().length, 0);
addHistory(item);
assert.equal(getHistory()[0].id, item.id);
clearHistory();
assert.equal(getHistory().length, 0);
assert.equal(registerView(item.id), 1);
console.log("✓ ذخیره/حذف علاقه‌مندی، تاریخچه و شمارش بازدید در LocalStorage آزموده شد.");

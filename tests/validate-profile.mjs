import assert from "node:assert/strict";
import { cleanDisplayName, getDisplayName, saveDisplayName, clearDisplayName } from "../js/profile.js";
const values = new Map();
globalThis.localStorage = {
  getItem: (key) => values.has(key) ? values.get(key) : null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key)
};
assert.equal(cleanDisplayName("  سارا   رضایی  "), "سارا رضایی");
assert.equal(saveDisplayName("سارا").saved, true);
assert.equal(getDisplayName(), "سارا");
assert.equal(saveDisplayName("   ").saved, false);
assert.equal(clearDisplayName(), true);
assert.equal(getDisplayName(), "");
console.log("✓ ذخیره و پاک‌سازی نام نمایشی محلی آزموده شد.");

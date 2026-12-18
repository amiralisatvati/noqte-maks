import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=f=>readFile(path.join(root,f),"utf8");
const [html,js,config,css,sql,sw]=await Promise.all([
  read("yalda.html"),read("js/yalda-wishes.js"),read("js/yalda-wishes-config.js"),
  read("css/yalda-wishes.css"),read("supabase/yalda-wishes.sql"),read("sw.js")
]);
assert.ok(html.includes('href="css/yalda-wishes.css"'),"wish wall stylesheet must be loaded");
assert.ok(html.includes('src="js/yalda-wishes-config.js"'),"public Supabase config must load before wish module");
assert.ok(html.includes('src="js/yalda-wishes.js"'),"shared wish wall module must load");
assert.ok(js.includes("2026-12-21T17:00:00+03:30"),"wish wall must reveal at 17:00 Tehran time on Yalda 1405");
assert.ok(js.includes("updateRevealInfo")&&js.includes("ستاره‌ها فعلاً پنهان‌اند")&&js.includes("تا گشوده شدن آسمان"),"wish wall must explain the delayed reveal and show a live countdown");
assert.ok(js.includes("wish-prompts")&&js.includes("کاش هیچ‌کس در این شب تنها نماند"),"wish wall must offer thoughtful writing prompts");
assert.ok(js.includes("loadingWall")&&js.includes("setInterval(loadWall, 30000)"),"wish wall must prevent overlapping reads and retry after temporary failures");
assert.ok(js.includes("method: 'POST'")&&js.includes("/rest/v1/yalda_wishes"),"wishes must be submitted to Supabase");
assert.ok(js.includes("loadWall")&&js.includes("setInterval(loadWall, 30000)"),"public wish wall must refresh periodically");
assert.ok(js.includes("textContent = row.wish")&&js.includes("textContent = row.display_name"),"user content must be rendered as text, not HTML");
assert.ok(!js.includes("Authorization: `Bearer ${key}`"),"publishable API key must be passed only in apikey header");
assert.ok(js.includes("key.startsWith('sb_publishable_')"),"only a publishable key is accepted");
assert.match(config,/supabaseUrl:\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/,"public config must contain the configured Supabase project URL");
assert.match(config,/publishableKey:\s*"sb_publishable_[A-Za-z0-9_-]+"/,"public config must contain a publishable key");
assert.ok(!/sb_secret_|service_role/i.test(config),"secret keys must never be embedded in client config");
assert.ok(css.includes(".wish-form")&&css.includes(".wish-card")&&css.includes("prefers-reduced-motion"),"wish form, cards and reduced motion styles must exist");
assert.ok(css.includes(".wish-reveal-box")&&css.includes("@keyframes wish-star-pulse")&&css.includes("prefers-reduced-motion"),"wish wall must show an accessible reveal countdown with reduced-motion support");
assert.ok(sql.includes("enable row level security")&&sql.includes("for insert")&&sql.includes("for select"),"database must use RLS for insert and select");
assert.ok(sql.includes("2026-12-21 17:00:00+03:30"),"database must hide wishes until the Yalda reveal time");
assert.ok(!/create policy.*for (update|delete)/is.test(sql),"public visitors must not receive update or delete policies");
assert.ok(sw.includes("noqte-maks-v15")&&sw.includes("./js/yalda-wishes.js")&&sw.includes("./css/yalda-wishes.css"),"service worker must cache wish wall assets under new version");
console.log("✓ Shared Yalda wish wall, delayed reveal, RLS policy, public-only config and safe rendering are wired.");

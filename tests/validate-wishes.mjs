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
assert.ok(js.includes("2026-12-21T17:00:00+03:30"),"wish wall countdown must use 17:00 Tehran time on Yalda 1405");
assert.ok(js.includes("updateRevealInfo")&&js.includes("نام‌ها تا شب یلدا پنهان می‌مانند")&&js.includes("تا نمایش تعداد و نام‌ها"),"wish wall must explain the scheduled names-only display and show a live countdown");
assert.ok(js.includes("wish-prompts")&&js.includes("کاش هیچ‌کس در این شب تنها نماند"),"wish wall must offer thoughtful writing prompts");
assert.ok(js.includes("loadingWall")&&js.includes("setInterval(loadWall, 30000)"),"wish wall must prevent overlapping reads and retry after temporary failures");
assert.ok(js.includes("method: 'POST'")&&js.includes("/rest/v1/yalda_wishes"),"wishes must be submitted to Supabase");
assert.ok(js.includes("loadWall")&&js.includes("setInterval(loadWall, 30000)"),"public wish wall must refresh periodically");
assert.ok(js.includes("select=id,display_name")&&!js.includes("select=id,display_name,wish")&&!js.includes("row.wish")&&js.includes("person.textContent = row.display_name"),"public wall must fetch and render display names only, never wish text");
assert.ok(!js.includes("Authorization: `Bearer ${key}`"),"publishable API key must be passed only in apikey header");
assert.ok(js.includes("key.startsWith('sb_publishable_')"),"only a publishable key is accepted");
assert.match(config,/supabaseUrl:\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/,"public config must contain the configured Supabase project URL");
assert.match(config,/publishableKey:\s*"sb_publishable_[A-Za-z0-9_-]+"/,"public config must contain a publishable key");
assert.ok(!/sb_secret_|service_role/i.test(config),"secret keys must never be embedded in client config");
assert.ok(css.includes(".wish-form")&&css.includes(".wish-card")&&css.includes("prefers-reduced-motion"),"wish form, cards and reduced motion styles must exist");
assert.ok(css.includes(".wish-reveal-box")&&css.includes("@keyframes wish-star-pulse")&&css.includes("prefers-reduced-motion"),"wish wall must show an accessible reveal countdown with reduced-motion support");
assert.ok(sql.includes("enable row level security")&&sql.includes("for insert")&&sql.includes("for select"),"database must use RLS for insert and select");
assert.ok(sql.includes("grant select (id, display_name, created_at)")&&sql.includes("grant insert (display_name, wish)")&&sql.includes("now() >= timestamptz"),"database must expose names only at the Yalda release time and keep wish column private");
assert.ok(sql.includes("revoke all on table public.yalda_wishes from anon, authenticated"),"database must revoke earlier table-wide public privileges");
assert.ok(sql.includes("2026-12-21 17:00:00+03:30")&&!sql.includes("Wishes become public on Yalda")&&sql.includes("wish text not null"),"only names are readable from the scheduled time; wish text remains private");
assert.ok(!/create policy.*for (update|delete)/is.test(sql),"public visitors must not receive update or delete policies");
assert.ok(sw.includes("noqte-maks-v16")&&sw.includes("./js/yalda-wishes.js")&&sw.includes("./css/yalda-wishes.css"),"service worker must cache wish wall assets under new version");
console.log("✓ Shared Yalda wish wall, scheduled names-only reveal, column-level privacy and safe rendering are wired.");

assert.ok(js.includes("نام‌ها و تعداد آرزوها")&&js.includes("متن آرزوها خصوصی می‌ماند")&&js.includes("Date.now() < revealAt || loadingWall"),"wish wall must reveal count and names on schedule, never wish text");

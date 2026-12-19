import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=f=>readFile(path.join(root,f),"utf8");
const [html,js,config,css,sql,sw,migration]=await Promise.all([
  read("yalda.html"),read("js/yalda-wishes.js"),read("js/yalda-wishes-config.js"),
  read("css/yalda-wishes.css"),read("supabase/yalda-wishes.sql"),read("sw.js"),read("supabase/yalda-wishes-public-names.sql")
]);
assert.ok(html.includes('href="css/yalda-wishes.css"'),"wish wall stylesheet must be loaded");
assert.ok(html.includes('src="js/yalda-wishes-config.js"'),"public Supabase config must load before wish module");
assert.ok(html.includes('src="js/yalda-wishes.js"'),"shared wish wall module must load");
assert.ok(js.includes("select=id,display_name")&&!js.includes("row.wish"),"public API must fetch names only and never request wish text");
assert.ok(js.includes("content-range")&&js.includes("count=exact")&&js.includes("ستاره‌های این آسمان"),"wish wall must display an exact total and the public name list");
assert.ok(js.includes("wish-prompts")&&js.includes("کاش هیچ‌کس در این شب تنها نماند"),"wish wall must offer thoughtful writing prompts");
assert.ok(js.includes("loadingWall")&&js.includes("setInterval(loadWall, 30000)"),"wish wall must prevent overlapping reads and retry after temporary failures");
assert.ok(js.includes("method: 'POST'")&&js.includes("/rest/v1/yalda_wishes"),"wishes must be submitted to Supabase");
assert.ok(js.includes("loadWall")&&js.includes("setInterval(loadWall, 30000)"),"public wish wall must refresh periodically");
assert.ok(js.includes("person.textContent = String(row.display_name")&&!js.includes("row.wish")&&!js.includes("wish-card-text"),"wish wall must render sanitized display names only, never wish text");
assert.ok(!js.includes("Authorization: `Bearer ${key}`"),"publishable API key must be passed only in apikey header");
assert.ok(js.includes("key.startsWith('sb_publishable_')"),"only a publishable key is accepted");
assert.match(config,/supabaseUrl:\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/,"public config must contain the configured Supabase project URL");
assert.match(config,/publishableKey:\s*"sb_publishable_[A-Za-z0-9_-]+"/,"public config must contain a publishable key");
assert.ok(!/sb_secret_|service_role/i.test(config),"secret keys must never be embedded in client config");
assert.ok(css.includes(".wish-form")&&css.includes(".wish-card")&&css.includes("prefers-reduced-motion"),"wish form, cards and reduced motion styles must exist");
assert.ok(css.includes(".wish-reveal-box")&&css.includes("@keyframes wish-star-pulse")&&css.includes("prefers-reduced-motion"),"wish wall must show an accessible reveal countdown with reduced-motion support");
assert.ok(sql.includes("enable row level security")&&sql.includes("for insert")&&sql.includes("for select"),"database must use RLS for insert and select");
assert.ok(sql.includes("grant select (id, display_name, created_at)")&&sql.includes("revoke all on table public.yalda_wishes from public, anon, authenticated")&&sql.includes("using (true)"),"database must publicly expose only safe name columns and never the wish text");
assert.ok(!/create policy.*for (update|delete)/is.test(sql),"public visitors must not receive update or delete policies");
assert.ok(sw.includes("noqte-maks-v21")&&sw.includes("./js/yalda-wishes.js")&&sw.includes("./css/yalda-wishes.css"),"service worker must cache wish wall assets under new version");
assert.ok(!/2026-12-21/.test(js+sql),"wish wall must not retain the old timed reveal");
console.log("✓ Shared Yalda wish wall shows exact totals and names only; the database denies public reads of wish text.");

assert.ok(css.includes("wish-marker-glow")&&css.includes(".wish-card-star"),"wish cards must have bright, visible star markers");

assert.ok(js.includes("تلاش دوباره برای دریافت نام‌ها")&&js.includes("error.status")&&js.includes("person.textContent"),"wish wall must show names or a clear retryable Supabase error");
assert.ok(css.includes(".wish-empty")&&css.includes(".wish-retry")&&css.includes(".wish-card-name"),"wish names, empty states and retry controls must be visible");

assert.ok(js.includes("اتصال پایگاه دادهٔ مشترک تنظیم نشده است")&&js.includes("Content-Range")||js.includes("content-range"),"wish wall must explain setup issues and read totals");

assert.ok(js.includes("skyCount")&&js.includes("آرزو در این آسمان ثبت شده است")&&js.includes("yalda-wishes-public-names.sql"),"live total must be reflected in the sky and SQL permission failures must show the exact migration");

assert.ok(migration.includes('drop policy if exists "Wishes become public on Yalda"')&&migration.includes('grant select (id, display_name, created_at)')&&migration.includes('using (true)'),"migration must remove the old reveal gate and expose only public name columns");

assert.ok(js.includes("section.querySelector('.xp-wish-total')")&&!js.includes("section.querySelector('.xp-sky-count')"),"database total must use a separate counter from locally lit stars");
assert.ok(js.includes("order=created_at.desc"),"newest wish names must remain visible when the public list reaches its row limit");
assert.ok(css.includes(".xp-wish-total")&&css.includes(".xp-sky-count"),"global registered total and local star counter must be styled separately");

assert.ok(js.includes("section.querySelector('.xp-wish-total')")&&!js.includes("section.querySelector('.xp-sky-count')"),"server registered wish total must not be overwritten by locally lit star count");
assert.ok(js.includes("order=created_at.desc"),"newest public wish names should remain visible at the top when the list is capped");

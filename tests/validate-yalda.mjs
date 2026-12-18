import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),read=f=>readFile(path.join(root,f),"utf8");
const [html,css,js,mood,index,sw,sitemap,extraCss,extraJs,resources,plus]=await Promise.all([read("yalda.html"),read("css/yalda.css"),read("js/yalda.js"),read("js/site-mood.js"),read("index.html"),read("sw.js"),read("sitemap.xml"),read("css/yalda-extras.css"),read("js/yalda-extras.js"),read("resources.html"),read("js/yalda-plus.js")]);
for(const id of ["yalda-countdown","hourly-message","open-pomegranate","group-faal","shahnameh","night-stories","yalda-card","candle-toggle","greeting-verse","share-greeting"])assert.ok(html.includes('id="'+id+'"'),"missing Yalda feature: "+id);
for(const source of ["ganjoor.net/ferdousi/shahname/aghaz/sh1","ganjoor.net/saadi/golestan/gbab1/sh3","ganjoor.net/moulavi/masnavi/daftar1/sh2"])assert.ok(html.includes(source),"missing literary source: "+source);
for(const feature of ["getRandomFaal","particles()","drawCard","candle-mode","is-open","getRandomFaal(fallbacks)"])assert.ok(js.includes(feature),"missing behavior: "+feature);
assert.ok(mood.includes("p.month===9&&p.day===30"),"countdown must calculate 30 Azar in Persian calendar");
assert.ok(mood.includes("today.month===10&&today.day===1"),"countdown must hide on the day after Yalda");
assert.ok(mood.includes("dataset.timeTheme"),"time-based theme must be applied");
assert.ok(index.includes('href="yalda.html"')&&index.includes("yalda-home-card"),"home must link to Yalda");
assert.ok(css.includes("prefers-reduced-motion"),"Yalda page must respect reduced motion");
assert.ok(css.includes("seed-drop"),"pomegranate seeds must animate out when opened");
assert.ok(css.includes("@keyframes candle-aura")&&css.includes("@keyframes pomegranate-breathe")&&css.includes("@keyframes book-foil"),"candle, pomegranate and Hafez book must have distinct restrained animations");
assert.ok(css.includes("prefers-reduced-motion")&&css.includes(".book-stage.is-open .group-poem"),"book reveal and decorative motion must respect reduced-motion preferences");
assert.ok(sw.includes("./yalda.html")&&sw.includes("./js/yalda.js")&&sw.includes("./css/yalda.css"),"offline cache must include Yalda assets");
assert.ok(sitemap.includes("https://amiralisatvati.github.io/noqte-maks/yalda.html"),"Yalda page must be listed in generated sitemap");

assert.ok(html.includes('href="css/yalda-extras.css"')&&html.includes('src="js/yalda-extras.js"'),"Yalda extras assets must be loaded by yalda.html");
assert.ok(js.includes("const fallbackReady=")&&js.includes('new Set($("#group-names").value.split(')&&js.includes('e.key==="Enter"'),"group Faal must load fallbacks asynchronously, deduplicate names and support Ctrl/Command+Enter");
assert.ok(extraJs.includes("function sofre()")&&extraJs.includes("function chelle()")&&extraJs.includes("function quiz()")&&extraJs.includes("function reader()")&&extraJs.includes("function memories()")&&extraJs.includes("function plan()")&&extraJs.includes("function midnight()")&&extraJs.includes("function sky()"),"all eight Yalda extras must be included");
assert.ok(extraCss.includes(".xp-panel")&&extraCss.includes(".xp-sky")&&extraCss.includes("prefers-reduced-motion"),"Yalda extras styles and reduced-motion support must be included");
assert.ok(sw.includes("./js/yalda-extras.js")&&sw.includes("./css/yalda-extras.css"),"offline cache must include Yalda extras assets");
assert.ok(html.includes('class="yalda-decor yalda-still-life"')&&html.includes("yalda-watermelon-art")&&html.includes("yalda-candle-art"),"hero must use calm illustrated watermelon and candle artwork instead of emoji decorations");
assert.ok(css.includes(".yalda-still-life")&&css.includes(".yalda-flame")&&css.includes("prefers-reduced-motion"),"Yalda still-life art must be responsive and respect reduced motion");
assert.ok(extraJs.includes("function itemArt(it)")&&extraJs.includes("const drawObject=(g,it,x,y)=>")&&extraJs.includes("icon:'watermelon'")&&extraJs.includes("icon:'candle'"),"table builder must use vector artwork for watermelon and candle");
assert.ok(extraCss.includes(".xp-chip-art svg")&&extraCss.includes(".xp-plate .xp-chip-art"),"table controls must display the vector fruit and candle artwork");


assert.ok(html.includes('id="yalda-proverbs"'),"Yalda must include the Persian proverb collection");
for(const proverb of ["شب دراز است و قلندر بیدار.","شاهنامه آخرش خوشه.","یک انار و صد بیمار.","هیچ چراغی تا به صبح نمی‌سوزه."])assert.ok(html.includes(proverb),"missing sourced proverb: "+proverb);
assert.ok(html.includes("fa.wikiquote.org/wiki/ضرب‌المثل‌های_فارسی")&&html.includes("creativecommons.org/licenses/by-sa/4.0/deed.fa"),"proverb collection must credit Wikiquote and CC BY-SA 4.0");
assert.ok(resources.includes("ganjoor.net/faq")&&resources.includes("ganjoor-data")&&resources.includes("MasalBench")&&resources.includes("GPL-2.0")&&resources.includes("CC BY-SA 4.0"),"resources page must document the selected sources and rights status");
assert.ok(sitemap.includes("https://amiralisatvati.github.io/noqte-maks/resources.html"),"resources page must be listed in sitemap");

console.log("✓ Yalda countdown, themes, group Faal, extras, proverb attributions, resource guide, pomegranate, candlelight, particles, literature and share card are wired.");
assert.ok(html.includes('id="new-shahnameh-lines"')&&extraJs.includes("const SHAHNAMEH_LINES")&&extraJs.includes("function shahnameh()"),"Shahnameh lines must be randomized and refreshable");
assert.ok(extraJs.includes("hafez-fallbacks.json")&&extraJs.includes("یک غزل کامل")&&extraJs.includes("غزل دیگر"),"reading mode must display one complete poem at a time");
assert.ok(extraJs.includes("icon:'pomegranate'")&&extraJs.includes("icon:'book'")&&extraJs.includes("شیرینی و نقل")&&extraJs.includes("خرمالو")&&extraJs.includes("چای و دمنوش"),"Sofreh must include pomegranate, Hafez book and common Yalda foods");
assert.ok(plus.includes("greeting-theme")&&plus.includes("greeting-font")&&plus.includes("تصادفی‌سازی متن و ظاهر"),"card must offer working palette, font and random text controls");
assert.ok(js.includes("window.__yaldaTheme")&&js.includes("window.__yaldaFont"),"card drawing must use the chosen palette and font");

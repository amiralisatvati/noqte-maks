import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),read=f=>readFile(path.join(root,f),"utf8");
const [html,css,js,mood,index,sw,sitemap,extraCss,extraJs]=await Promise.all([read("yalda.html"),read("css/yalda.css"),read("js/yalda.js"),read("js/site-mood.js"),read("index.html"),read("sw.js"),read("sitemap.xml"),read("css/yalda-extras.css"),read("js/yalda-extras.js")]);
for(const id of ["yalda-countdown","hourly-message","open-pomegranate","group-faal","shahnameh","night-stories","yalda-card","candle-toggle","greeting-verse","share-greeting"])assert.ok(html.includes('id="'+id+'"'),"missing Yalda feature: "+id);
for(const source of ["ganjoor.net/ferdousi/shahname/aghaz/sh1","ganjoor.net/saadi/golestan/gbab1/sh3","ganjoor.net/moulavi/masnavi/daftar1/sh2"])assert.ok(html.includes(source),"missing literary source: "+source);
for(const feature of ["getRandomFaal","particles()","drawCard","candle-mode","is-open","getRandomFaal(fallbacks)"])assert.ok(js.includes(feature),"missing behavior: "+feature);
assert.ok(mood.includes("p.month===9&&p.day===30"),"countdown must calculate 30 Azar in Persian calendar");
assert.ok(mood.includes("today.month===10&&today.day===1"),"countdown must hide on the day after Yalda");
assert.ok(mood.includes("dataset.timeTheme"),"time-based theme must be applied");
assert.ok(index.includes('href="yalda.html"')&&index.includes("yalda-home-card"),"home must link to Yalda");
assert.ok(css.includes("prefers-reduced-motion"),"Yalda page must respect reduced motion");
assert.ok(css.includes("seed-drop"),"pomegranate seeds must animate out when opened");
assert.ok(sw.includes("./yalda.html")&&sw.includes("./js/yalda.js")&&sw.includes("./css/yalda.css"),"offline cache must include Yalda assets");
assert.ok(sitemap.includes("https://amiralisatvati.github.io/noqte-maks/yalda.html"),"Yalda page must be listed in generated sitemap");

assert.ok(html.includes('href="css/yalda-extras.css"')&&html.includes('src="js/yalda-extras.js"'),"Yalda extras assets must be loaded by yalda.html");
assert.ok(js.includes("const fallbackReady=")&&js.includes('new Set($("#group-names").value.split(')&&js.includes('e.key==="Enter"'),"group Faal must load fallbacks asynchronously, deduplicate names and support Ctrl/Command+Enter");
assert.ok(extraJs.includes("function sofre()")&&extraJs.includes("function chelle()")&&extraJs.includes("function quiz()")&&extraJs.includes("function reader()")&&extraJs.includes("function memories()")&&extraJs.includes("function plan()")&&extraJs.includes("function midnight()")&&extraJs.includes("function sky()"),"all eight Yalda extras must be included");
assert.ok(extraCss.includes(".xp-panel")&&extraCss.includes(".xp-sky")&&extraCss.includes("prefers-reduced-motion"),"Yalda extras styles and reduced-motion support must be included");
assert.ok(sw.includes("./js/yalda-extras.js")&&sw.includes("./css/yalda-extras.css"),"offline cache must include Yalda extras assets");

console.log("✓ Yalda countdown, themes, group Faal, extras, pomegranate, candlelight, particles, literature and share card are wired.");
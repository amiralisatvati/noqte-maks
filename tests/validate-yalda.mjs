import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),read=f=>readFile(path.join(root,f),"utf8");
const [html,css,js,mood,index,sw,sitemap,extraCss,extraJs,resources]=await Promise.all([read("yalda.html"),read("css/yalda.css"),read("js/yalda.js"),read("js/site-mood.js"),read("index.html"),read("sw.js"),read("sitemap.xml"),read("css/yalda-extras.css"),read("js/yalda-extras.js"),read("resources.html")]);
for(const id of ["yalda-countdown","hourly-message","open-pomegranate","group-faal","shahnameh","night-stories","yalda-card","candle-toggle","make-greeting","share-greeting","next-shahnameh","shahnameh-lines"])assert.ok(html.includes('id="'+id+'"'),"missing Yalda feature: "+id);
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
assert.ok(html.includes('class="yalda-experience-ribbon"')&&html.includes('class="yalda-ribbon-track"')&&(html.match(/data-yalda-action=/g)||[]).length>=40&&!html.includes("yalda-still-life"),"hero must replace large illustrations with exactly 20 compact interactive ribbon actions");
assert.ok(css.includes(".yalda-still-life")&&css.includes(".yalda-flame")&&css.includes("prefers-reduced-motion"),"Yalda still-life art must be responsive and respect reduced motion");
assert.ok(extraJs.includes("function itemArt(it)")&&extraJs.includes("const makeSvg")&&extraJs.includes("xp-table-core")&&extraJs.includes("xp-plate-name")&&extraJs.includes("icon:'watermelon'")&&extraJs.includes("icon:'pomegranate'")&&extraJs.includes("icon:'candle'"),"HTML Sofreh and its SVG export must reuse the same vector items and labels");
assert.ok(extraJs.includes("function reader()")&&extraJs.includes("غزل کامل")&&extraJs.includes("saadi/mavaez/ghazal2/sh13"),"reader mode must show one complete poem rather than isolated couplets");
assert.ok(extraJs.includes("خرمالو و مرکبات")&&extraJs.includes("لبو و کدو")&&extraJs.includes("آینه"),"Yalda table must include seasonal foods and traditional objects");
assert.ok(extraCss.includes(".xp-chip-art svg")&&extraCss.includes(".xp-plate .xp-chip-art")&&extraCss.includes(".xp-reader-poem"),"table controls and complete-poem reading mode must be styled");


assert.ok(html.includes('id="yalda-proverbs"'),"Yalda must include the Persian proverb collection");
for(const proverb of ["شب دراز است و قلندر بیدار.","شاهنامه آخرش خوشه.","یک انار و صد بیمار.","هیچ چراغی تا به صبح نمی‌سوزه."])assert.ok(html.includes(proverb),"missing sourced proverb: "+proverb);
assert.ok(html.includes("fa.wikiquote.org/wiki/ضرب‌المثل‌های_فارسی")&&html.includes("creativecommons.org/licenses/by-sa/4.0/deed.fa"),"proverb collection must credit Wikiquote and CC BY-SA 4.0");
assert.ok(resources.includes("ganjoor.net/faq")&&resources.includes("ganjoor-data")&&resources.includes("MasalBench")&&resources.includes("GPL-2.0")&&resources.includes("CC BY-SA 4.0"),"resources page must document the selected sources and rights status");
assert.ok(sitemap.includes("https://amiralisatvati.github.io/noqte-maks/resources.html"),"resources page must be listed in sitemap");

assert.ok(html.includes('id="shahnameh-lines"')&&html.includes('id="next-shahnameh"'),"Shahnameh section must support random verse refresh");
assert.ok(js.includes("showRandomShahnameh")&&js.includes("CARD_POEMS")&&js.includes("CARD_FONTS")&&js.includes("newCard()"),"Shahnameh verses and greeting card text/font/theme must be randomized");
assert.ok(js.includes('"IranNastaliq"')&&js.includes('"B Nazanin"'),"random Yalda greeting cards must include Nastaliq and Nazanin typefaces");
assert.ok(html.includes("شعر، فونت و رنگ‌بندی تازه")&&!html.includes('id="greeting-verse"'),"greeting card must explain random text and style instead of a fixed select");
console.log("✓ Yalda poetry randomizer, complete reading mode, richer table, animated extras and random card generator are wired.");
const interpretations=JSON.parse(await read("data/interpretations.json"));
assert.ok(html.includes('class="yalda-gathering-menu"')&&html.includes("امکانات شب‌نشینی")&&extraJs.includes("function runYaldaAction")&&!extraJs.includes("setupQuickbar()"),"night menu must be integrated with the ribbon dispatcher without an undefined quickbar call");
assert.ok(js.includes("playPomegranateSound")&&js.includes("AudioContext")&&js.includes("data/interpretations.json")&&js.includes("fillInterpretation"),"Pomegranate must play a sound and Hafez results must show a sourced literary interpretation");
assert.ok(js.includes("coffeebede.com/amiralisatvati")&&js.includes("group-donate")&&js.includes("card-donate"),"support links must appear after a fortune or successful share");
assert.ok(extraJs.includes("xp-emoji-tray")&&extraJs.includes("Extended_Pictographic")&&extraJs.includes("xp-table-layout"),"Sofreh must allow free emoji additions beside the table");
assert.ok(extraJs.includes("cv.width=Math.round(W*dpr)")&&extraJs.includes("stars.forEach"),"star field must render with high-DPI canvas sizing and visible star points");
assert.ok(extraCss.includes(".xp-table-layout")&&extraCss.includes(".xp-emoji-tray")&&extraCss.includes("canvas.xp-sky"),"enhanced Sofreh and star field must have responsive styling");
assert.ok(interpretations.length>=8,"the page must have multiple editorial Hafez interpretations available");
assert.ok(resources.includes("ich.unesco.org/en/RL/yald-chella-01877")&&resources.includes("iranicaonline.org/articles/cella"),"resources must include official and scholarly Yalda/Čella references");
assert.ok(sw.includes("noqte-maks-v24"),"service-worker cache must refresh after the Yalda visual changes");

assert.ok(extraJs.includes("store.get('sofre:emoji'")&&extraJs.includes("const emojiNames=[")&&extraJs.includes("slice(0,20)"),"Sofreh must remember custom emojis and offer an expanded emoji collection");
assert.ok(extraJs.includes("pointerdown")&&extraJs.includes("pointermove")&&extraJs.includes("چیدمان تصادفی"),"Sofreh items must be draggable and randomly rearrangeable");
assert.ok(extraJs.includes("playYaldaSound('star')")&&extraJs.includes("window.playYaldaUiSound")&&extraJs.includes("data-sound-toggle"),"Yalda interactions must include controllable sound effects");
assert.ok(extraCss.includes(".xp-table-core")&&extraCss.includes(".xp-plate-name")&&extraCss.includes("xp-table-tools"),"HTML circular Sofreh must show item names clearly and provide export controls");
assert.ok(css.includes(".yalda-gathering-menu")&&css.includes(".gathering-menu-links")&&css.includes(".gathering-menu-actions"),"night menu must combine shortcuts and the night-gathering sections");

assert.ok(html.includes('id="pomegranate-section"')&&extraJs.includes("case 'faal'")&&extraJs.includes("case 'group'"),"the twenty-item ribbon must point to working pomegranate and group-faal actions");
assert.ok(extraJs.includes("window.__yaldaAddStar=addStar")&&extraJs.includes("SpeechSynthesisUtterance")&&extraJs.includes("dataset.sofreCommand='shuffle'")&&extraJs.includes("dataset.sofreCommand='png'"),"star, speech and Sofreh export shortcuts must have working handlers");
assert.ok(extraJs.includes("sofre:positions")&&extraJs.includes("store.set('sofre:positions'"),"manual Sofreh placement must persist between visits");
assert.ok(css.includes("@font-face")&&css.includes("IranNastaliq")&&css.includes("B Nazanin"),"Yalda must use the local Nastaliq font and a B Nazanin-friendly reading stack");
assert.ok(sw.includes("./assets/fonts/IranNastaliq.ttf"),"service worker must cache the locally bundled Nastaliq font");

assert.ok(html.includes('yalda-ideas-drawer')&& (html.match(/data-yalda-action=/g)||[]).length>=40,"the 20 selected ideas must be visible in a compact drawer as well as the ribbon");
assert.ok(js.includes("اشتراک‌گذاری فال")&&js.includes("دریافت متن فال")&&js.includes("pomegranate-result-actions"),"single pomegranate fortune must support sharing and text export");

assert.ok(extraJs.includes("case 'pomegranate':scrollToFeature('#pomegranate-section'")&&!extraJs.includes("case 'pomegranate':clickSofrehItem('انار'"),"the ribbon pomegranate action must open the interactive fruit, not only add a Sofreh item");
assert.ok(extraJs.includes("const registeredCount=h('p',{class:'xp-note xp-wish-total'")&&extraJs.includes("role:'button',tabindex:'0'")&&extraJs.includes("event.key!=='Enter'&&event.key!==' '"),"star field must separate local interactions from registered wishes and support keyboard use");
assert.ok(extraJs.includes("timeZone:'Asia/Tehran'")&&extraJs.includes("clock.hour===0")&&extraJs.includes("bar.querySelector('i')"),"Persian calendar events must use Tehran time and progress updates must target their own bar");
assert.ok(js.includes("fruitRequestId")&&js.includes("await fallbackReady")&&js.includes("groupRequestId")&&js.includes("requestId!==groupRequestId"),"async pomegranate and group Faal requests must ignore stale responses");
assert.ok(js.includes("tehranHour")&&js.includes("timeZone:'Asia/Tehran'"),"hourly Yalda messages must use Tehran local time");
assert.ok(extraJs.includes("Array.isArray(savedChosen)")&&extraJs.includes("Array.isArray(savedCustomItems)")&&extraJs.includes("Array.isArray(savedPlan)"),"local storage state must be type-checked before restoring Sofreh and plan data");
assert.ok(extraJs.includes("if(!control){quickToast('ابزار سفره هنوز آماده نشده است.')"),"missing Sofreh export/shuffle controls must report an error rather than silently pretending to work");

assert.ok(mood.includes("timeZone:'Asia/Tehran'")&&mood.includes("tehranLocalInstant")&&mood.includes("tehranParts(new Date()).hour"),"Yalda countdown, time theme and Persian calendar must use Tehran time rather than visitor local time");

assert.ok(extraJs.includes("validItemNames=new Set(allItems().map(it=>it.n))")&&extraJs.includes("Number.isFinite(savedPhase)"),"restored Sofreh selections and positions must be sanitized against stale local state");

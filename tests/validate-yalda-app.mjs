import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const required = [
  "yalda-app/yalda.html",
  "yalda-app/src/main.tsx",
  "yalda-app/src/App.tsx",
  "yalda-app/src/components/GroupFaalSection.tsx",
  "yalda-app/src/components/FaalHistorySection.tsx",
  "yalda-app/src/components/MobileShareSheet.tsx",
  "yalda-app/src/components/SofrehPomegranateCanvas.tsx",
  "yalda-app/src/utils/faalHistoryStore.ts",
  "yalda-app/src/utils/shareHelper.ts",
  "yalda-app/src/components/WishSkySection.tsx",
  "yalda-app/src/components/WishForOthersSection.tsx",
  "yalda-app/src/components/DonatePrompt.tsx",
  "yalda-app/src/components/SofrehArt.tsx",
  "yalda-app/src/utils/recitationCoordinator.ts",
  "yalda-app/src/utils/useBodyScrollLock.ts",
  "yalda-app/src/utils/sofrehArtSvg.ts",
  "yalda-app/src/assets/images/sofreh_termeh_tabletop_1797680308279.jpg",
  "yalda-app/src/components/SofrehSection.tsx",
  "yalda-app/src/components/PomegranateSection.tsx",
  "yalda-app/src/components/GreetingCardSection.tsx",
  "yalda-app/src/utils/ganjoorClient.ts",
  "yalda-app/src/utils/persianAmbientAudio.ts",
  "yalda-app/src/data/yaldaData.ts",
  "yalda-app/vite.config.ts",
  "legacy/yalda.html",
];

for (const file of required) {
  assert.ok(existsSync(file), `Missing imported Yalda file: ${file}`);
}

const yaldaHtml = readFileSync("yalda-app/yalda.html", "utf8");
assert.match(yaldaHtml, /rel="icon" href="\/noqte-maks\/assets\/favicon\.svg"/);
assert.match(yaldaHtml, /rel="shortcut icon" href="\/noqte-maks\/assets\/favicon\.svg"/);
assert.ok(existsSync("assets/favicon.svg"), "The linked favicon asset must exist in the Pages site.");
assert.match(yaldaHtml, /viewport-fit=cover/);

const config = readFileSync("yalda-app/vite.config.ts", "utf8");
assert.match(config, /base:\s*["']\.\/["']/);
assert.match(config, /yalda\.html/);
const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts;
assert.ok(scripts["build:site"]);
assert.ok(scripts["build:yalda"]);
const pomegranate = readFileSync("yalda-app/src/components/PomegranateSection.tsx", "utf8");
const wishes = readFileSync("yalda-app/src/components/WishForOthersSection.tsx", "utf8");
const footer = readFileSync("yalda-app/src/components/Footer.tsx", "utf8");
const group = readFileSync("yalda-app/src/components/GroupFaalSection.tsx", "utf8");
const literature = readFileSync("yalda-app/src/components/LiteratureSection.tsx", "utf8");

assert.match(pomegranate, /pomegranate-laugh-face/);
assert.match(pomegranate, /setShareOpen\(true\)/);
assert.match(pomegranate, /audioRef/);
assert.doesNotMatch(pomegranate, /متن کامل در گنجور/);
assert.match(wishes, /id="wish-for-others"/);
assert.match(wishes, /triggerSmartShare/);
assert.match(wishes, /onAfterShare/);
assert.match(wishes, /t\.me\/share\/url/);
assert.match(footer, /id="yalda-sources"/);
const shareHelper = readFileSync("yalda-app/src/utils/shareHelper.ts", "utf8");
assert.match(shareHelper, /navigator\\.share/);
assert.match(shareHelper, /openShareSheet/);
const app = readFileSync("yalda-app/src/App.tsx", "utf8");
assert.match(app, /WishForOthersSection/);
assert.match(app, /FaalHistorySection/);
assert.match(app, /MobileShareSheet/);
assert.match(app, /DonatePrompt/);
assert.match(app, /onAfterShare/);
assert.doesNotMatch(group, /مشاهده در گنجور|متن و مشخصات غزل در گنجور/);
assert.doesNotMatch(literature, /مشاهدهٔ منبع|منبع در گنجور/);


const appCss = readFileSync("yalda-app/src/index.css", "utf8");
const mobileNavbar = readFileSync("yalda-app/src/components/Navbar.tsx", "utf8");
const audioPlayer = readFileSync("yalda-app/src/components/AmbientAudioPlayer.tsx", "utf8");
const wishSky = readFileSync("yalda-app/src/components/WishSkySection.tsx", "utf8");
const wishForOthers = readFileSync("yalda-app/src/components/WishForOthersSection.tsx", "utf8");
const greetingCard = readFileSync("yalda-app/src/components/GreetingCardSection.tsx", "utf8");
const shareModal = readFileSync("yalda-app/src/components/ShareFaalModal.tsx", "utf8");
const mobileReadableSources = [
  audioPlayer,
  readFileSync("yalda-app/src/components/FaalHistorySection.tsx", "utf8"),
  readFileSync("yalda-app/src/components/MobileShareSheet.tsx", "utf8"),
  readFileSync("yalda-app/src/components/Footer.tsx", "utf8"),
  group,
  literature,
  pomegranate,
  readFileSync("yalda-app/src/components/SofrehSection.tsx", "utf8"),
  wishForOthers,
  wishSky,
  greetingCard,
  shareModal,
];
for (const source of mobileReadableSources) {
  assert.doesNotMatch(source, /text-\[(?:10|11)px\]/, "Active Yalda text must be at least 12px.");
}
assert.match(mobileNavbar, /<span className="hidden sm:inline">/);
assert.ok(mobileNavbar.includes("hidden lg:flex"), "Tablet navigation must remain in the compact menu.");
assert.ok(mobileNavbar.includes("lg:hidden"), "The menu button and drawer must remain available below desktop width.");
assert.ok(literature.includes("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"), "Story cards must use two columns on tablets.");
assert.match(mobileNavbar, /aria-label=\{candleOn \?/);
assert.ok(audioPlayer.includes("max-w-[calc(100vw-1.5rem)]"), "Audio player must fit within narrow mobile screens.");
assert.match(appCss, /main > section h2\.font-poetry \{\s*line-height: 1\.25;/);
assert.match(appCss, /:focus-visible \{/);
assert.match(appCss, /@media \(prefers-reduced-motion: reduce\)/);
assert.match(wishSky, /role="button"[\s\S]*aria-label=/);
assert.match(wishForOthers, /role="img"[\s\S]*aria-label="پیش‌نمایش کارت آرزو برای دیگران"/);
assert.match(greetingCard, /role="img"[\s\S]*aria-label="پیش‌نمایش کارت تبریک یلدا"/);
assert.match(shareModal, /role="img"[\s\S]*aria-label="پیش‌نمایش تصویر اشتراک‌گذاری فال"/);

console.log("Synced Yalda app, wish sharing, audio pomegranate reveal and end-of-page references validated.");

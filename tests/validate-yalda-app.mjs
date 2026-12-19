import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const required = [
  "yalda-app/yalda.html",
  "yalda-app/src/main.tsx",
  "yalda-app/src/App.tsx",
  "yalda-app/src/components/GroupFaalSection.tsx",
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
assert.match(wishes, /navigator\.share/);
assert.match(wishes, /onAfterShare/);
assert.match(wishes, /t\.me\/share\/url/);
assert.match(footer, /id="yalda-sources"/);
const app = readFileSync("yalda-app/src/App.tsx", "utf8");
assert.match(app, /WishForOthersSection/);
assert.match(app, /DonatePrompt/);
assert.match(app, /onAfterShare/);
assert.doesNotMatch(group, /مشاهده در گنجور|متن و مشخصات غزل در گنجور/);
assert.doesNotMatch(literature, /مشاهدهٔ منبع|منبع در گنجور/);

console.log("Synced Yalda app, wish sharing, audio pomegranate reveal and end-of-page references validated.");

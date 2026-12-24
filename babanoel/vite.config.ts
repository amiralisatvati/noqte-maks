import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "app");
const repoRoot = path.resolve(appRoot, "../..");

export default defineConfig({
  root: appRoot,
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "copy-santa-public-assets",
      apply: "build",
      closeBundle(error) {
        if (error) return;
        const distDir = path.join(repoRoot, "site-build", "babanoel");
        const srcAssets = path.join(appRoot, "src", "assets");
        const distAssets = path.join(distDir, "src", "assets");
        if (fs.existsSync(srcAssets)) {
          fs.mkdirSync(path.dirname(distAssets), { recursive: true });
          fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
        }
        for (const file of fs.readdirSync(path.join(distDir, "assets"), { recursive: true })) {
          if (typeof file !== "string" || !file.endsWith(".js")) continue;
          const target = path.join(distDir, "assets", file);
          if (!fs.existsSync(target) || !fs.statSync(target).isFile()) continue;
          const code = fs.readFileSync(target, "utf8").replaceAll("/src/assets/", "./src/assets/");
          fs.writeFileSync(target, code, "utf8");
        }
      },
    },
  ],
  resolve: { dedupe: ["react", "react-dom"] },
  build: {
    outDir: path.join(repoRoot, "site-build", "babanoel"),
    emptyOutDir: true,
  },
});

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const appRoot = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(appRoot, "..");

export default defineConfig({
  root: appRoot,
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: { "@": appRoot },
  },
  build: {
    outDir: path.resolve(repoRoot, "site-build"),
    emptyOutDir: false,
    rollupOptions: {
      input: path.resolve(appRoot, "yalda.html"),
    },
  },
});

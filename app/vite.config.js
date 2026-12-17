import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

function cleanOldBundles() {
  return {
    name: "clean-old-bundles",
    buildStart() {
      const assetsDir = path.resolve(process.cwd(), "..", "assets");
      if (!fs.existsSync(assetsDir)) return;
      for (const file of fs.readdirSync(assetsDir)) {
        if (/^index-[A-Za-z0-9_-]+\.(js|css)$/.test(file)) {
          fs.rmSync(path.join(assetsDir, file), { force: true });
        }
      }
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), cleanOldBundles()],
  build: {
    outDir: "..",
    emptyOutDir: false,
    assetsInlineLimit: 2048,
    target: "es2019",
  },
});

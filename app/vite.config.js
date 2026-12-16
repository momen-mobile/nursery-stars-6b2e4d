import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "../docs",
    assetsInlineLimit: 2048,
    target: "es2019",
  },
});

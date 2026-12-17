import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const imgRoot = path.join(repoRoot, "app", "public", "assets", "img");
const outFile = path.join(repoRoot, "app", "src", "images.js");

const keys = [];
function walk(dir, prefix = "") {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, prefix ? `${prefix}/${entry.name}` : entry.name);
    } else if (/\.(jpg|jpeg|webp|png)$/i.test(entry.name)) {
      const base = entry.name.replace(/\.(jpg|jpeg|webp|png)$/i, "");
      keys.push(prefix ? `${prefix}/${base}` : base);
    }
  }
}

walk(imgRoot);
keys.sort();

const src = fs.readFileSync(outFile, "utf8");
const listBlock =
  "export const AVAILABLE_IMAGES = new Set([\n" +
  keys.map((k) => `  "${k}",`).join("\n") +
  (keys.length ? "\n" : "") +
  "]);";

const updated = src.replace(
  /export const AVAILABLE_IMAGES = new Set\(\[[\s\S]*?\]\);/,
  listBlock
);

fs.writeFileSync(outFile, updated, "utf8");
console.log(`Synced ${keys.length} realistic images into app/src/images.js`);

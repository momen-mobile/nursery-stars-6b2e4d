import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DAILY_STORIES } from "../app/src/content.js";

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

// A story card or page with no file used to fail silently: the card fell back to
// an emoji and the reader fell back to the story card photo. Fail the build instead.
const missing = [];
for (const st of DAILY_STORIES) {
  if (!keys.includes(`daily/${st.id}`)) missing.push(`daily/${st.id}.jpg  (card: ${st.title})`);
  st.lines.forEach((_, i) => {
    const key = `daily/${st.id}_${i + 1}`;
    if (!keys.includes(key)) missing.push(`${key}.jpg  (page ${i + 1} of ${st.title})`);
  });
}
if (missing.length) {
  console.error(`\nMissing story images (${missing.length}):\n  ` + missing.join("\n  "));
  console.error("\nAdd the file under app/public/assets/img/ or the build will not run.\n");
  process.exit(1);
}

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

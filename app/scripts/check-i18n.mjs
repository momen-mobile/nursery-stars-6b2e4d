/* فحص الترجمة: بيدوّر على أي نص عربي في الكود وبيتأكد إن له ترجمة في القاموس.
   أي نص ناقص بيطلع في الآخر، والأمر بيرجع بكود خطأ.

   التشغيل:  node scripts/check-i18n.mjs   (من جوّه app)
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, "..", "src");

/* الملفات اللي بره الفحص: نص المحتوى العربي بحكم إنه عربي، مش ناقص ترجمة. */
const SKIP_FILES = new Set([
  "media.js", // محتوى السوشيال والصلصال: الترجمة بتاعته في تمريرة تانية
  "MediaTab.jsx",
  "audioManifest.js", // نصوص المقاطع المسجّلة (عربي وإنجليزي)
  "quranText.json",
]);

/* نصوص عربية بتفضل عربي في الوضع الإنجليزي بالقصد، وده مش سهو:
   - حروف الهجاء العربي وكلماتها: الدرس نفسه عربي، والطفل بيدوّر على الحرف العربي.
   - أسماء السور وآيات القرآن: القرآن عربي في الحالتين.
   - نص الأدعية: الدعاء بيتقال عربي.
   - اسم تميم بالعربي: في الإنجليزي بيظهر بالحروف اللاتينية من خانة en.
   - الأرقام الهندية ٠..٩: بتتحول في الكلام، وبتفضل في الحروف. */
const KEEP_ARABIC = [
  /^[أبتثجحخدذرزسشصضطظعغفقكلمنهوي]$/,
  /^[٠١٢٣٤٥٦٧٨٩]$/,
  /^سورة /,
  /^(بسم الله|الحمد لله|اللهم|غفرانك|باسمك|بسم الله توكلت)/,
  /^تميم مؤمن اللبان$/,
  // كلمات درس أول حرف: الكلمة نفسها هي موضوع السؤال
  /^(تفاحة|بطة|شمس|قمر|موزة|كتاب|جمل|سمكة|حصان|ديك|عصفورة|نحلة)$/,
  // أسماء الحروف الإنجليزية بنطقها العربي: في الإنجليزي بيتكتب الحرف نفسه
  /^(إيه|بي|سي|دي|إي|إف|جي|إتش|آي|جيه|كيه|إل|إم|إن|أو|كيو|آر|إس|تي|يو|في|دبليو|إكس|واي|زيد)$/,
];

const isKept = (s) => KEEP_ARABIC.some((re) => re.test(s));

const AR = /[\u0600-\u06FF]/;

/* \" في الكود معناها " في النص، فبنقارن النص الحقيقي */
function unescape(s) {
  return s.replace(/\\(.)/g, "$1");
}

function stripComments(src) {
  // بلوكات /* */ والـ // في آخر السطر. مش بنلمس النصوص لأن العربي بيتفحص جواها.
  let out = "";
  let i = 0;
  let quote = null;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (quote) {
      out += c;
      if (c === "\\") {
        out += n || "";
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      out += c;
      i++;
      continue;
    }
    if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    if (c === "/" && n === "/") {
      const end = src.indexOf("\n", i);
      i = end < 0 ? src.length : end;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function collect(file, src) {
  const found = [];
  const clean = stripComments(src);
  const lines = clean.split("\n");
  lines.forEach((line, idx) => {
    // 1) النصوص بين علامات التنصيص
    const re = /(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g;
    let m;
    while ((m = re.exec(line))) {
      const text = unescape(m[2]);
      if (AR.test(text)) found.push({ text, at: `${file}:${idx + 1}` });
    }
    // 2) النصوص المكتوبة مباشرة جوه JSX
    const reJsx = />([^<>{}]+)</g;
    while ((m = reJsx.exec(line))) {
      const text = m[1].trim();
      if (text && AR.test(text)) found.push({ text, at: `${file}:${idx + 1}` });
    }
  });
  return found;
}

const dictSrc = fs.readFileSync(path.join(SRC, "i18n.dict.ui.js"), "utf8")
  + fs.readFileSync(path.join(SRC, "i18n.dict.content.js"), "utf8")
  + fs.readFileSync(path.join(SRC, "i18n.dict.practical.js"), "utf8");
const mod = await import(path.join(SRC, "i18n.dict.js"));
const EN = mod.default;
const keys = new Set(Object.keys(EN));

const files = fs
  .readdirSync(SRC)
  .filter((f) => /\.(js|jsx)$/.test(f) && !SKIP_FILES.has(f) && !f.startsWith("i18n"));
const missing = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(SRC, f), "utf8");
  for (const { text, at } of collect(f, src)) {
    if (keys.has(text)) continue;
    if (isKept(text)) continue;
    if (!missing.has(text)) missing.set(text, at);
  }
}

/* ترجمات فاضية أو مكررة بمفتاح واحد بقيمتين */
const empties = Object.entries(EN).filter(([, v]) => typeof v !== "string" || !v.trim());
const dupes = [];
{
  const seen = new Map();
  const re = /^\s*"((?:\\.|[^"\\])*)"\s*:/gm;
  let m;
  while ((m = re.exec(dictSrc))) {
    const k = JSON.parse('"' + m[1] + '"');
    if (seen.has(k)) dupes.push(k);
    seen.set(k, true);
  }
}

if (empties.length) {
  console.log(`ترجمات فاضية (${empties.length}):`);
  for (const [k] of empties) console.log("  " + JSON.stringify(k));
}
if (dupes.length) {
  console.log(`مفاتيح متكررة في القاموس (${dupes.length}):`);
  for (const k of dupes) console.log("  " + JSON.stringify(k));
}
if (missing.size) {
  console.log(`\nنصوص من غير ترجمة (${missing.size}):`);
  for (const [text, at] of missing) console.log(`  ${JSON.stringify(text)}   ← ${at}`);
}
console.log(
  `\nقاموس: ${keys.size} مفتاح · ملفات: ${files.length} · ناقص: ${missing.size} · فاضي: ${empties.length} · مكرر: ${dupes.length}`
);
process.exit(missing.size || empties.length ? 1 : 0);

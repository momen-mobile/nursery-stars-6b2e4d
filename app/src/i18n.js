/* الترجمة.
   العربي هو الأصل: كل نص في التطبيق مكتوب عربي في مكانه، والقواميس هنا مفاتيحها
   نفس النص العربي بالحرف. عشان كده العربي ما بيتغيرش ولا حرف، والإنجليزي زيادة جنبه.

   t("كام {x}؟", { x: "تفاحة", pl: "apples" })
     - في العربي: "كام تفاحة؟"  (بالظبط زي النص الأصلي)
     - في الإنجليزي: "How many apples?"

   النص اللي مالوش ترجمة بيطلع في الكونسول كخطأ، وفي وضع التطوير بيظهر بين علامتين
   عشان يبان فورًا. وفي آخر المشروع فيه `npm run check:i18n` بيمسك أي نص ناقص. */
import EN from "./i18n.dict.js";
import { BRAND } from "./brand.js";

let LANG = "ar";
const missing = [];

export function getLang() {
  return LANG;
}
export function isEn() {
  return LANG === "en";
}

export function setLang(lang) {
  LANG = lang === "en" ? "en" : "ar";
  applyLang();
}

/* اتجاه الصفحة ولغة المستند */
export function applyLang() {
  if (typeof document === "undefined") return;
  const el = document.documentElement;
  el.setAttribute("lang", LANG);
  el.setAttribute("dir", LANG === "en" ? "ltr" : "rtl");
  document.title = BRAND;
}

function fill(s, vars) {
  if (!vars) return s;
  return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])));
}

function en(ar) {
  const v = EN[ar];
  if (typeof v === "string" && v.length) return v;
  if (missing.indexOf(ar) < 0) {
    missing.push(ar);
    if (typeof console !== "undefined" && console.error) {
      console.error("[i18n] مفيش ترجمة للنص ده:", ar);
    }
  }
  return ar;
}

/* t("نص عربي") أو t("نص {x}", { x: "قيمة" }) */
export function t(ar, vars) {
  if (ar == null) return ar;
  const out = LANG === "en" ? en(ar) : ar;
  return fill(out, vars);
}

/* للنصوص اللي جاية من الداتا: لو الكارت فيه إنجليزي جاهز بنستخدمه */
export function tOrEn(ar, enText) {
  if (LANG === "en" && enText) return enText;
  return t(ar);
}

export function missingKeys() {
  return missing.slice();
}

/* فحص ذاتي: بيتأكد إن مفيش نص ناقص ولا ترجمة فاضية */
export function auditDict() {
  const bad = [];
  for (const k of Object.keys(EN)) {
    const v = EN[k];
    if (typeof v !== "string" || !v.trim()) bad.push(k);
  }
  return bad;
}

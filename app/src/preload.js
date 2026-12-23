/* تحميل مسبق لصور التمرين.
   صور السؤال بتاخد وقت على نت بطيء، فالكارت كان بيبان فاضي لحد ما توصل.
   بنولّد نظرة على السؤال الجاى ونحمّل صوره وإحنا لسه على الحالى.
   (الملف ده مش متولّد — images.js بيتكتب من tools/sync-images.mjs) */
import { resolveRealImage } from "./images.js";

export function preloadImages(srcs) {
  if (typeof window === "undefined") return;
  for (const src of srcs || []) {
    if (!src) continue;
    const img = new window.Image();
    img.decoding = "async";
    img.src = src;
  }
}

/** كل صور سؤال: اللوحة والاختيارات والحاجة المسؤول عنها. */
export function questionImages(q) {
  if (!q) return [];
  const out = [];
  const add = (imgId, emoji) => {
    const src = resolveRealImage(imgId, emoji);
    if (src) out.push(src);
  };
  if (q.board && q.board.kind === "items") add(q.board.img, q.board.emoji);
  if (q.ask) add(q.ask.img, q.ask.emoji ?? q.ask.e);
  for (const o of q.options || []) add(o.img, o.emoji ?? o.e);
  return out;
}

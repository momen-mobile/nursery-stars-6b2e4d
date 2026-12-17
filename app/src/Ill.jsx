import React, { createContext, useContext, useState } from "react";
import { resolveRealImage } from "./images.js";

export const VisualModeContext = createContext({ realistic: true });

/* رسمة OpenMoji محلية بدل إيموجي الجهاز */
export function omName(e) {
  return Array.from(e)
    .filter((c) => c.codePointAt(0) !== 0xfe0f)
    .map((c) => c.codePointAt(0).toString(16).toUpperCase())
    .join("-");
}

/**
 * يعرض صورة واقعية (WebP) لو متاحة ومفعّلة، وإلا يرجع تلقائياً لرسمة OpenMoji SVG.
 * forceIcon=true يُستخدم للأيقونات الصغيرة والظلال (matchShadow) عشان تفضل واضحة.
 */
export default function Ill({ e, img, fallbackImg, className = "", style, forceIcon = false, alt = "" }) {
  const { realistic } = useContext(VisualModeContext);
  const [failed, setFailed] = useState(false);

  const realSrc =
    !forceIcon && realistic && !failed
      ? resolveRealImage(img, null) || resolveRealImage(fallbackImg, e)
      : null;

  if (realSrc) {
    return (
      <img
        className={"ill ill-real " + className}
        src={realSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable="false"
        style={style}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <img
      className={"ill " + className}
      src={`./om/${omName(e)}.svg`}
      alt={alt}
      draggable="false"
      style={style}
    />
  );
}

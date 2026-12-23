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
export default function Ill({ e, img, className = "", style, forceIcon = false, alt = "", eager = false }) {
  const { realistic } = useContext(VisualModeContext);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const realSrc =
    !forceIcon && realistic && !failed
      ? resolveRealImage(img, e)
      : null;

  if (realSrc) {
    return (
      <img
        className={"ill ill-real " + (loaded ? "" : "ill-pending ") + className}
        src={realSrc}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        draggable="false"
        style={style}
        onLoad={() => setLoaded(true)}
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

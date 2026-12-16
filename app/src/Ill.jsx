import React from "react";

/* رسمة OpenMoji محلية بدل إيموجي الجهاز */
export function omName(e) {
  return Array.from(e)
    .filter((c) => c.codePointAt(0) !== 0xfe0f)
    .map((c) => c.codePointAt(0).toString(16).toUpperCase())
    .join("-");
}

export default function Ill({ e, className = "", style }) {
  return (
    <img
      className={"ill " + className}
      src={`./om/${omName(e)}.svg`}
      alt=""
      draggable="false"
      style={style}
    />
  );
}

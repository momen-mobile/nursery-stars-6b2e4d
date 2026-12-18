import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { t } from "./i18n.js";

const Expand = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 4H4v5" />
    <path d="M15 4h5v5" />
    <path d="M9 20H4v-5" />
    <path d="M15 20h5v-5" />
  </svg>
);

const Collapse = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h5V4" />
    <path d="M20 9h-5V4" />
    <path d="M4 15h5v5" />
    <path d="M20 15h-5v5" />
  </svg>
);

/* زر ملء الشاشة: بيخفي شريط المتصفح ويخلي التطبيق واخد العرض كله.
   لو الجهاز مش بيدعم الطلب (آيفون سفاري) الزر مش بيظهر أصلاً. */
export function FullScreenButton({ className = "parent-btn fs-btn" }) {
  const [on, setOn] = useState(false);
  const [can, setCan] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    setCan(!!(el.requestFullscreen || el.webkitRequestFullscreen));
    const sync = () => setOn(!!(document.fullscreenElement || document.webkitFullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  if (!can) return null;

  const toggle = () => {
    const el = document.documentElement;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        const r = exit && exit.call(document);
        if (r && r.catch) r.catch(() => {});
      } else {
        const r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : el.webkitRequestFullscreen();
        if (r && r.catch) r.catch(() => {});
      }
    } catch (e) {}
  };

  return (
    <motion.button
      className={className}
      whileTap={{ scale: 0.9 }}
      onClick={toggle}
      aria-label={t(on ? "خروج من ملء الشاشة" : "ملء الشاشة")}
      title={t(on ? "خروج من ملء الشاشة" : "ملء الشاشة")}
    >
      {on ? <Collapse /> : <Expand />}
    </motion.button>
  );
}

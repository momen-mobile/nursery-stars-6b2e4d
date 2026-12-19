import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import CloudGate from "./SaasGate.jsx";
import "./styles.css";
import "./tv.css";
import "./saas.css";
import "./design.css";
import { installRemoteNav } from "./tv.js";
import { setLang } from "./i18n.js";
import { loadSettings } from "./settings.js";

// اللغة قبل أول رسم للصفحة، عشان الاتجاه ما يتقلبش بعد ما التطبيق يفتح
setLang(loadSettings().language);

createRoot(document.getElementById("root")).render(
  <CloudGate>
    <App />
  </CloudGate>
);

// ريموت التلفزيون: أسهم + OK + رجوع
installRemoteNav();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

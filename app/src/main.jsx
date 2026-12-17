import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./tv.css";
import { installRemoteNav } from "./tv.js";

createRoot(document.getElementById("root")).render(<App />);

// ريموت التلفزيون: أسهم + OK + رجوع
installRemoteNav();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

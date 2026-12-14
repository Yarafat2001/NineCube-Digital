import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { initFontPreloader } from "./lib/fontLoader";
import "@fontsource-variable/inter/wght.css";
import "./index.css";
import "./print.css";

initFontPreloader();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

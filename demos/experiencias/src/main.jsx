import React from "react";
import { createRoot } from "react-dom/client";
import DemoSuite from "./app/DemoSuite.jsx";
import "./styles/demo-suite.css";
import "../../../css/cursor-effects.css";
import "../../../js/cursor-effects.js";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <DemoSuite />
  </React.StrictMode>
);

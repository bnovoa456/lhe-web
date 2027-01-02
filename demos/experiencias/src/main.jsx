import React from "react";
import { createRoot } from "react-dom/client";
import DemoSuite from "./app/DemoSuite.jsx";
import "./styles/demo-suite.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <DemoSuite />
  </React.StrictMode>
);

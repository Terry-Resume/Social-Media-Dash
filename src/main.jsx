import React from "react";
import ReactDOM from "react-dom/client";
import { StudioShell } from "../studio/react.jsx";
import "./index.css";
import "./strategist.js";
import Dashboard from "./dashboard.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <StudioShell app="social">
      <Dashboard />
    </StudioShell>
  </React.StrictMode>
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./canvas-host.css";
import App from "./AccountHub";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

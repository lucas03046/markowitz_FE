import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./preview-host.css";
import App from "../previews/markowitz-preview/MarkowitzPreview";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

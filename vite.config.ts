import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "grok/canvas": fileURLToPath(new URL("./src/grok-canvas.tsx", import.meta.url)),
    },
  },
});

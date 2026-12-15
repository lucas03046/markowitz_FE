# Markowitz Finance – Account hub UI prototype

Frontend prototype of the **Markowitz Finance Account hub** (approved version v14, 11 Dec 2026).

This is a UI prototype only: it uses **example data**, and no wallet connection, signing, deposits,
withdrawals or trading are wired up. Confirming a deposit or withdrawal only shows
"Prototype only. Nothing was sent."

## Run

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (usually http://localhost:5173).

Other scripts:

- `npm run build` – type-check and build a static production bundle into `dist/`
- `npm run preview` – serve the production build locally

## Structure

```
index.html          HTML entry; loads Bodoni Moda, Schibsted Grotesk and JetBrains Mono from Google Fonts
src/main.tsx        React entry, mounts the app
src/AccountHub.tsx  The whole Account hub prototype (single component, example data, styles inline)
vite.config.ts      Vite + React config
tsconfig.json       TypeScript config (strict)
```

Light/dark mode follows the browser/OS `prefers-color-scheme` setting.

## Tech

Vite, React 19, TypeScript.

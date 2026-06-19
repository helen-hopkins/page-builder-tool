# Page Builder Tool

A design-system-driven page builder. Guides you through choosing a theme, page type, and approved content blocks, then generates a live preview, HTML export, and a Figma spec.

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer (includes npm)

## Running locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Available scripts

- `npm run dev` — start the development server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build

## Project structure

- `src/components/steps/` — the step-by-step builder UI (theme → page type → blocks → content → preview → export)
- `src/data/` — approved blocks, themes, page types, icons, and the publishing registry
- `src/utils/` — HTML and Figma spec generators
- `figma-plugin/` — companion Figma plugin

# THE RED ROOM

A small interactive gift for Sama: red roses, Amr Diab, and a couple of inside jokes.
It is a **friendship** experience (Arabic-first in natural Egyptian Arabic, with English).
React 19 + TypeScript + Vite. No backend, no tracking; everything runs in the browser.

## Run locally

```bash
npm ci          # exact, reproducible install from package-lock.json
npm run dev     # http://localhost:5173
npm run build   # type-check + production build into dist/
npm run preview # serve dist/ locally
npm run lint
```

Node 20.19+ or 22.12+ (required by Vite 8). Deploy: Vercel auto-detects Vite, output directory `dist`.

## What is inside

| Chapter | Scene |
| --- | --- |
| I | Invitation: arch reveal, touchable rose, hidden dewdrop |
| II | The Bloom: press-and-hold spring-driven bloom, progress ring, sparks |
| III | The Garden: six roses to read, a ladybug, and a secret seventh rose |
| IV | The Letter: 3D envelope and wax seal, ivory letter, the Sayed joke |
| V | The Stars: constellation of the roses, keepsake download |

Extras (menu / header / keys `U` `B` `H`):

- **Music Corner**: the official Spotify playlist only (lazy, never autoplays, unmounted on close, graceful fallback).
- **Bouquet Studio**: arrangement, count, colours, paper, ribbon, message, postcard PNG drawn locally with Canvas.
- **Code Experiment**: nested particle hearts with a mathematically seamless endless zoom; start, pause, resume, restart, speed, glow.
- **Atmosphere**: Velvet / Golden hour / Midnight, changes lighting and particle behaviour.
- **Six hidden discoveries** (stored in `localStorage`, counter in the menu).

## Architecture notes

- `src/components/Overlay.tsx`: the only way anything covers the app. Portals into `#overlay-root`, makes the shell `inert`, locks scroll, traps focus, handles Escape, restores focus. Full-screen views are opaque and use `100dvh`.
- `src/graphics/`: rose geometry shared by the SVG `Rose` and the Canvas postcard, the hearts engine, the ambient particle simulation.
- `src/i18n/copy.ts`: all UI copy (EN + Egyptian Arabic). `<html lang dir>` follows the language.
- `src/styles/`: hand-written design system (tokens, base, shell, scenes, experiences). No CSS framework.
- Scenes, overlays and the postcard renderer are lazy-loaded chunks.
- Fonts are self-hosted through Fontsource (Cormorant Garamond, Jost, Cairo, Aref Ruqaa), subsets only.

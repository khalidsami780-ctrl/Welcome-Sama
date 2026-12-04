# THE RED ROOM

A small interactive gift for Sama: red roses, Amr Diab, and a couple of inside jokes — now continuing from Chapter One (4/11) into Chapter Two (17/11) and Sama’s own listening room.
Arabic-first in natural Egyptian Arabic, with English.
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
| IV | The Letter: 3D envelope and wax seal, ivory letter, the Sayed joke (preserved verbatim) |
| V | The Stars: constellation of the roses, keepsake download |
| VI | 17/11 (Chapter Two): the date, days since, weekday, computed milestones |
| VII | The Next Pages: Sama writes places, songs and ideas; export as a poster |

Chapter One is the original gift from 4/11, preserved. A curtain gate opens onto Chapter Two (17/11).

Extras (menu / header / keys `S` `U` `B` `P` `H` `D` `G`):

- **Sama’s Mood** (`src/components/experiences/SamaMood.tsx` + `src/data/samaCollection.ts`): an independent late-night listening space with two distinct collections (songs Sama personally shared + songs Khaled selected for her), full HTML5 audio player (`mp3`, `wav`, `m4a` via Cloudinary), seek & volume controls, and a subtle Web Audio radial cadence visualizer.
- **Music Corner** (`src/components/experiences/MusicCorner.tsx`): the original Chapter One Spotify playlist integration (lazy, never autoplays, unmounted on close, graceful fallback).
- **Bouquet Studio**: arrangement, count, colours, paper, ribbon, message, postcard PNG drawn locally with Canvas.
- **Petal Jar**: little notes from Khaled + device-local wishes.
- **Code Experiment**: nested particle hearts with a mathematically seamless endless zoom; start, pause, resume, restart, speed, glow.
- **Atmosphere**: Velvet / Golden hour / Midnight, changes lighting and particle behaviour.
- **Rose of the Day** (`src/components/experiences/RoseOfDay.tsx` + `src/data/daily.ts`): a rose, a note and a song chosen from the room's own data for the current calendar date, so it stays the same all day and changes tomorrow. Reachable from the menu, from Chapter VII, and with `D`.
- **The Rose Game** (`src/components/experiences/RoseGame.tsx`): a six-pair memory game built from the garden's roses, with moves and a best score kept on the device. `G`.
- **Six hidden discoveries** (stored in `localStorage`, counter in the menu).

## Architecture notes

- `src/components/Overlay.tsx`: the only way anything covers the app. Portals into `#overlay-root`, makes the shell `inert`, locks scroll, traps focus, handles Escape, restores focus. Full-screen views are opaque and use `100dvh`.
- `src/graphics/`: rose geometry shared by the SVG `Rose` and the Canvas postcard, the hearts engine, the ambient particle simulation.
- `src/i18n/copy.ts`: all UI copy (EN + Egyptian Arabic). `<html lang dir>` follows the language.
- `src/styles/`: hand-written design system (tokens, base, shell, scenes, experiences, chapter2, samaMood). No CSS framework.
- Scenes, overlays and the postcard renderer are lazy-loaded chunks.
- Fonts are self-hosted through Fontsource (Cormorant Garamond, Jost, Cairo, Aref Ruqaa), subsets only.

## Personal details & audio configuration

- `src/story/story.config.ts`: `anchor` (2026-11-17), `firstVersion` (2026-11-04), optional `secretLine` and `photos`. Empty optional fields stay hidden.
- `src/data/samaCollection.ts`: centralized track catalog for Sama’s Mood (`sama-favorites` and `khaled-picks`). Add or update verified Cloudinary URLs here without modifying player code.

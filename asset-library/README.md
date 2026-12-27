# Krysha shared model library

This folder is the developer-facing index and intake point for reusable 3D assets for both Krysha parts.

## Source of truth

The current game already has a bespoke packed model library in `/models/`. Its runtime loader is `src/assets.js`; it reads the project's packed `.bin` geometry and matching `.webp` textures. Do not drop arbitrary GLB/FBX/OBJ files into `/models/` and expect the game to load them.

Moscow Part 2 is already implemented in `src/moscow.js`, with hand-built landmark geometry in `src/landmarks.js`. Its map data and story are in `/moscow/` and `src/moscow1.js`–`src/moscow3.js`. The current landmarks are procedural meshes, not a general-purpose imported architecture library.

## Original in-repository prefab library

The first usable prefab batch lives in `src/architecture.js`: 25 original game-native geometry generators built on the existing `Mesher`. The machine-readable list is `ASSET_MANIFEST.json`; dimensions, integration notes and the browser preview are documented in `PROCEDURAL_PREFABS.md`. Preview all prefabs at `tools/models/architecture-preview.html`.

These procedural prefabs are developer-usable geometry source, but are not yet placed into either city map. No third-party model binaries have been downloaded or added in this branch.

## Folder layout for incoming assets

Use this structure for source assets before conversion:

- `source/<part>/<category>/<asset-id>/original.*` — untouched downloaded source.
- `source/<part>/<category>/<asset-id>/textures/` — original textures.
- `processed/<part>/<category>/<asset-id>/` — optimised game-ready export.
- `previews/<asset-id>/` — thumbnail and turntable preview.
- `licenses/<asset-id>.md` — source URL, author, exact licence, attribution text, download date, modifications and proof of licence.
- `CATALOG.md` — searchable asset register.

Never remove the original source or its licence notice. Keep CC0, permissive attribution, non-commercial and share-alike assets clearly separated. Do not import an asset until its exact licence and redistribution rights have been checked.

## Runtime target

The current game is a browser game using its own Three.js-based renderer and packed geometry format. Prefer GLB/glTF as an interchange format, then convert and optimise into the runtime format using a documented, repeatable pipeline. Keep source and processed assets separate.

Every accepted asset should have:
- real-world scale in metres, origin/pivot and orientation documented;
- low/medium/high LODs where the asset is repeated or visible at distance;
- sensible draw-call and triangle budgets;
- packed/atlased PBR textures where supported by the renderer;
- collision proxy separate from visual geometry;
- no hidden interiors or high-poly scan data unless needed;
- licence record and attribution bundled with the asset.

## Scope

Part 1: Zavodogorsk, early post-Soviet industrial town — apartment blocks, brick houses, factory buildings, garages, kiosks, shops, market stalls, fences, courtyards, utility infrastructure, street furniture, vehicles and vegetation.

Part 2: Moscow, 2000–2012 — period-appropriate residential typologies, pre-revolutionary streetscapes, Stalinist monumental architecture, Soviet civic/commercial buildings, metro entrances and interiors, rail stations, government/business buildings, courtyards, kiosks, street furniture and vehicles.

See [CATALOG.md](./CATALOG.md) for the initial inventory and candidate sources.

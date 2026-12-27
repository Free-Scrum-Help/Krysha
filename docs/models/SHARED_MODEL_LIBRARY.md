# Krysha shared model library

This is the working index for the new shared model-library contribution. It follows the measured requirements in [Building models for Krysha](README.md) and is kept separate from game deployment.

## Current contribution

Branch: `feature/model-library-moscow-metro`  
Pull request: [#3 – Shared model library: Moscow, street and Zavodogorsk assets](https://github.com/Free-Scrum-Help/Krysha/pull/3)  
Base: `dev` at the commit measured by the developer guide (`440c686`).

### New Route A assets in this branch

| Group | File | Count | Towns |
|---|---|---:|---|
| Metro pavilions | `src/lib-metro.js` | 3 | Moscow |
| Street furniture | `src/lib-street.js` | 8 | Both towns, with selected Moscow-only assets |
| Courtyard and utility props | `src/lib-zavodogorsk.js` | 6 | Zavodogorsk |
| Moscow buildings | `src/lib-moscow-buildings.js` | 7 | Moscow |
| Riverfront/station props | `src/lib-infrastructure.js` | 4 | Moscow |
| Registry | `src/lib-index.js` | — | Import point for all groups |
| **Total assets** | | **28** | |

The individual IDs, dimensions, and intended uses are listed in [the asset batch notes](moscow-metro-assets.md). Import the complete list from `src/lib-index.js` using `MODEL_LIBRARY`; use `MODEL_LIBRARY_BY_TOWN[1]` for Zavodogorsk and `[2]` for Moscow.

## Scope boundaries

This is an additive source library. It does not import itself into the running game, change map placements, change native asset implementations, or alter either town's existing content. The game does not automatically discover `lib-*.js` files. Integration must be a separate reviewed step.

The following native content is deliberately not duplicated: ordinary house families, existing Moscow landmarks, existing 1990s vehicles and people, native lamps/benches/bins/fences/garages/stalls, and existing trees. Improvements to existing landmarks belong in `src/landmarks.js`; changes to packed cars, people and trees belong in the packed-model pipeline.

## Renderer material note

The developer guide documents dedicated `window`, `clear`, `lamp` and `gold` material keys, but the current `src/surface.js` `NAMES` registry on the `dev` base does not define those keys. To avoid emitting geometry that the current mesher cannot resolve, the new prefabs currently use supported `plain`/`steel` keys for dark glazing and small light/metal accents. The panes therefore read as dark opaque glazing until the renderer material registry is reconciled by the game developers. No unsupported material keys are introduced.

## Source smoke test

A Node smoke test is included at `tools/models/check-library.mjs`. From the repository root, run:

```sh
node tools/models/check-library.mjs
```

It instantiates all 28 assets, checks IDs/dimensions/town declarations, verifies material keys against the current `NAMES` registry, checks generated vertex/index data and collision registration, and enforces the published triangle budgets for the asset types with explicit limits. It does not render the models or replace the in-game visual review.

## Required developer review before integration

- [ ] Run `node tools/models/check-library.mjs` and attach the output to review.
- [ ] Import each file and confirm the ES module path and named exports.
- [ ] Instantiate all 28 assets through the documented `C.m.frame(...)` path.
- [ ] Confirm dimensions, orientation (+Z), pivot and ground contact.
- [x] Static scan: all material keys used by the new assets exist in the current `src/surface.js` `NAMES` registry.
- [ ] Confirm material appearance in the running renderer against the model guide.
- [ ] Check the actual geometry counts against the relevant always/fine budgets.
- [ ] Check collision shape, accessible entrances and standable surfaces.
- [ ] Check at 2 m, 30 m and 100 m, by day, at night and in snow.
- [ ] Capture in-game screenshots for the PR.
- [ ] Confirm there are no duplicate placements or conflicts with map geometry.

A developer should report any failing asset by ID and the observed issue. Fixes should be made in this branch or a follow-up asset branch, never by editing `dev` directly.

## Next library batches

The developer guide's remaining gaps, ordered by practical dependency:

1. **Moscow 2000–2012 vehicles** — foreign saloon, black 4x4, hatchback, Gazelle minibus, trolleybus, tram, police car and ambulance. These require the packed-model route, vetted source models and CC0/MIT/CC BY 4.0 credits.
2. **Moscow 2000–2012 clothing** — suits, down jackets, jeans, office wear, riot police and Moscow militsiya. Reuse existing body/rig/motion system; add only genuinely missing outfits and heads.
3. **Moscow buildings** — glass offices, shopping centre, cinema, hotel, embassy/guard hut, small churches and construction site/crane. Reuse `C.house()` and `C.shop()` where appropriate.
4. **Stations and riverfront** — platform and train interiors, departure boards, granite embankments, bridge parapets, lamps and boats.
5. **Vegetation** — lime, poplar, hedge and flower-bed packed models, with near geometry and billboard LOD.
6. **Further Zavodogorsk infill** — only items confirmed missing after checking the native street set and actual map.

## Acceptance standard

A model is not complete merely because its source file exists. It is complete only after it loads in the game, meets the measured budget, has correct collision and scale, works in all three weather/time checks, and has an in-game screenshot attached to its review. Packed models additionally need source attribution in `models/CREDITS.md`.

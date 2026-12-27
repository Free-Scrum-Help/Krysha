# Krysha asset catalogue

Status key: **In repository** = present in the existing game or this branch; **Candidate** = external listing identified, not downloaded or approved for integration; **Blocked** = licence or technical suitability must be checked before use.

## Existing library in dev

The current `/models/` directory contains 397 files: 78 packed `.bin` files and 318 `.webp` images/textures, plus the credits document. It already provides:

| Category | Existing content | Integration |
|---|---|---|
| Vehicles | Packed vehicle meshes and paint/normal/metal textures for several Russian/European-era cars, utility vehicles, bus and lorry | Runtime via `src/assets.js` and vehicle systems |
| Characters | 36 packed head/body model files plus skin, hair and face textures | Existing character/cast pipeline |
| Clothing | 28 packed clothing meshes with material/colour variants | Existing wardrobe pipeline |
| Movement | `moves.bin` | Existing animation pipeline |
| Environment | Kiosk, trees and material textures for asphalt, brick, cobble, concrete, earth, grass, gravel, metal, plaster, snow, tar, tile and wood | Existing city/environment pipeline |

The exact source credits and licence conditions are in [../models/CREDITS.md](../models/CREDITS.md). Do not detach vehicle assets from their attribution requirements.

## New native procedural prefabs in this branch

The branch now adds `src/architecture.js`, a set of original, reusable prefabs built with the game's own `Mesher`. These are real game geometry generators, not external asset links. See [PROCEDURAL_PREFABS.md](PROCEDURAL_PREFABS.md) for dimensions and usage. Included: panelka, brick residential block, Stalin-era residential block, historic perimeter block, government building, early-2000s office block, cinema, rail station, Orthodox church, shopfront, factory, garage row, metro entrance, kiosk, street lamp, bench, litter bin, fence, bus shelter and deciduous tree, plus Khrushchyovka, nine-storey panel, residential tower, monumental hotel, covered market hall, embassy block, courtyard gate and security checkpoint, plus telephone booth and market stall props. The expanded Moscow batch adds Yaroslavsky-style and Leningradsky-style station buildings, GUM-style department-store frontage, a Bolshoi-style theatre, a stepped Stalinist skyscraper, a detailed market-square stall and reusable timber market crates. They are reusable across both parts where appropriate.

## Part 1 — Zavodogorsk additions

| Priority | Asset family | Required variants | Notes |
|---|---|---|---|
| P1 | Soviet/post-Soviet residential blocks | Khrushchyovka, panelka, brick five-storey, late Soviet 9-storey, stairwell entrances | Reuse existing procedural facade system where possible; imported hero assets only where they add visible value |
| P1 | Industrial complex | Factory halls, workshops, boiler house, chimneys, loading bays, pipe racks, substations | Essential to reinforce the Works district |
| P1 | Courtyards and garages | Metal garage rows, sheds, bins, washing lines, playgrounds, garages with varied doors | Modular pieces, repeated efficiently |
| P1 | Retail and street props | Kiosks, market stalls, bus shelters, payphones, benches, bins, signs, vending machines | Period-correct Cyrillic signage and wear |
| P2 | Road infrastructure | Poles, overhead wires, drains, manholes, barriers, traffic signs, bus stops | Shared across both parts where appropriate |
| P2 | Vegetation | Birch, spruce, poplar, shrubs, planters and seasonal variants | LOD and instancing required |

## Part 2 — Moscow architecture and urban assets

The Part 2 map already represents central Moscow at a compressed scale. The library should add architectural variety around the existing map and landmarks, not replace the street plan or hand-built landmark geometry indiscriminately.

| Priority | Asset family | Where it fits | Required modelling approach |
|---|---|---|---|
| P1 | Historic Moscow perimeter blocks | Arbat, Old Centre, lanes and boulevards | Modular facade bays, cornices, pilasters, shopfronts, rooflines and courtyards |
| P1 | Stalin-era monumental buildings | Business/government skyline and major avenues | Distinct silhouettes, setbacks, towers, spires and detailed hero assets |
| P1 | Soviet residential typologies | Outer residential streets | Panel, brick and prefabricated blocks; varied entrances, balconies and roof equipment |
| P1 | Government and institutional buildings | Government Quarter | Security perimeter, formal entrances, stone facades, gates and courtyards |
| P1 | Metro entrances and street furniture | Metro nodes and major streets | 2000-era signage, kiosks, railings, lamp standards and benches |
| P2 | Rail stations and transport | Existing station districts | Station facades, platforms, canopies, signs and period vehicles |
| P2 | Commercial buildings | Tverskaya, New Arbat and business areas | 1990s/2000s shopfronts, banks, offices, hotels and advertising |
| P2 | Churches and historic landmarks | Existing landmark locations | High-quality hero assets only where procedural landmark geometry is insufficient |

### External candidates identified

These are leads, not approved imports. Check the original download, exact licence text, redistribution rights, file format, scale, texture rights and polygon count before inclusion.

| Candidate | Potential use | Licence / risk | Source |
|---|---|---|---|
| School from Moscow (Dorogobuzhskaya St.) by Mixazzz | Period-specific Moscow school | CC0 stated by creator; strongest initial candidate. Download and inspect package before use | [OpenGameArt listing](https://opengameart.org/content/school-from-moscow-lowpoly-building) |
| Full Modular Soviet Khrushchyovka (PSX) | Residential block / modular reference | CC0 stated on listing; PSX aesthetic may not match the existing game without material and geometry adaptation | [Sketchfab listing](https://sketchfab.com/3d-models/full-modular-soviet-khrushchyovka-psx-700c14b9fe7f4f689cb2127d317572d8) |
| Soviet Residential Building by Ivan-Kanaev | Low-poly Moscow brick residential block | CC BY; retain creator attribution and verify downloadable format | [Sketchfab listing](https://sketchfab.com/3d-models/soviet-residential-building-0b5896a218e64b27b9808faa91f91627) |
| Soviet Residential Building (background) by Ivan-Kanaev | Distant residential skyline | CC BY; background-only description; retain attribution | [Sketchfab listing](https://sketchfab.com/3d-models/soviet-residential-building-476d3e0ab446459992e876ed66cd535f) |
| Post Soviet lowpoly buildings by Mince | Background building cluster | CC BY; attribution required; low-poly background assets | [Sketchfab listing](https://sketchfab.com/3d-models/post-soviet-lowpoly-buildings-130d02982dd84cf99b938f5a668402d0) |
| Moscow Buildings Set 01 | Facade/building variety | CC BY; inspect contents and provenance before use | [Sketchfab listing](https://sketchfab.com/3d-models/moscow-buildings-set-01-7860b65374d84cc2beed706a999cf0d6) |
| House of Government of the Russian Federation | Government district hero asset | Licence not established from the search result; blocked until confirmed | [Sketchfab listing](https://sketchfab.com/3d-models/house-of-the-government-of-the-russian-federation-2d7a1cd403184be9985092fef67b81a4) |
| Ostankino Tower | Distant skyline landmark | CC BY stated; check scale and geometry optimisation | [Sketchfab listing](https://sketchfab.com/3d-models/ostankino-tower-80ba20d862e24d849eabded16ef2443c) |
| Spasskaya Tower | Kremlin hero landmark | CC BY-NC-SA; **do not use in the game library** unless the project has compatible non-commercial/share-alike terms | [Sketchfab listing](https://sketchfab.com/3d-models/spasskaya-tower-8fcd3fec98964693b1dec0681ba60742) |

## Import acceptance checklist

- [ ] Download the original source and preserve its original filename.
- [ ] Confirm the exact licence on the creator's original page, not an aggregator alone.
- [ ] Confirm the licence permits commercial game use, modification and redistribution of the model files.
- [ ] Record creator, source URL, licence URL, attribution text and date checked.
- [ ] Inspect mesh, UVs, normals, texture maps, scale, pivot and orientation.
- [ ] Remove hidden geometry; create collision proxy and LODs.
- [ ] Convert to the game's packed runtime format or add a documented loader only if conversion is unsuitable.
- [ ] Test in the actual game renderer at target camera distances and on mobile quality settings.
- [ ] Add preview image and a short integration note.
- [ ] Keep source asset, processed asset and licence record together.

## Important implementation note

The existing game does not currently load arbitrary downloaded GLB/FBX/OBJ assets from a general asset directory. Its runtime loader in `src/assets.js` expects the project's custom packed `.bin` geometry and `.webp` textures. The `tools/models/` and `tools/street/` pipelines are the starting point for understanding conversion. Do not add raw external models to the live asset folders until they have been converted and tested.

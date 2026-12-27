# Shared procedural asset batch

Branch: `feature/model-library-moscow-metro`

## Included

`src/lib-metro.js` exports three independent Route A assets in the format specified by `docs/models/README.md`:

| Export | Asset id | Intended period/style | Footprint |
|---|---|---|---:|
| `metroRound` | `metro-round-prewar` | Pre-war / early Soviet stone rotunda | 4.6 × 4.5 × 4.6 m |
| `metroStalin` | `metro-stalin-portico` | 1950s formal stone portico | 5.4 × 4.4 × 3.8 m |
| `metroGlass` | `metro-glass-1970s` | 1970s steel-and-glass pavilion | 4.8 × 3.25 × 3.8 m |

All three are Moscow-only (`towns: [2]`). Each has an always-drawn silhouette, close-up detail and separate collision calls. The front entrance is kept open. Roof undersides are included. No external textures, model downloads, manufacturer badges or extra dependencies are used.

## Street furniture included

`src/lib-street.js` adds eight reusable assets. Existing native lamps, benches, bins and fences are intentionally not recreated.

| Export | Asset id | Intended use | Footprint |
|---|---|---|---:|
| `streetBusShelter` | `street-bus-shelter-2000s` | Bus or trolleybus shelter | 4.5 × 2.85 × 1.9 m |
| `streetPhoneBox` | `street-phone-box` | Public telephone booth | 1.35 × 2.55 × 1.25 m |
| `streetTrafficLight` | `street-traffic-light` | Vehicle and pedestrian signal | 1.8 × 3.65 × 0.9 m |
| `streetUnderpass` | `street-underpass-entrance` | Raised underpass portal | 4.8 × 2.65 × 4.4 m |
| `streetAdBoard` | `street-advertising-board` | Roadside advertising panel | 3.4 × 3.15 × 0.65 m |
| `streetFlowerStall` | `street-flower-stall` | Pavement flower stall | 3.1 × 2.55 × 2.25 m |
| `streetModernKiosk` | `street-kiosk-2000s` | Post-2000 street kiosk | 3.5 × 3.25 × 2.9 m |
| `streetRoadSign` | `street-road-sign` | Generic road sign panel | 1.15 × 2.7 × 0.55 m |

The bus shelter, phone box, traffic light, advertising board, flower stall and road sign support both towns. The underpass and 2000s kiosk are Moscow-only. The sign and advertising faces are deliberately blank: lettering/artwork needs an approved shared-sheet UV slot. The underpass is a raised portal with visible shallow steps because the terrain cannot be cut below ground level.

## Zavodogorsk courtyard and utility assets

`src/lib-zavodogorsk.js` adds six missing assets for the first town:

| Export | Asset id | Intended use | Footprint |
|---|---|---|---:|
| `yardWaterPump` | `yard-water-pump` | Hand-operated yard pump | 1.35 × 1.65 × 1.35 m |
| `yardDovecote` | `yard-dovecote` | Raised courtyard dovecote | 1.45 × 3.2 × 1.45 m |
| `yardTransformerHut` | `yard-transformer-hut` | Brick electrical hut | 3.2 × 2.9 × 3.0 m |
| `yardBoilerHouse` | `yard-boiler-house` | Boiler house and chimney | 4.6 × 8.8 × 4.2 m |
| `yardCourtyardTable` | `yard-courtyard-table` | Shared table and benches | 2.8 × 1.05 × 2.1 m |
| `yardWashingLine` | `yard-washing-line` | Domestic washing lines | 5.4 × 2.75 × 1.1 m |

All six are Zavodogorsk-only (`towns: [1]`). They fill gaps called out in the developer guide and avoid recreating existing garages, fences, lamps, benches and market stalls.

## Moscow commercial and civic buildings

`src/lib-moscow-buildings.js` adds seven reusable Moscow-only building/structure prefabs. They are intentionally separate from existing native house families and existing named landmarks.

| Export | Asset id | Intended use | Footprint |
|---|---|---|---:|
| `moscowOfficeBlock` | `moscow-office-block-2000s` | Glazed office block | 26 × 30 × 24 m |
| `moscowShoppingCentre` | `moscow-shopping-centre-2000s` | Retail centre | 38 × 17 × 29 m |
| `moscowCinema` | `moscow-cinema-2000s` | Neighbourhood cinema | 24 × 13 × 21 m |
| `moscowHotel` | `moscow-hotel-2000s` | Mid-rise hotel | 23 × 24 × 21.6 m |
| `moscowEmbassy` | `moscow-embassy-compound` | Gated diplomatic compound and guard booth | 27 × 13 × 25 m |
| `moscowSmallChurch` | `moscow-small-church` | Small parish church | 15 × 17 × 15 m |
| `moscowConstructionCrane` | `moscow-construction-crane` | Tower crane | 28 × 25 × 5.5 m |

These are generic, unbranded architectural assets. The cinema marquee, embassy frontage and retail signage are blank until shared-sheet lettering/artwork slots are approved. Final placement must be checked against the actual Moscow map plots.

## Moscow riverfront and station-side props

`src/lib-infrastructure.js` adds four assets:

| Export | Asset id | Intended use | Footprint |
|---|---|---|---:|
| `moscowRiverEmbankment` | `moscow-river-embankment-segment` | Granite retaining-wall segment | 16.5 × 3.2 × 2.4 m |
| `moscowBridgeParapet` | `moscow-bridge-parapet-segment` | Bridge-edge parapet | 8.4 × 1.55 × 0.55 m |
| `moscowMooredBoat` | `moscow-moored-river-boat` | Small wooden moored launch | 2.2 × 1.7 × 5.8 m |
| `moscowDepartureBoard` | `moscow-departure-board` | Freestanding blank timetable board | 3.4 × 2.8 × 0.7 m |

The embankment's origin must be placed at the measured river-bank elevation (the guide records the river at -2.5 m). The departure board is blank pending an approved shared-sheet lettering slot. Platforms and trains are not included: standable platform geometry needs coordinated `decks` registration, and train assets belong in the packed-model pipeline.

## Integration required

These files deliberately do not change `src/moscow.js`, `src/landmarks.js`, the map data, or any existing branch. The current game does not auto-discover assets from `src/lib-*.js`.

The complete registry is `src/lib-index.js`:
- Import `MODEL_LIBRARY` for all 28 prefabs.
- Use `MODEL_LIBRARY_BY_TOWN[1]` for Zavodogorsk and `MODEL_LIBRARY_BY_TOWN[2]` for Moscow.
- Each asset exposes `id`, `towns`, `size` and `build(m, fine, solid, options)`.

The game-side integration should:
1. Import the registry in a separate test-only integration change.
2. Add a `?prefabtest` yard or equivalent preview placements, grouped by town and asset family.
3. Place each asset through the documented `C.m.frame(x, z, turn, () => asset.build(C.m, C.fine, C.solid.bind(C), options), y)` path. Use the normal pavement height for street props; the river embankment requires placement at the measured river-bank elevation.
4. Use the actual map coordinates and plot dimensions before placing Moscow buildings or landmarks. Do not scatter generic buildings over existing named landmarks.
5. Check day, night and snow at 2 m, 30 m and 100 m; confirm the always-on silhouette, collision, triangle count, door clearance and declared footprint in the running game.
6. Capture an in-game screenshot for each asset family and attach the results to the PR.

Suggested first preview: rotate the three metro pavilion styles across the ten existing metro locations, then test the other assets individually in the prefab yard. Do not deploy the full set across the live maps until the developer review is complete.

## Review status

This is a first source-code asset batch, not a claim of in-game visual sign-off. The code follows the measured model conventions and intended budgets in `docs/models/README.md`, but it still needs to be loaded in the actual game and checked at all required distances and weather conditions. Any changes to the existing metro map placements should be made by the game developers as a separate integration commit.

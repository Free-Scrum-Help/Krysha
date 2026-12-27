# Krysha native architecture prefabs

This folder contains **37 actual reusable game geometry prefabs**, not a mood-board or an external asset shortlist.

## Visual inspection

A browser gallery is included at `tools/models/architecture-preview.html`. From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/tools/models/architecture-preview.html`. It loads all prefabs through the actual game `Mesher` and lets developers orbit and inspect them before placement.

## Runtime integration

The prefabs are built with the same `Mesher` used by the game. They return normal game `Mesher` instances, so they can be passed through the existing material/build pipeline without a GLB loader or a new runtime dependency.

```js
import { createArchitectureAsset } from './architecture.js';

const prefab = createArchitectureAsset('moscow-panelka', {
  width: 32,
  floors: 5
});
const object = prefab.build(materials);
scene.add(object);
```

The front of each prefab faces +Z. Coordinates and dimensions are metres; the base is y=0. Each factory call creates fresh geometry. The returned object is a `Mesher`, so callers can inspect `parts`, combine it with other geometry, or call the existing `build(materials)` method.

## Included prefabs

| ID | Use | Default envelope |
|---|---|---:|
| `moscow-panelka` | 5-storey Soviet panel apartment block, balconies and roof plant | 32 × 15 × 1.1 m |
| `moscow-brick-block` | 4-storey brick residential block | 25 × 12 × 0.9 m |
| `moscow-stalin-block` | 7-storey monumental residential block with central crown | 28 × 35 × 1.5 m |
| `moscow-shopfront` | Ground-floor retail frontage with display glazing and sign fascia | 13 × 4.8 × 0.95 m |
| `moscow-factory` | Industrial workshop with multi-pane windows and twin stacks | 34 × 16 × 22 m |
| `moscow-garage-row` | Row of five metal garage units | 16.8 × 2.9 × 6.2 m |
| `moscow-metro-entrance` | Small Soviet-era metro pavilion and descending stairwell | 12 × 5.2 × 6 m |
| `soviet-kiosk` | Street kiosk / newsstand / convenience kiosk | 3.5 × 2.9 × 2.7 m |
| `street-lamp` | Single-arm street light | 1.5 × 5.5 × 0.55 m |
| `park-bench` | Timber slat bench with metal supports | 1.8 × 0.9 × 0.5 m |
| `litter-bin` | Public litter bin | 0.72 × 1 × 0.72 m |
| `metal-fence` | Modular metal railing section | 8 × 1.9 × 0.22 m |
| `bus-stop` | Period-style glass bus shelter | 5 × 2.9 × 1.6 m |
| `street-tree` | Low-poly deciduous tree | 4.8 × 7 × 4.8 m |

| `moscow-historic-block` | Historic Moscow perimeter block with mouldings and tall windows | 24 × 13 × 1.3 m |
| `moscow-government-building` | Formal civic/government building with colonnade and stepped crown | 36 × 20.5 × 15 m |
| `moscow-office-block` | Late-1990s/early-2000s glass-and-stone office block | 24 × 25 × 18 m |
| `moscow-cinema` | Soviet-era cinema with projecting entrance and marquee | 30 × 8 × 18 m |
| `moscow-rail-station` | Rail station with central tower and platform canopy | 42 × 18 × 24 m |
| `moscow-orthodox-church` | Orthodox church with central dome and four smaller cupolas | 17 × 20 × 22 m |

| `moscow-khrushchyovka` | Five-storey early mass-housing block with compact balconies | 20 × 13 × 1.5 m |
| `moscow-nine-storey-panel` | Nine-storey late Soviet panel apartment block | 34 × 25 × 1.5 m |
| `moscow-tower-block` | Tall Soviet residential tower with stacked balcony bays | 18 × 48 × 1.5 m |
| `moscow-hotel` | Monumental late-Soviet hotel with raised tower and spire | 42 × 55 × 18 m |
| `moscow-market-hall` | Covered market hall with glazed frontage and pitched roof | 28 × 9 × 18 m |

| `moscow-embassy-block` | Formal diplomatic building with symmetrical facade and columns | 30 × 20 × 16 m |
| `moscow-courtyard-gate` | Masonry courtyard gateway with iron double gates | 10 × 5 × 1.4 m |
| `moscow-security-checkpoint` | Guard booth and vehicle barrier | 8 × 3 × 4 m |
| `telephone-booth` | Period public telephone booth | 1.5 × 2.5 × 0.2 m |
| `market-stall` | Modular covered street market stall | 3.5 × 2.7 × 2.7 m |

| `moscow-yaroslavsky-station` | Yaroslavsky-style station with central tower and flanking turrets | 38 × 26 × 14 m |
| `moscow-leningradsky-station` | Yellow neoclassical rail-station frontage | 35 × 13 × 16 m |
| `moscow-gum` | Historic department-store frontage with repeated glazed bays | 47 × 16 × 19 m |
| `moscow-bolshoi-theatre` | Classical theatre with projecting columned portico | 39 × 14 × 30 m |
| `moscow-stalinist-skyscraper` | Stepped Stalinist high-rise with central crown and spire | 29 × 75 × 23 m |
| `moscow-market-square-stall` | Open-air stall with coloured canopy, hanging cloth, produce and crates | 4 × 2.7 × 3.2 m |
| `market-crate` | Reusable timber produce/storage crate | 0.8 × 0.5 × 0.55 m |

## Material slots

The geometry uses the existing surface keys `plaster`, `glass`, `concrete`, `paint`, `brick`, `steel`, `wood`, `dry`, and `gold`. The game's `NAMES` mapping groups the ordinary surfaces under the existing `solid` renderer material; `glass` and `gold` retain their own material groups. No new shader or runtime material type is introduced.

## Part 1 reuse

The residential, kiosk, street furniture, fence, tree and bus-stop prefabs are suitable for Zavodogorsk as well as Moscow. The more monumental and metro-specific prefabs are intended for Part 2.

## Scope and limitations

These are modular base prefabs, not final placed map instances. They are intentionally stylised and low-poly to match the existing Mesher-based world. They do not replace the hand-built named landmarks in `src/landmarks.js`, nor do they change the procedural city/map generation. Exact collision meshes, interior walkability, LOD switching, and final placement remain map/integration tasks. External third-party model licences are not inherited by these original procedural meshes.

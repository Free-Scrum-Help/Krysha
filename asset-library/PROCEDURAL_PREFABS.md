# Krysha native architecture prefabs

This folder contains **actual reusable game geometry source**, not a mood-board or an external asset shortlist.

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

## Material slots

The factories use named parts rather than hard-coded Three.js materials: `wall`, `glass`, `trim`, `plaster`, `brick`, `concrete`, `roof`, `steel`, `wood`, `paint`, `leaves`, and `dark`. Map these to the same material objects used by the existing city renderer. Unknown or unused material slots are not created.

## Part 1 reuse

The residential, kiosk, street furniture, fence, tree and bus-stop prefabs are suitable for Zavodogorsk as well as Moscow. The more monumental and metro-specific prefabs are intended for Part 2.

## Scope and limitations

These are modular base prefabs, not final placed map instances. They are intentionally stylised and low-poly to match the existing Mesher-based world. They do not replace the hand-built named landmarks in `src/landmarks.js`, nor do they change the procedural city/map generation. Exact collision meshes, interior walkability, LOD switching, and final placement remain map/integration tasks. External third-party model licences are not inherited by these original procedural meshes.

# Moscow metro pavilion asset batch

Branch: `feature/model-library-moscow-metro`

## Included

`src/lib-metro.js` exports three independent Route A assets in the format specified by `docs/models/README.md`:

| Export | Asset id | Intended period/style | Footprint |
|---|---|---|---:|
| `metroRound` | `metro-round-prewar` | Pre-war / early Soviet stone rotunda | 4.6 × 4.5 × 4.6 m |
| `metroStalin` | `metro-stalin-portico` | 1950s formal stone portico | 5.4 × 4.4 × 3.8 m |
| `metroGlass` | `metro-glass-1970s` | 1970s steel-and-glass pavilion | 4.8 × 3.25 × 3.8 m |

All three are Moscow-only (`towns: [2]`). Each has an always-drawn silhouette, close-up detail and separate collision calls. The front entrance is kept open. Roof undersides are included. No external textures, model downloads, manufacturer badges or extra dependencies are used.

## Integration required

These files deliberately do not change `src/moscow.js`, `src/landmarks.js`, the map data, or any existing branch. The current game does not auto-discover assets from `src/lib-*.js`.

The game-side integration should:
1. Import `metroPavilions` from `./lib-metro.js`.
2. Select suitable positions from the ten existing metro locations in the Moscow map data.
3. Place each asset through the documented `C.m.frame(x, z, turn, () => asset.build(C.m, C.fine, C.solid.bind(C), options), 0.14)` path.
4. Add a `?prefabtest` yard or equivalent preview placement before deploying across all ten locations.
5. Check day, night and snow at 2 m, 30 m and 100 m; confirm the always-on silhouette, collision, triangle count and door clearance in the running game.

Suggested distribution: rotate the three styles across the ten locations rather than repeating one model at every station. Confirm each actual plot's footprint and angle against `moscow/map.json` before placement.

## Review status

This is a first source-code asset batch, not a claim of in-game visual sign-off. The code follows the measured model conventions and intended budgets in `docs/models/README.md`, but it still needs to be loaded in the actual game and checked at all required distances and weather conditions. Any changes to the existing metro map placements should be made by the game developers as a separate integration commit.

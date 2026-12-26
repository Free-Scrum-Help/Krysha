# Part 1 visual upgrade — developer handoff

**Repository:** `Free-Scrum-Help/Krysha`  
**Baseline:** `dev`  
**Working branch:** `feature/part1-visual-upgrade`  
**Status:** visual implementation brief; no runtime code has been changed in this handoff.

## 1. Objective

Improve the visual fidelity and consistency of the existing Part 1 game without changing its established art direction.

This is **not** a proposal to turn Krysha into a glossy, cinematic GTA-style city. The target remains the fictional factory town of Zavodogorsk in the early post-Soviet period: practical, worn, modest, slightly bleak, lived-in and recognisably Russian. The town should feel observed rather than stylised.

The visual upgrade should make existing streets, buildings, vehicles, people and environmental details read more convincingly at normal gameplay distance. It must retain the current game’s composition, colour language, scale, period setting, gameplay readability and performance profile.

## 2. Source-of-truth art direction

Use the actual game and its existing assets as the reference. In particular:

- The README describes a made-up Russian factory town after the Soviet Union ended, with the protagonist returning from the army. Its world is built around the factory, estate, market, station, old town, shops and everyday businesses.
- The main renderer already supports dynamic sky and weather, seasons, haze, street lighting, wet surfaces and puddle reflections, ambient occlusion, bloom and a final film/look pass.
- Buildings are procedurally assembled with real openings, windows, balconies, doors, drains and roofs. Their styles include panel blocks, brick buildings, Stalin-era buildings, works buildings and civic/store buildings.
- Surface materials already include scanned concrete, plaster, metal, wood, asphalt, earth, grass, gravel, cobble, leaves and brick, with weather/wear response.
- Shop signs and graffiti are painted in code, with Cyrillic lettering and weathering.
- The separate `street/` prototype is explicitly described in the README as a trial of how real the game could look. It is a reference implementation, not the main game’s current renderer.

**Do not use the previously generated comparison image as a production specification.** It introduced a different, more cinematic street, wet-road presentation and visual language. Those are not requirements and should not be copied wholesale.

## 3. Relevant implementation areas

| Area | Existing responsibility | Upgrade focus |
|---|---|---|
| `src/look.js` | Main Three.js renderer, sky, weather, seasons, reflections and post-processing | Tune existing systems; avoid stacking extra effects on top |
| `src/city.js` | 6×6 town layout, blocks, roads, detail visibility and town assembly | Improve local detail density and placement without changing block layout |
| `src/house.js` | Procedural building geometry, windows, balconies, doors and roofs | Improve facade variation, material transitions and close-range details |
| `src/surface.js` | Shared scanned surface textures and shader response | Improve material scale/roughness/normal response and texture transitions |
| `src/ground.js` | Roads, pavements, yards, snow, slush, mud, grass and puddles | Preserve seasonal ground logic; improve local surface definition |
| `src/street.js` | Lamps, wires, benches, fences, kiosks, stalls, garages and street objects | Add purposeful, period-correct street dressing where it supports the setting |
| `src/paint.js` | Shop signs, graffiti and painted boards | Preserve existing Cyrillic sign system and its worn, handmade character |
| `src/pace.js` | Adaptive rendering resolution/quality response | Keep adaptive performance behaviour intact |
| `street/src/look.js`, `street/src/world.js` | Separate realistic-street prototype | Borrow techniques selectively after checking compatibility |

## 4. What to improve

### A. Buildings and facades

- Keep the existing building types, proportions and town layout.
- Improve the sense of age through restrained variation: faded paint, patch repairs, damp staining, soot near vents, rust around metalwork, uneven concrete tone and subtle differences between neighbouring panels.
- Make balconies, railings, window frames, drainpipes, entrances and ground-floor shopfronts more convincing at close range.
- Avoid adding random damage everywhere. Wear should follow plausible causes and building use.
- Preserve the modest scale and practical construction of the town. No oversized glass storefronts, luxury finishes or contemporary high-rise redesign.

### B. Roads, pavements and yards

- Preserve the current weather and seasonal system, including dry, wet, muddy, snowy and slushy conditions.
- Improve the definition of kerbs, patched asphalt, paving joints, worn pedestrian routes, yard surfaces and transitions between materials.
- Keep reflections dependent on the weather and surface state. Do not make every road permanently glossy or wet.
- Add litter, leaves, tyre marks and puddles sparingly and in context.

### C. Street furniture and signage

- Build on the existing lamps, overhead wires, fences, benches, kiosks, stalls, garages and signs.
- Keep Cyrillic text, invented local businesses and period-appropriate visual language.
- Add variation through believable placement and condition rather than clutter.
- Check every new sign for legibility at gameplay distance and avoid modern branding or visual references that break the setting.

### D. People and vehicles

- Preserve the existing character silhouettes, clothing language, vehicle roster and period.
- Improve material definition, proportions, surface response and close-range detail only where the current assets visibly need it.
- Avoid contemporary fashion, modern vehicle design cues, exaggerated body proportions or showroom-clean finishes.
- Check that upgraded assets still animate, collide and behave correctly in the existing gameplay systems.

### E. Lighting and post-processing

- First tune the current lighting, haze, exposure, shadows and post-processing as a coherent system.
- The main renderer already contains substantial visual effects. Do not add duplicate bloom, ambient occlusion, reflections or fog without demonstrating a measurable improvement.
- Keep the image grounded and legible. Avoid excessive orange/teal grading, heavy bloom, crushed shadows, oversaturated foliage or permanently dramatic sunset lighting.
- Preserve the day/night, weather and seasonal range. A visual improvement must work in more than one showcase condition.

## 5. How to use the realistic-street prototype

The prototype contains a separate rendering approach, including baked lighting/light maps, a different material-lighting path, haze and wet-ground reflection work. It is useful as a technical reference, but it is not a drop-in replacement for the main game.

Before porting anything:

1. Identify the exact technique or asset that improves a visible weakness in the main game.
2. Check its dependencies, shader assumptions, geometry attributes, texture formats and Three.js version compatibility.
3. Confirm how it interacts with the main game's dynamic time, weather, seasons, shadows, reflections and adaptive quality.
4. Measure draw calls, GPU time, memory use and load time before and after.
5. Keep a fallback path for devices that cannot support the more expensive technique.

Do not merge the prototype renderer wholesale into `src/look.js`. Prefer small, isolated changes with clear before/after evidence.

## 6. Recommended delivery sequence

### Phase 1 — establish a reproducible baseline

- Run the current `dev` branch and record a short set of reference screenshots from the actual game.
- Use the same location, camera position, time of day, month/season, weather and quality setting for all comparisons.
- Capture at least one ordinary estate street, one shopfront/ground-floor facade and one wider street view.
- Record frame rate and any visible loading or shader issues on a representative desktop and mobile device.

### Phase 2 — one representative street

Upgrade only one representative street/block first. Prioritise:
1. building facade and entrance readability;
2. pavement/road material transitions;
3. shopfront, signs and street furniture;
4. nearby people and vehicles;
5. lighting/material tuning.

Do not roll changes across all 36 blocks until this slice is approved and performance is measured.

### Phase 3 — verify across conditions

Repeat the baseline captures under:
- daylight and dusk/night;
- dry and wet conditions;
- at least one cold-weather/seasonal condition;
- high and reduced graphics quality.

Check both close-up detail and normal third-person gameplay distance. A detail that only looks good in a close-up render but disappears or shimmers during play is not a successful upgrade.

### Phase 4 — controlled rollout

Once the representative street passes review, extract reusable materials/assets/procedural rules and apply them to other areas in small groups. Avoid a global restyle that makes every district look identical.

## 7. Acceptance criteria

A change is ready to merge only when all applicable points pass:

- [ ] It looks like the existing Zavodogorsk, not a different game or a different city.
- [ ] Architecture, street layout, signs, clothing and vehicles remain consistent with the early post-Soviet setting.
- [ ] The improvement is visible in actual gameplay screenshots at the same camera and conditions as the baseline.
- [ ] Dry surfaces still look dry; wet reflections appear only when the weather/material state calls for them.
- [ ] Day/night, weather and seasonal transitions still work.
- [ ] No obvious texture tiling, z-fighting, shadow acne, shader errors, flicker or asset popping is introduced.
- [ ] Character movement, vehicle handling, collisions, interaction points and mission readability are unchanged.
- [ ] Adaptive quality still works and lower-end devices retain a usable frame rate.
- [ ] The change does not materially increase loading time, memory use or GPU cost without an agreed reason.
- [ ] Any third-party asset has a checked licence and is added to the appropriate credits file.

## 8. Existing test commands

The README documents these project checks:

```sh
node tools/test-rules.mjs
python tools/test-game.py 0
python tools/test-game.py sides 0
python tools/test-steal.py
python tools/test-shops.py
python tools/test-inside.py
python tools/test-lads.py
```

The browser/game tests require Playwright and Chrome as noted in the README. Run the relevant checks after changes; record any tests that could not be run and why.

## 9. Handover expectation

For each proposed visual change, provide:

- the gameplay screenshot before and after, captured under identical conditions;
- files/assets changed and the reason for each;
- any asset source and licence/credit update;
- desktop and mobile performance observations;
- tests run and known limitations.

**First milestone:** one real, playable street in Part 1 that is recognisably the same Krysha, but visibly more convincing in its building materials, ground surfaces and environmental detail. No broad visual redesign until that milestone is reviewed.

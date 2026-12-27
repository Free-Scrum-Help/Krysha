# Moscow prefab integration experiment

This branch is an isolated visual experiment. It is based on `feature/shared-model-library`; it does not modify `dev`, the shared-library branch, or PR #2.

## Enable the test

1. Run this branch from the repository root with `python3 -m http.server 8000`.
2. Open `http://localhost:8000/?prefabtest=1`.
3. Load a save whose town is Moscow (Part 2). The query flag is read when the Moscow scene is constructed.
4. The test yard is placed near the Kotelnicheskaya Embankment area at approximately world coordinates x=365–401, z=285–320.

If the current save is still in Zavodogorsk, enter Part 2 normally first, then reload with the query parameter.

## What is shown

Four building types are placed together: historic residential block, early-2000s office block, factory and metro entrance. Street dressing includes a kiosk, bus shelter, telephone booth, lamp, bench, litter bin, fence and tree.

The test uses `createArchitectureAsset(...).build(this.look.mats)`, so the prefabs use the actual game material set and renderer. It does not create collision bodies, change map JSON, alter story state, or replace existing buildings. The test yard is only enabled when `?prefabtest` is present.

## What to assess

- Whether facade language, proportions, colours and detail density match the existing Moscow buildings.
- Whether the prefabs sit at the correct scale beside the game's existing buildings and street furniture.
- Whether the group feels like a plausible Moscow street/courtyard rather than a disconnected asset showroom.
- Whether frame rate or draw-call cost changes noticeably.
- Any overlaps with roads, existing buildings, landmarks or player routes.

## Current limitation

This environment can edit and inspect repository source but cannot launch the browser game or capture a runtime screenshot. The integration is source-reviewed, not visually signed off. Do not merge this experiment until it has been run in a browser and reviewed in-game.

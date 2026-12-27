# Building models for Krysha

For whoever is making the shared model library. Every number here was measured in the running game on 27 December 2026 (commit `440c686`), not estimated. The **budgets** are what new work should aim for.

**The short version**

- **Making a landmark? Read [`buildings.md`](buildings.md). Making a car? Read [`cars.md`](cars.md).** Both want a GLB, and we bring it in. The rest of this page is for street things and everything else.
- The game itself can't load GLB, FBX or OBJ. Street things are JavaScript that calls `Mesher`. Cars, people and trees are packed `.bin` files made with Python and Blender.
- One unit is one metre. Y is up. Build at the origin, facing +Z, standing on y = 0.
- In `m.box(key, x, y, z, w, h, d)`, **`y` is the bottom of the box**, and there's **no underside unless you pass `under: true`**.
- Every asset has two parts, one that's always drawn and one that's only drawn close by, and brings its own collision boxes.
- [`example-bus-stop.js`](example-bus-stop.js) follows every rule here and has been run in the game. Copy it.
- **`node tools/test-models.mjs src/lib-street.js` checks a file of models against this page in a few seconds.** It needs Node and nothing else: no browser, no install. Get it to “No problems” before opening a pull request.

![The example bus stop in the game](example-bus-stop.jpg)

## 1. Renderer and formats

| | |
| --- | --- |
| Engine | three.js r188, WebGL2, plain ES modules, no build step, served from GitHub Pages |
| Library file | `vendor/three.js` holds only the parts of three.js the game uses. Assets shouldn't import three.js at all, only `Mesher` and `hex` from `src/mesher.js` |
| Camera | 62° field of view, sees from 0.1 m to 1,100 m, with fog |
| Light | One sun with a shadow box 124 m across (4096 map on High, 1024 on Medium, none on Low), plus one shadow from the nearest lamp |
| Finish | The game does its own bloom, colour and film pass. Wet ground reflects on High, when the computer's keeping up |
| Weather | Snow, wet, dirt and wear are added by the materials. **Never model or paint snow, dirt or rust onto an asset** |

What it can load:

- **`Mesher` code**, for buildings, landmarks and street things.
- **`models/<name>.bin`**, for cars, people, moves, trees and the kiosk. It's a little-endian uint32 header length, a JSON header, then raw arrays. `header.arrays[name] = [type, byte offset, length, width]`. Positions are uint16 squeezed into each part's own box (`lo`, `size`), normals int8, colours uint8, UVs uint16. The writer is `tools/street/pack.py`, the reader is `src/assets.js`.
- **`.webp` pictures**, top row first (no vertical flip). Phones halve anything wider than 256.

## 2. How to make one and get it in

**Route A, code.** Use it for street furniture, market things, fences and signs. Landmarks go by [`buildings.md`](buildings.md).

1. Add it to a file in `src/` named `lib-<group>.js` (`lib-street.js`, `lib-metro.js`). Keep these flat in `src/`, because `tools/vendor.mjs` reads that folder and trips over subfolders.
2. Export an object like this:

   ```js
   { id: 'bus-stop', towns: [1, 2], size: [4.4, 2.64, 1.7], build(m, fine, solid, o) { … } }
   ```

   `size` is the real width, height and depth in metres, not a rounded-up one. `m` is always drawn, `fine` only from close by, `solid` registers collision. The game doesn't read `towns` or `size` yet, but the checker does, and whoever places the model will.
3. The game places it like this, so you never deal with world positions:

   ```js
   C.m.frame(x, z, turn, () => asset.build(C.m, C.fine, C.solid.bind(C), options), 0.14);
   ```

   The `0.14` lifts it onto the pavement, so **the model itself starts at y = 0**. Start it at 0.14 and it floats.

4. Run `node tools/test-models.mjs` on your file. `!` has to be fixed, `?` is worth a look.
5. Look at it in the game itself, by day, at night and in snow, from 2 m, 30 m and 100 m. A `?prefabtest` yard like the one on the experiment branch is a good way to do it. Run `python3 -m http.server` in the repo and open `localhost:8000`.
6. Open a pull request into `dev`, one group at a time, with a picture from the game for each asset.

**Making a car? Read [`cars.md`](cars.md) instead.** It has the sizes, the part names, an example to open and its own checker.

**Route B, packed.** Use it for people, trees and anything else curved or organic.

1. Model it in anything. GLB or glTF is the easiest to bring in. Blender runs from Python here (`bpy`); nobody needs the Blender window.
2. `node tools/models/open.mjs file.glb <folder>` unpacks it. `tools/models/found.py` turns, scales, sorts into parts, thins and packs it. See `tools/models/README.md`.
3. Add its line to `models/CREDITS.md` in the same pull request.

**Licences:** CC0, MIT or CC BY 4.0 only, with the author's name and link. Nothing marked non-commercial, no-derivatives, "editorial", or ripped from another game. No real makers' badges.

## 3. Scale, direction, pivot and materials

- **Scale:** metres, real size. A door is about 2.1 m, a flat's floor 2.8 m, a shop floor 4 to 4.5 m, a person 1.75 m. In Moscow the streets are squeezed to about a quarter of their real length but **buildings keep their real height**, so landmark footprints have to fit the plots in `moscow/map.json` (`marks`: name, x, z, width, depth, angle).
- **Direction:** the front faces +Z (south). `turn` is in radians, and positive turns the front towards +X (east). Vehicles also point along +Z.
- **Pivot:** the middle of the footprint, on the ground. Cars: the middle of the car, with the tyres touching y = 0.
- **Ground:** road is at 0, pavement at 0.14, the river at −2.5. The ground can't be cut, so stairs going down won't show.
- **Colour:** `hex('#BEB5A3')`, one per call or one per corner. Keep it muted, because the surface picture and the weather add contrast.

**Materials.** There are no per-asset materials. You name one of these, and everything with the same material in a block becomes one draw.

| Use for | Keys |
| --- | --- |
| Walls and stone | `plaster` `brick` `concrete` `granite` `marble` `slab` `cobble` `tilework` |
| Metal | `paint` (painted) `steel` (bare, worn) `plain` (clean) `gold` `rusty` |
| Wood and ground | `wood` `planks` `gravel` `earth` `roof` |
| Under cover, so no snow settles | `dry` `dryconc` `frame` |
| Glass | `window` for a dark pane that glows at night. You can't see through it. `clear` for glass you do see through. Use one or the other, never both in the same place, and don't put a solid wall in front of either |
| White light | `lamp` lights up at night, `bulb` is always on. **Both ignore the colour you give them** |
| Coloured light | `neon` `tube`. Traffic lights and signs need `neon`, with strong colours like `[0.9, 0.04, 0.02]`, because the glow washes pale ones out |
| Indoors only | `in` `inwood` `inbrick` `inconc` `inplank` `iniron` `inleather` `inlinen` `china` `silver` `tile` |

**These are all real, even though they're kept in two places.** Most are in the `NAMES` list in `src/surface.js`. `window` `clear` `lamp` `bulb` `neon` `tube` `gold` `rusty` `marble` are materials of their own, lower down in the same file as `M.window`, `M.clear` and so on, so a check against `NAMES` alone will wrongly say they're missing. Painting glass as `plain` instead means it never shines or lights up.

They place themselves by world position, so **they need no UVs**. The rest read a shared picture or extra data:

- `sign` `print` `goods` `board` `decal` need UVs into a shared sheet. New lettering gets drawn into the sheet, so ask for a slot.
- `glass` and `wall` need extra data for every corner (which room is behind it, how the plaster's laid). Don't use them directly. Call `C.house()`, `C.shop()` or `C.pane()`, which fill it in.

## 4. Budgets, textures and detail levels

Triangles:

| | What's there now | Budget for new work |
| --- | --- | --- |
| Ordinary house, always drawn | 1,200 to 12,600, average 2,900 | 4,000, or 9,000 for a tower block |
| Ordinary house, close by | 6,600 to 89,000, average 23,000 | 30,000 |
| Landmark, or a one-off building, always drawn | 130 to 17,900 | 15,000 |
| Landmark, close by | 0 to 5,800 | 10,000 |
| Lamp, bench, bin, sign, bollard (hundreds of them) | lamp 212, bench 100 | 250 in total |
| Bus stop, phone box, kiosk-sized things | none yet | 500 always, 2,500 close by |
| Metro pavilion | none yet | 1,500 always, 6,000 close by. Add `budget: [1500, 6000]` to the model so the checker knows |
| Kiosk, market stall | 11,600 and 7,500, close by only | 8,000 close by, plus **a 100-triangle block that's always drawn** |
| Car, near, with its wheels | 5,100 to 40,500 | 20,000 |
| Car, far, with its wheels | 2,000 to 8,000 | 2,500 |
| Car, shadow only | 420 to 3,340 | 1,000 |
| Tree, near | 3,800 to 13,400 | 8,000 |
| Person, body and head | 6,500 to 10,600 | 8,000 |

A whole frame at Medium, with shadows, came to 0.26 to 1.74 million triangles and 69 to 416 draws in Zavodogorsk, and 0.62 to 2.12 million and 94 to 252 draws in Moscow. Moscow is the heavier town. **Please don't push a street over 2 million.**

When things switch, for Low, Medium and High:

| | Low | Medium | High |
| --- | --- | --- | --- |
| Moscow houses, close detail | 44 m | 60 m | 95 m |
| Moscow blocks drawn at all | 300 m | 420 m | 800 m |
| Moscow street things (`fine`) | 95 m | 125 m | 160 m |
| Landmarks (`fine`) | 190 m, the Kremlin 260 m | the same | the same |
| Zavodogorsk (`fine`) | 78 m | 78 m | 84 to 122 m |
| Trees turn into flat pictures | 34 m | 34 m | 62 m |
| Cars go simple | about 40 m | the same | the same |

So there are two levels, not a chain of four. The `m` part has to look right alone at 100 m. **`fine` adds to `m` and never covers it.** A frame is four thin strips, not a plate laid over the picture, or the thing changes colour as you walk up.

Pictures, in pixels: surfaces 1024 × 1024, cars 1024 (three use 2048), bodies and heads 1024 for colour and bumps (a few are 2048), 512 for shine. The whole `models` folder is 49 MB, so a new asset shouldn't bring its own picture unless it can't do without one, and then 1024 at most.

## 5. Collision

It's separate from the model, and nothing is worked out from the mesh. **An asset with no `solid` calls can be walked and driven straight through.**

- `solid(x, z, w, d, h, tag)` is an upright box standing on the ground: middle, width, depth, height. Call it inside `build`, and it moves and turns with the asset.
- In Moscow boxes can sit at any angle. In Zavodogorsk they only line up with the grid, so turn things by quarter turns there.
- A box always starts at the ground, so **it can't float**. For an arch, a gate or a shelter, give each leg or wall its own box and leave the middle open.
- **A closed building is one box the size of the building.** If you can't go in, don't leave a gap at the door, or people walk through it and into the walls.
- Everything you can see between knee and shoulder needs a box behind it: columns, counters, benches, panels, glass. A doorway needs a clear 0.75 m, both in the boxes and in what you see.
- Use as few as you can: one for a house or a closed kiosk, one a side for a gate, none for anything under about 0.3 m.
- Tags: `tree` for a trunk, `step` for a platform edge that people walk onto but cars can't, `post` for a thin upright. Leave it off for everything else.
- Something you can stand on also has to go into `decks`. Say so in the pull request and we'll wire it.

## 6. What there is, and what's missing

**In the game now**

| Group | What | State |
| --- | --- | --- |
| Houses | `C.house(kind, x, z, w, d, floors, options)` builds `panel` `brick` `stalin` `store` `civic` `hall`; Moscow adds `panel2` `glass` `tower`. Rooms behind the windows, balconies, drains, entrances, roofs and shops, on all four sides | Good. **Don't remake these.** Moscow has 35 sizes over 1,213 houses |
| Moscow landmarks | The Kremlin, GUM, St Basil's, Historical Museum, Mausoleum, Bolshoi, Lubyanka, children's store, Christ the Saviour, six Stalin towers, White House, four stations, Peter, Gorky Park gate, New Arbat | In place and recognisable. See the table below |
| Zavodogorsk places | Works, market, station and platform, town hall square, department store, bank, hospital, militsiya, depot, garages, cemetery, cottage | Good |
| Street things | Lamp, bench, concrete fence, garages, bins, stall, kiosk, playground, wreck, heating pipe, poster pillar, statue, fountain | Good, and the same calls work in Moscow, but only lamps, trees and the station stalls have been put out there |
| Vehicles | Kopeyka, semyorka, devyatka, Volga, bumer, shestisoty, bobik, van, bus, lorry | Good for 1992 to 1998 |
| People | 28 bodies, 36 heads, 80 bones, 63 moves (Rocketbox skeleton) | Good for the 1990s |
| Trees | Three birches, one spruce | Fine, but only two kinds |

**Needs replacing or finishing**

| What | Why |
| --- | --- |
| Belorussky, Yaroslavsky and Kazansky stations | Only 530 to 1,018 triangles. Belorussky is a bare box from the side |
| Historical Museum | 1,448 triangles, flat walls, the towers are plain boxes |
| Bolshoi, Christ the Saviour | The shape's right, but there's no close-up detail at all |
| Gorky Park gate, Mausoleum | Very plain, and you walk right up to them |
| New Arbat "book" towers | 17,700 triangles each before any detail. Needs a lighter version |
| `van` | No far version and no shadow version, so it costs 30,700 at any distance |
| `truck`, `bus`, `bobik`, `volga`, `bumer` | 25,000 to 40,500 near, and the lorry's still 8,000 far. They want thinning |

**Missing, in the order we'd like them**

1. ~~Moscow metro pavilions~~ **Done** (`src/lib-metro.js`). `src/dress.js` puts them out: six of the ten stations have one, and the other four stay behind their shop fronts because there isn't room. What was asked for: Two or three kinds: a round pre-war one, a Stalin one with columns, a glass 1970s one. **They're buildings, not shelters: 10 to 20 m across and 6 to 10 m high**, with doors you can see. There's clear ground 20 m square or more near nine of the ten, and 10 m near Komsomolskaya.
2. **Moscow street furniture.** Shelters, phone boxes, kiosks, flower stalls, hoardings and traffic lights are done and out on the streets (`src/lib-street.js`). Still wanted: benches, bins, bollards, railings, lettered road signs. The full list was bus and trolleybus stops, phone boxes, benches, litter bins, bollards, railings, traffic lights, road signs, advertising hoardings, underpass entrances, flower stalls, 2000s kiosks.
3. **Vehicles for 2000 to 2012:** a foreign saloon, a black four-by-four, a hatchback, a Gazelle minibus, a trolleybus, a tram, a police car, an ambulance.
4. **Clothes for 2000 to 2012:** suits, down jackets, jeans, an office look, riot police, Moscow militsiya.
5. **Moscow buildings.** First versions are in `src/lib-moscow-buildings.js` and `src/lib-crane.js`, not placed yet, and still plain. The list was 2000s glass offices, a shopping centre, a cinema, a hotel, an embassy with its gate and guard hut, small churches, a construction site with a crane.
6. **Stations inside:** platforms, trains, departure boards.
7. **Embankment and bridges:** granite walls, lamps, moored boats, parapets.
8. **Zavodogorsk:** bus stop, phone box, water pump, dovecote, transformer hut, boiler house with a chimney, courtyard tables, washing lines.
9. **Plants:** lime, poplar, hedges, flower beds.

## 7. Maps and pictures

Coordinates on both maps are the game's own: x to the right, z down.

![Zavodogorsk map](map-zavodogorsk.jpg)
![Zavodogorsk, twelve areas](areas-zavodogorsk.jpg)
![Moscow map](map-moscow.jpg)
![Moscow, twelve areas](areas-moscow.jpg)

## 8. Source files

There are **no Blender, FBX or OBJ files in the repo**, and only a few GLBs: the [example car](example-car.glb), the [example building](example-building.glb), and what's come in under `tools/models/cars` and `tools/models/buildings`. `tools/models/unpack.mjs` turns any packed car back into a GLB. Everything is made by scripts from public downloads, so it can all be made again:

| What | Script | Starts from |
| --- | --- | --- |
| Bodies and heads | `tools/models/cast.py` | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), FBX, MIT. It has many more people than we use |
| Moves | `tools/models/moves.py` | Rocketbox, and Carnegie Mellon motion capture as BVH |
| Van | `tools/models/autos.py` | Nothing, it's modelled in the script |
| The other cars, bus, lorry | `tools/models/found.py` | GLB or glTF, CC BY 4.0. Links in `models/CREDITS.md` |
| Trees, kiosk, window rooms | `tools/street/tree.py`, `tools/town/kiosk.py`, `rooms.py`, `shops.py` | Nothing, they're modelled in Blender from Python |
| Surfaces | `tools/town/tex.py` | ambientCG, CC0 |
| Moscow's plan | `tools/moscow/build.py` | Street lines typed in by hand |

## 9. What went wrong in the first batch

We ran all 37 prefabs from `experiment/moscow-prefab-integration` in the game. They load without errors, and every material name is right. These are the things to fix, with the cause of each:

![The first batch, photographed in the game](first-batch.jpg)

| What you see | Why | Fix |
| --- | --- | --- |
| Roofs float over kiosks, stalls, the guard hut and the bus stop | Boxes have no underside by default, so you see straight through the overhang | `under: true` on anything overhanging |
| The tower on Yaroslavsky station hangs in the air | It starts at `h + 2.7`, as if `y` were the middle. The wall ends at `h` | `y` is the bottom, so start it at `h` |
| White lines float under every window, and a bar crosses the middle | `win()` treats `y` as the middle of the pane | Put the trims at `y - 0.1` and `y + h` |
| Kiosk, shop and guard hut windows look like rusty metal | The steel "frame" is a solid plate in front of the glass | Four thin bars, or leave it out |
| No rooms behind the panes | `glass` is missing its room data | `window` for far, `C.pane()` for near |
| Panel, brick, Stalin and historic blocks are thin slabs, and the phone box is a flat panel | Only the front was built. The walls are 0.65 m thick with nothing behind | Use `C.house()`, which does all four sides. Give the phone box a floor and three glass sides |
| The metro stairs can't be seen | They go below y = 0, and the ground isn't cut | A raised entrance, or a dark opening |
| You can walk through all of them | No `solid` calls | See part 5 |
| The hotel and the towers cost 8,000 to 8,800 at any distance | Everything's in one level | Windows and balconies go in `fine` |

**Worth carrying on with**, because the game hasn't got them: metro entrance, bus stop, phone box, litter bin, guard hut, courtyard gate, cinema, market hall, church, office block, government building, embassy, hotel, crate.

**Please drop**, because the game's own are more detailed: the panel, brick, Khrushchyovka, nine-storey, tower, Stalin and historic blocks, GUM, the Bolshoi, the skyscraper, kiosk, lamp, bench, fence, garages, stalls and tree. The shop front, factory and general station are covered by `C.shop()` and what's on the map already. Yaroslavsky and Leningradsky are better done as improvements to `src/landmarks.js`.

## Before you open a pull request

- [ ] `node tools/test-models.mjs` says “No problems”
- [ ] Stands on y = 0, faces +Z, right size next to a person
- [ ] Nothing floats, and overhangs have an underside
- [ ] Looks right from 100 m with `fine` switched off
- [ ] Inside the budget, both levels
- [ ] Collision matches what you see, and doorways are open
- [ ] Seen in the game by day, at night and in snow, with a picture
- [ ] Credits added, if any of it came from somebody else

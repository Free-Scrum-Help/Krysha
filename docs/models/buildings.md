# Buildings for Krysha: what we need, and how

This is for **landmarks**: the buildings everybody knows a city by. Ordinary houses, shops and flats already have rooms, balconies and entrances, so please leave those alone.

You make the shape. We put it in the game: walls, weather, night lights, the rooms behind the windows, floodlights and the map. So **send one GLB per building, and leave `src/` and `models/*.bin` alone.**

**The three things that matter most**

1. **Depth.** A real front steps in and out: windows set back into the wall, columns standing off it, cornices throwing shadows. That's what our landmarks are missing.
2. **Real height, real doors.** Our streets are squeezed, so a landmark has less room than in life. Fit it by leaving out repeated bays, never by shrinking it.
3. **Match [`example-building.glb`](example-building.glb).** It's three bays of a made-up station front, laid out exactly the way we want files back. Open it in Blender next to yours.

![The example, in the game](example-building.jpg)

`node tools/test-buildings.mjs belorussky.glb` checks your file in a second. It needs Node and nothing else. Send it when it says “No problems”. It can't judge likeness, so we look at that by eye.

## 1. Which buildings, in this order

This is how some of them look today:

![Belorussky, Kazansky, Red Square, the Bolshoi, Christ the Saviour, the Gorky Park gate](landmarks-now.jpg)

**Send Belorussky station first, by itself.** Once it's in the game and looks right, do the others the same way, one pull request each.

| File | Building | Room: across × front to back | What makes it itself |
| --- | --- | --- | --- |
| `belorussky.glb` | Belorussky station | 34 × 22 m | Two wings meeting at a wide angle round the square, a big entrance arch, turrets. Pale green and white |
| `kazansky.glb` | Kazansky station | 90 × 34 m | Red brick with white stone carving, the stepped tower at one end, the clock tower |
| `yaroslavsky.glb` | Yaroslavsky station | 50 × 34 m | The deep entrance porch under a steep, tall roof, two towers that don't match, bands of coloured tile |
| `history.glb` | Historical Museum | 28 × 30 m | Dark red brick, a pair of tall pointed towers with small ones round them, rows of little arches, silver roofs |
| `bolshoi.glb` | Bolshoi theatre | 24 × 36 m | Eight columns, the chariot over the porch, a second gable behind it |
| `christ.glb` | Christ the Saviour | 34 × 38 m | White stone, one great gold dome and four small ones, rounded gables, tall narrow windows |
| `gorky.glb` | Gorky Park gate | 40 × 16 m | A huge plain arch with columns either side. People walk through the middle |
| `tomb.glb` | Lenin's Mausoleum | 24 × 18 m | Stepped red and black polished stone, ЛЕНИН over the door |

The room was measured in the game: nothing else stands there. **Look up the real height** and say in the pull request where you found it. If the real building's wider than its room, keep the middle and the ends and take out bays in between. For Belorussky that means the whole entrance, and just the start of each wing.

## 2. How to build one

1. **Collect the references first:** a drawing of the front if there is one, and at least eight photos: straight on, both corners, the back, the roofline, a window, the door, a column or tower close up. We want it as it stood **between 2000 and 2012**.
2. **Get the outline right before anything else:** the roofline against the sky, and where the towers stand.
3. **Cut the openings out of the wall.** Windows set back 0.25 to 0.4 m, doors 0.5 m or more. Arches get at least 16 steps.
4. **Build up the front in layers:** wall, flat columns 0.15 to 0.3 m proud, window surrounds, sills, cornices that stick out 0.6 to 1 m at the top.
5. **Run mouldings along the edges** as a stepped profile, not one block.
6. **Finish the ground floor best.** People stand two metres from it: a stone base, steps, panelled doors with handles, wall lamps, drainpipes, railings.
7. **Lettering is raised shapes**, in the right Russian, not a picture.
8. **Do the sides too,** and the back if there's a street behind it. They can be plainer, but not bare.
9. **Statues and carving** can be simple. A good outline matters more than fingers.

## 3. How to hand it over

- **Format:** `.glb`, glTF 2.0, **no compression**, under 15 MB. **No picture textures:** the game puts real brick, plaster and stone on by itself.
- **Where:** `tools/models/buildings/<name>.glb`, one building per pull request, into `dev`.
- **Metres, Y up, front facing +Z, standing on 0,** middle of the plot at the origin. In Blender the front faces **−Y**, and you leave “+Y up” ticked. Apply the scale and any mirror modifiers.
- **Every surface faces outwards.** In Blender: Overlays, Face Orientation, and everything you can see should be blue.
- **Leave 1 cm** between two materials, or they flicker.

**Name every object after its material.** You can add to a name, like `plaster.cornice`:

| Name | Use it for |
| --- | --- |
| `plaster` `brick` `concrete` `granite` `marble` `slab` `tilework` | Walls and stone |
| `paint` `steel` `plain` `gold` `rusty` | Painted, bare, clean, gilded and rusty metal. Painted roofs are `paint` |
| `roof` `wood` `planks` | Felt roofs, plain wood, doors |
| `frame` `dry` `dryconc` | Window bars, and anything under cover where no snow settles |
| `glass` | Windows you'd see a room through. **One flat sheet for each window**, set back in its hole. We put the room behind it |
| `window` | Plain dark panes, for high up or far off |
| `lamp` | The glass of a lamp. It lights up at night |

**Colour** goes on the material, or on the corners. Pick the colour of the paint, a little muted, and leave out dirt, stains, snow and shadows.

**Two levels.** Start a name with `near.` if it only needs drawing within about 190 m: `near.plaster.dentils`, `near.frame.bars`. Everything else is always drawn.

| | Triangles |
| --- | --- |
| Always drawn: walls, holes, glass, columns, cornices, roofs, towers | 15,000 at most |
| `near.`: mouldings, bars, balusters, door panels, carving, lettering | 45,000 at most, 3,000 at least |

It has to look right from across the square without the `near.` parts, and nothing `near.` should cover something up.

**Boxes to bump into.** Add plain boxes named `solid.1`, `solid.2` and so on, standing on the ground. They can be turned, but not tilted. Nobody sees them. One for a closed building, one for each leg of a gate, none across an arch people walk through. Keep them flush with what you see.

**Licence:** your own work, or CC0, MIT or CC BY 4.0, with the author and link added to `models/CREDITS.md`. Models for sale, and pictures of them, are fine to look at but not to use. A free model that you clean up and sort into our materials is welcome.

**Put in the pull request:** what `test-buildings.mjs` printed; plain grey renders of the front, both corners, the back, the roofline and the door; the front laid over your drawing or photo; links to your references; the real height and where it's from.

## 4. What we'll look at

- Can you name it from the outline alone?
- From across the square, does it belong in the same city as the houses round it?
- At the door: edges, depth, handles, lamps.
- By day, at night with the floodlights on, and in snow.

## 5. How the checker sees today's

It counts how many metres of edge, where the wall steps in or out, there are to each square metre of the front.

| | Metres of edge |
| --- | --- |
| The example | 4.1 |
| Yaroslavsky today | 1.0 |
| Belorussky today | 0.8 |
| Kazansky today | 0.6 |
| Historical Museum today | 0.4 |
| **What we want** | **3 or more** |

`example-building.glb` was made for this project and is CC0. `tools/models/example-building.mjs` is what built it.

*For us:* `node tools/models/building.mjs tools/models/buildings/belorussky.glb models` packs one, and adding its name to `GIVEN` in `src/given.js` puts it in the city in place of the old one.

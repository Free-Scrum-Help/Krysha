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

**Red Square's done, apart from a second version of the statue. It has [its own page](red-square.md).** **Next are two stations: [a second version of Kazansky](#6-kazansky-and-yaroslavsky-the-second-version), then [Leningradsky](#7-leningradsky).** Then the rest of this list. One pull request each. Read [what Belorussky taught us](#5-what-belorussky-taught-us) first.

| File | Building | Room: across × front to back | What makes it itself |
| --- | --- | --- | --- |
| ~~`belorussky.glb`~~ done | Belorussky station | 34 × 22 m | Two wings meeting at a wide angle round the square, a big entrance arch, turrets. Pale green and white |
| `kazansky.glb` (second version) | Kazansky station | 90 × 34 m | Cream walls with white stone carving, a stepped red and white tower at one end, the clock turret |
| `leningradsky.glb` | Leningradsky station | 48 × 22 m | Two long, calm storeys with a clock tower in the middle. [Its own section](#7-leningradsky) |
| ~~`yaroslavsky.glb`~~ fine for now | Yaroslavsky station | 50 × 34 m | The deep entrance porch under a steep, tall roof, two towers that don't match, bands of coloured tile |
| `bolshoi.glb` | Bolshoi theatre | 24 × 36 m | Eight columns, the chariot over the porch, a second gable behind it |
| `christ.glb` | Christ the Saviour | 34 × 38 m | White stone, one great gold dome and four small ones, rounded gables, tall narrow windows |
| `gorky.glb` | Gorky Park gate | 40 × 16 m | A huge plain arch with columns either side. People walk through the middle |

The room was measured in the game: nothing else stands there. **Look up the real height** and say in the pull request where you found it. If the real building's wider than its room, keep the middle and the ends and take out bays in between. Belorussky keeps one whole entrance, and just the start of each wing.

## 2. How to build one

1. **Collect the references first:** a drawing of the front if there is one, and at least eight photos: straight on, both corners, the back, the roofline, a window, the door, a column or tower close up. We want it as it stood **between 2000 and 2012**.
2. **Get the outline right before anything else:** the roofline against the sky, and where the towers stand.
3. **Cut the openings out of the wall.** Windows set back 0.25 to 0.4 m, doors 0.5 m or more. Arches get at least 16 steps.
4. **Build up the front in layers:** wall, flat columns 0.15 to 0.3 m proud, window surrounds, sills, cornices that stick out 0.6 to 1 m at the top.
5. **Run mouldings along the edges** as a stepped profile, not one block.
6. **Finish the ground floor best.** People stand two metres from it: a stone base, steps, panelled doors with handles, wall lamps, drainpipes, railings.
7. **Lettering is raised shapes**, in the right Russian, not a picture. Make the main sign's strokes at least 12 cm thick and pale on dark, so you can read it across the square.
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
| `roof` `wood` `planks` | Felt roofs, smooth wood such as panelled doors, rough boards |
| `frame` `dry` `dryconc` | Window bars, and anything under cover where no snow settles |
| `glass` | Windows you'd see a room through. **One flat sheet for each window**, set back in its hole. We put the room behind it. Split anything wider than 3 m into sheets of 2 to 3 m, or one room gets stretched across the lot |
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

**Steps people can climb** get a box each, called `step.1`, `step.2` and so on, from the ground up to the top of that step.

**Licence:** your own work, or CC0, MIT or CC BY 4.0, with the author and link added to `models/CREDITS.md`. Models for sale, and pictures of them, are fine to look at but not to use. A free model that you clean up and sort into our materials is welcome.

**Put in the pull request:** what `test-buildings.mjs` printed; plain grey renders of the front, both corners, the back, the roofline and the door; the front laid over your drawing or photo; links to your references; the real height and where it's from.

## 4. What we'll look at

- Can you name it from the outline alone?
- From across the square, does it belong in the same city as the houses round it?
- At the door: edges, depth, handles, lamps.
- By day, at night with the floodlights on, and in snow.

## 5. What Belorussky taught us

![Belorussky station in the game](belorussky.jpg)

It went in first time, and it's the best building in the city. What we did on the way in:

| On Belorussky | Next time |
| --- | --- |
| No boxes for the front steps, so people waded through them | Add `step.` boxes |
| The doors are nearly black, and `planks` hides their panels | Use `wood`, in a colour you'd see in the shade |
| The station's name is too thin to read across the square | Thicker strokes, paler letters |
| The big arch is one sheet of glass, so it has one enormous room behind it | Several sheets, 2 to 3 m wide |
| Daylight showed over the doors | Nothing to do. We now put something dark inside every building |
| It touched the house behind | Nothing to do. We moved it forward |

## 6. Kazansky and Yaroslavsky: the second version

**Kazansky first: it's where the game starts, so it's the first building anybody sees. Yaroslavsky can stay as it is for now.** No mission goes there, and it does its job as you pass. Its list is below in case you ever come back to it.

They're far better than what was there, and the overall shapes are right. But they don't look like *those* stations yet. Stand your render next to your own reference photo ([Kazansky](kazansky-review/front-overlay.jpg), [Yaroslavsky](yaroslavsky-review/front-overlay.jpg)) and work down these lists. Keep the size, the place of each part and the file name. Send each as a new pull request.

**Both of them**

1. **Windows are far too tall, and all the same.** Yours run 5 to 7 m, so a railway station looks like an office block. Upstairs windows on the real ones are about 1.2 m wide and 2 m tall, with plain wall above and below. Downstairs there are a few wide round arches, 5 to 6 m across.
2. **The way in is a small door in a big blank wall.** Make it the biggest thing at street level: a round arch 6 to 8 m wide, with a pale stone ring round it, and doors and glass inside.
3. **Recalculate the normals on the ornaments over the windows** (`near.plaster`). Some are (0, 0, 0), which comes out as black holes, and wet ground smears them across the street. We've mended them for now. The checker catches it from today.
4. Add `step.` boxes wherever there's a step.

![Yaroslavsky in the game](yaroslavsky.jpg)

**Yaroslavsky: it's all about the big roof**

1. **The roof curves.** Its sides are steep at the top and sweep outwards at the bottom, like a skirt. Yours is a straight-sided wedge.
2. **The roof and the arch are one shape.** The edge of the roof rises in the middle and wraps over the entrance as a deep hood, with wooden beams showing underneath. Take away the pale tube that stands in front of the roof and stops in mid-air.
3. Under the hood, from the top down: a pale carved panel, a wide band of small panes, then the arched doorway. A fat round turret stands either side, from the ground up to the edge of the roof.
4. **The crest is the finishing touch**: an openwork iron band, curved, a bit wider than the flat top of the roof and about 3 m tall.
5. The roofs are nearly black, not green.
6. The walls are brown brick below and pale plaster above, with **a deep band of green tiles** right along under the roof of the middle part.
7. The left tower is pale at the top, then an eight-sided drum, then a thin dark red cone with a star in a ring on the tip.
8. The sign is big green letters standing up on the edge of the roof.

![Kazansky in the game](kazansky.jpg)

**Kazansky: the tower and the middle**

1. **The tower's a wedding cake, and it should be slimmer.** On a pale two-storey base go two square red tiers with white corners. Above them go two much narrower open drums, eight-sided, with arches you can see the sky through. Then a thin dark spire, about a quarter of the whole height. Keep the 73 m.
2. **The base of the tower has a round archway**, not a glass wall. It's about two fifths of the height of the base, with small windows either side.
3. **The middle has a gable**: a wide, low triangle of wall, with a row of small windows under it and three wide arches at street level.
4. The square block on the left has a steeper, taller pyramid roof, and a row of small stone points along the top of its wall.
5. The clock has a pale blue face you can read, with hands and marks, in its own little turret.
6. The walls are warm cream, lighter than yours. Our list used to say red brick, which was our mistake: only the tower's red.
7. The sign runs straight across four windows. It should be white letters standing on the edge of the base, clear of any glass.

## 7. Leningradsky

It stands next to Yaroslavsky, across the square from Kazansky, and it's still our old plain yellow box. It should be the quiet one of the three.

- **Room: 48 × 22 m**, and up to 15,000 triangles always and 45,000 close by, as for any landmark. Look up the height. If the real front's wider, take out bays from the wings, the same number each side.
- **It's symmetrical.** Two storeys, long and level, with [a two-stage clock tower and a flagpole in the middle](https://new-eng.nu.oooinex.ru/en/9446/page/2012302?id=1923). Moskovsky station in St Petersburg is [its twin, built to the same design](https://en.wikipedia.org/wiki/Moskovsky_railway_station_(Saint_Petersburg)), so photos of that help with the detail, but not with the size or the colour.
- **The windows make it.** Big round-headed pairs under one arch, with a thin column between them, all along the upper floor. Keep the real size of the windows, with wall between them: see what went wrong [on the other two](#6-kazansky-and-yaroslavsky-the-second-version).
- Thin columns or flat pilasters between the bays on both floors, a deep cornice between the floors, and a deeper one under the roof.
- **The way in** is in the middle, under the tower: the biggest arch at street level, with doors and glass set well back.
- The clock has a pale face, with hands and marks. Name the hands `near.gold.hour` and `near.gold.minute` and point them at twelve, as on Spasskaya, and it'll tell the time.
- ЛЕНИНГРАДСКИЙ ВОКЗАЛ in raised letters you can read from across the road, clear of any glass.
- Take the colours from photos from 2000 to 2012. It's been repainted and rebuilt since.

## 8. How the checker sees the rest

It counts how many metres of edge, where the wall steps in or out, there are to each square metre of the front.

| | Metres of edge |
| --- | --- |
| The example | 4.1 |
| The new Belorussky | 5.3 |
| Belorussky before | 0.8 |
| Yaroslavsky, first version | 3.1 (it was 1.0) |
| Kazansky, first version | 3.0 (it was 0.6) |
| Historical Museum today | 0.4 |
| **What we want** | **3 or more** |

`example-building.glb` was made for this project and is CC0. `tools/models/example-building.mjs` is what built it.

*For us:* `node tools/models/building.mjs tools/models/buildings/<name>.glb models` packs one, and adding its name to `GIVEN` in `src/given.js` puts it in the city in place of the old one.

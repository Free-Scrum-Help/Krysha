# Red Square: what we need, and how

Red Square is what people see first when they open Krysha 2, and three missions happen on it. This is how it looks with the new models in:

![Red Square with the new models](red-square.jpg)

[And this is what stood there before.](red-square-now.jpg)

Everything in [the buildings brief](buildings.md) still goes: how to build one, material names, `near.`, `solid.`, `step.`, no textures, one GLB per pull request into `dev`. This page only adds what's special here.

`node tools/test-buildings.mjs basil.glb` knows every name below, with its plot and its budget. Send a file when it says “No problems”, with renders next to a real photo from the same spot.

## 1. What goes where

![Plan of Red Square](red-square-plan.png)

**Twelve of the thirteen are in.** Only the statue's left: it needs [a second version](#the-statue-needs-a-second-version).

| | File | What | Room: across × front to back | Real height | Triangles: always / close by |
| --- | --- | --- | --- | --- | --- |
| 1 | ~~`basil.glb`~~ done | St Basil's Cathedral | 32 × 34 m | [47.5 m](https://structurae.net/en/structures/saint-basil-s-cathedral) | 20,000 / 60,000 |
| 2 | ~~`spasskaya.glb`~~ done | Spasskaya tower | 16 × 16 m | [71 m with the star](https://en.wikipedia.org/wiki/Spasskaya_Tower) | 9,000 / 30,000 |
| 3 | ~~`wall.glb`~~ done | One 6 m length of the Kremlin wall | exactly 6 × 2.4 m | 12 m, see below | 150 / 800 |
| 4 | ~~`gum.glb`~~ done | GUM | 54 × 22 m | look it up | 15,000 / 45,000 |
| 5 | ~~`history.glb`~~ done | Historical Museum | 26 × 28 m | look it up | 15,000 / 45,000 |
| 6 | ~~`tomb.glb`~~ done | Lenin's Mausoleum | 24 × 15 m | [12 m](https://tass.com/society/1071335/amp) | 4,000 / 12,000 |
| 7 | ~~`nikolskaya.glb`~~ done | Nikolskaya tower | 14 × 14 m | [70.4 m with the star](https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture/view/nikolskaya-bashnya-moskovskogo-kremlya) | 9,000 / 30,000 |
| 8 | ~~`senatskaya.glb`~~ done | Senatskaya tower | 9 × 9 m | [34.3 m](https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture/view/senatskaya-bashnya-moskovskogo-kremlya) | 6,000 / 20,000 |
| 9 | ~~`arsenalnaya.glb`~~ done | Corner Arsenal tower | 15 × 15 m | [60.2 m](https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture/view/uglovaya-arsenalnaya-bashnya-moskovskogo-kremlya) | 6,000 / 20,000 |
| 10 | ~~`iverskaya.glb`~~ done | Resurrection Gate | 26 × 10 m | look it up | 9,000 / 30,000 |
| 11 | ~~`kazansobor.glb`~~ done | Kazan Cathedral | 18 × 20 m | look it up | 9,000 / 30,000 |
| 12 | `minin.glb` (second version) | Minin and Pozharsky | 6 × 6 m | look it up | 12,000 / 40,000 |
| 13 | ~~`lobnoe.glb`~~ done | Lobnoye Mesto | 13 × 13 m | look it up | 4,000 / 15,000 |

We'll move houses, a street and the old towers out of the way when each one arrives. The front (+Z) is the side with the red dot on the plan.

**It's all in view at once**, so the budgets matter more here than anywhere else.

## 2. The years matter

The game runs from October 2000 to January 2012.

- **The icons over the Spasskaya and Nikolskaya gates were still plastered over.** They were [uncovered in 2010](https://www.themoscowtimes.com/2010/08/30/long-lost-jesus-icon-returns-to-kremlin-gates-a413865). Leave each frame, with plain white plaster in it.
- The Resurrection Gate and the Kazan Cathedral had both been rebuilt in the 1990s, so they're there.
- Don't add scaffolding, stages, ice rinks, fairs or Christmas trees.

## 3. What makes each one itself

**1. St Basil's**
- The front is the side that faces the square. It's a cluster, not a ring of equal towers: one tall tent in the middle with a small gold dome, four big towers and four small ones round it, a low chapel at the north-east corner and a separate bell tower at the south-east.
- **No two domes are alike.** Give each one its own shape as well as its own colours: twisted ribs, zigzags, studs like a pineapple, plain stripes. The pattern has to stand out of the surface, not just be painted on.
- Under the domes come rows of rounded and pointed gables, stacked like scales. They matter as much as the domes.
- The covered gallery goes right round the bottom, with two tent-roofed porches and flights of steps. If it doesn't fit, pull the gallery in. **Keep the towers and domes at their real size.**
- Red brick, white stone, and painted patterns on the gallery.

**2. Spasskaya tower**
- A plain, wide brick base with a gateway in it. Then a band of white stone lace with little turrets on the corners. Then a square stage with a clock on each side, an open stage for the bells, a green tent roof and a red star.
- The clock's black with gold figures and hands, [about 6 m across](https://en.wikipedia.org/wiki/Spasskaya_Tower). Name the hands `near.gold.hour` and `near.gold.minute`, so we can make them tell the time. Point both at twelve.
- Solid five-pointed star, [3.75 m across](https://wikipedia.com/wiki/Kremlin_stars). Name it `lamp.star` and make it red, because it glows at night.

**3. The wall**
- One piece that we repeat all the way round, so both ends have to match. **Exactly 6 m long**, ends closed off flat, nothing sticking out past them.
- 12 m from the ground to the tips of the teeth. The real wall runs from [8 to 19 m](https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture/view/), and it's highest on this side, but our square's narrower.
- Four swallowtail teeth to a piece, about 2.3 m tall, each with a slit in it. A thin white band under them.
- Real brick needs a bit of life: the odd course that stands out, a shallow arch on the inside face. Nothing you'd spot repeating.

**4. GUM**
- Pale stone, three storeys, rows and rows of arched windows. The shop windows at street level are the biggest.
- The middle entrance has a tall arch and **two pointed little towers**, one either side. The corners stand forward and have their own steep roofs.
- The long glass roofs show over the top. Three of them, curved, on thin iron ribs.
- Raised letters ГУМ over the middle door.
- Take out repeated bays to fit. Keep the middle and both corners whole.

**5. Historical Museum**
- Very dark red brick, and hardly a flat patch on it: little columns, arches, square sunk panels and pointed gables in rows.
- Two tall towers side by side over the entrance, with pointed roofs, and smaller ones at the corners. Pale silver roofs.
- Look at your photos for what stood on the tips after 2000.

**6. Mausoleum**
- Polished stone, dark red and black, in steps. The edges are dead straight and the joints are thin. It's the quietest thing on the square, so keep it plain and exact.
- A row of square columns under the top slab. ЛЕНИН over the door, in dark red stone set into black.
- Steps up both sides to the stand.
- `marble` for the polished stone.

**7. Nikolskaya tower:** not a copy of Spasskaya. The upper part is white Gothic lace over red brick, much thinner and spikier. Red star, same as the other one.

**8. Senatskaya tower:** square, plain, green tent roof, gilded flag on top. No star. It stands right behind the Mausoleum.

**9. Corner Arsenal tower:** almost round, with many flat sides, and very thick at the bottom. Then a tall green tent with a small lantern on it. No star.

**10. Resurrection Gate:** two arches side by side that **people walk through**, so leave them clear of `solid.` boxes. Two towers above with green tent roofs and gold eagles. Red with white trim. The small chapel with the blue starred dome stands between the arches, on the far side from the square.

**11. Kazan Cathedral:** small, red and white, one gold dome over stacked rounded gables, a gallery round it and a bell tower.

**12. Minin and Pozharsky:** two bronze figures on a granite block. One stands with an arm up, the other sits. `rusty` isn't right for old bronze, so use `plain` in dark green.

**13. Lobnoye Mesto:** a round platform of white stone with a low wall, an iron gate and a few steps up.

## 4. For all the Kremlin's towers

- Make them **whole, all the way round**. You see them from the square, from the river and from inside.
- The wall meets them at the middle of the left and right sides. Keep those two sides flat up to 12 m.
- Roof tiles are dark green, `tilework`. Brick is `brick`, the same red on every tower and on the wall: `#8E3B2C`.
- One `solid.` box is enough for each.

## 5. What St Basil's taught us

![St Basil's in the game](basil.jpg)

It's the best thing in the city. No second version needed. What we did on the way in, and what to do on the next ones:

| On St Basil's | Next time |
| --- | --- |
| The landing on each porch lay over the top four steps, so you climbed six and met a metre-high wall. We cut it back | Start the landing where the last step ends. The checker tries the steps now |
| The big towers have thin white lines that cross like loose string | Fewer, thicker pieces. On the real ones they're tall pointed gables, one inside the other |
| The four big domes stand about 3 m too high, so the tent looks short | Check heights against the overlay, not just the plan |
| The bottom's a closed brick box | The real gallery is a row of open white arches, much paler. Look for what's open and what's shut |
| The gold dome went black at night | Nothing to do. Floodlights catch `gold` now |

If you ever come back to it, the gallery and those white lines are what to change.

### The other eleven went straight in

None of them needs a second version. If you've time to polish, this is what we'd do first:

| Piece | What would make it better |
| --- | --- |
| Historical Museum | The four bottom floors are the same window over and over. Give the ground floor its own bigger arches, and bring the two small pointed roofs down to either side of the door |
| GUM | A band of stone runs straight across the glass over the main door. Stop it either side of the arch. The real sign's much bigger, and stands on the roof between the two spires |
| Mausoleum | Nothing. We kept your first version: the stair blocks you added later cover its front corners. That was our checker's fault, and it's put right. The stand can stay shut |
| Resurrection Gate | The arches are a bit tall and wide next to the photo |
| Kazan Cathedral | The gallery's windows are glazed. On the real one they're open arches |
| Wall | The teeth are sharp Ms. The real ones curve, like a swallow's tail |

The towers round the rest of the Kremlin are yours too: Senatskaya and Corner Arsenal, a bit bigger or smaller.

### The statue needs a second version

The granite block's good, so keep it. The two figures look like wooden dolls, and they stand right in front of St Basil's, so they have to look like bronze people.

1. **Start from a real human shape**, not tubes and balls. A free human base mesh is fine if it's CC0 or your own: say which one in `CREDITS.md`. Right proportions first, then pose it.
2. **Minin stands with his weight on one leg**, his body turned, one arm flung up and out towards the Kremlin, the other hand holding out the sword.
3. **Pozharsky sits leaning back**, one hand on the sword, the other on his shield, looking up at Minin.
4. **The cloth does most of the work.** Deep folds in Minin's tunic and in the cloak over Pozharsky's legs, 5 to 15 cm deep.
5. Faces only need brows, noses, beards and hair as solid shapes. No drawn-on eyes, and ears flat to the head.
6. Colour: old bronze, nearly black-brown with green in the hollows, not one flat green.
7. The people in the panel need bodies too, or make it a shallow panel with shapes you can't quite make out.
8. The budget goes up to 12,000 always and 40,000 close by.

## 6. And then the rest

The [second versions of Yaroslavsky and Kazansky](buildings.md#6-kazansky-and-yaroslavsky-the-second-version) don't have to wait for Red Square. Send them whenever they're ready.

After that, in this order:

1. The Bolshoi, Christ the Saviour and the Gorky Park gate, from [the main list](buildings.md#1-which-buildings-in-this-order).
2. Leningradsky station, which finishes the square with three stations on it.
3. The Stalin towers, the White House, Lubyanka and New Arbat. We'll measure their plots and write them up when you get there.

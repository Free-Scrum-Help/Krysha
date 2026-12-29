# Cars for Krysha: what we need, and how

You make the shape. We do everything else: packing, the simpler version for the distance, shading, dirt, snow, number plates, the driver, sound, handling, prices and police rules. So **send one GLB per car, and leave `src/` and `models/*.bin` alone.**

**The three things that matter most**

1. Trace the real car. Start from a side, front, back and top drawing at real size, not from boxes.
2. Cut real holes: wheel arches you can see the whole wheel in, and windows you can see through to the seats.
3. Match [`example-car.glb`](example-car.glb). It's a car from the game, taken apart in exactly the format we want back. Open it in Blender next to yours.

![The example, and its parts](example-car.jpg)

`node tools/test-cars.mjs golf.glb` measures your car against ours in a second. It needs Node and nothing else. Send it when it says “No problems”. It can't judge likeness, so we look at that by eye.

## 1. Which cars, in this order

**All five on this list are done, and so is a BMW E36 coupé, so there's nothing here you have to make.** Extra cars are welcome, one pull request each, if you'd have seen them in Russia between 1992 and 2012 and they're made to the same standard. Put the real sizes and where you found them in the pull request. Read [what the Golf taught us](#5-what-the-golf-taught-us) and [what the five drafts taught us](#6-what-the-five-drafts-taught-us) before you start.

| File | Real car | Length | Width, no mirrors | Height | Wheelbase | Track, front / back | Tyre across |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ~~`golf.glb`~~ done | VW Golf Mk2, five doors | 3.985 | 1.665 | 1.415 | 2.475 | 1.427 / 1.422 | 0.575 |
| ~~`pajero.glb`~~ done, as a slightly later one | Mitsubishi Pajero II, five doors, wide arches | 4.725 | 1.785 | 1.895 | 2.725 | 1.465 / 1.480 | 0.752 |
| ~~`omega.glb`~~ done, as the later Omega B, 1999 to 2003 | Opel Omega B saloon | 4.898 | 1.776 | 1.455 | 2.730 | 1.502 / 1.518 | 0.654 |
| ~~`gazelle.glb`~~ done | GAZ-3221 Gazelle minibus, 1990s front | 5.500 | 2.075 | 2.200 | 2.900 | 1.700 / 1.560 | 0.686 |
| ~~`volvo850.glb`~~ done | Volvo 850 estate | 4.710 | 1.760 | 1.420 | 2.665 | 1.520 / 1.470 | about 0.615 |

All in metres. Stay within 2% on length, 3% on width and height, and 1.5% on wheelbase.

**What makes each one itself.** If somebody can't name the car from its outline alone, it isn't finished.

- **Golf:** upright and square with soft corners, a very thick rear pillar, two round headlamps in a full-width black grille, black plastic bumpers.
- **Pajero:** tall and flat-sided with swollen arches, side steps, a spare wheel on the back door, a big glasshouse.
- **Omega:** smooth and rounded, a sloping nose with wide flat headlamps, a high boot, glass almost flush with the body.
- **Gazelle:** a short sloping bonnet running into a big windscreen, **rectangular** headlamps (the teardrop ones came in 2003), black grille and bumper, a sliding door on the right, twin rear wheels.
- **Volvo 850:** a long, straight roof and an upright tailgate, tall tail lamps running up the rear pillars beside the back window, a low nose, a diagonal bar across the grille.

**Don't model these:**

- **Militsiya car and ambulance.** We already have the right shapes: the Semyorka or Volga, and the Bukhanka van. Send the paint scheme instead: one flat PNG of the side of the car, 2048 pixels wide, seen square on, see-through wherever the car's own colour shows. Add one for the bonnet and the back doors if they're lettered. Russian lettering, with a link to a photo of a real one from the 1990s.
- **Trolleybus and tram.** Hold these until the town has wires and tracks for them.

## 2. How to build one

1. **Collect the references first.** A four-view drawing, and at least six photos: front, back, both corners, close-ups of a lamp and a wheel. Put the drawing behind your model at real size.
2. **Get the side outline right before anything else.** Bonnet, windscreen angle, roof, boot, arches. Lay your outline over the drawing: no more than 2 cm out anywhere.
3. **Make the body one smooth skin**, not shapes pushed into each other. Roofs, bonnets and doors all bulge a little, even on a square car. Nothing on a car is truly flat.
4. **Round every edge.** 3 to 8 mm on creases, more on bumpers and roof edges. The light catching those edges is most of what makes a car look real.
5. **Cut the arches out**, with at least 20 steps round each so they look round close up. Turn the lip in about 3 cm, with a dark wheel well behind. The tyre's outer face sits 0 to 6 cm inside the bodywork.
6. **Cut the windows out**, frame them in thin black rubber, and hang one sheet of glass in each hole. Nothing solid behind the glass.
7. **Model the lines you'd see from two metres:** door, bonnet and boot gaps as real grooves 4 to 6 mm wide, handles, wipers, mirrors on their stalks, side trim, indicators, grille slats, bumper ends, exhaust, fuel flap.
8. **Lamps have depth:** a bowl, then a clear cover (`lens`). Not a flat panel.
9. **Inside:** two front seats, a back bench, dashboard, door panels, and a steering wheel **on the left**. Simple shapes are fine. Leave at least 0.95 m between the front seat and the roof, or tall drivers' heads come through it.
10. **Wheels:** a round tyre with a shaped sidewall, and the real car's hubcap or steel wheel. Make one and use it four times.

## 3. How to hand it over

- **Format:** `.glb`, glTF 2.0, **no compression** (no Draco, no meshopt), under 10 MB.
- **Where:** `tools/models/cars/<name>.glb`, one car per pull request, into `dev`.
- **Metres, Y up, front facing +Z, left side at +X.** In Blender that means the front faces **−Y**, and you leave “+Y up” ticked when you export. Centred, tyres touching 0. Apply the scale and any mirror modifiers.
- **Triangles:** 10,000 to 40,000 without the wheels, at least 4,000 of them in `body`, and 1,200 to 3,500 a wheel. Don't make a distance version. We do that.
- **Smooth normals**, with weighted normals or bevels holding the creases.
- **Name every object after its part.** You can add to a name, like `body.door`:

| Name | What goes in it |
| --- | --- |
| `body` | Everything painted. Leave it plain white: the game paints it |
| `glass` | All the windows |
| `inside` | Seats, dashboard, door panels, steering wheel |
| `black` | Rubber, plastic, bumpers if they're black, wipers, grille |
| `chrome` | Bright metal, handles if they're chrome |
| `lampF`, `lampR` | Headlamps; tail lamps. These light up, so keep indicators out |
| `trimc` | Small coloured things: orange indicators, reflectors |
| `lens` | Clear covers over **headlamps** only. Over a red lamp it just turns it pink |
| `gap` | Dark hollows: wheel wells, underside, inside the door gaps |
| `plate` | Two flat number plates, front and back, 0.46 × 0.115, left blank |
| `wheel.FL` `wheel.FR` `wheel.RL` `wheel.RR` | One node each, **with its origin at the hub**, holding a `tyre` and a `rim`. For twin wheels, put both in the one node. A spare wheel isn't a wheel: it goes in `black` and `chrome` |

- **Every surface faces outwards**, and nothing's left hidden under the bodywork. The game only draws the front of a surface, so one turned the wrong way is a hole you can see the street through. In Blender: Overlays, Face Orientation, and everything you can see should be blue. Fill holes with one clean surface, not a fan of triangles.
- **Give it a floor.** You can see it through the windows.
- **Colour:** flat colours on the materials, or painted on the corners. **No picture textures.** The example has none.
- **Leave out** dirt, rust, snow, baked shadows, makers' badges and names. The game adds the weather itself.
- **Licence:** your own work, or CC0, MIT or CC BY 4.0, with the author and link added to `models/CREDITS.md`. Nothing non-commercial, and nothing taken from another game. A free model that you clean up and sort into our parts is welcome: that's how most of our cars were made.

**Put in the pull request:** what `test-cars.mjs` printed; plain grey renders of the front, back, side, front corner, back corner and inside; the side view laid over the drawing; links to your references.

## 4. What we'll look at

- Can you name it from the outline alone?
- Next to the Volga and the Bumer, does it look like it belongs in the same street?
- From two metres: gaps, edges, lamps, arches, seats. From forty: the outline and the way it stands on its wheels.
- By day, at night with the lamps on, and in snow.

## 5. What the Golf taught us

![The Golf in the game](golf.jpg)

It took one round, and it sits on the street next to the Volga without looking out of place. These are what we had to repair on the way in. The checker now catches the first two.

| On the Golf | Next time |
| --- | --- |
| One tail lamp and the front indicators faced inwards, so you could see the street through the lamp | Turn on Face Orientation in Blender and look all the way round: everything blue |
| No floor | A flat one is fine, from the pedals to the back seat |
| The bonnet vent was filled with a fan of triangles, half facing down, with the old ribs poking through | One clean surface, and delete what's underneath |
| A dent and faint lines where the three-door's handle had been | When you change a free model, look at every spot you changed, close up, in shiny grey |
| Slits of daylight above and below the bumpers | Let the bodywork run at least 1 cm behind bumpers and trim |
| The back of the roof about 10 cm too long, the nose about 5 cm short | Fix the outline first, against a clean drawing of the exact version. Nose, base of the windscreen, both ends of the roof, tail |
| Arches with corners you can count | 20 steps or more |

## 6. What the five drafts taught us

![The five drafts, and what we want](cars-second-try.jpg)

The Pajero, Omega, Gazelle, Volvo and E36 drafts passed the checker, but in the street you can tell they're one body stretched five ways. A size table can't make a car look like itself: only tracing the real one can, or starting from a good free model of it, as you did with the Golf. That's what we did for the Pajero and the E36.

| On the drafts | What we need |
| --- | --- |
| The same wedge nose, the same sides and the same tail lamps on all five | Nothing shared between two cars. Each one traced from its own drawing |
| Tail lamps standing 7 cm out of the back like boxes. The checker catches this now | Flush: the lamp's face follows the bodywork, no more than 1 cm proud |
| Headlamps and orange indicators stuck on the front corners | Set into the wing, with the lens curving round the corner |
| Side trim half sunk into the doors, so it breaks up into dashes | Trim that follows the door and stands 5 to 10 mm off it all the way |
| Flat doors from sill to window | A bulge, a crease and a sill, as on the photo |
| The Omega with one door a side and two side windows | A four-door saloon: two doors and two handles a side, then a small third window behind the back door |
| The Volvo's tail lamps hanging in the air beside the roof | Set into the rear pillars, from the bumper up to the roof, following the corner of the car |
| The Gazelle on alloy wheels, square like a RAF | Plain steel wheels with a hubcap, twin at the back. The bonnet slopes and runs almost straight into the windscreen. Cab door, then the sliding door on the right, then two long side windows |

**If you start from somebody else's model**, check that it's their own work. A lot of free cars on Sketchfab are lifted out of games and wrongly marked as free. Warning signs: hundreds of perfect cars from one person, part names like `nodamage` or `LOD0`, or a race kit, taxi lights and three sets of bumpers all in one file. If you aren't sure, don't use it. Put the link in the pull request so we can look as well.

**Before you send it**, put it next to `example-car.glb` in the same light and take the same three pictures as above. If somebody couldn't name the car, it isn't ready.

## 7. How we made the last three

![The Gazelle, the Omega and the Volvo in the game](cars-ours.jpg)

They aren't built from boxes, and they aren't anybody's model. Each one is a page of measurements read off a drawing or photographs: the outline from the side, how wide it is from above, how the side bulges, how far the windscreen wraps round. `tools/models/shape.py` turns those into one smooth skin, then cuts the windows, lamps, grille and arches out of that same skin, so nothing can stick out or float. The numbers for each car are in `tools/models/cars.py`.

You can make a new car the same way. Copy one of the three, change the curves to match your drawing, and run `python3 tools/models/cars.py <name>`. It takes about ten seconds, so you can keep the drawing open beside it and correct the outline until it fits.

## 8. What the first try taught us

![First try next to the cars in the game](cars-first-try.jpg)

| First try | What we need |
| --- | --- |
| 100% square boxes, 36 to 48 triangles of bodywork | One smooth skin, 4,000 triangles or more |
| About a fifth of each wheel shows | 80% or more, in proper arches |
| Dark panels stuck on a solid block | Real holes, with seats behind them |
| Bumpers, lamps and handles floating off the body | Everything touching what holds it |
| Golf wheelbase 2.34 m | 2.475 m |

Want to see how another of our cars is made? `node tools/models/unpack.mjs models/a-kopeyka.bin kopeyka.glb` turns any of them back into a GLB.

The example is the game's Bumer, based on [BMW E34 [stance style]](https://sketchfab.com/3d-models/bmw-e34-stance-style-ffe1a3a1bcb34e0bb80f1aa41c9edb46) by [Myedsu](https://sketchfab.com/myedsu), CC BY 4.0, changed by us (see `models/CREDITS.md`).

# Spasskaya Tower — Red Square landmark
Original polygon model made for Krysha; CC0, no texture images or third-party mesh. +Z faces Red Square. Height 71 m, as specified in [Red Square brief](../red-square.md), [height and 6 m clock source](https://en.wikipedia.org/wiki/Spasskaya_Tower), [3.75 m star source](https://en.wikipedia.org/wiki/Kremlin_stars). 15.4 m square footprint including projections. Brick RGB #8E3B2C and green tilework. 8,550 always / 19,240 close triangles, one collision box. Closed recessed gate, pre-2010 plaster panel, four black dials with gold Roman figures at twelve, open bell storey and bells, green tent, red `lamp.star`. The front dial's hands are `near.gold.hour` and `near.gold.minute`, additional faces numbered 2–4; each node has a hinge origin at its clock centre. Game packer currently groups by materials; retaining animation pivots in the runtime is an integration task. No map or gameplay changes.
 
## Reference photos (period)
- [Summer 2009, Dart Revan, whole tower facing square / overlay](https://commons.wikimedia.org/wiki/File:Kremlin_Spasskaya_tower.jpg), public domain.
- [23 February 2008, winter corner and two clocks](https://commons.wikimedia.org/wiki/File:Spasskay_Tower.jpg).
- [19 January 2007, square perspective](https://commons.wikimedia.org/wiki/File:Spasskaya_tower_Moscow_Kremlin.jpg).
- [26 July 2008, tower from square](https://commons.wikimedia.org/wiki/File:Spasskaya_Tower,_Moscow.jpg).
- [26 July 2008, river-side approach](https://commons.wikimedia.org/wiki/File:By_the_walls_of_Kremlin.jpg).
- [1 May 2008, full tower](https://commons.wikimedia.org/wiki/File:Spasskaya_tower._Kremlin,_Moscow,_Russia.jpg).
- [25 June 2008, clock close-up](https://commons.wikimedia.org/wiki/File:Spasskaya_Uhrmacher.jpg).
- [30 June 2008, square angle](https://commons.wikimedia.org/wiki/File:Moscow_Kremlin._Spasskaya_BashnyaSpasskaya_Tower.jpg).
- [2010 icon unveiling, period change](https://commons.wikimedia.org/wiki/File:Icon_on_Spasskaya_Tower_opening_03.jpg); deliberately leave white per the brief.

## Actual GLB renders
[Front](front.jpg) · [Left](front-left.jpg) · [Right](front-right.jpg) · [Rear](rear.jpg) · [Roofline](roofline.jpg) · [Entrance](entrance.jpg) · [Colour](colour-preview.jpg) · [Approximate photo angle](photo-angle-grey.jpg) · [Photo overlay](front-overlay.jpg). The 2009 photo is oblique and partly hides the base; star and clock alignment are approximate, not a measured elevation. Individual ornament dimensions estimated; upper Gothic arcade and masonry carving simplified for the triangle budget. Reference only: not baked into GLB. Icon plastered as requested, not the late-2010 restored image.

## Validation
[Unmodified dev checker output](test.txt), `No problems.` Packer smoke test: 8550 always, 19240 close, 1 solid, 658 KB; no in-game validation.

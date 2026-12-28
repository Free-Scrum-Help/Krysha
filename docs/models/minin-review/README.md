# Minin and Pozharsky — second version

Based on the final dev Red Square brief and PR #26 feedback. One uncompressed GLB; no runtime, map or packed game changes. Front +Z, Y up, in metres; the original granite pedestal, near-granite trim and single collision box have exactly the same world-space vertex sets at 0.1 mm resolution as v1.

## Rebuilt figures

- MakeHuman's real CC0 hm08 anatomical mesh, adult masculine shape/muscle blend, CC0 skeletal weights. Posed before sculpting. Original body, garments and hair have been shaped into the bronze figure and decimated for the game; the head retains a finer mesh.
- Corrected the raised arm direction to match the straight-on reference: Minin's outward raised right arm, weight on one leg, head turned down towards Pozharsky; the latter sits leaning back and looks up, with hands positioned at the sword and shield.
- The tunic and cloak have geometric folds, not painted lines. Fold amplitudes are designed in the requested centimetre scale; the cloth, faces, fingers, sword and shield carving are game-scale approximations, not scan-quality reproductions.
- Bronze uses dark brown and green vertex colours with varied oxidation, no image texture. Replaced the little doll-like relief with an intentionally shallow abstract cast panel, and the previous dash marks with Cyrillic inscription geometry. Both sides of the pedestal and the back of the figures are modelled.
- The clothing and shield motif remain simplified and some poses/cloth details are approximate relative to Martos's actual sculpture. Visual fidelity and in-game appearance still need review.

## Period photographs

- [19 June 2009 (Szilas, public domain)](https://commons.wikimedia.org/wiki/File:Monument_to_Minin_and_Pozharsky,_Red_Square,_2009-06-19.jpg)
- [1 May 2006](https://commons.wikimedia.org/wiki/File:Monument_to_Minin_and_Pozharsky.jpg)
- [May 2009](https://commons.wikimedia.org/wiki/File:Minin_&_Pozharskiy_01.JPG)
- [July 2009](https://commons.wikimedia.org/wiki/File:Пам'ятник_Мініну_і_Пожарському_на_Червоній_площі_в_Москві.jpg)
- [2008](https://commons.wikimedia.org/wiki/File:Памятник_Минину_и_Пожарскому_в_Москве_IMG6834_2008_e1t.jpg)

The original sculpture dates to 1818. The comparison photo is the public-domain 2009 reference from v1. Reference viewing angle is approximate; the comparison is not a calibrated overlay or site survey. The MakeHuman license and exact provenance are in [model credits](../../../models/CREDITS.md).

## Actual exported GLB renders

[Colour](colour-preview.jpg) · [Figure detail](detail.jpg) · [Front](front.jpg) · [Left](front-left.jpg) · [Right](front-right.jpg) · [Rear](rear.jpg) · [Roofline](roofline.jpg) · [Pedestal and inscription](entrance.jpg) · [v1 / v2 / 2009 reference comparison](front-overlay.jpg).

## Validation

Latest dev checker (870c54de0b6b63c827f6b6b9a6b691c56b81a9e9) reports **No problems.** 11,334 always-drawn triangles (budget 12,000), 23,464 near triangles (budget 40,000), one solid, 5.9 × 4.7 × 8.7 m; GLB under 1 MB. Packer smoke test: minin always 11312 close by 23464 solids 1 steps 0 462 KB . [Validation log](test.txt). No live gameplay render or merge into dev.

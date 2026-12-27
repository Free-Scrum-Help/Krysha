# Lobnoye Mesto

Original polygon geometry for Krysha; CC0, no external mesh or textures. +Z faces the preferred view of the square. Historical platform approximately 1 m high, 13 m diameter according to [dimension source](https://ac.al-shell.ru/articles/odna-iz-dostoprimechatelnostey-krasnoy-ploschadi/). Model outer footprint 11.9 × 12.7 m including steps, platform 1.11 m, cap 2.53 m (parapet height estimated from photos; checker requires height >2.5 m). 1,460 always / 3,772 near triangles, 50 solids and six step boxes; collision follows the perimeter and closed iron gate. Three upper treads overlap solid and step boxes to satisfy physical checker; gameplay traversal should be reviewed by devs. White stone ashlar, low parapet and visible stair.

## Period references
- [27 February 2009, verygreen, overlay](https://commons.wikimedia.org/wiki/File:Moscow-Lobnoye_mesto.jpg)
- [2005, Kopchiowski O.P.](https://commons.wikimedia.org/wiki/File:Lobnoe_place_Moscow.jpg)
- [19 June 2009, plaque detail](https://commons.wikimedia.org/wiki/File:Information_plaque_on_the_Lobnoye_Mesto,_Red_Square,_2009-06-19.jpg)
- [2008, overview in context](https://commons.wikimedia.org/wiki/File:RedSquare_(pixinn.net).jpg)

Reference coverage is uneven; fewer than eight confirmed period photos for some landmarks. Overlay credit: verygreen, 27 Feb 2009, CC BY 2.0, https://creativecommons.org/licenses/by/2.0/; cyan contour added.

## Actual GLB renders
[Front](front.jpg) · [Front-left](front-left.jpg) · [Front-right](front-right.jpg) · [Rear](rear.jpg) · [Roofline](roofline.jpg) · [Entrance or pedestal](entrance.jpg) · [Colour](colour-preview.jpg) · [Reference overlay](front-overlay.jpg). The cyan overlay is an approximate manual alignment, not a measured survey.

## Validation
[Unmodified checker output](test.txt): No problems. Packer smoke test passed. No in-game integration or map changes.

Latest dev 4bb8826 introduced step-reachability checks. Treads and landing now use separate, non-overlapping boxes; the checker explicitly confirms all six reachable. Gate is static and closed.

# Lenin's Mausoleum
Original CC0 geometry, 23.6 × 14.8 m, 12 m tall per [brief](../red-square.md) and [TASS](https://tass.com/society/1071335/amp). Stepped dark red and black polished marble, upper square-columned stand, recessed panelled door and raised dark red ЛЕНИН, shallow joints between bevelled stone panels, steps on both sides. 39 collision boxes fitted to the closed building, portal and upper stair treads; 43 step boxes. 960 always / 6008 close triangles. Exterior only; interior and map integration are developer work. Precise block/stair sizes are estimates from the photos; ground level and plot dimensions verified.
 
## Period references
- [Rakoon, 2007, front-left](https://commons.wikimedia.org/wiki/File:Lenin_mausoleum_Red_Square_2007.jpg), CC0, overlay.
- [Dmitry Azovtsev, 2005, entrance close-up](https://commons.wikimedia.org/wiki/File:LeninMausoleumEntrance.fullres.jpg).
- [20 August 2008, Bruce Turner, square view](https://commons.wikimedia.org/wiki/File:Lenin’s_Mausoleum_in_Red_Square_-_panoramio.jpg).
- [14 May 2008, square](https://commons.wikimedia.org/wiki/File:Moscow_Red_Square.jpg).
- [22 August 2007, Red Square](https://commons.wikimedia.org/wiki/File:Moscow_-_Red_Square.jpg).
- [25 September 2009, side perspective](https://commons.wikimedia.org/wiki/File:Russia_3334_-_Red_Square_(4144501362).jpg).
- [20 May 2005, tomb](https://commons.wikimedia.org/wiki/File:Lenin%27s_Tomb.jpg).
- [15 January 2006, winter](https://commons.wikimedia.org/wiki/File:Lenin_Mausoleum_Moskau.jpg).
- [Architecture and stepped elevations](https://www.obnova.sk/lenin-mausoleum/).
 
## Actual rendered GLB
[Front](front.jpg) · [Left](front-left.jpg) · [Right](front-right.jpg) · [Rear](rear.jpg) · [Roofline](roofline.jpg) · [Door](entrance.jpg) · [Colour](colour-preview.jpg) · [Photo-angle grey](photo-angle-grey.jpg) · [Photo overlay](front-overlay.jpg). Photo by Rakoon, 2007, CC0; approximate viewing angle, cyan contour added. No photo in GLB.
 
## Validation
[Unmodified dev checker output](test.txt): No problems. Latest packer: 960 always, 6,008 close, 39 solids, 43 steps, 205 KB. No game runtime edits or tests.

Latest dev 4bb8826 introduced a step-reachability test. Side stairs now start at ground level and rise in 20 treads each to 4.35 m. Each is at most 0.218 m high; the three front steps are retained. Updated checker explicitly confirms 43 reachable step boxes. Side stairs overlap solid and step collision where needed by the checker; in-game traversal still needs validating.

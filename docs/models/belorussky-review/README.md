# Belorussky station — model review

One original texture-free GLB: [`tools/models/buildings/belorussky.glb`](../../../tools/models/buildings/belorussky.glb). Made to the [landmark brief](../buildings.md) on dev at `1aa62f1d17aefececa317d9530d6dad407a98c75`. Opened the example GLB in Blender 4.3.2 before importing the station; used the same material-name, always/near and collision conventions. This is the exterior landmark asset, not a game integration or an interior model.

![Colour material preview](colour-preview.jpg)

## Technical check

| Item | Result |
| --- | --- |
| Plot / model width × depth | 34 × 22 m / 33.9 × 19.8 m |
| Overall height (spire tips) | 27.0 m, map-derived estimate; see below |
| Main lower doors | 2.4 m paired opening; 3.16 m high, 0.76 m recess |
| Windows | 0.28–0.40 m recesses; actual wall openings and separate glazing, secondary arches 16 segments / principal arch 28 |
| Always drawn | 14,770 triangles (limit 15,000) |
| Near | 43,746 triangles (range 3,000–45,000) |
| Front relief | 5.3 metres of depth-changing edge per m² (brief wants ≥3; old model 0.8; example 4.1) |
| Collision | 9 ground-standing boxes, including angled wings, projecting towers and narrow entrance piers; no invisible wall warning |
| File size | 4,227,452 bytes (4.23 MB), glTF 2.0 binary, no image textures or compression extensions |
| Content SHA-256 | `24dad71e75ee9aec739f32b9f72687bd3411a1f3e754fde060bc163ef4974638` |
| Tests | **No problems.** (unmodified dev checker; [full output](test.txt)) |

```sh
node tools/test-buildings.mjs tools/models/buildings/belorussky.glb
```

Also ran the dev packer against a temporary output directory, **not** `models/`:

```text
belorussky always 14770 close by 43746 solids 9 1495 KB
```

No packed `.bin`, gameplay sources, map placement, materials engine, interiors or interaction logic are part of this PR. No live in-game gameplay or weather/night test was run.

## Grey renders

Each is rendered from the submitted GLB in Blender (collision boxes hidden, flat grey material). Open individually for full resolution.

| Front | Front left |
| --- | --- |
| ![Front elevation](front.jpg) | ![Front left corner](front-left.jpg) |

| Front right | Back |
| --- | --- |
| ![Front right corner](front-right.jpg) | ![Rear elevation](rear.jpg) |

| Roofline | Door detail |
| --- | --- |
| ![Roofline](roofline.jpg) | ![Entrance and canopy](entrance.jpg) |

## Photo overlay and compression decisions

![Period photo and approximate model contours](front-overlay.jpg)

Model keeps the complete western/far arched entrance pavilion, twin tower silhouette, canopy, clock, rusticated piers, the two short angled wing starts and a fully modelled rear. The historic building had two major entrances and a domed pavilion between them, plus much longer wings. The second entrance, central pavilion and repeated bays were omitted to fit the 34 × 22 m slot. Main sign text was relocated to the retained entrance fascia (rather than copy the omitted pavilion signage). The angle of the shortened wings is 10.3° on each side relative to the entrance; it is an art adaptation to the plot rather than a surveyed footprint. Rear and return windows were reconstructed as a plausible continuation of the period plaster-and-stone architecture, not an exact survey of the specific rear façade. Interior rooms/working doors are for the existing game's later integration.

The overlay uses a cropped public-domain 5 October 2007 photo by Stoljaroff and an approximate four-feature perspective registration of the grey render (spire tips and bases). It is designed to expose silhouette/proportion differences for review, not claim millimetre accuracy. The reference photographer's date and authorship are in the [original](https://commons.wikimedia.org/wiki/File:Moskow-Belorussia.jpg).

**Height:** the [3DCheck building record](https://3dcheck.zkir.ru/regions/train_station/R1440812) gives overall height 27 m and size 103 m, calculated from OpenStreetMap building parts. Its validation page [flags a disagreement](https://www.3dcheck.zkir.ru/RUS_TOP/R1440812) with the 9 m value on the parent footprint. The 27 m highest-part value was used for the spire tips. The [Moscow cultural heritage assessment, pp. 6–8](https://www.mos.ru/upload/documents/files/1513/GIKEBelorysskiivokzal2chast.pdf) confirms the towers, large arch, domed pavilions, metal roof and entrance canopies, but does not publish a numerical building height. No surveyed elevation or independently verified height was found; 27 m is therefore an explicit working estimate, not certified real height. The overlay also shows the lanterns and arch crest differ slightly from the photograph, and the simplified wing/roof geometry will need the developers' visual approval.

## Period photo references

These are reference links only, not copied asset geometry or picture textures. There are ten separate dated views, including straight-on, corners, roof, platform side and enlarged entrance/clock/window/tower detail. Some platform-side details are obscured by canopies and trains; rear geometry is necessarily interpretive.

| View | Reference | Detail used |
| --- | --- | --- |
| 1 — square/front | [Moscow Photos, 25 Oct 2005, view 1](https://www.moscow-photos.com/railway_stations/belorussky/view.phtml) | Both main arches and relative wings; pale green, white trim |
| 2 — opposite corner / overview | [Stoljaroff, 5 Oct 2007](https://commons.wikimedia.org/wiki/File:Moskow-Belorussia.jpg) | Wide-angle wings, spires, omitted bays; overlay source, public domain |
| 3 — right corner and enlarged tower | [A. Savin, Wikipedia, 10 May 2007](https://commons.wikimedia.org/wiki/File:Beloruss-vokzal.jpg) | Stepped cornices, rustication, cupola ribs, lantern silhouette, canopy |
| 4 — raised right corner / roof | [NVO, 27 Jun 2009](https://commons.wikimedia.org/wiki/File:Belorussky_RR_June_2009_01.JPG) | Metal roof silhouette, entrance pavilion and whole square |
| 5 — left corner / clock and window | [Mikhail (Vokabre) Shcherbakov, 14 Apr 2010](https://commons.wikimedia.org/wiki/File:Belorussky_rail_terminal_(4522489489).jpg) | Clock, mullion grid, voussoirs, proportions |
| 6 — direct front / door detail | [Ali Haydar Alptekin, June 2009, thesis PDF p. 143](https://etd.lib.metu.edu.tr/upload/12612826/index.pdf#page=143) | Frontal entrance, door height against people, signs, canopy and spire |
| 7 — platform elevations | [Alptekin, June 2009, thesis PDF p. 144](https://etd.lib.metu.edu.tr/upload/12612826/index.pdf#page=144) | Rear-side rectangular bays, roof signage, station fenestration |
| 8 — track-side / rear | [Moscow Photos, 29 Mar 2009, view 5](https://www.moscow-photos.com/railway_stations/belorussky/view5.phtml) | Plainer railway-side facade and metal structure |
| 9 — roof/massing | [Moscow government aerial photograph, 2009, PDF p. 5](https://www.mos.ru/upload/documents/files/2731/OTChET2003.pdf#page=5) | Roof arrangement, historic square footprint and direction of wings |
| 10 — platform / rear details | [MosDay, July 2009, FotoTerra](https://fototerra.ru/Russia/Moskva/MosDay-5648.html) | Railway-side colour scheme, canopy and metal structure |

Further detail reference: [Culture.ru railway-station architecture feature](https://www.culture.ru/materials/253379/vokzaly-moskvy-i-peterburga-pamyatniki-arkhitektury) (image date not established, supplemental only); [Moscow Photos historical description](https://www.moscow-photos.com/railway_stations/belorussky/) (obtuse wing angle and four turrets).

The model is original geometry created for Krysha, CC0. Reference photos remain the property of their respective creators; the only reproduced photo here is the public-domain overlay crop. No third-party model or texture data is in the GLB.

## Developer review requested

1. Confirm the silhouette and height estimate / roofline against the period references, especially the shortened wings.
2. Run the existing packer and test placement in Part 2, followed by day/night/snow checks.
3. Confirm entrance interaction/interior integration separately, and approve or adjust the rear interpretation and signage before proceeding to Kazansky.

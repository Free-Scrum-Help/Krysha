# Yaroslavsky station — model review

Original model: [GLB](../../../tools/models/buildings/yaroslavsky.glb). Follows the [landmark brief](../buildings.md) from dev commit `1aa62f1d17aefececa317d9530d6dad407a98c75`. Opened the example GLB in Blender before rendering the new model. A texture-free exterior asset with material names, separate near detail, recessed windows/door geometry and collision boxes. No game integration.

| Check | Result |
| --- | --- |
| Plot / model width × depth × height (m) | 50 × 34 / 49.9 × 30.5 × 40.5 |
| Always triangles | 6,204 / 15,000 |
| Near triangles | 25,252 / 45,000 |
| Front relief | 3.1 m/m² |
| Collision boxes | 4 |
| GLB size | 2,378,600 bytes |
| SHA-256 | `df114f54f9577864c02a7ba0cf20e86051c74d2867d8a4caceaf23913fc6f101` |
| Checker | **No problems.** [Full output](test.txt) |

```sh
node tools/test-buildings.mjs tools/models/buildings/yaroslavsky.glb
node tools/models/building.mjs tools/models/buildings/yaroslavsky.glb pack-smoke
```

Packer also succeeded: 837 KB temporary output. No packed assets or gameplay source modified.

## Grey renders

| Front | Front left |
| --- | --- |
| ![Front](front.jpg) | ![Front left](front-left.jpg) |

| Front right | Back |
| --- | --- |
| ![Front right](front-right.jpg) | ![Rear](rear.jpg) |

| Roofline | Door |
| --- | --- |
| ![Roofline](roofline.jpg) | ![Entrance](entrance.jpg) |

## Photo overlay and height

![Model contours over period photo](front-overlay.jpg)

No surveyed spire height could be located. The [3DCheck station list](https://3dcheck.zkir.ru/stats/types/train_station) lists a 12 m building-body value. Relative dimensions of the tall spire and lower body in the [2010 front photo](https://commons.wikimedia.org/wiki/File:Yaroslavsky_rail_terminal_front_side.jpg) suggest roughly 38–41 m; 40.5 m is a working estimate, not a measured real height. Main mass, tall left spire, tall entrance roof and shorter right tower retained; repeated bays and left extension omitted. Main portal has an arch surround and separate recessed opening; the original curved roof crest, elaborate ceramic tiles, window shapes and ornaments are simplified. Rear/side fenestration is a plausible continuation, not a measured facade. The overlay makes the compressed bay widths and simplified roof visible.

Overlay uses [A.Savin, Wikipedia, 6 July 2010](https://commons.wikimedia.org/wiki/File:Yaroslavsky_rail_terminal_front_side.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); cyan contours and captions added, with derivative review image under CC BY-SA 3.0. Photo used in review documentation only; no image data in the model. The GLB is independently created geometry, CC0.

## Reference list — period views

- [Front, 6 July 2010](https://commons.wikimedia.org/wiki/File:Yaroslavsky_rail_terminal_front_side.jpg)
- [Corner, 18 August 2007](https://commons.wikimedia.org/wiki/File:Yaroslavsky_rail_terminal.jpg)
- [Facade fragment, 20 September 2009](https://commons.wikimedia.org/wiki/File:Yaroslavsky_vokzal_in_Moscow_by_Schechtel.jpg)
- [Main portal, 18 July 2009](https://commons.wikimedia.org/wiki/File:Yaroslavsky_RR_July_2009_01.JPG)
- [Station view, June 2006](https://commons.wikimedia.org/wiki/File:YarVokzal.JPG)
- [Second station view, June 2006](https://commons.wikimedia.org/wiki/File:YarVokzal2.JPG)
- [Station view, May 2006](https://commons.wikimedia.org/wiki/File:Yarvokzal01.jpg)
- [Station view, 5 July 2009](https://commons.wikimedia.org/wiki/File:Yaroslavskiy_Train_Station_in_Moscow_-_panoramio.jpg)
- [Internal-square view, 4 July 2005](https://commons.wikimedia.org/wiki/File:John_Pannell_-_Mongolia_etc_-_2005_-_DSC_1729_(29615590).jpg)

The period views include general facades, roofline, portal and detail, with less complete rear coverage. No third-party model geometry was used. The checker cannot verify likeness; developers should compare the outlines, entrances and dimensions in-engine. Interiors, interaction, weather and night lighting remain with the game integration team.

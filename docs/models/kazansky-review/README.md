# Kazansky station — model review

Original model: [GLB](../../../tools/models/buildings/kazansky.glb). Follows the [landmark brief](../buildings.md) from dev commit `1aa62f1d17aefececa317d9530d6dad407a98c75`. Opened the example GLB in Blender before rendering the new model. A texture-free exterior asset with material names, separate near detail, recessed windows/door geometry and collision boxes. No game integration.

| Check | Result |
| --- | --- |
| Plot / model width × depth × height (m) | 90 × 34 / 87.5 × 31.0 × 73.0 |
| Always triangles | 12,692 / 15,000 |
| Near triangles | 43,738 / 45,000 |
| Front relief | 3.0 m/m² |
| Collision boxes | 5 |
| GLB size | 4,376,064 bytes |
| SHA-256 | `4cdecd4241df00641763e3d74bd89254753277c8b593f2ef839a43a0ec9dd74a` |
| Checker | **No problems.** [Full output](test.txt) |

```sh
node tools/test-buildings.mjs tools/models/buildings/kazansky.glb
node tools/models/building.mjs tools/models/buildings/kazansky.glb pack-smoke
```

Packer also succeeded: 1538 KB temporary output. No packed assets or gameplay source modified.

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

The [Moscow government heritage inventory, p. 290](https://www.mos.ru/upload/documents/files/844/MOSKVAKOTORAYaEST%282012god%29.pdf#page=290) identifies the 73-metre tower. The highest finial is set to that height. Repeated ranges omitted to fit the 90 m slot; stepped tower, clock, asymmetrical roof and entrance retained. The tower tiers, roof slopes, relief carving and window/door compositions are simplified interpretations rather than a surveyed reconstruction. The photo overlay registers only the main tower tip and ground; the left-side range is intentionally shortened and the tower base/roof proportions differ from the perspective photo. The rear elevation is a plausible architectural continuation, not a measured facade.

Overlay uses [A.Savin, Wikipedia, 12 July 2009](https://commons.wikimedia.org/wiki/File:Kazan-terminal.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); cyan contours and captions added, with derivative review image under CC BY-SA 3.0. Photo used in review documentation only; no image data in the model. The GLB is independently created geometry, CC0.

## Reference list — period views

- [Square / tower / clock, 2009](https://commons.wikimedia.org/wiki/File:Kazan-terminal.jpg)
- [Railway-side, 20 April 2009](https://commons.wikimedia.org/wiki/File:Kazansky_vokzal.JPG)
- [Main entrance dome detail, October 2010](https://commons.wikimedia.org/wiki/File:Kazansky_rail_terminal,_Moscow._Detail_of_design_of_the_main_entrance_left_dome_wall.jpg)
- [Night facade, 10 January 2006](https://moscow-photos.com/railway_stations/kazansky/view.phtml)
- [Rail platform, August 2007](https://commons.wikimedia.org/wiki/File:E7403-Moscow-Kazan-Terminal.jpg)
- [Interior hall, 21 May 2007](https://commons.wikimedia.org/wiki/File:Kazanstationhall02.jpg)
- [2009 architectural thesis, station views, p. 134](https://etd.lib.metu.edu.tr/upload/12612826/index.pdf#page=134)
- [2005 railway annual report, p. 17](https://rspp.ru/upload/uf/d21/russian_railways_co_2005.pdf#page=17)

The period views include general facades, roofline, portal and detail, with less complete rear coverage. No third-party model geometry was used. The checker cannot verify likeness; developers should compare the outlines, entrances and dimensions in-engine. Interiors, interaction, weather and night lighting remain with the game integration team.

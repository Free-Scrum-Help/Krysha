# St Basil's Cathedral — Red Square landmark review

[Download the single GLB](../../../tools/models/buildings/basil.glb). Original texture-free exterior geometry for Krysha, based on the [Red Square brief](../red-square.md) and [updated buildings brief](../buildings.md), dev commit `a8f29f2a696277513cddc42e5f9b5a7a73321924`. The example building was imported into Blender before importing and rendering the new model. The front is the square-facing (north) elevation, +Z in GLB coordinates. The model is not a scanned survey or a live game render.

![Colour preview — actual GLB, Blender studio lighting](colour-preview.jpg)

## Technical evidence

| Requirement | Result |
| --- | --- |
| Plot width × depth | 32 × 34 m |
| Model width × depth × height | 29.5 × 31.9 × 47.5 m |
| Centre | 0.0 m off centre across; ground Y = 0 |
| Height source | [Structurae, St Basil's Cathedral](https://structurae.net/en/structures/saint-basil-s-cathedral), the 47.5 m datum specified in red-square.md |
| Always drawn | 19,118 / 20,000 triangles |
| Close by | 58,580 / 60,000 triangles |
| Front relief | 4.7 m of depth-changing edge per m² |
| Window geometry | 788 window triangles; physical wall cutouts and recessed panes, narrow separate panes |
| Collision | 20 `solid.N` boxes for the main shell, local projections and stair cheeks; 22 `step.N` boxes for ten treads and a landing per porch |
| GLB | 5,285,380 bytes, uncompressed glTF 2.0, no image textures |
| SHA-256 | `71f1bb9cc318ecbfe34e05595e01f46c2445f53eb80272164f95c979250e5874` |
| Checker | **No problems.** [Complete output](test.txt) |

```sh
node tools/test-buildings.mjs tools/models/buildings/basil.glb
node tools/models/building.mjs tools/models/buildings/basil.glb pack-smoke
```

Packer smoke test, using a temporary output directory only:

```text
basil always 19118 close by 58580 solids 20 steps 22 1879 KB
```

The updated checker reports valid nonzero normals, outward-facing visible surfaces, no coplanar material conflicts, no hidden glass, no invisible walls and no loose parts. This is the actual checker from the cited dev revision, not an altered copy. No changes to `src/`, the checker, game placement, or packed assets. Entrance panels use lighter `wood`, not `planks`. Arch geometry is segmented (16 or more steps); the lower doors are recessed at least 0.63 m. No live in-game, weather, night or player-navigation test has been performed by the asset author.

## Grey renders from the submitted GLB

Collision boxes and example model hidden. These are actual Blender renders, not generated concept pictures.

| Front, square-facing | Front left |
| --- | --- |
| ![Front](front.jpg) | ![Front left](front-left.jpg) |

| Front right | Rear |
| --- | --- |
| ![Front right](front-right.jpg) | ![Rear](rear.jpg) |

| Roofline | Entrance and steps |
| --- | --- |
| ![Roofline](roofline.jpg) | ![Entrance](entrance.jpg) |

![Roofline showing the individual coloured domes](colour-roofline.jpg)

## Likeness and period comparison

![North-west elevation with period photo and model contour overlay](front-overlay.jpg)

The original north-west reference is [Alvesgaspar, 10 July 2011](https://commons.wikimedia.org/wiki/File:Moscow_July_2011-39a.jpg), licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The labelled cyan contour comparison is also CC BY-SA 3.0; photograph used only in this review document, not as a texture or source mesh. Registered by uniform scale and translation at the central cross tip and ground. Camera azimuth and perspective are approximate; this is a qualitative overlay and not photogrammetry. [Unannotated model render from the approximate photo angle](photo-angle-grey.jpg).

The plan locates the central tent and gold dome, four tall cardinal chapels and four smaller diagonal chapels, the lower north-east chapel, and the south-east belfry, with a gallery and two stair porches. The dome profiles, raised rib patterns, polygonal studs, spiral stripes, zigzag bands and latticework are modelled geometry with muted per-corner colours. Red brick, stepped pale stone, green tilework, gold finials, scale gables, narrow windows, gallery panel patterns, doors and lamps are modelled on all sides.

**Compression and artistic decisions:** overall height is exactly the brief's 47.5 m, while individual tower diameters, heights and positions are visual estimates from the plan and photographs, not independently measured. The irregular gallery and local chapel projections were compacted to the game plot; the existing central gallery is more regular and simpler than the real complex. Ornament, star/finial detail, highly curved gables, dome tile shapes and rear details are approximations. The bell tower is distinct on the south-east side, though partially obscured in the square-facing view. The overlay exposes differences in the gallery, peak spacing and relative dome sizes; developer visual acceptance is required. The game team is responsible for placement, interiors, entry/door interactions and weather/night effects.

## References

Period photographs and architectural reference links only. No third-party 3D models or photographic textures are incorporated in the GLB.

| View / purpose | Source |
| --- | --- |
| North-west square view, overall comparison | [Alvesgaspar, 10 Jul 2011](https://commons.wikimedia.org/wiki/File:Moscow_July_2011-39a.jpg) |
| Alternate north-west close view | [Alvesgaspar, 10 Jul 2011](https://commons.wikimedia.org/wiki/File:Moscow_July_2011-8a.jpg) |
| West corner | [Schwallex, Aug 2008](https://commons.wikimedia.org/wiki/File:Moscow,_St._Basil%27s_As_Seen_From_The_West_2.jpg) |
| West elevation / porch | [Alexander Evstyugov-Babaev, 24 Aug 2006](https://commons.wikimedia.org/wiki/File:Moscow,_St._Basil%27s_As_Seen_From_The_West.jpg) |
| Ground-floor western detail | [Alexander Evstyugov-Babaev, 24 Aug 2006, second view](https://commons.wikimedia.org/wiki/File:Moscow,_St._Basil%27s_As_Seen_From_The_West2.jpg) |
| Cathedral roofline/colour and scale | [Amarhgil, 9 Jul 2010](https://commons.wikimedia.org/wiki/File:2010_Saint_Basil%27s_Cathedral.jpg) |
| Dome and tower details | [Ondřej Havelka, 2 May 2008](https://commons.wikimedia.org/wiki/File:Detail_of_the_domes_of_Saint_Basil%27s_Cathedral,_Moscow,_Russia.jpg) |
| River-side / rear massing | [Perituss, 14 Jun 2008, from Bolshoy Moskvoretsky Bridge](https://commons.wikimedia.org/wiki/File:Kremlin_2008.jpg) |
| Vasilievsky Descent side, period exterior | [Bahnfrend, 27 Aug 2006](https://commons.wikimedia.org/wiki/File:Exteriors_of_Saint_Basil%27s_Cathedral,_2006_(01).jpg) |
| Square-side night exterior | [Bahnfrend, 29 Aug 2006](https://commons.wikimedia.org/wiki/File:Exteriors_of_Saint_Basil%27s_Cathedral,_2006_(02).jpg) |
| Gallery detail reference | [John Pannell, 3 Jul 2005](https://commons.wikimedia.org/wiki/File:John_Pannell_-_Mongolia_etc_-_2005_-_Saint_Basil%27s_Cathedral,_Moscow_(29615521).jpg) |

Plan/massing supplement: [ArtLook Photography, chapel plan and model photograph](https://moscow-driver.com/photos/moscow_sightseeing/st_basil_cathedral/model_and_plan_of_cathedral_chapels), used to interpret compass positions only; no geometry reused. Height as above. The brief's [plot plan](../red-square-plan.png) establishes the square-facing front. The overlay photograph is the only reproduced third-party image, in the review folder only. Original GLB geometry is CC0.

## Developer review requested

- Check the dome silhouettes, colours, architectural ornament and scale against the period photographs in the game from Red Square.
- Review the two porch stairs and step collision in the game; shell is closed pending separate gameplay/interior integration.
- Check day/night/snow rendering and far/near transitions. The 58,580 near triangles are inside the cathedral-specific budget but relatively close to the cap.
- Once accepted, continue in the brief's order with Spasskaya tower.

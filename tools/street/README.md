# Making the street

These scripts build everything in `street/data`. You only need them to change the models or the light. They work in `/tmp/k`, and they need Python with `bpy` (Blender), `numpy`, `opencv-python`, `pillow` and `fonttools`.

1. Clone [Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) to `/tmp/k/rb` and [OSM2World's default style](https://github.com/tordanik/OSM2World-default-style) to `/tmp/k/src_OSM2World-default-style`. Put the `city` and `venice` skies from [@pmndrs/assets](https://github.com/pmndrs/assets) in `/tmp/k/sky` as `.exr`.
2. Copy these scripts to `/tmp/k/st`.
3. People and movement: `people.py <data>`, then `clips.py <data>`.
4. Surfaces and skies: `tex.py <data>`, `sky.py <data>`.
5. The street: `rooms.py`, `paint.py`, `bake.py` (about 15 minutes), `export.py`, `far.py`, `tree.py`.
6. The car: `plate.py`, `car.py`.

`street.py` holds the models. If a change there adds, removes or reorders points, run `bake.py` again before `export.py`.

`play.py` walks, talks, drives and drinks its way down the street, then mashes keys for four minutes. `shots.py` takes pictures.

After using a new part of three.js: `node tools/vendor.mjs <node_modules> street`.

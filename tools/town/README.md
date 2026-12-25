# Making the town's surfaces

The town itself is built in the browser by `src/city.js`, `house.js`, `street.js` and `ground.js`. These scripts only make what it's covered in and what's behind its windows. You need them only to change those. They need Python with `bpy` (Blender), `numpy`, `opencv-python` and `pillow`, and they work in `/tmp/k`.

1. Clone [OSM2World's default style](https://github.com/tordanik/OSM2World-default-style) to `/tmp/k/src_OSM2World-default-style`, and copy `tools/street` to `/tmp/k/st`.
2. `tex.py` makes sixteen surfaces: `models/s-*.webp` for colour, `models/s-*-n.webp` for bumps, with roughness in the blue.
3. Run `rooms.py` from `tools/street`, then `shops.py`, which adds eight shop windows to the sixteen flats: `models/t-day.webp` and `t-night.webp`.
4. `kiosk.py` takes the kiosk out of the street model: `models/t-kiosk.bin`. The birches come from `tools/street/tree.py`.

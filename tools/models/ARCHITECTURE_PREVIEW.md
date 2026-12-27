# Making the people and cars

These build everything in `models/`. You only need them to change how somebody looks or moves. They use the kit in `tools/street`, so copy both folders to `/tmp/k/st` first, and get the same downloads that `tools/street/README.md` lists. For the fights, also clone [cmu-mocap](https://github.com/una-dinosauria/cmu-mocap) to `/tmp/k/cmu-mocap`.

- `ginger.py <head> <new head>`: the same face with red hair and freckles.
- `cast.py <models> [names]`: bodies, outfits and heads. `M15` does one body, `hM08` one head.
- `moves.py <models>`: every movement, fitted to these skeletons.
- `autos.py <models>`: the van.
- `found.py <opened> <models> [names]`: every other car, the bus and the lorry. Other people modelled them (see `models/CREDITS.md`). Fetch each one from the project named there, open it with `node open.mjs <file.gltf or .glb> <opened>/<name>`, then run this. It turns them round, takes the wheels off, sorts them into our parts, adds what's missing and thins them out (`thin.mjs`). It needs `embreex`, `trimesh` and `opencv-python` for Python, and `@gltf-transform/core`, `@gltf-transform/extensions`, `meshoptimizer` and `draco3dgltf` for Node, in `/tmp/k/gt`.

Where people sit, how high the floor is and where the steering wheel goes are in `SEAT` in `src/cars.js`.

Who wears what is in `src/cast.js`.


## Architecture prefab preview

From the repository root, run `python -m http.server 8000` and open `http://localhost:8000/tools/models/architecture-preview.html`. This page displays the 25 original prefabs from `src/architecture.js` using the project's own `Mesher` and Three.js runtime. Drag to orbit, scroll to zoom, and right-drag to pan. It is an inspection gallery only; it does not modify the live game or place assets on the Moscow map.

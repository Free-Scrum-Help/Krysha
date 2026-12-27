# Making the people and cars

These build everything in `models/`. You only need them to change how somebody looks or moves. They use the kit in `tools/street`, so copy both folders to `/tmp/k/st` first, and get the same downloads that `tools/street/README.md` lists. For the fights, also clone [cmu-mocap](https://github.com/una-dinosauria/cmu-mocap) to `/tmp/k/cmu-mocap`.

- `ginger.py <head> <new head>`: the same face with red hair and freckles.
- `cast.py <models> [names]`: bodies, outfits and heads. `M15` does one body, `hM08` one head.
- `moves.py <models>`: every movement, fitted to these skeletons.
- `autos.py <models>`: the van.
- `found.py <opened> <models> [names]`: the third-party car, bus and lorry models. `traffic.mjs`: original 1990s road and transit models; run `node tools/models/traffic.mjs` from the repository root to regenerate all eight packed `.bin` files. Other people modelled them (see `models/CREDITS.md`). Fetch each one from the project named there, open it with `node open.mjs <file.gltf or .glb> <opened>/<name>`, then run this. It turns them round, takes the wheels off, sorts them into our parts, adds what's missing and thins them out (`thin.mjs`). It needs `embreex`, `trimesh` and `opencv-python` for Python, and `@gltf-transform/core`, `@gltf-transform/extensions`, `meshoptimizer` and `draco3dgltf` for Node, in `/tmp/k/gt`.

Where people sit, how high the floor is and where the steering wheel goes are in `SEAT` in `src/cars.js`.

Who wears what is in `src/cast.js`.

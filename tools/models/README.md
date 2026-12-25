# Making the people and cars

These build everything in `models/`. You only need them to change how somebody looks or moves. They use the kit in `tools/street`, so copy both folders to `/tmp/k/st` first, and get the same downloads that `tools/street/README.md` lists. For the fights, also clone [cmu-mocap](https://github.com/una-dinosauria/cmu-mocap) to `/tmp/k/cmu-mocap`.

- `cast.py <models> [names]`: bodies, outfits and heads. `M15` does one body, `hM08` one head.
- `moves.py <models>`: every movement, fitted to these skeletons.
- `autos.py <models> [names]`: the cars, bus and lorry.

Who wears what is in `src/cast.js`.

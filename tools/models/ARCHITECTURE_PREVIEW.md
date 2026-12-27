# Architecture prefab preview

From the repository root, run:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/tools/models/architecture-preview.html`.

The page displays all 30 original prefabs from `src/architecture.js` using the project's own `Mesher` and Three.js runtime. Drag to orbit, scroll to zoom, and right-drag to pan.

This is an inspection gallery only. It does not modify the live game or place assets on the Moscow map.

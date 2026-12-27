// Moscow metro entrance pavilions for the shared model library.
// Route A assets: Mesher geometry only; no textures, external models or brand marks.
// Units are metres. Pivot is the centre of the footprint, on y=0, front faces +Z.
import { hex } from './mesher.js';

const C = {
  stone: hex('#BEB6A5'),
  light: hex('#D4CCBB'),
  dark: hex('#77766F'),
  roof: hex('#565B5A'),
  red: hex('#9D2928'),
  metal: hex('#424B4B'),
  glass: hex('#263C43'),
  warm: hex('#B28D55'),
};

const box = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// 1930s/early-1950s rotunda: compact stone drum, open south-facing entrance,
// shallow domed cap and a restrained red M marker. Always-on silhouette stays
// deliberately simple; fine geometry carries the cornice and stone articulation.
export const metroRound = {
  id: 'metro-round-prewar',
  towns: [2],
  size: [4.6, 4.5, 4.6],
  build(m, fine, solid) {
    const r = 1.72, h = 2.55;
    box(m, 'granite', 0, 0, 0, 3.75, 0.16, 3.75, C.dark);
    // Rear and side wall segments; leave the front entrance completely open.
    for (const a of [Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75,
                     Math.PI, Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
      const x = Math.sin(a) * r, z = Math.cos(a) * r;
      m.frame(x, z, a, () => box(m, 'plaster', 0, 0.16, 0, 0.72, h - 0.16, 0.18, C.stone));
    }
    // Square piers frame the opening, with a lintel above it.
    for (const x of [-1.12, 1.12]) {
      box(m, 'plaster', x, 0.16, 1.48, 0.34, h - 0.16, 0.34, C.light);
      box(m, 'granite', x, 0.16, 1.48, 0.48, 0.18, 0.48, C.dark);
    }
    box(m, 'plaster', 0, 2.32, 1.48, 2.58, 0.38, 0.34, C.light, true);
    box(m, 'plaster', 0, h, 0, 4.45, 0.28, 4.45, C.light, true);
    // A low polygonal roof crown, recognisable from a distance.
    m.lathe('roof', 0, h + 0.14, 0,
      [[0, 2.05], [0.18, 1.98], [0.42, 1.65], [0.68, 1.1], [0.9, 0.38], [0.98, 0.06]],
      { n: 12, col: C.roof });
    box(m, 'plain', 0, 4.37, 0, 0.16, 0.12, 0.16, C.warm);
    // Red metro marker, built from simple rods rather than a texture/sign atlas.
    m.rod('paint', [[-0.42, 3.38, 1.68], [-0.28, 3.86, 1.68], [0, 3.52, 1.68],
                    [0.28, 3.86, 1.68], [0.42, 3.38, 1.68]], 0.055, { col: C.red });
    fine.box('plaster', 0, 2.72, 1.69, 1.22, 0.055, 0.045, { col: C.light });
    for (const x of [-1.12, 1.12]) {
      fine.box('plaster', x, 2.48, 1.68, 0.42, 0.08, 0.08, { col: C.warm, under: true });
    }
    // Stone joints and a slim inner door reveal.
    for (const z of [-0.95, -0.25, 0.45]) {
      fine.box('plaster', 0, 1.05, z, 2.55, 0.035, 0.025, { col: C.light });
    }
    fine.box('dry', 0, 0.16, 1.57, 1.45, 1.95, 0.025, { col: [0.035, 0.035, 0.032] });
    // Collision follows the wall segments; keep the entrance clear.
    solid(-1.12, 1.48, 0.36, 0.36, h, 'post');
    solid(1.12, 1.48, 0.36, 0.36, h, 'post');
    solid(0, -1.72, 3.45, 0.22, h);
    solid(-1.58, 0, 0.22, 3.15, h);
    solid(1.58, 0, 0.22, 3.15, h);
  },
};

// 1950s Stalin-era pavilion: formal portico, six stone columns and a heavy
// entablature. The centre remains walkable; collision is split around the door.
export const metroStalin = {
  id: 'metro-stalin-portico',
  towns: [2],
  size: [5.4, 4.4, 3.8],
  build(m, fine, solid) {
    const w = 4.9, d = 3.2, h = 3.25;
    box(m, 'granite', 0, 0, 0, 5.15, 0.16, 3.55, C.dark);
    // Shallow rear enclosure and side returns.
    box(m, 'plaster', 0, 0.16, -1.38, w, h - 0.16, 0.28, C.stone);
    for (const x of [-2.32, 2.32]) box(m, 'plaster', x, 0.16, -0.15, 0.26, h - 0.16, 2.65, C.stone);
    // Six columns are deliberately outside the clear central passage.
    for (const x of [-1.95, -1.17, -0.39, 0.39, 1.17, 1.95]) {
      m.tube('plaster', x, 0.16, 1.05, 0.19, 0.17, 2.78, { n: 8, col: C.light });
      box(m, 'plaster', x, 0.16, 1.05, 0.48, 0.18, 0.48, C.light);
      box(m, 'plaster', x, 2.78, 1.05, 0.48, 0.2, 0.48, C.light, true);
    }
    box(m, 'plaster', 0, 3.0, 0.72, 5.35, 0.48, 2.45, C.light, true);
    box(m, 'plaster', 0, 3.48, 0.72, 5.45, 0.18, 2.55, C.stone, true);
    // Low profile roof, underside included for views from below.
    box(m, 'roof', 0, 3.66, -0.05, 5.4, 0.42, 3.75, C.roof, true);
    // Simplified raised M emblem on the front fascia.
    m.rod('paint', [[-0.38, 3.05, 1.98], [-0.24, 3.43, 1.98], [0, 3.15, 1.98],
                    [0.24, 3.43, 1.98], [0.38, 3.05, 1.98]], 0.045, { col: C.red });
    fine.box('plaster', 0, 2.83, 1.99, 1.22, 0.045, 0.035, { col: C.warm });
    // Fine capital rings and base collars.
    for (const x of [-1.95, -1.17, -0.39, 0.39, 1.17, 1.95]) {
      fine.tube('plaster', x, 0.28, 1.05, 0.235, 0.235, 0.09, { n: 8, col: C.warm });
      fine.tube('plaster', x, 2.76, 1.05, 0.235, 0.235, 0.1, { n: 8, col: C.warm });
    }
    for (const y of [0.68, 1.35, 2.02]) {
      fine.box('plaster', 0, y, -1.22, 4.45, 0.025, 0.025, { col: C.light });
    }
    // Do not block the central portico.
    solid(-2.32, -0.15, 0.28, 2.65, h);
    solid(2.32, -0.15, 0.28, 2.65, h);
    solid(0, -1.38, w, 0.28, h);
    for (const x of [-1.95, -1.17, -0.39, 0.39, 1.17, 1.95]) solid(x, 1.05, 0.24, 0.24, 3.0, 'post');
  },
};

// 1970s glass-and-steel pavilion: flat roof, slim frame, glazed sides and
// an open street-facing entrance. The always-on pass carries the silhouette;
// close-up glazing and mullions are added only in fine.
export const metroGlass = {
  id: 'metro-glass-1970s',
  towns: [2],
  size: [4.8, 3.25, 3.8],
  build(m, fine, solid) {
    const w = 4.35, d = 3.25, h = 2.72, t = 0.09;
    box(m, 'granite', 0, 0, 0, 4.6, 0.14, 3.5, C.dark);
    // Back wall and short side returns leave the full front open.
    box(m, 'paint', 0, 0.14, -d / 2, w, h - 0.14, t, C.metal);
    for (const x of [-w / 2, w / 2]) {
      box(m, 'paint', x, 0.14, 0, t, h - 0.14, d, C.metal);
      box(m, 'paint', x, 0.14, d / 2 - 0.48, t, h - 0.14, 0.96, C.metal);
      box(m, 'paint', x, 0.14, -d / 2 + 0.48, t, h - 0.14, 0.96, C.metal);
    }
    // Roof and continuous fascia.
    box(m, 'paint', 0, h, 0, 4.8, 0.2, 3.8, C.roof, true);
    box(m, 'paint', 0, h - 0.18, d / 2 - 0.05, 4.75, 0.22, 0.12, C.metal, true);
    // Dark glass blocks are the readable distance silhouette; clear glazing
    // and narrow divisions are reserved for the near pass.
    box(m, 'plain', 0, 0.22, -d / 2 + 0.06, 3.95, 2.28, 0.025, C.glass);
    for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) {
      box(m, 'plain', x, 0.22, -0.12, 0.025, 2.28, 2.55, C.glass);
    }
    for (const x of [-1.95, 1.95]) box(m, 'paint', x, 0.14, 1.18, 0.12, h - 0.14, 0.12, C.metal);
    fine.quad('plain', [-1.9, 0.32, -1.56], [1.9, 0.32, -1.56], [1.9, 2.48, -1.56], [-1.9, 2.48, -1.56]);
    fine.quad('plain', [-2.12, 0.32, -1.18], [-2.12, 0.32, 1.12], [-2.12, 2.48, 1.12], [-2.12, 2.48, -1.18]);
    fine.quad('plain', [2.12, 0.32, 1.12], [2.12, 0.32, -1.18], [2.12, 2.48, -1.18], [2.12, 2.48, 1.12]);
    // Aluminium mullions, handles and roof lip.
    for (const x of [-1.32, -0.66, 0, 0.66, 1.32]) {
      fine.box('steel', x, 0.24, -1.53, 0.035, 2.25, 0.055, { col: C.light });
      fine.box('steel', x, 0.24, 1.18, 0.035, 2.25, 0.055, { col: C.light });
    }
    for (const x of [-2.12, 2.12]) {
      fine.box('steel', x, 0.24, 0, 0.055, 2.25, 0.045, { col: C.light });
    }
    fine.box('steel', 0, 2.56, 1.62, 4.45, 0.035, 0.035, { col: C.light });
    fine.box('plain', 0, 2.18, 1.48, 0.48, 0.08, 0.035, { col: [0.95, 0.76, 0.42] });
    // Collision is only the rear and side glazing; front is open.
    solid(0, -1.62, w, 0.12, h);
    solid(-2.17, 0, 0.12, d, h);
    solid(2.17, 0, 0.12, d, h);
  },
};

export const metroPavilions = [metroRound, metroStalin, metroGlass];

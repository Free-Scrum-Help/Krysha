// Moscow metro pavilions, rebuilt to the measured developer specification.
// Real-world scale, y=0 ground, front +Z. Keep this group independent for review.
import { hex } from './mesher.js';

const C = {
  stone: hex('#BEB6A5'), pale: hex('#D4CCBB'), dark: hex('#77766F'),
  roof: hex('#565B5A'), red: hex('#9D2928'), metal: hex('#424B4B'),
  warm: hex('#B28D55'), glass: hex('#263C43'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// Pre-war rotunda. A broad stone drum and domed crown, not a small street shelter.
export const metroRound = {
  id: 'metro-round-prewar',
  towns: [2],
  size: [12, 7.3, 12],
  budget: [1500, 6000],
  build(m, fine, solid) {
    const r = 4.85, wallH = 5.0;
    b(m, 'granite', 0, 0, 0, 12, 0.2, 12, C.dark);
    // Faceted circular wall. Leave a 2.6 m clear entrance facing +Z.
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.42) continue;
      const x = Math.sin(a) * r, z = Math.cos(a) * r;
      m.frame(x, z, a, () => b(m, 'plaster', 0, 0.2, 0, 1.58, wallH, 0.62, C.stone));
    }
    // Entrance piers and lintel. The opening remains wide enough to walk through.
    for (const x of [-1.62, 1.62]) {
      b(m, 'plaster', x, 0.2, 4.85, 0.62, 5.0, 0.62, C.pale);
      b(m, 'granite', x, 0.2, 4.85, 0.82, 0.22, 0.82, C.dark);
      fine.box('plaster', x, 4.95, 5.18, 0.78, 0.12, 0.12, { col: C.warm, under: true });
    }
    b(m, 'plaster', 0, 4.9, 4.85, 3.55, 0.6, 0.62, C.pale, true);
    // Continuous cornice and shallow dome.
    b(m, 'granite', 0, 5.2, 0, 10.2, 0.28, 10.2, C.pale, true);
    m.lathe('roof', 0, 5.42, 0,
      [[0, 5.45], [0.16, 5.35], [0.42, 4.95], [0.78, 4.15], [1.12, 3.05], [1.48, 1.7], [1.82, 0.12]],
      { n: 24, col: C.roof });
    // Metro M sits on the front fascia, with no floating cap or loose bars.
    m.rod('paint', [[-0.52, 5.05, 5.22], [-0.34, 5.68, 5.22], [0, 5.22, 5.22],
                    [0.34, 5.68, 5.22], [0.52, 5.05, 5.22]], 0.075, { col: C.red, n: 6 });
    fine.box('plaster', 0, 4.98, 5.24, 1.55, 0.055, 0.035, { col: C.pale });
    // Glazed double doors are set behind the entrance line; no waist-height bars.
    for (const x of [-0.56, 0.56]) {
      fine.quad('clear', [x - 0.52, 0.28, 4.45], [x + 0.52, 0.28, 4.45],
        [x + 0.52, 2.82, 4.45], [x - 0.52, 2.82, 4.45]);
      fine.box('steel', x + 0.38, 0.3, 4.48, 0.035, 2.5, 0.04, { col: C.warm });
      fine.box('steel', x + 0.28, 1.45, 4.5, 0.035, 0.16, 0.04, { col: C.warm });
    }
    for (const y of [1.15, 2.2, 3.25]) {
      fine.box('plaster', 0, y, 5.18, 2.55, 0.035, 0.025, { col: C.pale });
    }
    // Collision: side/rear wall runs and front piers, with the entrance left open.
    solid(0, -4.85, 9.8, 0.65, 5.3);
    solid(-4.85, 0, 0.65, 9.7, 5.3);
    solid(4.85, 0, 0.65, 9.7, 5.3);
    solid(-2.0, 4.85, 1.0, 0.65, 5.3);
    solid(2.0, 4.85, 1.0, 0.65, 5.3);
  },
};

// Stalin-era portico. Six columns, a deep entrance and a visible glazed door set.
export const metroStalin = {
  id: 'metro-stalin-portico',
  towns: [2],
  size: [16, 8.6, 10.8],
  budget: [1500, 6000],
  build(m, fine, solid) {
    const h = 7.1;
    b(m, 'granite', 0, 0, 0, 16, 0.22, 10.6, C.dark);
    // Rear enclosure and short side returns.
    b(m, 'plaster', 0, 0.22, -4.75, 14.7, h - 0.22, 0.42, C.stone);
    for (const x of [-7.2, 7.2]) b(m, 'plaster', x, 0.22, -1.95, 0.42, h - 0.22, 5.6, C.stone);
    // Six substantial columns; central clear passage is 2.7 m wide.
    const xs = [-6.1, -3.75, -1.6, 1.6, 3.75, 6.1];
    for (const x of xs) {
      m.tube('plaster', x, 0.22, 3.45, 0.31, 0.28, 6.75, { n: 12, col: C.pale });
      b(m, 'granite', x, 0.22, 3.45, 0.82, 0.24, 0.82, C.pale);
      b(m, 'plaster', x, 6.75, 3.45, 0.82, 0.34, 0.82, C.pale, true);
      fine.tube('gold', x, 0.48, 3.45, 0.37, 0.37, 0.12, { n: 12, col: C.warm });
      fine.tube('gold', x, 6.72, 3.45, 0.37, 0.37, 0.12, { n: 12, col: C.warm });
    }
    b(m, 'plaster', 0, 7.0, 2.05, 15.6, 0.58, 3.25, C.pale, true);
    b(m, 'granite', 0, 7.58, 2.05, 15.8, 0.2, 3.35, C.stone, true);
    b(m, 'roof', 0, 7.78, 0, 16, 0.82, 10.8, C.roof, true);
    // Raised M emblem is fixed to the fascia.
    m.rod('paint', [[-0.58, 7.35, 3.72], [-0.38, 8.0, 3.72], [0, 7.54, 3.72],
                    [0.38, 8.0, 3.72], [0.58, 7.35, 3.72]], 0.075, { col: C.red, n: 6 });
    // Double glass doors behind the columns. No collision across the entrance.
    for (const x of [-0.55, 0.55]) {
      fine.quad('clear', [x - 0.52, 0.28, 2.15], [x + 0.52, 0.28, 2.15],
        [x + 0.52, 2.9, 2.15], [x - 0.52, 2.9, 2.15]);
      fine.box('steel', x + 0.38, 0.3, 2.18, 0.035, 2.55, 0.04, { col: C.warm });
      fine.box('steel', x + 0.28, 1.55, 2.2, 0.035, 0.16, 0.04, { col: C.warm });
    }
    // Cornice bands and restrained stone joints.
    for (const y of [0.9, 1.8, 2.7, 3.6, 4.5, 5.4]) {
      fine.box('plaster', 0, y, -4.5, 13.6, 0.035, 0.025, { col: C.pale });
    }
    // Collision on the rear, returns and columns only; keep a 2.7 m route open.
    solid(0, -4.75, 14.7, 0.42, h);
    solid(-7.2, -1.95, 0.42, 5.6, h);
    solid(7.2, -1.95, 0.42, 5.6, h);
    for (const x of xs) solid(x, 3.45, 0.55, 0.55, h, 'post');
  },
};

// 1970s glass pavilion. Glazing is the wall; steel is only a narrow supporting frame.
export const metroGlass = {
  id: 'metro-glass-1970s',
  towns: [2],
  size: [12, 6.13, 9],
  budget: [1500, 6000],
  build(m, fine, solid) {
    const w = 11.4, d = 8.4, h = 5.75, t = 0.1;
    b(m, 'granite', 0, 0, 0, 12, 0.18, 9, C.dark);
    // Rear and side glazing, with steel mullions rather than opaque metal sheets.
    b(m, 'window', 0, 0.18, -d / 2, w, h - 0.18, t, C.glass);
    for (const x of [-w / 2, w / 2]) {
      b(m, 'window', x, 0.18, 0, t, h - 0.18, d, C.glass);
      for (const z of [-3.0, -1.0, 1.0, 3.0]) {
        fine.box('steel', x, 0.2, z, 0.08, h - 0.22, 0.08, { col: C.metal });
      }
    }
    for (const x of [-4.5, -2.25, 0, 2.25, 4.5]) {
      fine.box('steel', x, 0.2, -4.12, 0.08, h - 0.22, 0.08, { col: C.metal });
    }
    // Short front returns frame a 2.4 m entrance.
    for (const x of [-5.45, 5.45]) {
      b(m, 'window', x, 0.18, 3.8, t, h - 0.18, 0.8, C.glass);
      b(m, 'steel', x, 0.18, 4.0, 0.12, h - 0.18, 0.12, C.metal);
    }
    // Roof canopy and its underside.
    b(m, 'steel', 0, h, 0, 12, 0.38, 9, C.roof, true);
    b(m, 'steel', 0, h - 0.28, 4.35, 11.8, 0.24, 0.12, C.metal, true);
    // Transparent double doors, set behind the front opening.
    for (const x of [-0.62, 0.62]) {
      fine.quad('clear', [x - 0.58, 0.25, 3.75], [x + 0.58, 0.25, 3.75],
        [x + 0.58, 2.75, 3.75], [x - 0.58, 2.75, 3.75]);
      fine.box('steel', x + 0.48, 0.28, 3.78, 0.035, 2.42, 0.04, { col: C.warm });
    }
    for (const y of [1.4, 2.7, 4.0]) {
      fine.box('steel', 0, y, -4.08, 10.9, 0.045, 0.04, { col: C.pale });
    }
    // Collision follows the glass walls and leaves the entrance open.
    solid(0, -4.2, 11.4, 0.12, h);
    solid(-5.7, 0, 0.12, 8.4, h);
    solid(5.7, 0, 0.12, 8.4, h);
    solid(-5.45, 3.8, 0.12, 0.8, h);
    solid(5.45, 3.8, 0.12, 0.8, h);
  },
};

export const metroPavilions = [metroRound, metroStalin, metroGlass];

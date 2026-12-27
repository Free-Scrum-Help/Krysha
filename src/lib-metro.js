// Moscow metro pavilions, rebuilt to the measured developer specification.
// Real-world scale, y=0 ground, front +Z. Keep this group independent for review.
import { hex } from './mesher.js';

const C = {
  stone: hex('#BEB6A5'), pale: hex('#D4CCBB'), dark: hex('#77766F'),
  roof: hex('#565B5A'), red: hex('#9D2928'), metal: hex('#424B4B'),
  warm: hex('#B28D55'), glass: hex('#263C43'),
  timber: hex('#6E4B2E'), alloy: hex('#A3A9A6'),
  lit: [0.9, 0.03, 0.02], // for `neon`, so the M is still red at night
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// The red M stands on the front edge of the roof and lights up at night. `x`, `y`, `z` is the middle of its feet.
const letterM = (m, y, z, h) => { const w = h * 0.52; m.rod('neon', [[-w, y, z], [-w * 0.62, y + h, z], [0, y + h * 0.3, z], [w * 0.62, y + h, z], [w, y, z]], h * 0.075, { col: C.lit, n: 6 }); };
// A pair of shut doors with their backs to a wall at `z`, a frame round them and a light over the top
const doors = (m, fine, y, z, w, h, key = 'wood', col = C.timber) => {
  for (const s of [-1, 1]) {
    b(m, 'window', s * w * 0.25, y, z + 0.05, w * 0.5 - 0.05, h, 0.06, C.glass); b(m, 'paint', s * (w / 2 + 0.06), y, z + 0.06, 0.16, h + 0.16, 0.14, C.metal);
    fine.box(key, s * 0.06, y, z + 0.085, 0.09, h, 0.05, { col }); fine.box(key, s * (w / 2 - 0.05), y, z + 0.085, 0.09, h, 0.05, { col }); fine.box(key, s * w * 0.25, y, z + 0.085, w * 0.5 - 0.05, 0.6, 0.045, { col }); fine.box('gold', s * 0.17, y + 0.95, z + 0.1, 0.17, 0.05, 0.07, { under: true });
  }
  b(m, 'paint', 0, y + h, z + 0.06, w + 0.1, 0.16, 0.14, C.metal, true); b(m, 'lamp', 0, y + h + 0.18, z + 0.05, w * 0.7, 0.1, 0.1, C.pale, true);
};

// Pre-war rotunda: a round stone drum with tall windows, a round cornice and a low dome. The doors are shut, so it's solid.
export const metroRound = {
  id: 'metro-round-prewar', towns: [2], size: [12, 6.96, 12], budget: [1500, 6000],
  build(m, fine, solid) {
    const r = 4.85, H = 5.0;
    m.lathe('granite', 0, 0, 0, [[0, 6], [0.2, 6], [0.201, 5.98], [0.201, 0.05]], { n: 28, col: C.dark });
    for (let i = 1; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r, side = i > 1 && i < 19;
      m.frame(x, z, a, () => {
        b(m, 'plaster', 0, 0.2, 0, 1.66, H, 0.62, C.stone);
        if (side && i % 2 === 0) { b(m, 'window', 0, 1.35, 0.32, 0.8, 2.7, 0.03, C.glass); b(m, 'plaster', 0, 1.17, 0.36, 1.1, 0.18, 0.16, C.pale, true); }
      });
      if (side && i % 2 === 0) for (const [dx, w, y, h] of [[-0.46, 0.12, 1.35, 2.7], [0.46, 0.12, 1.35, 2.7], [0, 1.04, 4.05, 0.14], [0, 0.05, 1.35, 2.7]]) { const c = Math.cos(a), k = Math.sin(a), o = 0.36; fine.box('plaster', x + dx * c + o * k, y, z - dx * k + o * c, w, h, 0.09, { col: C.pale, turn: a, under: true }); }
    }
    // The way in: a square porch pushed a little way out of the drum
    b(m, 'plaster', 0, 0.2, 4.75, 3.9, H, 0.8, C.stone); for (const x of [-1.72, 1.72]) { b(m, 'plaster', x, 0.2, 5.2, 0.5, H - 0.3, 0.3, C.pale); b(m, 'granite', x, 0.2, 5.2, 0.66, 0.3, 0.46, C.dark); }
    b(m, 'plaster', 0, 4.55, 5.2, 4.1, 0.45, 0.42, C.pale, true); doors(m, fine, 0.2, 5.15, 2.3, 2.7);
    b(m, 'window', 0, 3.35, 5.17, 2.3, 0.95, 0.04, C.glass); for (const x of [-0.58, 0, 0.58]) fine.box('steel', x, 3.35, 5.2, 0.05, 0.95, 0.05, { col: C.warm });
    // Cornice and dome
    m.lathe('granite', 0, 5.2, 0, [[-0.02, 0.05], [-0.02, 5.6], [0, 5.62], [0.26, 5.62], [0.3, 5.55], [0.3, 5.2]], { n: 28, col: C.pale });
    m.lathe('roof', 0, 5.48, 0, [[0, 5.3], [0.2, 5.2], [0.5, 4.75], [0.85, 3.95], [1.15, 2.9], [1.38, 1.6], [1.48, 0.1]], { n: 28, col: C.roof });
    letterM(m, 5.48, 5.4, 1.2);
    // Five boxes across each other come close to a circle, and there's one more for the porch
    for (const t of [15, 30, 45, 60, 75]) solid(0, 0, 11 * Math.cos((t * Math.PI) / 180), 11 * Math.sin((t * Math.PI) / 180), 5.4); solid(0, 4.95, 4, 1, 5.2);
  },
};

// Stalin-era pavilion: six columns in front of a tall stone hall, with doors in the middle and windows all round.
export const metroStalin = {
  id: 'metro-stalin-portico', towns: [2], size: [16, 8.28, 10.6], budget: [1500, 6000],
  build(m, fine, solid) {
    const top = 7.0, front = 0.9;
    b(m, 'granite', 0, 0, 0, 16, 0.22, 10.6, C.dark);
    b(m, 'plaster', 0, 0.22, -2.05, 14.8, top, 5.9, C.stone); b(m, 'granite', 0, 0.22, -2.05, 15, 0.7, 6.1, C.dark);
    // Tall windows, each on a sill: beside the doors, down the sides and along the back
    const tall = (x, z, turn) => m.frame(x, z, turn, () => { b(m, 'window', 0, 1.6, 0.02, 1.2, 3.6, 0.04, C.glass); b(m, 'plaster', 0, 1.4, 0.08, 1.6, 0.2, 0.22, C.pale, true); b(m, 'plaster', 0, 5.2, 0.06, 1.6, 0.24, 0.16, C.pale, true); });
    const bars = (x, z, turn) => { const c = Math.cos(turn), k = Math.sin(turn); for (const [dx, w, y, h] of [[-0.68, 0.16, 1.6, 3.6], [0.68, 0.16, 1.6, 3.6], [0, 0.06, 1.6, 3.6], [0, 1.2, 2.75, 0.06], [0, 1.2, 3.95, 0.06]]) fine.box('plaster', x + dx * c + 0.05 * k, y, z - dx * k + 0.05 * c, w, h, 0.1, { col: C.pale, turn, under: true }); };
    for (const [x, z, t] of [[-5.1, front, 0], [-2.7, front, 0], [2.7, front, 0], [5.1, front, 0], [-5.6, -5, Math.PI], [-2.8, -5, Math.PI], [0, -5, Math.PI], [2.8, -5, Math.PI], [5.6, -5, Math.PI], [7.4, -0.6, Math.PI / 2], [7.4, -3.4, Math.PI / 2], [-7.4, -0.6, -Math.PI / 2], [-7.4, -3.4, -Math.PI / 2]]) { tall(x, z, t); bars(x, z, t); }
    doors(m, fine, 0.22, front, 2.4, 3.0);
    // Six columns, with the middle pair further apart
    for (const x of [-6.1, -3.75, -1.6, 1.6, 3.75, 6.1]) {
      m.tube('plaster', x, 0.22, 3.2, 0.33, 0.28, 6.55, { n: 14, col: C.pale }); b(m, 'granite', x, 0.22, 3.2, 0.82, 0.24, 0.82, C.pale); b(m, 'plaster', x, 6.72, 3.2, 0.82, 0.3, 0.82, C.pale, true);
      for (const y of [0.46, 6.6]) fine.tube('gold', x, y, 3.2, 0.37, 0.37, 0.12, { n: 14 });
    }
    // One deep band all round, then the roof
    b(m, 'plaster', 0, top, -0.68, 15.4, 0.62, 8.74, C.pale, true); b(m, 'granite', 0, 7.62, -0.68, 15.9, 0.2, 9.24, C.stone, true); b(m, 'roof', 0, 7.82, -0.68, 15.3, 0.46, 8.6, C.roof);
    for (let x = -7.3; x <= 7.3; x += 0.73) fine.box('plaster', x, 7.48, 3.75, 0.3, 0.14, 0.12, { col: C.pale, under: true });
    m.rod('neon', [[-0.6, 6.98, 3.78], [-0.38, 7.95, 3.98], [0, 7.32, 3.88], [0.38, 7.95, 3.98], [0.6, 6.98, 3.78]], 0.08, { col: C.lit, n: 6 });
    solid(0, -2.05, 15, 6.1, 7.6); for (const x of [-6.1, -3.75, -1.6, 1.6, 3.75, 6.1]) solid(x, 3.2, 0.8, 0.8, 7, 'post');
  },
};

// 1970s glass pavilion: glass on all four sides in a steel grid, under a flat roof. The grid's drawn from far off too, or it's only a dark block.
export const metroGlass = {
  id: 'metro-glass-1970s', towns: [2], size: [12, 7.17, 9.05], budget: [1500, 6000],
  build(m, fine, solid) {
    const w = 11.4, d = 8.4, h = 5.6, y0 = 0.18, H = h - y0, post = (x, z) => b(m, 'plain', x, y0, z, 0.14, H, 0.14, C.alloy);
    b(m, 'granite', 0, 0, 0, 12, 0.18, 9, C.dark);
    b(m, 'window', 0, y0, 0, w, H, d, C.glass);
    for (const x of [-5.7, -4.25, -2.8, -1.35, 1.35, 2.8, 4.25, 5.7]) for (const z of [-d / 2, d / 2]) post(x, z); post(0, -d / 2); for (const z of [-2.1, 0, 2.1]) for (const x of [-w / 2, w / 2]) post(x, z);
    for (const y of [0.95, 3.15]) { b(m, 'steel', 0, y, -d / 2, w, 0.1, 0.12, C.alloy, true); for (const x of [-w / 2, w / 2]) b(m, 'steel', x, y, 0, 0.12, 0.1, d, C.alloy, true); for (const s of [-1, 1]) b(m, 'steel', s * 3.525, y, d / 2, 4.35, 0.1, 0.12, C.alloy, true); }
    doors(m, fine, y0, d / 2, 2.5, 2.6, 'plain', C.alloy); b(m, 'steel', 0, 3.15, d / 2, 2.7, 0.1, 0.12, C.alloy, true);
    b(m, 'concrete', 0, h, 0, 12, 0.42, 9, C.dark, true); fine.box('steel', 0, h + 0.1, 4.52, 11.9, 0.08, 0.05, { col: C.pale, under: true });
    // A rail along the bottom of the glass, either side of the doors. You can't see in: `window` is dark by day and lit at night
    for (const x of [-4.98, -3.53, -2.08, 2.08, 3.53, 4.98]) fine.box('plain', x, 0.5, d / 2 + 0.03, 1.3, 0.04, 0.05, { col: C.pale, under: true });
    letterM(m, 6.0, 4.35, 1.1);
    solid(0, 0, w + 0.15, d + 0.15, h + 0.4);
  },
};

export const metroPavilions = [metroRound, metroStalin, metroGlass];

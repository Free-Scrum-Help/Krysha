// Moscow post-2000 civic and commercial buildings missing from the native landmark set.
// Route A Mesher assets. These are reusable prefabs, not map placements or replacements for C.house/C.shop.
import { hex } from './mesher.js';

const M = {
  concrete: hex('#96938B'), stone: hex('#BEB5A3'), pale: hex('#D1C9B8'),
  dark: hex('#343A3D'), glass: hex('#273D46'), steel: hex('#596164'),
  blue: hex('#526A78'), red: hex('#873D34'), roof: hex('#555653'),
  warm: hex('#B29A70'), brick: hex('#945D49'), green: hex('#586B5C'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// 2000s office slab: glazed curtain-wall faces over a solid podium.
// The entrance is left open in the collision layout.
export const moscowOfficeBlock = {
  id: 'moscow-office-block-2000s', towns: [2], size: [26, 30, 24],
  build(m, fine, solid) {
    const w = 23, d = 21, h = 26, podium = 4.2;
    b(m, 'concrete', 0, 0, 0, 24.5, 0.22, 22.5, M.concrete);
    b(m, 'plaster', 0, 0.22, 0, w + 1, podium - 0.22, d + 1, M.stone);
    b(m, 'plain', 0, podium, 0, w, h - podium, d, M.glass);
    b(m, 'roof', 0, h, 0, w + 0.5, 0.32, d + 0.5, M.roof, true);
    // Recessed ground-floor entrance with two side piers and a canopy.
    b(m, 'plaster', -8.7, 0.22, 10.3, 5.6, 3.8, 0.35, M.stone);
    b(m, 'plaster', 8.7, 0.22, 10.3, 5.6, 3.8, 0.35, M.stone);
    b(m, 'steel', 0, 3.2, 10.55, 5.6, 0.18, 1.25, M.steel, true);
    b(m, 'plain', 0, 0.3, 10.22, 4.8, 2.8, 0.06, M.glass);
    // Always-visible horizontal floor bands and vertical corner mullions.
    for (let y = 5.1; y < 25; y += 3.2) {
      b(m, 'steel', 0, y, 10.56, w, 0.08, 0.08, M.steel);
      b(m, 'steel', 0, y, -10.56, w, 0.08, 0.08, M.steel);
      b(m, 'steel', 11.56, y, 0, 0.08, 0.08, d, M.steel);
      b(m, 'steel', -11.56, y, 0, 0.08, 0.08, d, M.steel);
    }
    for (const x of [-11.4, 11.4]) for (const z of [-10.4, 10.4]) b(m, 'steel', x, podium, z, 0.12, h - podium, 0.12, M.steel);
    // Near-only window divisions, kept sparse enough for the landmark budget.
    for (let floor = 0; floor < 6; floor++) {
      const y = 5.25 + floor * 3.2;
      for (let i = 0; i < 8; i++) {
        const x = -9.8 + i * 2.8;
        fine.box('steel', x, y, 10.59, 0.035, 2.45, 0.045, { col: M.pale });
        fine.box('steel', x, y, -10.59, 0.035, 2.45, 0.045, { col: M.pale });
      }
      for (let i = 0; i < 7; i++) {
        const z = -8.8 + i * 2.8;
        fine.box('steel', 11.59, y, z, 0.045, 2.45, 0.035, { col: M.pale });
        fine.box('steel', -11.59, y, z, 0.045, 2.45, 0.035, { col: M.pale });
      }
    }
    fine.box('steel', 0, 4.12, 10.72, 6.2, 0.055, 0.06, { col: M.warm });
    // Collision follows the envelope; split the front around the doorway.
    solid(0, -10.5, w, 0.3, h);
    solid(-11.35, 0, 0.3, d, h);
    solid(11.35, 0, 0.3, d, h);
    solid(-7.3, 10.5, 8.4, 0.3, h);
    solid(7.3, 10.5, 8.4, 0.3, h);
  },
};

// Broad retail centre with a high glazed concourse, deep entrance canopy and service wing.
export const moscowShoppingCentre = {
  id: 'moscow-shopping-centre-2000s', towns: [2], size: [38, 17, 29],
  build(m, fine, solid) {
    const w = 35, d = 26, h = 14.2;
    b(m, 'concrete', 0, 0, 0, 36.5, 0.2, 27.5, M.concrete);
    b(m, 'plaster', 0, 0.2, -3.2, w, h - 0.2, d - 6.4, M.stone);
    b(m, 'plain', 0, 0.2, 10.0, 30, 11.8, 0.08, M.glass);
    b(m, 'plaster', 0, 12.0, 10.0, 35.5, 1.1, 0.55, M.stone, true);
    b(m, 'roof', 0, h, -0.5, 36, 0.28, 27, M.roof, true);
    // Entrance portal and canopy; centre passage remains open.
    for (const x of [-5.0, 5.0]) b(m, 'concrete', x, 0.2, 11.0, 0.55, 6.5, 0.7, M.pale);
    b(m, 'steel', 0, 6.55, 11.5, 12.0, 0.28, 3.0, M.steel, true);
    b(m, 'plain', 0, 0.25, 10.15, 8.8, 5.8, 0.05, M.glass);
    // Service wing and roof plant boxes.
    b(m, 'plaster', 0, 0.2, -11.2, 32, 3.5, 0.5, M.stone);
    for (const x of [-12, 0, 12]) b(m, 'steel', x, h + 0.28, -5.0, 3.0, 1.2, 2.4, M.steel);
    for (let i = 0; i < 12; i++) {
      const x = -14.0 + i * 2.55;
      fine.box('steel', x, 0.35, 10.08, 0.04, 10.8, 0.08, { col: M.pale });
    }
    for (const y of [3.4, 7.0, 10.6]) fine.box('steel', 0, y, 10.1, 30.0, 0.045, 0.06, { col: M.pale });
    fine.box('steel', 0, 6.8, 13.05, 12.6, 0.045, 0.045, { col: M.warm });
    solid(0, -12.9, w, 0.4, h);
    solid(-17.4, -0.5, 0.4, 24.5, h);
    solid(17.4, -0.5, 0.4, 24.5, h);
    solid(-10.0, 12.9, 14.0, 0.3, h);
    solid(10.0, 12.9, 14.0, 0.3, h);
  },
};

// Neighbourhood cinema with a tall blank marquee and a broad public entrance.
export const moscowCinema = {
  id: 'moscow-cinema-2000s', towns: [2], size: [24, 13, 21],
  build(m, fine, solid) {
    const w = 21, d = 18, h = 10.6;
    b(m, 'concrete', 0, 0, 0, 22.5, 0.18, 19.5, M.concrete);
    b(m, 'plaster', 0, 0.18, -1.0, w, h - 0.18, d - 2.0, M.stone);
    b(m, 'brick', 0, 0.18, -9.8, w, h - 0.18, 0.18, M.brick);
    b(m, 'roof', 0, h, -1.0, 21.8, 0.25, 19.0, M.roof, true);
    // Deep entrance recess.
    for (const x of [-6.4, 6.4]) b(m, 'concrete', x, 0.18, 8.1, 0.7, 5.2, 0.8, M.pale);
    b(m, 'steel', 0, 5.4, 8.3, 14.0, 0.25, 2.0, M.steel, true);
    b(m, 'plain', 0, 0.25, 8.05, 11.0, 4.8, 0.06, M.glass);
    // Marquee: blank face reserved for a future shared-sheet sign slot.
    b(m, 'steel', 0, 7.2, 9.5, 15.0, 2.0, 0.55, M.dark);
    b(m, 'plain', 0, 7.32, 9.8, 14.3, 1.55, 0.035, M.blue);
    for (const x of [-7.1, 7.1]) b(m, 'steel', x, 7.15, 9.84, 0.06, 1.8, 0.06, M.warm);
    for (let i = 0; i < 5; i++) {
      const x = -8.2 + i * 4.1;
      fine.box('steel', x, 0.45, 9.0, 0.04, 4.4, 0.05, { col: M.pale });
    }
    for (const y of [2.4, 5.0, 8.4]) fine.box('plaster', 0, y, 9.25, 18.5, 0.045, 0.05, { col: M.pale });
    // Two side poster frames, left blank pending approved artwork.
    for (const x of [-9.7, 9.7]) fine.box('steel', x, 2.0, 9.22, 1.2, 2.0, 0.08, { col: M.warm });
    solid(0, -9.8, w, 0.35, h);
    solid(-10.3, -1.0, 0.35, 17.5, h);
    solid(10.3, -1.0, 0.35, 17.5, h);
    solid(-7.4, 8.0, 6.0, 0.35, h);
    solid(7.4, 8.0, 6.0, 0.35, h);
  },
};

// Mid-rise hotel with a stepped entrance, repeated balcony bays and roof plant.
export const moscowHotel = {
  id: 'moscow-hotel-2000s', towns: [2], size: [23, 24, 21.6],
  build(m, fine, solid) {
    const w = 20, d = 18, h = 21.5;
    b(m, 'concrete', 0, 0, 0, 21.5, 0.18, 19.5, M.concrete);
    b(m, 'plaster', 0, 0.18, 0, w, h - 0.18, d, M.stone);
    b(m, 'roof', 0, h, 0, 20.8, 0.3, 18.8, M.roof, true);
    // Repeated window bays and balcony slabs on the street face.
    for (let floor = 0; floor < 6; floor++) {
      const y = 3.0 + floor * 2.9;
      for (let i = 0; i < 6; i++) {
        const x = -8.0 + i * 3.2;
        b(m, 'plain', x, y, 9.05, 1.65, 1.65, 0.05, M.glass);
        b(m, 'concrete', x, y - 0.18, 9.35, 2.1, 0.14, 0.75, M.concrete, true);
        fine.box('steel', x, y, 9.42, 1.95, 0.035, 0.04, { col: M.pale });
        fine.box('steel', x, y, 9.42, 0.035, 0.95, 0.04, { col: M.pale });
      }
    }
    // Side wings and entrance canopy.
    b(m, 'plaster', -8.6, 0.18, 0, 2.2, h - 0.18, 18, M.pale);
    b(m, 'plaster', 8.6, 0.18, 0, 2.2, h - 0.18, 18, M.pale);
    b(m, 'steel', 0, 3.1, 9.7, 5.5, 0.22, 2.0, M.steel, true);
    b(m, 'plain', 0, 0.22, 9.12, 4.0, 2.7, 0.05, M.glass);
    for (const x of [-7.5, 7.5]) fine.box('steel', x, 0.5, 9.2, 0.05, 2.4, 0.06, { col: M.warm });
    for (const x of [-8.0, 8.0]) for (const z of [-7.0, 7.0]) solid(x, z, 2.1, 2.1, h);
    solid(0, -9.0, w, 0.3, h);
    solid(-9.9, 0, 0.3, d, h);
    solid(9.9, 0, 0.3, d, h);
    solid(-3.2, 9.0, 3.5, 0.3, h);
    solid(3.2, 9.0, 3.5, 0.3, h);
  },
};

// Gated diplomatic compound: main building, perimeter walls, vehicle gate and guard booth.
export const moscowEmbassy = {
  id: 'moscow-embassy-compound', towns: [2], size: [27, 13, 25],
  build(m, fine, solid) {
    // Main building set back behind the wall.
    b(m, 'concrete', 0, 0, -3.0, 25.5, 0.18, 22.5, M.concrete);
    b(m, 'plaster', 0, 0.18, -5.8, 17.5, 8.8, 12.5, M.pale);
    b(m, 'roof', 0, 8.98, -5.8, 18.2, 0.28, 13.2, M.roof, true);
    for (let floor = 0; floor < 3; floor++) for (let i = 0; i < 5; i++) {
      const x = -6.8 + i * 3.4, y = 1.3 + floor * 2.6;
      b(m, 'plain', x, y, 0.52, 1.15, 1.45, 0.05, M.glass);
      fine.box('steel', x, y, 0.56, 0.035, 1.45, 0.04, { col: M.warm });
    }
    // Compound perimeter, with a central vehicle and pedestrian opening to +Z.
    b(m, 'concrete', -11.9, 0.18, 2.5, 0.45, 2.5, 17.0, M.stone);
    b(m, 'concrete', 11.9, 0.18, 2.5, 0.45, 2.5, 17.0, M.stone);
    b(m, 'concrete', 0, 0.18, -6.0, 24.0, 2.5, 0.45, M.stone);
    b(m, 'concrete', -8.1, 0.18, 11.0, 7.8, 2.5, 0.45, M.stone);
    b(m, 'concrete', 8.1, 0.18, 11.0, 7.8, 2.5, 0.45, M.stone);
    // Gate piers, sliding gate leaves and guard booth.
    for (const x of [-4.2, 4.2]) {
      b(m, 'brick', x, 0.18, 11.0, 0.75, 3.0, 0.75, M.brick);
      b(m, 'concrete', x, 3.18, 11.0, 1.0, 0.18, 1.0, M.pale, true);
      solid(x, 11.0, 0.8, 0.8, 3.5);
    }
    for (let x = -3.4; x <= 3.4; x += 0.28) b(m, 'steel', x, 0.18, 11.0, 0.045, 2.2, 0.08, M.steel);
    b(m, 'steel', 0, 0.18, 11.0, 7.0, 0.08, 0.1, M.steel);
    b(m, 'plaster', 8.2, 0.18, 7.4, 3.2, 2.75, 3.0, M.stone);
    b(m, 'roof', 8.2, 2.93, 7.4, 3.35, 0.18, 3.15, M.roof, true);
    b(m, 'plain', 8.2, 1.1, 8.93, 1.4, 1.15, 0.05, M.glass);
    fine.box('steel', 8.2, 1.1, 8.98, 1.48, 1.22, 0.04, { col: M.warm });
    solid(-11.9, 2.5, 0.5, 17.0, 2.8);
    solid(11.9, 2.5, 0.5, 17.0, 2.8);
    solid(0, -6.0, 24.0, 0.5, 2.8);
    solid(-8.1, 11.0, 7.8, 0.5, 2.8);
    solid(8.1, 11.0, 7.8, 0.5, 2.8);
    solid(8.2, 7.4, 3.2, 3.0, 3.0);
    solid(0, 11.0, 7.0, 0.12, 2.4);
  },
};

// Small Orthodox parish church with a single drum and onion dome. Cross is generic,
// without denomination-specific inscriptions or real-world institutional marks.
export const moscowSmallChurch = {
  id: 'moscow-small-church', towns: [2], size: [15, 17, 15],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 13.5, 0.18, 13.5, M.concrete);
    b(m, 'plaster', 0, 0.18, -0.3, 10.5, 7.0, 10.5, M.pale);
    // Four roof slopes meet at a short ridge, avoiding a hidden solid pyramid.
    const e = 5.3, zf = 5.0, peak = [0, 9.4, -0.3];
    m.quad('roof', [-e, 7.18, zf], [e, 7.18, zf], peak, peak, undefined, M.roof);
    m.quad('roof', [e, 7.18, -5.6], [-e, 7.18, -5.6], peak, peak, undefined, M.roof);
    m.quad('roof', [e, 7.18, zf], [e, 7.18, -5.6], peak, peak, undefined, M.roof);
    m.quad('roof', [-e, 7.18, -5.6], [-e, 7.18, zf], peak, peak, undefined, M.roof);
    b(m, 'plaster', 0, 7.2, -0.3, 3.6, 2.4, 3.6, M.pale);
    m.lathe('roof', 0, 9.55, -0.3, [[0, 1.5], [0.2, 1.7], [0.65, 1.6], [1.1, 1.2], [1.45, 0.7], [1.72, 0.2], [1.78, 0.05]], { n: 14, col: M.red });
    m.rod('steel', [[0, 11.3, -0.3], [0, 12.6, -0.3]], 0.035, { col: M.warm });
    m.rod('steel', [[-0.32, 11.85, -0.3], [0.32, 11.85, -0.3]], 0.035, { col: M.warm });
    // Entrance porch facing +Z.
    for (const x of [-1.6, 1.6]) m.tube('plaster', x, 0.18, 5.0, 0.17, 0.14, 3.1, { n: 8, col: M.pale });
    b(m, 'roof', 0, 3.25, 5.15, 4.4, 0.25, 2.0, M.roof, true);
    b(m, 'planks', 0, 0.18, 5.35, 1.8, 2.1, 0.1, M.red);
    for (const x of [-3.4, 3.4]) {
      b(m, 'plain', x, 3.0, 5.02, 0.85, 1.1, 0.05, M.glass);
      fine.box('steel', x, 3.0, 5.07, 0.045, 1.1, 0.04, { col: M.warm });
    }
    fine.box('plaster', 0, 6.4, 5.28, 6.4, 0.08, 0.08, { col: M.warm });
    solid(0, -5.55, 10.5, 0.25, 7.3);
    solid(-5.15, -0.3, 0.25, 10.5, 7.3);
    solid(5.15, -0.3, 0.25, 10.5, 7.3);
    solid(-3.0, 5.0, 3.8, 0.25, 7.3);
    solid(3.0, 5.0, 3.8, 0.25, 7.3);
  },
};

// Generic construction tower crane: mast, braced jib, counter-jib and hook.
// It is a reusable silhouette; no worker-access platforms are implied.
export const moscowConstructionCrane = {
  id: 'moscow-construction-crane', towns: [2], size: [28, 25, 5.5],
  build(m, fine, solid) {
    const mastH = 19.0, mastX = -4.0, mastZ = 0;
    b(m, 'concrete', mastX, 0, mastZ, 4.4, 0.65, 4.4, M.concrete);
    b(m, 'steel', mastX, 0.65, mastZ, 1.0, mastH, 1.0, M.steel);
    for (let y = 1.1; y < mastH - 0.5; y += 2.2) {
      for (const s of [-1, 1]) {
        m.rod('steel', [[mastX - 0.5, y, mastZ + s * 0.5], [mastX + 0.5, y + 2.2, mastZ + s * 0.5]], 0.035, { col: M.warm, n: 5 });
        m.rod('steel', [[mastX + 0.5, y, mastZ + s * 0.5], [mastX - 0.5, y + 2.2, mastZ + s * 0.5]], 0.035, { col: M.warm, n: 5 });
      }
    }
    // Slewing platform and operator cabin.
    b(m, 'steel', mastX, mastH + 0.65, mastZ, 3.2, 0.7, 2.4, M.steel);
    b(m, 'plain', mastX + 1.5, mastH + 0.1, 0, 1.5, 1.5, 1.5, M.glass);
    b(m, 'steel', mastX + 1.5, mastH + 1.6, 0, 1.8, 0.12, 1.8, M.steel, true);
    // Main jib extends to +X; counter-jib extends to -X.
    m.rod('steel', [[mastX, mastH + 1.0, 0], [mastX + 12.0, mastH + 1.0, 0]], 0.12, { col: M.steel, n: 7 });
    m.rod('steel', [[mastX, mastH + 1.0, 0], [mastX - 8.0, mastH + 1.0, 0]], 0.12, { col: M.steel, n: 7 });
    for (let x = mastX + 1.0; x <= mastX + 12.0; x += 2.0) {
      m.rod('steel', [[x, mastH + 0.35, 0], [x + 1.0, mastH + 1.0, 0], [x + 2.0, mastH + 0.35, 0]], 0.035, { col: M.warm, n: 5 });
    }
    m.rod('steel', [[mastX - 7.0, mastH + 0.35, 0], [mastX - 4.0, mastH + 1.0, 0], [mastX - 1.0, mastH + 0.35, 0]], 0.04, { col: M.warm, n: 5 });
    m.rod('steel', [[mastX + 8.0, mastH + 1.0, 0], [mastX + 8.0, mastH - 1.5, 0]], 0.025, { col: M.steel, n: 5 });
    m.rod('steel', [[mastX + 8.0, mastH - 1.5, 0], [mastX + 8.0, 1.5, 0]], 0.012, { col: M.steel, n: 4 });
    m.rod('steel', [[mastX + 8.0, 1.5, 0], [mastX + 8.0, 0.7, 0.5], [mastX + 8.0, 1.5, 0]], 0.035, { col: M.steel, n: 5 });
    fine.box('steel', mastX, mastH + 1.15, 0, 2.2, 0.06, 1.7, { col: M.warm });
    solid(mastX, mastZ, 1.2, 1.2, mastH + 2.0, 'post');
  },
};

export const moscowBuildingAssets = [
  moscowOfficeBlock, moscowShoppingCentre, moscowCinema,
  moscowHotel, moscowEmbassy, moscowSmallChurch, moscowConstructionCrane,
];

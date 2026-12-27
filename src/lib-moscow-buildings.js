// Moscow 2000s civic/commercial buildings, rebuilt after in-game review.
// Six assets only: full four-sided shells, window material, continuous building collision.
// Route A: metres, Y up, origin centred on ground, front +Z.
import { hex } from './mesher.js';

const M = {
  concrete: hex('#96938B'), stone: hex('#BEB5A3'), pale: hex('#D1C9B8'),
  dark: hex('#343A3D'), glass: hex('#273D46'), steel: hex('#596164'),
  blue: hex('#526A78'), red: hex('#873D34'), roof: hex('#555653'),
  warm: hex('#B29A70'), brick: hex('#945D49'), green: hex('#586B5C'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// A pane is one glass surface and four narrow frame strips, never a steel plate.
function pane(m, fine, face, x, y, z, w, h, col = M.glass) {
  const t = 0.045, f = 0.045;
  if (face === '+z' || face === '-z') {
    const s = face === '+z' ? 1 : -1, zz = z - s * 0.012;
    m.box('window', x, y, zz, w, h, t, { col });
    fine.box('steel', x, y, zz + s * 0.035, w + 0.08, f, 0.06, { col: M.pale });
    fine.box('steel', x, y + h - f, zz + s * 0.035, w + 0.08, f, 0.06, { col: M.pale });
    fine.box('steel', x - w / 2, y, zz + s * 0.035, f, h, 0.06, { col: M.pale });
    fine.box('steel', x + w / 2, y, zz + s * 0.035, f, h, 0.06, { col: M.pale });
  } else {
    const s = face === '+x' ? 1 : -1, xx = x - s * 0.012;
    m.box('window', xx, y, z, t, h, w, { col });
    fine.box('steel', xx + s * 0.035, y, z, 0.06, f, w + 0.08, { col: M.pale });
    fine.box('steel', xx + s * 0.035, y + h - f, z, 0.06, f, w + 0.08, { col: M.pale });
    fine.box('steel', xx + s * 0.035, y, z - w / 2, 0.06, h, f, { col: M.pale });
    fine.box('steel', xx + s * 0.035, y, z + w / 2, 0.06, h, f, { col: M.pale });
  }
}
function door(m, fine, z, width = 2.0, height = 2.25) {
  b(m, 'window', 0, 0.18, z, width, height, 0.06, M.glass);
  for (const x of [-width / 2, 0, width / 2]) {
    fine.box('steel', x, 0.18, z + 0.045, 0.045, height, 0.05, { col: M.warm });
  }
  fine.box('steel', 0, 0.18 + height - 0.045, z + 0.045, width, 0.045, 0.05, { col: M.warm });
}
function windowsOnLongSides(m, fine, z, y0, floors, bays, width, height, spacing) {
  for (let floor = 0; floor < floors; floor++) for (let i = 0; i < bays; i++) {
    const x = (i - (bays - 1) / 2) * spacing; if (z > 0 && !floor && Math.abs(x) < 2) continue; // the way in's there
    pane(m, fine, z > 0 ? '+z' : '-z', x, y0 + floor * 3.0, z, width, height);
  }
}
function windowsOnEndSides(m, fine, x, y0, floors, bays, depth, height, spacing) {
  for (let floor = 0; floor < floors; floor++) for (let i = 0; i < bays; i++) {
    const z = (i - (bays - 1) / 2) * spacing;
    pane(m, fine, x > 0 ? '+x' : '-x', x, y0 + floor * 3.0, z, depth, height);
  }
}

// Four-sided glass office tower. Windows repeat on every elevation; the collision
// is one closed building volume, so the decorative entrance cannot be walked through.
export const moscowOfficeBlock = {
  id: 'moscow-office-block-2000s', towns: [2], size: [26, 30, 24], budget: [9000, 30000],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 26, 0.2, 24, M.concrete);
    b(m, 'plaster', 0, 0.2, 0, 23.5, 29.2, 21.5, M.stone);
    b(m, 'roof', 0, 29.4, 0, 24, 0.6, 22, M.roof, true);
    for (const z of [-10.78, 10.78]) windowsOnLongSides(m, fine, z, 2.3, 8, 7, 1.65, 1.65, 3.0);
    for (const x of [-11.78, 11.78]) windowsOnEndSides(m, fine, x, 2.3, 8, 6, 1.65, 1.65, 3.0);
    // Recessed-looking entrance detail sits on the front elevation, not in front of it.
    b(m, 'plain', 0, 0.2, 10.84, 4.2, 3.86, 0.16, M.dark);
    door(m, fine, 10.94, 2.2, 2.5); for (const x of [-1.6, 1.6]) b(m, 'window', x, 0.6, 10.92, 0.8, 2.9, 0.04, M.glass);
    b(m, 'steel', 0, 4.05, 11.2, 5.4, 0.18, 1.4, M.steel, true);
    for (const y of [5.0, 8.0, 11.0, 14.0, 17.0, 20.0, 23.0, 26.0]) {
      fine.box('steel', 0, y, 10.765, 23.5, 0.07, 0.05, { col: M.steel });
      fine.box('steel', 0, y, -10.765, 23.5, 0.07, 0.05, { col: M.steel });
    }
    solid(0, 0, 23.6, 22, 30);
  },
};

// Large shopping centre with a glazed public frontage and detailed side/rear elevations.
export const moscowShoppingCentre = {
  id: 'moscow-shopping-centre-2000s', towns: [2], size: [38, 16.98, 29.7], budget: [9000, 30000],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 38, 0.2, 29, M.concrete);
    b(m, 'plaster', 0, 0.2, 0, 35, 15.9, 26, M.stone);
    b(m, 'roof', 0, 16.1, 0, 36, 0.5, 27, M.roof, true);
    // Broad front curtain wall and side/rear clerestory windows.
    for (let i = 0; i < 12; i++) pane(m, fine, '+z', -15.0 + i * 2.72, 3.2, 13.04, 2.1, 9.8, M.blue);
    for (let i = 0; i < 8; i++) {
      pane(m, fine, '-z', -12.0 + i * 3.4, 5.4, -13.04, 2.1, 2.4);
      pane(m, fine, '-z', -12.0 + i * 3.4, 10.2, -13.04, 2.1, 2.4);
    }
    for (const x of [-17.54, 17.54]) for (let i = 0; i < 6; i++) {
      pane(m, fine, x > 0 ? '+x' : '-x', x, 5.2 + (i % 2) * 4.6, -9.0 + i * 3.5, 2.4, 2.1);
    }
    // Recessed portal, flush to the glass frontage.
    b(m, 'plain', 0, 0.2, 13.1, 10.2, 6.6, 0.24, M.dark); for (const x of [-3.4, 3.4]) b(m, 'window', x, 0.5, 13.22, 2.9, 5.9, 0.04, M.glass);
    b(m, 'window', 0, 3.6, 13.22, 3.2, 2.8, 0.04, M.glass);
    door(m, fine, 13.24, 3.2, 3.0);
    b(m, 'steel', 0, 6.8, 14.1, 12.5, 0.24, 2.2, M.steel, true);
    // Roof plant is grounded on the roof, not floating above it.
    for (const x of [-12, 0, 12]) b(m, 'steel', x, 16.6, -5.0, 3.0, 0.38, 2.4, M.steel, true);
    solid(0, 0, 35, 26.7, 17);
  },
};

// Cinema with a proper four-sided mass. The marquee and poster frames are attached
// to the street wall; side and rear walls are no longer blank slabs.
export const moscowCinema = {
  id: 'moscow-cinema-2000s', towns: [2], size: [24, 11.13, 21.35], budget: [4000, 30000],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 24, 0.18, 21, M.concrete);
    b(m, 'plaster', 0, 0.18, 0, 21.5, 10.6, 18.5, M.stone);
    b(m, 'roof', 0, 10.78, 0, 22, 0.35, 19, M.roof, true);
    // Street elevation: a compact glazed entrance and a flush marquee.
    for (let i = 0; i < 7; i++) pane(m, fine, '+z', -8.5 + i * 2.83, 2.6, 9.28, 1.45, 2.0);
    b(m, 'plain', 0, 0.18, 9.32, 5.4, 2.36, 0.16, M.dark); b(m, 'steel', 0, 4.75, 10.0, 8, 0.2, 1.7, M.steel, true); for (const x of [-1.9, 1.9]) b(m, 'window', x, 0.4, 9.4, 1.4, 2.0, 0.04, M.glass);
    door(m, fine, 9.41, 2.2, 2.2);
    b(m, 'plain', 0, 7.25, 9.5, 15.0, 2.0, 0.55, M.dark, true);
    b(m, 'window', 0, 7.47, 9.79, 14.2, 1.55, 0.04, M.blue);
    for (const x of [-7.0, 7.0]) b(m, 'paint', x, 2.4, 9.31, 1.15, 2.3, 0.14, x < 0 ? M.red : M.green, true);
    // Side and rear windows on both sides, with modest blank service sections.
    for (const x of [-10.78, 10.78]) for (let i = 0; i < 4; i++) {
      pane(m, fine, x > 0 ? '+x' : '-x', x, 2.8 + (i % 2) * 3.1, -5.5 + i * 3.5, 2.3, 1.8);
    }
    for (let i = 0; i < 6; i++) pane(m, fine, '-z', -8.0 + i * 3.2, 3.4, -9.28, 1.8, 1.8);
    for (const y of [3.0, 6.2, 9.2]) {
      fine.box('steel', 0, y, 9.26, 19.0, 0.045, 0.04, { col: M.pale });
    }
    solid(0, 0, 21.5, 18.5, 11);
  },
};

// Entrance canopy to pair with the native C.house() hotel shell.
// The building itself is deliberately not duplicated here.
export const moscowHotelEntrance = {
  id: 'moscow-hotel-entrance-canopy', towns: [2], size: [6, 3.48, 2.58], budget: [500, 2500],
  build(m, fine, solid) {
    for (const x of [-2.45, 2.45]) {
      m.tube('steel', x, 0, 0.82, 0.13, 0.13, 3.18, { n: 8, col: M.steel });
      b(m, 'concrete', x, 0, 0.82, 0.38, 0.16, 0.38, M.concrete);
      fine.box('steel', x, 2.9, 0.82, 0.22, 0.08, 0.22, { col: M.warm });
      solid(x, 0.82, 0.28, 0.28, 3.2, 'post');
    }
    b(m, 'steel', 0, 3.18, 0, 6, 0.3, 2.5, M.steel, true);
    b(m, 'concrete', 0, 3.02, 1.08, 6.0, 0.16, 0.3, M.concrete, true); fine.box('lamp', 0, 3.1, 0.2, 2.4, 0.08, 0.5, { under: true });
  },
};

// Gated diplomatic compound: perimeter walls, closed vehicle gate and guard hut.
// The main building is intentionally omitted; place a native C.house() inside the compound.
export const moscowEmbassy = {
  id: 'moscow-embassy-compound', towns: [2], size: [26, 3.36, 24.2], budget: [1500, 6000],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, -0.125, 26, 0.18, 24.2, M.concrete);
    // Side and rear perimeter walls; the front opening is closed by the gate.
    b(m, 'concrete', -12.1, 0.18, 0, 0.5, 2.55, 22.5, M.stone);
    b(m, 'concrete', 12.1, 0.18, 0, 0.5, 2.55, 22.5, M.stone);
    b(m, 'concrete', 0, 0.18, -11.25, 24.7, 2.55, 0.5, M.stone);
    b(m, 'concrete', -8.0, 0.18, 11.0, 8.5, 2.55, 0.5, M.stone);
    b(m, 'concrete', 8.0, 0.18, 11.0, 8.5, 2.55, 0.5, M.stone);
    // Gate piers and caps meet the ground and front wall.
    for (const x of [-3.8, 3.8]) {
      b(m, 'brick', x, 0.18, 11.0, 0.7, 3.0, 0.7, M.brick);
      b(m, 'concrete', x, 3.18, 11.0, 0.95, 0.18, 0.95, M.pale, true);
    }
    b(m, 'steel', 0, 0.18, 11.0, 7.0, 2.25, 0.12, M.steel);
    for (let x = -3.3; x <= 3.3; x += 0.3) {
      fine.box('steel', x, 0.18, 11.08, 0.045, 2.25, 0.05, { col: M.pale });
    }
    // Guard hut inside the right-hand entrance; window and door sit on its front face.
    b(m, 'plaster', 8.2, 0.18, 7.3, 3.0, 2.65, 2.8, M.stone);
    b(m, 'roof', 8.2, 2.83, 7.3, 3.25, 0.18, 3.05, M.roof, true);
    pane(m, fine, '+z', 8.75, 1.2, 8.7, 1.4, 1.15);
    b(m, 'paint', 7.2, 0.18, 8.72, 0.8, 2.1, 0.06, M.green); fine.box('steel', 7.48, 1.15, 8.77, 0.12, 0.04, 0.05, { col: M.warm });
    solid(-12.1, 0, 0.5, 22.5, 2.8);
    solid(12.1, 0, 0.5, 22.5, 2.8);
    solid(0, -11.25, 24.7, 0.5, 2.8);
    solid(-8.0, 11.0, 8.5, 0.5, 2.8);
    solid(8.0, 11.0, 8.5, 0.5, 2.8);
    solid(0, 11.0, 7.0, 0.12, 2.5);
    solid(8.2, 7.3, 3.0, 2.8, 3.0);
  },
};

// Small Orthodox church with an apse, raised drum and larger onion dome.
// Generic architecture only; no real-world institutional marks.
export const moscowSmallChurch = {
  id: 'moscow-small-church', towns: [2], size: [15, 14.65, 15], budget: [4000, 30000],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 15, 0.18, 15, M.concrete);
    // Nave and apse are full masses; the doorway is decorative and collision remains closed.
    b(m, 'plaster', 0, 0.18, 0.6, 10.5, 7.0, 9.8, M.pale);
    m.tube('plaster', 0, 0.18, -5.0, 2.25, 2.25, 5.0, { n: 16, col: M.pale });
    // Four roof planes meet the drum; undersides are explicitly closed.
    const peak = [0, 9.2, 0.4], e = 5.3, zf = 5.5, zb = -4.3;
    m.quad('roof', [-e, 7.18, zf], [e, 7.18, zf], peak, peak, undefined, M.roof);
    m.quad('roof', [e, 7.18, zb], [-e, 7.18, zb], peak, peak, undefined, M.roof);
    m.quad('roof', [e, 7.18, zf], [e, 7.18, zb], peak, peak, undefined, M.roof);
    m.quad('roof', [-e, 7.18, zb], [-e, 7.18, zf], peak, peak, undefined, M.roof);
    m.tube('plaster', 0, 7.18, 0.4, 2.15, 2.15, 2.0, { n: 16, col: M.pale });
    m.lathe('gold', 0, 9.18, 0.4,
      [[0, 2.1], [0.4, 2.5], [0.95, 2.62], [1.5, 2.35], [2.05, 1.75], [2.55, 1.05], [3.0, 0.5], [3.4, 0.2], [3.7, 0.07]],
      { n: 24 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b(m, 'window', Math.sin(a) * 2.14, 7.75, 0.4 + Math.cos(a) * 2.14, 0.34, 1.1, 0.34, M.glass); }
    m.rod('gold', [[0, 12.75, 0.4], [0, 14.6, 0.4]], 0.055, { col: M.warm, n: 8 });
    m.rod('gold', [[-0.42, 14.0, 0.4], [0.42, 14.0, 0.4]], 0.055, { col: M.warm, n: 8 });
    m.lathe('roof', 0, 5.18, -5.0, [[0, 2.45], [0.35, 2.2], [0.8, 1.3], [1.1, 0.1]], { n: 16, col: M.roof });
    // Windows on both long sides and rear apse; frames are four thin members.
    for (const x of [-5.28, 5.28]) for (const z of [-2.5, 0.8, 3.8]) {
      pane(m, fine, x > 0 ? '+x' : '-x', x, 3.6, z, 1.2, 1.8);
    }
    pane(m, fine, '-z', 0, 2.2, -7.2, 1.0, 1.9);
    // Entrance porch faces +Z; all members touch the nave/ground.
    for (const x of [-1.5, 1.5]) m.tube('plaster', x, 0.18, 6.8, 0.16, 0.16, 3.0, { n: 8, col: M.pale });
    b(m, 'roof', 0, 3.18, 6.1, 4.2, 0.24, 2.0, M.roof, true);
    door(m, fine, 5.54, 1.8, 2.4);
    solid(0, 0.6, 10.5, 9.8, 7.3); for (const x of [-1.5, 1.5]) solid(x, 6.8, 0.34, 0.34, 3.2, 'post');
    solid(0, -5.0, 4.5, 4.5, 7.3);
  },
};

export const moscowBuildingAssets = [
  moscowOfficeBlock, moscowShoppingCentre, moscowCinema,
  moscowHotelEntrance, moscowEmbassy, moscowSmallChurch,
];

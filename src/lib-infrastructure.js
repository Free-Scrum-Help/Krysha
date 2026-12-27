// Moscow riverfront and station infrastructure, revised from in-game review.
// River wall origin is centred on its footprint. Boat origin is at river bed;
// place it at the measured bed elevation so the waterline crosses the hull.
import { hex } from './mesher.js';

const R = {
  stone: hex('#AAA69B'), pale: hex('#C4BFB1'), dark: hex('#4A4D4D'),
  steel: hex('#50595B'), wood: hex('#856746'), warm: hex('#B19A72'),
  water: hex('#384D56'), red: hex('#813B32'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// Retaining wall and coping. The final joint now terminates inside the wall ends.
export const moscowRiverEmbankment = {
  id: 'moscow-river-embankment-segment', towns: [2], size: [16.4, 2.98, 2.105],
  build(m, fine, solid) {
    const z = -0.1725;
    b(m, 'granite', 0, 0, z, 16.0, 2.65, 1.45, R.stone);
    b(m, 'granite', 0, 2.65, z, 16.4, 0.28, 1.72, R.pale, true);
    b(m, 'concrete', 0, 0.12, z + 0.88, 16.0, 0.22, 0.65, R.dark);
    for (let x = -7.0; x <= 5.0; x += 2.0) {
      fine.box('granite', x, 0.18, z + 0.735, 0.035, 2.35, 0.025, { col: R.pale });
      fine.box('granite', x + 1.0, 1.25, z + 0.735, 1.95, 0.035, 0.025, { col: R.pale });
    }
    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      b(m, 'granite', x, 2.82, z + 0.05, 0.38, 0.16, 1.9, R.pale, true);
    }
    solid(0, z, 16.0, 1.5, 2.9);
  },
};

export const moscowBridgeParapet = {
  id: 'moscow-bridge-parapet-segment', towns: [2], size: [8.4, 1.55, 0.55],
  build(m, fine, solid) {
    b(m, 'granite', 0, 0, 0, 8.2, 0.24, 0.48, R.stone);
    b(m, 'granite', 0, 1.12, 0, 8.3, 0.16, 0.5, R.pale, true);
    for (let x = -4.0; x <= 4.0; x += 2.0) {
      b(m, 'granite', x, 0.24, 0, 0.24, 0.88, 0.32, R.stone);
      fine.box('granite', x, 1.08, 0, 0.34, 0.07, 0.42, { col: R.pale, under: true });
    }
    for (let x = -3.8; x <= 3.8; x += 0.38) {
      m.rod('steel', [[x, 0.24, 0], [x, 1.12, 0]], 0.025, { n: 4, col: R.steel });
    }
    b(m, 'steel', 0, 1.16, 0, 8.35, 0.08, 0.16, R.steel, true);
    solid(0, 0, 8.2, 0.5, 1.35);
  },
};

// Small wooden river launch with a pointed bow and a tapered hull.
// Local y=0 is the river bed; water surface is approximately y=0.8 here.
export const moscowMooredBoat = {
  id: 'moscow-moored-river-boat', towns: [2], size: [1.76, 1.235, 5.45],
  build(m, fine, solid) {
    const hull = R.wood;
    // Flat keel and tapered sides: bow narrows to a point at +Z.
    m.quad('wood', [-0.52, 0, -2.55], [0.52, 0, -2.55],
      [0.52, 0, 1.95], [-0.52, 0, 1.95], undefined, hull);
    m.quad('wood', [-0.88, 0.9, -2.55], [-0.88, 0.9, 1.55],
      [-0.52, 0, 1.95], [-0.52, 0, -2.55], undefined, hull);
    m.quad('wood', [0.88, 0.9, -2.55], [0.52, 0, -2.55],
      [0.52, 0, 1.95], [0.88, 0.9, 1.55], undefined, hull);
    m.quad('wood', [-0.88, 0.9, 1.55], [-0.52, 0, 1.95],
      [0, 0.82, 2.9], [0, 0.82, 2.9], undefined, hull);
    m.quad('wood', [0.88, 0.9, 1.55], [0, 0.82, 2.9],
      [0.52, 0, 1.95], [0.52, 0, 1.95], undefined, hull);
    m.quad('wood', [-0.88, 0.9, -2.55], [-0.52, 0, -2.55],
      [0.52, 0, -2.55], [0.88, 0.9, -2.55], undefined, hull);
    // Deck edge, floorboards and simple bench seats sit above the waterline.
    b(m, 'planks', 0, 0.9, -0.45, 1.58, 0.10, 3.7, R.wood, true);
    for (const z of [-1.5, -0.1, 1.15]) {
      b(m, 'planks', 0, 1.12, z, 1.3, 0.10, 0.22, R.warm, true);
    }
    for (const x of [-0.7, 0.7]) {
      m.rod('steel', [[x, 0.98, -1.8], [x, 1.05, -2.55]], 0.025, { col: R.steel, n: 5 });
    }
    fine.box('steel', 0, 1.2, -1.8, 0.72, 0.035, 0.035, { col: R.dark });
    // Collision covers the hull and gunwales so the boat cannot be walked through.
    solid(0, 0, 1.76, 5.45, 1.2);
  },
};

// Freestanding departure board. The display is a screen, not a metal plate
// laid over the face; one collision volume covers the whole visible unit.
export const moscowDepartureBoard = {
  id: 'moscow-departure-board', towns: [2], size: [3.3, 2.8, 0.62],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 3.2, 0.14, 0.62, R.dark);
    for (const x of [-1.35, 1.35]) {
      m.tube('steel', x, 0.14, 0, 0.045, 0.04, 2.35, { n: 6, col: R.steel });
    }
    b(m, 'steel', 0, 1.28, 0.02, 3.1, 1.35, 0.16, R.dark);
    b(m, 'window', 0, 1.42, 0.115, 2.78, 1.0, 0.035, R.water);
    b(m, 'steel', 0, 2.66, 0, 3.3, 0.12, 0.52, R.steel, true);
    for (const y of [1.68, 1.94, 2.20]) {
      fine.box('neon', 0, y, 0.14, 2.3, 0.025, 0.025, { col: R.warm });
    }
    solid(0, 0, 3.2, 0.62, 2.8);
  },
};

export const moscowInfrastructureAssets = [
  moscowRiverEmbankment, moscowBridgeParapet, moscowMooredBoat, moscowDepartureBoard,
];

// Riverfront and station-side infrastructure for Moscow.
// Route A assets. River-level placement must be coordinated with map elevation by the game team.
import { hex } from './mesher.js';

const R = {
  stone: hex('#AAA69B'), pale: hex('#C4BFB1'), dark: hex('#4A4D4D'),
  steel: hex('#50595B'), wood: hex('#856746'), warm: hex('#B19A72'),
  water: hex('#384D56'), red: hex('#813B32'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// Granite river retaining wall, coping stones and waterside ledge.
// Place its origin at the river bank's measured elevation (river surface is -2.5 m).
export const moscowRiverEmbankment = {
  id: 'moscow-river-embankment-segment', towns: [2], size: [16.5, 3.2, 2.4],
  build(m, fine, solid) {
    b(m, 'granite', 0, 0, 0, 16.0, 2.65, 1.45, R.stone);
    b(m, 'granite', 0, 2.65, 0, 16.4, 0.28, 1.72, R.pale, true);
    b(m, 'concrete', 0, 0.12, 0.88, 16.0, 0.22, 0.65, R.dark);
    // Regular stone joints break up the long wall at street scale.
    for (let x = -7.0; x <= 7.0; x += 2.0) {
      fine.box('granite', x, 0.18, 0.735, 0.035, 2.35, 0.025, { col: R.pale });
      fine.box('granite', x + 1.0, 1.25, 0.735, 1.95, 0.035, 0.025, { col: R.pale });
    }
    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      b(m, 'granite', x, 2.82, 0.05, 0.38, 0.16, 1.9, R.pale, true);
    }
    solid(0, 0, 16.0, 1.5, 2.9);
  },
};

// Reusable bridge edge parapet: stone plinths, regularly spaced steel balusters and handrail.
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

// Small wooden river launch, moored at a quay. The hull is tapered toward the bow;
// all internal detail is low and does not imply a walkable deck.
export const moscowMooredBoat = {
  id: 'moscow-moored-river-boat', towns: [2], size: [2.2, 1.7, 5.8],
  build(m, fine, solid) {
    b(m, 'wood', 0, 0.18, 0, 1.65, 0.62, 5.2, R.wood);
    // Raised bow and stern caps.
    b(m, 'planks', 0, 0.68, 2.25, 1.38, 0.16, 0.55, R.warm, true);
    b(m, 'planks', 0, 0.68, -2.25, 1.38, 0.16, 0.55, R.warm, true);
    b(m, 'planks', 0, 0.34, 0, 1.22, 0.08, 4.45, R.wood, true);
    for (const z of [-1.25, 0.15, 1.35]) {
      b(m, 'planks', 0, 0.52, z, 1.25, 0.08, 0.22, R.warm, true);
    }
    for (const x of [-0.62, 0.62]) {
      m.rod('wood', [[x, 0.46, -1.6], [x * 1.6, 0.5, -2.8]], 0.035, { col: R.wood, n: 5 });
    }
    fine.box('steel', 0, 0.84, -1.85, 0.72, 0.035, 0.035, { col: R.dark });
    fine.box('planks', 0, 0.8, 1.82, 1.05, 0.045, 0.06, { col: R.warm });
    solid(0, 0, 1.25, 4.2, 0.9);
  },
};

// Freestanding station departure board. Display face remains blank until the
// shared print/sign atlas has a reserved UV slot for timetable lettering.
export const moscowDepartureBoard = {
  id: 'moscow-departure-board', towns: [2], size: [3.4, 2.8, 0.7],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 3.2, 0.14, 0.62, R.dark);
    for (const x of [-1.35, 1.35]) {
      m.tube('steel', x, 0.14, 0, 0.045, 0.04, 2.35, { n: 6, col: R.steel });
    }
    b(m, 'steel', 0, 1.28, 0.02, 3.1, 1.35, 0.16, R.dark);
    b(m, 'plain', 0, 1.38, 0.11, 2.85, 1.08, 0.035, R.water);
    b(m, 'steel', 0, 2.66, 0, 3.3, 0.12, 0.52, R.steel, true);
    fine.box('steel', 0, 1.38, 0.14, 2.95, 1.18, 0.035, { col: R.warm });
    for (const y of [1.68, 1.94, 2.20]) {
      fine.box('plain', 0, y, 0.135, 2.55, 0.018, 0.02, { col: R.pale });
    }
    solid(-1.35, 0, 0.1, 0.1, 2.55, 'post');
    solid(1.35, 0, 0.1, 0.1, 2.55, 'post');
  },
};

export const moscowInfrastructureAssets = [
  moscowRiverEmbankment, moscowBridgeParapet,
  moscowMooredBoat, moscowDepartureBoard,
];

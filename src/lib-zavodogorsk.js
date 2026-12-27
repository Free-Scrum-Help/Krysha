// Zavodogorsk courtyard and utility props, revised from the in-game review.
// Route A Mesher assets. Metres, y=0 ground, front +Z. No external textures or logos.
import { hex } from './mesher.js';

const Z = {
  concrete: hex('#8E8B83'), plaster: hex('#BEB5A3'), dark: hex('#34393A'),
  steel: hex('#555C5D'), paint: hex('#59645C'), wood: hex('#866A49'),
  red: hex('#813B2E'), roof: hex('#514E49'), glass: hex('#263C43'),
  warm: hex('#B8A77E'), light: hex('#D8D4C8'), pipe: hex('#77746C'),
};
const box = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// Hand-operated yard water pump on a concrete plinth.
export const yardWaterPump = {
  id: 'yard-water-pump', towns: [1], size: [1.325, 1.455, 1.185],
  build(m, fine, solid) {
    box(m, 'concrete', 0, 0, 0, 1.12, 0.12, 1.12, Z.concrete);
    m.tube('steel', 0, 0.12, 0, 0.15, 0.13, 0.82, { n: 8, col: Z.paint });
    m.lathe('steel', 0, 0.94, 0, [[0, 0.13], [0.08, 0.19], [0.18, 0.16], [0.28, 0.10], [0.36, 0.07]], { n: 8, col: Z.steel });
    m.rod('steel', [[0.02, 1.25, 0], [0.42, 1.42, 0], [0.68, 1.38, 0]], 0.035, { col: Z.steel });
    m.ball('steel', 0.69, 1.38, 0, 0.075, { n: 8, m: 5, col: Z.wood });
    m.rod('steel', [[0.0, 0.55, 0.08], [0.0, 0.22, 0.48], [0.0, 0.16, 0.58]], 0.045, { col: Z.steel });
    fine.box('plain', 0, 1.1, 0.145, 0.09, 0.14, 0.025, { col: Z.warm });
    solid(0, 0, 0.38, 0.38, 1.5, 'post');
  },
};

// Dovecote on a timber post; roof lowered to meet the body cleanly.
export const yardDovecote = {
  id: 'yard-dovecote', towns: [1], size: [1.35, 3.12, 1.35],
  build(m, fine, solid) {
    m.tube('wood', 0, 0, 0, 0.10, 0.085, 2.15, { n: 7, col: Z.wood });
    box(m, 'planks', 0, 2.0, 0, 1.08, 0.82, 1.08, Z.wood, true);
    const peak = [0, 3.12, 0];
    m.quad('roof', [-0.66, 2.76, 0.66], [0.66, 2.76, 0.66], peak, peak, undefined, Z.roof);
    m.quad('roof', [0.66, 2.76, -0.66], [-0.66, 2.76, -0.66], peak, peak, undefined, Z.roof);
    m.quad('roof', [0.66, 2.76, 0.66], [0.66, 2.76, -0.66], peak, peak, undefined, Z.roof);
    m.quad('roof', [-0.66, 2.76, -0.66], [-0.66, 2.76, 0.66], peak, peak, undefined, Z.roof);
    box(m, 'dry', 0, 2.28, 0.55, 0.22, 0.22, 0.035, [0.025, 0.025, 0.024]);
    fine.tube('wood', 0, 1.94, 0, 0.62, 0.62, 0.08, { n: 4, col: Z.wood });
    fine.box('planks', 0, 2.72, 0, 1.35, 0.04, 1.35, { col: Z.warm, under: true });
    solid(0, 0, 0.22, 0.22, 2.2, 'post');
  },
};

// Brick transformer hut. The masonry returns fill both sides of the door;
// handrails now start at ground level.
export const yardTransformerHut = {
  id: 'yard-transformer-hut', towns: [1], size: [3.0, 2.63, 2.84],
  build(m, fine, solid) {
    const w = 2.65, d = 2.45, h = 2.45;
    box(m, 'concrete', 0, 0, 0, 2.95, 0.14, 2.75, Z.concrete);
    box(m, 'brick', 0, 0.14, -1.12, w, h - 0.14, 0.18, Z.red);
    for (const x of [-1.24, 1.24]) box(m, 'brick', x, 0.14, 0, 0.18, h - 0.14, 2.25, Z.red);
    box(m, 'roof', 0, h, 0, 3.0, 0.18, 2.8, Z.roof, true);
    // Brick piers either side of the door, with the door surface in front.
    for (const x of [-0.92, 0.92]) {
      box(m, 'brick', x, 0.14, 1.16, 0.82, 2.31, 0.18, Z.red);
    }
    box(m, 'brick', 0, 2.19, 1.16, 1.02, 0.26, 0.18, Z.red, true);
    box(m, 'steel', 0, 0.14, 1.28, 1.0, 2.05, 0.09, Z.steel);
    box(m, 'paint', 0, 0.38, 1.34, 0.78, 1.35, 0.035, Z.dark);
    for (let y = 0.55; y < 1.65; y += 0.18) fine.box('steel', 0, y, 1.37, 0.7, 0.035, 0.04, { col: Z.warm });
    fine.box('paint', 0.34, 1.15, 1.39, 0.045, 0.12, 0.045, { col: Z.warm });
    for (const x of [-1.0, 1.0]) {
      m.tube('steel', x, 0, 1.4, 0.035, 0.035, 1.06, { n: 6, col: Z.steel });
      m.rod('steel', [[x, 1.02, 1.24], [x, 1.02, 1.42]], 0.025, { col: Z.steel });
    }
    fine.box('plain', 0, 2.12, 1.22, 0.45, 0.16, 0.025, { col: Z.warm });
    solid(0, 0.04, w + 0.05, 2.6, h);
  },
};

// Boiler house. The front wall is built around the door and window openings,
// so the door and glazing no longer hang in empty space.
export const yardBoilerHouse = {
  id: 'yard-boiler-house', towns: [1], size: [4.15, 8.38, 3.75],
  build(m, fine, solid) {
    const w = 3.8, d = 3.35, h = 3.1;
    box(m, 'concrete', 0, 0, 0, 4.1, 0.14, 3.7, Z.concrete);
    box(m, 'brick', 0, 0.14, -1.55, w, h - 0.14, 0.2, Z.red);
    for (const x of [-1.8, 1.8]) box(m, 'brick', x, 0.14, 0, 0.2, h - 0.14, 3.1, Z.red);
    // Brick on both sides of the door and over it. The windows sit on the face of it.
    for (const x of [-1.195, 1.195]) box(m, 'brick', x, 0.14, 1.63, 1.29, 2.96, 0.2, Z.red);
    box(m, 'brick', 0, 2.29, 1.63, 1.1, 0.81, 0.2, Z.red, true);
    box(m, 'roof', 0, h, 0, 4.15, 0.18, 3.75, Z.roof, true);
    box(m, 'steel', 0, 0.14, 1.78, 1.1, 2.15, 0.08, Z.steel);
    box(m, 'paint', 0, 0.14, 1.84, 0.94, 2.0, 0.035, Z.dark);
    for (const x of [-1.15, 1.15]) {
      box(m, 'window', x, 1.4, 1.745, 0.62, 0.8, 0.04, Z.glass);
      fine.box('steel', x, 1.4, 1.77, 0.045, 0.8, 0.05, { col: Z.warm });
      fine.box('steel', x, 1.8, 1.77, 0.62, 0.045, 0.05, { col: Z.warm });
    }
    m.tube('brick', 1.18, h + 0.18, -0.72, 0.42, 0.31, 5.0, { n: 10, col: Z.red });
    m.tube('concrete', 1.18, h + 5.0, -0.72, 0.31, 0.42, 0.24, { n: 10, col: Z.concrete });
    m.tube('dry', 1.18, h + 5.22, -0.72, 0.31, 0.31, 0.06, { n: 10, col: Z.dark });
    fine.box('brick', 1.18, h + 4.1, -0.72, 0.82, 0.06, 0.82, { col: Z.red });
    solid(0, 0.02, w, 3.44, h + 0.2);
  },
};

// Shared courtyard picnic table and two benches. All legs meet the ground,
// and the benches have their own collision volumes.
export const yardCourtyardTable = {
  id: 'yard-courtyard-table', towns: [1], size: [1.8, 0.808, 1.98],
  build(m, fine, solid) {
    box(m, 'planks', 0, 0.66, 0, 1.65, 0.10, 0.82, Z.wood, true);
    for (const x of [-0.62, 0.62]) for (const z of [-0.26, 0.26]) {
      m.tube('steel', x, 0, z, 0.035, 0.035, 0.66, { n: 6, col: Z.steel });
    }
    for (const z of [-0.82, 0.82]) {
      box(m, 'planks', 0, 0.42, z, 1.8, 0.09, 0.34, Z.wood, true);
      for (const x of [-0.65, 0.65]) m.tube('steel', x, 0, z, 0.03, 0.03, 0.42, { n: 6, col: Z.steel });
    }
    fine.box('wood', 0, 0.76, 0, 1.55, 0.035, 0.72, { col: Z.warm });
    solid(0, 0, 1.7, 0.9, 0.8);
    for (const z of [-0.82, 0.82]) solid(0, z, 1.8, 0.34, 0.55);
  },
};

// Two timber posts with taut lines and cloth attached at line height.
export const yardWashingLine = {
  id: 'yard-washing-line', towns: [1], size: [5.03, 2.35, 0.64],
  build(m, fine, solid) {
    for (const x of [-2.45, 2.45]) {
      m.tube('wood', x, 0, 0, 0.065, 0.055, 2.35, { n: 7, col: Z.wood });
      m.rod('steel', [[x, 2.28, -0.32], [x, 2.28, 0.32]], 0.025, { col: Z.steel });
    }
    for (let i = 0; i < 3; i++) {
      const z = -0.25 + i * 0.25;
      m.rod('steel', [[-2.45, 2.28, z], [-0.95, 2.19, z], [0, 2.17, z], [0.95, 2.19, z], [2.45, 2.28, z]], 0.012, { col: Z.steel, n: 4 });
      if (i < 2) {
        const x = -0.92 + i * 1.12;
        fine.quad('cloth', [x - 0.4, 1.3 - i * 0.15, z], [x + 0.4, 1.3 - i * 0.15, z], [x + 0.4, 2.185, z], [x - 0.4, 2.185, z], undefined, i ? Z.warm : Z.light);
      }
    }
    solid(-2.45, 0, 0.14, 0.14, 2.4, 'post');
    solid(2.45, 0, 0.14, 0.14, 2.4, 'post');
  },
};

export const zavodogorskAssets = [
  yardWaterPump, yardDovecote, yardTransformerHut,
  yardBoilerHouse, yardCourtyardTable, yardWashingLine,
];

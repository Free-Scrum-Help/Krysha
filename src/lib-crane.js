// Moscow construction tower crane: 40 m lattice mast, trussed jib and grounded base.
// Route A procedural asset. No walkable access is implied.
import { hex } from './mesher.js';

const C = {
  concrete: hex('#8D8B83'), steel: hex('#596164'), dark: hex('#3E474A'),
  warm: hex('#B49A6B'), yellow: hex('#C3A44C'), glass: hex('#273D46'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

export const moscowConstructionCrane = {
  id: 'moscow-construction-crane', towns: [2], size: [28, 40, 5.5], budget: [15000, 10000],
  build(m, fine, solid) {
    const mx = -4.0, mz = 0, leg = 0.68, bottom = 0.65, top = 36.2;
    // Heavy concrete foundation and four lattice mast legs.
    b(m, 'concrete', mx, 0, mz, 5.5, 0.65, 5.5, C.concrete);
    const corners = [[-leg, -leg], [-leg, leg], [leg, -leg], [leg, leg]];
    for (const [x, z] of corners) {
      m.rod('steel', [[mx + x, bottom, z], [mx + x, top, z]], 0.075, { col: C.steel, n: 6 });
    }
    // Horizontal ties and X-bracing on all four faces.
    for (let y = bottom; y < top - 0.01; y += 2.5) {
      const y2 = Math.min(top, y + 2.5);
      for (const z of [-leg, leg]) {
        m.rod('steel', [[mx - leg, y, z], [mx + leg, y, z]], 0.045, { col: C.steel, n: 5 });
        m.rod('steel', [[mx - leg, y2, z], [mx + leg, y2, z]], 0.045, { col: C.steel, n: 5 });
        m.rod('steel', [[mx - leg, y, z], [mx + leg, y2, z]], 0.035, { col: C.warm, n: 5 });
        m.rod('steel', [[mx + leg, y, z], [mx - leg, y2, z]], 0.035, { col: C.warm, n: 5 });
      }
      for (const x of [-leg, leg]) {
        m.rod('steel', [[mx + x, y, -leg], [mx + x, y, leg]], 0.045, { col: C.steel, n: 5 });
        m.rod('steel', [[mx + x, y2, -leg], [mx + x, y2, leg]], 0.045, { col: C.steel, n: 5 });
        m.rod('steel', [[mx + x, y, -leg], [mx + x, y2, leg]], 0.035, { col: C.warm, n: 5 });
        m.rod('steel', [[mx + x, y, leg], [mx + x, y2, -leg]], 0.035, { col: C.warm, n: 5 });
      }
    }
    // Slewing deck and machinery house.
    b(m, 'steel', mx, 36.2, 0, 3.8, 0.65, 3.0, C.dark, true);
    b(m, 'steel', mx - 0.1, 36.85, -0.1, 3.0, 0.8, 2.5, C.steel);
    b(m, 'window', mx + 1.5, 34.5, 0, 1.6, 1.7, 1.7, C.glass, true);
    b(m, 'steel', mx + 1.5, 36.85, 0, 2.0, 0.12, 2.0, C.dark, true);
    // Main jib: 18 m out to +X, counter-jib: 10 m to -X.
    const y0 = 37.15, y1 = 38.55, halfZ = 0.82;
    for (const [x0, x1] of [[mx, 14.0], [-14.0, mx]]) {
      for (const z of [-halfZ, halfZ]) {
        m.rod('steel', [[x0, y0, z], [x1, y0, z]], 0.09, { col: C.steel, n: 6 });
        m.rod('steel', [[x0, y1, z], [x1, y1, z]], 0.07, { col: C.steel, n: 6 });
      }
      for (let x = x0; x <= x1 + 0.01; x += 2.0) {
        m.rod('steel', [[x, y0, -halfZ], [x, y0, halfZ]], 0.045, { col: C.steel, n: 5 });
        m.rod('steel', [[x, y0, -halfZ], [x, y1, -halfZ]], 0.035, { col: C.warm, n: 5 });
        m.rod('steel', [[x, y0, halfZ], [x, y1, halfZ]], 0.035, { col: C.warm, n: 5 });
      }
      const dir = x1 > x0 ? 1 : -1;
      for (let x = x0; x < x1 - 0.01; x += 2.0) {
        const nx = Math.min(x1, x + 2.0);
        for (const z of [-halfZ, halfZ]) {
          m.rod('steel', [[x, y0, z], [nx, y1, z]], 0.035, { col: C.warm, n: 5 });
          m.rod('steel', [[x, y1, z], [nx, y0, z]], 0.035, { col: C.warm, n: 5 });
        }
      }
    }
    // Counterweight block, hoist trolley and hanging hook.
    b(m, 'concrete', -10.2, 36.95, 0, 3.6, 1.35, 2.35, C.concrete, true);
    b(m, 'steel', 8.5, 37.0, 0, 1.25, 0.55, 1.9, C.dark, true);
    m.rod('steel', [[8.5, 37.0, 0], [8.5, 1.9, 0]], 0.018, { col: C.steel, n: 4 });
    m.rod('steel', [[8.5, 2.2, 0], [8.5, 1.45, 0.0], [8.85, 1.8, 0]], 0.07, { col: C.yellow, n: 6 });
    // Mast head rises above the jib; warning beacon is the highest point.
    m.rod('steel', [[mx, 37.6, 0], [mx, 39.8, 0]], 0.055, { col: C.steel, n: 6 });
    m.ball('neon', mx, 39.88, 0, 0.12, { n: 8, m: 5, col: [0.9, 0.03, 0.02] });
    fine.box('steel', mx, 36.55, 0, 2.4, 0.05, 2.0, { col: C.warm });
    solid(mx, mz, 5.5, 5.5, 0.65);
  },
};

// A worked example for the model library: a bus shelter that follows every rule in docs/models/README.md.
// It isn't in the game yet. `m` is always drawn, `fine` only from close by, and `solid` is what you walk and drive into.
import { hex } from '../../src/mesher.js';

const FRAME = hex('#3E5A54'), ROOF = hex('#6E7470'), SEAT = hex('#8A6A44'), BASE = hex('#8F8D86');

export const busStop = {
  id: 'bus-stop', towns: [1, 2], size: [4.4, 2.64, 1.7],
  build(m, fine, solid, o = {}) {
    const w = o.width || 4.2, d = 1.5, h = 2.5, col = o.colour ? hex(o.colour) : FRAME;
    // The shape you'd know it by across the street
    m.box('concrete', 0, 0, 0, w + 0.2, 0.12, d + 0.2, { col: BASE });
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) m.box('paint', x, 0.12, z, 0.08, h - 0.12, 0.08, { col });
    m.box('paint', 0, h, 0, w + 0.2, 0.14, d + 0.2, { col: ROOF, under: true }); // y is the BOTTOM of a box, and an overhang needs its underside
    m.box('paint', 0, 0.12, -d / 2, w, 0.75, 0.05, { col });
    // Things you'd only see from the pavement
    fine.quad('clear', [-w / 2, 0.87, -d / 2], [w / 2, 0.87, -d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2]);
    for (let i = 1; i < 4; i++) fine.box('steel', -w / 2 + (i * w) / 4, 0.87, -d / 2, 0.04, h - 0.87, 0.05, { col });
    for (const z of [-0.5, -0.38, -0.26]) fine.box('planks', 0, 0.5, z, w * 0.62, 0.05, 0.1, { col: SEAT, under: true });
    for (const x of [-0.9, 0.9]) fine.box('steel', x, 0.12, -0.38, 0.06, 0.38, 0.34, { col });
    // One box for the back wall, not one for the whole shelter, so people can stand inside
    solid(0, -d / 2, w, 0.12, h); solid(0, -0.38, w * 0.62, 0.36, 0.55);
  },
};

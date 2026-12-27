// Moscow and Zavodogorsk street assets built to the shared Mesher model contract.
// No textures, external models or real-world maker marks. Front faces +Z; y=0 is ground.
import { hex } from './mesher.js';

const K = {
  steel: hex('#48514F'), dark: hex('#292E30'), light: hex('#BDB7A9'),
  concrete: hex('#8E8B83'), glass: hex('#263C43'), red: hex('#A3332C'),
  cream: hex('#D1C6A9'), green: hex('#536D5B'), yellow: hex('#C5A34B'),
  wood: hex('#92734F'), blue: hex('#526B7C'),
  stop: [0.9, 0.04, 0.02], wait: [0.9, 0.42, 0.02], go: [0.02, 0.7, 0.18], // for `neon`, so they stay red, amber and green at night
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// A practical 2000s kerbside shelter, also suitable for a trolleybus stop.
// The always-on pass is a clean silhouette; glazing and seat detail are near-only.
export const streetBusShelter = {
  id: 'street-bus-shelter-2000s', towns: [1, 2], size: [4.45, 2.64, 1.95],
  build(m, fine, solid) {
    const w = 4.1, d = 1.55, h = 2.48;
    b(m, 'concrete', 0, 0, 0, 4.35, 0.12, 1.78, K.concrete);
    for (const x of [-w / 2, w / 2]) {
      b(m, 'paint', x, 0.12, -0.62, 0.075, h - 0.12, 0.075, K.steel);
      b(m, 'paint', x, 0.12, 0.68, 0.075, h - 0.12, 0.075, K.steel);
    }
    b(m, 'paint', 0, h, 0, 4.45, 0.16, 1.95, K.dark, true);
    b(m, 'paint', 0, 0.12, -0.72, w, 1.55, 0.055, K.steel);
    b(m, 'window', 0, 1.68, -0.68, w - 0.16, 0.72, 0.025, K.glass);
    b(m, 'planks', 0, 0.52, -0.18, 2.35, 0.07, 0.38, K.wood, true);
    for (const x of [-1.0, 0, 1.0]) fine.box('steel', x, 0.92, -0.7, 0.035, 1.5, 0.045, { col: K.light });
    fine.box('steel', 0, 0.92, -0.7, 4.0, 0.035, 0.045, { col: K.light });
    fine.box('paint', 1.55, 0.95, -0.66, 0.72, 0.7, 0.03, { col: K.blue }); for (const x of [-0.95, 0.95]) b(m, 'steel', x, 0.12, -0.18, 0.06, 0.4, 0.32, K.steel);
    fine.box('paint', 0, 2.45, 0.02, 4.25, 0.045, 1.8, { col: K.light, under: true });
    solid(0, -0.72, w, 0.12, h); solid(0, -0.18, 2.35, 0.38, 0.6);
    for (const x of [-2.05, 2.05]) solid(x, 0.68, 0.09, 0.09, h, 'post');
  },
};

// Freestanding public telephone booth: metal frame, glazed sides and a clear door.
export const streetPhoneBox = {
  id: 'street-phone-box', towns: [1, 2], size: [1.25, 2.42, 1.12],
  build(m, fine, solid) {
    const w = 1.08, d = 0.92, h = 2.32, t = 0.075;
    b(m, 'concrete', 0, 0, 0, 1.25, 0.12, 1.12, K.concrete);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) {
      b(m, 'paint', x, 0.12, z, t, h - 0.12, t, K.red);
    }
    b(m, 'paint', 0, h, 0, 1.2, 0.1, 1.04, K.red, true);
    b(m, 'window', 0, 0.12, -d / 2, 1.02, 2.2, 0.025, K.glass);
    b(m, 'window', -w / 2, 0.12, 0, 0.025, 2.2, 0.86, K.glass);
    b(m, 'window', w / 2, 0.12, 0, 0.025, 2.2, 0.86, K.glass);
    fine.quad('clear', [-0.51, 0.12, 0.47], [0.51, 0.12, 0.47], [0.51, 2.32, 0.47], [-0.51, 2.32, 0.47]);
    fine.box('steel', 0.42, 0.28, 0.49, 0.035, 1.9, 0.035, { col: K.light });
    fine.box('steel', 0, 0.28, 0.49, 0.9, 0.035, 0.035, { col: K.light });
    fine.box('paint', -0.2, 1.45, -0.43, 0.32, 0.48, 0.045, { col: K.light });
    fine.box('steel', 0.3, 1.12, -0.43, 0.055, 0.12, 0.04, { col: K.yellow });
    solid(0, -d / 2, w, 0.08, h);
    solid(-w / 2, 0, 0.08, d, h);
    solid(w / 2, 0, 0.08, d, h);
    solid(0, d / 2, w, 0.08, h);
  },
};

// Traffic signal: compact pole, signal heads and pedestrian box. No text atlas required.
export const streetTrafficLight = {
  id: 'street-traffic-light', towns: [1, 2], size: [0.97, 3.46, 0.36],
  build(m, fine, solid, o = {}) {
    const arm = o.arm !== false, on = o.on || 'wait', off = [0.03, 0.03, 0.03], lit = (k) => (on === k ? K[k] : off); // nobody's told the traffic about these, so they sit on amber
    m.tube('steel', 0, 0, 0, 0.075, 0.065, 3.35, { n: 6, col: K.steel });
    b(m, 'concrete', 0, 0, 0, 0.34, 0.12, 0.34, K.concrete);
    b(m, 'paint', 0, 2.02, 0.02, 0.32, 0.82, 0.3, K.dark, true);
    for (const [y, col] of [[2.68, lit('stop')], [2.43, lit('wait')], [2.18, lit('go')]]) {
      m.tube('neon', 0, y, 0.165, 0.09, 0.09, 0.025, { axis: 'z', n: 6, col });
    }
    b(m, 'paint', 0, 3.0, 0, 0.28, 0.46, 0.26, K.dark, true);
    m.tube('neon', 0, 3.23, 0.125, 0.075, 0.075, 0.025, { axis: 'z', n: 6, col: lit('stop') });
    if (arm) {
      m.rod('steel', [[0, 3.2, 0], [0.65, 3.2, 0]], 0.045, { n: 4, col: K.steel });
      b(m, 'paint', 0.66, 2.98, 0, 0.28, 0.44, 0.25, K.dark, true);
      for (const [y, col] of [[3.31, lit('go')], [3.09, lit('stop')]]) {
        m.tube('neon', 0.66, y, 0.12, 0.07, 0.07, 0.025, { axis: 'z', n: 6, col });
      }
    }
    fine.tube('steel', 0, 0.14, 0, 0.085, 0.085, 0.12, { n: 6, col: K.light });
    solid(0, 0, 0.16, 0.16, 3.4, 'post');
  },
};

// Raised underpass entrance portal. The game ground cannot be cut, so there are
// no stairs: a roofed passage you can step into, with a dark opening at the back.
export const streetUnderpass = {
  id: 'street-underpass-entrance', towns: [2], size: [4.35, 2.45, 3.8],
  build(m, fine, solid) {
    const w = 3.7, d = 3.2, h = 2.25;
    b(m, 'granite', 0, 0, 0, 4.35, 0.14, 3.8, K.dark);
    b(m, 'concrete', 0, 0.14, -1.12, w, h - 0.14, 0.48, K.concrete);
    for (const x of [-1.82, 1.82]) {
      b(m, 'concrete', x, 0.14, 0.52, 0.48, h - 0.14, 2.45, K.concrete);
      b(m, 'granite', x, 0.14, 0.52, 0.58, 0.22, 2.55, K.dark);
    }
    b(m, 'dry', 0, 0.14, -0.84, 3.16, 2.1, 0.08, [0.018, 0.02, 0.02]);
    b(m, 'paint', 0, 2.25, 0.2, 4.3, 0.2, 3.2, K.dark, true);
    fine.box('lamp', 0, 2.17, 0.18, 0.8, 0.08, 0.08, { col: K.yellow });
    fine.box('plaster', 0, 2.3, 1.84, 3.7, 0.06, 0.12, { col: K.light, under: true });
    solid(-1.82, 0.52, 0.48, 2.55, h);
    solid(1.82, 0.52, 0.48, 2.55, h);
    solid(0, -1.12, w, 0.48, h);
  },
};

// Simple back-lit roadside advertising panel. Keep the display blank until a
// shared-sheet UV slot is approved; the game can add campaign artwork later.
export const streetAdBoard = {
  id: 'street-advertising-board', towns: [1, 2], size: [3.25, 2.71, 0.55],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 3.2, 0.14, 0.55, K.concrete);
    for (const x of [-1.35, 1.35]) {
      b(m, 'steel', x, 0.14, 0, 0.1, 2.45, 0.12, K.steel);
      b(m, 'concrete', x, 0.14, 0, 0.28, 0.24, 0.3, K.dark);
    }
    b(m, 'paint', 0, 2.55, 0, 3.25, 0.16, 0.28, K.dark, true);
    b(m, 'plain', 0, 0.65, 0.08, 2.9, 1.72, 0.035, K.blue);
    for (const y of [0.64, 2.32]) fine.box('steel', 0, y, 0.11, 2.98, 0.06, 0.035, { col: K.light }); for (const x of [-1.46, 1.46]) fine.box('steel', x, 0.65, 0.11, 0.06, 1.72, 0.035, { col: K.light });
    fine.box('lamp', 0, 2.33, 0.14, 2.65, 0.035, 0.025, { col: K.yellow });
    solid(0, 0.04, 2.95, 0.2, 2.6);
  },
};

// Small flower stall: canopy, counter and display trays; goods are deliberately
// geometric placeholders until the shared goods sheet has an approved UV slot.
export const streetFlowerStall = {
  id: 'street-flower-stall', towns: [1, 2], size: [3.05, 2.26, 2.18],
  build(m, fine, solid) {
    const w = 2.75, d = 1.85, h = 2.12;
    b(m, 'planks', 0, 0, 0, w, 1.08, 0.72, K.wood);
    for (const x of [-1.28, 1.28]) for (const z of [-0.82, 0.82]) {
      b(m, 'paint', x, 0, z, 0.07, h, 0.07, K.green);
    }
    b(m, 'paint', 0, h, 0, 3.05, 0.14, 2.18, K.red, true);
    b(m, 'planks', 0, 1.08, 0.2, 2.8, 0.1, 0.9, K.wood, true);
    for (const x of [-0.85, 0, 0.85]) {
      b(m, 'planks', x, 1.18, 0.15, 0.62, 0.2, 0.58, K.light);
    }
    fine.tube('wood', -0.85, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.red });
    fine.tube('wood', 0, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.yellow });
    fine.tube('wood', 0.85, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.blue });
    solid(0, 0.13, 2.8, 1.02, 1.4);
  },
};

// Small post-2000 kiosk, distinct from the existing 1990s market stall and
// native shopfront. The service opening faces +Z; its queue side stays clear.
export const streetModernKiosk = {
  id: 'street-kiosk-2000s', towns: [2], size: [3.35, 2.82, 2.9],
  build(m, fine, solid) {
    const w = 3.15, d = 2.5, h = 2.72;
    b(m, 'concrete', 0, 0, 0, 3.35, 0.14, 2.7, K.concrete);
    b(m, 'paint', 0, 0.14, -0.95, w, h - 0.14, 0.6, K.light);
    for (const x of [-1.48, 1.48]) b(m, 'paint', x, 0.14, 0.25, 0.18, h - 0.14, 1.9, K.light);
    b(m, 'paint', 0, 2.2, 0.03, 3.19, 0.62, 2.54, K.blue, true);
    b(m, 'paint', 0, 0.14, 1.15, 2.78, 1.06, 0.1, K.light); b(m, 'paint', 0, 1.2, 1.16, 2.78, 1.0, 0.1, K.dark);
    b(m, 'window', 0, 1.36, 1.21, 2.5, 0.7, 0.025, K.glass);
    b(m, 'planks', 0, 1.18, 1.37, 2.5, 0.09, 0.35, K.wood, true);
    fine.box('steel', 0, 2.06, 1.215, 2.5, 0.045, 0.04, { col: K.light });
    fine.box('paint', 0, 2.55, 1.32, 2.8, 0.12, 0.06, { col: K.red });
    fine.box('lamp', 0, 2.12, 1.21, 1.8, 0.035, 0.025, { col: K.yellow });
    solid(0, 0.13, w, 2.8, h);
  },
};

// Roadside sign and low pedestrian railing are reusable across both towns.
// The sign face is intentionally blank pending a shared-sheet lettering slot.
export const streetRoadSign = {
  id: 'street-road-sign', towns: [1, 2], size: [0.98, 2.55, 0.21],
  build(m, fine, solid) {
    m.tube('steel', 0, 0, 0, 0.045, 0.04, 2.55, { n: 8, col: K.steel });
    b(m, 'paint', 0, 1.72, 0.08, 0.98, 0.68, 0.12, K.blue);
    for (const y of [1.72, 2.36]) fine.box('steel', 0, y, 0.15, 0.98, 0.04, 0.03, { col: K.light }); for (const x of [-0.47, 0.47]) fine.box('steel', x, 1.72, 0.15, 0.04, 0.68, 0.03, { col: K.light });
    solid(0, 0, 0.1, 0.1, 2.6, 'post');
  },
};

export const streetAssets = [
  streetBusShelter, streetPhoneBox, streetTrafficLight, streetUnderpass,
  streetAdBoard, streetFlowerStall, streetModernKiosk, streetRoadSign,
];

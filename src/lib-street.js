// Moscow and Zavodogorsk street assets built to the shared Mesher model contract.
// No textures, external models or real-world maker marks. Front faces +Z; y=0 is ground.
import { hex } from './mesher.js';

const K = {
  steel: hex('#48514F'), dark: hex('#292E30'), light: hex('#BDB7A9'),
  concrete: hex('#8E8B83'), glass: hex('#263C43'), red: hex('#A3332C'),
  cream: hex('#D1C6A9'), green: hex('#536D5B'), yellow: hex('#C5A34B'),
  wood: hex('#92734F'), blue: hex('#526B7C'),
};
const b = (m, key, x, y, z, w, h, d, col, under = false) =>
  m.box(key, x, y, z, w, h, d, { col, under });

// A practical 2000s kerbside shelter, also suitable for a trolleybus stop.
// The always-on pass is a clean silhouette; glazing and seat detail are near-only.
export const streetBusShelter = {
  id: 'street-bus-shelter-2000s', towns: [1, 2], size: [4.5, 2.85, 1.9],
  build(m, fine, solid) {
    const w = 4.1, d = 1.55, h = 2.48;
    b(m, 'concrete', 0, 0, 0, 4.35, 0.12, 1.78, K.concrete);
    for (const x of [-w / 2, w / 2]) {
      b(m, 'paint', x, 0.12, -0.62, 0.075, h - 0.12, 0.075, K.steel);
      b(m, 'paint', x, 0.12, 0.68, 0.075, h - 0.12, 0.075, K.steel);
    }
    b(m, 'paint', 0, h, 0, 4.45, 0.16, 1.95, K.dark, true);
    b(m, 'paint', 0, 0.12, -0.72, w, 1.55, 0.055, K.steel);
    b(m, 'plain', 0, 1.68, -0.68, w - 0.16, 0.72, 0.025, K.glass);
    b(m, 'planks', 0, 0.52, -0.18, 2.35, 0.07, 0.38, K.wood, true);
    fine.quad('plain', [-2.0, 0.92, -0.69], [2.0, 0.92, -0.69], [2.0, 2.43, -0.69], [-2.0, 2.43, -0.69]);
    for (const x of [-1.0, 0, 1.0]) fine.box('steel', x, 0.92, -0.7, 0.035, 1.5, 0.045, { col: K.light });
    fine.box('steel', 0, 0.92, -0.7, 4.0, 0.035, 0.045, { col: K.light });
    fine.box('paint', 1.55, 1.1, 0.78, 0.72, 1.45, 0.045, { col: K.blue });
    fine.box('paint', 0, 2.45, 0.02, 4.25, 0.045, 1.8, { col: K.light, under: true });
    solid(0, -0.72, w, 0.12, 1.7);
    for (const x of [-2.05, 2.05]) solid(x, 0.68, 0.09, 0.09, h, 'post');
  },
};

// Freestanding public telephone booth: metal frame, glazed sides and a clear door.
export const streetPhoneBox = {
  id: 'street-phone-box', towns: [1, 2], size: [1.35, 2.55, 1.25],
  build(m, fine, solid) {
    const w = 1.08, d = 0.92, h = 2.32, t = 0.075;
    b(m, 'concrete', 0, 0, 0, 1.25, 0.12, 1.12, K.concrete);
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) {
      b(m, 'paint', x, 0.12, z, t, h - 0.12, t, K.red);
    }
    b(m, 'paint', 0, h, 0, 1.2, 0.1, 1.04, K.red, true);
    b(m, 'plain', 0, 0.3, -d / 2, 0.88, 1.88, 0.025, K.glass);
    b(m, 'plain', -w / 2, 0.3, 0, 0.025, 1.88, 0.72, K.glass);
    b(m, 'plain', w / 2, 0.3, 0, 0.025, 1.88, 0.72, K.glass);
    fine.quad('plain', [-0.46, 0.28, 0.47], [0.46, 0.28, 0.47], [0.46, 2.2, 0.47], [-0.46, 2.2, 0.47]);
    fine.box('steel', 0.42, 0.28, 0.49, 0.035, 1.9, 0.035, { col: K.light });
    fine.box('steel', 0, 0.28, 0.49, 0.9, 0.035, 0.035, { col: K.light });
    fine.box('paint', -0.2, 1.45, -0.43, 0.32, 0.48, 0.045, { col: K.light });
    fine.box('steel', 0.3, 1.12, -0.43, 0.055, 0.12, 0.04, { col: K.yellow });
    solid(0, -d / 2, w, 0.08, h);
    solid(-w / 2, 0, 0.08, d, h);
    solid(w / 2, 0, 0.08, d, h);
    solid(-0.5, d / 2, 0.08, 0.08, h, 'post');
  },
};

// Traffic signal: compact pole, signal heads and pedestrian box. No text atlas required.
export const streetTrafficLight = {
  id: 'street-traffic-light', towns: [1, 2], size: [0.9, 3.65, 0.9],
  build(m, fine, solid, o = {}) {
    const arm = o.arm !== false;
    m.tube('steel', 0, 0, 0, 0.075, 0.065, 3.35, { n: 8, col: K.steel });
    b(m, 'concrete', 0, 0, 0, 0.34, 0.12, 0.34, K.concrete);
    b(m, 'paint', 0, 2.02, 0.02, 0.32, 0.82, 0.3, K.dark);
    for (const [y, col] of [[2.28, K.red], [2.02, K.yellow], [1.76, K.green]]) {
      m.tube('plain', 0, y, 0.19, 0.09, 0.09, 0.025, { axis: 'z', n: 12, col });
    }
    b(m, 'paint', 0, 3.0, 0, 0.28, 0.46, 0.26, K.dark);
    m.tube('plain', 0, 3.12, 0.16, 0.075, 0.075, 0.025, { axis: 'z', n: 10, col: K.green });
    if (arm) {
      m.rod('steel', [[0, 3.2, 0], [0.65, 3.2, 0]], 0.045, { col: K.steel });
      b(m, 'paint', 0.66, 2.98, 0, 0.28, 0.44, 0.25, K.dark);
      for (const [y, col] of [[3.1, K.red], [2.88, K.green]]) {
        m.tube('plain', 0.66, y, 0.14, 0.07, 0.07, 0.025, { axis: 'z', n: 10, col });
      }
    }
    fine.tube('steel', 0, 0.14, 0, 0.085, 0.085, 0.12, { n: 8, col: K.light });
    solid(0, 0, 0.16, 0.16, 3.4, 'post');
  },
};

// Raised underpass entrance portal. The game ground cannot be cut, so the
// stairs descend only a short visible distance into a dark opening, never below y=0.
export const streetUnderpass = {
  id: 'street-underpass-entrance', towns: [2], size: [4.8, 2.65, 4.4],
  build(m, fine, solid) {
    const w = 3.7, d = 3.2, h = 2.25;
    b(m, 'granite', 0, 0, 0, 4.35, 0.14, 3.8, K.dark);
    b(m, 'concrete', 0, 0.14, -1.12, w, h - 0.14, 0.48, K.concrete);
    for (const x of [-1.82, 1.82]) {
      b(m, 'concrete', x, 0.14, 0.52, 0.48, h - 0.14, 2.45, K.concrete);
      b(m, 'granite', x, 0.14, 0.52, 0.58, 0.22, 2.55, K.dark);
    }
    b(m, 'dry', 0, 0.14, 1.56, 2.95, 1.98, 0.08, [0.018, 0.02, 0.02]);
    // Visible descending steps are shallow and remain above the ground plane.
    for (let i = 0; i < 4; i++) {
      const y = 0.14 + (3 - i) * 0.12, z = 1.12 - i * 0.48;
      b(m, 'concrete', 0, y, z, 2.9, 0.12, 0.5, K.light);
    }
    b(m, 'paint', 0, 2.24, 0.46, 4.2, 0.2, 0.42, K.dark, true);
    for (const x of [-1.35, 1.35]) {
      m.rod('steel', [[x, 0.26, 1.2], [x, 1.05, 0.0], [x, 1.85, -0.42]], 0.035, { col: K.steel });
    }
    fine.box('plain', 0, 2.02, 0.18, 0.8, 0.08, 0.08, { col: K.yellow });
    fine.box('plaster', 0, 2.36, 0.48, 3.7, 0.06, 0.12, { col: K.light, under: true });
    solid(-1.82, 0.52, 0.48, 2.55, h);
    solid(1.82, 0.52, 0.48, 2.55, h);
    solid(0, -1.12, w, 0.48, h);
  },
};

// Simple back-lit roadside advertising panel. Keep the display blank until a
// shared-sheet UV slot is approved; the game can add campaign artwork later.
export const streetAdBoard = {
  id: 'street-advertising-board', towns: [1, 2], size: [3.4, 3.15, 0.65],
  build(m, fine, solid) {
    b(m, 'concrete', 0, 0, 0, 3.2, 0.14, 0.55, K.concrete);
    for (const x of [-1.35, 1.35]) {
      b(m, 'steel', x, 0.14, 0, 0.1, 2.45, 0.12, K.steel);
      b(m, 'concrete', x, 0.14, 0, 0.28, 0.24, 0.3, K.dark);
    }
    b(m, 'paint', 0, 2.55, 0, 3.25, 0.16, 0.28, K.dark, true);
    b(m, 'plain', 0, 0.65, 0.08, 2.9, 1.72, 0.035, K.blue);
    fine.box('steel', 0, 0.65, 0.11, 2.98, 1.8, 0.035, { col: K.light });
    fine.box('plain', 0, 1.52, 0.14, 2.65, 0.035, 0.025, { col: K.yellow });
    solid(-1.35, 0, 0.12, 0.14, 2.6, 'post');
    solid(1.35, 0, 0.12, 0.14, 2.6, 'post');
  },
};

// Small flower stall: canopy, counter and display trays; goods are deliberately
// geometric placeholders until the shared goods sheet has an approved UV slot.
export const streetFlowerStall = {
  id: 'street-flower-stall', towns: [1, 2], size: [3.1, 2.55, 2.25],
  build(m, fine, solid) {
    const w = 2.75, d = 1.85, h = 2.12;
    b(m, 'planks', 0, 0.14, 0, w, 0.92, 0.72, K.wood);
    for (const x of [-1.28, 1.28]) for (const z of [-0.82, 0.82]) {
      b(m, 'paint', x, 0.14, z, 0.07, h - 0.14, 0.07, K.green);
    }
    b(m, 'paint', 0, h, 0, 3.05, 0.14, 2.18, K.red, true);
    b(m, 'planks', 0, 1.08, 0.2, 2.8, 0.1, 0.9, K.wood, true);
    for (const x of [-0.85, 0, 0.85]) {
      b(m, 'planks', x, 1.2, 0.15, 0.62, 0.18, 0.58, K.light);
    }
    fine.tube('wood', -0.85, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.red });
    fine.tube('wood', 0, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.yellow });
    fine.tube('wood', 0.85, 1.38, 0.15, 0.12, 0.1, 0.18, { n: 8, col: K.blue });
    solid(0, -0.35, w, 0.62, 1.1);
  },
};

// Small post-2000 kiosk, distinct from the existing 1990s market stall and
// native shopfront. The service opening faces +Z; its queue side stays clear.
export const streetModernKiosk = {
  id: 'street-kiosk-2000s', towns: [2], size: [3.5, 3.25, 2.9],
  build(m, fine, solid) {
    const w = 3.15, d = 2.5, h = 2.72;
    b(m, 'concrete', 0, 0, 0, 3.35, 0.14, 2.7, K.concrete);
    b(m, 'paint', 0, 0.14, -0.95, w, h - 0.14, 0.6, K.light);
    for (const x of [-1.48, 1.48]) b(m, 'paint', x, 0.14, 0.25, 0.18, h - 0.14, 1.9, K.light);
    b(m, 'paint', 0, 2.2, 0.18, 3.15, 0.62, 2.15, K.blue, true);
    b(m, 'paint', 0, 1.25, 1.27, 2.45, 0.8, 0.07, K.dark);
    b(m, 'plain', 0, 1.34, 1.315, 2.28, 0.56, 0.025, K.glass);
    b(m, 'planks', 0, 1.18, 1.38, 2.5, 0.09, 0.35, K.wood, true);
    fine.box('steel', 0, 1.9, 1.34, 2.4, 0.045, 0.04, { col: K.light });
    fine.box('paint', 0, 2.55, 1.31, 2.8, 0.12, 0.06, { col: K.red });
    fine.box('plain', 0, 2.05, 1.36, 1.8, 0.035, 0.025, { col: K.yellow });
    solid(0, -0.95, w, 0.6, h);
    solid(-1.48, 0.25, 0.18, 1.9, h);
    solid(1.48, 0.25, 0.18, 1.9, h);
  },
};

// Roadside sign and low pedestrian railing are reusable across both towns.
// The sign face is intentionally blank pending a shared-sheet lettering slot.
export const streetRoadSign = {
  id: 'street-road-sign', towns: [1, 2], size: [1.15, 2.7, 0.55],
  build(m, fine, solid) {
    m.tube('steel', 0, 0, 0, 0.045, 0.04, 2.55, { n: 8, col: K.steel });
    b(m, 'paint', 0, 1.72, 0.08, 0.98, 0.68, 0.12, K.blue);
    fine.box('steel', 0, 1.72, 0.15, 1.04, 0.74, 0.035, { col: K.light });
    solid(0, 0, 0.1, 0.1, 2.6, 'post');
  },
};

export const streetAssets = [
  streetBusShelter, streetPhoneBox, streetTrafficLight, streetUnderpass,
  streetAdBoard, streetFlowerStall, streetModernKiosk, streetRoadSign,
];

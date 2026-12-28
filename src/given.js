// Buildings somebody modelled for us (docs/models/buildings.md), packed by tools/models/building.mjs. They go into the same few big meshes as everything else, so they get the same walls, weather and light.
import * as T from '../vendor/three.js';
import { shape } from './assets.js';
import { rnd } from './dice.js';
// The ones that have arrived. Each takes the place of the one we built in code. x, z: how far to move it along and forward, if it's too close to a house or the road; open: people walk through it, so footpaths needn't go round; dial: how high the middle of its clock is; steps: x, z, width, depth, height, highest first, for a file that came without them; rust: the green that old bronze goes, wherever the rain gets to it
export const GIVEN = { belorussky: { z: 2.4, steps: [[0, 6.65, 10.14, 2.1, 0.42], [0, 6.85, 10.48, 2.5, 0.28], [0, 7.05, 10.8, 2.94, 0.14]] }, kazansky: { z: -8 }, yaroslavsky: { x: -3, z: -4 }, basil: {}, gum: {}, history: {}, tomb: {}, iverskaya: { open: true }, kazansobor: {}, lobnoe: {}, minin: { rust: [0.052, 0.135, 0.098] }, wall: {}, spasskaya: { dial: 39.3 }, nikolskaya: {}, senatskaya: {}, arsenalnaya: {} };
const kept = {}; export const prepareGiven = async (names = Object.keys(GIVEN)) => { await Promise.all(names.map(async (n) => { kept[n] = await shape('b-' + n); })); };
export const has = (n) => !!kept[n];
// Unpacked once, however many times it's used
const opened = {}, open = (n, k) => { if (opened[n]?.[k]) return opened[n][k]; const d = kept[n], { lo, size } = d.parts[k], p = d.a[k + '.pos'], q = d.a[k + '.nor'], c = d.a[k + '.col'], P = [], N = [], K = []; for (let i = 0; i < p.length; i += 3) { P.push([0, 1, 2].map((j) => (p[i + j] / 65535) * size[j] + lo[j])); N.push([q[i] / 127, q[i + 1] / 127, q[i + 2] / 127]); K.push([(c[i] / 255) ** 2.2, (c[i + 1] / 255) ** 2.2, (c[i + 2] / 255) ** 2.2]); } return ((opened[n] ||= {})[k] = { P, N, K }); };
// Call it inside C.start() ... C.finish(), and inside m.frame() if it stands anywhere but the middle. size: how much to stretch it, across, up and front to back; bump: false if you'll put your own boxes in
export const given = (C, n, { size: Z = [1, 1, 1], bump = true } = {}) => {
  const d = kept[n], big = Z.some((v) => v !== 1); for (const k in d.parts) {
    const near = k.startsWith('near.'), key = near ? k.slice(5) : k, m = near ? C.fine : C.m, { P: P0, N, K } = open(n, k), P = big ? P0.map((v) => v.map((q, j) => q * Z[j])) : P0;
    if (key !== 'glass') { m.add(key, P, N, d.a[k + '.tri'], key === 'plain' && GIVEN[n].rust ? K.map((c, i) => { const f = 0.62 + 0.3 * N[i][1], s = 0.55 + 7 * c[1]; return c.map((v, j) => v * (1 - f) + GIVEN[n].rust[j] * f * s); }) : K); continue; }
    // Each flat sheet of glass gets a room behind it, and somebody who turns the light on
    const t = d.a[k + '.tri'], up = P.map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < t.length; i += 3) { up[top(t[i])] = top(t[i + 1]); up[top(t[i + 1])] = top(t[i + 2]); } const sheets = {}; P.forEach((v, i) => (sheets[top(i)] ||= []).push(i));
    const U = [], R = []; for (const L of Object.values(sheets)) { const [a, , b] = N[L[0]], along = (i) => P[i][0] * b - P[i][2] * a, x0 = Math.min(...L.map(along)), x1 = Math.max(...L.map(along)), y0 = Math.min(...L.map((i) => P[i][1])), y1 = Math.max(...L.map((i) => P[i][1])), r = [12 + Math.floor(rnd(4)), Math.floor(rnd(255)), Math.floor(rnd(255)), 0]; for (const i of L) { U[i] = [(along(i) - x0) / (x1 - x0 || 1), (P[i][1] - y0) / (y1 - y0 || 1)]; R[i] = r; } }
    m.add('glass', P, N, t, K, U); const g = m.part('glass'); g.x ||= { room: [] }; for (const r of R) g.x.room.push(...r);
  }
  // The hands of a clock
  for (const h of d.hands || []) { const y = GIVEN[n].dial, m = C.m, face = h.P.reduce((s, v) => [s[0] + v[0], 0, s[2] + v[2]], [0, 0, 0]), f = Math.hypot(...face), a = m.way([face[0] / f, 0, face[2] / f]), o = m.put([0, y, 0]), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(h.P.flatMap((v) => m.put(v).map((q, j) => q - o[j])), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(h.N.flatMap((v) => m.way(v)), 3)); g.setIndex(h.I); const e = new T.Mesh(g, C.look.mats.gold); e.position.set(...o); C.fine.extra.push(e); C.hands.push({ e, axis: new T.Vector3(...a), turns: h.kind === 'hour' ? 1 / 12 : 1 }); }
  if (!bump) return;
  // Something dark inside each block, set back behind the windows, or the daylight shows through over the doors
  for (const [x, z, w, e, h, a] of d.solids.map(([x, z, w, e, h, a]) => [x * Z[0], z * Z[2], w * Z[0], e * Z[2], h * Z[1], a])) C.m.frame(x, z, a, () => { C.solid(0, 0, w, e, h); if (h > 3 && Math.min(w, e) > 3.5) C.m.box('dry', 0, 0.3, 0, w - 2, h - 0.4, e - 2, { col: [0.012, 0.012, 0.014] }); });
  // Steps you can walk up
  for (const [x, z, w, e, h] of [...(d.steps || []), ...(GIVEN[n]?.steps || [])].sort((p, q) => q[4] - p[4])) C.decks.push({ ...C.solid(x, z, w, e, h, 'step'), h: h + 0.14 });
};
// Footpaths that would cut across it go round instead. First they get a point every 3 m where they cross, then every point inside moves out to the nearest side
export const skirt = (C, n, x, z, turn) => {
  if (GIVEN[n].open) return;
  const c = Math.cos(turn), s = Math.sin(turn), { x: ox = 0, z: oz = 0 } = GIVEN[n], by = 2.2, B = kept[n].solids.filter((b) => b[4] > 2), W = Math.max(...B.map(([u, , w]) => Math.abs(u) + w / 2)) + by, lo = Math.min(...B.map(([, v, , e]) => v - e / 2)) + oz - by, hi = Math.max(...B.map(([, v, , e]) => v + e / 2)) + oz + by;
  const near = ([a, b]) => { const X = a - x, Z = b - z; return [X * c - Z * s - ox, X * s + Z * c]; }, inside = ([u, v]) => Math.abs(u) < W && v > lo && v < hi, out = ([u, v]) => [x + u * c + v * s, z - u * s + v * c];
  for (const P of C.data.paths) {
    for (let i = P.length - 1; i >= 0; i--) { const a = P[i], b = P[(i + 1) % P.length], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3), on = Array.from({ length: Math.max(0, k - 1) }, (_, j) => [a[0] + (b[0] - a[0]) * (j + 1) / k, a[1] + (b[1] - a[1]) * (j + 1) / k]); if (on.some((q) => inside(near(q)))) P.splice(i + 1, 0, ...on); }
    for (const p of P) { let [u, v] = near(p); if (!inside([u, v])) continue; const side = W - Math.abs(u), front = hi - v, back = v - lo; if (front <= side && front <= back) v = hi; else if (back < side) v = lo; else u = W * (Math.sign(u) || 1); u += ox; [p[0], p[1]] = out([u, v]); }
    // and where one side's been joined straight to the next, the corner goes in
    const far = ([u, v]) => Math.abs(u) < W - 1.4 && v > lo + 1.4 && v < hi - 1.4, corners = [[-W, lo], [W, lo], [W, hi], [-W, hi]]; for (let go = 0, i = 0; i < P.length && go < 12; i++) { const a = near(P[i]), b = near(P[(i + 1) % P.length]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); let cut = false; for (let t = 0.5; t < l && !cut; t += 0.5) cut = far([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); if (!cut) continue; const way = (q) => Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(q[0] - b[0], q[1] - b[1]), q = corners.filter((k) => Math.hypot(k[0] - a[0], k[1] - a[1]) > 0.1 && Math.hypot(k[0] - b[0], k[1] - b[1]) > 0.1).sort((j, k) => way(j) - way(k))[0]; P.splice(i + 1, 0, out([q[0] + ox, q[1]])); go++; i--; }
  }
};

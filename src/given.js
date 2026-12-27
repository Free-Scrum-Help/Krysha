// Buildings somebody modelled for us (docs/models/buildings.md), packed by tools/models/building.mjs. They go into the same few big meshes as everything else, so they get the same walls, weather and light.
import { shape } from './assets.js';
import { rnd } from './dice.js';
export const GIVEN = []; // the ones that have arrived. Each takes the place of the one we built in code
const kept = {}; export const prepareGiven = async (names = GIVEN) => { await Promise.all(names.map(async (n) => { kept[n] = await shape('b-' + n); })); };
export const has = (n) => !!kept[n];
// Call it inside C.start() ... C.finish(), and inside m.frame() if it stands anywhere but the middle
export const given = (C, n) => {
  const d = kept[n]; for (const k in d.parts) {
    const near = k.startsWith('near.'), key = near ? k.slice(5) : k, m = near ? C.fine : C.m, { lo, size } = d.parts[k], p = d.a[k + '.pos'], q = d.a[k + '.nor'], c = d.a[k + '.col'], P = [], N = [], K = []; for (let i = 0; i < p.length; i += 3) { P.push([0, 1, 2].map((j) => (p[i + j] / 65535) * size[j] + lo[j])); N.push([q[i] / 127, q[i + 1] / 127, q[i + 2] / 127]); K.push([(c[i] / 255) ** 2.2, (c[i + 1] / 255) ** 2.2, (c[i + 2] / 255) ** 2.2]); }
    if (key !== 'glass') { m.add(key, P, N, d.a[k + '.tri'], K); continue; }
    // Each flat sheet of glass gets a room behind it, and somebody who turns the light on
    const t = d.a[k + '.tri'], up = P.map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < t.length; i += 3) { up[top(t[i])] = top(t[i + 1]); up[top(t[i + 1])] = top(t[i + 2]); } const sheets = {}; P.forEach((v, i) => (sheets[top(i)] ||= []).push(i));
    const U = [], R = []; for (const L of Object.values(sheets)) { const [a, , b] = N[L[0]], along = (i) => P[i][0] * b - P[i][2] * a, x0 = Math.min(...L.map(along)), x1 = Math.max(...L.map(along)), y0 = Math.min(...L.map((i) => P[i][1])), y1 = Math.max(...L.map((i) => P[i][1])), r = [12 + Math.floor(rnd(4)), Math.floor(rnd(255)), Math.floor(rnd(255)), 0]; for (const i of L) { U[i] = [(along(i) - x0) / (x1 - x0 || 1), (P[i][1] - y0) / (y1 - y0 || 1)]; R[i] = r; } }
    m.add('glass', P, N, t, K, U); const g = m.part('glass'); g.x ||= { room: [] }; for (const r of R) g.x.room.push(...r);
  }
  for (const [x, z, w, e, h, a] of d.solids) a ? C.m.frame(x, z, a, () => C.solid(0, 0, w, e, h)) : C.solid(x, z, w, e, h);
};

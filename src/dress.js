// What's out on Moscow's streets: the metro pavilions, and everything that stands on a pavement. The models are in the lib- files. This only says where they go.
import { metroRound, metroStalin, metroGlass } from './lib-metro.js';
import { streetBusShelter, streetPhoneBox, streetTrafficLight, streetAdBoard, streetFlowerStall, streetModernKiosk } from './lib-street.js';
import { boardAt } from './paint.js';
const hyp = Math.hypot, UP = 0.14;
// Which pavilion each station gets, going by when it was built. In the same order as METRO in moscow.js
const HALL = [metroStalin, metroRound, metroGlass, metroRound, metroRound, metroStalin, metroGlass, metroStalin, metroGlass, metroStalin], ADS = ['ad1', 'ad2', 'ad3', 'ad4', 'ad5', 'ad6'];
const within = (x, z, b, g) => { const X = x - b.x, Z = z - b.z, c = Math.cos(b.t), s = Math.sin(b.t); return Math.abs(X * c - Z * s) < b.w / 2 + g && Math.abs(X * s + Z * c) < b.d / 2 + g; };
const inside = (x, z, P) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; };
// The dots of a grid over something's footprint, wherever it's been turned
const dots = (x, z, t, w, d, gap, fn) => { const c = Math.cos(t), s = Math.sin(t), n = Math.max(1, Math.ceil(w / gap)), k = Math.max(1, Math.ceil(d / gap)); for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const u = (i / n - 0.5) * w, v = (j / k - 0.5) * d; if (!fn(x + u * c + v * s, z - u * s + v * c)) return false; } return true; };

// How far it is to where people walk, and which way
const walkway = (D, x, z, most) => { let best = null; for (const P of D.paths) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1]; if (Math.min(a[0], b[0]) > x + most || Math.max(a[0], b[0]) < x - most || Math.min(a[1], b[1]) > z + most || Math.max(a[1], b[1]) < z - most) continue; const k = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))), X = a[0] + ex * k, Z = a[1] + ez * k, d = hyp(x - X, z - Z); if (d < most && (!best || d < best.d)) best = { d, x: X, z: Z }; } return best; };

// Somewhere near `p` for a pavilion: on open ground, facing the pavement, and not in front of anything. Nothing if there isn't room, and then the station stays behind its shop front
export const pavilion = (C, D, i, p, road) => {
  const A = HALL[i], [w, , d] = A.size, near = D.houses.filter((h) => hyp(h[1] - p.x, h[2] - p.z) < 90).map((h) => ({ x: h[1], z: h[2], t: h[3], w: C.kinds[h[0]].w, d: C.kinds[h[0]].d })), marks = D.marks.map(([, x, z, W, H, t]) => ({ x, z, t, w: W, d: H })), halls = (C.stations ||= []); let best = null;
  const clear = (x, z, g) => road(x, z) > 4.2 && !near.some((b) => within(x, z, b, g)) && !marks.some((b) => within(x, z, b, g + 3)) && !halls.some((b) => within(x, z, b, g + 3)) && !D.lamps.some((q) => hyp(q[0] - x, q[1] - z) < 1.2);
  for (let ox = -60; ox <= 60; ox += 4) for (let oz = -60; oz <= 60; oz += 4) {
    const x = p.x + ox, z = p.z + oz, away = hyp(ox, oz); if (away > 62 || road(x, z) < 6 || inside(x, z, D.kremlin) || hyp(x - 54, z + 21) < 75) continue; const q = walkway(D, x, z, 26); if (!q || q.d < d / 2 + 2.4 || q.d > d / 2 + 13) continue;
    const t = Math.atan2(q.x - x, q.z - z), score = away + (q.d - d / 2) * 1.5; if (best && score >= best.score) continue; if (Object.entries(C.spots).some(([k, s]) => k !== 'm' + i && within(s.x, s.z, { x, z, t, w, d }, 5))) continue;
    if (!dots(x, z, t, w + 1.5, d + 1.5, 1.6, (a, b) => clear(a, b, 1.6))) continue; const fx = x + Math.sin(t) * (d / 2 + 3), fz = z + Math.cos(t) * (d / 2 + 3); if (!dots(fx, fz, t, 7, 5, 1.6, (a, b) => !near.some((n) => within(a, b, n, 0.6)))) continue; best = { x, z, t, w, d, score, A };
  }
  if (best) { halls.push(best); for (const q of D.trees) if (within(q[0], q[1], best, 2.2)) q[3] = 1; } return best && { x: best.x + Math.sin(best.t) * (d / 2 + 1.2), z: best.z + Math.cos(best.t) * (d / 2 + 1.2), face: best.t, off: Math.round(best.score) };
};

export const dress = (C, D, road) => {
  const cells = new Map(), put = []; let count = {};
  for (const h of C.stations || []) { C.start(); C.m.frame(h.x, h.z, h.t, () => h.A.build(C.m, C.fine, C.solid.bind(C), {}), UP); C.finish(h.x, h.z); C.details.at(-1).r = 120; }
  const add = (A, x, z, t, o = {}, extra) => { const k = `${Math.floor(x / 80)},${Math.floor(z / 80)}`; (cells.get(k) || cells.set(k, []).get(k)).push({ A, x, z, t, o, extra }); put.push({ x, z, r: Math.max(A.size[0], A.size[2]) / 2 }); count[A.id] = (count[A.id] || 0) + 1; return true; };
  // Is there room? Off the road, out of the way of people walking, clear of anything solid, and not on top of somewhere that matters
  const room = (A, x, z, t, { walk = 1.1, kerb = 0.5, spot = 9 } = {}) => { const [w, , d] = A.size; if (inside(x, z, D.kremlin) || hyp(x - 54, z + 21) < 60) return false; for (const s of Object.values(C.spots)) if (hyp(s.x - x, s.z - z) < spot) return false; for (const q of put) if (hyp(q.x - x, q.z - z) < q.r + Math.max(w, d) / 2 + 1.5) return false; return dots(x, z, t, w, d, 0.8, (a, b) => { if (road(a, b) < kerb) return false; const p = { x: a, z: b }; C.push(p, 0.45); if (hyp(p.x - a, p.z - b) > 0.02) return false; if (!walk) return true; const q = walkway(D, a, b, 6); return !q || q.d > walk; }); };
  const all = (A, x, z, t, o, extra, how) => room(A, x, z, t, how) && add(A, x, z, t, o, extra), at = (h, u, v) => [h.x + u * Math.cos(h.t) + v * Math.sin(h.t), h.z - u * Math.sin(h.t) + v * Math.cos(h.t)];
  // By every station: somebody selling flowers, a kiosk, and a telephone that takes cards
  (C.stations || []).forEach((h, i) => { for (const [A, side] of [[streetFlowerStall, 1], [streetModernKiosk, -1], [streetPhoneBox, 1], [streetPhoneBox, -1]]) for (const s of [side, -side]) { let done = false; for (const u of [2.8, 4.6, 6.4]) for (const v of [h.d / 2 - 1.5, 0, h.d / 2 + 1, -h.d / 2]) if (!done) { const [x, z] = at(h, s * (h.w / 2 + u), v); done = all(A, x, z, h.t, {}, null, { spot: 4.5 }); } if (done) break; } void i; });
  // Down the length of every street
  C.streets.forEach((e, n) => {
    const from = C.wide[e.a] + 16, to = e.len - C.wide[e.b] - 16, along = (every, fn) => { const last = { 1: -every * 0.7, '-1': -every * 0.3 }; for (let s = from; s < to; s += 9) for (const side of [1, -1]) { if (s - from - last[side] < every) continue; const [x, z, ux, uz] = C.along(e, s); if (fn(side, (k) => [x - uz * side * (e.h + k), z + ux * side * (e.h + k)], Math.atan2(uz * side, -ux * side), Math.atan2(ux, uz), s)) last[side] = s - from; } };
    if (e.h >= 6.5) along(190, (side, p, t) => { for (const k of [4.4, 5, 6, 7.4]) { const [x, z] = p(k); if (all(streetBusShelter, x, z, t)) { const [bx, bz] = p(0); C.bays = C.bays.filter((b) => hyp(b.x - bx, b.z - bz) > 13); return true; } } });
    // Cars come up on the right, so that's the side the hoardings are for
    if (e.h >= 8.5) along(170, (side, p, t, on, s) => { for (const k of [5.4, 6.4, 7.6, 9]) { const [x, z] = p(k), id = ADS[(n * 5 + Math.round(s / 60) + (side > 0 ? 3 : 0)) % ADS.length]; if (all(streetAdBoard, x, z, on + (side > 0 ? Math.PI : 0) + (side > 0 ? -0.25 : 0.25), {}, (m) => { const [a, b, c, d] = boardAt(id); for (const r of [0, 1]) m.frame(0, r ? 0.0797 : 0, r ? Math.PI : 0, () => m.quad('board', [-1.42, 0.69, r ? 0.02 + 0.0797 : 0.105], [1.42, 0.69, r ? 0.02 + 0.0797 : 0.105], [1.42, 2.33, r ? 0.02 + 0.0797 : 0.105], [-1.42, 2.33, r ? 0.02 + 0.0797 : 0.105], [a, b, c, d])); }, { spot: 11 })) return true; } });
    if (e.h >= 4.5) along(260, (side, p, t, on, s) => { for (const k of [4.6, 5.6, 7]) { const [x, z] = p(k); if (all((n + Math.round(s / 90)) % 2 ? streetPhoneBox : streetModernKiosk, x, z, t)) return true; } });
  });
  // Lights where people cross the big streets, one for each way the cars come
  for (const [x, z, a, h] of D.zebra) if (h >= 7.5) for (const s of [-1, 1]) { const c = Math.cos(a), k = Math.sin(a), u = s * (h + 0.75), v = s * 2.7, X = x + u * c + v * k, Z = z - u * k + v * c; if (road(X, Z) > 0.3 && !Object.values(C.spots).some((q) => hyp(q.x - X, q.z - Z) < 4.5) && !put.some((q) => hyp(q.x - X, q.z - Z) < q.r + 0.8) && !D.lamps.some((q) => hyp(q[0] - X, q[1] - Z) < 0.8)) add(streetTrafficLight, X, Z, a + (s > 0 ? 0 : Math.PI), { arm: false }); }
  // Everything within eighty metres is one lot, and it's only drawn when you're near enough to care
  for (const [k, L] of cells) { const [i, j] = k.split(',').map(Number), x = (i + 0.5) * 80, z = (j + 0.5) * 80; C.start(); for (const q of L) C.m.frame(q.x, q.z, q.t, () => { q.A.build(C.m, C.fine, C.solid.bind(C), q.o); q.extra?.(C.m); }, UP); C.finish(x, z); C.sectors.push({ g: C.group.children.at(-2), x, z, near: [], most: 330 }); }
  return (C.dressed = count);
};

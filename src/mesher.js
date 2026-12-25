// Collects boxes, cylinders and flat shapes into a few big meshes, so a whole block of the town is only a handful of draws.
import * as T from '../vendor/three.js';
import { NAMES } from './surface.js';
const hyp = Math.hypot;

export class Mesher {
  constructor() { this.parts = {}; this.f = null; }
  // Build something as if it stood at the origin facing south, and have it appear at x, z turned round
  frame(x, z, turn, fn, y = 0) { const was = this.f, p = this.put([x, y, z]), a = turn + (was?.turn || 0); this.f = { x: p[0], y: p[1], z: p[2], c: Math.cos(a), s: Math.sin(a), turn: a }; fn(); this.f = was; }
  put(p) { const f = this.f; return f ? [f.x + p[0] * f.c + p[2] * f.s, p[1] + (f.y || 0), f.z - p[0] * f.s + p[2] * f.c] : p; }
  way(n) { const f = this.f; return f ? [n[0] * f.c + n[2] * f.s, n[1], -n[0] * f.s + n[2] * f.c] : n; }
  part(key) { return (this.parts[key] ||= { p: [], n: [], u: [], c: [], i: [], x: null }); }
  // Any old points: positions, normals, corners of triangles
  add(key, P, N, I, col = [1, 1, 1], uv) { const m = this.part(key), at = m.p.length / 3; P.forEach((p, i) => { m.p.push(...this.put(p)); m.n.push(...this.way(Array.isArray(N[0]) ? N[i] : N)); m.u.push(...(uv ? uv[i] : [0, 0])); m.c.push(...(Array.isArray(col[0]) ? col[i] : col)); }); for (const i of I) m.i.push(at + i); }
  // Four corners, anticlockwise as you look at the face
  quad(key, a, b, c, d, uv = [0, 0, 1, 1], col = [1, 1, 1], normal) {
    const m = this.part(key), at = m.p.length / 3; let n = normal;
    if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hyp(x, y, z) || 1; n = [x / l, y / l, z / l]; }
    if (this.f) { a = this.put(a); b = this.put(b); c = this.put(c); d = this.put(d); n = this.way(n); }
    m.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]); m.n.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]); m.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); const [r, g, q] = col; m.c.push(r, g, q, r, g, q, r, g, q, r, g, q); m.i.push(at, at + 1, at + 2, at, at + 2, at + 3); return m;
  }
  // x and z are the middle, y is the bottom. `uv` is how many texture tiles there are to a metre; without it the texture is stretched over once.
  box(key, x, y, z, w, h, d, o = {}) {
    const { col = [1, 1, 1], uv, off = [0, 0], top = key, topCol = col, turn = 0, under = false, taper = 1, sides = 'nsew' } = o, c = Math.cos(turn), s = Math.sin(turn), W = w / 2, D = d / 2;
    const at = (px, py, pz) => { const k = py > 0 ? taper : 1; return [x + px * k * c + pz * k * s, y + py, z - px * k * s + pz * k * c]; }, r = (a, b) => (uv ? [off[0], off[1], off[0] + a * uv[0], off[1] + b * uv[1]] : [0, 0, 1, 1]);
    if (sides.includes('s')) this.quad(key, at(-W, 0, D), at(W, 0, D), at(W, h, D), at(-W, h, D), r(w, h), col);
    if (sides.includes('n')) this.quad(key, at(W, 0, -D), at(-W, 0, -D), at(-W, h, -D), at(W, h, -D), r(w, h), col);
    if (sides.includes('e')) this.quad(key, at(W, 0, D), at(W, 0, -D), at(W, h, -D), at(W, h, D), r(d, h), col);
    if (sides.includes('w')) this.quad(key, at(-W, 0, -D), at(-W, 0, D), at(-W, h, D), at(-W, h, -D), r(d, h), col);
    if (top) this.quad(top, at(-W, h, D), at(W, h, D), at(W, h, -D), at(-W, h, -D), top === key ? r(w, d) : [0, 0, w / 6, d / 6], topCol);
    if (under) this.quad(key, at(-W, 0, -D), at(W, 0, -D), at(W, 0, D), at(-W, 0, D), r(w, d), col);
  }
  // Upright, or lying along x or z. Round to look at, not faceted
  tube(key, x, y, z, r0, r1, h, o = {}) {
    const { col = [1, 1, 1], n = 10, axis = 'y', cap = true, uv = [1, 1] } = o, turn = (a, b, c) => (axis === 'x' ? [b, a, c] : axis === 'z' ? [a, c, b] : [a, b, c]), flip = axis !== 'y', P = [], N = [], I = [], V = [], sl = (r0 - r1) / Math.max(Math.abs(h), 1e-3), k = 1 / hyp(1, sl);
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (const [r, b, v] of [[r0, 0, 0], [r1, h, uv[1]]]) { const p = turn(s * r, b, c * r); P.push([x + p[0], y + p[1], z + p[2]]); N.push(turn(s * k, sl * k, c * k)); V.push([(i / n) * uv[0], v]); } if (i < n) { const q = i * 2; flip ? I.push(q, q + 1, q + 3, q, q + 3, q + 2) : I.push(q, q + 2, q + 3, q, q + 3, q + 1); } }
    if (cap) for (const [r, b, s] of [[r1, h, 1], [r0, 0, -1]]) if (r > 0.012 && (s > 0 || cap === 'both' || flip)) { const at = P.length, nn = turn(0, s, 0), e = turn(0, b, 0); P.push([x + e[0], y + e[1], z + e[2]]); N.push(nn); V.push([0, 0]); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, p = turn(Math.sin(a) * r, b, Math.cos(a) * r); P.push([x + p[0], y + p[1], z + p[2]]); N.push(nn); V.push([0, 0]); if (i < n) (s > 0) !== flip ? I.push(at, at + i + 1, at + i + 2) : I.push(at, at + i + 2, at + i + 1); } }
    this.add(key, P, N, I, col, V);
  }
  // A bent rod through a list of points
  rod(key, pts, r, o = {}) {
    const { col = [1, 1, 1], n = 6 } = o, P = [], N = [], I = [], m = pts.length; let U = null; for (let i = 0; i < m; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hyp(...t) || 1; t[0] /= l; t[1] /= l; t[2] /= l; const ref = U || (Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), dt = ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2]; U = [ref[0] - t[0] * dt, ref[1] - t[1] * dt, ref[2] - t[2] * dt]; const q = hyp(...U) || 1; U = U.map((v) => v / q); const W = [t[1] * U[2] - t[2] * U[1], t[2] * U[0] - t[0] * U[2], t[0] * U[1] - t[1] * U[0]], R = Array.isArray(r) ? r[i] : r;
      for (let j = 0; j <= n; j++) { const e = (j / n) * Math.PI * 2, c = Math.cos(e), s = Math.sin(e), d = [U[0] * c + W[0] * s, U[1] * c + W[1] * s, U[2] * c + W[2] * s]; P.push([pts[i][0] + d[0] * R, pts[i][1] + d[1] * R, pts[i][2] + d[2] * R]); N.push(d); if (j < n && i < m - 1) { const q0 = i * (n + 1) + j, q1 = q0 + n + 1; I.push(q0, q0 + 1, q1 + 1, q0, q1 + 1, q1); } } }
    this.add(key, P, N, I, col);
  }
  ball(key, x, y, z, r, o = {}) { const { col = [1, 1, 1], n = 10, m = 6, sy = 1, sx = 1, sz = 1 } = o; this.lathe(key, x, y, z, Array.from({ length: m + 1 }, (_, j) => { const b = (j / m) * Math.PI, s = Math.max(1e-3, Math.sin(b)); return [-Math.cos(b) * r * sy, s * r * sx, s * r * sz]; }), { col, n }); }
  // A smooth shape turned round an upright line: rings of [height, half-width, half-depth, forward]
  lathe(key, x, y, z, rings, o = {}) {
    const { col = [1, 1, 1], n = 10 } = o, R = rings.length, P = [], N = [], I = [], K = [], V = [];
    for (let j = 0; j < R; j++) { const [h, a, b = a, f = 0] = rings[j], p = rings[Math.max(0, j - 1)], q = rings[Math.min(R - 1, j + 1)], dr = (p[1] + (p[2] ?? p[1]) - q[1] - (q[2] ?? q[1])) / 2, dh = q[0] - p[0]; for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), l = hyp(s * dh, c * dh, dr) || 1; P.push([x + s * a, y + h, z + c * b + f]); N.push([(s * dh) / l, dr / l, (c * dh) / l]); K.push(o.ring?.[j] || col); V.push([i / n, j / R]); } }
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 2, d = a + n + 1; I.push(a, b, c, a, c, d); }
    this.add(key, P, N, I, K, V);
  }
  // A flat shape on the ground
  flat(key, x0, z0, x1, z1, y, o = {}) { const { col = [1, 1, 1], uv = 0.25 } = o; this.quad(key, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [x0 * uv, -z1 * uv, x1 * uv, -z0 * uv], col, [0, 1, 0]); }
  // One mesh out of several parts that share a material
  geometry(...keys) {
    const L = keys.map((k) => [this.parts[k], NAMES[k]]).filter(([m]) => m), n = L.reduce((s, [m]) => s + m.p.length / 3, 0), t = L.reduce((s, [m]) => s + m.i.length, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), V = new Float32Array(n * 2), C = new Uint16Array(n * 4).fill(65535), I = n > 65535 ? new Uint32Array(t) : new Uint16Array(t), S = L.some(([m, d]) => d || m.x?.surf) && new Uint8Array(n * 4), X = L[0][0].x, E = X && Object.fromEntries(Object.keys(X).filter((k) => k !== 'surf').map((k) => [k, X[k].length / (n * 4) === 1 ? (k === 'room' ? new Uint8Array(X[k]) : new Float32Array(X[k])) : null]));
    let at = 0, it = 0; for (const [m, d] of L) { const c = m.p.length / 3; P.set(m.p, at * 3); V.set(m.u, at * 2); for (let i = 0; i < c; i++) { for (let j = 0; j < 3; j++) { N[(at + i) * 4 + j] = Math.round(m.n[i * 3 + j] * 127); C[(at + i) * 4 + j] = Math.min(65535, Math.max(0, m.c[i * 3 + j]) * 65535); } if (S) S.set(m.x?.surf ? m.x.surf.slice(i * 4, i * 4 + 4) : [d[1], d[2], d[3], 0], (at + i) * 4); } for (let i = 0; i < m.i.length; i++) I[it + i] = m.i[i] + at; at += c; it += m.i.length; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(V, 2)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); if (S) g.setAttribute('surf', new T.BufferAttribute(S, 4)); for (const k in E || {}) if (E[k]) g.setAttribute(k, new T.BufferAttribute(E[k], 4)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  build(mats, { cast = true, receive = true } = {}) {
    const g = new T.Group(), by = {}; for (const k in this.parts) if (this.parts[k].i.length) (by[NAMES[k]?.[0] || k] ||= []).push(k);
    for (const k in by) { const mesh = new T.Mesh(this.geometry(...by[k]), mats[k]); mesh.name = k; mesh.castShadow = cast && !mats[k].userData.flat; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false; g.add(mesh); } return g;
  }
}
export const hex = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };

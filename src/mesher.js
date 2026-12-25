// Collects boxes, cylinders and flat shapes into a few big meshes, so a whole block of the city is only a handful of draws.
import * as T from '../vendor/three.js';

export class Mesher {
  constructor() { this.parts = {}; this.f = null; }
  // Build something as if it stood at the origin facing south, and have it appear at x, z turned round
  frame(x, z, turn, fn) { const was = this.f, p = this.put([x, 0, z]), a = turn + (was?.turn || 0); this.f = { x: p[0], z: p[2], c: Math.cos(a), s: Math.sin(a), turn: a }; fn(); this.f = was; }
  put(p) { const f = this.f; return f ? [f.x + p[0] * f.c + p[2] * f.s, p[1], f.z - p[0] * f.s + p[2] * f.c] : p; }
  part(key) { return (this.parts[key] ||= { p: [], n: [], u: [], c: [], i: [], b: [] }); }
  // Four corners, anticlockwise as you look at the face
  quad(key, a, b, c, d, uv = [0, 0, 1, 1], col = [1, 1, 1], normal) {
    const m = this.part(key), at = m.p.length / 3, f = this.f; let n = normal;
    if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; n = [x / l, y / l, z / l]; }
    if (f) { a = this.put(a); b = this.put(b); c = this.put(c); d = this.put(d); n = [n[0] * f.c + n[2] * f.s, n[1], -n[0] * f.s + n[2] * f.c]; }
    m.p.push(...a, ...b, ...c, ...d); m.n.push(...n, ...n, ...n, ...n); m.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); m.c.push(...col, ...col, ...col, ...col); if (this.bone !== undefined) m.b.push(this.bone, this.bone, this.bone, this.bone); m.i.push(at, at + 1, at + 2, at, at + 2, at + 3);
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
  // Upright, or lying along x or z
  tube(key, x, y, z, r0, r1, h, o = {}) {
    const { col = [1, 1, 1], n = 10, axis = 'y', cap = true, uv = [1, 1] } = o, turn = (a, b, c) => (axis === 'x' ? [x + b, y + a, z + c] : axis === 'z' ? [x + a, y + c, z + b] : [x + a, y + b, z + c]), flip = axis !== 'y';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, A = turn(Math.sin(a) * r0, 0, Math.cos(a) * r0), B = turn(Math.sin(b) * r0, 0, Math.cos(b) * r0), C = turn(Math.sin(b) * r1, h, Math.cos(b) * r1), D = turn(Math.sin(a) * r1, h, Math.cos(a) * r1), u = [(i / n) * uv[0], 0, ((i + 1) / n) * uv[0], uv[1]];
      flip ? this.quad(key, B, A, D, C, u, col) : this.quad(key, A, B, C, D, u, col);
      if (cap && r1 > 0.01) { const t = turn(0, h, 0); flip ? this.quad(key, t, C, D, t, [0, 0, 0, 0], col, turn(0, 1, 0).map((v, k) => v - [x, y, z][k])) : this.quad(key, t, D, C, t, [0, 0, 0, 0], col, [0, 1, 0]); }
    }
  }
  ball(key, x, y, z, r, o = {}) {
    const { col = [1, 1, 1], n = 8, m = 5, sy = 1, sx = 1, sz = 1 } = o, at = (i, j) => { const a = (i / n) * 6.2832, b = (j / m) * 3.1416; return [x + Math.sin(a) * Math.sin(b) * r * sx, y - Math.cos(b) * r * sy, z + Math.cos(a) * Math.sin(b) * r * sz]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = at(i, j), C = at(i + 1, j + 1), q = [(A[0] + C[0]) / 2 - x, (A[1] + C[1]) / 2 - y, (A[2] + C[2]) / 2 - z], l = Math.hypot(...q) || 1; this.quad(key, A, at(i + 1, j), C, at(i, j + 1), [0, 0, 1, 1], col, q.map((v) => v / l)); }
  }
  // A smooth shape turned round an upright line: rings of [height, half-width, half-depth, forward]
  lathe(key, x, y, z, rings, o = {}) {
    const { col = [1, 1, 1], n = 10 } = o, m = this.part(key), at = m.p.length / 3, R = rings.length;
    for (let j = 0; j < R; j++) { const [h, a, b, f = 0] = rings[j], p = rings[Math.max(0, j - 1)], q = rings[Math.min(R - 1, j + 1)], slope = ((p[1] + p[2]) / 2 - (q[1] + q[2]) / 2) / Math.max(1e-3, Math.abs(q[0] - p[0])); for (let i = 0; i <= n; i++) { const t = (i / n) * 6.2832, s = Math.sin(t), c = Math.cos(t), l = Math.hypot(s, c, slope); m.p.push(x + s * a, y + h, z + c * b + f); m.n.push(s / l, slope / l, c / l); m.u.push(i / n, j / R); m.c.push(...(o.ring?.[j] || col)); if (this.bone !== undefined) m.b.push(this.bone); } }
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const a = at + j * (n + 1) + i, b = a + 1, c = a + n + 2, d = a + n + 1; rings[j + 1][0] >= rings[j][0] ? m.i.push(a, b, c, a, c, d) : m.i.push(b, a, d, b, d, c); }
  }
  // A flat shape on the ground
  flat(key, x0, z0, x1, z1, y, o = {}) { const { col = [1, 1, 1], uv = 0.25 } = o; this.quad(key, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [x0 * uv, -z1 * uv, x1 * uv, -z0 * uv], col, [0, 1, 0]); }
  geometry(key) {
    const m = this.parts[key], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(m.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(m.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(m.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(m.c, 3)); if (m.b.length) { const s = new Uint16Array(m.b.length * 4), w = new Float32Array(m.b.length * 4); m.b.forEach((v, i) => { s[i * 4] = v; w[i * 4] = 1; }); g.setAttribute('skinIndex', new T.BufferAttribute(s, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); } g.setIndex(m.i); return g;
  }
  build(mats, { cast = true, receive = true } = {}) {
    const g = new T.Group(); for (const k in this.parts) { const mesh = new T.Mesh(this.geometry(k), mats[k]); mesh.castShadow = cast && !mats[k].userData.flat; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false; g.add(mesh); } return g;
  }
}
export const hex = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };

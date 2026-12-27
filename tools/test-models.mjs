// Checks library models against docs/models/README.md without a browser: size, budget, floating pieces, hidden glass, missing undersides, collision.
//   node tools/test-models.mjs src/lib-street.js [more files]      ! has to be fixed    ? is worth a look
import { pathToFileURL } from 'node:url';
import { Mesher } from '../src/mesher.js';
import { NAMES } from '../src/surface.js';

const PLAIN = new Set(['window', 'clear', 'lamp', 'tube', 'neon', 'bulb', 'gold', 'rusty', 'marble', 'cloth', 'ice', 'mirror']); // materials that need nothing but a shape
const SHEET = new Set(['sign', 'print', 'goods', 'board', 'decal', 'screen']), HOUSE = new Set(['glass', 'wall']), SEEN = new Set(['window', 'clear', 'lamp', 'tube', 'neon', 'sign', 'print', 'board', 'screen']);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), at = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], cm = (v) => Math.round(v * 100) / 100;
const EYE = 1.7, LOW = 0.35, HIGH = 1.65; // how high a person looks from, and the part of them that bumps into things

// Every box, tube, rod and so on is noted down separately, with its triangles
const pieces = (level, list) => {
  const m = new Mesher(); let deep = 0;
  for (const k of ['box', 'tube', 'rod', 'lathe', 'ball', 'flat', 'quad', 'add']) {
    const own = m[k]; m[k] = (key, ...a) => {
      if (deep) return own.call(m, key, ...a);
      const from = Object.fromEntries(Object.entries(m.parts).map(([n, p]) => [n, p.i.length])); deep++; const out = own.call(m, key, ...a); deep--; const T = [], o = a.at(-1) || {};
      for (const [n, p] of Object.entries(m.parts)) for (let i = from[n] || 0; i < p.i.length; i += 3) { const v = [0, 1, 2].map((j) => p.p.slice(p.i[i + j] * 3, p.i[i + j] * 3 + 3)), n0 = cross(sub(v[1], v[0]), sub(v[2], v[0])), l = len(n0); if (l > 1e-9) T.push({ v, n: n0.map((q) => q / l), area: l / 2 }); }
      const P = T.flatMap((t) => t.v), lo = [0, 1, 2].map((i) => Math.min(...P.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...P.map((p) => p[i])));
      list.push({ level, kind: k, key, T, lo, hi, col: Array.isArray(o.col?.[0]) ? o.col[0] : o.col || [1, 1, 1], under: k !== 'box' || !!o.under, square: k === 'box' && !m.f && !o.turn && !(o.taper < 1) }); return out;
    };
  }
  return m;
};
const name = (p) => `${p.key} ${p.kind} at (${p.lo.map((v, i) => cm((v + p.hi[i]) / 2)).join(', ')}), ${p.hi.map((v, i) => cm(v - p.lo[i])).join(' × ')} m`;
// Dots spread over a piece, close enough together that nothing slips between them
const spread = (p, gap) => p.T.flatMap((t) => { const n = Math.min(60, Math.max(1, Math.ceil(Math.max(len(sub(t.v[1], t.v[0])), len(sub(t.v[2], t.v[0])), len(sub(t.v[2], t.v[1]))) / gap))), out = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = i / n, b = j / n; out.push({ p: at(at(t.v[0], sub(t.v[1], t.v[0]), a), sub(t.v[2], t.v[0]), b), n: t.n, area: (t.area * 2) / ((n + 1) * (n + 2)) }); } return out; });
const dots = (p) => (p.dots ||= spread(p, 0.05)), few = (p) => (p.few ||= spread(p, Math.max(0.12, Math.max(...p.hi.map((v, i) => v - p.lo[i])) / 16)));
const gapTo = (q, t) => { // from a dot to a triangle
  const d = dot(sub(q, t.v[0]), t.n), f = at(q, t.n, -d); let out = false, best = Infinity;
  for (let i = 0; i < 3; i++) { const a = t.v[i], e = sub(t.v[(i + 1) % 3], a), k = Math.max(0, Math.min(1, dot(sub(q, a), e) / dot(e, e))); best = Math.min(best, len(sub(q, at(a, e, k)))); if (dot(cross(e, sub(f, a)), t.n) < -1e-9) out = true; } return out ? best : Math.abs(d);
};
const near = (a, b, g) => a.lo.every((v, i) => v <= b.hi[i] + g && a.hi[i] >= b.lo[i] - g), within = (a, b) => a.lo.every((v, i) => v >= b.lo[i] - 0.001 && a.hi[i] <= b.hi[i] + 0.001);
const touch = (a, b) => { if (!near(a, b, 0.015)) return false; if (a.square && b.square) return true; if (a.kind === 'box' && b.kind === 'box' && (within(a, b) || within(b, a))) return true; for (const [x, y] of [[a, b], [b, a]]) for (const d of dots(x)) if (near({ lo: d.p, hi: d.p }, y, 0.02) && y.T.some((t) => gapTo(d.p, t) < 0.02)) return true; return false; };
const apart = (a, b) => { if (a.square && b.square) return Math.hypot(...[0, 1, 2].map((i) => Math.max(0, a.lo[i] - b.hi[i], b.lo[i] - a.hi[i]))); let g = Infinity; for (const [x, y] of [[a, b], [b, a]]) for (const d of few(x)) for (const t of y.T) g = Math.min(g, gapTo(d.p, t)); return g; };
const hit = (o, d, list, most) => { let best = null; const e = at(o, d, most), box = { lo: o.map((v, i) => Math.min(v, e[i])), hi: o.map((v, i) => Math.max(v, e[i])) }; for (const p of list) if (near(p, box, 0.001)) for (const t of p.T) { if (dot(t.n, d) <= 1e-6) continue; const k = dot(sub(t.v[0], o), t.n) / dot(d, t.n); if (k < 0.0005 || k > most || (best && k >= best.k)) continue; const q = at(o, d, k); if ([0, 1, 2].every((i) => dot(cross(sub(t.v[(i + 1) % 3], t.v[i]), sub(q, t.v[i])), t.n) >= -1e-9)) best = { k, p }; } return best; };

// The widest thing that could get from in front to the middle without touching anything you can see or bump into
const wayIn = (L, S, lo, hi) => {
  const G = Math.max(0.04, (hi[0] - lo[0]) / 250), x0 = lo[0] - 1, z0 = lo[2] - 1, W = Math.ceil((hi[0] - lo[0] + 2) / G), H = Math.ceil((hi[2] - lo[2] + 2) / G), full = new Set(), put = (x, z) => full.add(Math.round((x - x0) / G) + Math.round((z - z0) / G) * W); for (const p of L) for (const d of dots(p)) if (d.p[1] > LOW && d.p[1] < HIGH) put(d.p[0], d.p[2]);
  for (const s of S) for (let x = s.x - s.w / 2; x <= s.x + s.w / 2 + 0.001; x += Math.min(G, s.w)) for (let z = s.z - s.d / 2; z <= s.z + s.d / 2 + 0.001; z += Math.min(G, s.d)) put(x, z);
  const Q = 30, P = [...full].map((i) => [i % W, Math.floor(i / W)]), far = new Float32Array(W * H).fill(Q); for (const [a, b] of P) for (let z = Math.max(0, b - Q); z <= Math.min(H - 1, b + Q); z++) for (let x = Math.max(0, a - Q); x <= Math.min(W - 1, a + Q); x++) { const d = Math.hypot(a - x, b - z); if (d < far[x + z * W]) far[x + z * W] = d; }
  const mid = Math.round(((lo[0] + hi[0]) / 2 - x0) / G) + Math.round(((lo[2] + hi[2]) / 2 - z0) / G) * W; if (far[mid] < 2 || P.length < 3) return null; let a = 0, b = Q; while (b - a > 0.25) { const r = (a + b) / 2, on = new Uint8Array(W * H), todo = []; for (let x = 0; x < W; x++) if (far[x + (H - 1) * W] >= r) { on[x + (H - 1) * W] = 1; todo.push(x + (H - 1) * W); } let got = false; while (todo.length && !got) { const i = todo.pop(), x = i % W, z = Math.floor(i / W); if (Math.hypot(x - (mid % W), z - Math.floor(mid / W)) < 8) got = true; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Z = z + v, k = X + Z * W; if (X < 0 || Z < Math.floor(mid / W) - 4 || X >= W || Z >= H || on[k] || far[k] < r) continue; on[k] = 1; todo.push(k); } } if (got) a = r; else b = r; } return Math.max(0, a * 2 * G);
};

export const check = (A) => {
  const bad = [], look = [], L = [], S = [], tris = (l) => L.filter((p) => p.level === l).reduce((s, p) => s + p.T.length, 0); A.build(pieces('m', L), pieces('fine', L), (x, z, w, d, h = 3, tag) => S.push({ x, z, w, d, h, tag }), {});
  const M = L.filter((p) => p.level === 'm'), F = L.filter((p) => p.level === 'fine'), lo = [0, 1, 2].map((i) => Math.min(...L.map((p) => p.lo[i]))), hi = [0, 1, 2].map((i) => Math.max(...L.map((p) => p.hi[i]))), real = hi.map((v, i) => cm(v - lo[i])), solidP = L.filter((p) => p.key !== 'clear');
  // What it says about itself
  if (!A.id || !Array.isArray(A.towns) || !A.towns.length || A.towns.some((t) => t !== 1 && t !== 2)) bad.push('needs an `id`, and `towns` as [1], [2] or [1, 2]');
  if (!A.size || real.some((v, i) => Math.abs(v - A.size[i]) > 0.1)) look.push(`\`size\` says ${A.size?.join(' × ')}, but it's really ${real.join(' × ')}`);
  if (Math.abs(lo[1]) > 0.005) bad.push(lo[1] > 0 ? `starts ${cm(lo[1])} m above the ground` : `goes ${cm(-lo[1])} m under the ground, where nobody can see it`);
  for (const i of [0, 2]) if (Math.abs(lo[i] + hi[i]) / 2 > 0.15) look.push(`the middle is ${cm((lo[i] + hi[i]) / 2)} m off along ${'xyz'[i]}`);
  for (const k of new Set(L.map((p) => p.key))) if (HOUSE.has(k)) bad.push(`\`${k}\` can't be used directly, see part 3`); else if (SHEET.has(k)) look.push(`\`${k}\` needs a slot in a shared sheet`); else if (!NAMES[k] && !PLAIN.has(k)) bad.push(`there's no material called \`${k}\``);
  const lit = [...new Set(L.filter((p) => p.key === 'lamp' && Math.max(...p.col) - Math.min(...p.col) > 0.12).map((p) => p.col.map(cm).join(', ')))]; if (lit.length > 1) bad.push('`lamp` is always the same warm white, so different colours all come out alike. Use `neon`');
  const [a, n] = [tris('m'), tris('fine')], [most, mostNear] = A.budget || (Math.max(real[0], real[2]) > 10 ? [real[1] > 25 ? 9000 : 4000, 30000] : [500, 2500]); if (a > most) bad.push(`${a} triangles always drawn, budget ${most}`); if (n > mostNear) bad.push(`${n} triangles close by, budget ${mostNear}`);
  // Anything that isn't joined, through its neighbours, to something on the ground
  for (const [set, when] of [[M, 'from far off'], [L, 'close by']]) {
    const low = Math.min(...set.map((p) => p.lo[1])), on = new Set(set.filter((p) => p.lo[1] < low + 0.02)), todo = [...on]; while (todo.length) { const q = todo.pop(); for (const p of set) if (!on.has(p) && touch(p, q)) { on.add(p); todo.push(p); } }
    const off = new Set(set.filter((p) => !on.has(p))); while (off.size) { const g = [off.values().next().value]; off.delete(g[0]); for (const q of g) for (const p of off) if (touch(p, q)) { off.delete(p); g.push(p); } if (g.some((p) => p.loose)) continue; g.forEach((p) => { p.loose = true; }); g.sort((a, b) => b.T.reduce((t, q) => t + q.area, 0) - a.T.reduce((t, q) => t + q.area, 0)); let gap = Infinity; for (const p of g) for (const q of on) if (near(p, q, Math.min(gap, 1.5))) gap = Math.min(gap, apart(p, q)); (gap < 0.04 ? look : bad).push(`${gap < 0.04 ? 'doesn’t quite touch' : 'floats'} (${gap < 9 ? Math.round(gap * 100) + ' cm gap' : 'nothing near it'}, ${when}): ${name(g[0])}${g.length > 1 ? `, and ${g.length - 1} more on it` : ''}`); }
  }
  // Glass, lights and signs that are behind something solid, looked at from outside
  for (const p of L.filter((q) => SEEN.has(q.key) && q.kind !== 'rod')) {
    const by = new Map(); for (const d of few(p)) { if (Math.abs(d.n[1]) > 0.5) continue; const k = Math.abs(d.n[0]) > Math.abs(d.n[2]) ? 0 : 2; if (p.hi[k] - p.lo[k] > 0.4 && p.key !== 'lamp') continue; const side = `${d.n[k] > 0 ? '+' : '-'}${'xyz'[k]}`, h = hit(d.p, d.n, solidP.filter((q) => q !== p && (p.level === 'fine' || q.level === 'm')), 0.35), s = by.get(side) || by.set(side, { n: 0, c: 0, w: null, out: (p.lo[k] + p.hi[k]) / 2 * d.n[k] > -0.05, area: 0 }).get(side); s.n++; if (h) { s.c++; s.w = h.p; } }
    const out = [...by].filter(([, s]) => s.out && s.n > 4), big = Math.max(0, ...out.map(([, s]) => s.n)); for (const [side, s] of out) if (s.n > big * 0.5 && s.c / s.n > 0.8) (side === '+z' || out.length < 2 ? bad : look).push(`hidden: ${name(p)}. From ${side} it's behind ${name(s.w)}`);
  }
  // A close-up plate laid over something, so it changes as you walk up
  for (const p of M) { const D = few(p).filter((d) => Math.abs(d.n[1]) < 0.5 && !hit(d.p, d.n, M.filter((q) => q !== p && q.key !== 'clear'), 0.6)); if (D.length < 12) continue; for (const f of F) if (f.key !== 'clear' && near(p, f, 0.1)) { const by = new Map(), sum = (l) => l.reduce((t, d) => t + d.area, 0); for (const d of D) { const k = d.n.map((v) => Math.round(v * 8)).join(); (by.get(k) || by.set(k, []).get(k)).push(d); } if ([...by.values()].some((l) => sum(l) > sum(D) * 0.3 && sum(l.filter((d) => hit(d.p, d.n, [f], 0.12))) > sum(l) * 0.7)) bad.push(`changes as you walk up: ${name(p)} disappears behind ${name(f)}`); } }
  // Seen from below, a box with no underside is see-through
  for (const p of L) if (!p.under && p.lo[1] > EYE && Math.min(p.hi[0] - p.lo[0], p.hi[2] - p.lo[2]) > 0.2) { const x = [0.15, 0.5, 0.85].flatMap((u) => [0.15, 0.5, 0.85].map((v) => [p.lo[0] + (p.hi[0] - p.lo[0]) * u, p.lo[1], p.lo[2] + (p.hi[2] - p.lo[2]) * v])), open = x.filter((q) => !L.some((o) => o !== p && o.lo[0] <= q[0] && o.hi[0] >= q[0] && o.lo[2] <= q[2] && o.hi[2] >= q[2] && o.lo[1] < q[1] - 0.001 && o.hi[1] >= q[1] - 0.03)).length; if (open > 3) look.push(`no underside: ${name(p)}. Add \`under: true\``); }
  // Two faces in exactly the same place shimmer
  L.forEach((p, n0) => { if (p.square) for (const q of L.slice(n0 + 1)) if (q.square && near(p, q, 0.002) && (p.key !== q.key || p.col.join() !== q.col.join())) for (const i of [0, 1, 2]) for (const e of ['lo', 'hi']) { if (Math.abs(p[e][i] - q[e][i]) > 0.0015 || (i === 1 && e === 'lo')) continue; const [u, v] = [0, 1, 2].filter((k) => k !== i).map((k) => Math.min(p.hi[k], q.hi[k]) - Math.max(p.lo[k], q.lo[k])); if (Math.min(u, v) > 0.03 && u * v > 0.1) look.push(`shimmers: ${name(p)} and ${name(q)} share a face`); } });
  // Things at body height with nothing to stop you, and walls you can't see
  const inBox = (x, z, g) => S.some((s) => Math.abs(x - s.x) < s.w / 2 + g && Math.abs(z - s.z) < s.d / 2 + g);
  if (!S.length) bad.push('no collision at all'); const through = [];
  for (const p of L) { const D = dots(p).filter((d) => d.p[1] > LOW && d.p[1] < HIGH); if (D.length < 12 || Math.max(p.hi[0] - p.lo[0], p.hi[2] - p.lo[2]) < 0.15) continue; const open = D.filter((d) => !inBox(d.p[0], d.p[2], 0.2)), f = open.length / D.length, wide = Math.max(...[0, 2].map((i) => Math.max(...open.map((d) => d.p[i])) - Math.min(...open.map((d) => d.p[i])))); if (p.key !== 'cloth' && f > 0.4 && wide > 0.4 && !(p.level === 'fine' && through.some((q) => near(p, q.p, 0)))) through.push({ p, f }); }
  for (const { p, f } of through) (Math.max(p.hi[0] - p.lo[0], p.hi[2] - p.lo[2]) > 0.3 ? bad : look).push(`you walk through ${Math.round(f * 100)}% of ${name(p)}`);
  for (const s of S) { let miss = 0, all = 0; for (let u = 0; u < 1.01; u += 0.1) for (let v = 0; v < 1.01; v += 0.1) { if (u > 0.05 && u < 0.95 && v > 0.05 && v < 0.95) continue; const x = s.x + (u - 0.5) * s.w, z = s.z + (v - 0.5) * s.d; if (S.some((q) => q !== s && Math.abs(x - q.x) < q.w / 2 && Math.abs(z - q.z) < q.d / 2)) continue; all++; if (!L.some((p) => p.hi[1] > 0.4 && p.lo[1] < 1.7 && x > p.lo[0] - 0.12 && x < p.hi[0] + 0.12 && z > p.lo[2] - 0.12 && z < p.hi[2] + 0.12)) miss++; } if (all && miss / all > 0.3) look.push(`an invisible wall at (${cm(s.x)}, ${cm(s.z)}), ${cm(s.w)} × ${cm(s.d)} m`); }
  const way = wayIn(L, S, lo, hi), open = S.length ? wayIn([], S, lo, hi) : null; if (way != null && open > 0.7 && way < 0.75) bad.push(`the collision lets you into the middle from the front, but what you can see leaves ${way < 0.05 ? 'no gap' : `a gap of ${cm(way)} m`}. Leave 0.75 m, or close it off`);
  const tidy = (l) => { const m = new Map(); for (const t of l) { const k = t.replace(/ at \([^)]*\)/g, '').replace(/\d+(?=%)/, ''), q = m.get(k); if (q) q.n++; else m.set(k, { t, n: 1 }); } return [...m.values()].map(({ t, n: c }) => (c > 1 ? `${t}   (and ${c - 1} more like it)` : t)); };
  return { way, id: A.id, always: a, near: n, real, boxes: S.length, bad: tidy(bad), look: tidy(look) };
};

if (process.argv[2]) {
  let wrong = 0; for (const f of process.argv.slice(2)) { const mod = await import(pathToFileURL(f).href), seen = new Set(Object.values(mod).flat().filter((v) => v && typeof v.build === 'function')); if (!seen.size) { console.log(`${f}: nothing with a build()`); wrong++; }
    for (const A of seen) { const r = check(A); wrong += r.bad.length; console.log(`\n${r.id}   ${r.always} always, ${r.near} close by, ${r.boxes} collision boxes, ${r.real.join(' × ')} m${r.way != null ? `, way in ${cm(r.way)} m` : ''}${r.bad.length || r.look.length ? '' : '   fine'}`); for (const b of r.bad) console.log('  ! ' + b); for (const b of r.look) console.log('  ? ' + b); } }
  console.log(`\n${wrong ? wrong + ' to fix' : 'No problems.'}`); process.exitCode = wrong ? 1 : 0;
}

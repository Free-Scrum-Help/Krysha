// What the missions in Moscow are put together from, so that each chapter only has to say what's different about it.
import { S, far, rnd, clamp } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, choose, go, leg, talk, todo, until, wait, gang, wheels, soon, black } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { spot, kerb, beside, mark, mine, pickup, wave, back } from './moscow2.js';
let G; export const init = (g) => (G = g);

// ── People ──
// Somebody to go and talk to
export const see = async (code, p, look, text, lines, { r = 3.3, foot = false, held = '', idle = '' } = {}) => { const n = cast(code, p, look ? { look } : {}); G.city.push(n, 0.4); if (held) n.hold(held); if (idle) { n.watch = false; n.idle = n.pose = idle; } if (text) await go(text, n, r, { foot }); if (lines) await talk(n, lines); return n; };
// A choice, remembered under a name, that goes into the four columns
export const ask = async (key, ...L) => { const c = await choose(L.map(([icon, title, sub]) => ({ icon, title, sub }))); if (key) S.flags[key] = c; for (const [k, n] of Object.entries(L[c][3] || {})) mark(k, n); return c; };
export const leave = (n, v = 1.7) => { if (!n || n.gone) return; n.hold(null); n.watch = false; n.mode = 'script'; n.script = (dt) => step(n, n.x - G.you.x, n.z - G.you.z, v, dt); soon(9, () => n.remove()); };
// Some of the public, standing about and looking at whatever it is
export const crowd = (p, n, { looks = ['man', 'woman', 'worker', 'babushka', 'girl', 'clerk'], wide = 9, deep = 4, face = 0, pose = 'talk' } = {}) => Array.from({ length: n }, (_, i) => { const q = beside(p, ((i + 0.5) / n - 0.5) * wide + rnd(-0.4, 0.4), 1 + (i % 2) * 1.5 + rnd(0, deep - 2.5), face + rnd(-0.4, 0.4)); G.city.push(q, 0.5); const m = cast(looks[i % looks.length], q, { code: null }); m.watch = false; m.idle = m.pose = i % 3 ? pose : 'idle'; return m; });
export const fight = (p, n, text, o = {}) => wave(() => gang(p, n, { looks: ['guard', 'rival'], hp: 52, hit: 8, bat: 1, ...o }), text);
// Stand your ground while they come in lots. If they put you down, it's from the first lot again, not from the start of the chapter
export const stand = (p, lots, text) => leg(async () => { S.hp = Math.max(S.hp, 90); await st.hold(p, lots, text); });
export const say = (t) => G.hud.page(t);
// Off they go, on foot, to a place
export const toward = (n, q, v = 2.1) => { n.watch = false; n.mode = 'script'; let t = 0; n.script = (dt) => { if (far(n.x, n.z, q.x, q.z) > 0.9 && (t += dt) < 30) return step(n, q.x - n.x, q.z - n.z, v, dt); n.mode = 'stand'; n.script = null; n.speed = 0; n.pose = n.idle = 'idle'; n.watch = true; }; };

// ── Driving somebody somewhere ── `who` can be nobody, one or several. If it goes wrong, everybody's back where they got in
export const drive = async (who, from, text, to, { talk: t, get = 'Get them in the car.', ...o } = {}) => {
  const L = [].concat(who || []); await leg(async (k) => { if (k) L.forEach((n, i) => back(n, beside(from, i * 1.3, 0))); for (const n of L) await pickup(n, get); if (!G.car) await wheels('Get in the car.', mine(), 6); if (t && !k) soon(1, () => void chat(t)); await road.run(G.car, text, to, { kind: ['bumer', 'volga'], hp: 62, v: 19.5, r: 16, ...o }); L.forEach((n) => { st.outOf(n); const q = st.ashore({ x: n.x, z: n.z }); if (far(q.x, q.z, n.x, n.z) > 0.5) toward(n, q); }); });
};
// Nobody's looking for you, as long as you drive like somebody who's got nothing in the back
export const calmly = async (text, to, { max = 13, r = 15, why = 'You were going so fast that a militsiya man blew his whistle, and then he looked in the back.' } = {}) => {
  let over = 0; const car = G.car, bumps = car.swiped || 0, hp = car.hp, off = st.each((dt) => { const v = G.car ? Math.hypot(G.car.vx, G.car.vz) : 0; over = v > max ? over + dt * (1 + (v - max) * 0.12) : Math.max(0, over - dt * 0.7); st.gauge(v > max ? 'Too fast' : 'Nobody’s looking', v > max ? clamp(over / 3.2) : clamp(v / max), v > max ? '#E5533C' : '#8EE07A'); if (over > 3.2 || (G.car && G.car.hp < hp - 45)) st.flop(why); }); void bumps;
  st.doing('calmly', null); todo(text, to); try { await until(() => { const c = G.car; st.aim(c === car ? to : car); return c === car && far(c.x, c.z, to.x, to.z) < r && Math.hypot(c.vx, c.vz) < 3; }); } finally { off(); st.gauge(null); }
};

// Somewhere on the road to a place, that many metres short of it
export const before = (to, metres, from = spot('lubyanka')) => { const P = G.city.trip(from, to); let d = 0; for (let i = P.length - 1; i > 0; i--) { d += far(P[i].x, P[i].z, P[i - 1].x, P[i - 1].z); if (d > metres) return P[i]; } return P[0]; };
// ── On foot, a little way behind somebody ── They stop and look round every so often. If you're moving when they do, they've seen you
export const pavement = (a, b, metres = 1e9) => { const L = []; let d = 0; for (const q of G.city.trip(a, b)) { const s = G.city.street(q), [x, z, ux, uz] = G.city.along(s.e, s.s), side = (q.x - x) * -uz + (q.z - z) * ux > 0 ? 1 : -1, o = (s.e.h + 1.7) * side, p = { x: x - uz * o, z: z + ux * o }; G.city.push(p, 0.45); const l = L.at(-1); if (l) { const e = far(l.x, l.z, p.x, p.z); if (e < 2) continue; d += e; } L.push(p); if (d > metres) break; } return L; };
export const follow = async (n, to, text, { v = 1.75, near = 6, lose = 46, metres = 130 } = {}) => {
  const P = pavement(n, to, metres); let i = 0, look = 0, next = 5, seen = 0, lost = 0, there = false, was = 0; n.mode = 'script'; n.safe = true; n.watch = false; n.hold?.(n.held || null); st.doing('follow', n); todo(text, n);
  n.script = (dt) => { n.pose = 'idle'; if (look > 0) { look -= dt; step(n, 0, 0, 0, dt); const y = G.you; n.face = Math.atan2(y.x - n.x, y.z - n.z); if (look <= 0) n.face = was; return; } next -= dt; const q = P[i]; if (!q) { there = true; step(n, 0, 0, 0, dt); return; } if (next < 0 && P.length - i > 3) { look = 2.3; next = rnd(7, 11); was = n.face; snd.play('tick'); return; } if (far(n.x, n.z, q.x, q.z) < 1.3) i++; else { step(n, q.x - n.x, q.z - n.z, v, dt); n.stuckF = far(n.x, n.z, n.lx ?? 1e9, n.lz ?? 0) < v * dt * 0.3 ? (n.stuckF || 0) + dt : 0; n.lx = n.x; n.lz = n.z; if (n.stuckF > 1.2) { n.x = q.x; n.z = q.z; n.stuckF = 0; } } };
  try { await until(() => { st.aim(n); const y = st.you(), d = far(n.x, n.z, y.x, y.z), open = d < 30 && G.city.ray(n.x, 1.6, n.z, y.x, 1.4, y.z) > 0.95, bad = (look > 0 && look < 1.8 && open && (y.speed || Math.hypot(y.vx || 0, y.vz || 0)) > 0.7) || d < near * (G.car ? 2 : 1); seen = bad ? seen + G.dt * 1.5 : Math.max(0, seen - G.dt * 0.4); lost = d > lose ? lost + G.dt : 0; st.gauge(look > 0 ? 'Looking round. Stand still' : d > lose * 0.7 ? 'Losing them' : 'Noticed you', d > lose * 0.7 ? clamp((d - lose * 0.7) / (lose * 0.3)) : seen / 1.6, look > 0 ? '#E5533C' : d > lose * 0.7 ? '#7FC4FF' : '#F6E94C'); if (seen > 1.6) st.flop('They’ve seen you.'); if (lost > 4) st.flop('You’ve lost them.'); return there; }); } finally { st.gauge(null); n.mode = 'stand'; n.script = null; }
};

// ── A line of cars behind yours, wherever you go ──
export const procession = (kinds, cols = ['#D9B23A']) => { const c0 = G.car, trail = []; for (let i = 60; i >= 0; i--) trail.push({ x: c0.x - Math.sin(c0.face) * i * 0.8, z: c0.z - Math.cos(c0.face) * i * 0.8, f: c0.face }); const L = kinds.map((k, i) => { const c = G.garage.make(k, trail[0].x, trail[0].z, c0.face, cols[i % cols.length]); Object.assign(c, { held: true, lent: true, keep: true, crewIn: 1 }); st.now.bin.push({ remove: () => { Object.assign(c, { held: false, lent: false, keep: false }); G.garage.remove(c); } }); return c; });
  return st.each(() => { const c = G.car; if (!c) return; const l = trail.at(-1); if (far(l.x, l.z, c.x, c.z) > 0.7) { trail.push({ x: c.x, z: c.z, f: c.face }); if (trail.length > 700) trail.shift(); } let d = 0, k = 0; for (let i = trail.length - 1; i > 0 && k < L.length; i--) { d += far(trail[i].x, trail[i].z, trail[i - 1].x, trail[i - 1].z); if (d > 7.4 * (k + 1)) { const q = L[k++], t = trail[i]; q.vx = q.vz = 0; q.x += (t.x - q.x) * 0.25; q.z += (t.z - q.z) * 0.25; q.face = Math.atan2(c.x - q.x, c.z - q.z) * 0 + t.f; } } }); };

// ── Fire, for as long as it's needed ──
export const blaze = (p, { size = 1, h = 1 } = {}) => { let t = 0; return st.each((dt) => { if ((t -= dt) > 0) return; t = 0.07; G.look.burst(p.x + rnd(-1.3, 1.3) * size, h * rnd(0.3, 1.6), p.z + rnd(-0.8, 0.8) * size, { n: 5, col: rnd() < 0.5 ? '#FF9A3A' : '#FFD36A', v: 0.7, up: 2.8, g: -1.2, life: 0.8, size: 0.42 * size, a: 0.9 }); if (rnd() < 0.5) G.look.burst(p.x, 2.4 * h, p.z, { n: 2, col: '#3A3632', v: 0.8, up: 2.4, g: -0.8, life: 2.2, size: 0.9 * size, a: 0.45, grow: 2.4 }); }); };
// Somewhere else, looking at something through a camera
export const view = async (fn, ms = 500) => { G.cutting = true; G.hud.hide(true); await G.hud.fade(true, ms); await fn(); await G.wait(0.4); await G.hud.fade(false, ms); }, unview = async (fn) => { await G.hud.fade(true, 500); G.shot = null; await fn?.(); G.cutting = false; G.hud.hide(false); G.arm(); await G.hud.fade(false, 500); };
export const later = (h, big, small) => black(async () => { S.hour = h; if (big) G.hud.card(big, small || '', 3); await G.wait(big ? 1.4 : 0.3); });
export { spot, kerb, beside, mark, mine, pickup, wave, back, wait };

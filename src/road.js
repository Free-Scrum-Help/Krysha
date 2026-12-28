// Trouble on the road: cars that come after you, cars across the way, things in the back that break, and doors that somebody's trying to open.
import { rnd, clamp, far } from './state.js';
import { N, HALF, PITCH } from './city.js';
import * as st from './stage.js';
import { prop } from './props.js';
import * as snd from './sound.js';
import { now, until, todo, aim, flop, near, gauge } from './stage.js';
let G; export const init = (g) => (G = g);
const live = () => now.job && !now.stop, here = (t) => (typeof t === 'function' ? t() : t);

// A long way round the town from somewhere, for a car that doesn't want to be caught
export const roam = (p, legs = 3) => { let a = st.node(p); const L = [a]; for (let i = 0; i < legs; i++) { const b = [a[0] < N / 2 ? N - 1 : 1, (i % 2 ? a[1] >= N / 2 : a[1] < N / 2) ? N - 1 : 1]; if (b[0] === a[0] && b[1] === a[1]) b[0] = a[0] === 1 ? N - 1 : 1; L.push(...st.way(a, b)); a = b; } return L; };

// ── Cars that come after another car, and won't leave it alone ── `t` can be a car, or a way of finding out which one it is just now
export const hunted = (t, gunner, n = 2, { kind = 'devyatka', hp = 70, v = 21, gap = 13, pin = false } = {}) => {
  const chasers = [], kinds = [].concat(kind); let sent = 0, told = 0, stuck = 0; const send = () => { const q = here(t); if (!q) return void G.after(1.5, () => live() && !over && send()); const c = G.garage.cruise(q, kinds[sent % kinds.length]); if (!c) return void G.after(1, () => live() && !over && send()); sent++; hunter(c, hp); chasers.push(c); }; let over = false; for (let i = 0; i < n; i++) G.after(i * gap + 0.1, () => live() && !over && send());
  const off = G.each((dt) => { const q = here(t); if (!q) return; let close = false; for (const c of chasers) { if (c.gone || c.hp <= 0) { c.held = false; continue; } const d = after(c, q, v, dt); if (d < 40 && !told) { told = 1; if (gunner) G.bark(gunner, 'herethey'); } if (d < 7.5) close = true;
      // Alongside: they put a wing into you
      c.swipeT = (c.swipeT ?? 1) - dt; const sf = Math.sin(q.face), kf = Math.cos(q.face); if (c.swipeT <= 0 && Math.abs((c.x - q.x) * sf + (c.z - q.z) * kf) < (c.k.L + q.k.L) / 2 + 0.35 && Math.abs((c.x - q.x) * kf - (c.z - q.z) * sf) < c.s.w + q.s.w + 0.5 && Math.hypot(c.vx, c.vz) > 3) { c.swipeT = rnd(1.5, 2.6); c.flank = rnd() < 0.3 ? -c.flank : c.flank; const nx = (q.x - c.x) / (d || 1), nz = (q.z - c.z) / (d || 1), k = 2.6 / Math.sqrt(q.k.mass || 1); q.vx += nx * k; q.vz += nz * k; c.vx -= nx * 1.6; c.vz -= nz * 1.6; q.hp -= q.k.hp > 200 ? 13 : 5; q.swiped = (q.swiped || 0) + 1; snd.play('bump', 4); G.shake = Math.max(G.shake, 0.3); G.look.burst((q.x + c.x) / 2, 0.8, (q.z + c.z) / 2, { n: 12, col: '#FFD9A0', v: 3, up: 1.6, size: 0.07 }); }
    if (gunner?.inCar && d < 20 && rnd() < dt * 0.36) { snd.play('shot', 5); G.look.burst(c.x, 1, c.z, { n: 9, col: '#FFD88A', v: 2 }); c.hp -= 17; if (c.hp <= 0) G.bark(gunner, 'oneless'); } }
    if (pin && q === G.car) { stuck = close && Math.hypot(q.vx, q.vz) < 2 ? stuck + dt : Math.max(0, stuck - dt * 1.6); if (stuck > 0.7) gauge('They’re getting the door open', stuck / 3.6, '#E5533C'); else if (stuck > 0 && stuck < 0.1) gauge(null); if (stuck > 3.6) flop('They’ve got the door open, and you’re sitting in the road.'); } });
  const stop = () => { if (over) return; over = true; off(); chasers.forEach((c) => { c.held = false; c.hunter = false; }); }; stop.list = chasers; stop.add = (c) => { hunter(c, hp); chasers.push(c); }; now.bin.push({ remove: stop }); return stop;
};
const hunter = (c, hp) => { c.ai = null; c.hunter = true; c.crewIn = 1; c.hp = hp; c.held = true; };
const after = (c, t, v, dt) => { c.held = true; const d = far(c.x, c.z, t.x, t.z), l = G.city.ray(c.x, 1, c.z, t.x, 1, t.z) > 0.95; if (l) { /* up alongside first, on whichever side there's room, and then into you */ const s = Math.sin(t.face), k = Math.cos(t.face), f = (c.x - t.x) * s + (c.z - t.z) * k, w = c.s.w + t.s.w, fast = Math.hypot(t.vx, t.vz) > 5; c.flank ||= (c.x - t.x) * k - (c.z - t.z) * s > 0 ? 1 : -1; const r = fast && d < 20 && f < 0.5 ? c.flank * (w + 1.1) : 0, on = f < 0.5 ? 3 : 1.2; G.garage.steerTo(c, t.x + t.vx * 0.42 + s * on + k * r, t.z + t.vz * 0.42 + k * on - s * r, fast && d < 24 ? Math.max(v, Math.hypot(t.vx, t.vz) + 4.5) : v); } else { c.path2 = (c.path2 || 0) - dt; if (c.path2 <= 0 || far(c.x, c.z, c.tx, c.tz) < 9) { c.path2 = 6; const a = st.node(c), g = st.node(t), sx = Math.sign(g[0] - a[0]), sz = Math.sign(g[1] - a[1]), w = Math.abs(g[0] - a[0]) >= Math.abs(g[1] - a[1]), s = st.spotOf([a[0] + (w ? sx : 0), a[1] + (w ? 0 : sz)]); c.tx = s.x; c.tz = s.z; } G.garage.steerTo(c, c.tx, c.tz, v - 3 + clamp((d - 30) / 12, 0, 6)); }
  // Nose against a wall: back up, and have another go
  const stopped = Math.abs(G.garage.speed(c)) < 0.6 && d > 6; c.noseT = stopped || c.noseT > 1.2 ? (c.noseT || 0) + dt : 0; if (c.noseT > 1.2) { c.gas = -1; c.brake = 0; c.steer *= -1; if (c.noseT > 2.4) c.noseT = 0; } return d;
};

// Boxes in the back, for as long as there are any
export const stow = (t, rows = 6, layers = 2) => { const L = []; for (let y = 0; y < layers; y++) for (let r = 0; r < rows; r++) for (const s of [-1, 0, 1]) { const g = prop('crate'); g.position.set(s * 0.68 + rnd(-0.02, 0.02), 1.75 + y * 0.41, -0.35 - r * 0.52); g.rotation.y = Math.PI * (rnd() < 0.5 ? 1 : 0) + rnd(-0.04, 0.04); t.g.add(g); L.push(g); } return (k) => { const n = Math.ceil(clamp(k) * L.length); L.forEach((g, i) => (g.visible = i < n)); }; };

// ── Two cars across the road, somewhere in front of you ── There's room to go round on the pavement, or you can go through
export const across = (t, ahead = 95, kind = 'volga') => {
  if (G.city.data) { const L = G.mark && G.city.block(t, G.mark, ahead); return L ? L.map((p, i) => st.parkAt(kind, p, p.face, i ? '#2B2F3A' : '#6A6F73')) : null; }
  const v = Math.hypot(t.vx, t.vz) > 3 ? Math.atan2(t.vx, t.vz) : t.face, f = Math.round(v / (Math.PI / 2)) * (Math.PI / 2), dx = Math.round(Math.sin(f)), dz = Math.round(Math.cos(f)), [i, j] = [clamp(Math.round((t.x + HALF) / PITCH), 0, N), clamp(Math.round((t.z + HALF) / PITCH), 0, N)], r = st.spotOf([i, j]), /* between two crossroads, not on one: there you'd just turn off */ mid = (a, d) => { const c = Math.round((a + HALF) / PITCH) * PITCH - HALF; return Math.abs(a - c) < 30 ? c + d * 32 : a; }, x = dx ? mid(t.x + dx * ahead, dx) : r.x, z = dz ? mid(t.z + dz * ahead, dz) : r.z; if (Math.abs(x) > HALF - 8 || Math.abs(z) > HALF - 8 || G.onScreen(x, z) && far(x, z, t.x, t.z) < 70) return null;
  return [-1, 1].map((s) => st.parkAt(kind, { x: x + dz * s * 3.1 + dx * s * 1.4, z: z + dx * s * 3.1 + dz * s * 1.4 }, Math.atan2(dz, dx) + (s > 0 ? 0 : Math.PI) + 0.25, s > 0 ? '#2B2F3A' : '#6A6F73')); };

// ── Drive this, there, whatever happens ──
// `cargo`: { name, n, least, why } something in the back that doesn't like being hit. `waves`: how many cars, and after how many metres. `block`: put a road-block in the way after that many metres.
export const run = async (car, text, stops, { cargo, waves = [], block = 0, secs = 0, late, gunner, kind, hp, v, finished = 'It’s finished, and so’s the job.', r = 14, told = {} } = {}) => {
  if (G.city.data) car.hp = Math.max(car.hp, car.k.hp * 0.8); // Arsen's been at it with a hammer
  const P = [].concat(stops); let gone = 0, bumps = car.swiped || 0, left = cargo?.n || 0, was = { x: car.x, z: car.z, vx: car.vx, vz: car.vz }, k = 0, blocked = 0, cool = 0, wall = null; const hunts = [], q = [...waves];
  const off = st.each((dt) => { if (car.gone) return; const dv = Math.hypot(car.vx - was.vx, car.vz - was.vz), step = Math.hypot(car.x - was.x, car.z - was.z); if (step < 6) gone += step; was = { x: car.x, z: car.z, vx: car.vx, vz: car.vz }; cool -= dt;
    const hit = (car.swiped || 0) > bumps; bumps = car.swiped || 0; if (cargo && (dv > 2.6 || hit) && cool <= 0 && step < 6) { cool = 0.45; const lost = Math.min(left, Math.round(Math.max(hit ? 0.28 : 0, clamp((dv - 1.8) / 9)) * (cargo.per || cargo.n * 0.16))); if (lost > 0) { left -= lost; if (!cargo.soft) snd.play('glass'); if (!cargo.soft) G.look.burst(car.x - Math.sin(car.face) * 2.6, 1.6, car.z - Math.cos(car.face) * 2.6, { n: 16, col: '#CFE4EA', v: 3, up: 2.2, size: 0.12 }); told.lost?.(left); if (left < cargo.least) flop(cargo.why); } }
    if (cargo) gauge(`${cargo.name}: ${left}`, left / cargo.n, left > cargo.n * 0.6 ? '#8EE07A' : left > cargo.least * 1.3 ? '#F6E94C' : '#E5533C');
    while (q.length && gone > q[0].at) { const w = q.shift(); hunts.push(hunted(() => (G.car === car || far(G.you.x, G.you.z, car.x, car.z) < 60 ? car : null), gunner, w.n || 1, { kind: w.kind || kind, hp: hp || 70, v: v || 21, gap: w.gap || 8, pin: true })); }
    if (block && !blocked && gone > block && Math.hypot(car.vx, car.vz) > 5) { wall = across(car); if (wall) { blocked = 1; told.block?.(); } } if (wall && !wall.off && far(wall[0].x, wall[0].z, car.x, car.z) < 17) { wall.off = true; const c = wall.find((o) => o.hp > 40 && !o.gone); if (c) G.after(1.6, () => live() && !c.gone && (hunts[0] ||= hunted(() => car, gunner, 0, { pin: true })).add(c)); } });
  st.doing('drive', null, ''); if (secs) st.limit(secs, late); const T = [].concat(text), show = () => todo(P.length > 1 && T.length < 2 ? `${T[0]} <b>${k + 1} of ${P.length}</b>` : T[k] ?? T[0], P[k]); show();
  try { await until(() => { if (car.hp <= 0 || car.gone) flop(finished); if (G.car !== car && far(G.you.x, G.you.z, car.x, car.z) > 70) flop('You’ve left it standing in the road, and it isn’t there any more.'); aim(G.car === car ? P[k] : car); if (G.car === car && near(P[k], r) && Math.hypot(car.vx, car.vz) < 3.5) { if (++k >= P.length) return true; snd.play('good'); show(); } return false; }); } finally { off(); hunts.forEach((h) => h()); st.noLimit(); gauge(null); }
  return left;
};

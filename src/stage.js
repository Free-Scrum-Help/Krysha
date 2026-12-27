// What a scene's made of: people, lines, places to get to, and the things you can be asked to do there.
import { Npc, callCrew, crewNpc, step, faceTo, hurt, knock, shoot, room as makeRoom, alight } from './crowd.js';
import { S, CREW, enlist, can, pay, rnd, pick, clamp, far, angle, cap } from './state.js';
import { faceOff, ownerOf } from './trade.js';
import { pressure } from './games.js';
import { N, line as road, HALF, PITCH } from './city.js';
import { prop } from './props.js';
import { read, WHO } from './who.js';
import { CLUES } from './clues.js';
import { leave } from './player.js';
import * as input from './input.js';
import * as snd from './sound.js';
import * as voice from './voice.js';
let G, named = {}; export const now = { job: null, stop: false, why: '', bin: [], away: new Set(), clock: 0, text: '', mark: null };
export const init = (g) => (G = g); export class Fail extends Error { }
export const at = (id, dx = 0, dz = 0) => { const p = G.city.spots[id], c = Math.cos(p.face), s = Math.sin(p.face); return { x: p.x + dx * c + dz * s, z: p.z - dx * s + dz * c, face: p.face }; };
export const until = (fn) => new Promise((ok, no) => { G.waits.push(() => { if (now.stop) return no(new Fail()), true; if (fn()) return ok(), true; }); });
export const wait = (s) => { let t = 0; return until(() => (t += G.dt) >= s); };
// It's gone wrong, and why
export const flop = (why) => { if (!now.job) return; now.why = why; now.stop = true; };
export const aim = (p) => { now.mark = p ? { x: p.x, z: p.z } : null; G.mark = now.mark; };
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, show = () => G.hud.job(now.text && now.clock > 0 ? `${now.text} <b>${mmss(now.clock)}</b>` : now.text);
export const gauge = (name, v, col) => G.hud.gauge(name, v, col);
export const todo = (t, p) => { release(); now.text = t; gauge(null); show(); G.hud.how(t ? how(now.fresh || (/^Get in\b/.test(t) ? 'getin' : '')) : ''); now.fresh = ''; if (p !== undefined) aim(p); };
// Under every job, in small letters: what you actually press, or do
const F = () => (input.touch ? 'the car button' : 'F'), E = () => (input.touch ? 'the hand' : 'E'), how = (k) => ({
  ram: `Hit it with your car until the bar’s empty. Or make it stop, and pull the driver out with ${F()}.`, halt: 'Park across its way and let it run into you, three times.', wreck: 'Hit it with a car, a bat or your fists until the bar’s empty.', chase: 'Run after him. Get close enough and you’ll grab him.', tail: 'In a car. Stay a few lengths back: the bar shows how close he is to noticing.', sneak: G.hall ? 'Walk, don’t run. Stay behind them, and out of their torches.' : 'Get out of the car and walk, don’t run. Keep behind them.', getin: `Stand by the door and press ${F()}.`, fight: 'Put every one of them on the floor.', ask: `Go up to people and press ${E()}.`, lead: 'They’ll follow you. Don’t get too far ahead.', pickup: 'Stop next to them in a car, and they’ll get in.', foot: 'You’ll have to get out of the car.', wheels: 'You’ll need a car. Any car.', gather: 'Walk over them to pick them up.',
})[k] || '';
// So many seconds from now, and then it's too late
export const limit = (s, why = 'Too late.') => { now.clock = s; now.late = why; show(); }, noLimit = () => { now.clock = 0; show(); };
export const tick = (dt) => { if (face && !busyTalking && ++idle > 1) release(); if (!now.job) return; if (now.clock > 0 && !G.cutting && !G.asking) { const was = Math.floor(now.clock); now.clock -= dt; if (Math.floor(now.clock) !== was) { show(); if (now.clock < 10) snd.play('tick'); } if (now.clock <= 0) { now.clock = 0; flop(now.late); } } };
export const you = () => G.car || G.you, near = (p, r) => { const y = you(); return far(y.x, y.z, p.x, p.z) < r; };
// What sort of thing you're doing, and to what: the test bot reads this
export const doing = (what, to = null, tip = what) => { now.doing = what; now.target = to; now.fresh = tip; };
export const go = async (text, p, r = 5, { stop = true, foot = false } = {}) => { doing(foot ? 'foot' : 'go', p, foot && G.car ? 'foot' : ''); todo(text, p); await until(() => { if (p.gone === undefined && p.play === undefined) { /* a place */ } else aim(p); return near(p, r + (G.car ? 4 : 0)) && (!foot || !G.car) && (!stop || !G.car || Math.hypot(G.car.vx, G.car.vz) < 2); }); };

// Get there, and get there in a car
export const wheels = async (text, p, r = 12) => { doing('drive', null, G.car ? '' : 'wheels'); todo(text, p); await until(() => { aim(p); return G.car && near(p, r) && Math.hypot(G.car.vx, G.car.vz) < 3; }); };

// ── People ──
export const who = (code) => (code === 'me' ? G.you : named[code] && !named[code].gone ? named[code] : crewNpc(code) || ownerOf(code) || null);
export const know = (code, n) => { named[code] = n; n.code = code; return n; };
// Whoever's needed in a scene isn't also standing where they usually stand
const usual = (code, p) => { const c = crewNpc(code); now.away.add(code); if (c) c.remove(); for (const n of G.folk) if (n.code === code && !n.gone && !n.crew && !now.bin.includes(n) && WHO[code]?.name && far(n.x, n.z, p.x, p.z) < 60) n.remove(); };
export const cast = (code, p, o = {}) => { if (o.code !== null && WHO[o.code || code]?.name) usual(o.code || code, p); const n = new Npc(o.look || code, p.x, p.z, { mode: 'stand', keep: true, safe: true, ...o }); if (o.code !== null) know(o.code || code, n); if (p.face !== undefined) n.face = p.face; now.bin.push(n); return n; };
export const foe = (look, p, o = {}) => cast(look, p, { team: 'them', mode: 'fight', safe: false, hit: 7, code: null, ...o, hp: (o.hp || 44) * (S.job > 2 ? 1.35 : 1) });
export const free = (n) => { n.keep = false; n.safe = false; now.bin = now.bin.filter((q) => q !== n); };
export const walkOff = (n, dx = 1, dz = -0.6, v = 1.6) => { n.mode = 'script'; n.safe = true; n.pose = 'idle'; n.script = (dt) => step(n, dx, dz, v, dt); G.after(25, () => { if (!n.gone && n.mode === 'script') n.keep = false; }); };
export const join = (id, p) => { const m = enlist(id); if (m.out) G.hud.page(`Three’s all that fits in a car, so ${CREW[id].title}’s minding the places. Choose who comes with you under Lads in the menu.`); return crewNpc(id) || callCrew(id, p.x, p.z); };
export const mate = (id) => { const n = crewNpc(id); if (n) return n; const y = you(); return callCrew(id, y.x + 2, y.z + 2); };
export const crewed = (id) => S.crew.some((c) => c.id === id);

// ── Lines ──
// How long before the next person speaks: a question gets a quick answer, and trailing off gets a silence
const beat = (l, next) => { const end = l.en.trim().at(-1); return (end === '…' || l.en.trim().endsWith('...') ? 0.85 : end === '?' ? 0.34 : end === '!' ? 0.3 : 0.42) + (next && next.who === l.who ? 0.1 : 0.16); };
const one = async (l, held, stale, rest = 0.5) => {
  await until(() => !G.hud.carded()); await Promise.race([voice.load(l.who, l.ru), G.wait(1.4)]); if (now.stop) throw new Fail(); if (stale?.()) return; /* somebody else has started talking in the meantime */ const n = who(l.who), s = G.hud.tell(n, l); let t = 0;
  await until(() => { if (!held) G.talking = G.time + 0.7; t += G.dt; return t > s + rest || stale?.() || (t > 0.5 && (input.eat('use') || (!held && (input.eat('hit') || input.eat('space'))))); });
};
export const speaking = () => busyTalking > 0 || !!now.chat || now.clock > 0;
let turn = 0; export const say = async (s) => { turn++; now.chat = false; busyTalking++; try { const L = read(s); for (const [i, l] of L.entries()) await one(l, false, null, i < L.length - 1 ? beat(l, L[i + 1]) : 0.35); G.hud.untell(); } finally { busyTalking--; idle = 0; } };
// Like `talk`, but the camera stays with the two of you for as long as somebody's still got something to say
let face = null, busyTalking = 0, idle = 0; export const release = () => { if (!face) return; const n = face; face = null; faceOff(n, false); G.arm(); };
export const meet = async (n, s) => { release(); if (G.car) leave(true); G.you.hold(null); await until(() => !G.you.act && G.you.stun <= 0); const d = far(n.x, n.z, G.you.x, G.you.z); if (d < 1.3 || d > 3) { const a = Math.atan2(G.you.x - n.x, G.you.z - n.z) || 0; G.you.x = n.x + Math.sin(a) * 1.9; G.you.z = n.z + Math.cos(a) * 1.9; G.city.push(G.you, 0.36); } faceOff(n); face = n; idle = 0; await say(s); };
// Talking while something else is going on, in a car or a fight. It stops when somebody says something that matters more. Wait for it, and you'll hear the end.
export const chat = (s, gap = 0.5) => { const id = ++turn; now.chat = true; return (async () => { for (const l of read(s)) { if (id !== turn) return; await one(l, true, () => id !== turn, 0.15); if (id !== turn) return; G.hud.untell(); await wait(gap); } if (id === turn) now.chat = false; })().catch(() => { now.chat = false; }); };
export const talk = async (n, s) => {
  if (G.car) leave(true); G.you.hold(null); await until(() => !G.you.act && G.you.stun <= 0); if (n) { const d = far(n.x, n.z, G.you.x, G.you.z); if (d < 1.3 || d > 3) { const a = Math.atan2(G.you.x - n.x, G.you.z - n.z) || 0; G.you.x = n.x + Math.sin(a) * 1.9; G.you.z = n.z + Math.cos(a) * 1.9; G.city.push(G.you, 0.36); } faceOff(n); } try { await say(s); } finally { if (n) faceOff(n, false); G.arm(); }
};
export const choose = async (list) => { busyTalking++; let i; try { i = await G.hud.ask(list, { cancel: false }); } finally { busyTalking--; idle = 0; } if (now.stop) throw new Fail(); return i; };
export const black = async (fn, ms = 500) => { release(); await G.hud.fade(true, ms); await fn?.(); await G.hud.fade(false, ms); };
// In so many seconds, if you're still on the same job by then
export const soon = (secs, fn) => { const j = now.job, l = legs; G.after(secs, () => { if (j && now.job === j && l === legs && !now.stop) fn(); }); };
// ── A part of a job that can go wrong by itself ── If it does, you go back to where this part started, not to the very beginning. `fn` is told which go it is, and has to set out everything it needs each time.
let legs = 0, inLeg = false; export const again = (why) => { if (!inLeg || !now.job || now.stop) return false; flop(why); return true; };
export const leg = async (fn) => {
  const y = G.you, had = new Set(now.bin), from = { x: y.x, z: y.z, face: y.face, hour: S.hour }; for (let go = 0; ; go++) {
    inLeg = true; try { const r = await fn(go); inLeg = false; return r; } catch (e) { inLeg = false; if (!(e instanceof Fail) || !now.why.trim() || G.dying) throw e; }
    const why = now.why; G.cutting = true; release(); G.hud.hide(true); G.hud.quiet(); snd.play('bad'); if (y.down) await G.wait(0.7); await G.hud.fade(true, 600); if (G.dying || !now.job) throw new Fail();
    for (const n of [...now.bin]) if (!had.has(n) && n.remove && !n.gone && !n.crew) n.remove(); now.bin = now.bin.filter((n) => had.has(n)); for (const n of [...G.folk]) if ((n.team === 'them' || n.team === 'thug') && !had.has(n)) n.remove(); G.mods.law.clearAll(); S.heat = 0; if (G.car) leave(true); for (const c of [...G.garage.all]) if (c.hunter) G.garage.remove(c);
    Object.assign(y, { down: false, lie: 0, downT: 0, vx: 0, vz: 0, act: null, air: null, pose: 'idle', stun: 0, speed: 0, x: from.x, z: from.z, face: from.face }); G.city.push(y, 0.36); y.y = G.city.height(y.x, y.z); S.hp = Math.max(S.hp, cap() * 0.8); S.hour = from.hour; for (const n of G.folk) if (n.crew) { if (n.inCar) outOf(n); Object.assign(n, { down: false, lie: 0, hp: n.max, mode: 'follow', x: y.x + rnd(-2, 2), z: y.z + rnd(-2, 2) }); G.city.push(n, 0.4); }
    legs++; turn++; G.slow = 1; now.clock = 0; now.chat = false; now.stop = false; now.why = ''; G.mycar(); G.arm(); G.cutting = false; G.hud.hide(false); await G.hud.fade(false, 500); G.hud.card('ЕЩЁ РАЗ', why, 3.4, true); await wait(0.4);
  }
};
export const heard = (ev, ok = () => true) => { let done = false; const off = G.on(ev, (v) => { if (ok(v)) done = true; }); return until(() => done).finally(off); };
export const evening = async (h = 21) => { if (S.hour < h - 1 && S.hour > 4) await black(() => { S.hour = h; }); }, morning = async (h = 9) => { if (S.hour < h - 1 || S.hour > 19) await black(() => { S.hour = h; }); };
export const each = (fn) => { const off = G.each((dt) => { if (now.job && !now.stop) fn(dt); }); now.bin.push({ remove: off }); return off; };

// ── Fighting ──
export const beaten = (list, text) => { doing('fight', list); todo(text || 'Put them on the floor.', list[0]); return until(() => { const up = list.filter((n) => !n.down && !n.gone); if (up.length) { aim(up.sort((a, b) => far(a.x, a.z, you().x, you().z) - far(b.x, b.z, you().x, you().z))[0]); if (list.length > 1) gauge(up.length === 1 ? 'One left' : `${up.length} left`, up.length / list.length); } return !up.length; }); };
// Some men, standing about where you don't want them
export const gang = (p, n, { looks = ['rival', 'lad'], hp = 46, hit = 7, bat = 0, gun = 0, arc = 1.6, face, back = 0, stand = false } = {}) => { const f = face ?? p.face ?? 0; return Array.from({ length: n }, (_, i) => { const k = (i - (n - 1) / 2) * arc, m = foe(looks[i % looks.length], { x: p.x + Math.cos(f) * k - Math.sin(f) * (back + (i % 2) * 0.7), z: p.z - Math.sin(f) * k - Math.cos(f) * (back + (i % 2) * 0.7), face: f }, { hp, hit, gun: i < gun, wary: i === 0 && n > 2, mode: stand ? 'stand' : 'fight', sees: 30 }); G.city.push(m, 0.4); if (stand) m.idle = m.pose = 'arms'; if (i >= n - bat) m.hold('bat'); return m; }); };
export const loose = (l) => l.forEach((n) => { n.mode = 'fight'; n.safe = false; n.team = 'them'; });
// Stand your ground: they come in lots
export const hold = async (p, lots, text) => { for (let i = 0; i < lots.length; i++) { const L = lots[i], a = rnd(6.28), q = { x: p.x + Math.sin(a) * 19, z: p.z + Math.cos(a) * 19, face: a + Math.PI }, m = gang(q, L.n || L, typeof L === 'object' ? L : {}); m.forEach((n) => { n.hunts = true; n.sees = 60; }); await beaten(m, lots.length > 1 ? `${text} <b>${i + 1} of ${lots.length}</b>` : text); await wait(1.2); } };

// ── Things to carry ──
export const drop = (id, p, turn = rnd(6.28)) => { const g = prop(id), it = { id, x: p.x, z: p.z, gone: false, remove() { g.removeFromParent(); it.gone = true; } }; g.position.set(p.x, G.city.height(p.x, p.z) + ({ bag: 0.24, case: 0.2, bottle: 0.11, bat: 0.06, gun: 0.05, glass: 0.04, wreath: 0.28 }[id] ?? 0.1), p.z); g.rotation.set(id === 'bat' || id === 'gun' ? Math.PI / 2 : 0, turn, 0); if (id === 'bag' || id === 'case') g.scale.setScalar(1.25); G.look.scene.add(g); now.bin.push(it); return it; };
export const take = async (it, text) => { doing('foot', it, G.car ? 'foot' : ''); todo(text, it); await until(() => !G.car && near(it, 1.6)); G.you.play('give', 0.7); snd.play('door'); it.remove(); };
// Find several of the same thing lying about
export const gather = async (n, id, p, r, text, each1) => { const L = []; for (let i = 0; i < n; i++) { let q; for (let t = 0; t < 20; t++) { const a = rnd(6.28), d = r * Math.sqrt(rnd(0.12, 1)); q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }; G.city.push(q, 0.7); if (L.every((o) => far(o.x, o.z, q.x, q.z) > r * 0.4)) break; } L.push(drop(id, q)); } let got = 0; const say1 = () => { doing('foot', null, 'gather'); todo(`${text} <b>${got} of ${n}</b>`); }; say1(); await until(() => { const left = L.filter((q) => !q.gone); if (!left.length) return true; const y = you(), o = left.sort((a, b) => far(a.x, a.z, y.x, y.z) - far(b.x, b.z, y.x, y.z))[0]; aim(o); if (!G.car && near(o, 1.7)) { o.remove(); snd.play('clink'); got++; say1(); each1?.(got); } return false; }); };
// Take something to somebody. `gently`: how many knocks it can stand.
export const carry = async (id, text, p, { r = 3, gently = 0, spilt = 'It’s in bits.' } = {}) => { let left = gently, was = S.hp; const off = each(() => { if (!G.car && !G.you.act && !G.you.down && G.you.held !== id) G.you.hold(id); if (gently) { const c = G.car, hp = c ? c.hp + 1e4 : S.hp; if (hp < was - 1.5 && Math.abs(hp - was) < 5e3) { left--; snd.play('glass'); if (left > 0) G.hud.page(left === 1 ? 'Something’s cracked. One more knock and that’s it.' : 'Careful!'); else flop(spilt); } was = hp; } }); try { await go(text, p, r); } finally { off(); if (!G.you.down) G.arm(); } if (G.car) leave(true); };

// ── Running after people ──
const ring = 40.9, corner = (b, i) => ({ x: b.x + [1, 1, -1, -1][i & 3] * ring, z: b.z + [1, -1, -1, 1][i & 3] * ring });
export const flees = (n, v = 5.6) => { let to = null; n.mode = 'script'; n.safe = true; n.team = 'civ'; const M = G.city.data, all = M ? G.city.steps.filter((q) => far(q.x, q.z, n.x, n.z) < 420) : G.city.blocks.flatMap((b) => [0, 1, 2, 3].map((i) => corner(b, i))); let t = 0; n.script = (dt) => { t += dt; const y = you(), d = far(n.x, n.z, y.x, y.z); if (!to || far(n.x, n.z, to.x, to.z) < 1.6) { const l = all.filter((q) => { const e = far(q.x, q.z, n.x, n.z); return M ? e > 12 && e < 30 && G.city.ray(n.x, 1, n.z, q.x, 1, q.z) > 0.99 : q !== to && e > 3 && e < 84 && (Math.abs(q.x - n.x) < 21 || Math.abs(q.z - n.z) < 21); }).map((q) => { const a = angle(Math.atan2(q.x - n.x, q.z - n.z) - Math.atan2(n.x - y.x, n.z - y.z)); return [q, Math.abs(a) + rnd(0.5)]; }).sort((a, b) => a[1] - b[1]); to = l[0]?.[0] || pick(all); } const k = d > 34 ? 0.62 : d > 20 ? 0.86 : 1; n.pose = 'idle'; step(n, to.x - n.x, to.z - n.z, v * k * (1 - Math.min(0.3, t * 0.007)), dt); }; };
export const chase = async (n, text, { v = 5.6, lose = 95 } = {}) => { flees(n, v); doing('chase', n); todo(text, n); await until(() => { aim(n); const y = you(), d = far(n.x, n.z, y.x, y.z); if (d > lose) flop('They’ve got away.'); return n.down || (!G.car && d < 1.55); }); if (n.down) { await wait(1.1); n.down = false; n.lie = 0; n.hp = n.max; } else { knock(n, 0, 0); snd.play('fall'); await wait(0.9); n.down = false; } n.mode = 'stand'; n.keep = true; n.safe = true; n.pose = n.idle = 'scared'; n.speed = 0; };

// ── Cars ──
export const node = (p) => [clamp(Math.round((p.x + HALF) / PITCH), 0, N), clamp(Math.round((p.z + HALF) / PITCH), 0, N)], spotOf = (n) => ({ x: road(n[0]), z: road(n[1]) });
export const way = (a, b) => { const L = [], p = [...a]; while (p[0] !== b[0] || p[1] !== b[1]) { const x = b[0] - p[0], z = b[1] - p[1]; if (x && (!z || rnd() < 0.5)) p[0] += Math.sign(x); else p[1] += Math.sign(z); L.push([...p]); } return L; };
// A car that sets off from one crossroads along a list of others
export const drives = (kind, nodes, mood, col) => { const [a, b, ...plan] = nodes, d = [b[0] - a[0], b[1] - a[1]], c = G.garage.make(kind, road(a[0]) + d[0] * 14 - d[1] * 3.7, road(a[1]) + d[1] * 14 + d[0] * 3.7, Math.atan2(d[0], d[1]), col); c.ai = { mood, wait: 0, plan }; c.held = true; c.lent = true; G.garage.route(c, a, b); c.ai.path.shift(); now.bin.push({ remove: () => { c.lent = false; if (c.ai) c.ai.plan = null; } }); return c; };
// The same thing in Moscow: from one place to another, by whatever streets there are
export const trip = (kind, a, b, mood, col, how = {}) => { const P = G.city.trip(a, b), p = P[0], q = P[1], c = G.garage.make(kind, p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z), col); c.ai = { mood, wait: 0, trip: true, path: P.slice(1), e: 1, ...how }; c.held = true; c.lent = true; now.bin.push({ remove: () => { c.lent = false; if (c.ai) { c.ai.trip = false; c.ai.e = null; } } }); return c; };
export const inside = async (n, c = null) => { await until(() => { const k = c || G.car; if (!k) return false; makeRoom(k); const d = far(n.x, n.z, k.x, k.z), dx = k.x - n.x, dz = k.z - n.z; n.mode = 'script'; n.pose = 'idle'; n.script = (dt) => step(n, k.x - n.x, k.z - n.z, 3.4, dt); if (Math.hypot(k.vx, k.vz) < 2.5 && d < 3.6 && k.seats.length < 3) { n.inCar = k; k.seats.push(n); n.script = () => { }; snd.play('door'); return true; } void dx; void dz; return false; }); };
export const outOf = (n) => { const c = n.inCar; if (!c) return; alight(c, n); c.seats = c.seats.filter((q) => q !== n); n.mode = 'stand'; snd.play('door'); };
// Pick people up, drive them somewhere, let them out
export const ride = async (list, text, p, { r = 9, secs = 0, late, pickup = 'Pick them up.', chat: c, room = 0 } = {}) => {
  const seats = room || list.length; doing('drive', list[0], 'pickup'); todo(pickup, list[0]); await until(() => { aim(list[0]); return G.car && near(list[0], 9) && Math.hypot(G.car.vx, G.car.vz) < 2.5; }); const car = G.car; let said = null; makeRoom(car, seats); car.booked = seats; try { for (const n of list) { await inside(n, car); car.booked--; } } finally { car.booked = 0; }
  if (secs) limit(secs, late); if (c) G.after(1, () => now.job && !now.stop && (said = chat(c, 0.6))); todo(text, p); await until(() => { if (G.car !== car) { if (far(G.you.x, G.you.z, car.x, car.z) > 40 || car.hp <= 0) flop('You’ve left your passengers behind.'); aim(car); return false; } if (car.hp <= 0) flop('The car’s finished, and so’s the trip.'); aim(p); return near(p, r) && Math.hypot(car.vx, car.vz) < 2; }); noLimit(); if (c && !said) await until(() => said); if (said) { todo(''); await said; } for (const n of list) outOf(n);
};
// Keep behind them, but not so close they notice
export const tail = async (c, text, { close = 13, far: lose = 100 } = {}) => { let seen = 0, lost = 0, told = false; doing('tail', c); todo(text, c); await until(() => { aim(c); const y = you(), d = far(c.x, c.z, y.x, y.z); seen = d < close && G.car ? seen + G.dt : Math.max(0, seen - G.dt * 0.5); lost = d > lose ? lost + G.dt : 0; if (seen > 1.2 && !told) { told = true; G.hud.page('Drop back. He’s looking in his mirror.'); } if (seen <= 0) told = false; gauge(d > lose * 0.6 ? 'Losing him' : 'Noticed you', d > lose * 0.6 ? clamp((d - lose * 0.6) / (lose * 0.4)) : seen / 3.4, d > lose * 0.6 ? '#7FC4FF' : seen > 1.6 ? '#E5533C' : '#F6E94C'); if (seen > 3.4) flop('He’s seen you.'); if (lost > 5) flop('You’ve lost him.'); return c.ai?.there; }); };
// Hit it until it stops
export const ram = async (c, text, name = c.k.name) => { doing('ram', c); c.fair = true; todo(text, c); await until(() => { aim(c); const d = far(c.x, c.z, you().x, you().z); if (c.ai) c.ai.mood = d < 30 ? (G.city.data && c.kind === 'van' ? 14.5 : 17.5) : d < 90 ? 13 : 6.5; if (d > 330) flop('He’s got away.'); gauge(name, (c.hp / c.k.hp - 0.5) / 0.5); return c.hp < c.k.hp * 0.5 || c.gone || G.car === c; }); gauge(null); c.ai = null; c.held = false; c.gas = 0; G.look.burst(c.x, 1.2, c.z, { n: 10, col: '#888', v: 0.6, up: 1.6, g: -1, life: 1.6, size: 0.8, a: 0.5, grow: 2 }); };
// Somebody who can't stop: get in the way until they do
export const halt = async (c, text) => { doing('ram', c, 'halt'); c.fair = true; let hits = 0, cool = 0; todo(text, c); await until(() => { aim(c); const k = G.car; cool -= G.dt; if (k && cool <= 0 && far(k.x, k.z, c.x, c.z) < (k.k.L + c.k.L) / 2 + 0.8) { hits++; cool = 1.1; snd.play('thud'); if (c.ai) c.ai.mood = Math.max(2, c.ai.mood - 2.8); if (hits < 3) G.hud.page(hits === 1 ? 'He’s slowing down. Again.' : 'Nearly. Once more.'); } gauge('Until it stops', hits / 3, '#8EE07A'); return hits > 2 || c.hp < c.k.hp * 0.5 || G.car === c; }); gauge(null); c.ai = null; c.held = false; c.gas = 0; c.vx *= 0.2; c.vz *= 0.2; };
// Something you've found out. It goes on the card, and in the notebook.
export const clue = (id) => { const [t, s] = CLUES[id]; if (!(S.clues ||= []).includes(id)) S.clues.push(id); G.hud.card(t, s, 4.6); };
// Round the crossroads in order. A rival makes a race of it, a clock makes it a run.
export const race = async (nodes, text, { secs = 0, rival, v = 19, late = 'Too slow.', loop = 12 } = {}) => { const P = nodes.map(spotOf); let i = 0, k = 0; doing('drive', null, ''); if (secs) limit(secs, late); const show1 = () => todo(`${text} <b>${i + 1} of ${P.length}</b>`, P[i]); show1(); const off = rival ? each((dt) => { rival.held = true; rival.hunter = true; const p = P[Math.min(k, P.length - 1)], d = far(rival.x, rival.z, p.x, p.z); if (d < 13 && k < P.length) { k++; if (k >= P.length && i < P.length) flop('He’s beaten you.'); } const f = Math.abs(G.garage.speed(rival)); G.garage.steerTo(rival, p.x, p.z, d < 26 && k < P.length - 1 ? 11 : v + (k > i ? -2.5 : k < i ? 2 : 0)); if (f < 0.6) { rival.stuckT = (rival.stuckT || 0) + dt; if (rival.stuckT > 1.4) { rival.gas = -1; rival.brake = 0; rival.steer *= -1; if (rival.stuckT > 2.8) rival.stuckT = 0; } } else if (rival.stuckT < 1.4) rival.stuckT = 0; }) : null; try { await until(() => { if (near(P[i], loop + (G.car ? 3 : 0))) { i++; snd.play('good'); if (i >= P.length) return true; show1(); } return false; }); } finally { off?.(); noLimit(); if (rival) { rival.hunter = false; rival.held = false; rival.gas = 0; } } };
// A car that isn't yours, and somewhere it ought to be
export const fetch1 = async (c, text, p, back, { fit = 0, r = 7, late = 'It’s too bashed about to be any use to anybody.' } = {}) => { c.bay = true; c.lent = true; now.bin.push({ remove: () => { c.lent = false; c.bay = false; } }); doing('getin', c); todo(text, c); await until(() => { aim(c); return G.car === c; }); doing('drive', null, ''); c.bay = false; todo(back, p); await until(() => { aim(G.car === c ? p : c); if (fit) { const left = (c.hp / c.k.hp - fit) / (1 - fit); gauge('How it looks', left, left > 0.5 ? '#8EE07A' : left > 0.25 ? '#F6E94C' : '#E5533C'); } if (c.hp <= 0 || c.hp < fit * c.k.hp) flop(late); return G.car === c && near(p, r) && Math.hypot(c.vx, c.vz) < 2; }); leave(true); };
export const parkAt = (kind, p, face = p.face || 0, col) => { if (G.city.data) for (const o of [...G.garage.all]) if (o !== G.car && !o.lent && far(o.x, o.z, p.x, p.z) < 7.5) G.garage.remove(o); /* there may be somebody parked there already */ const c = G.garage.make(kind, p.x, p.z, face, col); c.lent = true; now.bin.push({ remove: () => { c.lent = false; } }); return c; };
export const wreck = async (c, text, name = c.k.name) => { doing('wreck', c); todo(text, c); await until(() => { aim(c); gauge(name, c.hp / c.k.hp); return c.hp <= 0 || c.gone; }); gauge(null); };

// ── Talking people round ──
export const lean = async (n, { from = 0.55, width = 0.2, shake = 0.5 } = {}) => { faceOff(n); const w = clamp(width + S.nerve * 0.012, 0.1, 0.36), r = await pressure({ from, to: Math.min(0.94, from + w), shake: shake + S.drunk * 0.6, fast: 1 }); faceOff(n, false); G.arm(); if (now.stop) throw new Fail(); return r; };
// Somebody in a crowd, and you've only been told what they look like
export const find = async (list, right, text, p) => { let hit = null; doing('ask', right); todo(text, p); for (const n of list) { n.useLabel = 'Ask'; n.use = async () => { if (n === right) hit = n; else G.bark(n, 'notme'); }; } await until(() => hit); for (const n of list) { n.use = null; if (n !== right) free(n); } return hit; };
// Somebody who walks beside you, at their own speed
export const lead = async (n, text, p, { v = 1.9, r = 3.4, sway = 0 } = {}) => { n.mode = 'script'; n.sway = sway; n.pose = 'idle'; n.script = (dt) => { const y = G.you, d = far(n.x, n.z, y.x, y.z); if (n.inCar) return; if (G.car && far(n.x, n.z, G.car.x, G.car.z) < 3.6 && Math.hypot(G.car.vx, G.car.vz) < 2 && (makeRoom(G.car), G.car.seats.length < 3)) { n.inCar = G.car; G.car.seats.push(n); snd.play('door'); return; } const t = G.car || y; if (d > 2.2) step(n, t.x - n.x, t.z - n.z, d > 7 ? v * 2 : v, dt); else step(n, 0, 0, 0, dt); }; doing('lead', n); todo(text, p); await until(() => { if (n.inCar && G.car !== n.inCar) outOf(n), (n.mode = 'script'); const d = far(n.x, n.z, you().x, you().z); if (d > 70) flop('You’ve lost them.'); aim(d > 22 ? n : p); return far(n.x, n.z, p.x, p.z) < r + (n.inCar ? 6 : 0) && (!n.inCar || Math.hypot(G.car.vx, G.car.vz) < 2); }); if (n.inCar) outOf(n); n.mode = 'stand'; n.sway = 0; };
// Men who walk up and down and look about. Get in and out without being seen.
export const sneak = async (it, guards, text, { sight = 11, alone = true } = {}) => { let seen = 0, told = 0; for (const [i, g] of guards.entries()) { const a = { x: g.x, z: g.z }, f = g.face, b = g.to || { x: g.x + Math.sin(f) * 9, z: g.z + Math.cos(f) * 9 }; if (!g.to) G.city.push(b, 0.5); let out = true, rest = i; g.mode = 'script'; g.safe = false; g.team = 'civ'; g.script = (dt) => { const t = out ? b : a; if (rest > 0) { rest -= dt; step(g, 0, 0, 0, dt); return; } if (far(g.x, g.z, t.x, t.z) < 0.7) { out = !out; rest = rnd(1.2, 2.6); } else step(g, t.x - g.x, t.z - g.z, 1.25, dt, 3); }; } if (alone) for (const n of G.folk) if (n.crew) n.guarding = { x: n.x, z: n.z }; doing('foot', it, 'sneak'); todo(text, it); try { await until(() => { aim(it); let worst = 0; for (const g of guards) { if (g.down) continue; const y = you(), d = far(g.x, g.z, y.x, y.z), off = Math.abs(angle(Math.atan2(y.x - g.x, y.z - g.z) - g.face)), run = G.you.speed > 5 && !G.car; if (d < (run ? sight * 0.8 : 2.6) || (d < sight && off < 0.85 && G.city.ray(g.x, g.y + 1.6, g.z, y.x, y.y + 1.2, y.z) > 0.96)) worst = Math.max(worst, 1.5 - d / sight); } seen = worst ? seen + worst * G.dt : Math.max(0, seen - G.dt * 0.6); if (seen > 0.35 && G.time - told > 5) { told = G.time; G.bark(guards.find((g) => !g.down) || guards[0], 'whosthere'); } gauge('Noticed you', seen / 1.5, seen > 0.7 ? '#E5533C' : '#F6E94C'); if (seen > 1.5) return 'seen'; return !G.car && near(it, 1.8); }); } finally { for (const n of G.folk) if (n.crew) n.guarding = null; } if (seen > 1.5) { guards.forEach((g) => { if (!g.down) { g.team = 'them'; g.mode = 'fight'; g.target = G.you; } }); return false; } return true; };
// Get parked cars out of the way of a scene
export const shove = (p, r) => { for (const c of G.garage.all) { const d = far(c.x, c.z, p.x, p.z); if (d > r || c === G.car) continue; const a = d > 0.2 ? Math.atan2(c.x - p.x, c.z - p.z) : 0; c.x = p.x + Math.sin(a) * (r + 2); c.z = p.z + Math.cos(a) * (r + 2); c.vx = c.vz = 0; G.city.push(c, 1); } };
// Lights out, everybody somewhere else, lights up
export const move = async (fn, ms = 600) => { release(); await G.hud.fade(true, ms); await fn(); await G.wait(0.25); await G.hud.fade(false, ms); };
export const shot = (x, y, z, lx, ly, lz, fov = 42) => { G.shot = { x, y, z, lx, ly, lz, cut: true, fov }; };
export const forget = () => { named = {}; }; export { hurt, knock, shoot, faceTo, step, faceOff, pressure, can, pay };

// Places you can walk into. They're kept far away to one side of the town and a long way down, and which one you're in depends only on where you're standing.
import { Mesher } from './mesher.js';
import { VENUES as OLD } from './venues.js';
import { ROOMS } from './rooms-moscow.js';
import { U, lampMap } from './light.js';
import { S, far, MSK } from './state.js';
import { Npc } from './crowd.js';
import { world } from './people.js';
import * as snd from './sound.js';
import * as radio from './radio.js';
let G, town = null, shut = 0; const Y = -60, VENUES = MSK ? { ...OLD, bank: { ...OLD.bank, name: 'A bank', where: 'front', go: 'Go into the bank', out: 'Back out to the street' }, store: { ...OLD.store, name: 'GUM', where: 'gum', out: 'Back out to the street' }, casino: { ...OLD.casino, name: 'Casino Metelitsa-2' }, bar: { ...OLD.bar, name: 'A bar', where: 'front', go: 'Go down to the bar', out: 'Back up to the street' }, ...ROOMS } : OLD, X0 = 1000, GAP = 100, LIST = [], BY = {}, crowds = {};
// Keep the exit ahead of nearby conversations at the arrival point, allowing for rounding.
const entryOffset = 1.1, exitPriorityRadius = entryOffset + 0.05;
export const all = BY, at = (x) => (x > 900 ? LIST[Math.round((x - X0) / GAP)] || null : null), here = () => at(G.you.x);
// Who's in there, and what they do. Each place's own file says.
export const people = (id, fn) => (crowds[id] = fn);
export const init = (g) => {
  G = g; G.hall = null; let i = 0; for (const id in VENUES) { const v = VENUES[id], h = (BY[id] = { where: 'front', ...v, id, x: X0 + GAP * i, y: Y, solids: [], decks: [], lights: [], parts: {}, bars: {}, spots: {}, folk: [], night: false, dim: 1, uses: [] }); LIST[i++] = h; edge(h); }
  G.city.hallAt = at; G.halls = { doorOf: (p) => { const h = at(p.x); return h ? G.city.spots[h.where] : p; }, all: BY, at, here, enter, leave, outside, toward, night, open, close, isOpen, visit };
  // where things are has to be known before anybody's been in, so that a job can send you there
  for (const h of LIST) { const dry = { ...h, solid() { }, bar() { }, deck() { }, lamp() { }, part() { }, spot: h.spot = (id, x, z, face = 0) => { h.spots[id] = { x: h.x + x, z, face }; G.city.spots[`${h.id}.${id}`] = h.spots[id]; } }; h.build(silent, dry); h.spots.door = { x: h.x + h.door[0], z: h.door[1] - entryOffset, face: Math.PI }; G.city.spots[`${h.id}.door`] = h.spots.door; }
};
// Something that takes all the same instructions as the builder, and builds nothing
const silent = new Proxy({}, { get: (_, k) => (k === 'frame' ? (x, z, t, fn) => fn() : () => ({})) });
const edge = (h) => { const { W, D, H } = h; for (const [x, z, w, d] of [[0, -D - 1, W * 2 + 4, 2], [0, D + 1, W * 2 + 4, 2], [-W - 1, 0, 2, D * 2 + 4], [W + 1, 0, 2, D * 2 + 4]]) h.solids.push({ x0: h.x + x - w / 2, x1: h.x + x + w / 2, z0: z - d / 2, z1: z + d / 2, h: H + 5, tag: 'wall' }); };
const make = (h) => {
  if (h.grp) return; const m = new Mesher(), mats = G.look.mats; h.solid = (x, z, w, d, t = 2) => { const b = { x0: h.x + x - w / 2, x1: h.x + x + w / 2, z0: z - d / 2, z1: z + d / 2, h: t }; h.solids.push(b); return b; };
  h.bar = (id, x, z, w, d, t) => { h.bars[id] = h.solid(x, z, w, d, t); }; h.deck = (x, z, w, d, t) => h.decks.push({ x0: h.x + x - w / 2, x1: h.x + x + w / 2, z0: z - d / 2, z1: z + d / 2, h: t }); h.lamp = (x, y, z, col, power = 6, reach = 5) => h.lights.push([x, y, z, col, power, reach]);
  h.part = (id, x, z, turn, fn) => { const q = new Mesher(); fn(q); const g = q.build(mats); g.traverse((o) => (o.matrixAutoUpdate = true)); g.position.set(x, 0, z); g.rotation.y = turn; h.parts[id] = { g, x, z, turn, want: turn }; return g; };
  h.build(m, h); const g = (h.grp = m.build(mats)); g.traverse((o) => { o.matrixAutoUpdate = true; if (['bulb', 'daylight', 'mirror', 'screen', 'glow', 'clear'].includes(o.name)) o.castShadow = false; }); g.position.set(h.x, Y, 0); for (const k in h.parts) g.add(h.parts[k].g); G.look.scene.add(g); g.visible = false;
  h.maps = lampMap(h.lights, (ax, az, bx, bz, y) => G.city.ray(h.x + ax, Y + y, az, h.x + bx, Y + y, bz), Math.max(h.W, h.D) + 0.5, 320);
};
// ── Doors inside ──
export const open = (id, k) => { const h = BY[id], b = h.bars[k], p = h.parts[k]; if (!b || b.gone) return; b.gone = true; if (p) p.want = p.turn - 1.9; }, close = (id, k) => { const h = BY[id], b = h.bars[k], p = h.parts[k]; if (b) b.gone = false; if (p) p.want = p.turn; }, isOpen = (id, k) => !!BY[id].bars[k]?.gone;
// Lights off, everybody gone home
export const night = (id, on = true) => { const h = BY[id]; h.night = on; h.dim = on ? 0.13 : 1; if (h === town) light(h); };
// ── Showing one and hiding the town, or the other way round ──
const light = (h) => { const L = G.look, k = h.dim; U.kIn.value = 3.3 * (0.08 + 0.92 * k); L.within = { sun: h.sun * 1.5 * (0.25 + 0.75 * k), hemi: h.night ? 1.15 : h.hemi * 2.4, tint: h.night ? '#8FA6D8' : h.tint, expo: h.night ? 2.3 : h.expo, y: Y, H: h.H }; };
const fill = (h) => { const warm = world.warm; world.warm = true; /* they've hung their coats up */ try { crowds[h.id]?.(h); } finally { world.warm = warm; } };
export const guest = (h, look, x, z, o = {}) => { const n = new Npc(look, h.x + x, z, { mode: 'stand', keep: true, safe: true, code: null, ...o }); if (o.face !== undefined) n.face = o.face; if (o.sit !== undefined) { n.pose = n.idle = 'sit'; n.y = Y + o.sit; n.fixed = true; n.watch = false; } else if (o.idle) n.pose = o.idle; h.folk.push(n); return n; };
export const visit = (id) => { const h = BY[id]; for (const n of h.folk) n.remove?.(); h.folk = []; h.uses = []; if (!h.night) fill(h); };
let hidden = []; const swap = (h) => {
  const L = G.look; if (town) { town.grp.visible = false; for (const n of town.folk) n.remove(); town.folk = []; town.uses = []; if (town.song && !G.car) radio.radio(0); }
  if (h) { make(h); if (!town) { hidden = L.scene.children.filter((o) => o.visible && !o.isLight && o !== L.bitMesh && !o.userData.stays && !LIST.some((q) => q.grp === o) && ![G.you, ...G.folk].some((n) => n.body === o)); for (const o of hidden) o.visible = false; } h.grp.visible = true; for (const [k, v] of [['kLampV', h.maps.V], ['kLampC', h.maps.C]]) { out[k] ??= U[k].value; U[k].value = v; } out.map ??= U.kMap.value.clone(); U.kMap.value.copy(h.maps.map).setX(h.maps.map.x + h.x); light(h); } else { for (const o of hidden) if (o.parent) o.visible = true; hidden = []; for (const k of ['kLampV', 'kLampC']) U[k].value = out[k]; U.kMap.value.copy(out.map); U.kIn.value = 0; L.within = null; }
  G.torch = null; town = h; G.hall = h; G.emit('hall', h?.id || null); if (h && !h.night) fill(h); if (h?.song && !h.night) radio.radio(1 + ['shanson', 'disco', 'rock'].indexOf(h.song), 0.32); snd.murmur?.(h && !h.night ? { bar: 0.5, casino: 0.7, store: 0.4, bank: 0.2, cafe: 0.4, slots: 0.35, cellar: 0.45, metro: 0.5 }[h.id] || 0 : 0);
}; const out = {};
// Called at the start of every frame, so that however you got here, what you see is where you are
export const sync = () => { const h = here(); if (h !== town) swap(h); if (h?.night) { let best = 1e9; G.torch = null; for (const n of G.folk) if (n.torch && !n.down && n.hall === h) { const d = far(n.x, n.z, G.you.x, G.you.z); if (d < best) { best = d; G.torch = n; } } } else G.torch = null; if (h) { if (G.car) G.leave(true); for (const k in h.parts) { const p = h.parts[k]; if (k !== 'wheel' && k !== 'ball') p.g.rotation.y += (p.want - p.g.rotation.y) * Math.min(1, (G.dt || 0.016) * 3.2); } } };
// The place in town that you're standing in or near, for the map and the saved game
export const outside = () => { const h = here(); return h ? { ...G.city.spots[h.where], hall: h } : G.car || G.you; };
// If what you're after is through a door, the way there is the door
export const toward = (p) => { if (!p) return null; const a = at(p.x), b = here(); if (a === b) return p; if (b) return { x: b.x + b.door[0], z: b.door[1] - 0.5, door: true, raid: p.raid, fare: p.fare }; const q = G.city.spots[a.where]; return { x: q.x, z: q.z, door: true }; };
const place = (x, z, face) => { const y = G.you; Object.assign(y, { x, z, face, speed: 0, air: null, dodge: 0 }); y.y = G.city.height(x, z); const c = G.mods.player.cam; c.yaw = face; c.pitch = 0.2; c.tx = undefined; };
export const enter = async (id, { quick = false } = {}) => {
  const h = BY[id]; if (shut || !h) return; shut = 1; const cut = G.cutting; try { if (!quick) { snd.play('door'); G.cutting = true; await G.hud.fade(true, 380); } if (G.car) G.leave(true); const d = h.spots.door; place(d.x, d.z, Math.PI); sync(); G.arm(); await G.wait(0.05); if (!quick) { G.cutting = cut; await G.hud.fade(false, 420); if (id === 'casino' && S.flags.casino === 'burnt' && !S.flags.smoke) { S.flags.smoke = true; G.hud.page('They had it open again in nine days. It smells of wet smoke and new carpet, and nobody’s mentioned it.'); } } } finally { shut = 0; }
};
export const leave = async ({ quick = false } = {}) => {
  const h = here(); if (shut || !h) return; shut = 1; const cut = G.cutting; try { if (!quick) { snd.play('door'); G.cutting = true; await G.hud.fade(true, 380); } const p = G.city.spots[h.where]; place(p.x, p.z, p.face); sync(); lads(p); G.warm = false; G.arm(); await G.wait(0.05); if (!quick) { G.cutting = cut; await G.hud.fade(false, 420); } } finally { shut = 0; }
};
// The lads have been waiting by the door
const lads = (p) => { let i = 0; for (const n of G.folk) if (n.crew && !n.hall && !n.inCar && !n.guarding && far(n.x, n.z, p.x, p.z) < 60) { n.x = p.x + Math.cos(p.face) * (1.7 + (i >> 1) * 0.8) * (i % 2 ? 1 : -1); n.z = p.z - Math.sin(p.face) * (1.7 + (i >> 1) * 0.8) * (i % 2 ? 1 : -1); n.face = p.face; n.speed = 0; i++; } };
const HOURS = { bank: [9, 18], store: [9, 21] };
export const barred = (id) => { const h = BY[id], o = HOURS[id]; if (h.night || G.story.running()) return ''; if (id === 'studio' && !(S.saga?.voice)) return 'It’s locked. There’s music on the other side, and somebody laughing at something.'; if (S.heat >= 0.5) return 'Not with the militsiya right behind you.'; if (o && (S.hour < o[0] || S.hour >= o[1])) return `Shut. It says ${o[0]} till ${o[1]} on the door.`; return ''; };
// Through the door from the street. If whoever you've come for isn't in yet, you can wait for them
const door = async (id) => { const w = G.sagas?.later(id), no = barred(id); if (w && !(no && S.heat >= 0.5)) { const c = await G.hud.ask([{ icon: 'moon', title: w.title, sub: w.sub }, ...(no ? [] : [{ icon: 'roof', title: 'Go in now', sub: 'Who you’re after isn’t in there yet.' }])]); if (c === 0) { G.cutting = true; await G.hud.fade(true, 380); w.go(); G.cutting = false; return enter(id); } if (c === 1 && !no) enter(id); return; } if (no) G.hud.page(no, true); else enter(id); };
// What you can do from where you're standing: the way out, and whatever the place has put within reach
export const uses = (only) => {
  const h = here(), y = G.you, L = []; if (h) { { const d = far(y.x, y.z, h.x + h.door[0], h.door[1]); if (d < 1.75) L.push({ d: G.story.running() && G.mark && toward(G.mark)?.door ? -3 : d < exitPriorityRadius ? -0.6 : 0.6, label: h.out, act: () => leave() }); } if (only) return L; for (const u of h.uses) { const p = h.spots[u.at], d = far(p.x, p.z, y.x, y.z); if (d < (u.r || 1.4) && (!u.when || u.when())) L.push({ d, label: typeof u.label === 'function' ? u.label() : u.label, act: u.act }); } return L; }
  if (MSK) return L; for (const q of LIST) { if (q.where === 'casino' && !G.story.running()) continue; const p = G.city.spots[q.where], d = far(p.x, p.z, y.x, y.z); if (d < 2.6) L.push({ d: G.story.running() ? d - 3 : d, label: q.go, act: () => door(q.id) }); } return L;
};

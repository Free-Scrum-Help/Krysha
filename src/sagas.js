// The people in the other two threads of the story: some old friends with a photograph, and a voice on the radio.
// Their chapters are in the main line with all the rest (see `line` in story.js). This stands them where they ought to be, and lets you talk to them.
import { Npc } from './crowd.js';
import { S, far, save } from './state.js';
import { up } from './trade.js';
import { at as spot } from './stage.js';
import { at as hallAt } from './halls.js';
import { FRIENDS } from './friends.js';
import { KATYA } from './katya.js';
import * as voice from './voice.js';
let G, t = 0, here = null, asks = []; export const SAGAS = [FRIENDS, KATYA];
// Which chapter each of theirs comes just before
const BEFORE = { photo: 'copper', voice: 'load', stocktaking: 'night', roofer: 'notebook', window: 'debtor', thursday: 'debtor', dance: 'dentist', interval: 'wreath', sunday: 'wreath', lunch: 'factory', sea: 'toast', onair: 'market', caller: 'baby', moscow: 'steam' };
for (const h of SAGAS) for (const j of h.jobs) { j.saga = h; j.pack = `g-${j.id}`; j.before = BEFORE[j.id]; }
export const LINE = Object.keys(BEFORE).map((id) => SAGAS.flatMap((h) => h.jobs).find((j) => j.id === id));
export const init = (g) => { G = g; G.sagas = { SAGAS, LINE, next, away, asks: () => asks, chatKatya: (n) => KATYA.chat(n), begin, later, uses }; };
// The one that's next, if the story's got to it
const due = () => { const j = G.story.next(); return j?.saga ? j : null; };
export const next = (h) => { S.saga ||= {}; const j = h.jobs.find((q) => !S.saga[q.id]); return j ? { j, ready: due() === j && (!j.hour || j.hour()) } : null; };
// Is somebody somewhere other than where they usually are?
export const away = (code) => SAGAS.some((h) => { if (h.gone?.(code)) return true; const j = due(); return !!j && j.saga === h && j.who === code && h.home?.[code] !== j.at[0]; });
const begin = (h, j, n) => G.story.play({ ...j, side: true, giver: n, done: () => { S.saga[j.id] = S.m || 0.1; if (j.pay) G.gain(j.pay, true); if (j.name) up(j.name); if (j.soul) S.soul += j.soul; save(); }, after: () => {
  for (const q of [...G.folk]) if (q.pal) { q.pal = false; q.team = 'civ'; q.keep = false; if (q.hall) q.remove(); else { q.mode = 'stand'; G.after(12, () => !q.gone && q.remove()); } } if (here) { back(here); here = null; } t = 0; } });
const back = (l) => { if (l.n.gone) return; if (l.lent) { l.n.use = l.use; l.n.useLabel = l.label; } else { l.n.use = null; if (hallAt(l.n.x) === hallAt(G.you.x) && far(l.n.x, l.n.z, G.you.x, G.you.z) < 30) { l.n.keep = false; G.after(20, () => !l.n.gone && !l.n.pal && !l.n.use && l.n.remove()); } else l.n.remove(); } };
export const reset = () => { if (here && !here.lent) here.n.remove(); here = null; asks = []; };
// They're not there yet. You can hang about until they are.
export const later = (hall) => { const j = due(); if (!j?.wait || j.hour() || (hall !== undefined && (hallAt(spot(...j.at).x)?.id || null) !== hall)) return null; const [h, title, sub] = j.wait; return { title, sub, go: () => G.pass(h) }; };
export const uses = () => { const w = G.story.running() ? null : later(), y = G.you; if (!w) return []; const p = spot(...due().at), d = far(p.x, p.z, y.x, y.z); return hallAt(p.x) === hallAt(y.x) && d < 3 ? [{ d: 0, label: w.title, act: async () => { G.cutting = true; await G.hud.fade(true, 500); w.go(); await G.wait(0.5); G.cutting = false; await G.hud.fade(false, 600); } }] : []; };
export const update = (dt) => {
  if ((t -= dt) > 0) return; t = 0.4; const y = G.car || G.you; if (G.story.running()) return void (asks = []); if (G.cutting) return; const q = due(), j = q && (!q.hour || q.hour()) ? q : null; let l = here;
  if (l && (l.n.gone || l.j !== j || (!l.lent && far(l.n.x, l.n.z, y.x, y.z) > 95))) { back(l); here = l = null; } asks = []; if (!j) { if (q && far(spot(...q.at).x, spot(...q.at).z, y.x, y.z) < 40) voice.ready(q.pack); return; }
  const h = j.saga, p = spot(...j.at), d = hallAt(p.x) === hallAt(y.x) ? far(p.x, p.z, y.x, y.z) : 999;
  if (!l && d < 78) {
    const old = G.folk.find((n) => n.code === j.who && n.hall === hallAt(p.x) && !n.gone && far(n.x, n.z, p.x, p.z) < 12); if (old) l = { n: old, j, lent: true, use: old.use, label: old.useLabel }; else { const n = new Npc(j.who, p.x, p.z, { code: j.who, mode: 'stand', keep: true, safe: true }); if (j.sit === undefined) G.city.push(n, 0.4); n.face = j.face ?? p.face; if (j.sit !== undefined) { n.pose = n.idle = 'sit'; n.y += j.sit; n.fixed = true; n.watch = false; } else n.idle = n.pose = j.idle || 'idle'; if (j.holds) n.hold(j.holds); l = { n, j }; }
    l.n.use = () => begin(h, j, l.n); l.n.useLabel = `Talk to ${h.who[j.who]}`; l.n.near = j.near || 2.4; here = l;
  }
  asks = [l ? l.n : { x: p.x, z: p.z, y: G.city.height(p.x, p.z), saga: h }]; if (d < 30) voice.ready(j.pack);
};

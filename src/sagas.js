// The other stories, which go on beside the main one: some old friends with a photograph, and a voice on the radio.
import { Npc } from './crowd.js';
import { S, far, save, dollars } from './state.js';
import { up } from './trade.js';
import { at as spot } from './stage.js';
import { at as hallAt } from './halls.js';
import { FRIENDS } from './friends.js';
import { KATYA } from './katya.js';
import * as voice from './voice.js';
let G, t = 0, asks = []; const here = new Map(); export const SAGAS = [FRIENDS, KATYA]; for (const h of SAGAS) for (const j of h.jobs) { j.saga = h; j.pack = `g-${j.id}`; }
export const init = (g) => { G = g; G.sagas = { SAGAS, next, away, asks: () => asks, done, chatKatya: (n) => KATYA.chat(n), begin, waiting: () => SAGAS.map((h) => [h, next(h)]) }; };
export const done = (h) => h.jobs.filter((j) => S.saga?.[j.id]).length;
// What happens next in one of them, and whether it can happen now
export const next = (h) => { S.saga ||= {}; if (h.over?.()) return null; const j = h.jobs.find((q) => !S.saga[q.id]); return j ? { j, ready: S.job > G.story.index(h.from) && (!j.need || j.need()) && (!j.hour || j.hour()) } : null; };
// Is somebody somewhere other than where they usually are?
export const away = (code) => SAGAS.some((h) => { if (h.gone?.(code)) return true; const n = next(h); return n && n.j.who === code && !(h.home?.[code] === n.j.at[0]); });
const begin = (h, j, n) => G.story.play({ ...j, side: true, giver: n, done: () => { S.saga[j.id] = S.m || 0.1; if (j.pay) G.gain(j.pay, true); if (j.name) up(j.name); if (j.soul) S.soul += j.soul; const k = done(h), nx = next(h); G.hud.card(h.ru, `${h.name}: ${k} of ${h.jobs.length}${j.pay ? `. ${dollars(j.pay)}` : ''}`, 3); if (nx) G.after(5, () => G.hud.page(nx.j.hint.replace(/<[^>]+>/g, ''))); save(); }, after: () => { for (const q of [...G.folk]) if (q.pal) { q.pal = false; q.team = 'civ'; q.keep = false; if (q.hall) q.remove(); else { q.mode = 'stand'; G.after(12, () => !q.gone && q.remove()); } } const l = here.get(h); if (l) { back(l); here.delete(h); } t = 0; } });
const back = (l) => { if (l.n.gone) return; if (l.lent) { l.n.use = l.use; l.n.useLabel = l.label; } else { l.n.use = null; if (hallAt(l.n.x) === hallAt(G.you.x) && far(l.n.x, l.n.z, G.you.x, G.you.z) < 30) { l.n.keep = false; G.after(20, () => !l.n.gone && !l.n.pal && !G.folk.some((q) => q === l.n && q.use) && l.n.remove()); } else l.n.remove(); } };
export const reset = () => { for (const l of here.values()) if (!l.lent) l.n.remove(); here.clear(); asks = []; };
export const update = (dt) => {
  if ((t -= dt) > 0) return; t = 0.4; const y = G.car || G.you, busy = G.story.running(), A = []; if (busy || G.cutting) return void (asks = busy ? [] : asks);
  for (const h of SAGAS) {
    const nx = next(h), j = nx?.ready ? nx.j : null; let l = here.get(h); if (l && (l.n.gone || l.j !== j || (!l.lent && far(l.n.x, l.n.z, y.x, y.z) > 95))) { back(l); here.delete(h); l = null; } if (!j) continue;
    const p = spot(...j.at), same = hallAt(p.x) === hallAt(y.x), d = same ? far(p.x, p.z, y.x, y.z) : 999; if (!l && d < 78) { const old = G.folk.find((n) => n.code === j.who && n.hall === hallAt(p.x) && !n.gone && far(n.x, n.z, p.x, p.z) < 12); if (old) l = { n: old, j, lent: true, use: old.use, label: old.useLabel }; else { const n = new Npc(j.who, p.x, p.z, { code: j.who, mode: 'stand', keep: true, safe: true }); if (j.sit === undefined) G.city.push(n, 0.4); n.face = j.face ?? p.face; if (j.sit !== undefined) { n.pose = n.idle = 'sit'; n.y += j.sit; n.fixed = true; n.watch = false; } else n.idle = n.pose = j.idle || 'idle'; if (j.holds) n.hold(j.holds); l = { n, j }; } l.n.use = () => begin(h, j, l.n); l.n.useLabel = `Talk to ${h.who[j.who]}`; l.n.near = j.near || 2.4; here.set(h, l); }
    A.push(l ? l.n : { x: p.x, z: p.z, y: G.city.height(p.x, p.z), saga: h }); if (d < 30) voice.ready(j.pack);
  }
  asks = A; const f = next(FRIENDS), k = next(KATYA); for (const [n, h, key] of [[f, FRIENDS, 'toldF'], [k, KATYA, 'toldK']]) if (n?.ready && !done(h) && !S.flags[key] && G.time > 20 && !G.hall) { S.flags[key] = true; G.hud.page(h.jobs[0].hint.replace(/<[^>]+>/g, '')); break; }
};

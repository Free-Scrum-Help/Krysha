// Who in town could do with a hand, where they're standing, and what they get next. The favours themselves are in sides1 and sides2.
import { Npc } from './crowd.js';
import { S, far, save, dollars, MSK } from './state.js';
import { ownerOf, up } from './trade.js';
import { at as spot } from './stage.js';
import * as one from './sides1.js';
import * as two from './sides2.js';
import * as three from './sides3.js';
import * as voice from './voice.js';
let G, people = new Map(), t = 0; export const THREADS = MSK ? three.THREADS : [one.YARD, one.KIOSK, one.WORKSHOP, one.SCHOOL, one.GYM, two.SOLDIERS, two.FLOWERS, two.MASON, two.LAW, two.FILMS, two.PAPER, two.GRILL, two.MUM, two.FOUNTAIN, two.CENTRE];
for (const h of THREADS) for (const j of h.jobs) { j.thread = h; j.pack = `s-${j.id}`; }
export const ALL = THREADS.flatMap((h) => h.jobs), done = () => ALL.filter((j) => S.sides[j.id]).length;
export const init = (g) => { G = g; one.init(g); two.init(g); three.init(g); }, total = ALL.length;
// The next thing a person wants, if there is one and it's time
export const next = (h) => { if (h.need && !h.need()) return null; const j = h.jobs.find((q) => !S.sides[q.id]); return j && (j.at || 0) <= S.m && (!MSK || S.job > 0) && (!j.need || j.need()) ? j : null; };
export const waitingNow = () => THREADS.map((h) => [h, next(h)]).filter(([, j]) => j);
const begin = (h, j, n) => G.story.play({ ...j, side: true, giver: n, title: j.title, sub: j.sub, done: () => { S.sides[j.id] = S.m || 0.1; if (j.pay) G.gain(j.pay, j.pay >= 30); if (j.soul) S.soul += j.soul; if (j.name) up(j.name); const k = done(); if (k === total) G.hud.card(MSK ? 'ВСЕ СВОИ' : 'СТО ИЗ СТА', MSK ? 'Twenty favours. You can’t cross the Garden Ring now without somebody waving.' : 'A hundred favours. There’s nobody left in this town who doesn’t know you.', 3.4); else G.story.finished(`Favour ${k} of ${total} done`, `${j.sub}${j.pay ? `. ${dollars(j.pay)}` : ''}`); if (k === total) up(40); save(); }, after: () => { if (!h.owner && n && !n.gone && far(n.x, n.z, G.city.spots[h.spot[0]].x, G.city.spots[h.spot[0]].z) > 22) { people.delete(h.code); n.mode = 'stand'; n.use = null; n.keep = false; } else if (!h.owner && n && !n.gone) { n.mode = 'stand'; n.keep = true; n.safe = true; n.pose = n.idle = h.idle || 'idle'; n.sway = 0; } t = 0; } });
// For shopkeepers, it's one more thing on their list
export const at = (k) => { const h = THREADS.find((q) => q.owner === k); return h && !G.story.running() ? next(h) : null; };
export const talk = (j) => { const n = ownerOf(j.thread.owner); if (n) begin(j.thread, j, n); };
export const clear = () => { for (const p of people.values()) p.forEach((n) => n.remove()); people = new Map(); G.askers = []; };
export const reset = clear;
export const update = (dt) => {
  if ((t -= dt) > 0) return; t = 0.5; const y = G.car || G.you, busy = G.story.running(), ask = [];
  for (const h of THREADS) {
    const j = next(h), taken = G.sagas?.asks().some((n) => n.code && n.code === (h.owner ? ownerOf(h.owner)?.code : h.code)); if (h.owner) { const n = ownerOf(h.owner), p = G.city.spots[h.owner]; if (j && !busy) { ask.push(n || { x: p.x + 1, z: p.z, y: 0, job: j }); if (far(p.x, p.z, y.x, y.z) < 16) voice.ready(j.pack); } continue; }
    const p = spot(...h.spot), d = far(p.x, p.z, y.x, y.z); let l = people.get(h.code); if (l?.some((n) => n.gone)) { l.forEach((n) => n.remove()); people.delete(h.code); l = null; }
    if (l && !busy && (!j || d > 95)) { if (!j && d < 40) continue; l.forEach((n) => n.remove()); people.delete(h.code); continue; }
    if (!j || busy) continue; if (!l && d < 78 && (!G.warm || d > 9)) { l = [[h.code, p], ...(h.pal ? [[h.pal[0], spot(h.spot[0], h.pal[1], h.pal[2])]] : [])].map(([code, q]) => { G.city.push(q, 0.5); const n = new Npc(h.look && code === h.code ? h.code : code, q.x, q.z, { code, mode: 'stand', keep: true, safe: true }); n.face = q.face; n.idle = n.pose = h.idle || 'idle'; return n; }); people.set(h.code, l); }
    ask.push(l ? l[0] : { x: p.x, z: p.z, y: 0 }); if (l && !taken) { l[0].useLabel = h.name; l[0].use = () => begin(h, next(h), l[0]); if (d < 16) voice.ready(j.pack); }
  }
  G.askers = ask; if (ask.length && S.job > 1 && !busy && !S.flags.asked && ask.some((n) => far(n.x, n.z, y.x, y.z) < 45)) { S.flags.asked = true; G.hud.page(`Somebody with a ! over them could do with a hand. There are ${total === 100 ? 'a hundred' : total} favours in this town, and you can do them whenever you like.`); } for (const l of people.values()) if (busy) l[0].use = null;
};

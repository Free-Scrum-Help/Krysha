// Shops you can see into: a list down one side, and the real thing standing in the light on the other. Clothes, cars, what Slava does to them, and homes.
import { S, can, pay, dollars, clamp, save, cap } from './state.js';
import { CLOTHES, HATS, GOLD, HOMES, CARS, ABOUT, TUNE, PAINTS, tuned, tuneCost, sprayCost, better, dressed } from './goods.js';
import { LOOKS } from './cast.js';
import { tailor } from './people.js';
import { KINDS } from './cars.js';
import { FEEL } from './drive.js';
import { bodywork } from './autos.js';
import { inside, outside, actor } from './games.js';
import * as input from './input.js';
import * as snd from './sound.js';
let G, box; export const init = (g) => { G = g; box = document.querySelector('#shop'); G.dress = dress; G.retune = retune; };
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ── What you look like ──
export const lookId = (s) => ['me', s.jacket, s.hat || 'none', s.gold || 'none'].join(':');
const spec = (id) => { const [, j, h, g] = id.split(':'), base = (CLOTHES[j]?.look || LOOKS[j]?.[0] || LOOKS.coat[0]).split(' ').filter((q) => !/^(ushanka|kepka|knit|fur|chain):/.test(q)); for (const q of [HATS[h]?.look, GOLD[g]?.look]) if (q) base.push(q); return base.join(' '); };
export const fitted = async (id) => tailor(id, spec(id));
export const dress = async (s = S) => { const id = await fitted(lookId(s)); G.you.wear(id); G.arm(); return id; };
// Put his work into the car
export const retune = (c) => { const was = c.hp / c.k.hp; c.k = better(KINDS[c.kind], tuned(S, c.kind)); c.hp = c.k.hp * was; };
const respray = (c, col) => { const b = bodywork(c.kind, col, !!c.snowed); for (const n in b.on) if (n !== 'beacon' && c.on[n]) c.on[n].material = b.on[n].material; c.col = col; c.lit = null; };

// ── The list ──
// pages: [{ id, name, items: () => [{ id, name, text, price, state: 'on' | 'own' | '', verb, bars: [[label, now, was, words]], paints }] }]
const open = ({ title, pages, pick, act, paint }) => new Promise((done) => {
  let page = pages[0], at = 0, shut = false, busy = false; const purse = make('b'), tabs = make('nav'), list = make('ul'), about = make('div', { className: 'about' }); const items = () => page.items();
  const show = () => {
    purse.textContent = dollars(S.usd); tabs.replaceChildren(...(pages.length > 1 ? pages.map((p) => make('button', { type: 'button', textContent: p.name, className: p === page ? 'on' : '', onclick: () => turn(p) })) : [])); const L = items(); at = clamp(at, 0, Math.max(0, L.length - 1));
    list.replaceChildren(...L.map((o, i) => { const b = make('button', { type: 'button', className: i === at ? 'on' : '', onclick: () => choose(i), ondblclick: () => go() }, make('span', { textContent: o.name }), make('em', { textContent: o.state === 'on' ? o.onWord || 'Wearing' : o.state === 'own' ? 'Yours' : o.price ? dollars(o.price) : '', className: o.state || (can(o.price || 0) ? '' : 'dear') })); return make('li', {}, b); })); const o = L[at]; if (!o) { about.replaceChildren(make('p', { textContent: 'There’s nothing here yet.' })); return; }
    const buy = make('button', { type: 'button', className: 'big', onclick: go }), short = !o.state && !can(o.price); buy.disabled = o.state === 'on' || short || !!o.off; buy.textContent = o.state === 'on' ? o.onLong || 'You’re wearing it' : o.state === 'own' ? o.verb || 'Put it on' : short ? `You’re ${dollars(Math.ceil(o.price - S.usd))} short` : `${o.buy || 'Buy it'} for ${dollars(o.price)}`;
    about.replaceChildren(make('h3', { textContent: o.name }), make('p', { textContent: o.text || '' }), ...(o.bars?.length ? [make('dl', {}, ...o.bars.flatMap(([t, v, was, words]) => { const i = make('i'); i.style.setProperty('--v', clamp(v) * 100); i.style.setProperty('--w', clamp(Math.min(v, was ?? v)) * 100); i.className = was !== undefined && v < was - 0.001 ? 'less' : was !== undefined && v > was + 0.001 ? 'more' : ''; i.style.setProperty('--o', clamp(was ?? v) * 100); return [make('dt', { textContent: t }), make('dd', {}, i, make('span', { textContent: words ?? '' }))]; }))] : []), ...(o.paints ? [make('div', { className: 'paints' }, ...PAINTS.map(([c, n]) => { const q = make('button', { type: 'button', title: n, ariaLabel: n, className: c === o.paint ? 'on' : '', onclick: () => { snd.play('tick'); paint(o, c); show(); } }); q.style.background = c; return q; }))] : []), buy);
    list.children[at]?.scrollIntoView({ block: 'nearest' });
  };
  const choose = (i) => { at = i; snd.play('tick'); show(); const o = items()[at]; if (o) pick?.(page.id, o); }, turn = (p) => { page = p; at = Math.max(0, items().findIndex((o) => o.state === 'on')); snd.play('tick'); show(); const o = items()[at]; if (o) pick?.(page.id, o); };
  const go = async () => { const o = items()[at]; if (!o || busy || o.state === 'on' || o.off) return; if (!o.state && !can(o.price)) return void snd.play('block'); busy = true; if (!o.state) { pay(o.price); snd.play('cash'); } else snd.play('door'); const end = await act(page.id, o); save(); busy = false; if (end) close(); else show(); };
  const close = () => { if (shut) return; shut = true; removeEventListener('keydown', key, true); box.className = ''; box.replaceChildren(); G.shopping = null; done(); };
  const key = (e) => { const n = items().length, k = e.code, eat = () => { e.preventDefault(); e.stopPropagation(); }; if (['ArrowDown', 'KeyS'].includes(k)) { eat(); if (n) choose((at + 1) % n); } else if (['ArrowUp', 'KeyW'].includes(k)) { eat(); if (n) choose((at + n - 1) % n); } else if (['ArrowRight', 'ArrowLeft', 'KeyD', 'KeyA', 'Tab'].includes(k)) { eat(); if (pages.length > 1) turn(pages[(pages.indexOf(page) + (k === 'ArrowLeft' || k === 'KeyA' ? pages.length - 1 : 1)) % pages.length]); } else if (['Enter', 'KeyE', 'Space'].includes(k)) { eat(); if (!e.repeat) go(); } else if (k === 'Escape') { eat(); close(); } };
  box.replaceChildren(make('header', {}, make('h2', { textContent: title }), purse), tabs, list, about, make('button', { type: 'button', className: 'line', onclick: close, innerHTML: 'Leave <kbd>Esc</kbd>' })); box.className = pages.length < 2 && items().length < 2 ? 'on solo' : 'on'; addEventListener('keydown', key, true); G.shopping = { close, choose, go, turn: (i) => turn(pages[i]), items }; turn(page);
});
// Everything else stops while you're in a shop
const visit = async (enter, leave, spec1) => { G.you.hold(null); G.cutting = true; G.hud.hide(true); G.hud.busy(true); input.lock(false); input.drop(); await G.hud.fade(true, 260); await enter(); G.asking = true; await G.hud.fade(false, 260); try { await open(spec1); } finally { await G.hud.fade(true, 220); G.asking = false; G.shot = null; G.light = undefined; await leave(); G.cutting = false; G.hud.hide(false); G.hud.busy(false); input.drop(); input.lock(true); G.arm(); await G.hud.fade(false, 260); } };
// Leave room for the list: on the right on a computer, underneath on a phone
const frame = (x, z, y = 1.18, dist = 2.6, fov = 47) => { const tall = innerWidth < innerHeight; return tall ? { x, y: y - 0.12, z: z + dist + 0.75, lx: x, ly: y - 0.72, lz: z, cut: true, fov: fov + 6 } : { x: x + 0.72, y, z: z + dist, lx: x + 0.72, ly: 0.93, lz: z, cut: true, fov }; };
const room = (id, z = -0.45) => { const lit = { mum: ['#FFD9A0', 9], estate: ['#FFE2B4', 9], centre: ['#FFE0B4', 14], cottage: ['#FFDCA8', 17], fitting: ['#FFE8CC', 12] }[id], r = inside(id, [0, 1.2, 2], [0, 1, 0], ...lit), f = frame(0, z); G.shot = { ...f, x: f.x + r.x, lx: f.lx + r.x, y: f.y + r.y, ly: f.ly + r.y }; return r; };

// ── Clothes ──
const wears = (o, now) => { const d = dressed(o), w = dressed(now), b = []; b.push(['Tough', d.tough / 22, w.tough / 22, d.tough ? `${d.tough}% off every blow` : 'No protection'], ['Smart', d.smart / 13, w.smart / 13, d.smart ? `${d.smart * 2}% more in the envelopes` : 'Nobody’s impressed'], ['Quick', d.run / 10, w.run / 10, d.run ? `${d.run}% faster on your feet` : 'No faster']); return b; };
const SLOTS = [['jacket', 'Clothes', CLOTHES, 'clothes'], ['hat', 'Hats', HATS, 'hats'], ['gold', 'Gold', GOLD, 'golds']];
export const clothes = async (where = 'fitting', buying = true) => {
  let me, t = 0, off; const trial = () => ({ jacket: S.jacket, hat: S.hat, gold: S.gold }); let on = trial(); const pages = SLOTS.map(([slot, name, list, owned]) => ({ id: slot, name, items: () => Object.keys(list).filter((k) => buying ? k !== 'army' || S.hats.includes(k) : S[owned].includes(k)).map((k) => ({ id: k, name: list[k].name, text: list[k].text, price: list[k].cost, state: S[slot] === k ? 'on' : S[owned].includes(k) ? 'own' : '', bars: wears({ ...on, [slot]: k }, S) })) }));
  await visit(async () => { await fitted(lookId(S)); const r = room(where); me = actor(r, lookId(S), 0, -0.45, 0.25, 'idle'); off = G.each((dt) => { t += dt; me.face = 0.25 + Math.sin(t * 0.45) * 0.85; }); }, async () => { off(); outside(); await dress(); }, { title: !buying ? 'Your wardrobe' : G.hall ? G.hall.name.replace(/^A c/, 'C') : 'Department store', pages,
    pick: async (slot, o) => { on = { ...trial(), [slot]: o.id }; const id = lookId(on); await fitted(id); if (id === lookId(on)) me.wear(id); },
    act: async (slot, o) => { const [, , , owned] = SLOTS.find((q) => q[0] === slot), fresh = !S[owned].includes(o.id); if (fresh) S[owned].push(o.id); S[slot] = o.id; on = trial(); me.wear(await fitted(lookId(S))); if (fresh) G.rise(o.price > 1000 ? 4 : o.price > 120 ? 2 : 0); G.wore = o.id; } });
  if (G.wore) { const w = G.wore; G.wore = null; G.emit('wear', w); }
};

// ── Cars ──
const drives = (kind, t, w) => { const k = better(KINDS[kind], t), b = w || k, g = (q) => (FEEL[kind].grip * (q.grip || 1)) / 1.62; return [['Speed', k.max / 56, b.max / 56, `${Math.round(k.max * 3.6)} km/h`], ['Pull', k.power / 21, b.power / 21, ''], ['Grip', g(k), g(b), ''], ['Strength', k.hp / 530, b.hp / 530, '']]; };
const orbit = (c, dist) => { let a = c.face + 0.75; const tall = () => innerWidth < innerHeight; return G.each((dt) => { a += dt * 0.16; const R = dist() * (tall() ? 1.35 : 1), s = Math.sin(a), k = Math.cos(a), sh = tall() ? 0 : R * 0.2; const y0 = G.hall ? G.hall.y : 0; G.shot = { x: c.x + s * R + k * sh, y: y0 + 1.9, z: c.z + k * R - s * sh, lx: c.x + k * sh, ly: y0 + (tall() ? -0.9 : 0.75), lz: c.z - s * sh, cut: true, fov: 40 }; }); };
// Somewhere clear to leave it
export const parkBy = (id) => { const p = G.city.spots[id === 'cottage' ? 'cottageCar' : id], c = Math.cos(p.face), s = Math.sin(p.face), t = { x: p.x, z: p.z }, [dx, dz] = id === 'cottage' ? [0, 0] : [6, 5]; t.x += dx * c + dz * s; t.z += -dx * s + dz * c; for (let i = 0; i < 6; i++) G.city.push(t, 1.5); return { ...t, face: p.face + (id === 'cottage' ? 0 : Math.PI / 2) }; };
export const showroom = async (where = null) => {
  const p = where || G.city.spots.lot, c0 = Math.cos(p.face), s0 = Math.sin(p.face), at = where || { x: p.x + 8.4 * s0, z: p.z + 8.4 * c0, face: p.face }; let c = null, off, bought = null; const cols = {}; const show = (kind) => { if (c) G.garage.remove(c); c = G.garage.make(kind, at.x, at.z, p.face + 0.5, cols[kind] ||= KINDS[kind].cols[0]); c.yours = true; c.lent = true; };
  await visit(async () => { G.light = 13; for (const q of [...G.garage.all]) if (Math.hypot(q.x - at.x, q.z - at.z) < 5.4 && !q.yours) G.garage.remove(q); show(Object.keys(CARS)[0]); off = orbit(at, () => (where ? 5.2 : 7.2)); }, async () => { off(); if (c) G.garage.remove(c); if (bought && where) where.done(bought); else if (bought) { G.bring(bought, at.x, at.z, p.face + Math.PI / 2); G.emit('car', bought); G.rise(bought === 'shestisoty' ? 14 : 5); } }, { title: where?.title || 'Car showroom',
    pages: [{ id: 'cars', items: () => Object.keys(CARS).map((k) => ({ id: k, name: KINDS[k].name, text: ABOUT[k], price: CARS[k], state: S.cars.includes(k) ? 'own' : '', verb: 'It’s already yours', off: S.cars.includes(k), bars: drives(k, tuned(S, k)), paints: !S.cars.includes(k), paint: cols[k] })) }], pick: (_, o) => show(o.id), paint: (o, col) => { cols[o.id] = col; show(o.id); }, act: async (_, o) => { S.cars.push(o.id); S.car = o.id; (S.tune[o.id] ||= {}).col = cols[o.id]; bought = o.id; return true; } });
};
// Uncle Slava's: what he can do to the one you've come in
export const workshop = async (car, title = 'Uncle Slava’s') => {
  let off, col = car.col; const kind = car.kind, was = car.col; await visit(async () => { if (G.car) G.leave(true); G.light = 13; off = orbit(car, () => (G.hall ? 4.9 : 6.4) + Math.max(0, car.k.L - 4.4)); }, async () => { off(); if (car.col !== was && tuned(S, kind).col !== car.col) respray(car, tuned(S, kind).col || was); }, { title,
    pages: [{ id: 'work', name: 'Under the bonnet', items: () => Object.keys(TUNE).map((w) => { const t = tuned(S, kind), n = t[w], up = { ...t, [w]: Math.min(3, n + 1) }; return { id: w, name: n >= 3 ? TUNE[w].name : TUNE[w].steps[n], text: `${TUNE[w].name}, ${n} of 3 done. ${TUNE[w].text}`, price: tuneCost(S, kind, w), state: n >= 3 ? 'on' : '', onWord: 'All done', onLong: 'There’s nothing left to do to it', buy: 'Do it', bars: drives(kind, up, better(KINDS[kind], t)) }; }) },
      { id: 'paint', name: 'Paint', items: () => [{ id: 'paint', name: 'A new colour', text: 'He sprays it himself, with the doors shut and the radio on.', price: sprayCost(kind), state: (tuned(S, kind).col || was) === col ? 'on' : '', onWord: 'Yours', onLong: 'It’s that colour already', buy: 'Spray it', paints: true, paint: col }] }],
    pick: (pg) => { if (pg !== 'paint' && car.col !== (tuned(S, kind).col || was)) respray(car, (col = tuned(S, kind).col || was)); }, paint: (_, c) => { col = c; respray(car, c); }, act: async (pg, o) => { const t = (S.tune[kind] ||= {}); if (pg === 'paint') { t.col = col; snd.play('good'); } else { t[o.id] = (t[o.id] || 0) + 1; retune(car); car.hp = car.k.hp; snd.play('clank'); } } });
};
// Which one are you taking?
export const garage = async (where) => {
  const i = await G.hud.ask(S.cars.slice(0, 7).map((k) => ({ icon: 'car', title: KINDS[k].name, sub: k === S.car ? 'The one you’ve been driving.' : ABOUT[k] }))); if (i < 0) return; const k = S.cars[i], p = parkBy(where); S.car = k; G.bring(k, p.x, p.z, p.face); snd.play('door'); G.hud.page(`Your ${KINDS[k].name}’s outside.`); save();
};

// ── Homes ──
export const viewing = async (id) => {
  const h = HOMES[id]; let me, sold = false; await visit(async () => { await fitted(lookId(S)); const r = room(id); me = actor(r, lookId(S), 0.1, -0.55, 0.5, 'idle'); void me; }, async () => { outside(); if (sold) { G.hud.card('НОВОСЕЛЬЕ', `${h.name} is yours`, 3.4); snd.play('hero'); G.rise({ estate: 3, centre: 6, cottage: 16 }[id]); S.hp = cap(); G.emit('home', id); } }, { title: h.name,
    pages: [{ id: 'home', items: () => [{ id, name: h.name, text: h.text, price: h.cost, state: S.homes.includes(id) ? 'on' : '', onWord: 'Yours', onLong: 'It’s yours', bars: [['Health', (100 + h.hp) / 150, cap() / 150, `up to ${Math.max(cap(), 100 + h.hp)}`]] }] }], act: async () => { S.homes.push(id); S.home = id; sold = true; return true; } });
};

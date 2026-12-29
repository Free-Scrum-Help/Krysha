// Other people's cars: picking the lock, who's looking for it afterwards, what Uncle Slava does so that nobody is, and the ones he's already got a buyer for.
import { S, beside, clamp, far, pick, dollars, save } from './state.js';
import { value, tuned, better } from './goods.js';
import { KINDS } from './cars.js';
import { enter } from './player.js';
import { watched } from './law.js';
import { lock } from './games.js';
import * as st from './stage.js';
import * as input from './input.js';
import * as snd from './sound.js';
let G, eyed = 0; export const init = (g) => (G = g);
const PINS = { kopeyka: 2, van: 2, semyorka: 2, volga: 3, truck: 2, bus: 2, devyatka: 3, golf: 3, gazelle: 2, omega: 4, volvo850: 4, treshka: 4, bumer: 4, pajero: 4, shestisoty: 5 };
const locked = (c) => (c.bay || c.locked) && !c.yours && !c.lent && !c.taken && !c.open && !c.ai && !c.sale && !c.k.beacon;
// What F would do to it
export const word = (c) => (c.sale ? 'For sale' : c.yours || c.lent || c.taken || c.open ? (c.ai ? 'Pull the driver out' : 'Get in') : c.ai ? 'Pull the driver out' : locked(c) ? (c.jammed ? 'Break the window' : 'Pick the lock') : c.bay ? 'Get in' : 'Take it');
export const take = async (c) => {
  if (G.fiddling || !c) return; if (!locked(c)) return void enter(c); const y = G.you;
  if (c.jammed) { snd.play('glass'); y.play('jab', 0.4); G.look.burst(c.x + (y.x - c.x) * 0.5, 1.2, c.z + (y.z - c.z) * 0.5, { n: 16, col: '#CFE0EA', v: 2.2, size: 0.07 }); c.open = true; G.crime(0.55, c.x, c.z); return void enter(c); }
  const hp = S.hp; G.fiddling = c; y.speed = 0; y.hold(null); y.face = Math.atan2(c.x - y.x, c.z - y.z); y.play('give', 30); if (!S.flags.picked) { S.flags.picked = true; G.hud.page('Two bits of wire and some patience. Quiet, too: nobody rings the militsiya about a car that opens nicely.'); }
  let r; try { r = await lock({ pins: PINS[c.kind] || 2, width: clamp(0.17 + (S.stats.picked || 0) * 0.004, 0.17, 0.25) + (beside('shurup') ? 0.07 : 0), speed: 0.62 + value(c.kind) / 60000 + S.drunk * 0.5, stop: () => c.gone || y.down || S.hp < hp - 0.5 || G.cutting }); } finally { G.fiddling = null; y.act = null; G.arm(); }
  if (r === 'open') { S.stats.picked = (S.stats.picked || 0) + 1; c.open = true; c.clean = true; snd.play('clank'); enter(c); } else if (r === 'jam') { c.jammed = true; snd.play('bad'); G.hud.page('That’s the wire snapped off in the lock. You could still break the window, but people hear that.'); }
};
// You've just taken one. The last one's yours to come back to until you take another.
export const took = (c, dragged) => {
  if (G.ride && G.ride !== c) { G.ride.taken = false; G.ride.open = true; } G.ride = c; c.taken = true; c.locked = false; c.bay = false; c.hot = dragged ? 110 : 0; eyed = 0; if (dragged && (S.stats.dragged = (S.stats.dragged || 0) + 1) < 3) G.hud.page('He’ll ring it in. Keep it away from the militsiya for two minutes, or get new plates at Uncle Slava’s.');
};
export const keep = () => { const c = G.ride; S.ride = c && !c.gone && c.hp > 0 && c.taken && !c.order ? { kind: c.kind, col: c.col, x: c.x, z: c.z, face: c.face, hp: c.hp / c.k.hp } : null; };
export const back = () => { const r = S.ride; G.ride = null; if (!r || !KINDS[r.kind]) return; const c = G.garage.make(r.kind, r.x, r.z, r.face, r.col); c.hp = c.k.hp * (r.hp || 1); c.taken = true; G.ride = c; };
export const hot = () => (G.ride && G.ride === G.car && G.ride.hot > 0 && S.heat < 0.5 ? G.ride.hot : 0);
export const update = (dt) => {
  const c = G.ride; if (!c) return; if (c.gone || c.hp <= 0) { G.ride = null; return; } if (!(c.hot > 0)) return; c.hot -= dt; if (c.hot <= 0) { c.hot = 0; if (G.car === c) G.hud.page('Nobody’s looking for this car any more.'); return; }
  if (G.car !== c || S.heat >= 0.5 || G.lawless || G.cutting) { eyed = 0; return; } if (watched(c.x, c.z, 24)) { if ((eyed += dt) > 2.4) { eyed = 0; c.hot = 30; G.crime(0.8, c.x, c.z, true); G.hud.page('They’ve read the plates.'); } } else eyed = Math.max(0, eyed - dt);
};

// ── What Slava does about it ──
export const COLOURS = { '#CFC9B4': 'cream', '#8E2A22': 'red', '#4B6552': 'green', '#C2A66E': 'sand', '#46678A': 'blue', '#D9D8D0': 'white', '#6B2A2E': 'dark red', '#7E8FA0': 'grey', '#2F4A3A': 'dark green', '#4A5560': 'grey', '#B9B4A2': 'beige', '#5E1220': 'cherry', '#2A2D33': 'dark grey', '#8E9296': 'silver', '#1F3A5A': 'dark blue', '#DAD8D0': 'white', '#17181B': 'black', '#E8E6DE': 'white', '#4B5A66': 'grey', '#6A6246': 'olive', '#101114': 'black', '#2B2F3A': 'dark grey', '#3A1016': 'dark red', '#0D0E10': 'black', '#7C8A76': 'green', '#5E7FA0': 'blue' };
export const plateCost = (k) => Math.max(60, Math.round((value(k) * 0.16) / 10) * 10), scrap = (k) => Math.round((25 + value(k) * 0.05) / 5) * 5, pays = (k) => ({ kopeyka: 130, van: 220, semyorka: 280, volga: 460, devyatka: 720, golf: 880, gazelle: 1050, omega: 1450, volvo850: 1600, treshka: 1900, bumer: 2400, pajero: 3600, shestisoty: 6000 }[k] || 150);
export const plates = (c) => { const k = c.kind; c.taken = c.bay = c.open = false; c.hot = 0; c.yours = true; G.ride = null; for (const q of [...G.garage.all]) if (q.yours && q !== c && q !== G.car) G.garage.remove(q); if (!S.cars.includes(k)) S.cars.push(k); S.car = k; (S.tune[k] ||= {}).col = c.col; const hurt = c.hp / c.k.hp; c.k = better(KINDS[k], tuned(S, k)); c.hp = c.k.hp * hurt; S.flags.parked = { kind: k, x: c.x, z: c.z, face: c.face }; S.ride = null; G.hud.card('НОМЕРА', `The ${KINDS[k].name}’s yours now. It says so on the papers.`, 3.2); snd.play('clank'); G.emit('car', k); save(); };
export const left = () => (S.sold?.day === S.day ? 2 - S.sold.n : 2);
export const sell = async (c) => { const $ = scrap(c.kind); S.sold = { day: S.day, n: 2 - left() + 1 }; await st.black(() => { if (G.car === c) G.leave(true); G.ride = null; S.ride = null; G.garage.remove(c); snd.play('clank'); }); G.gain($); G.hud.page(left() ? 'By tomorrow it’ll be eleven different cars.' : 'By tomorrow it’ll be eleven different cars. He’s got no more room in the yard today, though.'); save(); };
export const canSell = (c) => c && c.taken && !c.order && KINDS[c.kind] && !['bus', 'truck', 'bobik'].includes(c.kind);

// ── Cars to order. Somebody's told Slava what he'd like, and Slava's told you. ──
const LIST = [['semyorka', 'street'], ['volga', 'street'], ['van', 'road'], ['devyatka', 'men'], ['bumer', 'men'], ['devyatka', 'road']];
export const wanted = () => { const n = S.orders || 0; if (n < LIST.length) return { kind: LIST[n][0], how: LIST[n][1], n }; const r = ((n * 7919 + 13) % 97) / 97, big = n % 9 === 8 && S.job > 14, kind = big ? 'shestisoty' : n % 4 === 0 ? ['bumer', 'pajero', 'treshka'][(n / 4) % 3] : ['semyorka', 'volga', 'devyatka', 'golf', 'van'][Math.floor(r * 5)]; return { kind, how: big || n % 4 === 0 ? 'men' : ['street', 'road', 'men', 'street'][(n * 5) % 4], n }; };
const SAY = [
  `slava: A teacher’s been saving up for a Zhiguli for eleven years. I promised him one. | Учитель одиннадцать лет на «Жигули» копит. Я ему обещал.`,
  `slava: Man wants a Volga. His director had one, and never let him sit in it. | Мужик «Волгу» хочет. У директора была, а посидеть не дал.`,
  `slava: I need a van. Don’t ask what for. It’s cabbages. | Нужен фургон. Не спрашивай зачем. Под капусту.`,
  `slava: A Devyatka. Every lad in town wants one, and one of them’s paid me. | «Девятку» надо. Все пацаны хотят, а один заплатил.`,
  `slava: Now, this one. A Bumer. It’s not a car, it’s destiny. He’s paying in dollars. | А вот это заказ. «Бумер». Это не машина, это судьба. Платит долларами.`,
  `slava: Another one’s come in. Mind the paint, will you? Every dent comes out of my end. | Ещё заказ пришёл. Краску береги. Каждая вмятина за мой счёт.`,
  `slava: They’re queuing up. It’s like the old days, only there’s something at the end of the queue. | Очередь стоит. Как раньше, только теперь в конце очереди что-то есть.`,
  `slava: A six-hundred. I’ve never had one in here. I’ve swept the floor. | Шестисотый. У меня таких не было. Я пол подмёл.`,
];
const DONE = [
  `slava: Not a scratch. You drive like a man who’s paid for something. | Ни царапины. Ездишь, как будто сам покупал.`,
  `slava: What did you do, post it? I’ll knock it out. It’s coming off your money. | Ты её что, почтой слал? Выправлю. Но вычту.`,
  `slava: Lovely. Go on, you never saw me. I never saw you. | Красота. Иди. Ты меня не видел, я тебя не видел.`,
];
const bay = (from, most = 330) => { const L = []; for (const b of G.city.blocks) if ('PHCQLBDT'.includes(b.kind)) for (const s of [-24, -9, 9, 24]) for (const [x, z, face] of [[b.x - 42.6, b.z + s, 0], [b.x + 42.6, b.z + s, Math.PI], [b.x + s, b.z - 42.6, -Math.PI / 2], [b.x + s, b.z + 42.6, Math.PI / 2]]) { const d = far(x, z, from.x, from.z); if (d > 110 && d < most && !G.garage.all.some((c) => far(c.x, c.z, x, z) < 6)) L.push({ x, z, face }); } return pick(L) || { x: from.x + 120, z: from.z, face: 0 }; };
export const order = () => {
  const w = wanted(), name = KINDS[w.kind].name, col = pick(KINDS[w.kind].cols), shade = COLOURS[col] || '', full = Math.round((pays(w.kind) * (beside('shurup') ? 7 / 6 : 1)) / 10) * 10, what = `the ${shade} ${name}`.replace('  ', ' ');
  G.story.play({ side: true, pack: 'orders', title: 'ЗАКАЗ', sub: `${name} to order`, run: async () => {
    const S0 = st.at('tyres', 0, 9), slava = st.who('slava'), said = w.kind === 'shestisoty' ? SAY.at(-1) : SAY[Math.min(w.n, 5 + (w.n % 2))]; if (slava && !G.car) await st.talk(slava, said); else await st.say(said); let c;
    if (w.how === 'road') {
      const n0 = st.node(S0), a = [clamp(n0[0] + pick([-2, 2]), 0, 6), clamp(n0[1] + pick([-2, 2]), 0, 6)], ring = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([x, z]) => [clamp(a[0], 0, 5) + x, clamp(a[1], 0, 5) + z]), plan = [...ring, ...ring, ...ring, ...ring, ...ring, ...ring]; c = st.drives(w.kind, plan, 8.5, col); c.lent = false; c.order = true; c.stays = true; st.doing('getin', c);
      st.todo(`Somebody’s out driving ${what}. Get in front so he has to stop, then pull him out with <b>${input.touch ? 'the car button' : 'F'}</b>.`, c);
    } else {
      const p = bay(S0); c = G.garage.make(w.kind, p.x, p.z, p.face, col); c.locked = true; c.bay = true; c.order = true; c.stays = true; st.now.bin.push({ remove: () => { c.stays = false; if (G.car !== c && !c.taken) G.garage.remove(c); } });
      if (w.how === 'men') { const L = st.gang({ x: p.x + Math.cos(p.face) * 2.6, z: p.z - Math.sin(p.face) * 2.6, face: p.face + Math.PI / 2 }, w.kind === 'bumer' || w.kind === 'shestisoty' ? 3 : 2, { stand: true, hp: 44 + Math.min(30, S.job), looks: ['rival', 'lad'], bat: w.kind === 'bumer' ? 1 : 0 }); await st.go(`${what[0].toUpperCase()}${what.slice(1)}’s parked where the arrow is. His men are looking after it.`, L[0], 7, { stop: false }); st.loose(L); await st.beaten(L, 'Put the men who are watching the car on the floor.'); }
      st.doing('getin', c); st.todo(`Take ${what}. Stand by the door and press <b>${input.touch ? 'the car button' : 'F'}</b> to pick the lock.`, c);
    }
    await st.until(() => { st.aim(c); if (c.hp <= 0 || c.gone) st.flop('There’s not enough left of it to sell.'); if (w.how === 'road' && c.ai && far(c.x, c.z, G.you.x, G.you.z) > 420) st.flop('He’s gone home for his tea.'); return G.car === c; }); c.ai = null; c.held = false; c.bay = false; const dents = () => clamp(c.hp / c.k.hp);
    st.doing('drive'); st.todo('Drive it to Uncle Slava’s garage. Every dent comes off the money.', S0); await st.until(() => { st.aim(G.car === c ? S0 : c); st.gauge('How it looks', dents(), dents() > 0.8 ? '#8EE07A' : dents() > 0.5 ? '#F6E94C' : '#E5533C'); if (c.hp <= 0 || c.gone) st.flop('There’s not enough left of it to sell.'); if (S.heat >= 0.5 && st.near(S0, 12)) { if (!c.told) { c.told = true; G.hud.page('Not with them behind you! Lose the militsiya first.'); } return false; } return G.car === c && st.near(S0, 9) && Math.hypot(c.vx, c.vz) < 2; });
    const q = dents(), money = Math.round((full * (q > 0.85 ? 1 : 0.35 + q * 0.75)) / 5) * 5; G.leave(true); await st.black(() => { c.taken = false; c.stays = false; if (G.ride === c) G.ride = null; G.garage.remove(c); snd.play('clank'); }); await st.say(q > 0.85 ? DONE[w.n % 2 ? 2 : 0] : q > 0.6 ? DONE[2] : DONE[1]); S.orders = (S.orders || 0) + 1; G.gain(money, true); const nx = wanted(); G.hud.card('СДЕЛАНО', `${dollars(money)} for the ${name}. Next he wants a ${KINDS[nx.kind].name}: ${dollars(pays(nx.kind))}.`, 4); save();
  } });
};
export const offer = () => { const w = wanted(); return { name: KINDS[w.kind].name, pay: pays(w.kind), how: { street: 'It’s parked in the street. You’ll have to pick the lock.', road: 'Somebody’s driving it. You’ll have to stop him.', men: 'It’s parked, and it’s being watched.' }[w.how] }; };

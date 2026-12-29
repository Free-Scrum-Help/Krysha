// Krysha 2, acts two and three: The Third Floor (the winter of 2000) and Mercury (the summer of 2004).
// He works for the man who made the telephone call, and counts every floor on the way up. Every choice goes into one of four columns, and the endings read them.
import { S, far, cap } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chase, chat, choose, clue, evening, go, leg, morning, now, parkAt, ride, talk, tail, todo, until, wait, beaten, gang, ram, wheels, trip, soon, black } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock } from './games.js';
import { dress } from './shop.js';
import * as doors from './doors.js';
let G; export const init = (g) => { G = g; doors.init(g); };
export const spot = (id) => G.city.spots[id];
export const kerb = (p) => { const s = G.city.street(p), [x, z, ux, uz] = G.city.along(s.e, s.s), o = s.e.h - 1.25, side = (p.x - x) * -uz + (p.z - z) * ux > 0 ? 1 : -1; return { x: x - uz * o * side, z: z + ux * o * side, face: Math.atan2(ux * side, uz * side) }; };
export const beside = (p, dx, dz, turn = 0) => ({ x: p.x + dx * Math.cos(p.face) + dz * Math.sin(p.face), z: p.z - dx * Math.sin(p.face) + dz * Math.cos(p.face), face: p.face + turn });
// The four columns: iron, money, people, honest
// Kept chapter by chapter, so that playing one again changes what it said and doesn't say it twice. `tally` is what games from before that had
export const mark = (k, n = 1) => { const M = ((S.flags.marks ||= {})[now.job?.id || ''] ||= {}); M[k] = (M[k] || 0) + n; };
export const unmark = (id) => { if (S.flags.marks) delete S.flags.marks[id]; };
export const tally = () => { const T = { iron: 0, money: 0, people: 0, honest: 0, ...S.flags.tally }; for (const m of Object.values(S.flags.marks || {})) for (const k in m) T[k] += m[k]; return T; };
export const mine = () => (G.car && !G.car.gone ? G.car : G.mycar());
// Bring the car up to somebody, and let them in. They come out to the kerb, as anybody would. If your car's in bits, there's always another
export const pickup = async (n, text) => {
  mine(); const k = kerb(n), dx = n.x - k.x, dz = n.z - k.z, l = Math.hypot(dx, dz) || 1, q = { x: k.x + (dx / l) * 2.6, z: k.z + (dz / l) * 2.6 }; if (l > 3.4 && l < 30) { n.mode = 'script'; n.script = (dt) => { const d = far(n.x, n.z, q.x, q.z); d > 0.7 ? step(n, q.x - n.x, q.z - n.z, 2, dt) : (n.speed = 0, n.pose = 'idle'); }; }
  st.doing('drive', n, 'pickup'); todo(text, n); let t = 0; await until(() => { st.aim(n); if (!G.car && (t += G.dt) > 1) { t = 0; mine(); } if (G.car && G.car.hp <= 0) return false; return G.car && far(G.car.x, G.car.z, n.x, n.z) < 11 && Math.hypot(G.car.vx, G.car.vz) < 3; }); n.mode = 'stand'; n.script = null; await st.inside(n, G.car); return G.car;
};
// Somebody who was with you when it went wrong, back where they were standing
export const back = (n, p) => { if (n.inCar) st.outOf(n); Object.assign(n, { inCar: null, mode: 'stand', script: null, pose: 'idle', down: false, lie: 0, x: p.x, z: p.z, face: p.face ?? n.face }); G.city.push(n, 0.4); n.y = G.city.height(n.x, n.z); st.ashore(n); };
// One lot at a time, and if they put you down you start again from that lot, not from the first
export const wave = (make, text) => leg(async () => { S.hp = Math.max(S.hp, cap() * 0.85); await beaten(make(), text); });
// Somewhere down the street from you, at the kerb and in plain sight. On a square with no road in it, that's where you'll come out
const waiting = () => { const y = st.you(), here = parked(y, 40, 88) || parked(y, 88, 130); if (here) return { ...here, seen: true }; return parked(G.city.reach(y), 30, 88); };
const parked = (y, near, most) => { const L = []; for (const e of G.city.streets) for (let s = 8; s < e.len - 8; s += 6) { const [x, z, ux, uz] = G.city.along(e, s), d = far(x, z, y.x, y.z); if (d < near || d > most) continue; const k = (y.x - x) * ux + (y.z - z) * uz > 0 ? 1 : -1, X = ux * k, Z = uz * k, o = e.h - 1.25, p = { x: x - Z * o, z: z + X * o, face: Math.atan2(X, Z) }; if (G.city.ray(y.x, 1.4, y.z, p.x, 1.3, p.z) < 0.97 || G.garage.all.some((c) => far(c.x, c.z, p.x, p.z) < 6)) continue; L.push([Math.abs(d - 58), p]); } return L.sort((a, b) => a[0] - b[0])[0]?.[1] || null; };
// A car that doesn't do anything but follow you, and tell somebody where you've been. Out of its sight for a few seconds, and it's lost you
export const shake = async (kind, text, { v = 16, away = 130, secs = 8 } = {}) => {
  // It's there from the start: parked down the street, where you can see it, and the camera has a look at it
  const w = waiting(); let c = null; if (w) { c = G.garage.make(kind, w.x, w.z, w.face, '#6A6F73'); } else await until(() => (c = G.garage.cruise(st.you(), kind))); Object.assign(c, { held: true, lent: true, keep: true, spy: true }); let t = 9, out = 0, met = !!w?.seen; now.bin.push({ remove: () => { Object.assign(c, { held: false, lent: false, keep: false, spy: false }); if (c.ai) { c.ai.trip = false; c.ai.e = null; } if (st.redo.on && c !== G.car) G.garage.remove(c); } }); if (w?.seen) { todo('', c); await st.glance(c); }
  const off = st.each((dt) => { t += dt; const y = st.you(), d = far(c.x, c.z, y.x, y.z); if (d < 22) { c.ai = null; c.gas = 0; c.vx *= 1 - dt * 3; c.vz *= 1 - dt * 3; t = 9; return; } if (t > 1.6 && d > 26) { t = 0; const P = G.city.trip(c, y); if (P.length > 2) c.ai = { mood: v, wait: 0, trip: true, path: P.slice(1), e: 1 }; } if (c.ai) c.ai.mood = d < 40 ? v * 0.7 : d < 60 ? v : v + 5; });
  st.doing('lose', c); todo(text, null); try { await until(() => { const y = st.you(), d = far(c.x, c.z, y.x, y.z), seen = d < away && (d < 65 || G.city.ray(c.x, 1.4, c.z, y.x, 1.4, y.z) > 0.95); if (!met) { met = seen && d < 60; return c.gone || c.hp < c.k.hp * 0.3; } out = seen ? Math.max(0, out - G.dt * 1.5) : out + G.dt; st.gauge(seen ? 'They can see you' : 'Losing them', seen ? 1 - out / secs : out / secs, seen ? '#E5533C' : '#8EE07A'); return out > secs || c.gone || c.hp < c.k.hp * 0.3; }); } finally { off(); st.gauge(null); } snd.play('good'); return c;
};
// There's no gym in this part. You've been doing this for years, and it goes on getting easier
export const grow = () => { S.muscle = Math.max(S.muscle, Math.min(9, 5 + S.job * 0.2)); S.nerve = Math.max(S.nerve, Math.min(9, 5 + S.job * 0.2)); S.bat = true; };
export const suit = async (id, car) => { if (!S.clothes.includes(id)) S.clothes.push(id); S.jacket = id; S.hat = 'none'; await dress(); if (car) { S.car = car; if (!S.cars.includes(car)) S.cars.push(car); } };
// How long a drive ought to take, if you don't stop to look at things
export const secs = (list, v = 8.5) => { let a = G.car || G.you, d = 0; for (const p of list) { d += G.city.trip(a, p).reduce((s, q, i, L) => (i ? s + far(q.x, q.z, L[i - 1].x, L[i - 1].z) : 0), 0); a = p; } return Math.round(d / v + 35); };
export const act = async (big, small) => { await black(async () => { G.hud.card(big, small, 4); await G.wait(1.6); }, 900); };
const idle = (n) => { n.watch = false; n.idle = 'talk'; return n; }, scared = (n) => { n.mode = 'script'; n.script = () => { n.pose = 'scared'; n.speed = 0; }; }, calm = (n) => { n.mode = 'stand'; n.script = null; n.pose = 'idle'; };
export { idle, scared, calm };

export const MOSCOW2 = [
  // ── Act two ──
  { id: 'm-third', at: 107, where: 'shchit', hint: 'Monday, nine o’clock. Start work at <b>Shchit</b>, on Bolshaya Lubyanka.', title: 'ТРЕТИЙ ЭТАЖ', sub: 'The third floor', run: async () => {
    await act('АКТ ВТОРОЙ', 'The third floor'); await morning(9); const p = spot('shchit'), L = cast('lebedev', beside(p, 0.8, 0), { look: 'edik' }); await go('Somebody’s waiting for you at the door.', L, 3.2);
    await talk(L, `
      lebedev: Dyomin? Lebedev, Sergei. We’re sharing a desk. I’ve had the drawer with the key, but I’ll swap. | Дёмин? Лебедев, Сергей. У нас с вами один стол на двоих. Я занял ящик, который запирается, но могу уступить.
      me: What do we do here? | Чем мы тут занимаемся?
      lebedev: Officially, we guard things. The first floor’s doors, the second’s people. The third floor’s telephones. | Официально — охраняем. Первый этаж — двери, второй — людей. А третий — телефоны.
      me: Who’s on the fourth? | А кто на четвёртом?
      lebedev: There isn’t a button for the fourth. | На четвёртый кнопки нет.
      lebedev: Three envelopes, three offices, before eleven. They sign, you don’t write anything down. That’s the first rule. | Три конверта, три кабинета, до одиннадцати. Они расписываются, вы ничего не записываете. Это первое правило.`);
    await suit('suit', 'volga'); G.mycar('volga'); await wheels('They’ve given you a black Volga, and a suit. <b>Get in.</b>', mine(), 6); const car = G.car, who = [['mfa', 'clerk', `
      clerk: At last. Tell the Colonel I’ve always been for him. In both senses. | Наконец-то. Передайте полковнику, что я всегда был за него. Во всех смыслах.`], ['white', 'katya', `
      woman: Sign here? With what, a pen? How old-fashioned. | Здесь расписаться? Чем, ручкой? Как старомодно.`], ['bolshoi', 'valentin', `
      man: Is that all? In spring it was thicker. | И это всё? Весной было толще.`]]; let k = 0;
    for (const [id, look, line] of who) {
      await leg(async () => { const c = G.car && !G.car.gone ? G.car : mine(); if (G.car !== c) await wheels('Back in the car.', c, 6); await road.run(G.car, `Envelope <b>${k + 1} of 3</b>. Before they go to lunch.`, kerb(spot(id)), { secs: secs([spot(id)]), late: 'They’ve gone to lunch. Till Thursday.', r: 15 }); });
      const n = cast(look, beside(spot(id), 1, 1), { code: null }); await go('Hand it over.', n, 3); G.you.play('give', 0.7); st.know(line.trim().split(':')[0], n); await talk(n, line); n.keep = false; k++;
      if (k === 2) { S.flags.envelope = !(await choose([{ icon: 'paper', title: 'Look in the last envelope', sub: 'It isn’t stuck down very well.' }, { icon: 'hand', title: 'Don’t look', sub: 'It’s the first day.' }])); mark(S.flags.envelope ? 'honest' : 'iron'); G.hud.page(S.flags.envelope ? 'Ten thousand dollars, and a list of eleven judges. You copy it out in pencil, on the back of a parking ticket.' : 'You put it on the seat, face down. It looks at you all the way.'); await wait(1); }
    }
    const V = cast('lavrova', beside(spot('bolshoi'), -4, 3), { look: 'nina' }); await go('Lavrova’s feeding the pigeons by the fountain.', V, 3.2); await talk(V, S.flags.envelope ? `
      lavrova: Eleven judges. He pays them by the month, like a gas bill. | Одиннадцать судей. Он платит им помесячно, как за газ.
      lavrova: Here. A school exercise book, forty-eight pages, squared. We’ll fill it in together. In pencil. | Держите. Общая тетрадь, сорок восемь листов, в клетку. Будем заполнять вместе. Карандашом.` : `
      lavrova: You didn’t look inside the envelopes. It’s all right, Kostya. My first month I didn’t look either. | Вы не заглянули в конверты. Ничего, Костя. Я в первый месяц тоже не заглядывала.
      lavrova: Here. A school exercise book, forty-eight pages, squared. When you do look, write it down. In pencil. | Держите. Общая тетрадь, сорок восемь листов, в клетку. Когда заглянете, запишите. Карандашом.`); clue('notebook');
  } },

  { id: 'm-witness', at: 107, where: 'shchit', hint: 'Lebedev’s got a job for the two of you. He’s outside <b>Shchit</b>.', title: 'СВИДЕТЕЛЬ', sub: 'The man who counted lorries', run: async () => {
    await morning(10); const p = spot('shchit'), L = cast('lebedev', beside(p, 0.8, 0), { look: 'edik' }); await go('Talk to Lebedev.', L, 3.2); await talk(L, `
      lebedev: Pilyugin. Customs. He counted how many lorries go through his gate, and then he told his wife. | Пилюгин. Таможня. Сосчитал, сколько фур проходит через его ворота, а потом рассказал жене.
      me: And how many? | И сколько?
      lebedev: One and a half times what’s on paper. He’s hiding out on the Estate, past the three stations. The Colonel wants him brought in for a chat. | В полтора раза больше, чем по бумагам. Прячется в посёлке, за тремя вокзалами. Полковник хочет, чтобы его привезли поговорить.
      me: Have you seen anybody come out of one of those chats? | А ты видел, чтобы кто-нибудь с таких разговоров возвращался?
      lebedev: I go home at six. | Я в шесть ухожу домой.`);
    G.mycar(); const e = spot('estate'); await go('Find Pilyugin on the <b>Estate</b>. Lebedev’ll wait by the phone.', e, 14);
    await leg(async () => { const P = cast('pilyugin', beside(e, 2, 3), { look: 'teacher' }); P.watch = false; P.hold('bag'); await go('A man in slippers, with a string bag. <b>That’s him.</b>', P, 7, { foot: true }); void chat('pilyugin: I’m only out for bread! | Я только за хлебом!'); await chase(P, 'He’s seen the suit. <b>Catch him.</b>', { v: 5 }); });
    const P = G.folk.find((n) => n.code === 'pilyugin'); P.mode = 'stand'; await talk(P, `
      pilyugin: Not in front of the building. The children play here. | Только не возле дома. Тут дети играют.
      me: Nobody’s going to do anything. What did you count? | Никто ничего не сделает. Что вы посчитали?
      pilyugin: Four hundred lorries a night. On paper, two hundred and sixty. I didn’t mean anything by it! I just can’t look at a thing and not count it. | Четыреста фур за ночь. А по бумагам двести шестьдесят. Я же без задней мысли! Просто не могу смотреть и не считать.
      me: I knew somebody like that. | Знал я одного такого.
      pilyugin: And how is he? | И как он?`);
    const c = await choose([{ icon: 'hand', title: 'Put him on a train', sub: 'Leningradsky. Tell the Colonel there was nobody in but a cat.' }, { icon: 'fist', title: 'Take him to Shchit', sub: 'You’re on the bottom floor. You don’t get up by losing people.' }]); S.flags.witness = c ? 'taken' : 'gone'; mark(c ? 'iron' : 'people', c ? 1 : 2);
    if (c) { await ride([P], 'Take Pilyugin to <b>Shchit</b>.', p, { r: 13, chat: `
      pilyugin: Forty-one lamp posts since the corner. | Сорок один фонарь от угла.
      me: Don’t count, please. | Не считайте, пожалуйста.
      pilyugin: I’m sorry. It’s when I’m frightened. | Простите. Это у меня от страха.` }); const R = cast('grachyov', beside(p, 0.6, 0), { look: 'director' }); await go('The Colonel’s come down himself.', R, 3.2); P.remove(); await talk(R, `
      grachyov: Thank you. Don’t look at me like that, he’ll be given a chair and some tea. | Благодарю. Не смотрите так, ему дадут стул и чаю.
      grachyov: You didn’t ask me why. I noticed. | Вы не спросили зачем. Я отметил.`); return; }
    await leg(async (n) => { if (n) { back(P, beside(e, 2, 3)); } const car = await pickup(P, 'Get him in the car.'); void chat(`
      pilyugin: You’re letting me go? But that’s against the rules. | Вы меня отпускаете? Но это же не по правилам.
      me: What does your wife do? | А жена у вас кто по профессии?
      pilyugin: She’s a statistician. | Статистик.`); await road.run(car, 'Get Pilyugin to <b>Leningradsky station</b>. There’s a grey Volga behind you.', spot('leningradsky'), { waves: [{ at: 25, n: 1 }, { at: 170, n: 1 }], kind: 'volga', hp: 60, v: 18, r: 16 }); st.outOf(P); });
    await talk(P, `
      pilyugin: Two hundred and sixty on paper. Four hundred in real life. The rest have got Mercury’s seal on. Write it down, would you? They won’t let me have a pencil any more. | По бумагам двести шестьдесят. На деле четыреста. На остальных — пломба «Меркурия». Запишите, а? Мне карандаш больше не дают.`); clue('lorries2');
  } },

  { id: 'm-archive', at: 108, where: 'history', hint: 'Lebedev’s got a key he shouldn’t have. Meet him at night by the <b>Historical Museum</b>, on Red Square.', title: 'АРХИВ', sub: 'The archive', run: async () => {
    await evening(23.3); const p = spot('history'), L = cast('lebedev', beside(p, 3, 4), { look: 'edik' }); await go('Lebedev’s by the wall, trying to look like a tourist.', L, 3.2); await talk(L, `
      lebedev: Everything the Committee ever had is under this museum. They couldn’t burn it, it’s listed. | Всё, что было у Комитета, лежит под этим музеем. Сжечь не могли: памятник архитектуры.
      me: Why are you helping me? | Зачем ты мне помогаешь?
      lebedev: Because I looked in your drawer. You keep a pencil in it, and nothing else. | Потому что я залез в твой ящик. Там карандаш и больше ничего.
      lebedev: There are two watchmen. I’ll stand here, and get in somebody’s way. | Там два сторожа. А я постою тут и кого-нибудь отвлеку.`);
    const d = beside(p, -5, -1.4), dr = shut(d); await leg(async () => { const W = [cast('guard', beside(p, -9, 3.5, 1.57), { code: null }), cast('guard', beside(p, 1, 1.2, -1.57), { code: null })]; W[0].to = beside(p, 2, 4.5); W[1].to = beside(p, -12, 1.6); if (!(await st.sneak(d, W, 'Get to the little door on the left, past the watchmen.', { sight: 6.5 }))) await beaten(W, 'They’ve seen you. <b>Quietly.</b>'); await go('Now the door.', d, 2, { foot: true }); });
    while ((await lock({ pins: 4 })) !== 'open') await wait(0.4); dr.open(); await wait(0.7); await black(async () => { await G.wait(0.5); await st.say(`
      me: Room 412. Shelf nine. They’ve even kept the tea stains. | Кабинет 412. Стеллаж девять. Даже пятна от чая сохранили.
      me: The switchboard log. Wednesday, the ninth of May. Victory Day, and only the duty staff in. Third floor, a trunk call to Zavodogorsk. A minute and a half. | Журнал телефонной станции. Среда, девятое мая. День Победы, в здании одни дежурные. Третий этаж, межгород, Заводогорск. Полторы минуты.
      me: And just before it, one coming in. Forty seconds, from inside Moscow, on line five. | А прямо перед ним входящий. Сорок секунд, из Москвы, по пятой линии.
      me: And underneath, the same hand. Another town. Another minute and a half. There’s a whole page of them. | А ниже тем же почерком. Другой город. Ещё полторы минуты. Тут их целая страница.`); }); clue('log');
    await leg(async () => { const B = gang(beside(p, -2, 6), 3, { looks: ['guard'], hp: 48, hit: 8, bat: 1 }); void chat('guard: Museum’s shut! Hands out of your pockets! | Музей закрыт! Руки из карманов!'); await beaten(B, 'It had an alarm. Of course it had an alarm.'); });
    await talk(L, `
      lebedev: Well? | Ну?
      me: My father wasn’t the only one. There were thirty-one, that year. | Мой отец был не один такой. В тот год их было тридцать один.
      lebedev: I come in at nine, and I go home at six. I’ve been doing that for four years. | Я прихожу в девять, ухожу в шесть. Четыре года так живу.
      me: Come on. I’ll drive you home. | Пойдём. Я тебя домой отвезу.`); mark('honest');
  } },

  { id: 'm-arsen', at: 109, where: 'arsen', hint: 'Arsen’s not answering. He’s got a lock-up by the <b>Belorussky</b> end of the ring.', title: 'ГАРАЖ', sub: 'The lock-up', run: async () => {
    await morning(10); const p = spot('arsen'); await leg(async () => {
      const B = ['lad', 'track'].map((k, i) => cast(k, beside(p, i * 1.6 - 0.4, 0.6), { code: null })); B.forEach(idle); await go('The door’s off, and there’s somebody else’s radio on.', B[0], 4, { foot: true }); st.know('lad', B[0]); await st.say(`
        lad: He’s gone from here. It’s Granit’s now. Everybody on the ring pays Granit. | Нет его тут больше. Тут теперь «Гранит». Всё кольцо теперь «Граниту» платит.
        me: Where is he? | Где он?
        lad: Ask in the park! | В парке спроси!`); st.loose([B[1]]); await beaten([B[1]], 'One wants a fight.'); await chase(B[0], 'And one doesn’t. <b>Catch him.</b>', { v: 5.2, lose: 130 }); });
    const T = G.folk.find((n) => n.code === 'lad'); await talk(T, `
      lad: Gorky Park, by the gates! Boris does his accounts there! Your friend wouldn’t pay, he said he knew somebody! | В Парке Горького, у ворот! Боря там кассу считает! Кореш твой не платил, говорил, что он кого-то знает!
      me: He does. | Знает.`); T.mode = 'script'; T.script = (dt) => step(T, T.x - G.you.x, T.z - G.you.z, 5, dt);
    G.mycar(); const g = spot('gorky'); await go('Get to <b>Gorky Park</b>, by the gates.', g, 16); let A, Z; await leg(async () => { S.hp = Math.max(S.hp, cap() * 0.8); A = cast('arsen', beside(g, 0, -1), { look: 'genka' }); scared(A); Z = gang(beside(g, 1.5, 0), 1, { looks: ['boris'], hp: 95, hit: 12 })[0]; st.know('boris', Z); const B = gang(beside(g, -1, 3), 4, { looks: ['rival', 'lad', 'track'], hp: 46, hit: 7, bat: 1 }); await beaten([...B, Z], 'Get Arsen away from them.'); });
    calm(A); await talk(A, `
      arsen: I told them, my friend’s going to come. They said, everybody says that. | Я им говорил: мой друг приедет. А они: все так говорят.
      arsen: Eleven years nobody touched me. Then they got a logo. | Одиннадцать лет меня никто не трогал. А потом у них появился логотип.`);
    const c = await choose([{ icon: 'paper', title: 'Give Boris to the militsiya', sub: 'With a statement, and your name at the bottom.' }, { icon: 'fist', title: 'Give him to Grachyov', sub: 'By tomorrow there won’t be a Granit.' }, { icon: 'cash', title: 'Let him buy his way out', sub: 'Three thousand dollars, in small notes.' }]); mark(['honest', 'iron', 'money'][c]); S.flags.granit = c; if (c === 2) G.gain(3000); G.hud.page(['The sergeant reads your statement twice. “With a signature?” he says. “We don’t get many of those.”', 'You ring the third floor. It takes a minute and a half.', 'Boris counts it out on the bonnet. He’s quicker than a bank.'][c]);
    await talk(A, `
      arsen: And who are you now, brother? Nice suit. Black Volga. | А кто ты теперь, брат? Костюм хороший. «Волга» чёрная.
      me: I’m the one who came. | Тот, кто приехал.
      arsen: That’s right. You remember that one. | Правильно. Вот этого и не забывай.`);
  } },

  { id: 'm-convoy', at: 110, where: 'white', hint: 'Grachyov wants somebody delivered alive. He’s a deputy minister called Karelin, he’s going up in the world, and somebody’d rather he didn’t. The <b>White House</b>, on the embankment.', title: 'СОПРОВОЖДЕНИЕ', sub: 'The passenger', run: async () => {
    await evening(18.5); const p = spot('white'), R = cast('grachyov', beside(p, -1, 0), { look: 'director' }), K = cast('karelin', beside(p, 1, 0.4), { look: 'changer' }); idle(K); await go('The Colonel’s with a man in a very long scarf.', R, 3.2);
    await talk(R, `
      grachyov: Anton Karelin. Deputy minister, for another month. Then minister. Unless he doesn’t get to Belorussky. | Антон Карелин. Замминистра, ещё месяц. Потом министр. Если доедет до Белорусского.
      me: Who doesn’t want him to? | А кто не хочет, чтобы доехал?
      grachyov: The present minister. | Нынешний министр.`);
    let told = false; await leg(async (n) => { const q = kerb(p), M = parkAt('shestisoty', q, q.face, '#0E0F12'); if (n || K.gone) { back(K, beside(p, 1, 0.4)); } if (G.car) G.leave(true); st.doing('getin', M); todo('Take the Mercedes. It’s got <b>armour in the doors</b>.', M); await st.aboard(M); await st.inside(K, M); if (!told) { told = true; void chat(`
      karelin: Not the ring road. Everybody’s killed on the ring road. | Только не по кольцу. На кольце всех и убивают.
      me: Everybody’s killed because they stop. | Убивают тех, кто останавливается.
      karelin: What did you do before this? | Чем вы раньше занимались?
      me: Roofs. | Крышами.`); } await road.run(M, 'Get Karelin to <b>Belorussky station</b>. Don’t stop.', spot('belorussky'), { waves: [{ at: 70, n: 1 }, { at: 260, n: 2 }, { at: 520, n: 1, kind: 'bumer' }], block: 380, kind: ['devyatka', 'volga'], hp: 62, v: 19, r: 16 }); });
    st.outOf(K); await talk(K, `
      karelin: You didn’t ask for anything. In this city that’s either an idiot or somebody very expensive. | Вы ничего не попросили. В этом городе так делает либо дурак, либо очень дорогой человек.
      me: Give me time. | Дайте время.
      karelin: I’ll remember your name. That’s not a compliment. I remember everybody’s. | Я запомню вашу фамилию. Это не комплимент. Я всех запоминаю.`);
    await black(() => { S.hour = 21; const s = spot('shchit'); G.you.x = s.x; G.you.z = s.z; }); const Q = cast('grachyov', beside(spot('shchit'), 0.6, 1.4), { look: 'director' }); await go('The Colonel’s outside, with a small box.', Q, 3.2, { stop: false }); await talk(Q, `
      grachyov: Shoulder boards. A captain’s. The Service has decided that you’ve been in it for six years. | Погоны. Капитанские. Служба решила, что вы у нас уже шесть лет служите.
      me: I was in Zavodogorsk six years ago. | Шесть лет назад я был в Заводогорске.
      grachyov: Yes, on a long assignment. You did very well. | Да, в длительной командировке. Отлично себя показали.
      grachyov: Lebedev was in the museum last month. With somebody. If I ask you who, what’ll you say? | Лебедев был месяц назад в музее. С кем-то. Если я спрошу с кем, что вы скажете?
      me: That it’s a good museum. | Что музей хороший.
      grachyov: And that’s why it’s the fourth floor for you. | Вот поэтому вы и пойдёте на четвёртый этаж.`); await suit('suit', 'bumer'); clue('fourth');
  } },

  // ── Act three ──
  { id: 'm-heir', at: 149, where: 'mercury', hint: 'Three and a half years, and Orlov’s rung you himself. He’s at <b>Mercury</b>, and he’s whispering.', title: 'НАСЛЕДСТВО', sub: 'The inheritance', run: async () => {
    await act('АКТ ЧЕТВЁРТЫЙ', 'Mercury. June 2004'); await morning(11); const p = spot('mercury'), O = cast('orlov', beside(p, 0.6, 0), { look: 'valentin' }); await go('Orlov’s at the side door, with one suitcase.', O, 3.2); await talk(O, `
      orlov: They came yesterday. Very polite. They asked if I’d ever thought about my health. | Вчера приходили. Очень вежливые. Спросили, не задумывался ли я о своём здоровье.
      me: Who? | Кто?
      orlov: His people. They want Mercury. They were going to give it to somebody’s son-in-law. So I thought: no. I’ll give it to somebody he’s afraid of. | Его люди. Хотят «Меркурий». Собирались отдать чьему-то зятю. А я подумал: нет уж. Отдам тому, кого он боится.
      me: He isn’t afraid of me. | Он меня не боится.
      orlov: He keeps you on the same floor as him. What do you think that’s for? | Он держит тебя на своём этаже. Как думаешь, зачем?
      orlov: Get me to Kazansky by one. I’ll sign on the way. | Довези меня до Казанского к часу. По дороге подпишу.`);
    await leg(async (n) => { if (n || O.gone) { back(O, beside(p, 0.6, 0)); } await pickup(O, 'Get Orlov in the car.'); if (!n) void chat(`
      orlov: Four thousand people, two mines, a football team that can’t play. And one thing in the safe that isn’t on the list. | Четыре тысячи человек, два рудника, футбольная команда, которая не умеет играть. И кое-что в сейфе, чего в описи нет.
      me: What? | Что?
      orlov: Letters from his colonel’s time. He’ll want them more than the mines. | Письма, ещё с его полковничьих времён. Они ему нужнее рудников.
      orlov: Mind the potholes, I’m signing! | Осторожно, ямы! Я же подписываю!`); await road.run(G.car, 'Get Orlov to <b>Kazansky station</b>.', spot('kazansky'), { waves: [{ at: 60, n: 1 }, { at: 330, n: 2 }, { at: 700, n: 1 }], kind: ['bumer', 'volga'], hp: 64, v: 19.5, r: 17 }); st.outOf(O); });
    const c = await choose([{ icon: 'cash', title: 'Take it for one dollar', sub: 'That’s what it says in the contract. He’s in no position to argue.' }, { icon: 'hand', title: 'Pay him what it’s worth', sub: 'In parts, to wherever he’s going. It’ll take years.' }]); mark(c ? 'honest' : 'money'); S.flags.orlov = c ? 'fair' : 'dollar'; await talk(O, c ? `
      me: I’ll pay you what it’s worth. In parts. | Заплачу, сколько он стоит. Частями.
      orlov: Are you serious? You’re going to post me money? God, he’s right to be afraid of you. | Ты это серьёзно? Будешь мне деньги слать? Господи, не зря он тебя боится.` : `
      orlov: One dollar. Well, I paid nothing at all, so you’re already a more honest man than me. | Один доллар. Ну, я-то вообще ничего не платил, так что ты уже честнее меня.`);
    await talk(O, `
      orlov: You know I’ve never been past the third carriage? I always had somebody carry the bags. | Знаешь, я дальше третьего вагона никогда не ходил. За мной всегда сумки носили.`); st.walkOff(O, -Math.sin(spot('kazansky').face), -Math.cos(spot('kazansky').face), 1.8); await suit('italian', 'shestisoty'); S.flags.flat = 'kotel'; G.city.lodge(S); G.gain(20000); clue('letters2');
  }, done: () => G.hud.page('Mercury’s yours. So’s Orlov’s flat, in the tower on <b>Kotelnicheskaya</b>. That’s where you sleep now.') },

  { id: 'm-wages', at: 150, where: 'mercury', hint: 'There are people outside <b>Mercury</b>, banging on the pavement with helmets.', title: 'КАСКИ', sub: 'Eight months’ wages', run: async () => {
    await morning(10); const p = spot('mercury'), W = [['worker', -5.4, 0.2], ['worker', -3.6, 0.9], ['klava', 3.2, 0.7], ['worker', 4.9, 0.1], ['worker', 6.4, 0.9]].map(([k, x, z]) => cast(k, beside(p, x, z, x < 0 ? 1.2 : -1.2), { code: null })); W.forEach(idle); const F = cast('foreman', beside(p, 0.6, 0.6, Math.PI)); const off = st.each(() => { if ((G.frameT = (G.frameT || 0) - G.dt) < 0 && !G.cutting) { G.frameT = 0.55; snd.play('thud', 9); } });
    await go('One of them’s got a face you know.', F, 3.2); off(); await talk(F, `
      foreman: Dyomin’s boy. So it’s true. We’ve come two days on a train to shout at you. | Сын Дёмина. Значит, правда. Мы двое суток поездом ехали, чтобы на тебя наорать.
      me: Mercury owns the works? | Завод теперь у «Меркурия»?
      foreman: Since ninety-nine. Eight months we’ve had no wages. In March they paid us in saucepans. | С девяносто девятого. Восемь месяцев без зарплаты. В марте выдали кастрюлями.
      foreman: Your father used to come down to the shop floor on pay day. He’d stand there till the last one had been given theirs. | Отец твой в получку в цех спускался. И стоял, пока последнему не выдадут.`);
    const c = await choose([{ icon: 'hand', title: 'Pay them. Today, in cash', sub: 'Every rouble Mercury’s got in the bank.' }, { icon: 'cash', title: 'Pay half, and sell the works', sub: 'Somebody else can have the saucepans.' }, { icon: 'fist', title: 'Ring Shchit to clear the pavement', sub: 'One call.' }]); mark(['people', 'money', 'iron'][c], c ? 1 : 2); S.flags.wages = c;
    if (c === 2) { await st.say('me: Third floor? It’s Dyomin. Clear the pavement in front of Mercury. | Третий этаж? Дёмин. Уберите людей от входа в «Меркурий».'); await talk(F, 'foreman: So that’s what a minute and a half sounds like. | Вот, значит, как звучат полторы минуты.'); await black(() => { W.forEach((n) => n.remove()); F.remove(); }); await wait(0.5); const L = gang(beside(p, 0, 5), 3, { looks: ['worker'], hp: 50, hit: 8 }); st.know('worker', L[0]); void chat('worker: We’re not going anywhere! | Мы никуда не уйдём!'); await beaten(L, 'Three of them won’t go. Your own men are looking at you.'); await st.say('me: They were paid in saucepans. And I was the one who hit them. | Им платили кастрюлями. А бил их я.'); return; }
    await leg(async () => { mine(); const b = spot('casino'); await wheels('The bank’s emptied the vault for you. It’s next to the <b>Metelitsa</b>.', kerb(b), 14); S.hp = Math.max(S.hp, cap() * 0.8); snd.play('cash'); void chat(c ? 'me: Half. Half’s better than saucepans. | Половина. Половина лучше, чем кастрюли.' : 'me: Eight months, four thousand people. It’s heavier than I thought. | Восемь месяцев, четыре тысячи человек. Тяжелее, чем я думал.'); await road.run(G.car, 'Eleven bags of cash on the back seat. Get it to <b>Mercury</b>.', p, { waves: [{ at: 40, n: 2 }, { at: 260, n: 2 }], kind: ['devyatka', 'bumer'], hp: 62, v: 19.5, r: 15 }); });
    await talk(F, c ? `
      foreman: Half. And we’re sold, like the saucepans. Well, you don’t take after your father. | Половина. И продали нас, как те кастрюли. Что ж, не в отца ты пошёл.` : `
      foreman: Count it? No. We’ll count it at home. | Пересчитать? Нет. Дома пересчитаем.
      foreman: You’ve been standing here for two hours, you know that? Till the last one. | Ты уже два часа тут стоишь, заметил? Пока последнему не выдали.`);
  } },

  { id: 'm-print', at: 151, where: 'paper', hint: 'You won in court, and by the morning there wasn’t a court. There’s still the newspaper. Zhenya’s printing tonight, and she needs a driver. <b>Stolitsa</b>.', title: 'ТИРАЖ', sub: 'The print run', run: async () => {
    await evening(22.5); const p = spot('paper'), Z = cast('zhenya', beside(p, 0.8, 0), { look: 'inga' }); await go('Find Zhenya.', Z, 3.2); await talk(Z, `
      zhenya: Four years, Kostya. Lorries, judges, copper. It’s eight pages, and I’ve left your name out. | Четыре года, Костя. Фуры, судьи, медь. Восемь полос, и твоей фамилии там нет.
      me: Put it in. | Впиши.
      zhenya: Don’t be a hero, I’ve only got the one photograph of you, and you’re eating. | Не геройствуй. У меня твоя фотография всего одна, и на ней ты ешь.
      zhenya: Forty thousand copies. At midnight they’re coming to find a gas leak. It’s got to be on the trains before that. | Сорок тысяч экземпляров. В полночь к нам придут искать утечку газа. До этого тираж должен уйти поездами.`);
    const c = await choose([{ icon: 'paper', title: 'Drive the van', sub: 'Three stations before midnight.' }, { icon: 'no', title: 'Tell her not to print it', sub: 'They’ll close the paper. Or her.' }]); mark(c ? 'iron' : 'people', c ? 1 : 2); S.flags.print = !c; if (c) await talk(Z, `
      me: Don’t print it. They’ll close you down. | Не печатай. Вас закроют.
      zhenya: I know they will. I’ve already packed. Are you driving, or am I? | Знаю, что закроют. Я уже вещи собрала. Кто за рулём, ты или я?
      me: You can’t drive. | Ты не умеешь.
      zhenya: Then it’s you. Come on, before you change your mind! | Значит, ты. Поехали, пока не передумал!`);
    await leg(async (n) => { const q = kerb(p), V = parkAt('van', q, q.face, '#C9C4B4'); if (n || Z.gone) { back(Z, beside(p, 0.8, 0)); } if (G.car) G.leave(true); st.doing('getin', V); todo('Get in the <b>van</b>.', V); await st.aboard(V); await st.inside(Z, V); if (!n) void chat(`
      zhenya: Do you know what the headline is? “Received.” Just the one word. And his signature, across the whole page. | Знаешь, какой заголовок? «Получено». Одно слово. И его подпись, на всю полосу.
      me: Lavrova’ll want it framed. | Лаврова в рамку повесит.
      zhenya: Lavrova found two mistakes in it. | Лаврова нашла там две ошибки.`); await road.run(V, 'Get the papers to the stations.', [spot('belorussky'), spot('leningradsky'), spot('kazansky')], { cargo: { name: 'Papers', n: 40, least: 14, why: 'They’re all over the road. By morning it’ll be wrapping fish.' }, waves: [{ at: 120, n: 1 }, { at: 700, n: 2 }, { at: 1250, n: 1 }], kind: 'volga', hp: 58, v: 17, r: 17, told: { lost: (k) => { if (k < 26 && !G.heavy) { G.heavy = 1; void chat('zhenya: That’s the sports pages! Never mind the sports pages! | Это спорт! Чёрт с ним, со спортом!'); } } } }); st.outOf(Z); G.heavy = 0; });
    await talk(Z, `
      zhenya: Gone. By breakfast it’ll be in eleven time zones. | Всё, уехали. К завтраку газета будет в одиннадцати часовых поясах.
      me: And you? | А ты?
      zhenya: Me? I’ve got a ticket for the same train. They won’t look in the luggage van. | А я? У меня билет на этот же поезд. В багажный вагон никто не заглянет.
      zhenya: Come and find me when you’ve got to the top, and tell me if there’s a view. | Найди меня, когда доберёшься до верха. Расскажешь, какой там вид.`); st.walkOff(Z, -Math.sin(spot('kazansky').face), -Math.cos(spot('kazansky').face), 1.8); clue('received');
  } },

  { id: 'm-comrade', at: 152, where: 'bar', hint: 'Lebedev wants to meet. Not at work. The <b>Ryumochnaya</b>, on Nikitskaya.', title: 'ТОВАРИЩ', sub: 'He used to go home at six', run: async () => {
    await evening(21); const p = spot('bar'), L = cast('lebedev', beside(p, -2.2, 0), { look: 'edik' }); await go('Lebedev’s outside, without a coat.', L, 3.2); await talk(L, `
      lebedev: They gave me a paper to sign. It says you’re a danger to the state. It’s very well written. | Мне дали бумагу на подпись. Там написано, что ты опасен для государства. Очень хорошо написано.
      me: Did you sign it? | Подписал?
      lebedev: I asked for a pencil. | Я попросил карандаш.
      lebedev: There’s a book, Kostya. I’ve seen it. Red cover, nine hundred names, and next to each one what it’d cost. He keeps it on the fourth floor. You’re in it. So am I. | Есть книга, Костя. Я видел. Красная обложка, девятьсот фамилий, и против каждой — цена. Он её на четвёртом держит. Ты там есть. И я.
      me: What do I cost? | И сколько я стою?
      lebedev: It says: “Never ask him about his father.” | Там написано: «Про отца не спрашивать».`);
    scared(L); void chat('guard: Captain Lebedev? You’re wanted at work. | Капитан Лебедев? Вас на работу вызывают.'); await wave(() => { const g = gang(beside(p, 5, 3), 3, { looks: ['guard'], hp: 54, hit: 8, bat: 1 }); st.know('guard', g[0]); return g; }, 'They’ve come for him. <b>1 of 2</b>'); await wait(0.8); await wave(() => gang(beside(p, -6, 3), 4, { looks: ['guard', 'rival'], hp: 54, hit: 9, bat: 1, gun: 1 }), 'And for you. <b>2 of 2</b>');
    calm(L); const car = mine(); await go('Get him to the car.', L, 3); await wait(0.4); snd.play('shot', 4); L.down = true; L.hp = 0; G.slow = 0.35; await wait(0.5); G.slow = 1; await go('No.', L, 2.4, { stop: false }); void car; await st.say(`
      lebedev: From the roof. That’s funny. For you, that’s… | С крыши. Смешно. Это ведь у тебя…
      me: Don’t talk, Seryozha. | Молчи, Серёжа.
      lebedev: What time is it? | Который час?
      me: Six. It’s six o’clock. Go home. | Шесть. Шесть часов. Иди домой.`); await black(async () => { await G.wait(1); L.remove(); S.hour = 8; const h = spot('home'); G.you.x = h.x; G.you.z = h.z; });
    const V = cast('lavrova', beside(spot('home'), 0.8, 1), { look: 'nina' }); await go('Lavrova’s been sitting outside since it got light.', V, 3.2, { stop: false }); await talk(V, `
      lavrova: Thirty-one, and now Lebedev. I’ve ruled a new column. I didn’t know what to call it. | Тридцать один, и теперь Лебедев. Я завела новую графу. Не знала, как назвать.
      me: We’ve got the letters, the log and the lorries. Who do we take it to? | У нас письма, журнал, фуры. Кому нести?
      lavrova: That’s what I’ve been sitting here thinking. There’s nobody on any floor who isn’t in his book. | Вот я сижу и думаю. Ни на одном этаже нет человека, которого нет в его книге.
      me: Then somebody’s got to go right to the top, and put a stop to it. | Значит, кому-то надо подняться на самый верх и всё это прекратить.
      lavrova: Kostya. That’s an election. | Костя. Это же выборы.`); clue('book2'); mark('honest');
  } },
];
void tail; void ram; void trip; void soon; void now;

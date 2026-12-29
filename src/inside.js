// Who's in the bar, the bank, the store, the casino and the radio station, and what they'll do for you.
import { S, can, pay, dollars, rnd, pick, far, save, cap, heal } from './state.js';
import { guest, people } from './halls.js';
import { read } from './who.js';
import { arm, cards, bandit } from './parlour.js';
import { WHEEL, REDS } from './paint.js';
import { up } from './trade.js';
import { rumour } from './tips.js';
import * as shop from './shop.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import * as voice from './voice.js';
let G; const P2 = Math.PI / 2; export const init = (g) => { G = g; G.thank = (code, n) => { const m = n || G.folk.find((q) => q.code === code && !q.gone && q.hall === G.hall), [l] = read(THANKS[code]); if (m) line(m, THANKS[code]); else G.hud.tell(null, l); }; };
const THANKS = { mum: 'mum: Where did you get this? Take it back. No, leave it. Turn round, I’m crying. | Ты где это взял? Верни обратно. Нет, оставь. Отвернись, я плачу.', sveta: 'sveta: He’s called it Kostya. It growls. | Он его Костей назвал. Рычит.' };
// A few words with somebody, when there's no job on
const chin = async (n, s) => { try { await st.talk(n, s); } catch (e) { if (!(e instanceof st.Fail)) throw e; } }, buy = (usd, fn) => { if (!pay(usd)) { snd.play('block'); G.hud.page('You haven’t got the money.'); return false; } snd.play('cash'); fn?.(); save(); return true; }, told = (k, n = 1) => { S.told ||= {}; const v = S.told[k] || 0; S.told[k] = v + n; return v; }, seen = (k) => S.told?.[k] || 0;
const by = (code) => G.hall?.folk.find((n) => n.code === code && !n.gone) || G.folk.find((n) => n.code === code && n.hall === G.hall);
const line = (n, s) => { const [who, rest] = [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 2)]; return n ? G.hud.say(n, rest, 0, who) : 0; };
const sip = (strong = 0.16) => { const y = G.you; y.hold('glass'); y.play('drink', 1.3); G.after(0.4, () => snd.play('gulp')); G.after(1.5, () => G.arm()); S.stats.bottles += 0.2; S.stats.bottles = Math.round(S.stats.bottles * 10) / 10; heal(10); S.drunk += strong; if (S.drunk > 1.02) G.after(1.6, () => G.blackout()); };

// ── The bar ──
// Who Tamara's heard about, and what she's heard
const TALK = {
  vera: 'tamara: Baba Vera’s on her bench by your building, looking at something. When she looks at something, it’s never nothing. | Баба Вера у вашего дома сидит, куда-то смотрит. А она просто так не смотрит.',
  zina: 'tamara: Zina at the kiosk’s been counting out loud since Tuesday. It’s not adding up. Go and see her. | Зина в ларьке со вторника вслух считает. Не сходится у неё. Зайди к ней.',
  slava: 'tamara: Uncle Slava at the garage has got something under a sheet, and he won’t say what. | У дяди Славы в сервисе что-то под брезентом стоит. Молчит, что.',
  teacher: 'tamara: The physics teacher was in. He weighed his glass. Something’s worrying him. | Физик заходил. Рюмку взвесил. Что-то его беспокоит.',
  vovka: 'tamara: There’s a boy outside the gym, thin as a rail. Vovka. He’s waiting for somebody to ask him what’s wrong. | У качалки пацан стоит, худой, как рельс. Вовка. Ждёт, когда спросят, что случилось.',
  pasha: 'tamara: Pasha’s on Lenin Square with his medals on. He only puts them on when he needs a hand. | Паша на площади Ленина, при медалях. Он их надевает, когда помощь нужна.',
  sveta: 'tamara: Sveta’s flowers have been standing since morning, and so has Sveta. Drop by. | У Светы цветы с утра стоят. И Света стоит. Загляни.',
  mason: 'tamara: Savelich the mason hasn’t been in for three days. Either he’s stopped drinking, or something’s up at the cemetery. | Савелич три дня не был. Или пить бросил, или на кладбище что-то не так.',
  captain: 'tamara: Captain Ryabov’s been standing outside the militsiya looking for somebody who isn’t militsiya. | Капитан Рябов у отделения стоит. Ищет кого-нибудь не из милиции.',
  genka: 'tamara: Genka at the video salon’s got a plan. God help us. Go and stop him, or help him. | У Генки в видеосалоне план. Господи, помилуй. Сходи останови. Или помоги.',
  lena: 'tamara: Lena from the paper was asking questions. She pays with a story, but she’s honest. | Лена из газеты всех расспрашивает. Платит заметкой, зато честная.',
  gia: 'tamara: Gia’s burning his meat. He never burns his meat. Go and ask him what’s the matter. | Гия мясо жжёт. Он никогда мясо не жёг. Сходи спроси, что случилось.',
  mum: 'tamara: Your mother was asking if you eat. I said you do. She’d like a hand with something. | Мама твоя спрашивала, ешь ли ты. Я сказала, ешь. Ей помочь надо.',
  misha: 'tamara: Misha’s by the fountain, talking to the water. There isn’t any water. | Миша у фонтана, с водой разговаривает. А воды там нет.',
  tyoma: 'tamara: There’s a lad from the Centre, Tyoma. He looks at people as if he’d like to change sides. | Есть у Центра один паренёк, Тёма. Смотрит так, будто хочет на другую сторону.',
};
const BORIS = [`
      boris: Captain third rank. Northern Fleet. Nineteen years under the water. | Капитан третьего ранга. Северный флот. Девятнадцать лет под водой.
      me: It’s two thousand kilometres to the sea from here. | Отсюда до моря две тысячи километров.
      boris: That’s why I chose it. | Потому и выбрал.`, `
      boris: Do you know what the worst thing on a submarine is? Somebody else singing. | Знаешь, что на лодке хуже всего? Чужое пение.
      boris: The cook knew one song. Ninety days, and one song. When we came up, we put him in for a medal, and for a transfer to Kamchatka. | Кок знал одну песню. Девяносто суток, и одна песня. Когда всплыли, представили его к медали. И к переводу на Камчатку.`, `
      boris: They’ve written to me. They’ve sold the boat. For scrap, to the Norwegians. They’ll make saucepans out of her. | Мне письмо пришло. Лодку продали. На лом, норвежцам. Кастрюль из неё наделают.
      me: They’ll be good saucepans. | Хорошие будут кастрюли.
      boris: They’ll hold pressure. | Давление держать будут.`, `
      boris: My wife said: it’s me or the sea. I was four hundred metres down at the time. The letter took three months. | Жена сказала: или я, или море. А я на глубине четыреста метров. Письмо три месяца шло.
      me: What did you write back? | И что ты ответил?
      boris: That I’d chosen her. That took three months as well. | Что её выбираю. Тоже три месяца шло.`, `
      boris: I’ve worked out why I like it here. Two portholes, one hatch, and everybody knows his place. | Я понял, почему мне здесь нравится. Два иллюминатора, один люк, и каждый знает своё место.
      me: And if it sinks? | А если потонет?
      boris: Then we’ll go down together, quietly, with a cucumber. | Тогда пойдём вместе. Тихо. С огурчиком.`];
const treat = async (n) => {
  const c = await G.hud.ask([{ icon: 'glass', title: 'Buy him a drink', sub: 'He tells better stories with one in his hand.', price: dollars(1), off: !can(1) }, { icon: 'ear', title: 'Ask what he’s heard', sub: seen('boris') ? 'He watches things. It’s a habit.' : 'He doesn’t know you yet. Buy him a drink first.', off: !seen('boris') }]); if (c < 0) return;
  if (c === 0) { if (!pay(1)) return; snd.play('clink'); n.play('drink', 1.3); sip(0.1); await G.wait(1.5); const i = told('boris'); if (i < BORIS.length) { await chin(n, BORIS[i]); if (i) return; } } const t = rumour(); if (!t) { line(n, 'boris: All quiet on the surface. Ask me tomorrow. | На поверхности тихо. Завтра спроси.'); return; } await chin(n, t.line); t.go();
};
const wrestle = async (n) => {
  if (!told('zhora')) await chin(n, `
      zhora: Zhora. Regional champion, nineteen eighty-four. Left arm. The right one was for the judges. | Жора. Чемпион области, восемьдесят четвёртый год. Левая рука. Правая была для судей.
      zhora: Put your elbow there. No. The other thing’s your elbow. | Локоть сюда ставь. Нет. Локоть — это другое.`);
  const wins = seen('wrestled'), L = [10, 40, 150]; const c = await G.hud.ask(L.map((v, i) => ({ icon: 'fist', title: ['For the practice', 'For the money', 'For the honour'][i], sub: ['He’ll use half his arm.', 'He’ll use most of it.', 'He’ll take his watch off.'][i], price: dollars(v), off: !can(v) }))); if (c < 0) return; pay(L[c]); st.faceOff(n); let r; try { r = await arm({ strong: [0.52, 0.66, 0.82][c] + Math.min(0.12, wins * 0.012), name: 'Zhora' }); } finally { st.faceOff(n, false); G.arm(); }
  if (r === 'won') { told('wrestled'); G.gain(L[c] * 2); S.muscle = Math.min(10, S.muscle + 0.04 * (c + 1)); up(c); n.play('shout', 1); line(n, wins === 4 ? 'zhora: That’s it. From now on I’m telling people I taught you. | Всё. Буду всем говорить, что это я тебя учил.' : wins % 2 ? 'zhora: My mother would be ashamed of one of us. | Маме было бы стыдно за одного из нас.' : 'zhora: Again. That was the draught. | Ещё раз. Это сквозняк был.'); } else { snd.play('bad'); line(n, 'zhora: Don’t cry. Everybody loses to Zhora. The deputy mayor lost to Zhora. | Не плачь. Жоре все проигрывают. Заместитель мэра проиграл.'); }
};
const pour = async (n) => {
  if (!told('tamara')) await chin(n, `
      tamara: Down the steps, and mind your head. Everybody minds it on the way out. | Вниз по ступенькам, и голову береги. На выходе её все берегут.
      tamara: I knew your father. On pay day he’d come in, have one glass, and put the rest in an envelope for your mother. | Я отца твоего знала. В получку зайдёт, одну рюмку выпьет, а остальное в конверт, для мамы.
      me: He told her he’d had two. | Ей он говорил, что две.
      tamara: Men. Even when they lie, it’s in the wrong direction. | Мужики. Даже врут, и то не в ту сторону.`);
  const people1 = G.sides.waitingNow().map(([h]) => h).filter((h) => TALK[h.code]), did = S.flags.round === S.day, c = await G.hud.ask([{ icon: 'glass', title: 'A hundred grams', sub: S.drunk > 0.7 ? 'You’ll wake up somewhere else.' : 'Takes the edge off. Takes most things off.', price: dollars(1), off: !can(1) }, { icon: 'food', title: 'Pelmeni, and yesterday’s borscht', sub: S.hp >= cap() ? 'You’re not hurt, but nobody’s ever said no to the pelmeni.' : 'It’ll mend you.', price: dollars(2), off: !can(2) }, { icon: 'hand', title: 'A round for everybody', sub: did ? 'They’re still drinking the last one.' : 'They’ll remember it. Some of them.', price: dollars(15), off: did || !can(15) }, { icon: 'ear', title: 'What’s new in town?', sub: people1.length ? 'She hears everything. It’s the acoustics.' : 'Nothing, she says, and wipes the same glass.', off: !people1.length }]);
  if (c === 0) buy(1, () => { line(n, S.drunk > 0.6 ? 'tamara: You’ve had enough. I’m pouring it, but you’ve had enough. | Тебе хватит. Наливаю, но хватит.' : 'tamara: Your health, love. | Ну, будь здоров, милый.'); G.after(0.5, () => sip()); }); if (c === 1) buy(2, () => { heal(90); S.sore = 0; snd.play('gulp'); line(n, 'tamara: Eat, eat. You’re transparent. | Ешь, ешь. Прозрачный весь.'); });
  if (c === 2) buy(15, () => { S.flags.round = S.day; S.soul += 0.3; up(1); line(n, 'tamara: One each! The young man’s paying! | Всем по рюмке! Молодой человек угощает!'); snd.play('clink'); sip(0.1); G.hall.folk.forEach((q, i) => { if (q === n || q.fixed === 2) return; G.after(0.9 + i * 0.25, () => { if (q.gone) return; q.play('drink', 1.3); if (i % 2) line(q, q.o?.female ? 'woman: May your roof never leak! | Чтоб крыша не текла!' : pick(['man: Your health! | Твоё здоровье!', 'worker: May your roof never leak! | Чтоб крыша не текла!'])); }); }); G.after(3, () => snd.play('clink')); });
  if (c === 3) { const h = pick(people1); line(n, TALK[h.code]); const p = h.owner ? G.city.spots[h.owner] : G.city.spots[h.spot[0]]; G.dest = { x: p.x, z: p.z, name: h.name }; G.after(2, () => G.hud.page(`${h.name}’s on your map, in blue.`)); }
};
// One pull after another, until you walk away
export const fruit = async (bets) => { const c = await G.hud.ask(bets.map((v) => ({ icon: 'dice', title: `${dollars(v)} a go`, sub: v === bets[0] ? 'It’s only small change.' : v === bets.at(-1) ? 'It’s somebody’s rent. It might be yours.' : 'You’ve earned it. Somebody has.', price: dollars(v), off: !can(v) }))); if (c < 0) return; const b = bets[c]; G.fiddling = true; try { const won = await bandit({ bet: b, take: () => pay(b), give: (v) => { G.gain(v); cap21(v); } }); if (won) save(); } finally { G.fiddling = false; } };
people('bar', (h) => {
  const eve = S.hour > 17 || S.hour < 5, T = guest(h, 'tamara', -0.6, -2.95, { code: 'tamara', face: 0, useLabel: 'Talk to Tamara', near: 2.7, fixed: true }); T.use = pour; voice.ready('inside');
  const B = guest(h, 'boris', -2.95, 0.35, { code: 'boris', face: P2, idle: 'idle', useLabel: 'Talk to the captain', watch: false }); B.use = treat; B.hold('glass'); B.sips = 1; const Z = guest(h, 'zhora', 4.2, 1.95, { code: 'zhora', face: Math.PI, idle: 'arms', useLabel: 'Arm wrestle Zhora' }); Z.use = wrestle;
  for (const [look, x, z, f] of [['worker', 0.95, 0.9, -P2], ['man', -0.2, 0.55, 1.2], ...(eve ? [['drunk', 2.55, 0.35, Math.PI], ['clerk', 3.1, -0.6, -1.3], ['woman', 2.1, -0.85, 0.6]] : [])]) { const n = guest(h, look, x, z, { face: f, watch: false, idle: rnd() < 0.5 ? 'talk' : 'idle', chats: 1 }); n.hold('glass'); n.sips = 1; n.useLabel = 'Clink glasses'; n.use = () => { if (!S.vodka && !can(1)) return void line(n, 'man: Your health! | Твоё здоровье!'); if (S.vodka) S.vodka--; else pay(1); snd.play('clink'); n.play('drink', 1.3); sip(0.13); G.after(1.4, () => G.bark(n, 'mutter')); }; }
  h.uses.push({ at: 'slot', label: 'One-armed bandit', r: 1.3, act: () => fruit([1, 5, 20]) }); h.noise = eve ? 0.75 : 0.4;
});

// ── The bank ──
export const bank = async (n) => {
  const had = S.bank || 0, small = Math.max(10, Math.round((S.usd * 0.5) / 10) * 10); if (n.code === 'inga' && !told('inga')) await chin(n, `
      inga: Passport, application, and a stamp from room four. Room four’s shut. | Паспорт, заявление и печать из четвёртого кабинета. Четвёртый закрыт.
      me: Inga? Tenth B, third desk by the window? | Инга? Десятый «Б», третья парта у окна?
      inga: Dyomin. You still owe me a rubber. | Дёмин. Ты мне до сих пор ластик должен.`);
  const c = await G.hud.ask([{ icon: 'cash', title: 'Put half your money in', sub: 'What’s in here can’t be taken out of your pocket. It grows a little every night.', price: dollars(small), off: S.usd < 20 }, { icon: 'cash', title: 'Put all of it in', sub: 'She’ll count it twice. So should you.', price: dollars(Math.floor(S.usd)), off: S.usd < 20 }, { icon: 'hand', title: 'Take it all out', sub: had ? 'You’ve got this much in here.' : 'You haven’t got anything in.', price: had ? dollars(had) : '', off: !had }]);
  if (c === 0 || c === 1) { const v = c ? Math.floor(S.usd) : small; if (buy(v, () => (S.bank = had + v))) line(n, n.code === 'inga' ? 'inga: Sign here. And here. And here, that one’s for me, I collect them. | Здесь подпись. И здесь. И здесь, это мне, я коллекционирую.' : 'woman: Next! Not you. | Следующий! Не вы.'); } if (c === 2) { S.bank = 0; G.gain(had); save(); line(n, 'woman: Count it now. Afterwards doesn’t count. | Пересчитайте сразу. Потом не считается.'); }
};
people('bank', (h) => {
  voice.ready('inside'); const inga = !G.sagas?.away('inga'), a = guest(h, inga ? 'inga' : 'woman', -6.6, -2.75, { code: inga ? 'inga' : null, face: 0, useLabel: 'Savings', near: 2.75, fixed: true }), b = guest(h, 'woman', -3.2, -2.75, { face: 0, useLabel: 'Savings', near: 2.75, fixed: true }); a.use = b.use = bank;
  const g = guest(h, 'guard', 6.1, 3.6, { face: -P2, idle: 'arms', useLabel: 'Talk to the guard' }); g.use = () => line(g, 'guard: Don’t lean on the marble. It’s older than you are. | На мрамор не опирайтесь. Он старше вас.');
  if (!S.flags.bank) { const v = guest(h, 'valentin', -7.0, 4.3, { code: 'valentin', face: P2, idle: 'idle', useLabel: 'Talk to the manager' }); v.use = () => line(v, 'valentin: With us, your money’s as good as ours. | У нас ваши деньги всё равно что наши.'); }
  [['babushka', -3.2, 0.1], ['man', -3.1, 1.0], ['babushka', -3.35, 1.9], ['woman', -3.15, 2.8], ['babushka', 0.2, 0.1]].forEach(([l, x, z], i) => { const n = guest(h, l, x, z, { face: Math.PI, watch: false, chats: 1 }); if (l === 'babushka') n.hold('bag'); n.useLabel = 'Ask'; n.use = () => line(n, i % 2 ? 'man: What are they giving out? | Что дают?' : 'babushka: I’ve been here since eight. I don’t want anything, dear. It’s warm. | Я тут с восьми. Мне ничего не надо, милок. Тут тепло.'); }); h.noise = 0.25;
});

// ── The department store ──
export const GIFTS = { scent: ['A bottle of scent', 25, 'flower'], player: ['A cassette player', 70, 'tape'], bear: ['A bear that growls', 9, 'hand'], sweets: ['A box of chocolates', 6, 'bag'], ring: ['A gold ring', 320, 'chain'] };
export const has = (k) => (S.gifts ||= {})[k] || 0, give = (k) => { S.gifts[k]--; };
const sell = (keys, says) => async (n) => { const c = await G.hud.ask(keys.map((k) => { const [t, v, i] = GIFTS[k]; return { icon: i, title: t, sub: has(k) ? `You’ve got ${has(k)} already.` : { scent: 'For Mum. Or for somebody who isn’t Mum.', player: 'It’s Japanese. It says so in Polish.', bear: 'For somebody small.', sweets: 'With a picture of a squirrel on it.', ring: 'She doesn’t ask who it’s for. She raises an eyebrow.' }[k], price: dollars(v), off: !can(v) }; })); if (c < 0) return; buy(GIFTS[keys[c]][1], () => { (S.gifts ||= {})[keys[c]] = has(keys[c]) + 1; line(n, says[c] || says[0]); }); };
people('store', (h) => {
  voice.ready('inside'); const A = guest(h, 'woman', 9.6, 2.5, { face: 0, idle: 'arms', useLabel: 'Clothes', near: 2.4, fixed: true }); A.use = async () => { line(A, 'woman: There’s only the one size. You’ll grow into it, or you’ll stop eating. | Размер один. Дорастёте. Или похудеете.'); await shop.clothes('fitting', true); };
  const B = guest(h, 'clerk', -11.6, -1.6, { face: P2, useLabel: 'Electrical goods', near: 2.6, fixed: true }); B.use = sell(['player'], ['clerk: It’s Japanese. It says so here in Polish. | Японский. Вот тут по-польски написано.']); const C = guest(h, 'girl', 0, 1.05, { face: 0, useLabel: 'Scent, chocolates and gold', near: 2.4, fixed: true }); C.use = sell(['scent', 'sweets', 'ring'], ['girl: They’re French. Don’t smell them, just give them to her. | Французские. Не нюхайте. Сразу дарите.', 'girl: They’re fresh. They were fresh. | Свежие. Были свежие.', 'girl: Size? You don’t know the size? Oh, you poor boy. | Размер? Не знаете размер? Ой, бедный.']);
  const D = guest(h, 'babushka', -9.4, 7.5, { face: Math.PI, useLabel: 'Toys', near: 2.5, fixed: true }); D.use = sell(['bear'], ['babushka: The bear growls. We don’t know why. | Мишка рычит. Почему, не знаем.']);
  [['woman', 1.4, 2.5, Math.PI], ['girl', -1.9, 2.6, Math.PI], ['man', -9.8, -2.6, -P2], ['lad', -9.7, -0.4, -P2], ['babushka', 3.6, 8.2, Math.PI], ['woman', 7.6, 0.4, 0.3], ['babushka', 0.6, -2.9, Math.PI], ['clerk', 5.2, 5.4, 2.2]].forEach(([l, x, z, f], i) => { const n = guest(h, l, x, z, { face: f, watch: false, chats: 1 }); if (i % 3 === 0) n.hold('bag'); n.useLabel = 'Ask'; n.use = () => line(n, i % 2 ? 'man: What are they giving out? | Что дают?' : 'woman: I don’t know. I’m eleventh. | Не знаю. Я одиннадцатая.'); });
  h.uses.push({ at: 'stock', label: 'The stockroom', act: () => G.hud.page('It’s locked. Somebody’s written “galoshes” on it, in a hurry.', true) }, { at: 'lift', label: 'The escalator', act: () => G.hud.page('It hasn’t moved since the grand opening. Nobody’ll say when that was.', true) }); h.noise = 0.55;
});

// ── The casino ──
// They don't mind you winning. They mind you winning and still being here.
const LIMIT = 4000, cap21 = (v) => { const W = (S.flags.won ||= { day: S.day, n: 0 }); if (W.day !== S.day) { W.day = S.day; W.n = 0; } W.n += v; }, barred = () => S.flags.won?.day === S.day && S.flags.won.n > LIMIT, shown = () => { const g = G.hall?.folk.find((n) => n.bouncer); if (g) line(g, 'guard: You’ve won enough for one evening. The door’s behind you. | На сегодня вы выиграли достаточно. Дверь за вами.'); return true; };
const stake = async (L) => { const c = await G.hud.ask(L.map((v, i) => ({ icon: 'cash', title: dollars(v), sub: ['Just looking.', 'You’ve got a feeling about it.', 'You’ve got a very strong feeling about it.', 'Everybody at the table’s stopped talking.'][i], off: !can(v) }))); return c < 0 ? 0 : L[c]; };
const spin = async (n) => {
  if (barred()) return shown(); const b = await stake([10, 50, 200, 500]); if (!b) return; const c = await G.hud.ask([{ icon: 'dice', title: 'Red', sub: 'Pays the same again.' }, { icon: 'dice', title: 'Black', sub: 'Pays the same again.' }, { icon: 'dice', title: 'The first twelve', sub: 'Pays twice.' }, { icon: 'dice', title: 'Number 17', sub: 'Pays thirty-five times. Nobody’s ever seen it do it.' }]); if (c < 0 || !pay(b)) return;
  const h = G.hall, W = h.parts.wheel.g, B = h.parts.ball.g, i = Math.floor(rnd(37)), v = WHEEL[i], a = (i / 37) * Math.PI * 2, rx = h.x + h.parts.wheel.x, rz = h.parts.wheel.z; G.cutting = true; G.hud.hide(true); line(n, 'girl: No more bets. | Ставок больше нет.'); G.shot = { x: rx + 0.75, y: h.y + 1.95, z: rz + 1.05, lx: rx + 0.05, ly: h.y + 0.9, lz: rz, cut: true, fov: 44 }; const T = G.bot ? 0.2 : 5.6; let t = 0, w = W.rotation.y, tick = 0; snd.play('tick');
  await new Promise((done) => { const off = G.each((dt) => { t += dt; const u = Math.min(1, t / T), e = 1 - (1 - u) ** 2.2; W.rotation.y = w + 5 * e; const to = w + 5 - a, f = to - 26 * (1 - e) * -1; B.rotation.y = f; const k = u < 0.72 ? 1.12 : 1.12 - 0.285 * Math.min(1, (u - 0.72) / 0.16); B.scale.set(k, 1, k); B.position.y = u > 0.72 && u < 0.95 ? Math.abs(Math.sin((u - 0.72) * 60)) * 0.035 * (0.95 - u) * 4 : u < 0.72 ? 0.03 : 0; if ((tick -= dt) < 0 && u < 0.98) { tick = 0.05 + e * 0.32; snd.play('tick'); } if (t > T + 1.1) { off(); done(); } }); });
  const red = REDS.includes(v), won = c === 0 ? v && red : c === 1 ? v && !red : c === 2 ? v > 0 && v < 13 : v === 17, k = [2, 2, 3, 36][c]; line(n, !v ? 'girl: Zero. The house thanks you. | Зеро. Заведение благодарит.' : red ? 'girl: Red. | Красное.' : 'girl: Black. | Чёрное.'); G.hud.card(String(v), won ? `${red ? 'Red' : 'Black'}. You’ve won ${dollars(b * (k - 1))}.` : !v ? 'Zero. The house says thank you.' : `${red ? 'Red' : 'Black'}. It’s gone.`, 2.4, !won); if (won) { G.gain(b * k); cap21(b * (k - 1)); } else snd.play('bad'); await G.wait(1.6); G.shot = null; G.cutting = false; G.hud.hide(false); save();
};
const deal = async (n) => { if (barred()) return shown(); const b = await stake([10, 50, 200, 500]); if (!b || !pay(b)) return; line(n, 'clerk: Card? | Карточку?'); st.faceOff(n); let r; try { r = await cards({ bet: `${dollars(b)} on the table` }); } finally { st.faceOff(n, false); G.arm(); } if (r === 'won') { G.gain(b * 2); cap21(b); } save(); };
people('casino', (h) => {
  voice.ready('inside'); const late = S.hour > 18 || S.hour < 6, C = guest(h, 'girl', -2.2, -0.85, { face: 0, useLabel: 'Roulette', near: 2.6, fixed: true }), D = guest(h, 'clerk', 3.4, -0.35, { face: 0, useLabel: 'Twenty-one', near: 2.9, fixed: true }); C.use = spin; D.use = deal; guest(h, 'clerk', 3.6, 2.95, { face: 0, fixed: true, watch: false });
  const Bm = guest(h, 'girl', -6.6, -5.95, { face: 0, useLabel: 'The bar', near: 2.6, fixed: true }); Bm.use = async () => { const c = await G.hud.ask([{ icon: 'glass', title: 'Whisky, with an umbrella in it', sub: 'It’s four times the price, but there’s an umbrella.', price: dollars(4), off: !can(4) }, { icon: 'food', title: 'A sandwich with caviar', sub: 'You can count the eggs. It’ll put you right, all the same.', price: dollars(6), off: !can(6) }]); if (c === 0) buy(4, () => sip(0.2)); if (c === 1) buy(6, () => { heal(60); snd.play('gulp'); }); };
  const g1 = guest(h, 'rival', -1.4, 5.9, { face: 0.6, idle: 'arms', bouncer: true, useLabel: 'Talk to the doorman' }); g1.use = () => line(g1, 'rival: Coats on the left. Guns on the right. | Пальто налево. Стволы направо.'); guest(h, 'rival', 5.0, -3.2, { face: 0, idle: 'arms', watch: false });
  const L = [['clerk', -1.6, 1.25, Math.PI], ['man', -3.0, 1.3, 2.9], ['girl', -0.6, 1.25, -2.8]]; if (late) L.push(['woman', -5.4, -4.2, 2.6], ['clerk', -7.3, -4.15, Math.PI], ['lad', 4.6, 4.6, -2.6], ['man', 2.7, 4.8, 2.7], ['girl', 0.2, -3.2, 0.5], ['lad', 1.3, -3.3, -0.8]); L.forEach(([l, x, z, f], i) => { const n = guest(h, l, x, z, { face: f, watch: false, chats: i < 5 ? 1 : 0 }); if (i > 6) { n.idle = n.pose = 'dance'; n.fixed = true; } else if (i % 2) { n.hold('glass'); n.sips = 1; } n.useLabel = 'Ask how it’s going'; n.use = () => line(n, i % 2 ? 'man: I’ve got a system. I’ve had it since my second flat. | У меня система. Ещё со второй квартиры.' : 'clerk: One more, and I’m going home. I haven’t got a home. One more. | Ещё одну, и домой. Дома нет. Ещё одну.'); });
  h.uses.push({ at: 'slots', label: 'One-armed bandit', r: 2.6, act: () => (barred() ? shown() : fruit([5, 25, 100])) }, { at: 'count', label: 'Staff only', act: () => G.hud.page('It’s locked. You can hear somebody counting on the other side, and losing his place.', true) }); h.noise = late ? 0.95 : 0.45;
});
people('studio', (h) => { voice.ready('inside'); h.noise = 0; if (!G.sagas?.away('katya') && (S.hour > 20 || S.hour < 6)) { const k = guest(h, 'katya', -0.7, -0.35, { code: 'katya', face: Math.PI, sit: 0.03 }); k.useLabel = 'Talk to Katya'; k.near = 2; k.use = () => G.sagas.chatKatya(k); } });

// People sip, people mutter
export const update = (dt) => { const h = G.hall; if (!h || h.night) return; for (const n of h.folk) { if (n.gone || n.down || n.act) continue; if (n.sips && rnd() < dt * 0.05) n.play('drink', 1.3); if (n.chats && !G.cutting && rnd() < dt * 0.012 && far(n.x, n.z, G.you.x, G.you.z) < 7) G.bark(n, 'mutter'); } };

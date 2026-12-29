// The voice on the radio at two in the morning, and whose it was.
import { S, can, pay, dollars, save } from './state.js';
import { Mesher, hex } from './mesher.js';
import { leave } from './player.js';
import { beats, pressure, inside as showRoom, outside as hideRoom, actor } from './games.js';
import { GIFTS, has, give } from './inside.js';
import { dressed } from './goods.js';
import * as halls from './halls.js';
import * as radio from './radio.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import { now, at, wait, go, cast, gang, loose, beaten, say, chat, meet as talk, choose, black, evening } from './stage.js';
let G; export const init = (g) => (G = g); const out = () => { if (G.car) leave(true); }, ours = () => now.giver, late = () => S.hour >= 21 || S.hour < 5;
// A telephone box, with a telephone in it
const phonebox = (p) => { const m = new Mesher(), b = hex('#3E5A78'), d = [0.05, 0.05, 0.055]; for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) m.box('paint', x, 0, z, 0.07, 2.2, 0.07, { col: b }); for (const y of [0.02, 0.75, 1.5, 2.12]) { m.box('paint', 0, y, -0.45, 0.9, 0.06, 0.05, { col: b, under: true }); for (const s of [-0.45, 0.45]) m.box('paint', s, y, 0, 0.05, 0.06, 0.9, { col: b, under: true }); } m.box('paint', 0, 2.2, 0, 1.04, 0.12, 1.04, { col: b, under: true }); m.box('steel', 0, 1.1, -0.38, 0.3, 0.46, 0.14, { col: hex('#5A6064') }); m.tube('steel', 0, 1.36, -0.31, 0.08, 0.08, 0.02, { axis: 'z', n: 18, col: d }); m.rod('dry', [[-0.2, 1.2, -0.28], [-0.2, 1.45, -0.28]], 0.026, { col: d }); m.rod('dry', [[-0.2, 1.2, -0.28], [-0.22, 0.95, -0.25], [-0.1, 0.9, -0.28], [0, 1.1, -0.32]], 0.008, { col: d }); m.box('lamp', 0, 2.1, 0, 0.3, 0.05, 0.3, { under: true }); const q = m.build(G.look.mats); q.position.set(p.x, G.city.height(p.x, p.z), p.z); q.rotation.y = p.face || 0; G.look.scene.add(q); now.bin.push({ remove: () => { q.removeFromParent(); q.traverse((o) => o.isMesh && o.geometry.dispose()); } }); };
// Up on the roof of the radio station, at night, with the whole town underneath
const ROOF = { x: -30, z: 146.6, y: 15.93 }; const upstairs = async (fn) => { const y = G.you, was = { ...at('studio', 0, 0.6) }; await st.move(async () => { out(); G.cutting = true; G.hud.hide(true); y.hold(null); y.x = ROOF.x; y.z = ROOF.z; y.y = ROOF.y; y.speed = 0; y.face = 0.6; }); const deck = { x0: ROOF.x - 9, x1: ROOF.x + 9, z0: ROOF.z - 6, z1: ROOF.z + 3, h: ROOF.y }; G.city.decks.unshift(deck); const col = G.look.boom.color.getHex(); G.look.boom.color.set('#FFD0A0'); const lit = st.each(() => { G.look.boom.position.set(ROOF.x + 0.6, ROOF.y + 2.9, ROOF.z + 1.3); G.look.boom.intensity = 34; }), undo = () => { G.city.decks = G.city.decks.filter((q) => q !== deck); lit(); G.look.boom.color.set(col); G.look.boom.intensity = 0; G.shot = null; G.cutting = false; G.hud.hide(false); }; now.bin.push({ remove: () => { if (G.city.decks.includes(deck)) { undo(); y.x = was.x; y.z = was.z; y.y = 0; } } }); try { await fn(ROOF, deck); } finally { if (!now.stop) await st.move(() => { undo(); y.x = was.x; y.z = was.z; y.y = G.city.height(was.x, was.z); G.arm(); }); } };
// Two people, a floor, and a tape
const dance = async (K) => { st.release(); const y = G.you, f = at('bar.floor', 0, 0.4); G.cutting = true; G.hud.hide(true); y.hold(null); K.hold(null); y.x = f.x - 0.42; y.z = f.z; K.x = f.x + 0.42; K.z = f.z; y.face = Math.PI / 2; K.face = -Math.PI / 2; y.speed = 0; K.watch = false; K.idle = K.pose = 'dance'; y.pose = 'dance'; let a = 0.5; const off = G.each((dt) => { a += dt * 0.12; y.pose = 'dance'; const h = halls.all.bar; G.shot = { x: f.x + Math.sin(a) * 2.5, y: h.y + 1.62, z: Math.min(4, f.z + Math.cos(a) * 1.75), lx: f.x, ly: h.y + 1.12, lz: f.z, cut: false, k: 4, fov: 46 }; }); radio.radio(3, 0.8); try { return await beats({ n: 10, gap: 1.25, label: 'Step', quicken: 0.985 }); } finally { off(); radio.radio(1, 0.32); y.pose = 'idle'; K.idle = K.pose = 'idle'; G.shot = null; G.cutting = false; G.hud.hide(false); } };
const CHAT = ['katya: You’re early. Or I’m still on. | Ты рано. Или я ещё в эфире.', 'katya: There’s tea in the flask. It’s mostly lemon. | В термосе чай. В основном лимон.', 'katya: Baba Vera’s rung. She’d like something with an accordion, and she’d like it louder. | Баба Вера звонила. Хочет что-нибудь с баяном. И погромче.', 'katya: Sit down. Don’t touch anything that’s going round. | Садись. Не трогай ничего, что крутится.'];

export const KATYA = { name: 'Katya', ru: 'КАТЯ', from: 'copper', who: { katya: 'Katya', tamara: 'Tamara', mum: 'Mum', woman: 'the woman on the radio', girl: 'the girl with the headphones' }, home: { katya: 'studio.chair', tamara: 'bar.barmaid' },
  gone: (c) => c === 'katya' && (['moscow', 'gone'].includes(S.flags.katya) || !S.saga?.voice || (!!S.saga?.onair && !S.saga?.caller) || (!!S.saga?.caller && !S.saga?.moscow)), chat: (n) => { const [, s] = CHAT[(S.told ||= {}).kat = ((S.told.kat || 0) + 1) % CHAT.length].split('katya: '); G.hud.say(n, s, 0, 'katya'); }, jobs: [
  { id: 'voice', title: 'ГОЛОС', sub: 'The voice', who: 'katya', at: ['bar.counter', -1.6, 0.05], face: Math.PI, hour: () => S.hour >= 20 || S.hour < 5, wait: [20.2, 'Wait till eight', 'She only comes in when it’s dark.'], hint: 'There’s somebody in the <b>Ryumochnaya</b>, the bar down the steps, with a voice you know from somewhere. She only comes in after eight in the evening.', run: async () => {
    const K = ours(); await talk(K, `
      katya: Tea, please. With lemon, if there is one. And without conversation, if there isn’t. | Чаю, пожалуйста. С лимоном, если есть. И без разговоров, если нет.
      me: Say that again. | Скажите ещё раз.
      katya: I beg your pardon? | Простите?
      me: “It’s two in the morning. You’re not asleep, and neither am I.” That’s you. That voice lives in my car. | «Два часа ночи. Вы не спите, и я не сплю». Это же вы. Этот голос у меня в машине живёт.
      katya: So you’re the one who listens. I’d always wondered who it was. | Так это вы слушаете. А я всё думала, кто.`);
    const L = [cast('lad', { x: K.x + 2.6, z: K.z + 1.5 }, { code: 'lad', hp: 40 }), cast('rival', { x: K.x + 3.3, z: K.z + 0.9 }, { code: null, look: 'lad', hp: 40 })]; await say('lad: Hey! Radio! Sing us something! | Эй! Радио! Спой нам!'); const c = await choose([{ icon: 'fist', title: 'Show them the stairs', sub: 'All eleven of them.' }, { icon: 'glass', title: 'Buy them a drink', sub: 'At the other end of the room.', price: dollars(5), off: !can(5) }, { icon: 'ear', title: 'Leave it to her', sub: 'She doesn’t look worried.' }]);
    if (c === 0) { L.forEach((n) => (n.safe = false)); loose(L); await beaten(L, 'Show them out.'); await wait(0.6); } else if (c === 1) { pay(5); snd.play('clink'); await say('me: Sit down, lads. It’s on me. | Садитесь, ребята. Я угощаю.\nlad: Well, if it’s a request, it’s a request. | Ну, раз по заявкам, то по заявкам.'); L.forEach((n) => st.walkOff(n, 0.4, -0.9, 1.4)); } else { await say(`
      katya: It’s Seryozha, isn’t it? Your mother writes to me. She thinks you’re at evening classes. | Серёжа, да? Мне ваша мама пишет. Она думает, вы в вечерней школе.
      lad: Don’t tell her. | Не говорите ей.
      katya: She’d like you to wear a hat. | Она просит шапку носить.`); S.soul += 0.3; L.forEach((n) => st.walkOff(n, 0.4, -0.9, 1.4)); }
    await black(() => { S.hour = 1.2; const p = at('bar', -0.8, 2.6); G.you.x = p.x; G.you.z = p.z; if (!K.gone) K.remove(); L.forEach((n) => n.remove()); }); const N = cast('katya', at('bar', 0.9, 1.4)); await talk(N, `
      katya: The last bus went at one. It always goes when I’m reading the weather. | Последний автобус в час ушёл. Он всегда уходит, пока я погоду читаю.
      me: I’ve got a car. | У меня машина.
      katya: And what do you do, when you’re not listening? | А чем вы занимаетесь, когда не слушаете?`); const w = await choose([{ icon: 'roof', title: '“Roofs.”', sub: 'It’s not a lie. It’s only short.' }, { icon: 'eye', title: '“People pay me, so that nobody touches them.”', sub: 'It’s two in the morning. You might as well.' }]); if (w === 0) await say(`
      me: Roofs. | Крышами.
      katya: Really? I’ve got one that leaks. | Правда? А у меня протекает.`); else { S.flags.katHonest = true; await say(`
      me: People pay me, so that nobody touches them. | Мне люди платят, чтобы их никто не трогал.
      katya: And who’d touch them? | А кто бы их тронул?
      me: Mostly me. | В основном я.
      katya: Well. Nobody’s ever told me that in the first ten minutes. | Да. Такого мне в первые десять минут ещё не говорили.
      katya: So you’re a roof. And I’ve got one that leaks. | Значит, вы крыша. А у меня как раз протекает.`); }
    await st.ride([N], 'Take her home. It’s in the Old Town, over by the baths.', at('flat', 0, 4), { r: 10, pickup: 'She’s waiting. Bring a car round.', chat: `
      katya: You’ve got us on. | У вас мы включены.
      me: It’s always on. | Всегда включены.
      katya: That’s the tape. I’m here, and I’m there as well. It’s the only trick I know. | Это запись. Я и здесь, и там. Единственный фокус, который умею.` }); out(); await talk(N, `
      katya: Midnight till five, under the mast. Don’t write, everybody writes. Come up. | С полуночи до пяти, под мачтой. Не пишите, все пишут. Поднимайтесь.`); st.walkOff(N, 0.1, -1, 1.5); } },

  { id: 'roofer', title: 'ПРОТЕКАЕТ', sub: 'It leaks', who: 'katya', at: ['studio.chair', 0, 0], sit: 0.03, face: Math.PI, near: 2.2, hour: late, wait: [21.2, 'Wait till she’s on the air', 'She starts at nine.'], soul: 1, hint: 'Katya’s on the air at <b>Radio Volna</b>, under the tall mast in the Old Town, from nine in the evening. Something’s dripping on the records.', run: async () => {
    const K = ours(); await say('katya: …and now, the longest song I’ve got. | …а теперь самая длинная песня, какая у меня есть.'); await talk(K, `
      katya: That gives us nine minutes. You did say roofs? | У нас девять минут. Вы же говорили, крыши?
      me: In a manner of speaking. | В каком-то смысле.
      katya: Then look up. | Тогда посмотрите наверх.
      me: It’s dripping. | Капает.
      katya: It’s been dripping on side two for half a year. Nobody’s heard side two for half a year. | Полгода капает на вторую сторону. Вторую сторону полгода никто не слышал.
      me: Nine minutes? | Девять минут?
      katya: Nine and a half, if I talk slowly. | Девять с половиной, если медленно говорить.`); const Sl = cast('slava', at('tyres', 1.6, 1.2)); st.limit(300, 'The song’s finished, and so is side two.'); await go('You need a bucket of bitumen. Uncle Slava’s got one, at the garage.', Sl, 3.4); out(); await talk(Sl, `
      me: I need a bucket of bitumen. | Мне ведро битума надо.
      slava: What for? | Зачем?
      me: I’m mending a roof. | Крышу чиню.
      slava: You? A real one? | Ты? Настоящую?
      slava: Take it. I don’t want any money. I want to tell people about this. | Бери. Денег не надо. Я про это людям рассказывать буду.`); await st.carry('bucket', 'Get it back before the song ends. Mind the potholes.', at('studio', 0, 0.6), { r: 3, gently: 6, spilt: 'It’s all over the car. You’ll never get it out.' }); st.noLimit();
    await upstairs(async (r, deck) => { S.hour = S.hour < 5 ? S.hour : 0.4; G.shot = { x: r.x + 3.6, y: r.y + 1.5, z: r.z + 2.4, lx: r.x - 0.6, ly: r.y + 0.9, lz: r.z - 0.9, cut: true, fov: 48 }; G.you.face = 0.5; await wait(1); G.you.pose = 'idle'; await beats({ n: 7, gap: 1.2, label: 'Tar', each: (i, ok) => { G.you.play('jab', 0.4); if (ok) { snd.play('thud'); G.look.burst(r.x - 0.2, r.y + 0.1, r.z + 0.4, { n: 4, col: '#111', v: 0.8, up: 0.8, size: 0.06 }); } } }); let N; await st.move(() => { deck.h = 16.2; const y = G.you; y.x = -27.4; y.z = 145; y.y = 16.2; y.face = Math.PI - 0.35; y.pose = 'sit'; N = cast('katya', { x: -26.55, z: 145, face: Math.PI - 0.6 }); Object.assign(N, { y: 16.2, watch: false, fixed: true, pose: 'sit', idle: 'sit' }); G.shot = { x: -30, y: 18.1, z: 147.7, lx: -25.4, ly: 16.7, lz: 141.5, cut: true, fov: 50 }; }); await wait(1); await say(`
      katya: Your nine minutes are up. I’ve put side two on. It’s dry. | Девять минут прошло. Я вторую сторону поставила. Сухая.
      katya: You really did mend it. | Вы её правда починили.
      me: It’s my first. | Первая в жизни.
      katya: I talk to this town every night, and I’ve never once seen who I’m talking to. | Я с этим городом каждую ночь разговариваю и ни разу не видела, с кем.
      me: That’s the works. That’s my mum’s window. That’s the station. | Вон завод. Вон мамино окно. Вон вокзал.
      katya: And that one, with the light on? | А вон то, где свет горит?
      me: That’s somebody listening to you. | Это вас кто-то слушает.
      katya: Call me Katya. We’re on the same roof. | Давай на «ты». Мы на одной крыше.`); await wait(1.4); G.you.pose = 'idle'; N.remove(); }); } },

  { id: 'dance', title: 'БЕЛЫЙ ТАНЕЦ', sub: 'Ladies’ choice', who: 'tamara', at: ['bar.barmaid', 0, 0], near: 2.8, hour: () => S.hour >= 16 || S.hour < 4, wait: [16.2, 'Wait till four', 'Tamara’s still washing up.'], hint: 'She’s said it on the air three times. Ask Tamara at the <b>Ryumochnaya</b>, any time after four.', soul: 0.5, run: async () => {
    const T = ours(); await talk(T, `
      tamara: She’s said it on the air three times now. “If a certain roofer’s listening: tonight, eight o’clock, the Ryumochnaya, and no bitumen.” | Она уже три раза в эфире сказала: «Если один кровельщик слушает: сегодня, восемь часов, рюмочная, и без битума».
      me: What time is it? | А сколько времени?
      tamara: Seven. You smell of petrol, and there’s nothing in your hands. Go on. I’ll move the tables. | Семь. Пахнешь бензином, и руки пустые. Иди. Я столы сдвину.`); await black(() => { S.hour = 19; }); const V = cast('sveta', at('flowers', 1.2, 1)); await go('Get some flowers from Sveta, before she shuts.', V, 3.2); out(); await talk(V, `
      sveta: Who are they for? | Кому?
      me: They’re for the radio. | Для радио.
      sveta: Nineteen. An odd number, remember. Even’s for the cemetery. | Девятнадцать. Нечётное, запомни. Чётное на кладбище.`); pay(Math.min(S.usd, 5)); G.you.hold('roses'); snd.play('cash'); if (dressed(S).smart < 2) G.hud.page('You could do with something smarter. There’s your wardrobe at home, and the department store.');
    await st.carry('roses', 'Back to the bar by eight.', at('bar.floor'), { r: 2.2 }); S.hour = Math.max(S.hour, 20); const smart = dressed(S).smart, f = at('bar.floor'), K = cast('katya', { x: f.x + 0.4, z: f.z - 1.6, face: 0 }); const T2 = st.who('tamara') || T; void T2; await say('tamara: The tables won’t move. Dance round them. | Столы не двигаются. Танцуйте вокруг.'); await talk(K, smart >= 4 ? `
      katya: You’ve got a jacket on. A whole jacket. | Ты в пиджаке. В целом пиджаке.` : smart >= 2 ? `
      katya: You’ve combed your hair. I can see the marks. | Ты причесался. Следы видно.` : `
      katya: You’ve come straight from work. | Ты прямо с работы.
      me: How can you tell? | А как ты поняла?
      katya: There’s a tyre mark. | У тебя след от шины.`); G.you.play('give', 1); K.hold('roses'); await say('katya: Nineteen. You counted. | Девятнадцать. Ты считал.'); const G0 = ['player', 'scent', 'sweets'].filter(has); if (G0.length) { const c = await choose([...G0.map((k) => ({ icon: GIFTS[k][2], title: `Give her ${GIFTS[k][0].replace(/^A/, 'a')}`, sub: 'You’ve had it in your pocket since the shop.' })), { icon: 'no', title: 'Just the flowers', sub: 'Don’t frighten her.' }]); if (c < G0.length) { give(G0[c]); S.flags.katGift = G0[c]; await say(G0[c] === 'player' ? 'katya: So I can listen to me on the bus. That’s cruel. I love it. | Чтобы я в автобусе себя слушала. Это жестоко. Мне нравится.' : G0[c] === 'scent' ? 'katya: On the radio nobody can smell it. You’ll be the only one who knows. | По радио запаха не слышно. Ты один знать будешь.' : 'katya: There’s a squirrel on the box. I used to have the squirrel. | Тут белка на коробке. У меня была такая белка.'); } }
    await say('katya: Ladies’ choice. That’s you. | Белый танец. Это про тебя.'); const n = await dance(K); S.flags.danced = n; await talk(K, n >= 7 ? `
      katya: Where did you learn to do that? | Где ты так научился?
      me: In the army. There was one tape. | В армии. Кассета была одна.` : `
      katya: You’ve trodden on me four times. I’ve been counting. It was in time, though. | Ты мне четыре раза на ногу наступил. Я считала. Но в такт.`); const B = G.hall?.folk.find((q) => q.code === 'boris'); if (B) { await say('boris: Permission to speak. Kiss her, or I will. | Разрешите обратиться. Целуй её, а то я сам поцелую.'); } st.release(); G.cutting = true; G.hud.hide(true); const y = G.you; y.face = Math.atan2(K.x - y.x, K.z - y.z); K.face = y.face + Math.PI; K.watch = false; G.shot = { x: (y.x + K.x) / 2 + 0.2, y: halls.all.bar.y + 1.62, z: Math.min(3.9, (y.z + K.z) / 2 + 1.5), lx: (y.x + K.x) / 2, ly: halls.all.bar.y + 1.5, lz: (y.z + K.z) / 2, cut: true, fov: 38 }; await wait(1.2); await G.hud.fade(true, 1300); await wait(0.6); G.shot = null; G.cutting = false; G.hud.hide(false); K.remove(); S.hour = 0.5; await G.hud.fade(false, 900); G.hud.card('00:30', 'She’s got to be on the air. You walk her there, the long way', 3.6); } },

  { id: 'lunch', title: 'ТРИ САЛАТА', sub: 'Three salads', who: 'mum', at: ['home', 1.2, 0.6], hint: 'Mum knows. Nobody’s told her. Go <b>home</b>. She’s made three salads.', soul: 0.5, run: async () => {
    const M = ours(); if (S.hour < 9 || S.hour >= 19) await black(() => { S.hour = 12.4; }); await talk(M, `
      mum: You’ve been seen. On a roof, with a girl and a bucket. Baba Vera’s told the whole yard. | Тебя видели. На крыше, с девушкой и ведром. Баба Вера всему двору рассказала.
      me: I was mending it. | Я её чинил.
      mum: Bring her. I’ve made three salads. | Веди. Я три салата сделала.`); const K = cast('katya', at('flat', 0.8, 1)); await st.ride([K], 'Back to your mum’s, before the salads get cold.', at('home', 0, 5), { r: 9, pickup: 'Fetch Katya. She lives over by the baths.', chat: `
      katya: What does she like? | Что она любит?
      me: When people eat. | Когда едят.
      katya: And what doesn’t she like? | А что не любит?
      me: When they stop. | Когда перестают.` }); out(); await G.hud.fade(true, 500); G.cutting = true; G.hud.hide(true); K.remove(); const r = showRoom('mum', [1.25, 1.5, 1.75], [-0.45, 0.95, -1.2], '#FFD9A0', 9), y = G.you; const A = actor(r, y.look, -1.15, -1.42, 0.35, 'sit', 0.05), B = actor(r, 'katya', -0.35, -1.42, 0.1, 'sit', 0.05), C = actor(r, 'mum', 0.75, -0.75, -1.2, 'talk'); for (const [c, n] of [['katya', B], ['mum', C]]) { n.team = 'civ'; st.know(c, n); } now.bin.push({ remove: () => { if (G.room) { hideRoom(); G.cutting = false; G.hud.hide(false); } } }); const mouth = st.each(() => { A.voice = y.voice; }); await G.hud.fade(false, 500); await say(`
      mum: Eat, Katenka. You’ve got a thin voice. | Ешь, Катенька. Голос у тебя худенький.
      katya: That’s the microphone. | Это микрофон.
      mum: And your parents, what do they do? | А родители кто?
      katya: Dad plays the tuba, in the fire brigade band. Mum left. It was the tuba. | Папа на тубе играет, в оркестре пожарных. Мама ушла. Из-за тубы.
      mum: And has Kostya told you what he does? | А Костя тебе рассказал, чем занимается?`); const c = await choose([{ icon: 'food', title: 'Ask for the cucumbers', sub: 'It’s worked since you were six.' }, { icon: 'eye', title: 'Say it', sub: 'Over the salads. In front of your mother.' }, { icon: 'ear', title: 'Let Mum say it', sub: 'She’s got her own word for it.' }]); if (c === 0) await say(`
      me: Mum, are there any more cucumbers? | Мам, а огурцы ещё есть?
      mum: There. He did that when he was six as well. | Вот. Он и в шесть лет так делал.`); else if (c === 1) { S.flags.katHonest = true; await say(`
      me: People pay me, Katya. So that nothing happens to them. | Мне люди платят, Катя. Чтобы с ними ничего не случилось.
      katya: I know. I’ve got a hundred thousand listeners. Somebody was going to mention it. | Я знаю. У меня сто тысяч слушателей. Кто-нибудь да сказал бы.`); } else await say(`
      mum: He looks after people. | Он за людьми присматривает.
      mum: I’ve decided that’s what it is. | Я решила, что это так называется.`); await say(`
      mum: Kolya built that wireless himself, in sixty-nine. It only ever got one station. | Этот приёмник Коля сам собрал, в шестьдесят девятом. Он всегда одну станцию ловил.
      mum: Now it gets yours. I go to sleep to you. And I always think: who sees that girl home? | А теперь твою ловит. Я под тебя засыпаю. И всё думаю: кто эту девочку домой провожает?
      katya: Nobody did. | Никто не провожал.
      mum: Have some more salad. | Возьми ещё салата.`); mouth(); await G.hud.fade(true, 600); hideRoom(); G.cutting = false; G.hud.hide(false); G.arm(); await G.hud.fade(false, 600); } },

  { id: 'onair', title: 'ПРЯМОЙ ЭФИР', sub: 'On the air', who: 'katya', at: ['studio.chair', 0, 0], sit: 0.03, face: Math.PI, near: 2.2, hour: late, wait: [21.2, 'Wait till she’s on the air', 'She starts at nine.'], hint: 'Two men have been to see Katya about a roof. The other sort. She’s at <b>Radio Volna</b> after nine in the evening.', name: 3, run: async () => {
    const K = ours(); await talk(K, `
      katya: Two men came. They said a radio station ought to have a roof. I said it’s been mended. | Приходили двое. Сказали, радиостанции крыша нужна. Я сказала, уже починили.
      me: And what did they say? | А они что?
      katya: That they’d come back while I’m on the air. So that everybody hears. | Что придут во время эфира. Чтобы все слышали.
      katya: I’m on in a minute. Whatever you do, Kostya, do it quietly. | Через минуту эфир. Что бы ты ни делал, Костя, делай тихо.`); await wait(1); G.hud.card('ЭФИР', 'She’s on the air. The whole town’s listening', 2.4); const d = at('studio.door'), come = (n) => { snd.play('door'); return gang({ x: d.x - 0.3, z: d.z, face: Math.PI }, n, { hp: 42, arc: 0.8 }); }; chat(`
      katya: Good evening. It’s quiet in the town tonight, with a light wind. | Добрый вечер. В городе сегодня тихо, слабый ветер.`, 1); await wait(2.4); const L = come(2); chat(`
      katya: That was the wind. | Это был ветер.
      katya: It’s getting up. Gusting to strong, over by the record shelf. | Усиливается. Порывы до сильного, в районе стеллажа.`, 1.6); await beaten(L, 'Put them on the floor. Quietly: she’s on the air.'); const L2 = come(2); chat('katya: And here comes the second front. | А вот и второй фронт.'); await beaten(L2, 'There are more of them. Shh.'); await say('katya: And now it’s gone back down the stairs. | А теперь он ушёл вниз по лестнице.'); await black(() => { for (const n of [...L, ...L2]) n.remove(); S.hp = Math.max(S.hp, 60); }); st.faceOff(K); G.you.face = Math.atan2(K.x - G.you.x, K.z - G.you.z); await say(`
      katya: We’ve got a caller. Go ahead, you’re on the air. | У нас звонок. Говорите, вы в эфире.
      woman: Good evening. I’ve got a stall by the station. A young man came to see me, about a roof. | Добрый вечер. У меня лоток у вокзала. Ко мне молодой человек приходил. Насчёт крыши.
      woman: He was polite. He had nice eyes. My husband hasn’t slept since. | Вежливый. Глаза хорошие. Муж с тех пор не спит.
      katya: And what was his name? | А как его звали?
      woman: Kostya. | Костя.`); G.hud.card('ТИШИНА В ЭФИРЕ', 'Eleven seconds', 3.4); await wait(4.6); await say(`
      katya: And now, some music. | А сейчас музыка.
      katya: Is it true? | Это правда?`); const c = await choose([{ icon: 'hand', title: '“Yes.”', sub: 'There isn’t a longer answer.' }, { icon: 'no', title: '“I never touched her.”', sub: 'You didn’t. You only stood there.' }, { icon: 'eye', title: '“That’s how everybody lives now.”', sub: 'It’s what everybody says.' }]); await say([`
      me: Yes. | Правда.
      katya: Thank you. At least it was short. | Спасибо. Хоть коротко.`, `
      me: I never laid a finger on her. | Я её пальцем не тронул.
      katya: She said you were polite. That’s what he can’t sleep for. | Она сказала, ты вежливый. Он от этого и не спит.`, `
      me: That’s how everybody lives now. | Сейчас все так живут.
      katya: Not everybody. Some people sell pies. | Не все. Некоторые пирожками торгуют.`][c]); if (S.flags.katHonest) await say('katya: You did tell me. I thought it was a way of putting it. | Ты же мне говорил. А я думала, это ты так выразился.'); await say(`
      katya: Go home, Kostya. The roof’s dry. Thank you for the roof. | Иди домой, Костя. Крыша сухая. За крышу спасибо.`); st.faceOff(K, false); G.arm(); await black(() => { const p = at('studio', 0, 1.5); G.you.x = p.x; G.you.z = p.z; }); } },

  { id: 'caller', title: 'ЗВОНОК', sub: 'The caller', who: 'woman', at: ['station', 8.4, 3.4], hint: 'She’s stopped taking requests. There’s a woman with a stall by the <b>station</b> whose husband can’t sleep.', soul: 2, run: async () => {
    const W = ours(), H = cast('man', { x: W.x + 1.3, z: W.z - 0.5, face: W.face }, { code: 'man' }); H.watch = false; H.pose = H.idle = 'scared'; await talk(W, `
      woman: It’s you! Vitya, it’s him! | Это вы! Витя, это он!
      man: Take it all. Take the scales. | Забирай всё. Весы забирай.
      me: How much have I had off you? | Сколько я с вас взял?
      woman: Two hundred and eleven dollars. I wrote it down. In case anybody ever asked. | Двести одиннадцать долларов. Я записывала. Вдруг спросят.
      me: I’m asking. | Вот. Спрашиваю.`); const c = await choose([{ icon: 'cash', title: 'Give it back', sub: 'All of it. She’s got the list.', price: dollars(211), off: !can(211) }, { icon: 'no', title: 'Keep it', sub: 'Everybody pays somebody. It might as well be you.' }]); if (c) { S.flags.katKept = true; S.soul -= 1; await say(`
      me: Carry on writing it down. | Записывайте дальше.
      woman: There’s no room left on the page. | На странице места не осталось.`); H.pose = H.idle = 'idle'; await black(() => { S.hour = 23.2; }); await wait(1); await say('katya: No requests tonight. Only music. | Сегодня без заявок. Просто музыка.'); G.hud.card('БЕЗ ЗАЯВОК', 'She used to stop after that, for a second, in case you rang', 4.2); return; } pay(211); snd.play('cash'); H.pose = H.idle = 'idle'; await say(`
      man: And who’ll be our roof now? | А кто теперь нашей крышей будет?
      me: I will. Only it’s free. | Я. Только бесплатно.
      man: That’s the most frightening thing you’ve ever said. | Вот это страшнее всего.`); await evening(23); const p = at('square', -7, 6); p.face = 0; phonebox(p); await go('She’s on the air. There’s a telephone on Lenin Square that still works.', { x: p.x, z: p.z + 0.9 }, 1.8, { foot: true }); G.cutting = true; G.hud.hide(true); G.you.face = Math.PI; G.you.x = p.x; G.you.z = p.z + 0.25; G.shot = { x: p.x + 1.7, y: 1.75, z: p.z + 2.1, lx: p.x, ly: 1.5, lz: p.z, cut: true, fov: 42 }; now.bin.push({ remove: () => { if (G.shot) { G.shot = null; G.cutting = false; G.hud.hide(false); } } }); snd.play('pager'); await wait(1.6); await say(`
      katya: Radio Volna. You’re on the air. | Радио «Волна». Вы в эфире.
      me: Good evening. It’s me. The one with the nice eyes. | Добрый вечер. Это я. С хорошими глазами.
      katya: The whole town can hear you. | Вас слышит весь город.
      me: I know. It doesn’t count otherwise. | Знаю. Иначе не считается.`); for (;;) { const r = await pressure({ from: 0.5, to: 0.76, shake: 0.9, fast: 0.95 }); if (r === 'ok') break; await say(r === 'weak' ? 'katya: Speak up, caller. We can only hear you breathing. | Погромче. Мы слышим только, как вы дышите.' : 'katya: Don’t shout, caller. People are asleep. Some of them. | Не кричите. Люди спят. Некоторые.'); } await say(`
      me: I’ve given two hundred and eleven dollars back. That was the easy bit. | Я вернул двести одиннадцать долларов. Это было самое простое.
      me: I can’t give it all back. I never kept a list. She kept a list. | Всё я не верну. Я списка не вёл. Это она вела.
      katya: …What would you like me to play? | …Что вам поставить?
      me: Whatever’s longest. I’m on my way. | Самое длинное. Я уже еду.`); G.shot = null; G.cutting = false; G.hud.hide(false); st.limit(170, 'The song’s over. She’s gone home on the first bus.'); await go('Six minutes forty. Get to the radio station before it ends!', at('studio.floor'), 2); st.noLimit(); const K = cast('katya', { ...at('studio.desk'), face: 0 }); await talk(K, `
      katya: Six forty. You had eleven seconds left. | Шесть сорок. У тебя одиннадцать секунд оставалось.
      katya: I can’t love a roof, Kostya. I can love a man who climbs up and mends one. | Крышу я любить не могу, Костя. Могу того, кто на неё залез и починил.
      me: And when I’m the other sort? | А когда я не такой?
      katya: Then tell me first. Before the callers do. | Тогда говори мне первой. Раньше слушателей.`); } },

  { id: 'moscow', title: 'ДЕВЯТЬ ДЕСЯТЬ', sub: 'Ten past nine', who: 'girl', at: ['studio.desk', 0, 0], face: 0, hint: 'There’s somebody else’s voice on at midnight. Go up to <b>Radio Volna</b>.', run: async () => {
    const N = ours(); await talk(N, `
      girl: She’s gone. Moscow rang. They’ve got a tower half a kilometre high. She left you this tape. | Она уехала. Из Москвы позвонили. У них башня полкилометра. Вот, кассету вам оставила.
      katya: Kostya. The train’s at ten past nine. I’m telling you first. Before the callers. | Костя. Поезд в девять десять. Говорю тебе первому. Раньше слушателей.
      girl: That’s in twenty minutes. | Это через двадцать минут.`); S.hour = 20.8; st.limit(170, 'The ten past nine left at ten past nine. It’s never done that before.'); const p = at('platform', 0, 3), K = cast('katya', { ...p, face: Math.PI / 2 }); K.hold('case'); await go('Get to the platform!', K, 3.2); st.noLimit(); out(); await talk(K, `
      katya: I’m not running away. I’m going to work. | Я не убегаю. Я на работу.
      katya: They’ve got nine million people there who can’t sleep. | У них там девять миллионов человек не спят.
      me: We’ve got two hundred thousand. But you know them all by name. | У нас двести тысяч. Зато ты всех по имени знаешь.`); const c = await choose([{ icon: 'radio', title: 'Give her the station', sub: S.flags.katKept ? 'She’d only ask whose money it was.' : 'You’ll buy it tonight. In her name, not yours.', price: dollars(3000), off: S.flags.katKept || !can(3000) }, { icon: 'train', title: '“I’ll come after you.”', sub: 'When you’ve finished what you’ve got to finish.' }, { icon: 'hand', title: 'Carry her case', sub: 'To the carriage. Without saying anything clever.' }]); if (c === 0) { pay(3000); S.flags.katya = 'with'; S.soul += 2; await say(`
      me: I’ve bought Radio Volna. It’s not in my name. | Я «Волну» купил. Не на своё имя.
      katya: Whose is it in, then? | А на чьё?
      me: Read it. | Читай.
      katya: “No roof over it, of any sort, ever.” Did you write this yourself? | «Никакой крыши, ни в каком виде, никогда». Это ты сам писал?
      me: Baba Vera did the commas. | Запятые баба Вера ставила.
      katya: You’ve spelt my surname wrong. | Ты мою фамилию с ошибкой написал.
      katya: Take the case. It’s heavy. It’s all records. | Бери чемодан. Он тяжёлый. Там пластинки.`); snd.play('train'); await black(() => { K.remove(); S.hour = 0; }); G.hud.card('104,6', 'She’s on at midnight. She’s got her own key, and so have you', 4.4); } else if (c === 1) { S.flags.katya = 'moscow'; await say(`
      me: I can’t go now. There’s something I’ve got to finish, about my father. | Мне сейчас нельзя. Мне про отца надо закончить.
      katya: I know. You were driving round that square before I knew your name. | Знаю. Ты вокруг той площади ездил, когда я и имени твоего не знала.
      katya: At night you can get Moscow from here. If you’ve got an aerial. | Ночью и отсюда Москву ловит. Если антенна есть.
      me: I’ve got a roof. | У меня крыша есть.`); snd.play('train'); await black(() => K.remove()); } else { S.flags.katya = 'gone'; S.soul += 1; await say(`
      katya: You’re carrying it very carefully. | Ты его очень осторожно несёшь.
      me: It says “fragile” on it. | Тут написано: «хрупкое».
      katya: That’s not about the case. | Это не про чемодан.`); snd.play('train'); await black(() => K.remove()); } save(); } },
] };

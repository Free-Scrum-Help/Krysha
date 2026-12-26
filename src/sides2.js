// A hundred things people in town could do with a hand with. Part two: soldiers, flowers, stone, the law, films, the paper, meat, Mum, the fountain and the Centre.
import { S, can, pay, rnd, far, dollars } from './state.js';
import { up } from './trade.js';
import { toasts } from './games.js';
import { leave } from './player.js';
import { hunted } from './chapters1.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, choose, talk, black, evening, morning, mate, lean, flop } from './stage.js';
let G; export const init = (g) => (G = g);
const P = (code, spot, dx = 0, dz = 0, o = {}) => cast(code, at(spot, dx, dz), o), to = async (text, n, s) => { await go(text, n, 3.4); await talk(n, s); }, ours = () => now.giver, out = () => { if (G.car) leave(true); }, page = (t) => G.hud.page(t);

export const SOLDIERS = { code: 'pasha', name: 'Pasha', spot: ['square', 9, 2], need: () => S.job > G.story.index('load'), jobs: [
  { id: 'fountain', at: 9, title: 'ДЕНЬ ВДВ', sub: 'Paratroopers’ Day', pay: 0, soul: 0.5, open: `
      pasha: It’s Paratroopers’ Day. There are three of ours in the fountain on Centre Square. | День ВДВ. Трое наших в фонтане сидят, на Центральной.
      me: There’s no water in it. | Там же воды нет.
      pasha: They brought some. | Они с собой принесли.
      pasha: The militsiya are coming. Get them out before it turns into a war. They’re good at those. | Милиция едет. Вытащи их, пока война не началась. Они это умеют.`, run: async () => { const l = [0, 1, 2].map((i) => P('sanya', 'fountain', -2 + i * 1.8, 1.4 + (i % 2) * 0.8, { code: i ? null : 'worker' })); await go('Get to the fountain.', l[0], 4); out(); await say('worker: Who’s this? Infantry? | Это кто? Пехота?'); const c = await choose([{ icon: 'bottle', title: 'Drink with them', sub: S.vodka ? 'Three toasts, and then home.' : 'You haven’t got a bottle.', off: !S.vodka }, { icon: 'fist', title: 'Carry them out', sub: 'One at a time. They won’t like it.' }]); if (c === 0) { S.vodka--; await toasts({ guests: ['sanya', 'sanya', 'pasha'], n: 3, silent: true, lines: [[0, 'worker: To those who jumped. | За тех, кто прыгал.'], [1, 'pasha: To those who landed. | За тех, кто приземлился.'], [2, 'pasha: The third one’s quiet. | Третий молча.']] }); } else { l.forEach((n) => { n.team = 'them'; n.safe = false; n.mode = 'fight'; n.hp = 70; n.hit = 8; }); await beaten(l, 'Get them out of the fountain.'); } page('Pasha: “They’re all home. One of them’s in the wrong home, but they’ve given him soup.”'); } },
  { id: 'letter', at: 12, title: 'ПИСЬМО', sub: 'The letter', pay: 0, soul: 1.5, open: `
      pasha: There were four of us from this town. Vitya didn’t come back. I’ve got a letter of his, for his mother. | Нас из города четверо было. Витька не вернулся. У меня письмо его, матери.
      pasha: I’ve had it for four years. I get as far as the door. | Четыре года ношу. До двери дохожу.`, run: async () => { const n = P('babushka', 'hospital', 5, 5); await go('She’s a cleaner at the hospital. Take her the letter.', n, 3.4); await talk(n, `
      me: Are you Vitya Orlov’s mother? | Вы мама Вити Орлова?
      babushka: Is that his writing? He never did close his o’s. | Это его почерк? Он никогда «о» не закрывал.
      babushka: Would you read it to me? I’ve left my glasses. | Прочитай, сынок. Я очки забыла.
      me: Mum. It’s hot, and the food’s fine. Don’t sell my bike. | Мама. Тут жарко, кормят хорошо. Велик мой не продавай.
      babushka: I didn’t sell it. | Не продала.`); await to('Go back and tell Pasha.', ours(), `
      me: She’d like you to come round. She’s got a bike that needs riding. | Она просит, чтоб ты зашёл. Говорит, на велике ездить некому.
      pasha: I can’t ride a bike. | Я не умею на велике.
      me: I don’t think that’s why. | По-моему, она не поэтому.`); } },
  { id: 'fireworks', at: 23, title: 'САЛЮТ', sub: 'Fireworks', pay: 0, soul: 0.5, name: 1, open: `
      pasha: It’s the Chinese rockets. Some lads let them off every night in the yard by the flats. | Да ракеты эти китайские. Пацаны каждую ночь во дворе пускают.
      pasha: The others laugh. I’m under the table, and I don’t remember getting there. | Люди смеются. А я под столом, и не помню, как туда попал.`, run: async () => { await evening(22); const l = gang(at('flat', 6, 12), 4, { looks: ['lad'], stand: true, hp: 30, hit: 5 }); const off = st.each(() => { if (rnd() < G.dt * 0.5) { const n = l[0]; snd.play('shot', far(n.x, n.z, G.you.x, G.you.z)); G.look.burst(n.x + rnd(-6, 6), 12 + rnd(8), n.z + rnd(-6, 6), { n: 22, col: ['#FF6A5A', '#8FE07A', '#FFD25A', '#8FB8FF'][Math.floor(rnd(4))], v: 6, up: 1, g: 2, life: 1.2, size: 0.3 }); } }); await go('Find the lads with the rockets.', l[0], 4); off(); out(); await say(`
      lad: Want a go? | Хочешь пустить?
      me: There’s a man in that building who thinks you’re shooting at him. | В этом доме человек живёт. Он думает, вы по нему стреляете.
      lad: Oh. | Ой.
      lad: Which floor? | А на каком этаже?`); l.forEach((n) => { n.team = 'civ'; }); page('Pasha: “They came and knocked. They’ve brought me the rest of the box, so nobody else can have them.”'); } },
  { id: 'boots', at: 28, title: 'БЕРЦЫ', sub: 'The boots', pay: 60, name: 2, open: `
      pasha: There’s a quartermaster selling boots at the market. New ones. | Прапорщик на рынке берцы продаёт. Новые.
      me: So? | И что?
      pasha: So the lads they were for are walking about in slippers. In February. | А то, что пацаны, которым их выдать должны, в тапочках ходят. В феврале.`, run: async () => { const n = P('clerk', 'market', -5, 4, { look: 'captain' }); await go('Find the man who’s selling army boots.', n, 3.6); out(); await say(`
      clerk: All sizes! Straight from the factory! | Все размеры! Прямо со склада!
      me: What are the soldiers wearing? | А солдаты в чём?
      clerk: They’re wearing out. | Солдаты изнашиваются.`); const r = await lean(n, { from: 0.58, width: 0.18, shake: 0.7 }); if (r !== 'ok') { const l = gang(at('market', -5, 9), 3, { bat: 1, hp: 50 }); await say('clerk: Lads, we’ve got a pacifist! | Ребята, тут пацифист!'); await beaten(l, 'Discuss it with his helpers.'); } await say('clerk: Take them! Take the lot! Only don’t write to anybody! | Забирай! Всё забирай! Только не пиши никуда!'); const v = st.parkAt('van', at('market', -12, 14), 0, '#7C8A76'); await st.fetch1(v, 'Get in the van. The boots are in the back.', at('station', 0, 6), 'Get them to the station. There’s a troop train at the platform.', { r: 12, fit: 0.3 }); snd.play('train'); await say('pasha: Two hundred pairs. Somebody’s going to have warm feet, and never know why. | Двести пар. У кого-то ноги будут тёплые, и он не узнает почему.'); } },
  { id: 'leg', at: 37, title: 'ПРОТЕЗ', sub: 'A leg for Lyosha', pay: 0, soul: 1.5, open: `
      pasha: One of ours has been waiting for a leg for a year and a half. A German one, with a knee. | Один наш полтора года ногу ждёт. Немецкую, с коленом.
      pasha: It came. Then it went. It’s in a crate at the railway yard, and it’s been sold to a hotel. | Пришла. Потом ушла. Лежит в ящике на станции, её в гостиницу продали.
      me: What does a hotel want with a leg? | Зачем гостинице нога?
      pasha: They think it’s a lamp. | Они думают, это лампа.`, run: async () => { await evening(22); const b = st.drop('case', at('depot', -4, 8)), l = gang(at('depot', 0, 6), 3, { stand: true, hp: 50, looks: ['worker', 'rival'], arc: 5 }); if (!(await st.sneak(b, l, 'Get the crate without the watchmen seeing you.'))) { await say('worker: Hey! That’s a lamp! | Эй! Это лампа!'); await beaten(l, 'They’ve seen you.'); await st.take(b, 'Get the crate.'); } b.remove(); await st.carry('case', 'Take it to Pasha.', ours()); await talk(ours(), `
      pasha: Look at that. It’s got a serial number. | Гляди-ка. С номером.
      pasha: He’s going to dance. He couldn’t dance before, but he’s going to. | Плясать будет. Он и раньше не умел, но теперь будет.`); } },
  { id: 'convoy', at: 40, title: 'ЧЕЛНОКИ', sub: 'The shuttle bus', pay: 160, name: 3, open: `
      pasha: There’s a bus-load of women coming in from Turkey with bags. Teachers, engineers. It’s everything they’ve got. | Из Турции автобус с женщинами идёт. С сумками. Учительницы, инженеры. Там всё, что у них есть.
      pasha: Two cars are waiting for them on the road in. Their driver’s got out and run away. | На въезде их две машины ждут. Водитель вылез и сбежал.
      pasha: You drive. I’ll pray. I’m not religious. | Ты за руль. Я молиться буду. Я неверующий.`, run: async () => { const b = st.parkAt('bus', { x: -96.3, z: -236, face: 0 }, 0, '#DAD3BD'); b.hp = 420; st.doing('getin', b); todo('Get to the bus. It’s on the north road, by the garages.', b); await until(() => { aim(b); return G.car === b; }); chat(`
      woman: Are you from the bus company? | Вы от автобусной компании?
      me: No. | Нет.
      woman: Oh, thank God. | Слава богу.`); const off = hunted(b, null, 2, { v: 17, hp: 80 }), p = at('market', 0, 10); todo('Get the bus to the market.', p); await until(() => { aim(p); if (b.hp <= 0) flop('They’ve got the bus, and everything in it.'); return G.car === b && st.near(p, 20) && Math.hypot(b.vx, b.vz) < 2.4; }); off(); out(); const w = P('woman', 'market', 2, 4); await to('One of them wants to say something.', w, `
      woman: Take a jacket. It’s real leather. Well, it’s real something. | Возьмите куртку. Настоящая кожа. Ну, настоящая чья-то.
      woman: I taught geography. I’ve seen all of it now. Istanbul, Warsaw, Beijing. I’ve seen the bus station in every one. | Я географию преподавала. Теперь всё повидала. Стамбул, Варшава, Пекин. Автовокзал в каждом.`); } },
  { id: 'photo', at: 50, title: 'СНИМОК', sub: 'The photograph', pay: 0, soul: 2, open: `
      pasha: Four of us in this photo. Vitya, me, Lyosha with both legs, and Ruslan. | На фото нас четверо. Витька, я, Лёшка с обеими ногами и Руслан.
      pasha: Ruslan went home, to the mountains. Then there was the other war, and we were on different sides of it. | Руслан домой уехал, в горы. А потом та, другая война, и мы по разные стороны.
      pasha: He’s at the station. He’s changing trains. He’s got forty minutes. He rang me. | Он на вокзале. С поезда на поезд. Сорок минут у него. Позвонил.`, run: async () => { const r = P('man', 'station', 4, 6, { look: 'sanya' }); await st.ride([r], 'Take him to the Café Swallow. Pasha’s on his way there.', at('cafe', 0, 6), { r: 12, secs: 170, late: 'He had to go. The train wouldn’t wait.', pickup: 'Pick Ruslan up from the station.', chat: `
      man: Has he changed? | Он изменился?
      me: He gets under the table when there’s a bang. | Под стол лезет, когда хлопнет.
      man: Good. I thought it was only me. | Хорошо. А я думал, один я.` }); await toasts({ guests: ['sanya', 'pasha'], n: 3, silent: true, lines: [[0, 'man: You’ve got fat. | Растолстел.'], [1, 'pasha: You’ve got old. | Постарел.'], [0, 'man: For Vitya. | За Витьку.']] }); await say(`
      man: Next year? | На будущий год?
      pasha: Next year. | На будущий год.`); } },
] };

export const FLOWERS = { code: 'sveta', name: 'Sveta', owner: 'flowers', jobs: [
  { id: 'tulips', at: 2, title: 'ВОСЬМОЕ МАРТА', sub: 'The eighth of March', pay: 25, open: `
      sveta: It’s the eighth of March tomorrow, and I haven’t got one tulip. The van’s broken down behind the hospital. | Завтра восьмое марта, а у меня ни одного тюльпана. Фургон сломался за больницей.
      sveta: Four thousand of them. If they freeze, every man in this town’s getting divorced. | Четыре тысячи штук. Если замёрзнут, весь город разведётся.`, run: async () => { const v = st.parkAt('van', at('hospital', 14, 12), 1.57, '#B9B4A2'); v.hp = 90; st.limit(190, 'They’ve frozen. You could cut glass with them.'); await st.fetch1(v, 'Get in the van. It’s broken down by the hospital.', at('flowers', 0, 6), 'Get the tulips to Sveta before they freeze.', { r: 11, fit: 0.15 }); st.noLimit(); await say(`
      sveta: They’re alive! Smell them! | Живые! Понюхай!
      me: They smell of diesel. | Соляркой пахнут.
      sveta: That’s how you know they’re from Holland. | Значит, точно из Голландии.`); } },
  { id: 'bouquets', at: 5, title: 'ДОСТАВКА', sub: 'Deliveries', pay: 18, open: `
      sveta: I’ve got four bouquets and one pair of legs. Can you take them? The names are on the cards. | У меня четыре букета и одна пара ног. Развезёшь? Имена на карточках.
      sveta: Don’t read the cards. | Карточки не читай.`, run: async () => { const l = [['gum', 'woman: From Igor? I don’t know any Igor. Oh! Igor! | От Игоря? Не знаю я никакого Игоря. Ой! Игорь!'], ['hospital', 'doctor: From a patient? He must be feeling better. He was very rude on Tuesday. | От больного? Значит, поправился. Во вторник он хамил.'], ['bank', 'woman: There’s no name on it. Tell him thank you, whoever he is. Is it you? | Без подписи. Передайте спасибо, кто бы он ни был. Это не вы?'], ['militsiya', 'militsiya: They’re for me? From my wife? What have I forgotten? | Это мне? От жены? Что я забыл?']]; st.limit(240, 'They’ve wilted, and so have you.'); for (const [i, [k, s]] of l.entries()) { const n = P(s.split(':')[0], k, 4, 3); G.you.hold('roses'); await go(`Deliver the flowers. <b>${i + 1} of 4</b>`, n, 3.6); out(); G.you.play('give', 0.8); await say(s); free(n); } st.noLimit(); } },
  { id: 'suitor', at: 10, title: 'УХАЖЁР', sub: 'The admirer', pay: 0, name: 1, open: `
      sveta: There’s a man who comes every day and buys one carnation. | Тут один каждый день приходит и покупает одну гвоздику.
      sveta: And then he gives it to me, and stands there. For hours. He’s got a gold tooth, and he shows me. | А потом мне же её дарит и стоит. Часами. У него зуб золотой, он мне его показывает.
      sveta: Don’t tell Lyokha. He’d only get hurt. | Лёхе не говори. Его же и побьют.`, run: async () => { const n = P('crimson', 'flowers', -4, 5, { code: 'man' }); await go('Talk to the man with the carnation.', n, 3.4); await say(`
      man: I’m a serious man. I’ve got a flat and a video recorder. | Я человек серьёзный. У меня квартира и видик.
      me: She’s got somebody. | У неё есть парень.
      man: Who? | Кто?`); const r = await lean(n, { width: 0.2 }); if (r === 'ok') await say('man: You? I see. My congratulations. Keep the carnation. | Ты? Понимаю. Поздравляю. Гвоздику оставь себе.'); else { const l = gang(at('flowers', -4, 9), 2, { hp: 50 }); await beaten(l, 'He isn’t on his own.'); await say('man: All right! It’s only a carnation! | Ладно! Всего-то гвоздика!'); } st.walkOff(n, -1, 1, 2.2); await say(`
      sveta: He’s left the carnation. | Гвоздику оставил.
      sveta: I’ll sell it. | Продам.`); } },
  { id: 'pram', at: 42, title: 'КОЛЯСКА', sub: 'The pram', pay: 0, soul: 1, need: () => S.flags.baby, open: `
      sveta: Alyosha’s sleeping in a flower box. He likes it, but people keep asking how much he is. | Алёшка в ящике из-под цветов спит. Ему нравится, но люди спрашивают, почём.
      sveta: There’s a pram at the market. German, with springs. She wants an awful lot for it. | На рынке коляска есть. Немецкая, на рессорах. Дорого просит ужасно.`, run: async () => { const n = P('lyuda', 'market', 5, 3); await go('See about the pram.', n, 3.6); out(); await say(`
      lyuda: A hundred and twenty. It’s got brakes. | Сто двадцать. Она с тормозами.
      me: That’s more than my first car. It didn’t have brakes. | Это дороже моей первой машины. Она была без тормозов.`); const c = await choose([{ icon: 'cash', title: 'Pay for it', sub: 'It’s got springs. It’s got a hood. It’s got a bell.', price: '$120', off: !can(120) }, { icon: 'hand', title: 'Tell her who it’s for', sub: 'The market knew Lyokha.' }]); if (c === 0) pay(120); else await say(`
      lyuda: Lyokha’s? Our Lyokha’s? | Лёхин? Нашего Лёхи?
      lyuda: He bought fifty-one roses off me. Take it. Take it, before I change my mind. | Он у меня пятьдесят одну розу купил. Забирай. Забирай, пока не передумала.`); await st.carry('case', 'Take the pram to Sveta.', at('flowers', 0, 1.6), { gently: 4, spilt: 'It’s a very good flower stand now.' }); await say(`
      sveta: It’s got a bell! | Со звоночком!
      sveta: He’s going to be unbearable. | Он же теперь невыносимый будет.`); } },
  { id: 'milk', at: 44, title: 'МОЛОЧНАЯ КУХНЯ', sub: 'The milk kitchen', pay: 0, soul: 1, need: () => S.flags.baby, open: `
      sveta: The milk kitchen’s open from six until half past, and I’ve got a delivery. And he’s awake. Listen. | Молочная кухня с шести до полседьмого, а у меня привоз. И он проснулся. Слышишь?
      me: I thought that was a car alarm. | Я думал, сигнализация.`, run: async () => { await black(() => { S.hour = 6.1; }); st.limit(210, 'They’ve shut the hatch. You can hear him from here.'); const n = P('doctor', 'hospital', 5, 4); await go('Get to the milk kitchen, at the hospital.', n, 3.6); out(); await say(`
      doctor: Name? | Фамилия?
      me: Mine or his? | Моя или его?
      doctor: Whoever’s crying. | Кто плачет.`); await st.carry('bag', 'Get the milk to Sveta. It’s in glass bottles.', at('flowers', 0, 1.6), { gently: 3, spilt: 'You smell like a baby.' }); st.noLimit(); await wait(1); await say(`
      sveta: Quiet. | Тихо.
      sveta: That’s the first time since June. Don’t move. Don’t even breathe. | Первый раз с июня. Не шевелись. Даже не дыши.`); } },
  { id: 'video', at: 48, title: 'КАССЕТА', sub: 'The tape', pay: 0, soul: 2, need: () => S.flags.baby, open: `
      sveta: I haven’t got a photo of him. Not one. He always had his thumb over it. | У меня ни одной его фотографии. Ни одной. Он вечно палец на объектив ставил.
      sveta: Genka from the video salon had a camera at Zina’s birthday. He says he’s taped over it. He says he doesn’t know what with. | Генка из видеосалона у Зины на дне рождения снимал. Говорит, стёр. Чем, не помнит.`, run: async () => { const g = P('genka', 'video', 5, 4); await go('Ask Genka about the tape.', g, 3.6); out(); await say(`
      genka: It’s one of these six. I lent them out. People don’t bring them back, they get into them. | Это одна из шести. Я их раздал. Люди не возвращают, привыкают.`); const l = [['estate', 'man: This one? It’s a kung-fu film. It’s got a birthday in the middle of it. I thought it was the plot. | Вот эта? Тут кунг-фу. А посередине день рождения. Я думал, так по сюжету.']]; for (const [k, s] of l) { const n = P('man', k, 5, 4); await to('One of them’s at the all-night kiosk, on the Estate.', n, s); } await st.carry('case', 'Take it to Sveta. There’s a television in the back of the stall.', at('flowers', 0, 1.6)); await say(`
      sveta: There. Stop it there. | Вот. Стой, останови.
      lyokha: Is it on? Which end do I talk to? Genka, is it on? | Включена? В какой конец говорить? Генка, она включена?
      lyokha: Happy birthday, Zina! Sveta, are you watching? I’m going to say it properly when it’s switched off. | С днём рождения, тёть Зин! Свет, ты смотришь? Я потом нормально скажу, когда выключат.
      sveta: He did, as well. | И ведь сказал.`); await wait(1.2); await say('sveta: Alyosha. Look. That’s your dad. He’s the one with his thumb in the way. | Алёшка. Смотри. Это твой папа. Вон тот, с пальцем.'); } },
  { id: 'nursery', at: 66, title: 'САДИК', sub: 'The nursery', pay: 0, soul: 1, need: () => S.flags.baby, open: `
      sveta: There’s a queue for the nursery. He’s number two hundred and eleven. He’ll be in the army by then. | В садик очередь. Он двести одиннадцатый. Он к тому времени в армии будет.
      sveta: The head says she might find a place, if somebody finds her a roof. | Заведующая сказала, место найдётся, если кто-нибудь ей крышу найдёт.
      me: I see. | Понятно.
      sveta: No. A real one. It leaks. | Да нет. Настоящую. Течёт у неё.`, run: async () => { const t = st.parkAt('truck', at('works', 12, 5), 0, '#4B6E4F'), n = P('doctor', 'flat', 6, 4, { code: 'woman' }); await st.fetch1(t, 'Get in the lorry at the factory. It’s loaded with roofing.', at('flat', 8, 10), 'Take it to the nursery, in the east of Old Town.', { r: 13, fit: 0.3 }); await to('Tell the head she’s got a roof.', n, `
      woman: You’re the one they call Krysha? | Это вас Крышей зовут?
      me: Yes. | Да.
      woman: I thought it was a nickname. | Я думала, это прозвище.
      woman: He can start on Monday. Does he bite? | С понедельника пусть приходит. Он кусается?
      me: He’s Lyokha’s. | Он Лёхин.`); } },
] };

export const MASON = { code: 'mason', name: 'Savelich', spot: ['cemetery', 6, 5], need: () => S.job > G.story.index('stone'), jobs: [
  { id: 'granite', at: 4, title: 'ГРАНИТ', sub: 'Granite', pay: 30, open: `
      mason: There’s a slab of granite for me at the railway yard. Black, Karelian, two tons. | Мне на станцию плиту привезли. Чёрный гранит, карельский, две тонны.
      mason: Drive like there’s somebody underneath it. There will be. | Вези так, будто под ней уже кто-то лежит. Потом ляжет.`, run: async () => { const t = st.parkAt('truck', at('depot', 6, 8), 0, '#C9702E'); await st.fetch1(t, 'Get in the lorry at the railway yard.', at('cemetery', 0, -9), 'Take the granite to the cemetery. Don’t crack it.', { r: 14, fit: 0.6, late: 'It’s gravel now.' }); await talk(ours(), `
      mason: Beautiful. Who’s it for, do you think? | Красота. Как думаешь, для кого?
      me: You don’t know? | А вы не знаете?
      mason: He doesn’t know yet either. | Он пока тоже не знает.`); } },
  { id: 'spelling', at: 11, title: 'ОШИБКА', sub: 'A spelling mistake', pay: 25, open: `
      mason: I’ve carved a letter wrong. In gold. On a man called the Rhino. | Я букву не ту выбил. Золотом. Человеку по кличке Носорог.
      mason: The family’s coming at four. All of them. They’re coming in jeeps. | Родня в четыре приедет. Вся. На джипах.
      mason: There’s a plate at the works that’d cover it. Hurry, or I’ll be needing the next one. | На заводе табличка есть, прикрыть. Быстрей, а то следующий камень мне понадобится.`, run: async () => { st.limit(200, 'They’ve arrived. They’ve noticed. They’re reading it out loud, slowly.'); const f = P('foreman', 'works', 4, 3); await go('Get the plate from Stepanych, at the works.', f, 3.6); out(); await say('foreman: What’s it say? Rhino, with a U? Oh, dear God. | Чего там? «Насорог»? Ой, господи.'); await st.carry('case', 'Get it back to Savelich before the family comes!', ours(), { r: 4 }); st.noLimit(); const j = G.garage.make('bobik', at('cemetery', 9, -11).x, at('cemetery', 9, -11).z, 0, '#101114'); now.bin.push({ remove: () => G.garage.remove(j) }); await talk(ours(), `
      mason: There. Stand in front of it, and look sad. | Вот. Встань перед ним и грусти.
      me: I am sad. | Мне и так грустно.
      mason: Good. That’s very good. | Хорошо. Очень хорошо.`); } },
  { id: 'flowerthief', at: 18, title: 'ЦВЕТЫ', sub: 'The same flowers', pay: 0, soul: 1, open: `
      mason: Every evening there are flowers, and every morning there aren’t. | Вечером цветы есть, а утром нету.
      mason: Somebody puts them in a car and drives off with them. Find out where they go. | Кто-то в машину грузит и увозит. Узнай, куда.`, run: async () => { await evening(21); todo('Get in a car, and wait for him by the cemetery gates.', at('cemetery', 0, -10)); await until(() => G.car && st.near(at('cemetery', 0, -8), 40)); const c = st.drives('kopeyka', [[5, 2], [4, 2], [4, 3], [3, 3], [3, 4], [2, 4], [1, 4]], 9.5, '#C2A66E'); await st.tail(c, 'That’s him. Follow him, and keep back.'); c.ai = null; c.held = false; c.vx = c.vz = 0; const n = cast('worker', { x: c.x + Math.cos(c.face) * 2, z: c.z - Math.sin(c.face) * 2 }); n.hold('bag'); await to('He’s stopped by the market. Talk to him.', n, `
      worker: They’d only freeze. Here somebody’ll give them to a girl. | Там бы замёрзли. А тут кто-нибудь девушке подарит.
      me: They’re off the graves. | Это с могил.
      worker: My wife’s in the third row. I leave hers. | У меня жена в третьем ряду. Её я не трогаю.`); const d = await choose([{ icon: 'cash', title: 'Give him fifty dollars, and an order', sub: 'He knows about flowers. Sveta needs a driver.', price: '$50', off: !can(50) }, { icon: 'fist', title: 'Make him take them back', sub: 'Every last carnation.' }]); if (d === 0) { pay(50); S.soul += 1; page('Sveta: “Your man’s come. He’s very good. He cries at the lilies.”'); } else { page('Savelich: “They’re all back. He’s put them on the wrong ones, but nobody’s complained.”'); } } },
  { id: 'pose', at: 31, title: 'ЗАКАЗ', sub: 'From life', pay: 80, name: 2, open: `
      mason: I’ve got a customer who isn’t dead. He wants it done now, while he can check it. | У меня заказчик живой. Хочет заранее, чтоб самому проверить.
      mason: He wants his Bumer on it, from the side. And I can’t draw a Bumer. I can only draw what I see. | Хочет, чтоб бумер на нём был, сбоку. А я бумер не нарисую. Я только с натуры умею.`, run: async () => { const c = st.parkAt('bumer', at('restaurant', 12, 16), 1.57, '#101114'), o = P('crimson', 'restaurant', 10, 12, { code: 'man' }); await to('Ask him for his car. He’s outside the Ural.', o, `
      man: For the stone? Take it. Get my good side. And the wheels. The wheels are German. | Для камня? Бери. Только с хорошей стороны. И диски. Диски немецкие.`); await st.fetch1(c, 'Get in the Bumer.', at('cemetery', 0, -9), 'Take it to Savelich, and don’t get mud on it.', { r: 12, fit: 0.7, late: 'He’d have to be carved with a dent.' }); await talk(ours(), `
      mason: Turn it a bit. More. Lovely. Hold it there. | Поверни чуток. Ещё. Красота. Так держи.
      me: It’s a car. | Это машина.
      mason: They all say that. And then it’s all that’s left of them. | Все так говорят. А потом от них только она и остаётся.`); } },
  { id: 'nobody', at: 47, title: 'БЕЗЫМЯННЫЙ', sub: 'Nobody’s stone', pay: 0, soul: 2, open: `
      mason: They brought one in from the station. No papers. Forty, or sixty. Nobody’s come. | С вокзала привезли одного. Без документов. То ли сорок, то ли шестьдесят. Никто не пришёл.
      mason: He gets a stick with a number on it. I’ve got a stone. Small. It was ordered, and they never paid. | Ему палку с номером положено. А у меня камень есть. Маленький. Заказали и не заплатили.
      mason: It’s the letters that cost. | Буквы денег стоят.`, run: async () => { const c = await choose([{ icon: 'cash', title: 'Pay for the letters', sub: 'Somebody ought to.', price: '$90', off: !can(90) }, { icon: 'eye', title: 'Find out who he was', sub: 'Somebody at the station must have known him.' }]); if (c === 0) { pay(90); await talk(ours(), `
      mason: What do I put? | Что писать-то?
      me: Put: he was going somewhere. | Напишите: ехал куда-то.`); } else { const n = P('lyuda', 'station', -4, 6); await to('Ask at the station.', n, `
      lyuda: Him? That was Uncle Kolya. He used to meet the trains. Every day, with a flower. | Этот? Дядя Коля это. Он поезда встречал. Каждый день, с цветочком.
      me: Who was he meeting? | А кого встречал?
      lyuda: He never said. He always said, next one. | Не говорил. Всё говорил: на следующем.`); await to('Go back to Savelich.', ours(), `
      me: Uncle Kolya. He met the trains. | Дядя Коля. Поезда встречал.
      mason: That’ll fit. That’ll fit nicely. | Влезет. Хорошо влезет.`); S.soul += 0.5; } } },
] };

export const LAW = { code: 'captain', name: 'Captain Ryabov', spot: ['militsiya', -5, 3], need: () => S.job > G.story.index('strelka'), jobs: [
  { id: 'cap', at: 6, title: 'ФУРАЖКА', sub: 'The cap', pay: 15, open: `
      captain: Dyomin. You didn’t see me, and I didn’t say this. I’ve lost my gun. | Дёмин. Ты меня не видел, я тебе не говорил. Я пистолет потерял.
      captain: And my cap. And a shoe. It was Militsiya Day. | И фуражку. И ботинок. День милиции был.
      captain: I remember the park. I remember a duck. | Помню парк. Помню утку.`, run: async () => { await st.gather(3, 'gun', at('cafe', -30, -22), 26, 'Search the park, by the pond.', (n) => page(['', 'A shoe, a left one.', 'The cap. There’s an egg in it.', 'And the gun. It’s been used to open a tin.'][n])); await to('Take it all to the captain.', ours(), `
      captain: Thank you. I owe you one. | Спасибо. С меня причитается.
      me: There was an egg in the cap. | В фуражке яйцо было.
      captain: I’d rather not know. | Не хочу знать.`); S.flags.owes = true; } },
  { id: 'petrol', at: 8, title: 'БЕНЗИН', sub: 'Petrol', pay: 5, name: 1, open: `
      captain: There’s a robbery at the bank, and we’ve got no petrol. | В банке ограбление, а у нас бензина нет.
      me: So what do you do? | И что вы делаете?
      captain: We ring them, and ask them to wait. | Звоним, просим подождать.
      captain: Slava’s got a canister. If you could. | У Славы канистра есть. Если не трудно.`, run: async () => { st.limit(260, 'They’ve gone. They left a note thanking everybody for their patience.'); const s = P('slava', 'tyres', 4, 4); await go('Get petrol from Slava, up north.', s, 3.6); out(); await say('slava: Tell him that’s the third one he owes me. And it’s for driving, not for his lighter. | Скажи, он мне уже за третью должен. И это для машины, а не для зажигалки.'); await st.carry('case', 'Take the petrol to the militsiya.', ours(), { gently: 4, spilt: 'You smell like a garage, and there’s a hole in the canister.' }); st.noLimit(); await talk(ours(), `
      captain: Right, lads! Let’s go! | Так, орлы! По коням!
      captain: Which way’s the bank? | А банк в какой стороне?`); } },
  { id: 'hisown', at: 13, title: 'УГОН', sub: 'Stolen', pay: 30, open: `
      captain: Somebody’s stolen my car. My own one. From outside the militsiya. | У меня машину угнали. Мою личную. От отделения.
      captain: I can’t report it. I’d have to report it to myself. And I know how long I take. | Заявить не могу. Себе же заявлять. А я знаю, как я работаю.`, run: async () => { const c = st.parkAt('volga', at('waste', 4, 0), 0.6, '#E8E6DE'), l = gang(at('waste', 0, 3), 3, { stand: true, looks: ['lad'], hp: 40 }); await go('Somebody’s seen a white Volga on the wasteland in the north.', l[0], 5); out(); await say(`
      lad: Whose is it, then? | А чья это?
      me: Captain Ryabov’s. | Капитана Рябова.
      lad: Oh, no. Oh, no, no, no. We’ve sold the spare wheel. | Ой нет. Ой нет-нет-нет. Мы запаску продали.`); const r = await lean(l[0], { from: 0.38, width: 0.3 }); if (r !== 'ok') { loose(l); await beaten(l, 'They’ve panicked.'); } else l.forEach((n) => { n.team = 'civ'; }); await st.fetch1(c, 'Get in the Volga.', at('militsiya', 0, 6), 'Drive it back to the captain.', { r: 9, fit: 0.4 }); await talk(ours(), `
      captain: Where’s the spare wheel? | А запаска где?
      me: Do you want to report it? | Заявление писать будете?
      captain: No. | Нет.`); } },
  { id: 'still', at: 17, title: 'САМОГОН', sub: 'The still', pay: 50, name: 2, soul: 0.5, open: `
      captain: Four people blind this month. Somebody’s making vodka out of brake fluid. | Четверо за месяц ослепли. Кто-то водку из тормозухи гонит.
      captain: It’s at the garages. I can’t send my lads. They’re customers. | В гаражах. Своих послать не могу. Они там покупатели.`, run: async () => { const l = gang(at('garage2', 0, 5), 4, { looks: ['worker', 'rival'], bat: 1, hp: 50, stand: true }), v = st.parkAt('van', at('garage2', 8, 6), 0, '#5E7FA0'); v.hp = 60; await go('Find them at the garages, in the south.', l[0], 6); out(); await say(`
      worker: Vodka? Three for the price of two, and the third’s for your eyes. | Водочки? Три по цене двух, третья для глаз.`); loose(l); await beaten(l, 'Shut them down.'); await st.wreck(v, 'There are a thousand bottles in that van. Smash it up.'); snd.play('glass'); page('Captain Ryabov: “It’s in the paper that I did it. I look very brave. I’ve cut one out for you.”'); } },
  { id: 'radar', at: 23, title: 'РАДАР', sub: 'The radar', pay: 45, open: `
      captain: They’ve sent us a radar gun. American. I don’t believe it. I pointed it at a tree, and it said forty. | Нам радар прислали. Американский. Не верю я ему. Навёл на дерево, показал сорок.
      captain: Drive down the road past the militsiya, and do a hundred. Then I’ll know. | Проедь мимо отделения, сделай сотню. Тогда буду знать.
      me: Will you fine me? | А не оштрафуешь?
      captain: I’ll try not to. It’s a habit. | Постараюсь. Привычка.`, run: async () => { let best = 0; const p = { x: 50, z: 200 }; G.lawless = true; todo('Get up to a hundred on the road south of the militsiya.', p); await until(() => { aim(p); if (!G.car) return false; const v = Math.hypot(G.car.vx, G.car.vz) * 4.6, n = Math.round(v / 5) * 5; if (st.near(p, 62) && n > best) { best = n; G.hud.job(`Get up to a hundred on the road south of the militsiya. <b>${best}</b>`); } return best >= 100; }); snd.play('good'); G.lawless = false; await go('Go and see what it said.', ours(), 5); out(); await talk(ours(), `
      captain: Forty. | Сорок.
      me: So it’s broken. | Значит, сломан.
      captain: No, no. It’s perfect. Everybody’s doing forty. There’s no crime in this town. | Нет-нет. Он отличный. Все едут сорок. Нет в городе нарушений.`); } },
  { id: 'chase', at: 34, title: 'ПОГОНЯ', sub: 'The chase', pay: 100, name: 3, open: `
      captain: There’s a colonel coming from the region, and he wants to see a chase. | Полковник из области приедет, хочет погоню посмотреть.
      me: Have you got a criminal? | А преступник есть?
      captain: I was going to ask you. | Я вот хотел тебя попросить.
      captain: One minute. And don’t get caught. My lads won’t be told. They’d act. | Одну минуту. И не попадись. Своим не скажу. Начнут играть.`, run: async () => { todo('Get in a car.', G.garage.all.find((c) => c.yours) || at('militsiya')); await until(() => !!G.car); S.heat = 3; let t = 60; const off = st.each((dt) => { if (S.heat < 2.6) S.heat = 3; t -= dt; }); let was = -1; aim(null); await until(() => { const s = Math.ceil(t); if (s !== was) { was = s; G.hud.job(`Don’t get caught. <b>0:${String(Math.max(0, s)).padStart(2, '0')}</b>`); } return t <= 0; }); off(); S.heat = 0; G.hud.job(''); snd.play('good'); page('Captain Ryabov: “The colonel’s delighted. He’s asked for your autograph. I’ve given him your signature from a statement.”'); up(2); } },
  { id: 'retire', at: 51, title: 'ПЕНСИОНЕР', sub: 'Retired', pay: 0, soul: 1, open: `
      captain: They gave me a clock. Twenty-six years, and a clock. | Часы подарили. Двадцать шесть лет, и часы.
      captain: I went fishing. I arrested a man for the wrong size of net. I’m not even in the militsiya. | Пошёл на рыбалку. Мужика задержал за ячейку. А я уже и не милиция.
      captain: There’s one file I want to give somebody. Dig it out with me. It’s in the garage, under the skis. | Есть одна папка, отдать хочу. Помоги выкопать. В гараже, под лыжами.`, run: async () => { const n = ours(); await st.ride([n], 'Take him to the garages in the south.', at('garage2', 0, 7), { r: 12, pickup: 'Get a car, and pick the captain up.', chat: `
      captain: You’re going fifty-two. | Пятьдесят два едешь.
      me: You’re retired. | Вы на пенсии.
      captain: Fifty-three. | Пятьдесят три.` }); await st.gather(3, 'case', at('garage2', 0, 6), 9, 'Look for the file.', (k) => page(['', 'Skis.', 'A pike, stuffed, with a medal on it.', 'The file. It’s tied up with a bootlace.'][k])); await talk(n, `
      captain: A girl, seven years old. Lost at the station in eighty-six. We found her. It’s the only one I ever solved. | Девочка, семь лет. Потерялась на вокзале в восемьдесят шестом. Нашли. Единственное моё раскрытое.
      captain: She wrote to me. She’s a doctor now. I wanted somebody to know. | Она мне писала. Врачом стала. Хотел, чтоб кто-то знал.`); } },
] };

export const FILMS = { code: 'genka', name: 'Genka', owner: 'video', jobs: [
  { id: 'tapes', at: 3, title: 'КАССЕТЫ', sub: 'The tapes', pay: 15, open: `
      genka: The conductor on the Moscow train’s got my tapes. New ones! They only came out in America on Friday! | У проводника московского поезда мои кассеты. Новьё! В Америке в пятницу только вышло!
      genka: He stops for two minutes. Two! | Он две минуты стоит. Две!`, run: async () => { st.limit(125, 'The train’s gone, and Hollywood’s gone with it.'); const n = P('clerk', 'station', 6, 6); await go('Get to the station before the train goes!', n, 3.6); out(); st.noLimit(); await say('clerk: Six tapes. One of them’s a wedding, but I couldn’t tell you which. | Шесть кассет. На одной свадьба, но на какой, не скажу.'); snd.play('train'); await st.carry('case', 'Take them to Genka.', at('video', 0, 1.6), { gently: 4, spilt: 'There’s tape all over the road, from here to the station.' }); await say(`
      genka: The Terminator! Finally! | «Терминатор»! Наконец-то!
      genka: No. It’s the wedding. | Нет. Это свадьба.
      genka: It’s a good wedding, though. I’ll put it on at nine. | Хотя свадьба хорошая. Поставлю на девять.`); } },
  { id: 'translator', at: 6, title: 'ПЕРЕВОДЧИК', sub: 'The translator', pay: 20, open: `
      genka: Forty people in there, and nobody’s translating! The film’s been in English for ten minutes! | Там сорок человек, а перевода нет! Фильм десять минут по-английски идёт!
      genka: Find Volodya. He does all the voices. He does them all the same. He’s by the shashlik. | Найди Володю. Он все голоса озвучивает. Все одинаково. Он у шашлычной.`, run: async () => { st.limit(200, 'They’ve started making it up themselves. It’s better.'); const n = P('drunk', 'shashlik', 5, 4); await go('Find Volodya, by the shashlik grill.', n, 3.6); out(); await say(`
      drunk: I’ve only got one language left in me, and it isn’t English. | Во мне остался один язык, и это не английский.
      me: Can you say: I’ll be back? | Сказать «я вернусь» можете?
      drunk: I’ll be back. | Я вернусь.
      me: You’ll do. | Годится.`); await st.lead(n, 'Get him to the video salon.', at('video', 0, 2), { v: 2.4, sway: 0.6, r: 5 }); st.noLimit(); await say(`
      genka: Go, go, they’re at the bit with the lorry! | Давай, давай, там уже грузовик!
      drunk: Get out of the lorry, please, citizen. | Гражданин, освободите, пожалуйста, грузовик.`); } },
  { id: 'posters', at: 10, title: 'АФИШИ', sub: 'The posters', pay: 18, open: `
      genka: I drew these myself. That’s Stallone. That’s also Stallone. | Я сам рисовал. Это Сталлоне. Это тоже Сталлоне.
      me: Why’s he got three hands? | А почему у него три руки?
      genka: One’s for the other film. | Одна от другого фильма.
      genka: Five places, before the evening show. | Пять мест, до вечернего сеанса.`, run: async () => { const k = [['square', 6, 6], ['market', 6, -3], ['gum', 8, 5], ['town', 8, 6], ['exchange', 6, 5]]; st.limit(230, 'The show’s started. There are three people in there, and two of them are asleep.'); for (const [i, [s, a, b]] of k.entries()) { await go(`Put up the posters. <b>${i + 1} of 5</b>`, at(s, a, b), 2.6, { foot: true }); G.you.play('give', 0.8); snd.play('thud'); await wait(0.8); } st.noLimit(); page('Genka: “Full house! They all want to see the man with three hands.”'); } },
  { id: 'pirates', at: 15, title: 'ПИРАТЫ', sub: 'Pirates', pay: 40, name: 1, open: `
      genka: There’s a new salon opened by the sauna. They’ve copied my tapes. | У бани новый салон открылся. Они мои кассеты переписали.
      me: Aren’t yours copies? | А твои не переписанные?
      genka: Mine are copies from Moscow. Theirs are copies of mine. You can hear me coughing on them. | Мои переписаны в Москве. А их переписаны с моих. Там слышно, как я кашляю.`, run: async () => { await evening(22); const b = st.drop('case', at('sauna', -6, 5)), l = gang(at('sauna', 0, 7), 2, { stand: true, arc: 7 }); if (!(await st.sneak(b, l, 'Get the tapes back without being seen.'))) { await say('rival: Oi! Those are licensed! | Эй! Это лицензия!'); await beaten(l, 'So much for that.'); await st.take(b, 'Get the tapes.'); } b.remove(); await st.carry('case', 'Take them to Genka.', at('video', 0, 1.6)); await say(`
      genka: These aren’t mine! These are better than mine! | Это не мои! Эти лучше моих!
      genka: You can’t hear anybody coughing at all. | Вообще никто не кашляет.`); } },
  { id: 'console', at: 21, title: 'ПРИСТАВКА', sub: 'The games console', pay: 35, open: `
      genka: The games console! They’ve nicked the console! With the tanks on it, and the plumber! | Приставка! Приставку украли! С танчиками и с водопроводчиком!
      genka: There are nineteen children in there, and they’re starting to look at each other! | Там девятнадцать детей, и они начинают смотреть друг на друга!`, run: async () => { const c = st.drives('devyatka', [[4, 3], [4, 2], [3, 2], [3, 3], [2, 3]], 13, '#1F3A5A'); c.ai.plan = null; await st.ram(c, 'He’s in the blue Devyatka. Stop him.'); const n = cast('lad', { x: c.x + Math.cos(c.face) * 1.8, z: c.z - Math.sin(c.face) * 1.8 }); await to('Get the console.', n, `
      lad: I only wanted to finish the last level. They throw you out after an hour. | Я просто последний уровень пройти хотел. Там через час выгоняют.
      me: What’s on the last level? | А что на последнем уровне?
      lad: That’s what I’m saying! | Так вот и я о том!`); await st.carry('case', 'Get the console back to Genka.', at('video', 0, 1.6), { gently: 4, spilt: 'The plumber’s dead.' }); await say(`
      genka: Children! It’s back! | Дети! Она вернулась!
      genka: Hear that? That’s the happiest sound in the world. | Слышишь? Это самый счастливый звук на свете.`); } },
  { id: 'stunt', at: 29, title: 'КАСКАДЁР', sub: 'The stuntman', pay: 0, name: 2, open: `
      genka: I’m making my own film. It’s called Roof of Death. You’re in it. | Я своё кино снимаю. Называется «Крыша смерти». Ты там играешь.
      me: Who do I play? | Кого?
      genka: A man who drives very fast and gets hit a lot. You’ll be perfect. | Мужика, который быстро ездит и которого много бьют. Тебе подойдёт.`, run: async () => { await st.wheels('Scene one: get something fast, and come to Lenin Square.', { x: -100, z: 0 }); await say('genka: Camera! Drive! | Камера! Поехал!'); await st.race([[2, 2], [3, 2], [4, 2], [4, 3], [3, 3]], 'Scene one: the chase.', { secs: 62, late: 'Cut! Too slow! It looks like a film about a man going to work.' }); const l = gang(at('square', 0, 6), 5, { looks: ['lad', 'worker'], hp: 26, hit: 4 }); await say('genka: Scene two! They’re all my cousins! Not in the face! | Сцена вторая! Это всё мои двоюродные! По лицу не бить!'); await beaten(l, 'Scene two: the fight.'); await wait(1); await say(`
      genka: Cut! Beautiful! | Стоп! Снято! Гениально!
      genka: I’ve just noticed. The lens cap’s on. | Ой. Я крышку с объектива не снял.`); } },
  { id: 'premiere', at: 49, title: 'ПРЕМЬЕРА', sub: 'The premiere', pay: 0, soul: 1, name: 2, open: `
      genka: I shot it again. The whole film. It’s on tonight, in the real cinema. It’s an hour and a half. | Я всё заново снял. Весь фильм. Сегодня показ, в настоящем кинотеатре. Полтора часа.
      genka: And I’ve invited everybody, and there’s nobody there. | Я всех пригласил, и никого нет.`, run: async () => { const l = [['vera', 'home', 6, 5, 'vera: Is there kissing? | Там целуются?'], ['teacher', 'flat', 8, 6, 'teacher: Is it about gravity? | Это про гравитацию?'], ['vovka', 'gym', -3, 6, 'vovka: Is there fighting? | Там дерутся?']]; for (const [i, [k, s, a, b, t]] of l.entries()) { const n = P(k, s, a, b); await go(`Get him an audience. <b>${i + 1} of 3</b>`, n, 3.6); out(); await say(t); await say('me: There is. Get in. Bring everybody. | Да. Садитесь. Всех зовите.'); free(n); n.keep = false; } const g = P('genka', 'restaurant', 3, 3); await black(() => { S.hour = 22; }); ['vera', 'teacher', 'vovka', 'zina'].forEach((k, i) => P(k, 'restaurant', -4 + i * 1.6, 4)); await to('It’s finished. Genka’s outside.', g, `
      genka: They clapped. They stood up. Baba Vera cried. | Хлопали. Встали. Баба Вера плакала.
      vera: He was so thin. | Он там такой худой.
      genka: That was you, Kostya. The one she cried at. | Это про тебя, Костя. Она на тебе плакала.`); } },
] };

export const PAPER = { code: 'lena', name: 'Lena', spot: ['town', 8, 4], need: () => S.job > G.story.index('fund'), jobs: [
  { id: 'film', at: 31, title: 'ФОТОПЛЁНКА', sub: 'The roll of film', pay: 20, name: 2, open: `
      lena: Lena, from the Worker. I’ve just photographed something I shouldn’t have, and there’s a car behind me. | Лена, «Рабочий». Я сфотографировала то, что не надо, и за мной машина.
      lena: Do you know how to lose a car? | Вы умеете отрываться?
      me: I’ve lost several. | Я уже несколько потерял.`, run: async () => { const n = ours(); G.after(9, () => { if (now.job && !now.stop && G.car) now.off = hunted(G.car, null, 2, { hp: 70, v: 20 }); }); await st.ride([n], 'Get her to the printing works, by the railway yard.', at('depot', 0, 5), { r: 13, pickup: 'Get a car, and tell Lena to get in.', chat: `
      lena: What do you do? | А вы кем работаете?
      me: Security. | Охрана.
      lena: Whose? | Чья?
      me: It varies. | По-разному.` }); now.off?.(); await say(`
      lena: It’s the mayor’s house. It’s got four floors, and he’s got a salary. | Это дом мэра. Четыре этажа, а у него оклад.
      lena: Do you read the paper? | Вы газеты читаете?
      me: I wrap things in it. | Заворачиваю.
      lena: Then wrap something in Thursday’s. | Тогда заверните что-нибудь в четверг.`); } },
  { id: 'round', at: 36, title: 'ТИРАЖ', sub: 'The paper round', pay: 15, soul: 0.5, open: `
      lena: The post won’t carry us. The mayor’s brother-in-law is the post. | Почта нас не возит. Почта это шурин мэра.
      lena: Five kiosks, before people go to work. | Пять ларьков, пока люди на работу не пошли.`, run: async () => { await black(() => { S.hour = 6.2; }); st.limit(290, 'They’ve all gone to work. They’ll find out about the mayor from the mayor.'); for (const [i, k] of ['zina', 'station', 'estate', 'video', 'exchange'].entries()) await st.carry('bag', `Get the papers out. <b>${i + 1} of 5</b>`, at(k, 0, 1.8), { r: 4 }); st.noLimit(); page('Lena: “Sold out by nine. Somebody bought six hundred. It was the mayor.”'); } },
  { id: 'hearts', at: 43, title: 'ЗНАКОМСТВА', sub: 'Lonely hearts', pay: 0, soul: 1.5, open: `
      lena: You see this? Man, fifty-four, own teeth. And this one. Woman, fifty-two, own flat. | Видите? Мужчина, пятьдесят четыре, свои зубы. И вот. Женщина, пятьдесят два, своя квартира.
      lena: They’ve each put an ad in every week for a year. Neither of them ever answers. They’re shy. | Год каждую неделю объявление дают. И ни один не отвечает. Стесняются.
      lena: He’s at the works. She’s at the bank. Do something. | Он на заводе. Она в банке. Сделайте что-нибудь.`, run: async () => { const a = P('worker', 'works', 4, 4), b = P('woman', 'bank', 2, 3); await st.ride([a], 'Take him to the Café Swallow.', at('cafe', 0, 7), { r: 12, pickup: 'Pick him up from the factory gates.', chat: `
      worker: Is this an arrest? | Это арест?
      me: No. | Нет.
      worker: Can I go home and put a tie on? | Можно я домой за галстуком?` }); a.mode = 'stand'; await st.ride([b], 'Take her to the Café Swallow as well.', at('cafe', 0, 7), { r: 12, pickup: 'Now pick her up from the bank.', chat: `
      woman: I ought to be counting money. | Мне деньги считать надо.
      me: They’ll keep. | Подождут.
      woman: They won’t, you know. Not these days. | Не подождут. Не те времена.` }); const c = at('cafe', 1, 5); a.x = c.x; a.z = c.z; b.x = c.x + 1.6; b.z = c.z; a.face = 1.57; b.face = -1.57; a.watch = b.watch = false; await say(`
      worker: Own teeth. | Свои зубы.
      woman: Own flat. | Своя квартира.
      worker: I saw your ad. I thought, she’s out of my league, that one. | Я видел ваше объявление. Подумал: не моего полёта женщина.
      woman: I’ve cut yours out. All fifty-two. | Я ваши вырезала. Все пятьдесят два.`); } },
  { id: 'mothers', at: 45, title: 'МАТЕРИ', sub: 'The mothers', pay: 0, soul: 2, open: `
      lena: There are three women on the steps of the town hall. They’ve been there since yesterday. | На ступеньках горсовета три женщины. Со вчерашнего дня.
      lena: Their boys are down there, in the south. Nobody’ll tell them where. So they’re going to go and look. | Сыновья их там, на юге. Где, никто не говорит. Так они сами искать поедут.
      lena: They’ve got one ticket between them. | У них один билет на троих.`, run: async () => { const l = [P('babushka', 'town', -3, 3), P('woman', 'town', -1.6, 3.4)]; await st.ride(l, 'Take them to the station.', at('station', 0, 5), { r: 14, pickup: 'Pick them up from the town hall.', chat: `
      woman: They sent me a form. It says, whereabouts not established. | Мне бумагу прислали. Написано: местонахождение не установлено.
      babushka: Mine’s got a birthmark. Here. I’ll know him anywhere. | У моего родинка. Вот тут. Я его где хочешь узнаю.
      woman: What do we take them, do you think? Socks? | Как думаете, что им везти? Носки?
      babushka: Socks. And onions. | Носки. И лук.` }); const c = await choose([{ icon: 'cash', title: 'Buy the other tickets', sub: 'And something for the road.', price: '$150', off: !can(150) }, { icon: 'hand', title: 'Talk to the conductor', sub: 'He’s got a son as well. Everybody has.' }]); if (c === 0) pay(150); else { const n = P('clerk', 'station', 6, 6); await to('Have a word with the conductor.', n, `
      clerk: No ticket, no train. | Нет билета, нет поезда.
      me: They’re going to look for their sons. | Они сыновей искать едут.
      clerk: Coach four. It’s mine. There’s tea. | Четвёртый вагон. Мой. Чай есть.`); } snd.play('train'); page('Lena, in the spring: “Two of the three found them. I’m not going to print it. I just wanted you to know.”'); } },
  { id: 'mayor', at: 55, title: 'ИНТЕРВЬЮ', sub: 'The interview', pay: 60, name: 3, open: `
      lena: I’ve been trying to interview the mayor for two years. He never stops his car. | Я два года пытаюсь у мэра интервью взять. Он машину не останавливает.
      me: You want me to ask him to stop? | Мне его попросить остановиться?
      lena: Ask him firmly. | Настойчиво попросите.`, run: async () => { const c = st.drives('volga', [[3, 2], [2, 2], [2, 3], [3, 3], [4, 3], [4, 4], [3, 4], [2, 4]], 12, '#17181B'); c.ai.plan = null; await st.ram(c, 'The mayor’s in the black Volga. Stop it.'); const n = cast('director', { x: c.x + Math.cos(c.face) * 1.8, z: c.z - Math.sin(c.face) * 1.8 }, { code: 'clerk' }), L = cast('lena', { x: c.x + Math.cos(c.face) * 3.4, z: c.z - Math.sin(c.face) * 3.4 }); void L; await go('Lena’s got her tape recorder out.', n, 3.6); out(); await say(`
      clerk: This is an attempt on my life! | Это покушение!
      lena: It’s an interview. Where did the money for the hospital go? | Это интервью. Куда делись деньги на больницу?
      clerk: Which money? | Какие деньги?
      lena: Thank you. That’s the headline. | Спасибо. Это заголовок.`); } },
  { id: 'denial', at: 60, title: 'ОПРОВЕРЖЕНИЕ', sub: 'A correction', pay: 40, name: 2, open: `
      lena: A reader’s coming to complain. He’s bringing five friends and a can of paint. | Читатель придёт жаловаться. С ним пятеро друзей и банка краски.
      lena: We wrote that his meat was horse. | Мы написали, что у него мясо конское.
      me: Was it? | А оно конское?
      lena: No. That’s what he’s complaining about. It was worse. | Нет. Он на это и жалуется. Оно хуже.`, run: async () => { const n = ours(); await st.hold({ x: n.x, z: n.z }, [{ n: 2 }, { n: 4, bat: 2, hp: 50 }], 'Stay with Lena.'); await talk(n, `
      lena: He’s dropped his letter. It’s got eleven mistakes in it. | Письмо обронил. Одиннадцать ошибок.
      lena: We’ll print it. People like a letters page. | Напечатаем. Люди любят письма читателей.`); } },
] };

export const GRILL = { code: 'gia', name: 'Gia', owner: 'shashlik', jobs: [
  { id: 'meat', at: 4, title: 'МЯСО', sub: 'The meat', pay: 20, open: `
      gia: Kostya, dear man! I have a problem, and the problem is forty kilos of lamb. | Костя, дорогой! У меня проблема, и эта проблема сорок кило баранины.
      gia: It’s in a van at the garages, in the sun. In one hour it’s lamb. In two hours it’s an enemy. | В гаражах, в фургоне, на солнце. Через час это баранина. Через два это враг.`, run: async () => { const v = st.parkAt('van', at('garage', 8, 6), 0, '#B9B4A2'); st.limit(170, 'It’s walked home by itself.'); await st.fetch1(v, 'Get in the van at the garages, up north.', at('shashlik', 0, 7), 'Get the meat to Gia before it turns.', { r: 11, fit: 0.2 }); st.noLimit(); await say(`
      gia: Smell! No, don’t smell. Look! | Понюхай! Нет, не нюхай. Смотри!
      gia: Sit. Eat. Nobody has ever left here thin. | Садись. Кушай. От меня худым ещё никто не уходил.`); S.hp = Math.max(S.hp, 100); } },
  { id: 'wood', at: 9, title: 'ДРОВА', sub: 'Firewood', pay: 12, open: `
      gia: For shashlik you need vine. We have no vine. We have the station. | Для шашлыка лоза нужна. Лозы нет. Есть вокзал.
      gia: They throw out fruit crates. Apricot! From home! You burn it, and I close my eyes, and I’m on my grandmother’s balcony. | Там ящики из-под фруктов выбрасывают. Абрикос! Из дома! Горит, я глаза закрываю, и я у бабушки на балконе.`, run: async () => { await st.gather(5, 'case', at('station', -4, 10), 18, 'Collect the fruit crates by the station.'); await go('Take them to Gia.', at('shashlik'), 4); await say(`
      gia: One minute. Don’t talk to me. | Минуту. Не говори со мной.
      gia: She’s shouting at my grandfather. He’s in the fig tree. | Она на деда кричит. Он на инжире сидит.
      gia: All right. How many skewers? | Ладно. Сколько палочек?`); S.hp = Math.max(S.hp, 100); } },
  { id: 'newcomers', at: 14, title: 'НЕ НАШИ', sub: 'Not from here', pay: 0, soul: 1.5, name: 2, open: `
      gia: There are some young men. Every night they ask me where I’m from. | Тут молодые люди ходят. Каждый вечер спрашивают, откуда я.
      gia: I tell them, from Lenin Street. Twenty-two years. I’ve buried a wife here. They say, no, but where are you from? | Говорю: с улицы Ленина. Двадцать два года. Я тут жену похоронил. А они: нет, а откуда ты?
      gia: Tonight they said they’d bring petrol. | Сегодня сказали, бензин принесут.`, run: async () => { await evening(22); const p = at('shashlik', 0, 8), l = gang(p, 5, { stand: true, looks: ['lad', 'rival'], hp: 42, bat: 2 }); await go('Wait with Gia.', at('shashlik', 0, 2), 4); out(); await say(`
      lad: Move, mate. This isn’t about you. He’s not one of us. | Отойди, братан. Это не про тебя. Он не наш.
      me: He fed me when I had no money. Did you? | Он меня кормил, когда у меня денег не было. А ты?`); loose(l); await beaten(l, 'They’ve brought petrol.'); await say(`
      gia: Kostya. You’ve got blood on your sleeve. | Костя. У тебя кровь на рукаве.
      me: Where am I from, Gia? | Гия, а я откуда?
      gia: From here. Unfortunately. | Отсюда. К сожалению.`); } },
  { id: 'wedding', at: 19, title: 'СВАДЬБА', sub: 'The wedding', pay: 50, open: `
      gia: My niece is getting married! And the first car in the procession has broken down! | Племянница замуж выходит! А первая машина в кортеже сломалась!
      gia: You go first. You go slowly, you go past everybody, and you sound the horn! The whole town must know! | Ты первый поедешь. Медленно, мимо всех, и сигналишь! Чтоб весь город знал!`, run: async () => { const N = [[3, 3], [3, 2], [2, 2], [2, 3], [3, 3], [4, 3]].map(st.spotOf); await st.wheels('Get in a car, and come to the crossroads by the grill.', N[0], 13); const kin = [0, 1].map((i) => { const y = G.car, c = G.garage.make(i ? 'volga' : 'devyatka', y.x - Math.sin(y.face) * (9 + i * 8), y.z - Math.cos(y.face) * (9 + i * 8), y.face, i ? '#E8E6DE' : '#DAD8D0'); c.lent = true; c.held = true; now.bin.push({ remove: () => { c.lent = false; c.held = false; } }); return c; }); const trail = []; st.each(() => { if (!G.car) return; const e = trail[trail.length - 1]; if (!e || far(e.x, e.z, G.car.x, G.car.z) > 2) trail.push({ x: G.car.x, z: G.car.z }); if (trail.length > 40) trail.shift(); kin.forEach((c, i) => { const t = trail[Math.max(0, trail.length - 5 - i * 5)]; const d = far(c.x, c.z, t.x, t.z); G.garage.steerTo(c, t.x, t.z, d < 3 ? 0 : Math.min(16, d * 1.4)); if (rnd() < G.dt * 0.4) snd.play('horn', far(c.x, c.z, G.car.x, G.car.z)); }); }); for (let i = 1; i < N.length; i++) { todo(`Lead the wedding round town, and sound your horn at every corner. <b>${i} of ${N.length - 1}</b>`, N[i]); await until(() => { aim(N[i]); return st.near(N[i], 22) && (G.mods.input.held('horn') || G.mods.input.held('hit') || (G.honked && G.time - G.honked < 0.4)); }); snd.play('good'); } await go('Take them to the grill.', at('shashlik', 0, 7), 9); out(); await say(`
      gia: Did you hear it? Did you hear them on the balconies? | Слышал? Слышал, как с балконов кричали?
      gia: They were shouting for you to be quiet! It’s beautiful! | Они кричали, чтоб ты заткнулся! Красота!`); } },
  { id: 'toastmaster', at: 27, title: 'ТАМАДА', sub: 'The toastmaster', pay: 0, soul: 0.5, name: 2, open: `
      gia: My uncle Vakhtang is here from Kutaisi. He says there isn’t a man in this town who can drink sitting up. | Дядя Вахтанг из Кутаиси приехал. Говорит, в этом городе никто пить сидя не умеет.
      gia: Four toasts, Kostya. For the honour of the Urals. | Четыре тоста, Костя. За честь Урала.`, run: async () => { await go('Sit down at Gia’s table.', at('shashlik', 0, 2), 3); const n = await toasts({ guests: ['gia', 'man', 'worker'], n: 4, lines: [[1, 'man: A toast is a story with a glass at the end of it. This one is about a mountain. | Тост это рассказ, у которого в конце стакан. Этот про гору.'], [0, 'gia: To the mountain! | За гору!'], [1, 'man: The mountain had a son, and he went away to the city. | И был у горы сын, и ушёл он в город.'], [0, 'gia: Uncle, you’re crying. | Дядя, ты плачешь.']] }); if (now.stop) return; if (n < 3) flop('You’re under the table. Uncle Vakhtang’s put his coat over you.'); else page('Gia: “He says you may marry anyone in the family. He’s sent a list.”'); } },
  { id: 'recipe', at: 38, title: 'РЕЦЕПТ', sub: 'The recipe', pay: 45, open: `
      gia: The café has shashlik on the menu. My shashlik. With my grandmother’s marinade. | В кафе шашлык в меню. Мой шашлык. С маринадом моей бабушки.
      gia: They took the notebook. It isn’t only the recipe. She wrote on the back of it who she loved. | Они тетрадку взяли. Там не только рецепт. Она на обороте писала, кого любила.`, run: async () => { await evening(22); const b = st.drop('case', at('cafe', -6, 4)), l = gang(at('cafe', 2, 6), 2, { stand: true, arc: 8, looks: ['worker'] }); if (!(await st.sneak(b, l, 'Get the notebook from the Café Swallow without being seen.'))) { await say('worker: Thief! He’s after the marinade! | Вор! За маринадом пришёл!'); await beaten(l, 'The kitchen’s coming out.'); await st.take(b, 'Get the notebook.'); } b.remove(); await st.carry('case', 'Take it to Gia.', at('shashlik', 0, 1.6)); await say(`
      me: So who did she love? | Так кого она любила?
      gia: A geologist. He came through in nineteen thirty-one. | Геолога. Он в тридцать первом проезжал.
      gia: Grandfather knew. He put more onion in. | Дед знал. Он лука больше клал.`); } },
] };

export const MUM = { code: 'mum', name: 'Mum', spot: ['home', -4.4, 3], need: () => S.job > G.story.index('home'), jobs: [
  { id: 'jam', at: 1, title: 'ВАРЕНЬЕ', sub: 'Jam', pay: 0, soul: 0.5, open: `
      mum: Take this to your aunt Tamara, in the south flats. It’s raspberry. She’s got a chest. | Отвези тёте Тамаре, в южные дома. Малина. У неё грудь.
      mum: And don’t run with it. You ran with it in nineteen eighty-one. | И не беги с ним. Ты в восемьдесят первом бежал.`, run: async () => { const n = P('lyuda', 'flat', 6, 5, { code: 'woman' }); await st.carry('bag', 'Take the jam to your aunt. In one piece.', n, { gently: 2, r: 3.6, spilt: 'It’s nineteen eighty-one all over again.' }); await say(`
      woman: Kostya! You’ve grown! | Костя! Как вырос!
      me: I’m twenty, Aunt Toma. | Мне двадцать, тёть Том.
      woman: That’s what I’m saying. Wait, I’ve got something for your mum. | Вот и я говорю. Погоди, я матери кое-что передам.
      woman: It’s jam. | Варенье.`); } },
  { id: 'choir', at: 13, title: 'ХОР', sub: 'The choir', pay: 0, soul: 1, open: `
      mum: We’re singing at the hospital today, for the patients. The bus never came. | Мы сегодня в больнице поём, для больных. А автобус не пришёл.
      mum: There are nine of us, and an accordion. | Нас девять. И баян.`, run: async () => { const b = st.parkAt('bus', at('home', 14, 17), 1.57, '#DAD3BD'), q = [0, 1, 2, 3, 4].map((i) => P(i % 2 ? 'babushka' : 'woman', 'home', -2 + i * 1.4, 7 + (i % 2), { code: null })); todo('Get in the bus.', b); await until(() => { aim(b); return G.car === b; }); for (const n of q) { n.remove(); snd.play('step'); await wait(0.15); } ours().body.visible = true; const p = at('hospital', 0, 7); todo('Take the choir to the hospital.', p); G.after(2, () => now.job && chat(`
      klava: Not that one, Nina, it’s too sad. | Не эту, Нин, она грустная.
      mum: They’re all sad. | Они все грустные.
      klava: Then the quick sad one. | Тогда грустную, но быструю.`)); await until(() => { aim(p); if (b.hp <= 0) flop('The bus is on its side, and the accordion’s still playing.'); return G.car === b && st.near(p, 17) && Math.hypot(b.vx, b.vz) < 1.6; }); out(); await black(() => { S.hour = Math.min(21, S.hour + 1.5); }); const d = P('doctor', 'hospital', 1.4, 0); await to('See how it went.', d, `
      doctor: Two of them got up and danced. One of them was in traction. | Двое встали и плясали. Один был на вытяжке.
      doctor: Could you not come again for a while? | Вы не могли бы пока больше не приезжать?`); } },
  { id: 'medicine', at: 21, title: 'ЛЕКАРСТВО', sub: 'The medicine', pay: 0, soul: 1.5, open: `
      mum: It’s Galya from the third floor. It’s her heart. She needs this one, here, it’s on the paper. | Галя с третьего этажа. Сердце. Ей вот это надо, на бумажке написано.
      mum: The hospital hasn’t got it. But everybody knows somebody who’s got it. | В больнице нет. Но все знают кого-то, у кого есть.`, run: async () => { st.limit(260, 'The ambulance got here first. It had no petrol, so they pushed it. She’s all right. You’ll hear about it for years.'); const a = P('doctor', 'hospital', 4, 3), b = P('man', 'market', -5, 3), c = P('lyuda', 'station', -5, 5); await go('Try the hospital first.', a, 3.6); out(); await say('doctor: We’ve got bandages and advice. Try the man with the pills at the market. | У нас бинты и советы. Спросите мужика с таблетками, на рынке.'); await go('The man with the pills, at the market.', b, 3.6); out(); await say('man: Sold the last one to the pie lady at the station. She’s got a mother-in-law. | Последнюю пирожнице на вокзале продал. У неё свекровь.'); await go('The pie lady, at the station.', c, 3.6); out(); await say(`
      lyuda: It’s for my mother-in-law. She’s been dying since nineteen seventy-four. | Это свекрови. Она с семьдесят четвёртого года умирает.
      lyuda: Take it. She’ll be livid. It’ll do her good. | Берите. Она взбесится. Ей полезно.`); await go('Get it back to Mum!', ours(), 4); st.noLimit(); out(); await say(`
      mum: She’s pink again. She’s asking who you are. | Порозовела. Спрашивает, кто ты такой.
      mum: I said, that’s mine. | Я сказала: мой.`); } },
  { id: 'coat', at: 32, title: 'ПАЛЬТО', sub: 'Dad’s coat', pay: 0, soul: 1.5, open: `
      mum: I did something silly. In the spring, when it was bad. I sold your dad’s coat. | Я глупость сделала. Весной, когда плохо было. Отцовское пальто продала.
      mum: I saw it yesterday. On a man, at the market. He’d done the buttons up wrong. | Вчера его видела. На мужчине, на рынке. Пуговицы не так застёгнуты.`, run: async () => { const L = [['clerk', -8, 3], ['man', -3, 2.4], ['worker', 3, 4], ['drunk', 8, 3]].map(([k, x, z]) => P(k, 'market', x, z)); const n = await st.find(L, L[1], 'Ask round the market for a man in a dark coat with the buttons done up wrong.', at('market')); await say(`
      man: This? I bought it. It’s a good coat. There’s a pencil in the pocket. | Это? Купил. Хорошее пальто. В кармане карандаш.
      me: It’s my father’s. He used it to count lorries. | Это отца моего. Он им машины считал.
      man: What? | Что?`); const c = await choose([{ icon: 'cash', title: 'Buy it back', sub: 'And buy him another one.', price: '$70', off: !can(70) }, { icon: 'swap', title: 'Swap it for yours', sub: 'It’s cold, but you’ve got a car.' }]); if (c === 0) pay(70); await st.carry('bag', 'Take it home to Mum.', ours()); await talk(ours(), `
      mum: The pencil’s still there. | И карандаш на месте.
      mum: I’m not going to cry. I’ve got soup on. | Я плакать не буду. У меня суп на плите.`); } },
  { id: 'pies', at: 56, title: 'ПИРОГИ', sub: 'Pies', pay: 0, soul: 1, open: `
      mum: These are for your friends. They’re all skin and bone, the lot of them. | Это друзьям твоим. Кожа да кости, все до одного.
      me: Tolik weighs a hundred and forty kilos, Mum. | Мам, Толик сто сорок кило весит.
      mum: It’s all nerves. Take them while they’re hot. | Это нервное. Вези, пока горячие.`, run: async () => { st.limit(230, 'They’re cold. She’ll know. She always knows.'); const l = [['tolik', 'gym', 3, 4, 'tolik: Cabbage. | С капустой.'], ['zina', 'zina', 1.5, -0.5, 'zina: Tell her they’re better than mine. No, don’t tell her. | Скажи ей, что лучше моих. Нет, не говори.'], ['sveta', 'flowers', 1.5, -0.5, 'sveta: He ate the paper as well. | Он и бумажку съел.']]; for (const [i, [k, s, a, b, t]] of l.entries()) { const n = st.who(k) && k !== 'tolik' ? st.who(k) : P(k, s, a, b); await st.carry('bag', `Deliver Mum’s pies while they’re hot. <b>${i + 1} of 3</b>`, at(s, a > 2 ? 2 : 0, 2), { r: 4.4 }); void n; await say(t); } st.noLimit(); await go('Take Mum her dish back.', ours(), 3.6); await say(`
      mum: Did they like them? | Понравилось?
      me: Tolik said a word. | Толик слово сказал.
      mum: Which word? | Какое?
      me: Cabbage. | «С капустой».`); } },
] };

export const FOUNTAIN = { code: 'misha', name: 'Misha', spot: ['fountain', 6, 2], jobs: [
  { id: 'home', at: 1, title: 'ДОМОЙ', sub: 'Going home', pay: 0, soul: 0.5, open: `
      misha: Young man. I live somewhere. | Молодой человек. Я где-то живу.
      misha: There’s a tree. There’s a door. Behind the door there’s a woman who’s right about everything. | Там дерево. Там дверь. А за дверью женщина, которая во всём права.`, run: async () => { const n = ours(), stops = [['home', 'misha: No. That’s a different tree. | Нет. Это другое дерево.'], ['video', 'misha: No. It’s the right tree, but the wrong woman. | Нет. Дерево то, а женщина не та.'], ['flat', 'misha: That’s it. I can hear her being right. | Вот. Слышу. Она там права.']]; for (const [i, [k, s]] of stops.entries()) { await st.ride([n], ['He thinks it’s this way. Try Old Town.', 'Try the east side.', 'Try the south flats.'][i], at(k, 0, 9), { r: 13, pickup: 'Get a car, and get Misha into it.', chat: ['misha: Consider the ice. It’s water that has made up its mind. | Возьмём лёд. Это вода, которая приняла решение.', 'misha: We’ve been past this. Or it’s been past us. | Мы это уже проезжали. Или оно нас.', 'misha: Do you know what the trouble with a circle is? | Знаете, в чём беда круга?'][i] }); await say(s); } } },
  { id: 'bottles', at: 5, title: 'БУТЫЛКИ', sub: 'Empties', pay: 0, soul: 0.5, open: `
      misha: They give you money for the empties. It’s the only honest economy left. You bring nothing, and they pay you for it. | За пустые бутылки дают деньги. Последняя честная экономика. Приносишь пустоту, а тебе платят.
      misha: I had ten. I set them out to think about them, and they’ve gone. | У меня десять было. Я их расставил, чтоб подумать, а они разошлись.`, run: async () => { await st.gather(8, 'bottle', at('fountain', 0, 4), 20, 'Find Misha’s bottles.'); await talk(ours(), `
      misha: Eight. Two of them have gone out into the world. | Восемь. Две ушли в мир.
      misha: Here’s your half. It’s four hundred roubles. By the time you’ve counted it, it’s three hundred. | Вот ваша половина. Четыреста рублей. Пока сосчитаете, будет триста.`); G.gain(2); } },
  { id: 'hat', at: 16, title: 'ШЛЯПА', sub: 'The hat', pay: 0, soul: 0.5, open: `
      misha: A gust of wind has taken my hat. I bear it no grudge. But my notes were inside. | Порыв ветра унёс мою шляпу. Я не в обиде. Но в ней были записи.
      misha: A lad’s put it on. He’s running about being me. | Её какой-то парень надел. Бегает теперь, изображает меня.`, run: async () => { const n = P('lad', 'fountain', 14, 6); await st.chase(n, 'Get Misha’s hat back.', { v: 5.4 }); await say(`
      lad: There’s writing in it! It says: if you’re reading this, you’re wearing my hat! | Тут написано! «Если вы это читаете, на вас моя шляпа!»`); free(n); await to('Take it back to Misha.', ours(), `
      misha: Thank you. Do you know what else it says? | Благодарю. Знаете, что там ещё написано?
      me: What? | Что?
      misha: Buy bread. That was in nineteen eighty-eight. | «Купить хлеба». Это восемьдесят восьмой год.`); } },
  { id: 'lecture', at: 63, title: 'ЛЕКЦИЯ', sub: 'The lecture', pay: 0, soul: 2, name: 2, open: `
      misha: I’ve been asked to give a lecture. At the town hall. A real one, with a glass of water. | Меня попросили прочесть лекцию. В горсовете. Настоящую, со стаканом воды.
      me: You? | Вас?
      misha: I had a chair of philosophy, young man. They took away the department, and then they took away the chair. | У меня была кафедра философии. Сначала отняли факультет, а потом и стул.
      misha: It’s at seven. I’m not entirely vertical. | В семь. А я не вполне вертикален.`, run: async () => { S.hour = 17; st.limit(280, 'He gave the lecture at the fountain instead. Four people came, and two of them were pigeons.'); const n = ours(); await st.ride([n], 'Take him to the bathhouse first.', at('sauna', 0, 6), { r: 11, pickup: 'Get a car, and get Misha into it.', chat: 'misha: What if they don’t come? What if they do? | А если никто не придёт? А если придут?' }); await black(() => { }); n.sway = 0; await say('misha: I can feel my own edges. I haven’t felt those since eighty-nine. | Я чувствую свои края. С восемьдесят девятого не чувствовал.'); await st.ride([n], 'Now the town hall, before seven!', at('town', 0, 14), { r: 14, pickup: 'Back in the car.', chat: 'misha: What do I tell them? | Что же им сказать?\nme: What you tell the fountain. | То же, что фонтану.' }); st.noLimit(); const L = ['teacher', 'lena', 'vera', 'klava', 'genka'].map((k, i) => P(k, 'town', -4 + i * 1.7, 5 + (i % 2))); L.forEach((q) => { q.face = Math.PI; q.watch = false; }); n.x = at('town', 0, 1.4).x; n.z = at('town', 0, 1.4).z; n.face = 0; await say(`
      misha: Good evening. For ten years people have been asking me the same question. What’s going to happen? | Добрый вечер. Десять лет меня спрашивают одно и то же. Что будет?
      misha: I don’t know. But I’ve noticed something. Everybody who asked came back the next day and asked again. | Не знаю. Но я кое-что заметил. Каждый, кто спрашивал, на другой день приходил и спрашивал снова.
      misha: That is what happened. | Вот это и было.
      klava: Is he drunk? | Он пьяный?
      teacher: No. That’s the terrible thing. | Нет. В том-то и ужас.`); } },
] };

export const CENTRE = { code: 'tyoma', name: 'Tyoma', spot: ['restaurant', -7, 5], need: () => S.job > G.story.index('strelka'), jobs: [
  { id: 'parcel', at: 7, title: 'ПОСЫЛКА', sub: 'The parcel', pay: 70, name: 2, open: `
      tyoma: The old man’s asking. It’s a parcel for the militsiya. You don’t open it, you don’t shake it, you don’t ask. | Старик просит. Посылка в милицию. Не открывать, не трясти, не спрашивать.
      me: What is it? | А что там?
      tyoma: What did I just say? | Я чё только что сказал?`, run: async () => { let open = false; const p = at('militsiya', -5, 3), c0 = await choose([{ icon: 'bag', title: 'Take it as it is', sub: 'You weren’t asked to think.' }, { icon: 'eye', title: 'Have a look inside', sub: 'Just the corner.' }]); open = c0 === 1; if (open) page('It’s a cake. It says: “Happy birthday to our dear captain”. There’s a watch in the cream.'); await st.carry('case', 'Take the parcel to the militsiya.', p, { gently: 3, r: 4, spilt: 'It’s leaking. It’s cream.' }); const n = G.folk.find((q) => q.code === 'captain' && !q.gone) || P('captain', 'militsiya', -5, 3); await go('Give it to the captain.', n, 3.4); await say(open ? `
      captain: Somebody’s had their finger in this. | Сюда кто-то пальцем лазил.
      me: It was like that. | Так и было.` : `
      captain: You didn’t look? | И не посмотрел?
      me: No. | Нет.
      captain: You’ll go a long way. Or you won’t. It’s one or the other. | Далеко пойдёшь. Или не пойдёшь. Одно из двух.`); } },
  { id: 'pot', at: 12, title: 'ОБЩАК', sub: 'The pot', pay: 0, soul: 1.5, open: `
      tyoma: It’s from the pot. For the mothers. Lads inside, lads underground. Three envelopes. | Из общака. Матерям. Кто сидит, кто лежит. Три конверта.
      tyoma: Everybody else we sent took one for himself. | Все, кого посылали, один себе брали.`, run: async () => { const l = [['home', 'babushka: He’s eating properly in there, is he? You’d tell me. | Он там кушает? Ты бы сказал.'], ['estate', 'woman: Tell them I don’t want it. No. Give it here. I’ve got his boy. | Скажи им, мне не надо. Нет. Давай. У меня его сын.'], ['flat', 'babushka: Every month you bring me money. Nobody’s ever brought me him. | Каждый месяц деньги несёте. А его никто не принёс.']]; let kept = false; for (const [i, [k, s]] of l.entries()) { const n = P(s.split(':')[0], k, 6, 4); await go(`Take the envelopes to the mothers. <b>${i + 1} of 3</b>`, n, 3.6); out(); G.you.play('give', 0.8); await say(s); free(n); if (i === 1) { kept = (await choose([{ icon: 'hand', title: 'Go on to the third', sub: 'It’s in the south flats.' }, { icon: 'cash', title: 'Keep the last one', sub: 'They expect you to.', price: '$150' }])) === 1; if (kept) { G.gain(150, true); S.soul -= 3; break; } } } await to('Go back to Tyoma.', ours(), kept ? 'tyoma: Two? Yeah. That’s what I said to the old man. Two. | Два? Ну да. Я старику так и сказал. Два.' : `
      tyoma: All three? | Все три?
      tyoma: I’ve lost a bet. | Я поспорил и проиграл.`); if (!kept) up(4); } },
  { id: 'ambush', at: 25, title: 'ЗАСАДА', sub: 'The ambush', pay: 180, name: 4, open: `
      tyoma: Lads from Tagil are coming to talk about the market tonight. They want somebody neutral to stand in the middle. | Тагильские сегодня за рынок приедут тереть. Нужен кто-то нейтральный, посередине встать.
      me: Why me? | Почему я?
      tyoma: Nobody knows whose you are. | Никто не знает, чей ты.`, run: async () => { await evening(22); const w = at('waste2'), a = gang({ x: w.x - 5, z: w.z - 3, face: 1.57 }, 3, { stand: true, hp: 46 }), b = gang({ x: w.x + 5, z: w.z - 3, face: -1.57 }, 3, { stand: true, hp: 46, bat: 1 }); await go('Stand in the middle.', { x: w.x, z: w.z - 3 }, 3, { foot: true }); await say(`
      rival: Is this the neutral one? | Это который нейтральный?
      me: I’m the one in the middle. | Я который посередине.
      rival: The old man’s sent you here to get shot, son. It saves him a bullet. | Старик тебя сюда под пули послал, сынок. Ему патрон экономия.`); snd.play('skid'); const c = await choose([{ icon: 'fist', title: 'Fight your way out', sub: 'There are six of them, and one of you.' }, { icon: 'eye', title: 'Tell them all who sent you', sub: 'Both lots. Out loud.' }]); if (c === 1) { const r = await lean(b[0], { from: 0.56, width: 0.2, shake: 0.9 }); if (r === 'ok') { await say('rival: He’s played the lot of us. Go home, neutral. We’ll have a word with the old man. | Он нас всех развёл. Иди домой, нейтральный. А мы со стариком поговорим.'); [...a, ...b].forEach((n) => { n.team = 'civ'; st.walkOff(n, n.x > w.x ? 1 : -1, 0.4); }); S.nerve = Math.min(10, S.nerve + 0.4); return; } } loose([...a, ...b]); await beaten([...a, ...b], 'Get out of the middle.'); } },
  { id: 'pond', at: 38, title: 'БУМЕР В ПРУДУ', sub: 'The Bumer in the pond', pay: 0, name: 6, soul: -0.2, open: `
      tyoma: I’m leaving. I’ve got a cousin in Tyumen who breeds rabbits. | Я ухожу. У меня брат двоюродный в Тюмени, кроликов разводит.
      tyoma: Before I go. You know the old man’s Bumer? The one nobody’s allowed to lean on? | Но напоследок. Знаешь бумер старика? На который даже облокачиваться нельзя?
      me: Yes. | Знаю.
      tyoma: The keys are in it. And there’s a pond in the park. | Ключи в нём. А в парке пруд.`, run: async () => { const c = st.parkAt('bumer', at('casino', 12, 14), 1.57, '#101114'), l = gang(at('casino', 8, 12), 2, { stand: true, hp: 54 }); if (!(await st.sneak(c, l, 'Get to Viktor Palych’s Bumer without his men seeing you.'))) { await say('rival: Hey! That’s HIS! | Эй! Это ЕГО!'); } todo('Get in.', c); await until(() => { aim(c); return G.car === c; }); const off = hunted(c, null, 1, { v: 22 }), p = at('cafe', -36, -29); todo('Put it in the pond, in the park in the south.', p); await until(() => { aim(p); if (c.hp <= 0) flop('It’s on fire. That’s quite good as well, but it isn’t what he asked for.'); return G.car === c && st.near(p, 24); }); off(); out(); for (let i = 0; i < 6; i++) G.after(i * 0.12, () => { G.look.burst(c.x + rnd(-2, 2), 0.4, c.z + rnd(-2, 2), { n: 12, col: '#CFE0E8', v: 3, up: 6, g: 12, life: 0.9, size: 0.3 }); snd.play('crunch'); }); snd.play('thud'); await black(() => { G.garage.remove(c); }); const t = P('tyoma', 'cafe', 4, 5); await to('Tyoma’s watched the whole thing.', t, `
      tyoma: It floated for a second. Did you see? It was thinking about it. | Он секунду плыл. Видел? Он думал.
      tyoma: That’s the best thing I’ve done in six years. | Это лучшее, что я сделал за шесть лет.
      tyoma: Do you like rabbits? | Ты кроликов любишь?`); page(`They dredged it a week later. There was a carp in the glove box, and ${dollars(400)} in the door.`); G.gain(400, true); } },
] };

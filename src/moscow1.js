// Part two, act one: The Page. Moscow, October 2000. His father was on his way here with the evidence, on a Monday, to see somebody. This is who.
// It follows on from every ending there is, because nobody in Moscow has heard of any of them. The offices, firms and people are all made up.
import { S, far, rnd, cap } from './state.js';
import { step, Npc } from './crowd.js';
import * as st from './stage.js';
import { at, cast, chase, chat, choose, clue, evening, go, leg, morning, now, parkAt, ride, shot, talk, tail, todo, until, wait, beaten, gang, ram, wheels, trip, soon, black } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
let G; export const init = (g) => (G = g);
const spot = (id) => G.city.spots[id];
// The nearest bit of kerb to somewhere, the right way round
const kerb = (p) => { const s = G.city.street(p), [x, z, ux, uz] = G.city.along(s.e, s.s), o = s.e.h - 1.25, side = (p.x - x) * -uz + (p.z - z) * ux > 0 ? 1 : -1; return { x: x - uz * o * side, z: z + ux * o * side, face: Math.atan2(ux * side, uz * side) }; };
// Things to say about what you're driving past, one at a time, when you get to it
const sights = (list) => { const L = list.map(([id, say, r = 85]) => ({ p: spot(id), say, r })); return st.each(() => { if (now.chat) return; const c = G.car || G.you, q = L.find((s) => !s.done && far(s.p.x, s.p.z, c.x, c.z) < s.r); if (q) { q.done = true; void chat(q.say, 0.3); } }); };
const scene = async (fn, ms = 500) => { G.cutting = true; G.hud.hide(true); await G.hud.fade(true, ms); await fn(); await G.wait(0.3); await G.hud.fade(false, ms); }, over = async () => { await G.hud.fade(true, 500); G.shot = null; G.cutting = false; G.hud.hide(false); G.arm(); await G.hud.fade(false, 500); };
const beside = (p, dx, dz, turn = 0) => ({ x: p.x + dx * Math.cos(p.face) + dz * Math.sin(p.face), z: p.z - dx * Math.sin(p.face) + dz * Math.cos(p.face), face: p.face + turn });

export const MOSCOW1 = [
  { id: 'm-station', at: 105, where: 'kazansky', hint: 'You’ve got one page, and a bag. Start at the <b>station</b>.', title: 'КАЗАНСКИЙ ВОКЗАЛ', sub: 'Ten forty-two', run: async () => {
    const p = spot('kazansky'), y = G.you; G.hud.hide(true); G.cutting = true; y.x = p.x; y.z = p.z; y.face = p.face; y.hold('case'); S.hour = 10.7; G.sky?.(0, 0.05, 0.25);
    const f = [Math.sin(p.face), Math.cos(p.face)]; shot(p.x + f[0] * 13 + f[1] * 5, 3.2, p.z + f[1] * 13 - f[0] * 5, p.x - f[0] * 6, 7.5, p.z - f[1] * 6, 58);
    await st.say(`
      me: Ten years ago my father bought a ticket to this station. He fell on the Thursday. The train was on the Monday. | Десять лет назад отец купил билет до этого вокзала. В четверг он упал. А поезд был в понедельник.
      me: There was a page missing from his file. Last week somebody pushed it under my door. No note, no name. | Из его дела пропал один лист. На той неделе мне подсунули его под дверь. Ни записки, ни имени.`);
    G.shot = null; G.cutting = false; G.hud.hide(false); clue('page');
    await leg(async () => {
      y.x = p.x; y.z = p.z; y.hold('case'); const lad = cast('lad', beside(p, 1.6, 5, Math.PI), { code: null }); lad.watch = false; todo('Find somebody who knows the way.', lad); await wait(0.6);
      await st.say(`
        lad: Need a taxi, uncle? A hotel? A girl? Let me take that bag for you. | Дядя, такси? Гостиница? Девушка? Давай сумочку помогу.
        me: I can manage. | Сам донесу.
        lad: No, you can’t! | А вот и нет!`);
      y.hold(null); lad.hold('case'); snd.play('door'); await chase(lad, 'He’s got your bag, and the page is in it. <b>Catch him!</b>', { v: 5.2 });
    });
    const lad = G.folk.find((n) => n.held === 'case' && n !== y), q = { x: y.x, z: y.z, face: y.face };
    await talk(lad, `
      lad: Take it, take it! There’s nothing in there but socks anyway! | Забирай, забирай! Всё равно там одни носки!
      me: And one piece of paper. That’s what I’d have killed you for. | И одна бумажка. Вот за неё я бы тебя убил.`);
    lad.hold(null); lad.mode = 'script'; lad.script = (dt) => step(lad, lad.x - y.x, lad.z - y.z, 5.4, dt); soon(6, () => lad.remove());
    const k = kerb(q), car = parkAt('semyorka', k, k.face, '#7A2B26'), A = cast('arsen', { x: k.x + (q.x - k.x) * 0.3, z: k.z + (q.z - k.z) * 0.3, face: k.face }, { look: 'genka' }); G.city.push(A, 0.5);
    await go('Somebody’s clapping. It’s the man by the red car.', A, 3.2);
    await talk(A, `
      arsen: Bravo! Eleven years I’ve worked this square. You’re the first one who ever caught him. | Браво! Одиннадцать лет на этой площади работаю. Ты первый, кто его догнал.
      me: How much to Pyatnitskaya? | Сколько до Пятницкой?
      arsen: For you? Nothing. If you drive. They took my licence off me on Thursday. | Для тебя? Нисколько. Если сам поведёшь. У меня в четверг права отобрали.
      me: What for? | За что?
      arsen: For driving. Get in, brother. I’ll show you Moscow, and you try not to hit any of it. | За езду. Садись, брат. Я тебе Москву покажу, а ты постарайся ничего не задеть.`);
    const off = sights([['gates', `
      arsen: That one with the spire? Stalin built seven. People go up to the top floor for the view, and to the ground floor for the divorce. | Вон та, со шпилем? Сталин семь штук построил. На верхний этаж ходят за видом, а на первый за разводом.`, 100], ['lubyanka', `
      arsen: Don’t look at the yellow building. I mean it. Look at the toy shop. Everybody looks at the toy shop. | На жёлтое здание не смотри. Серьёзно. Смотри на «Детский мир». Все смотрят на «Детский мир».`, 80], ['basil', `
      arsen: And there it is. Go on, everybody gasps. I’ve driven ministers past it, and they gasped. | А вот и он. Ну давай, все ахают. Я министров мимо возил, и те ахали.`, 95], ['bolshoi', `
      arsen: The Bolshoi. I’ve been in there once. I was delivering a wardrobe. | Большой театр. Я там был один раз. Шкаф привозил.`, 70], ['kotel', `
      arsen: Actors live in that one, and generals’ widows. They haven’t spoken to each other since nineteen fifty-two. | В этой живут артисты и генеральские вдовы. С пятьдесят второго года не разговаривают.`, 90], ['christ', `
      arsen: They blew that church up, and dug a swimming pool. Then they filled in the pool, and built the church again. That’s all you need to know about Moscow. | Храм взорвали, вырыли бассейн. Потом бассейн закопали и храм построили обратно. Вот и всё, что надо знать про Москву.`, 90]]);
    await ride([A], 'Drive Arsen’s car to your room on <b>Pyatnitskaya</b>.', spot('home'), { r: 13, pickup: 'Get in the red car. You’re driving.', chat: `
      arsen: Down there, and mind the trams. Here nobody gives way, they only look surprised. | Туда, и осторожней с трамваями. Здесь никто не уступает, все только удивляются.` }); off();
    const h = spot('home'), N = cast('nyura', beside(h, 0.4, -0.5), { look: 'vera' }); G.city.push(N, 0.4);
    await go('Baba Nyura’s in the doorway. She’s got the key.', N, 3);
    await talk(N, `
      nyura: Are you from the agency, or from the militsiya? | Ты из агентства или из милиции?
      me: From the train. | С поезда.
      nyura: Forty dollars a month. No women, no guitars. The last one was a poet, and I’m still scrubbing. | Сорок долларов в месяц. Женщин не водить, на гитаре не играть. До тебя поэт жил, так я до сих пор отмываю.
      me: I’m quiet. | Я тихий.
      nyura: That’s what the quiet ones always say. | Это все тихие так говорят.`);
    S.car = 'semyorka'; S.cars = ['semyorka']; S.homes = ['mum']; S.home = 'mum';
    if (!A.gone) await talk(A, `
      arsen: Keep the car. I can’t drive it, and it cries if it stands. When you’re rich, you’ll remember Arsen. | Машину себе оставь. Мне нельзя, а она стоять не любит, плачет. Разбогатеешь, вспомнишь Арсена.`);
  } },

  { id: 'm-room', at: 105, where: 'home', hint: 'It’s Monday. Read the page again, in your room on <b>Pyatnitskaya</b>.', title: 'КАБИНЕТ 412', sub: 'Room 412', run: async () => {
    await morning(9.5); await st.say(`
      me: The appointments book. Monday, ten in the morning. Dyomin N., from the factory. Room 412, Lavrova. | Журнал приёма. Понедельник, десять утра. Дёмин Н., с завода. Кабинет 412, Лаврова.
      me: The Committee for People’s Control. Well, I’m a person. | Комитет народного контроля. Что ж, народ пришёл.`);
    const k = spot('kontrol'), D = cast('guard', beside(k, 1.2, -0.6), { code: 'porter' }); await go('Go to the <b>Committee for People’s Control</b>, behind the Kremlin wall. The metro’s quicker.', D, 3.4);
    await talk(D, `
      porter: Have you booked? The salmon’s off. | Столик заказывали? Лосося нет.
      me: I’m looking for room 412. | Мне нужен кабинет четыреста двенадцать.
      porter: Lord. I haven’t heard that for years. I was on the door when it was the Committee. Then it was a bank. Then it was where a bank used to be. Now it’s fish. | Господи. Сколько лет не слышал. Я тут на дверях ещё при Комитете стоял. Потом был банк. Потом было место, где был банк. Теперь вот рыба.
      me: And Lavrova? | А Лаврова?
      porter: Inessa Andreyevna? They put her out the same summer. She sells books on the Arbat. You’ll know her: she checks your change, and then she checks hers. | Инесса Андреевна? Её тем же летом и выставили. Книгами торгует на Арбате. Узнаете: она сначала вашу сдачу проверит, потом свою.`);
    const b = spot('books'), L = [['babushka', -3.2], ['nina', 0], ['klava', 3.2]].map(([look, x]) => cast(look, beside(b, x, 0.4), { look, code: null })); for (const n of L) { n.watch = false; n.idle = 'talk'; } L[1].idle = 'idle';
    await go('Find Lavrova on the <b>Arbat</b>. She sells books.', L[1], 5.5, { foot: true }); let c = -1; while (c !== 1) {
      c = await choose([{ icon: 'hand', title: 'The one feeding a cat', sub: 'She’s telling it about a doctor.' }, { icon: 'paper', title: 'The one adding up a column', sub: 'In pencil. She’s got a rubber behind her ear.' }, { icon: 'cash', title: 'The one shouting prices', sub: '“Pushkin, three for two!”' }]);
      if (c === 0) await talk(L[0], 'babushka: Lavrova? No, dear. This is Lavrenty. Say hello, Lavrenty. | Лаврова? Нет, милый. Это Лаврентий. Поздоровайся, Лаврентий.'); if (c === 2) await talk(L[2], 'babushka: I’m whoever you like, handsome, but you’ve got to buy the Pushkin. | Я кто угодно, красавец, только Пушкина купи.');
    } const V = st.know('lavrova', L[1]);
    await talk(V, `
      lavrova: That’s forty-one roubles. If you’ve got the one rouble, I’ll be grateful. | Сорок один рубль. Если найдёте один рубль, буду признательна.
      me: My name’s Dyomin. You had an appointment with my father. The fourteenth of May, nineteen ninety. | Моя фамилия Дёмин. У вас с моим отцом была встреча. Четырнадцатое мая девяностого года.
      lavrova: He was late. I waited till six. I thought, well, another one who’s lost his nerve. | Он не пришёл. Я ждала до шести. Подумала: ну вот, ещё один испугался.
      me: They pushed him off a roof on the Thursday. | В четверг его столкнули с крыши.
      lavrova: On the Wednesday he rang me. He said, twenty-two tons a month, and not a gram of it on paper. He was so pleased to be talking to somebody who could count. | В среду он мне звонил. Сказал: двадцать две тонны в месяц, и ни грамма в бумагах. Он так радовался, что говорит с человеком, который умеет считать.
      me: Who did you tell? | Кому вы об этом сказали?
      lavrova: Nobody. That’s the rule. Only the person it had to go to. | Никому. Таков порядок. Только тому, кому положено.
      lavrova: On the Tuesday two men came and took everything out of 412. They didn’t know I take work home. | Во вторник пришли двое и вынесли из четыреста двенадцатого всё. Они не знали, что я беру работу на дом.
      me: You’ve still got something. | У вас что-то осталось.
      lavrova: Come this evening. Ostozhenka, the door with the brass plate. And bring me the exact money next time. | Приходите вечером. Остоженка, дверь с медной табличкой. И в другой раз приносите без сдачи.`); clue('appointment');
  } },

  { id: 'm-note', at: 105, where: 'lavrova', hint: 'Lavrova’s kept something for ten years. Go to her flat, near <b>Ostozhenka</b>, in the evening.', title: 'НАКЛАДНАЯ', sub: 'The delivery note', run: async () => {
    await evening(20.5); const p = spot('lavrova'), k = kerb(p);
    await leg(async () => {
      const L = gang(beside(p, 0, 0.6), 3, { looks: ['rival', 'lad', 'guard'], hp: 48, hit: 7, bat: 1, stand: true }); L[1].hold('case'); todo('The door’s open, and somebody’s carrying her papers out.', L[0]); await wait(0.4); await chat(`
        rival: Shop’s shut, grandad. Go home. | Закрыто, дед. Иди домой.
        me: Put that down. It’s ten years overdue already. | Положи на место. Её и так десять лет ждут.`, 0.2);
      st.loose(L); await beaten(L, 'Three of them, and they’re between you and the door.');
    });
    await leg(async () => {
      const m = spot('mercury'), c = trip('bumer', { x: k.x, z: k.z }, m, 13, '#16181C'); c.keep = true; G.hud.page('There was a fourth one. He’s got the box, and he’s got a BMW.'); G.mycar(); await ram(c, 'He’s got her papers. <b>Get after the black BMW and stop it.</b>', 'The BMW');
      const w = c.crew?.[0]; void w; await go('The box is on the back seat. <b>Take it.</b>', c, 4, { stop: true }); snd.play('door');
    });
    const V = cast('lavrova', beside(p, 1.2, 0), { look: 'nina' }); await go('Take the box back to Lavrova.', V, 3.4);
    await talk(V, `
      lavrova: I was at the neighbour’s. I heard them on the stairs. People who’ve come to read the meter don’t whisper. | Я была у соседки. Услышала их на лестнице. Те, кто пришёл снимать показания, не шепчутся.
      me: What did they want so much? | Что им так понадобилось?
      lavrova: This one. A delivery note. Copper, twenty-two tons, received by the cooperative Mercury, Moscow. Your father sent it ahead by post. He was a careful man. | Вот это. Накладная. Медь, двадцать две тонны, получатель: кооператив «Меркурий», Москва. Ваш отец выслал её вперёд, почтой. Осторожный был человек.
      me: There’s a signature. | Тут подпись.
      lavrova: There’s a squiggle. I’ve been looking at it for ten years. It isn’t the chairman’s, I checked that in ninety-one. | Тут закорючка. Я на неё десять лет смотрю. Это не председателя, я ещё в девяносто первом проверила.
      me: Mercury. Does it still exist? | «Меркурий». Он ещё существует?
      lavrova: Look out of the window, Kostya. It’s four storeys high, and it’s got a fountain. | Посмотрите в окно, Костя. Он в четыре этажа и с фонтаном.`); clue('mercury');
  } },

  { id: 'm-press', at: 106, where: 'paper', hint: 'Lavrova knows a reporter who writes about Mercury. She’s at the paper, <b>Stolitsa</b>, near Pushkin Square.', title: 'ЧЕТВЁРТАЯ ВЛАСТЬ', sub: 'The fourth estate', run: async () => {
    await morning(11); const p = spot('paper'), Z = cast('zhenya', beside(p, 0.8, 0), { look: 'inga' }); await go('Meet the reporter outside <b>Stolitsa</b>.', Z, 3.2);
    await talk(Z, `
      zhenya: You’re the one with the delivery note. I’m Zhenya. I’ve got ten minutes and one cigarette. | Это вы с накладной? Я Женя. У меня десять минут и одна сигарета.
      me: Who’s Mercury? | Кто такой «Меркурий»?
      zhenya: Herman Orlov. Metals, then oil, now a football club and a hospital wing. He started with copper. Nobody knows whose. | Герман Орлов. Металл, потом нефть, теперь футбольный клуб и больничный корпус. Начинал с меди. Никто не знает с чьей.
      me: I know whose. | Я знаю с чьей.
      zhenya: Knowing’s free. Printing costs. Every Friday at noon he goes somewhere, alone, without the guards. I’ve lost him three times. I can’t drive, and photographers can’t shut up. | Знать можно бесплатно. Печатать дорого. Каждую пятницу в полдень он куда-то ездит, один, без охраны. Я его три раза теряла. Водить не умею, а фотографы не умеют молчать.
      me: I can do both. | Я умею и то и другое.`);
    const m = spot('mercury'); G.mycar(); await ride([Z], 'Get to <b>Mercury</b> before noon.', m, { r: 26, pickup: 'Get in your car. Zhenya’s coming with you.', chat: `
      zhenya: It cries, your car. | Она у вас плачет, эта машина.
      me: It doesn’t like standing. | Она стоять не любит.
      zhenya: Who does. | А кто любит.` });
    const car = G.car || G.mycar(); await leg(async () => {
      S.hour = 12; const s = spot('shchit'), c = trip('shestisoty', kerb(m), kerb(s), 9.5, '#15161A'); c.keep = true; soon(2, () => void chat(`
        zhenya: That’s him. The big Mercedes. Not too close! | Вот он. Большой «мерседес». Не так близко!
        zhenya: He never looks in the mirror. Men like that think the mirror’s for hair. | Он в зеркало не смотрит. Такие думают, что зеркало для причёски.`)); await tail(c, 'Follow Orlov’s Mercedes. <b>Stay back.</b>', { close: 11, far: 130 });
    });
    const s = spot('shchit'), O = cast('orlov', beside(s, 0.7, 0.5, -1.4), { look: 'valentin' }), R = cast('grachyov', beside(s, -0.7, 0.5, 1.4), { look: 'director' }); O.watch = R.watch = false; O.idle = R.idle = 'talk';
    const g = beside(s, 3.4, 8); await scene(() => { shot(g.x, 1.7, g.z, s.x, 1.5, s.z, 26); }); snd.play('tick'); await st.say(`
      zhenya: Shchit. A security firm. And that’s the owner, he never lets himself be photographed. Grachyov. A colonel, retired. From where, he doesn’t say. | «Щит». Охранная фирма. А это хозяин, он фотографироваться не даётся. Грачёв. Полковник в отставке. В отставке откуда, не говорит.
      me: Why’s Orlov the one holding the door? | А почему дверь придерживает Орлов?
      zhenya: Oh, that’s good. That’s very good. One more, and we’re leaving. | О, вот это хорошо. Очень хорошо. Ещё один кадр, и уходим.
      grachyov: The red Zhiguli. Across the road. | Красные «Жигули». Через дорогу.`); await over(); O.remove(); R.remove();
    const mine = () => (G.car && !G.car.gone ? G.car : G.mycar() || car); await leg(async () => { const c = mine(); await wheels('They’ve seen you. <b>Get in the car.</b>', c, 6); await road.run(G.car, 'Get Zhenya and the film back to <b>Stolitsa</b>.', p, { waves: [{ at: 50, n: 1 }, { at: 260, n: 1 }], kind: ['volga', 'bumer'], hp: 60, v: 18.5, r: 15 }); });
    const Q = cast('zhenya', beside(p, 0.8, 0), { look: 'inga' }); await go('Talk to Zhenya.', Q, 3.4); await talk(Q, `
      zhenya: Nobody’s ever chased me before. It’s awful. When are we doing it again? | За мной ещё никто не гнался. Ужас. Когда повторим?
      me: When you’ve got something to print. | Когда будет что печатать.
      zhenya: I’ve got a colonel with no past, and a millionaire who opens doors for him. Now I need why. | У меня есть полковник без прошлого и миллионер, который открывает ему двери. Осталось узнать почему.`); clue('colonel');
  } },

  { id: 'm-shield', at: 106, where: 'home', hint: 'There’s a black Volga outside your room on <b>Pyatnitskaya</b>, with its engine running.', title: 'ЩИТ', sub: 'The shield', run: async () => {
    await evening(19.5); const h = spot('home'), k = kerb(h); parkAt('volga', { x: k.x + Math.sin(k.face) * 7, z: k.z + Math.cos(k.face) * 7 }, k.face, '#0E0F12'); const R = cast('grachyov', beside(h, -0.8, 0.6), { look: 'director' }), B = gang(beside(h, 2.6, 1.2), 2, { looks: ['guard', 'guard'], stand: true }); B.forEach((n) => { n.safe = true; n.team = 'civ'; });
    await go('He’s waiting by the door.', R, 3); await talk(R, `
      grachyov: Konstantin Nikolayevich. Your landlady makes a terrible cup of tea. We talked about you for an hour. | Константин Николаевич. У вашей хозяйки ужасный чай. Мы час про вас говорили.
      me: She doesn’t know anything about me. | Она про меня ничего не знает.
      grachyov: No. But I do. A whole town, six years, not one conviction. Do you know how rare that is? Most of my officers couldn’t run a buffet. | Она нет. А я да. Целый город, шесть лет, ни одной судимости. Знаете, какая это редкость? Мои офицеры буфетом не управятся.
      me: What do you want? | Что вам надо?
      grachyov: Tonight somebody’s going to try to kill Herman Orlov. I’d rather they didn’t. My own men, I’m afraid, are the ones I’m not sure of. | Сегодня вечером Германа Орлова попробуют убить. Мне бы этого не хотелось. А в своих людях я, увы, не уверен.
      grachyov: Drive him to the Metelitsa. Bring him out alive. After that we’ll talk about who you are. | Отвезите его в «Метелицу». Чтобы вышел живым. А потом поговорим о том, кто вы такой.`);
    const c = await choose([{ icon: 'hand', title: '“All right.”', sub: 'The nearer you are, the more you see.' }, { icon: 'fist', title: '“And if I don’t?”', sub: 'He’s been hoping you’d ask.' }]); S.flags.grach = c ? 'asked' : 'yes'; await talk(R, c ? `
      grachyov: Then you’ll go home on the ten past nine, and you’ll never find out what the squiggle says. Yes, I know about the squiggle. | Тогда поедете домой в девять десять и никогда не узнаете, чья закорючка. Да, про закорючку я знаю.` : `
      grachyov: Good. Clever people ask questions. Very clever people do it later. | Хорошо. Умные задают вопросы. Очень умные задают их потом.`);
    B.forEach((n) => n.remove()); R.remove(); const m = spot('mercury'), O = cast('orlov', beside(m, 0.6, 0.4), { look: 'valentin' }); G.mycar(); await go('Pick Orlov up from <b>Mercury</b>.', O, 12);
    await leg(async (n) => {
      const q = kerb(m), M = parkAt('shestisoty', q, q.face, '#15161A'); if (O.gone || n) { O.inCar = null; O.x = beside(m, 0.6, 0.4).x; O.z = beside(m, 0.6, 0.4).z; O.mode = 'stand'; } if (G.car) G.leave(true); st.doing('getin', M); todo('Take the Mercedes. It’s got <b>armour in the doors</b>.', M); await until(() => G.car === M); await st.inside(O, M);
      if (!n) soon(1.5, () => void chat(`
        orlov: So you’re the new one. The last new one lasted till Wednesday. | А, ты новенький. Прошлый новенький дотянул до среды.
        orlov: Dyomin. Dyomin. I used to know a town with that name in it. | Дёмин. Дёмин. Знал я один город с такой фамилией.
        me: It was the factory’s chief engineer. | Это был главный инженер завода.
        orlov: Watch the road. | За дорогой смотри.`)); await road.run(M, 'Drive Orlov to the <b>Metelitsa</b>.', spot('casino'), { waves: [{ at: 90, n: 1 }, { at: 280, n: 2 }], kind: ['bumer', 'devyatka'], hp: 62, v: 19, r: 16, told: {} });
    });
    const z = spot('casino'); st.outOf(O); O.mode = 'script'; O.script = (dt) => { O.pose = 'scared'; O.speed = 0; void dt; }; await leg(async () => { S.hp = Math.max(S.hp, cap() * 0.7); const L = gang(beside(z, 0, 2.2), 4, { looks: ['guard', 'rival'], hp: 50, hit: 8, bat: 1, gun: 1 }); await beaten(L, 'They’re on the door already, and they’re wearing <b>Shchit</b> jackets.'); });
    O.pose = 'idle'; await go('Get Orlov on his feet.', O, 3); await talk(O, `
      orlov: Those were his own jackets. Did you see? His own jackets. | Это же его куртки. Ты видел? Его собственные куртки.
      me: Twenty-two tons a month. Somebody signed for it, and it wasn’t you. | Двадцать две тонны в месяц. Кто-то за них расписался, и это не вы.
      orlov: I was twenty-six! I carried the bags! I had the cooperative, the stamp, and a very good suit. He had the pen. | Мне было двадцать шесть! Я сумки носил! У меня был кооператив, печать и очень хороший костюм. А ручка была у него.
      me: Whose pen? | У кого?
      orlov: Not here. Tomorrow at midnight, on Red Square. It’s the only place in Moscow where nobody shoots. It frightens the tourists. | Не здесь. Завтра в полночь, на Красной площади. Единственное место в Москве, где не стреляют. Туристов жалеют.`); G.gain(1500);
  } },

  { id: 'm-square', at: 106, where: 'square', hint: 'Midnight, <b>Red Square</b>. Orlov’s going to tell you whose pen it was.', title: 'КРАСНАЯ ПЛОЩАДЬ', sub: 'Whose pen it was', run: async () => {
    if (S.hour < 23 && S.hour > 1) await black(() => { S.hour = 23.6; }); const p = spot('square'), O = cast('orlov', beside(p, 0, 9, Math.PI), { look: 'valentin' }), V = cast('lavrova', beside(p, 1.8, 8, Math.PI), { look: 'nina' }); await go('Orlov’s in front of St Basil’s. He’s not by himself.', O, 3.4, { foot: true });
    await talk(O, `
      orlov: I didn’t know you’d brought an accountant. | Я не знал, что ты с бухгалтером.
      lavrova: I brought myself. You were wearing that suit in nineteen ninety, young man. | Я сама пришла. Вы в девяностом в этом же костюме были, молодой человек.
      orlov: Somebody rang from the factory every month, and somebody in Moscow wrote “received”. When the engineer started counting, Moscow rang the factory back. That’s all. One telephone call. | Каждый месяц звонили с завода, и кто-то в Москве писал «получено». А когда инженер начал считать, Москва перезвонила на завод. Вот и всё. Один звонок.
      me: On the Wednesday. | В среду.
      lavrova: On the Wednesday I went to the third floor. I said, there’s a man coming on Monday, with proof. He said, well done, Inessa. He wrote it in his book. | В среду я поднялась на третий этаж. Сказала: в понедельник приедет человек с доказательствами. Он сказал: молодец, Инесса. И записал себе в книжку.
      lavrova: That squiggle. Oh God. I saw it every day. It was on my holiday forms. | Эта закорючка. Господи. Я же её каждый день видела. На своих заявлениях на отпуск.
      me: What was his name? Your boss. | Как его звали? Вашего начальника.
      orlov: You’ve met him. He says your landlady makes terrible tea. | Ты с ним знаком. Он говорит, у твоей хозяйки ужасный чай.`); clue('pen');
    await leg(async (n) => {
      if (n) { O.down = false; O.lie = 0; } O.mode = V.mode = 'script'; O.script = V.script = () => { O.pose = V.pose = 'scared'; O.speed = V.speed = 0; }; snd.play('shot', 6); G.hud.page('Two cars, and no lights. So much for the tourists.'); S.hp = Math.max(S.hp, cap() * 0.8);
      const a = gang(beside(p, -7, -6), 3, { looks: ['guard', 'rival'], hp: 50, hit: 8, bat: 1 }); await beaten(a, 'Keep them off Orlov and Lavrova. <b>1 of 2</b>'); await wait(1); const b = gang(beside(p, 6, -8), 4, { looks: ['guard', 'rival', 'lad'], hp: 52, hit: 8, bat: 1, gun: 1 }); await beaten(b, 'Keep them off Orlov and Lavrova. <b>2 of 2</b>');
    });
    O.pose = V.pose = 'idle'; const R = cast('grachyov', beside(p, -3, -4), { look: 'director' }); await go('Somebody’s clapping.', R, 3.2);
    await talk(R, `
      grachyov: Seven men. In front of Lenin. I’m glad I didn’t send anybody I liked. | Семь человек. На глазах у Ленина. Хорошо, что я не послал тех, кто мне дорог.
      me: You made one telephone call. | Вы сделали один звонок.
      grachyov: I’ve made thousands. That one took a minute and a half. Do you want to know what’s funny? I can’t remember his first name. | Я сделал тысячи. Тот занял полторы минуты. Знаете, что смешно? Я не помню, как его звали.
      me: Nikolai. | Николай.
      grachyov: There are nine hundred people in this city who can pick up a telephone like that. You could throw me in the river, and in the morning there’d be nine hundred. Or you could come and work for me, and learn how it’s done. | В этом городе девятьсот человек, которые могут вот так снять трубку. Сбросьте меня в реку, и утром их снова будет девятьсот. А можете пойти ко мне и узнать, как это делается.`);
    const c = await choose([{ icon: 'hand', title: 'Shake his hand', sub: 'You don’t get to a man like that through the door. You get promoted.' }, { icon: 'fist', title: 'Hit him', sub: 'Once. For Nikolai.' }]); S.flags.pen = c ? 'fist' : 'hand';
    if (c) { G.you.play('swing', 0.6); await wait(0.35); snd.play('hit'); R.play?.('hurt', 0.8); await wait(0.9); } await talk(R, c ? `
      grachyov: Good. That’s that done with. Nine o’clock on Monday. Third floor. | Хорошо. С этим покончили. В понедельник, в девять. Третий этаж.` : `
      grachyov: Nine o’clock on Monday, then. Third floor. Your father’s day, isn’t it? | Значит, в понедельник, в девять. Третий этаж. День вашего отца, верно?`);
    R.mode = 'script'; R.script = (dt) => step(R, 1, 0.4, 1.7, dt); await wait(1.5);
    await talk(V, `
      lavrova: You’re really going to work for him? | Вы правда пойдёте к нему работать?
      me: My father came to the front door with a folder. I’m going in at the bottom, and I’ll count every floor. | Отец шёл в парадную дверь с папкой. А я зайду с самого низа и посчитаю каждый этаж.
      lavrova: Then take a pencil, Kostya. Not a pen. With a pencil you can still change your mind. | Тогда возьмите карандаш, Костя. Не ручку. Карандаш ещё можно стереть.`);
  }, done: () => { S.flags.act1 = true; } },
];
// Act two isn't written yet. Until it is, the city's yours
export const rest = 'You’ve finished act one of Moscow. Act two’s being written. <b>The city’s yours</b> until then.';
void rnd; void Npc;

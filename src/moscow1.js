// Krysha 2, act one: The Page. Moscow, October 2000. His father was on his way here with the evidence, on a Monday, to see somebody. This is who.
// It follows on from every ending there is, because nobody in Moscow has heard of any of them. The offices, firms and people are all made up.
import { S, far, rnd, cap } from './state.js';
import { step, Npc } from './crowd.js';
import * as st from './stage.js';
import { at, cast, chase, chat, choose, clue, evening, go, leg, morning, now, parkAt, ride, shot, talk, tail, todo, until, wait, beaten, gang, ram, wheels, trip, soon, black } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { wave, back, mine, mark, pickup, secs, shake } from './moscow2.js';
import { lock, develop, daylight } from './games.js';
let G; export const init = (g) => (G = g);
const spot = (id) => G.city.spots[id];
// The nearest bit of kerb to somewhere, the right way round
const kerb = (p) => { const s = G.city.street(p), [x, z, ux, uz] = G.city.along(s.e, s.s), o = s.e.h - 1.25, side = (p.x - x) * -uz + (p.z - z) * ux > 0 ? 1 : -1; return { x: x - uz * o * side, z: z + ux * o * side, face: Math.atan2(ux * side, uz * side) }; };
// Things to say about what you're driving past, one at a time, when you get to it
const sights = (list) => { const L = list.map(([id, say, r = 85]) => ({ p: spot(id), say, r })); return st.each(() => { if (now.chat) return; const c = G.car || G.you, q = L.find((s) => !s.done && far(s.p.x, s.p.z, c.x, c.z) < s.r); if (q) { q.done = true; void chat(q.say, 0.3); } }); };
const scene = async (fn, ms = 500) => { G.cutting = true; G.hud.hide(true); await G.hud.fade(true, ms); await fn(); await G.wait(0.3); await G.hud.fade(false, ms); }, over = async () => { await G.hud.fade(true, 500); G.shot = null; G.cutting = false; G.hud.hide(false); G.arm(); await G.hud.fade(false, 500); };
const beside = (p, dx, dz, turn = 0) => ({ x: p.x + dx * Math.cos(p.face) + dz * Math.sin(p.face), z: p.z - dx * Math.sin(p.face) + dz * Math.cos(p.face), face: p.face + turn });

const walkAway = (n) => { n.watch = false; n.mode = 'script'; n.script = (dt) => step(n, n.x - G.you.x, n.z - G.you.z, 3.6, dt); soon(8, () => n.remove()); };

export const MOSCOW1 = [
  { id: 'm-station', at: 105, where: 'kazansky', hint: 'You’ve got one page, and a bag. Start at the <b>station</b>.', title: 'КАЗАНСКИЙ ВОКЗАЛ', sub: 'Ten forty-two', run: async () => {
    const p = spot('kazansky'), y = G.you; G.hud.hide(true); G.cutting = true; y.x = p.x; y.z = p.z; y.face = p.face; y.hold('case'); S.hour = 10.7; G.sky?.(0, 0.05, 0.25);
    const f = [Math.sin(p.face), Math.cos(p.face)]; shot(p.x + f[0] * 13 + f[1] * 5, 3.2, p.z + f[1] * 13 - f[0] * 5, p.x - f[0] * 6, 7.5, p.z - f[1] * 6, 58);
    await st.say(`
      me: Ten years ago, my father bought a ticket to this station. His train was due to leave on Monday. He died the Thursday before. | Десять лет назад отец купил билет до этого вокзала. В четверг он погиб. А поезд был в понедельник.
      me: There was a page missing from his file. Last week somebody pushed it under my door. No note, no name. | Из его дела пропал один лист. На той неделе мне подсунули его под дверь. Ни записки, ни имени.`);
    G.shot = null; G.cutting = false; G.hud.hide(false); clue('page');
    await leg(async () => {
      y.x = p.x; y.z = p.z; y.hold('case'); const lad = cast('lad', beside(p, 1.6, 5, Math.PI), { code: null }); lad.watch = false; todo('Find somebody who knows the way.', lad); await wait(0.6);
      await st.say(`
        lad: Need a taxi, mate? A hotel? A girl? Here, let me carry that bag. | Дядь, такси? Гостиница? Девушка? Давай сумочку донесу!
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
      arsen: Bravo! I’ve worked this square for eleven years. You’re the first to catch him. | Браво! Одиннадцать лет на этой площади работаю. Ты первый, кто его догнал.
      me: How much to Pyatnitskaya? | Сколько до Пятницкой?
      arsen: For you? Nothing. If you drive. They took my licence off me on Thursday. | Для тебя? Нисколько. Если сам поведёшь. У меня в четверг права отобрали.
      me: What for? | За что?
      arsen: For driving. Get in, brother. I’ll show you Moscow, and you try not to hit any of it. | За езду. Садись, брат. Я тебе Москву покажу, а ты постарайся ничего не задеть.`);
    const off = sights([['gates', `
      arsen: That one with the spire? Stalin built seven of those. He wanted an eighth, but he ran out of time. | Вон та, со шпилем? Таких Сталин семь построил. Хотел восьмую, да не успел.`, 100], ['lubyanka', `
      arsen: Don’t look at the yellow building. I mean it. Look at the toy shop. Everybody looks at the toy shop. | На жёлтое здание не смотри. Серьёзно. Смотри на «Детский мир». Все смотрят на «Детский мир».`, 80], ['basil', `
      arsen: And there it is. Go on, everybody gasps. I’ve driven ministers past it, and they gasped. | А вот и он. Ну давай, все ахают. Я министров мимо возил, и те ахали.`, 95], ['bolshoi', `
      arsen: The Bolshoi. I’ve been in there once. I was delivering a wardrobe. | Большой театр. Я там был один раз. Шкаф привозил.`, 70], ['kotel', `
      arsen: Actors live in that one, and generals’ widows. They haven’t spoken to each other since nineteen fifty-two. | В этой живут артисты и генеральские вдовы. С пятьдесят второго года не разговаривают.`, 90], ['christ', `
      arsen: They blew that church up, and dug a swimming pool. Then they filled in the pool, and built the church again. That’s all you need to know about Moscow. | Храм взорвали, вырыли бассейн. Потом бассейн закопали и храм построили обратно. Вот и всё, что надо знать про Москву.`, 90]]);
    await ride([A], 'Drive Arsen’s car to your room on <b>Pyatnitskaya</b>.', spot('home'), { r: 13, pickup: 'Get in the red car. You’re driving.', chat: `
      arsen: That way. Watch out for the trams. Nobody gives way here. They just look surprised. | Туда, и осторожней с трамваями. Здесь никто не уступает, все только удивляются.` }); off();
    const h = spot('home'), N = cast('nyura', beside(h, 0.4, -0.5), { look: 'vera' }); G.city.push(N, 0.4);
    await go('Baba Nyura’s in the doorway. She’s got the key.', N, 3);
    await talk(N, `
      nyura: Are you from the agency or the police? | Ты из агентства или из милиции?
      me: From the train. | С поезда.
      nyura: Forty dollars a month. No women, no guitars. The last tenant was a poet. I’m still scrubbing. | Сорок долларов в месяц. Женщин не водить, на гитаре не играть. До тебя поэт жил, так я до сих пор отмываю.
      me: I’m quiet. | Я тихий.
      nyura: That’s what the quiet ones always say. | Все тихие так говорят.`);
    S.car = 'semyorka'; S.cars = [...new Set(['semyorka', ...S.cars.filter((k) => k !== 'kopeyka')])]; if (!S.homes.includes('mum')) S.homes.unshift('mum'); S.home = 'mum';
    if (!A.gone) await talk(A, `
      arsen: Keep the car. I can’t drive her, and she cries if I leave her parked too long. When you’re rich, remember Arsen. | Машину оставь себе. Мне за руль нельзя, а она стоять не любит, плачет. Разбогатеешь — вспомни Арсена.`);
  } },

  { id: 'm-room', at: 105, where: 'home', hint: 'It’s Monday. Read the page again, in your room on <b>Pyatnitskaya</b>.', title: 'КАБИНЕТ 412', sub: 'Room 412', run: async () => {
    await morning(9.5); await st.say(`
      me: The appointment book. Monday, ten in the morning. N. Dyomin, from the factory. Room 412. Lavrova. | Журнал приёма. Понедельник, десять утра. Дёмин Н., с завода. Кабинет 412, Лаврова.
      me: The Committee for People’s Control. Well, the people have come. | Комитет народного контроля. Что ж, народ пришёл.`);
    const k = spot('kontrol'), D = cast('guard', beside(k, 1.2, -0.6), { code: 'porter' }); await go('Go to the <b>Committee for People’s Control</b>, behind the Kremlin wall. The metro’s quicker.', D, 3.4);
    await talk(D, `
      porter: Have you booked a table? We’re out of salmon. | Столик заказывали? Лосося нет.
      me: I’m looking for room 412. | Мне нужен кабинет четыреста двенадцать.
      porter: Lord. I haven’t heard that for years. I was on the door when it was the Committee. Then it was a bank. Then it was where a bank used to be. Now it’s fish. | Господи. Сколько лет не слышал. Я тут на дверях ещё при Комитете стоял. Потом был банк. Потом было место, где был банк. Теперь вот рыба.
      me: And Lavrova? | А Лаврова?
      porter: Inessa Andreyevna? They let her go that same summer. She sells books on the Arbat. You’ll know her at once. She counts your change twice. | Инесса Андреевна? Её тем же летом и выставили. Книгами торгует на Арбате. Сразу узнаете: она сдачу по два раза пересчитывает.`);
    const b = spot('books'), L = [['babushka', -3.2], ['nina', 0], ['klava', 3.2]].map(([look, x]) => cast(look, beside(b, x, 0.4), { look, code: null })); for (const n of L) { n.watch = false; n.idle = 'talk'; } L[1].idle = 'idle';
    await go('Find Lavrova on the <b>Arbat</b>. She sells books.', L[1], 5.5, { foot: true }); let c = -1; while (c !== 1) {
      c = await choose([{ icon: 'hand', title: 'The one feeding a cat', sub: 'She’s telling it about a doctor.' }, { icon: 'paper', title: 'The one adding up a column', sub: 'In pencil. She’s got a rubber behind her ear.' }, { icon: 'cash', title: 'The one shouting prices', sub: '“Pushkin, three for two!”' }]);
      if (c !== 1) await st.say('me: Excuse me, are you Lavrova? | Простите, вы Лаврова?'); if (c === 0) await talk(L[0], 'babushka: Lavrova? No, dear. This is Lavrenty. Say hello, Lavrenty. | Лаврова? Нет, милый. Это Лаврентий. Поздоровайся, Лаврентий.'); if (c === 2) await talk(L[2], 'babushka: I’m whoever you like, handsome, but you’ve got to buy the Pushkin. | Я кто угодно, красавец, только Пушкина купи.');
    } const V = st.know('lavrova', L[1]);
    await talk(V, `
      lavrova: That’s forty-one roubles. I’d be grateful if you had a one-rouble coin. | Сорок один рубль. Если найдёте один рубль, буду признательна.
      me: My name’s Dyomin. You had an appointment with my father. The fourteenth of May, nineteen ninety. | Моя фамилия Дёмин. Вы назначили встречу моему отцу. На четырнадцатое мая девяностого года.
      lavrova: He never came. I waited till six. I thought, well, another one who’s lost his nerve. | Он не пришёл. Я ждала до шести. Подумала: ну вот, ещё один испугался.
      me: They pushed him off a roof the Thursday before his appointment. | В четверг его столкнули с крыши.
      lavrova: He rang me the day before he died. It was a public holiday. I was on duty. He said, “Twenty-two tonnes a month, and not a gram of it on paper.” He was so pleased to be talking to somebody who could count. | В среду он мне звонил. Был праздник, я дежурила. Сказал: двадцать две тонны в месяц, и ни грамма в бумагах. Он так радовался, что говорит с человеком, который умеет считать.
      me: Who did you tell? | Кому вы об этом сказали?
      lavrova: Nobody. That’s the rule. Only the person it had to go to. | Никому. Таков порядок. Только тому, кому положено.
      lavrova: On Tuesday two men came and cleared out Room 412. They didn’t know I take work home. | Во вторник пришли двое и вынесли из четыреста двенадцатого всё. Они не знали, что я беру работу на дом.
      me: So you’ve still got something. | Значит, что-то у вас осталось.
      lavrova: Come this evening. Ostozhenka, the door with the brass plate. And bring me the exact money next time. | Приходите вечером. Остоженка, дверь с медной табличкой. И в следующий раз, пожалуйста, без сдачи.`); clue('appointment');
  } },

  { id: 'm-note', at: 105, where: 'lavrova', hint: 'Lavrova’s kept something for ten years. Go to her flat, near <b>Ostozhenka</b>, in the evening.', title: 'НАКЛАДНАЯ', sub: 'The delivery note', run: async () => {
    await evening(20.5); const p = spot('lavrova'), k = kerb(p);
    await leg(async () => {
      const L = gang(beside(p, 0, 0.6), 3, { looks: ['rival', 'lad', 'guard'], hp: 48, hit: 7, bat: 1, stand: true }); L[1].hold('case'); todo('The door’s open, and somebody’s carrying her papers out.', L[0]); await wait(0.4); await chat(`
        rival: Shop’s shut, mate. Go home. | Закрыто, парень. Иди домой.
        me: Put those papers down. They’re ten years overdue already. | Положи бумаги на место. Их и так десять лет ждут.`, 0.2);
      st.loose(L); await beaten(L, 'Three of them, and they’re between you and the door.');
    });
    await leg(async () => {
      const m = spot('mercury'), c = trip('bumer', { x: k.x, z: k.z }, m, 13, '#16181C'); c.keep = true; G.hud.page('There was a fourth one. He’s got the box, and he’s got a BMW.'); G.mycar(); await ram(c, 'He’s got her papers. <b>Get after the black BMW and stop it.</b>', 'The BMW');
      const w = c.crew?.[0]; void w; await go('The box is on the back seat. <b>Take it.</b>', c, 4, { stop: true }); snd.play('door');
    });
    const V = cast('lavrova', beside(p, 1.2, 0), { look: 'nina' }); await go('Take the box back to Lavrova.', V, 3.4);
    await talk(V, `
      lavrova: I was at the neighbour’s. I heard them on the stairs. People who’ve come to read the meter don’t whisper. | Я была у соседки. Услышала их на лестнице. Кто приходит проверять счётчики, тот не шепчется.
      me: What did they want so much? | Что им так понадобилось?
      lavrova: This one. A delivery note. Twenty-two tonnes of copper. Recipient, the Mercury cooperative in Moscow. Your father posted it ahead of him. He was a careful man. | Вот это. Накладная. Медь, двадцать две тонны, получатель — кооператив «Меркурий», Москва. Ваш отец прислал её заранее, по почте. Осторожный был человек.
      me: There’s a signature. | Тут подпись.
      lavrova: There’s a squiggle. I’ve been looking at it for ten years. It isn’t the chairman’s, I checked that in ninety-one. | Тут закорючка. Я на неё десять лет смотрю. Это не подпись председателя, я ещё в девяносто первом проверила.
      me: Mercury. Does it still exist? | «Меркурий». Он ещё существует?
      lavrova: Look out of the window, Kostya. It’s four storeys high, and it’s got a fountain. | Посмотрите в окно, Костя. Четыре этажа и фонтан.`); clue('mercury');
  } },

  { id: 'm-meter', at: 105, where: 'lavrova', hint: 'The burglars had a key. Lavrova wants to know who gave it to them, and so do you. See her, near <b>Ostozhenka</b>.', title: 'СЧЁТЧИКИ', sub: 'The meter men', run: async () => {
    await morning(10.5); const p = spot('lavrova'), V = cast('lavrova', beside(p, 1.2, 0), { look: 'nina' }); await go('Lavrova’s on the step, looking at her lock.', V, 3.2); await talk(V, `
      lavrova: Look at that. Not a scratch. They didn’t break in, Kostya. They had a key. | Посмотрите. Ни царапины. Дверь не взламывали, Костя. Её открыли ключом.
      me: Who’s got one? | У кого он есть?
      lavrova: I have. My neighbour has, in case I lose mine. And the house office has one, on a nail. | У меня. У соседки, если я свой потеряю. И в домоуправлении висит, на гвоздике.
      me: Then I’ll go and look at the nail. | Тогда пойду посмотрю на гвоздик.`);
    const L = [['woman', -8, 1.2], ['worker', 8, 1.6], ['klava', 11.5, 0.8]].map(([look, x, z]) => { const n = cast(look, beside(p, x, z), { look, code: null }); G.city.push(n, 0.5); return n; }), H = st.know('worker', L[1]); await st.find(L, H, 'Somebody here looks after the keys. <b>Ask them.</b>', p); await talk(H, `
      worker: Fifty dollars. They said it was for the meters. | Пятьдесят долларов. Сказали, счётчики проверить.
      me: You gave them the key to an old woman’s flat for fifty dollars. | Ты отдал ключ от квартиры пожилой женщины за пятьдесят долларов.
      worker: Lent it! He always brings it back. He’s very honest. He’s coming at noon. | Одолжил! Он всегда возвращает. Он честный. В полдень принесёт.
      me: Always? How many times have there been? | Всегда? И сколько раз это было?
      worker: I’ve got forty flats on that board. | У меня на доске сорок квартир.`);
    const g = spot('gorky'), d = beside(g, 5, -0.5); G.city.push(d, 0.5); const dr = shut(d, { kind: 'wide', sign: 'АТТРАКЦИОНЫ. СКЛАД', fence: true });
    await leg(async () => {
      await wheels('He’s coming at noon. <b>Wait for him in your car.</b>', mine(), 6); await black(() => { S.hour = 12.1; }); const k = kerb(p), B = cast('rival', beside(p, 0.4, 0.8), { code: null }); B.mode = 'script'; B.script = (dt) => step(B, k.x - B.x, k.z - B.z, 1.5, dt); G.hud.page('There he is. He hangs the key back on its nail, and wipes it with his sleeve first.');
      await wait(3.4); B.remove(); snd.play('door'); const c = trip('devyatka', k, kerb(spot('gorky')), 10, '#5E1220'); c.keep = true; await tail(c, 'Follow the dark red Devyatka. <b>Stay back.</b>', { close: 11, far: 130 });
      // He pulls up, gets out and goes in, and you can see where
      await until(() => !c.held); const M = cast('rival', { x: c.x - Math.cos(c.face) * 1.9, z: c.z + Math.sin(c.face) * 1.9, face: c.face }, { code: null }), W = G.city.route(M, d).slice(1); M.watch = false; M.mode = 'script'; let t = 0; M.script = (dt) => { t += dt; while (W.length > 1 && far(M.x, M.z, W[0].x, W[0].z) < 1.2) W.shift(); if (far(M.x, M.z, d.x, d.z) < 1.6 || t > 45 || far(M.x, M.z, G.you.x, G.you.z) < 7) { M.remove(); snd.play('clank'); return; } step(M, W[0].x - M.x, W[0].z - M.z, 2.7, dt); };
      G.hud.page('He’s parked by the arch, and he’s going round the side.'); });
    await go('He’s gone in by the side of the arch, where they keep the rides for the winter. <b>There’s a padlock on the gates.</b>', d, 2, { foot: true }); while ((await lock({ pins: 3 })) !== 'open') await wait(0.4); dr.open();
    await wave(() => gang(beside(g, 3, 5), 4, { looks: ['rival', 'lad'], hp: 50, hit: 7, bat: 1 }), 'Four plumbers, and not one of them’s got a spanner.'); const R = cast('rival', beside(g, 5.5, 2.5)); G.city.push(R, 0.5); R.idle = R.pose = 'scared'; await go('The one with the key’s behind the dodgems.', R, 3, { foot: true }); await talk(R, `
      rival: I only do the meters! | Я только счётчики проверяю!
      me: What were you looking for? | Что вы искали?`);
    while ((await st.lean(R)) !== 'ok') G.hud.page('He’s thinking about it. Try again.'); await talk(R, `
      rival: A bit of paper about copper! That’s all they told me! Twenty-two tonnes, and it’d be about ten years old! | Бумажку про медь! Больше ничего не сказали! Двадцать две тонны, и лет ей десять!
      me: Who said? | Кто сказал?
      rival: I don’t know! I get paid at Mercury, at the second window, with the cleaners! Look, there’s a slip! | Не знаю! Мне в «Меркурии» платят, во втором окошке, вместе с уборщицами! Вот, квиток есть!
      me: “Plumbing, October, two hundred dollars.” So you’re a plumber. | «Сантехнические работы, октябрь, двести долларов». Ты, значит, сантехник.
      rival: Since nineteen ninety. | С девяностого года.`); clue('plumbing');
  } },

  { id: 'm-fares', at: 105, where: 'kazansky', hint: 'Somebody at Mercury signs for that plumbing. Arsen says he knows how to find out who. He’s at the <b>station</b>, with the other drivers.', title: 'ТРИ ПАССАЖИРА', sub: 'Three fares', run: async () => {
    await evening(21.5); const k = spot('kazansky'), m = spot('mercury'), A = cast('arsen', beside(k, 2.4, 1.4), { look: 'genka' }); G.city.push(A, 0.5); await go('Arsen’s by the taxis, eating somebody else’s sunflower seeds.', A, 3.2); await talk(A, `
      arsen: You want to know what goes on in an office? Don’t go in. Stand outside it at night, with your light on. | Хочешь узнать, что в конторе творится? Не ходи в контору. Встань возле неё ночью, с зелёным огоньком.
      me: And wait for what? | И чего ждать?
      arsen: For them to go home! Nobody looks at the driver, brother. In eleven years I’ve heard two murders, nine divorces, and how to make a proper plov. | Пока домой не поедут! На водителя никто не смотрит, брат. Я за одиннадцать лет чего только не наслушался: два убийства, девять разводов и как правильно готовить плов.
      me: Did you ever tell anybody? | И ты кому-нибудь рассказал?
      arsen: About the plov. | Про плов рассказал.`);
    await wheels('Take your car to <b>Mercury</b>, and wait where they come out.', kerb(m), 13);
    await leg(async (n) => { if (n) await wheels('Go back to <b>Mercury</b>.', kerb(m), 13); const N = cast('clerk', beside(m, 0.8, 1.2)); N.hold('case'); const l = spot('leningradsky'); mine(); await ride([N], 'He’s got a train to catch. Get him to <b>Leningradsky</b> before it goes.', l, { r: 17, secs: secs([l], 9.5), late: 'That was his train. He says it was the last one.', pickup: 'A young man with a suitcase, waving. <b>Your first fare.</b>', chat: `
        clerk: Leningradsky, and quickly. They’ve given me till midnight not to be in Moscow. | На Ленинградский, и побыстрее. Мне дали срок до полуночи. Чтобы меня в Москве не было.
        me: What did you do? | А что вы сделали?
        clerk: I asked a question. We’ve got two cash books at work, a green one and a grey one. I asked which one’s real. | Вопрос задал. У нас две кассовые книги, зелёная и серая. Я спросил, какая настоящая.
        me: Which one is? | И какая?
        clerk: That’s exactly how I put it. | Вот и я так спросил.` }); G.gain(20); walkAway(N); });
    await leg(async (n) => { const l = spot('leningradsky'), e = spot('gates'); if (n) await wheels('Go back to the <b>station</b>.', kerb(l), 17); const J = cast('guard', beside(l, 2.5, 12)); G.city.push(J, 0.5); mine(); await ride([J], 'He wants the <b>Red Gates</b>. He hasn’t asked how much.', e, { r: 15, pickup: 'The next one’s already trying the door. <b>Your second fare.</b>', chat: `
        guard: Red Gates. And turn that noise off, my head’s splitting. | Красные Ворота. И выключи этот шум, голова раскалывается.
        me: That’s the gearbox. | Это коробка передач.
        guard: I don’t pay, by the way. People pay us. | Я, кстати, платить не буду. Это нам платят.` }); await chase(J, 'He really doesn’t pay. <b>Catch him.</b>', { v: 5 }); await talk(J, `
        guard: Do you know whose jacket this is? | Ты знаешь, чья это куртка?
        me: Somebody bigger’s, by the look of it. There’s a shield on it. What firm’s that? | Кого-то покрупнее. Тут щит. Это что за фирма?
        guard: It isn’t a firm! We’re not supposed to say! Here, keep the change! | Никакая! Нам говорить не велено! На, сдачи не надо!`); G.gain(50); });
    await wheels('One more. The last ones out always know the most. Go back to <b>Mercury</b>.', kerb(m), 13); const Z = cast('rosa', beside(m, 0.8, 1.2), { look: 'lyuda' }); await go('A lady in a very good hat’s holding on to the wall. <b>Your last fare.</b>', Z, 3.2); await talk(Z, `
      rosa: Young man! Are you a taxi, or are you just sitting there being sad? | Молодой человек! Вы такси или просто сидите и грустите?
      me: Both. | И то и другое.
      rosa: Wonderful. The tall one, on Kotelnicheskaya. And gently, please. I’ve had three glasses, and I’m carrying them very carefully. | Прекрасно. На Котельническую, в высотку. И плавно, пожалуйста. Во мне три рюмки, и я их аккуратно везу.`);
    await leg(async (n) => { if (n) back(Z, beside(m, 0.8, 1.2)); await pickup(Z, 'Help her in.'); soon(1.2, () => void chat(`
        me: Are you one of the actors, or one of the widows? | Вы из артистов или из вдов?
        rosa: The widows. We don’t speak to the actors. | Из вдов. Мы с артистами не разговариваем.
        rosa: Thirty-four years I’ve been keeping other people’s books. Do you know what I’m tired of? Plumbing. | Тридцать четыре года веду чужую бухгалтерию. И знаете, от чего я устала? От сантехники.
        rosa: In October we spent more on plumbing than the Bolshoi did on dancing. We’ve got two taps! | В октябре мы на сантехнику потратили больше, чем Большой театр на балет. А у нас два крана!
        me: And who signs for it? | А кто за неё расписывается?
        rosa: In the green book, Orlov. In the grey one, nobody. There’s just a little hook, as if somebody was going fishing. I’ve been adding it up since nineteen ninety. | В зелёной — Орлов. А в серой никто. Там такой крючочек, будто на рыбалку собрались. Я эти суммы с девяностого года складываю.
        me: A squiggle. | Закорючка.
        rosa: You’re a very good listener, for a taxi driver. | Для таксиста вы очень хорошо слушаете.`)); await road.run(G.car, 'Take her home to <b>Kotelnicheskaya</b>. Gently.', spot('kotel'), { cargo: { name: 'Rosa Karlovna', n: 100, per: 22, least: 30, soft: true, why: '“Stop the car. I’ll walk. You shouldn’t be driving anything. Not even a nail.”' }, r: 16, told: { lost: (q) => G.hud.page(q > 70 ? '“Mind the first glass, young man.”' : q > 45 ? 'Rosa Karlovna’s gone very quiet.' : 'Rosa Karlovna’s gone green. One more like that, and she’s getting out.') } }); st.outOf(Z); });
    await talk(Z, `
      rosa: How much do I owe you? And I’ll want a receipt. | Сколько с меня? И чек, пожалуйста.
      me: Nothing. Who else have you told about the hook? | Нисколько. А кому вы ещё рассказывали про крючок?
      rosa: There’s a girl at Stolitsa, Zhenya. She rings me every month, and I tell her she’s got the wrong number. She always says thank you. | Есть девочка в «Столице», Женя. Звонит каждый месяц, а я говорю, что она ошиблась номером. Всегда благодарит.
      me: Perhaps she hasn’t got the wrong number. | Может, она не ошиблась.
      rosa: I’m two years off a pension, young man. Good night. And change that gearbox. | Мне два года до пенсии, молодой человек. Спокойной ночи. И коробку поменяйте.`); clue('twobooks');
  } },

  { id: 'm-press', at: 106, where: 'paper', hint: 'There’s a reporter who rings Mercury every month, and Lavrova knows her too. She’s at the paper, <b>Stolitsa</b>, near Pushkin Square.', title: 'ЧЕТВЁРТАЯ ВЛАСТЬ', sub: 'The fourth estate', run: async () => {
    await morning(11); const p = spot('paper'), Z = cast('zhenya', beside(p, 0.8, 0), { look: 'inga' }); await go('Meet the reporter outside <b>Stolitsa</b>.', Z, 3.2);
    await talk(Z, `
      zhenya: You’re the one with the delivery note. I’m Zhenya. I’ve got ten minutes and one cigarette. | Это вы с накладной? Я Женя. У меня десять минут и одна сигарета.
      me: Who’s behind Mercury? | Кто стоит за «Меркурием»?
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
      zhenya: Shchit. A security firm. And that’s the owner, he never lets himself be photographed. Grachyov. A colonel, retired. From where, he doesn’t say. | «Щит». Охранная фирма. А это хозяин, фотографировать себя не даёт. Грачёв. Полковник в отставке. В отставке откуда — не говорит.
      me: Why’s Orlov the one holding the door? | А почему дверь придерживает Орлов?
      zhenya: Oh, that’s good. That’s very good. One more, and we’re leaving. | О, вот это хорошо. Очень хорошо. Ещё один кадр, и уходим.
      grachyov: The red Zhiguli. Across the road. | Красные «Жигули». Через дорогу.`); await over(); O.remove(); R.remove();
    const mine = () => (G.car && !G.car.gone ? G.car : G.mycar() || car); await leg(async () => { const c = mine(); await wheels('They’ve seen you. <b>Get in the car.</b>', c, 6); await road.run(G.car, 'Get Zhenya and the film back to <b>Stolitsa</b>.', p, { waves: [{ at: 50, n: 1 }, { at: 260, n: 1 }], kind: ['volga', 'bumer'], hp: 60, v: 18.5, r: 15 }); });
    const Q = cast('zhenya', beside(p, 0.8, 0), { look: 'inga' }); await go('Talk to Zhenya.', Q, 3.4); await talk(Q, `
      zhenya: Nobody’s ever chased me before. It’s awful. When are we doing it again? | За мной ещё никто не гнался. Ужас. Когда повторим?
      me: When you’ve got something to print. | Когда будет что печатать.
      zhenya: I’ve got a colonel with no past, and a millionaire who opens doors for him. Now I need why. | У меня есть полковник без прошлого и миллионер, который открывает ему двери. Осталось узнать почему.`); clue('colonel');
  } },

  { id: 'm-darkroom', at: 106, where: 'paper', hint: 'Zhenya’s rung, whispering. Her editor’s asked for the film, and he’s never asked for anything before. Get to <b>Stolitsa</b>.', title: 'ПРОЯВКА', sub: 'The darkroom', run: async () => {
    await evening(21.3); const p = spot('paper'), w = beside(p, -9, 1.4); G.city.push(w, 0.6); const Z = cast('zhenya', w, { look: 'inga' }); await go('Zhenya’s round the corner, pretending to read a poster.', Z, 3.2); await talk(Z, `
      zhenya: Don’t look at the door. There are two men in there with cardboard boxes, and my editor’s helping them pack. | Не смотрите на дверь. Там двое с коробками, и мой редактор помогает им складывать.
      me: Where’s the film? | Где плёнка?
      zhenya: In my desk, under the biscuits. I’d go myself, but they’ve got a photograph of me. It’s quite a good one. | У меня в столе, под печеньем. Я бы сама пошла, но у них есть моя фотография. Довольно удачная.
      me: Have they got one of me? | А моя есть?
      zhenya: Yours is still on the film. | А ваша ещё на плёнке.`);
    const q = beside(p, 7, 1.7); G.city.push(q, 0.8); await leg(async () => { const v = kerb(q); parkAt('van', v, v.face, '#8E9296'); const B = st.drop('crate', q), W = [cast('guard', beside(p, 0.5, 1), { code: null }), cast('guard', beside(p, 11, 1.2, -1.57), { code: null })]; W[0].to = beside(p, 3.6, 1.8); W[1].to = beside(p, 9.4, 1.9); W[0].hold('bag'); if (!(await st.sneak(B, W, 'Her desk’s already in boxes, out by the van. <b>Take the one with the biscuits</b>, and don’t let them see you.', { sight: 7 }))) await beaten(W, 'They’ve seen you. So much for the biscuits.'); await go('The biscuits, and the film’s under them. <b>Take it.</b>', B, 2, { foot: true }); B.remove(); snd.play('clink'); W.forEach((n) => !n.down && n.remove()); });
    const h = spot('hospital'); await leg(async (n) => { back(Z, w); await pickup(Z, 'Get Zhenya in the car.'); if (!n) soon(1, () => void chat(`
        zhenya: We can’t use our darkroom. We can’t use anybody’s, they’ll ring round every one in Moscow. | В нашу лабораторию нельзя. И ни в чью нельзя: они обзвонят все лаборатории в Москве.
        me: Where else is it dark, and they don’t ask questions? | Где ещё темно и не задают вопросов?
        zhenya: X-ray! At Sklif! My aunt’s on nights! | Рентген! В Склифе! У меня там тётя в ночную!`)); await road.run(G.car, 'Get the film to <b>Sklif</b>, the hospital.', h, { waves: [{ at: 60, n: 1 }, { at: 260, n: 1 }, { at: 420, n: 1 }], kind: ['bumer', 'volga'], hp: 60, v: 19, r: 15 }); st.outOf(Z); });
    back(Z, beside(h, -0.7, 0.8)); const D = cast('woman', beside(h, 0.8, 0.6), { look: 'doctor' }); await go('Her aunt’s on the steps, having a cigarette in a lead apron.', D, 3.2); await talk(D, `
      woman: Is it broken? | Перелом?
      zhenya: It’s a film, Aunt Galya. | Это плёнка, тётя Галя.
      woman: Breathe in. Don’t breathe. Breathe out. Sorry, that’s habit. Come in, and shut the door properly. | Вдохните. Не дышите. Выдохните. Простите, привычка. Заходите и дверь закройте как следует.`);
    // The two frames, as she took them: outside Shchit, at noon
    const y = G.you, was = { x: y.x, z: y.z, face: y.face, hour: S.hour }, s = spot('shchit'), hide = beside(s, 9, 16); let O, R; await scene(async () => { S.hour = 12; Object.assign(y, { x: hide.x, z: hide.z }); G.city.push(y, 0.5); O = cast('orlov', beside(s, 0.7, 0.5, -1.4), { look: 'valentin' }); R = cast('grachyov', beside(s, -0.7, 0.5, 1.4), { look: 'director' }); O.watch = R.watch = false; O.idle = 'talk'; const g = beside(s, 3.4, 8); shot(g.x, 1.7, g.z, s.x, 1.5, s.z, 26); G.look.canvas.style.filter = 'grayscale(1) contrast(0.06) brightness(1.98)'; });
    try { while ((await develop()) !== 'ok') await G.wait(0.3); await st.say('zhenya: There. A millionaire, working as a doorman. | Вот. Миллионер подрабатывает швейцаром.'); await G.hud.fade(true, 400); O.remove(); const a = beside(s, -2.6, 7.4); R.face = Math.atan2(a.x - R.x, a.z - R.z); R.idle = R.pose = 'idle'; shot(a.x, 1.72, a.z, R.x, 1.52, R.z, 13); G.look.canvas.style.filter = 'grayscale(1) contrast(0.06) brightness(1.98)'; await G.wait(0.3); await G.hud.fade(false, 400); while ((await develop({ from: 0.5, to: 0.7, fast: 1.25 })) !== 'ok') await G.wait(0.3); await st.say(`
      zhenya: And the colonel. The only photograph of him there is. Kostya… | И полковник. Единственная его фотография. Костя…
      me: I can see. | Вижу.
      zhenya: He’s looking straight at you. | Он смотрит прямо на вас.
      me: No. He’s looking at my number plate. | Нет. Он смотрит на номер моей машины.`); } finally { daylight(); }
    await G.hud.fade(true, 500); R.remove(); S.hour = was.hour; Object.assign(y, { x: was.x, z: was.z, face: was.face }); await G.wait(0.3); await over(); await talk(D, `
      woman: I’ll file the negatives. Under fractures, left hand. Nobody’s ever come and asked for anything back out of fractures. | Негативы я подошью. В переломы, левая кисть. Из переломов ещё никто ничего обратно не просил.`); clue('negatives');
  } },

  { id: 'm-shield', at: 106, where: 'home', hint: 'There’s a black Volga outside your room on <b>Pyatnitskaya</b>, with its engine running.', title: 'ЩИТ', sub: 'The shield', run: async () => {
    await evening(19.5); const h = spot('home'), k = kerb(h); parkAt('volga', { x: k.x + Math.sin(k.face) * 7, z: k.z + Math.cos(k.face) * 7 }, k.face, '#0E0F12'); const R = cast('grachyov', beside(h, -0.8, 0.6), { look: 'director' }), B = gang(beside(h, 2.6, 1.2), 2, { looks: ['guard', 'guard'], stand: true }); B.forEach((n) => { n.safe = true; n.team = 'civ'; });
    await go('He’s waiting by the door.', R, 3); await talk(R, `
      grachyov: Konstantin Nikolayevich. Your landlady makes a terrible cup of tea. We talked about you for an hour. | Константин Николаевич. У вашей хозяйки ужасный чай. Мы час про вас говорили.
      me: She doesn’t know anything about me. | Она про меня ничего не знает.
      grachyov: She doesn’t. But I do. You ran a whole town for six years, and not one conviction. Do you know how rare that is? My officers couldn’t run a buffet. | Она — нет. А я знаю. Вы шесть лет держали целый город, и ни одной судимости. Представляете, какая это редкость? Мои офицеры и с буфетом не справятся.
      me: What do you want? | Что вам надо?
      grachyov: Tonight somebody’s going to try to kill Herman Orlov. I’d rather they didn’t. My own men, I’m afraid, are the ones I’m not sure of. | Сегодня вечером Германа Орлова попробуют убить. Мне бы этого не хотелось. А в своих людях я, увы, не уверен.
      grachyov: Drive him to the Metelitsa. Bring him out alive. After that we’ll talk about who you are. | Отвезите его в «Метелицу». И чтобы вышел оттуда живым. А потом поговорим о том, кто вы такой.`);
    const c = await choose([{ icon: 'hand', title: '“All right.”', sub: 'The nearer you are, the more you see.' }, { icon: 'fist', title: '“And if I don’t?”', sub: 'He’s been hoping you’d ask.' }]); S.flags.grach = c ? 'asked' : 'yes'; await talk(R, c ? `
      me: And if I don’t? | А если не повезу?
      grachyov: Then you’ll go home on the ten past nine, and you’ll never find out whose squiggle it is. Yes, I know about the squiggle. | Тогда поедете домой в девять десять и никогда не узнаете, чья закорючка. Да, про закорючку я знаю.` : `
      me: All right. I’ll drive him. | Хорошо. Отвезу.
      grachyov: Good. Clever people ask questions. Very clever people do it later. | Хорошо. Умные задают вопросы. Очень умные задают их потом.`);
    B.forEach((n) => n.remove()); R.remove(); const m = spot('mercury'), O = cast('orlov', beside(m, 0.6, 0.4), { look: 'valentin' }); G.mycar(); await go('Pick Orlov up from <b>Mercury</b>.', O, 12);
    await leg(async (n) => {
      const q = kerb(m), M = parkAt('shestisoty', q, q.face, '#15161A'); if (O.gone || n) { back(O, beside(m, 0.6, 0.4)); } if (G.car) G.leave(true); st.doing('getin', M); todo('Take the Mercedes. It’s got <b>armour in the doors</b>.', M); await st.aboard(M); await st.inside(O, M);
      if (!n) soon(1.5, () => void chat(`
        orlov: So you’re the new one. The last new one lasted till Wednesday. | А, ты новенький. Прошлый новенький дотянул до среды.
        orlov: Dyomin. Dyomin. I used to know a town with that name in it. | Дёмин. Дёмин. Знал я один город, где была такая фамилия.
        me: It was an engineer at the factory. | Это был инженер с завода.
        orlov: Watch the road. | За дорогой смотри.`)); await road.run(M, 'Drive Orlov to the <b>Metelitsa</b>.', spot('casino'), { waves: [{ at: 90, n: 1 }, { at: 280, n: 2 }], kind: ['bumer', 'devyatka'], hp: 62, v: 19, r: 16, told: {} });
    });
    const z = spot('casino'); st.outOf(O); O.mode = 'script'; O.script = (dt) => { O.pose = 'scared'; O.speed = 0; void dt; }; await leg(async () => { S.hp = Math.max(S.hp, cap() * 0.7); const L = gang(beside(z, 0, 2.2), 4, { looks: ['guard', 'rival'], hp: 50, hit: 8, bat: 1, gun: 1 }); await beaten(L, 'They’re on the door already, and they’re wearing <b>Shchit</b> jackets.'); });
    O.pose = 'idle'; await go('Get Orlov on his feet.', O, 3); await talk(O, `
      orlov: Those were his own jackets. Did you see? His own jackets. | Это же его куртки. Ты видел? Его собственные куртки.
      me: Twenty-two tonnes a month. Somebody signed for it, and it wasn’t you. | Двадцать две тонны в месяц. Кто-то за них расписался, и это не вы.
      orlov: I was twenty-six! I carried the bags! I had the cooperative, the stamp, and a very good suit. He had the pen. | Мне было двадцать шесть! Я сумки носил! У меня был кооператив, печать и очень хороший костюм. А ручка была у него.
      me: Who had the pen? | У кого?
      orlov: Not here. Tomorrow at midnight, on Red Square. It’s the only place in Moscow where nobody shoots. It frightens the tourists. | Не здесь. Завтра в полночь, на Красной площади. Единственное место в Москве, где не стреляют. Туристов жалеют.`); G.gain(1500);
  } },

  { id: 'm-marks', at: 106, where: 'casino', hint: 'Orlov won’t talk till midnight, and if they get to him first he won’t talk at all. Find out who they were. Start outside the <b>Metelitsa</b>, in daylight.', title: 'ПЯТЬ С МИНУСОМ', sub: 'Five minus', run: async () => {
    await morning(9.5); const p = spot('casino'); await st.gather(3, 'glass', beside(p, 0, 3.4), 7, 'Look round where they parked.', (k) => G.hud.page(['', 'Broken glass, from a headlamp. The left one.', 'A bit of black trim. It says BMW on it, or it did.', 'A sheet of squared paper: “21:40, he gets out. 21:41, begin.” They knew to the minute.'][k]));
    const e = spot('eat3'), A = cast('arsen', beside(e, 1.4, 1), { look: 'genka' }); G.city.push(A, 0.5); await go('Arsen has his breakfast round the corner. <b>Show him the glass.</b>', A, 3.4); await talk(A, `
      arsen: Left headlamp, BMW, the old shape. Eighty dollars, and nobody’ll touch it today. It’s Saturday. | Левая фара, БМВ, старый кузов. Восемьдесят долларов, и сегодня никто не возьмётся. Суббота.
      me: Nobody? | Никто?
      arsen: There’s Valera, by the Red Gates. He works Saturdays, he works nights, and he never asks what made the holes. | Есть Валера, у Красных Ворот. Он и по субботам работает, и по ночам, и никогда не спрашивает, откуда дырки.`);
    const g = spot('gates'), W = cast('worker', beside(g, 1, -0.4)); await go('Go and see Valera, by the <b>Red Gates</b>.', W, 3.4); await talk(W, `
      worker: We’re shut. | Закрыто.
      me: I’m looking for a BMW with one eye. | Ищу БМВ с одним глазом.
      worker: Never seen it. And it isn’t behind me. | Не видел. И за мной его нет.`);
    W.mode = 'script'; W.script = (dt) => step(W, W.x - G.you.x, W.z - G.you.z, 4.6, dt); soon(6, () => W.remove()); await wave(() => gang(beside(g, 0, 1.6), 4, { looks: ['worker', 'rival'], hp: 52, hit: 8, bat: 1 }), 'It’s behind him. So are they.');
    await leg(async () => { const k = kerb(g); mine(); const c = trip('bumer', k, kerb(spot('kotel')), 13, '#101114'); c.keep = true; await st.halt(c, 'There’s the BMW, with one eye. <b>Get in front of it till it stops.</b>'); const R = cast('rival', { x: c.x + 2.2, z: c.z + 1.2, face: 0 }); G.city.push(R, 0.5); R.idle = R.pose = 'scared'; await go('He’s got his hands up already.', R, 3.2, { foot: true }); await talk(R, `
        rival: All right! All right! It was only a test! | Всё! Всё! Это же просто проверка была!
        me: You were shooting at me. | Вы в меня стреляли.
        rival: Near you! They said near you! It’s all in the envelope! | Рядом с вами! Нам сказали: рядом! В конверте всё написано!
        me: “Dyomin, K. N. Driving, four. Fighting, five. Ran away, no. Asked who was paying, yes. Five minus.” | «Дёмин К. Н. Вождение: четыре. Драка: пять. Убежал: нет. Спросил, кто платит: да. Пять с минусом».
        me: What’s the minus for? | А минус за что?
        rival: You helped Orlov up off the floor. Somebody didn’t like that. | Вы Орлову помогли подняться с земли. Кое-кому это не понравилось.
        me: Who didn’t? | Кому?
        rival: The one who does the marking. The colonel. | Тому, кто оценки ставит. Полковнику.`); }); clue('marks');
  } },

  { id: 'm-oldnames', at: 106, where: 'lavrova', hint: 'The colonel’s been marking you. Tonight you’ll need somebody who knows his handwriting. Fetch Lavrova, near <b>Ostozhenka</b>, after ten.', title: 'СТАРЫЕ НАЗВАНИЯ', sub: 'The long way round', run: async () => {
    await evening(22.3); const p = spot('lavrova'), V = cast('lavrova', beside(p, 1.1, 0.2), { look: 'nina' }), K = kerb(p), far1 = kerb(beside(p, 32, 0)); let c;
    await leg(async () => {
      V.hold('bucket'); V.watch = false; for (const [kind, o, col] of [['volga', 5, '#8E9296'], ['bumer', -7, '#101114']]) parkAt(kind, { x: K.x + Math.sin(K.face) * o, z: K.z + Math.cos(K.face) * o }, K.face, col); const W = [cast('guard', beside(p, 5.4, 2.3, -1.9), { code: null }), cast('guard', beside(p, -5.6, 2.3, 1.9), { code: null })]; W.forEach((n) => { n.watch = false; }); back(V, beside(p, 1.1, 0.2)); V.hold('bucket');
      await go('Two cars, and they’re all watching the door. There’s a cleaner coming out with a bucket.', V, 3.2); await st.say(`
        lavrova: Don’t look at me. I’m taking the rubbish out. | Не смотрите на меня. Я мусор выношу.
        me: They’re watching for you. | Они вас караулят.
        lavrova: They’re watching for Inessa Andreyevna, from the Committee. Nobody’s looked at a woman with a bucket since nineteen sixty-one. Walk. | Они караулят Инессу Андреевну из Комитета. А на женщину с ведром с шестьдесят первого года никто не смотрит. Идёмте.`);
      c = mine(); if (G.car) G.leave(true); Object.assign(c, { x: far1.x, z: far1.z, face: far1.face, vx: 0, vz: 0 }); const off = st.each(() => { if (G.you.speed > 5 && W.some((n) => far(n.x, n.z, G.you.x, G.you.z) < 20)) st.flop('You ran. Nobody runs with the rubbish.'); }); await st.lead(V, 'Walk her to your car, round the corner. <b>Don’t run.</b>', c, { v: 1.8, r: 5 }); off(); V.hold(null); W.forEach((n) => n.remove()); });
    await leg(async (n) => { if (n) back(V, beside({ ...far1 }, 2.4, 0)); await pickup(V, 'Get her in the car.'); await chat(`
        lavrova: They’ll think about that bucket in about a minute. I’ll tell you where to go. Straight down Metrostroyevskaya. | Про ведро они через минуту сообразят. Я буду говорить, куда ехать. Прямо по Метростроевской.
        me: Down what? | По какой?
        lavrova: I learnt this city in nineteen sixty-five, Kostya. I’m not learning it again every time somebody changes his mind. | Я этот город в шестьдесят пятом выучила, Костя. Я не буду его переучивать каждый раз, когда кто-то передумал.`, 0.3);
      const Q = [['lavrova: Now Gorky Street, and don’t dawdle. | Теперь на улицу Горького, и не зевайте.', ['Tverskaya', 'By the park, over the river', 'New Arbat'], ['It used to go all the way up from the Kremlin.', 'Gorky Park’s there. It must be near.', 'It’s wide enough.'], 'm8', 'Tverskaya', 'lavrova: I stood here four hours for oranges, in seventy-four. | Я тут в семьдесят четвёртом четыре часа за апельсинами стояла.'],
        ['lavrova: Dzerzhinsky Square. They won’t shoot there. | На площадь Дзержинского. Там стрелять не станут.', ['Lubyanka', 'Kudrinskaya', 'Red Gates'], ['With the yellow building, and an empty place where a statue was.', 'One of Stalin’s seven’s on it.', 'It’s got a big enough name for it.'], 'lubyanka', 'Lubyanka', 'lavrova: There was a statue in the middle. It looked straight in at our windows. | Тут памятник стоял. Прямо в наши окна смотрел.'],
        ['lavrova: And up Kirov Street to the very end. | И по улице Кирова до самого конца.', ['Myasnitskaya, to the Red Gates', 'Ostozhenka, to the river', 'Petrovka, to the ring'], ['Kirov had it for fifty-five years.', 'You’ve just come from there.', 'The militsiya’s on it.'], 'gates', 'the Red Gates', 'lavrova: That’ll do. They’re young, they’ve only got the new map. | Достаточно. Они молодые, у них только новая карта.']];
      for (const [ask, names, subs, to, name, after] of Q) { await st.say(ask); const o = names.map((t, i) => [t, subs[i], !i]).sort((a, b) => a[0].localeCompare(b[0])), i = await choose(o.map(([title, sub]) => ({ icon: 'flag', title, sub }))), ok = o[i][2]; if (!ok) { await st.say('lavrova: No, no. That’s something else entirely. | Нет, нет. Это совсем другое.'); G.hud.page('While you’re turning round, somebody catches up.'); } await road.run(G.car, `That’s <b>${name}</b> now. Get there.`, spot(to), { waves: ok ? [{ at: 90, n: 1 }] : [{ at: 25, n: 1 }, { at: 140, n: 1 }], kind: ['bumer', 'volga'], hp: 58, v: 18.5, r: 17 }); void chat(after); await wait(2.2); }
      await road.run(G.car, 'And now <b>Red Square</b>. Nobody’s ever dared to change that one.', kerb(spot('square')), { r: 18 }); st.outOf(V); });
    S.hour = Math.max(S.hour, 23.4); await talk(V, `
      lavrova: You go first. If we walk in together, he’ll think it’s an inspection. | Идите вперёд. Если мы придём вдвоём, он подумает, что это проверка.
      me: It is an inspection. | Это и есть проверка.
      lavrova: Yes. Ten years late. | Да. С опозданием на десять лет.`);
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
    O.mode = V.mode = 'script'; O.script = V.script = () => { O.pose = V.pose = 'scared'; O.speed = V.speed = 0; }; snd.play('shot', 6); G.hud.page('Two cars, and no lights. So much for the tourists.');
    await wave(() => gang(beside(p, -7, -6), 3, { looks: ['guard', 'rival'], hp: 50, hit: 8, bat: 1 }), 'Keep them off Orlov and Lavrova. <b>1 of 2</b>'); await wait(1); await wave(() => gang(beside(p, 6, -8), 4, { looks: ['guard', 'rival', 'lad'], hp: 52, hit: 8, bat: 1, gun: 1 }), 'Keep them off Orlov and Lavrova. <b>2 of 2</b>');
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
      me: My father came to the front door with a folder. I’ll start right at the bottom, and count every floor. | Отец шёл с папкой через парадный вход. А я начну с самого низа и пересчитаю все этажи.
      lavrova: Then take a pencil, Kostya. Not a pen. You can still rub pencil out. | Тогда возьмите карандаш, Костя. Не ручку. Карандаш ещё можно стереть.`);
  }, done: () => { S.flags.act1 = true; } },

  { id: 'm-sunday', at: 106, where: 'home', hint: 'Tomorrow you start work for him, and he’ll go through your things. You’ve still got the delivery note. Go <b>home</b>, and think of somewhere to put it.', title: 'ВОСКРЕСЕНЬЕ', sub: 'Sunday', run: async () => {
    await morning(11); const h = spot('home'), N = cast('nyura', beside(h, 0.4, -0.3), { look: 'vera' }); G.city.push(N, 0.4); await go('Baba Nyura’s in the doorway, with her arms folded.', N, 3); await talk(N, `
      nyura: Two young men came about the wallpaper. They took it down, looked behind it, and stuck it back up. | Двое молодых людей приходили насчёт обоев. Сняли, посмотрели, что за ними, и обратно приклеили.
      me: Did they say where they were from? | Сказали, откуда?
      nyura: They said they were from the wallpaper shop. Both of them wiped their feet. The police never wipe their feet. | Сказали, из обойного магазина. И ноги вытерли, оба. Милиция ног никогда не вытирает.
      nyura: They’ve hung it straighter than it was. I don’t like it. | Ровнее поклеили, чем было. Не нравится мне это.`);
    const i = await choose([{ icon: 'bag', title: 'Left luggage, Kazansky station', sub: 'A locker with a number on it. You choose the number.' }, { icon: 'car', title: 'Arsen’s taxi', sub: 'Under the back seat. Nobody’s looked there since 1989.' }, { icon: 'paper', title: 'The bookstall on the Arbat', sub: 'In volume six of Pushkin. It’s letters. Nobody reads the letters.' }]), P = [['kazansky', 'the <b>station</b>', 'Locker 214. You set it to 1405, for the fourteenth of May. That’s paid for until the spring.'], ['eat3', '<b>Arsen’s taxi</b>. He’s having his lunch', 'It goes in between a glove, a jar of plum sauce, and a summons from 1991. He says it’s in good company.'], ['books', 'the <b>Arbat</b>', 'Volume six. Lavrova writes the price inside, in pencil: forty thousand roubles. That ought to do it.']][i]; S.flags.hid = P[0];
    await leg(async () => { mine(); await shake('volga', 'There’s a grey Volga at the end of the street, and it goes where you go. <b>Lose it.</b> Drive fast, turn often, or take the metro.'); }); const q = spot(P[0]); await go(`Nobody behind you. Take the note to ${P[1]}.`, q, 6); G.hud.page(P[2]); snd.play('clink'); await wait(3);
    await go('One more thing. There’s a telephone office on <b>Tverskaya</b>, for ringing other towns. Ring Mum.', spot('m8'), 5, { foot: true }); snd.play('tick'); await st.say(`
      mum: Have you eaten? | Ты поел?
      me: I’ve eaten. I found the room, Mum. It’s a fish restaurant now. | Поел. Я нашёл кабинет, мам. Там теперь рыбный ресторан.
      mum: He never liked fish. | Отец рыбу не любил.
      mum: You said you’d be back on Friday. That’s three Fridays. | Ты говорил, что в пятницу вернёшься. Уже три пятницы прошло.
      me: I’ve got a job here. | Я тут на работу устроился.
      mum: What sort of a job? | На какую?`);
    const c = await choose([{ icon: 'hand', title: '“With the man who made the call.”', sub: 'She’ll hear it in your voice anyway.' }, { icon: 'no', title: '“In an office. Doors, mostly.”', sub: 'It’s nearly true.' }]); S.flags.mumknows = !c; if (!c) mark('honest'); await st.say(c ? `
      me: In an office, as a guard. Opening doors, mostly. | В контору, охранником. В основном двери открывать.
      mum: You took a breath before you said that. Your father used to do that. | Ты вдохнул, прежде чем ответить. Отец тоже так делал.` : `
      me: With the man who rang the factory. I’m going to sit in his office until I’ve counted everything he’s got. | К человеку, который звонил на завод. Буду сидеть у него в конторе, пока всё не пересчитаю.
      mum: Then wear the good tie. And eat something hot, Kostya. | Тогда надень хороший галстук. И горячее ешь, Костя.`); S.hour = 20;
  } },
];
// What it says at the top once it's all over
export const rest = 'It’s all been counted. <b>The city’s yours</b>.';
void rnd; void Npc;

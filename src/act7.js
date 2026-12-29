// Krysha 2, act seven: The Campaign, the chapters in between. He's standing against the man who passed the order on. He knows it, and he can't say so yet.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, clue, evening, go, leg, morning, now, talk, todo, until, wait, beaten, ram, wheels, trip, parkAt, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock, beats } from './games.js';
import { paper } from './puzzles.js';
import { secs, scared } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, before, procession, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT7 = [
  { id: 'm-bus', where: 'nyura', hint: 'You’ve got four per cent, and you’re not on television, not even the weather. Belova says that if they won’t come to you, you’ll go to them. She’s bought something. It’s outside <b>Nyura’s</b>.', title: 'АВТОБУС', sub: 'The bus', run: async () => {
    await morning(9); const p = spot('nyura'); await see('belova', beside(p, 1.4, 0.8), 'lena', '', `
      belova: It’s from a collective farm. It’s got two hundred thousand kilometres on it, and a goat’s eaten one of the seats. | Из колхоза. Двести тысяч пробега, и одно сиденье съела коза.
      me: Does it stop? | А тормозит?
      belova: It did this morning. | Утром тормозил.`); let bus; await leg(async () => { const k = kerb(p); bus = parkAt('bus', { x: k.x + Math.sin(k.face) * 8, z: k.z + Math.cos(k.face) * 8 }, k.face, '#D9B23A'); st.doing('getin', bus); todo('“COMMON ROOF”, it says, down both sides. Senka painted it, so it says it twice. <b>Get in.</b>', bus); await st.aboard(bus); await road.run(bus, ['The market at <b>Park Kultury</b>. Speak to anybody who stands still. <b>1 of 4</b>', 'The students at <b>Smolenskaya</b>. <b>2 of 4</b>'], [spot('m9'), spot('m5')], { r: 19, waves: [], kind: 'volga' }); G.leave(true); });
    const s = spot('m5'); crowd(beside(s, 0, 2), 7, { looks: ['girl', 'lad', 'clerk', 'woman'], wide: 12, deep: 4, face: Math.PI }); await see('senka', beside(s, 3, 1), '', 'Senka’s under the bus. You can see his feet.', `
      senka: Don’t start it! Somebody’s been under here before me! The brake pipe’s been cut, and they’ve tied a bow in it! | Не заводи! Тут до меня кто-то лазил! Тормозной шланг перерезан, и ещё бантиком завязали!
      me: Can you mend it? | Починишь?
      senka: If you hit where I point! | Если будешь бить туда, куда покажу!`); let n = 0; while (n < 5) { n = await beats({ n: 6, gap: 1.15, label: 'Hit it' }); if (n < 5) await st.say('senka: That was my thumb! | Это был мой палец!'); } await leg(async () => { const W = cast('rival', beside(s, 14, 3)); await go('There’s a man on the corner with oil on his cuffs. He’s waiting to see it go down the hill.', W, 8, { foot: true }); await chase(W, 'He’s seen that you’ve seen him. <b>Catch him.</b>', { v: 5.4 }); }); await talk(st.who('rival'), `
      rival: They said it was a circus bus! | Мне сказали, это автобус цирка!
      me: There’d have been a bear in it, then. | Тогда в нём был бы медведь.`); await leg(async (k) => { if (!bus || bus.gone || k) bus = parkAt('bus', kerb(s), kerb(s).face, '#D9B23A'); st.doing('getin', bus); todo('Two more. <b>Get back in the bus.</b>', bus); await st.aboard(bus); await road.run(bus, ['The factory shift at <b>Belorusskaya</b>. <b>3 of 4</b>', 'And everybody who’s got nowhere else to be, at <b>Three Stations</b>. <b>4 of 4</b>'], [spot('m7'), spot('kazansky')], { r: 20, waves: [{ at: 300, n: 1 }, { at: 900, n: 1 }], kind: 'volga', hp: 56, v: 15 }); G.leave(true); }); await see('belova', beside(spot('kazansky'), 1.4, 1), 'lena', '', `
      belova: Nine per cent. You talked to three thousand people, and you asked every one of them which lift. | Девять процентов. Вы поговорили с тремя тысячами человек, и у каждого спросили, в каком подъезде лифт.
      belova: And there’s a film of you on the nine o’clock news. You’re drunk, and you’re hitting a waiter. | А в девятичасовых новостях фильм про вас. Вы пьяный и бьёте официанта.
      me: When was that? | Когда это?
      belova: It wasn’t. That’s what’s so clever about it. | Никогда. В этом вся прелесть.`); mark('people'); clue('nine');
  } },

  { id: 'm-double', where: 'theatre', hint: 'Somebody in a jacket like yours hit a waiter for the cameras. Senka knows that walk: he’s seen it on a stage. The <b>theatre</b> on Kamergersky.', title: 'ДРУГОЙ ДЁМИН', sub: 'The other Dyomin', run: async () => {
    await evening(19.3); const p = spot('theatre'); await see('senka', beside(p, -2.4, 0.8), '', 'Senka’s got two tickets, and he’s nearly paid for one of them.', `
      senka: He’s Third Gravedigger tonight. He was you on Tuesday. | Сегодня он третий могильщик. А во вторник был тобой.
      me: Is he any good? | Он хоть хороший?
      senka: He’s a better you than you are. You never wave your arms. | Он тебя играет лучше, чем ты сам. Ты-то руками не машешь.`); const d = beside(p, 7, 0.2); G.city.push(d, 0.6); const dr = shut(d); await leg(async () => { const W = [cast('guard', beside(p, 1, 1.2, 1.57), { code: null }), cast('guard', beside(p, 12, 1.4, -1.57), { code: null })]; W[0].to = beside(p, 8, 1.8); W[1].to = beside(p, 4, 0.8); if (!(await st.sneak(d, W, 'There are Shchit men on the front. Go round to the <b>stage door</b>.', { sight: 6.5 }))) await beaten(W, 'During the overture. Nobody’ll notice.'); }); while ((await lock({ pins: 3 })) !== 'open') await wait(0.3); dr.open(); await wait(0.7); await later(20.6, '20:36', 'Act two. The graveyard'); await leg(async () => { const D = cast('double', beside(p, 4, 2)); D.hold('bottle'); void chat(`
        double: Alas, poor… oh, God. It’s him. | Бедный… о боже. Это он.
        double: Stage left! Which way’s stage left? | Влево! Где тут влево?`); await chase(D, 'He’s gone through the scenery, and out at the front. He’s still holding a skull. <b>Catch him.</b>', { v: 5.5 }); }); const D = st.who('double'); await talk(D, `
      double: I thought it was a comedy! They gave me a jacket, and four hundred dollars, and a real waiter! | Я думал, это комедия! Мне дали куртку, четыреста долларов и настоящего официанта!
      me: Who did? | Кто дал?
      double: The gentleman from New Arbat, who does the news. He said, “Be more provincial.” | Господин с Нового Арбата, из новостей. Он сказал: «Будьте провинциальнее».
      me: They’re all still in their seats in there. Go and tell them. | Там весь зал ещё сидит. Идите и расскажите.
      double: On the stage? By myself? With no script? | На сцене? Один? Без текста?
      me: It’s the best part you’ll ever get. | Лучшей роли у вас не будет.`); await black(async () => { G.hud.card('МОНОЛОГ', 'Eleven minutes, and four curtain calls', 3.4); await G.wait(2.6); snd.play('hero'); await st.say(`
      double: And I said to him: but the real one doesn’t drink! And he said: who’s going to check? | А я ему говорю: но настоящий же не пьёт! А он мне: да кто проверит?
      double: Ladies and gentlemen, I hit that waiter for four hundred dollars. And he hit me back for nothing. | Дамы и господа, я ударил официанта за четыреста долларов. А он мне сдачи дал бесплатно.`); }); await fight(beside(p, 0, 1.8), 4, 'The gentleman from New Arbat’s sent somebody to close the play.', { looks: ['guard'], hp: 58 }); await see('belova', beside(p, 1.2, 0.8), 'lena', 'Belova’s laughing. She does it as if she’s out of practice.', `
      belova: Fifteen. They’re not laughing at you any more. They’re laughing next to you. | Пятнадцать. Они больше не над вами смеются. Они смеются вместе с вами.
      belova: He’ll have to debate you now. He’ll hate it. | Теперь ему придётся выйти на дебаты. А он их ненавидит.`); mark('people'); clue('fifteen');
  } },

  { id: 'm-tell', where: 'slab', hint: 'There’s another copy of the cassette, and this one’s been cut. It goes out on Sunday. Belova’s on <b>New Arbat</b>, and she’s stopped smoking, so it’s serious.', title: 'РАССКАЖИ САМ', sub: 'Tell it yourself', run: async () => {
    await morning(11); const p = spot('slab'); const B = await see('belova', beside(p, 0.6, 0), 'lena', 'Belova’s got it on the little television in her office window.'); await talk(B, [`
      belova: You showed them your copy. They’ve got a shorter one. In theirs, nobody gets up again. | Вы показали свою запись. А у них запись короче. На ней никто с земли не встаёт.
      me: He got up. He called me a word I’d never heard. | Он встал. И назвал меня словом, которого я не знал.`, `
      belova: You know you bought the only copy? This is the other only copy. | Помните, вы купили единственную копию? Это вторая единственная.`, `
      belova: You know you took the only copy? This is the other only copy. | Помните, вы забрали единственную копию? Это вторая единственная.`][S.flags.tape || 0]); await talk(B, `
      belova: Four minutes. A bat, a kiosk, a man on the ground. And your face, very clear, aged twenty-one. | Четыре минуты. Бита, ларёк, человек на земле. И ваше лицо, очень чётко. Вам там двадцать один год.
      me: That’s true. All of it. | Это правда. Вся.
      belova: It’s been cut, Konstantin. There’s a join. Something came after the bat. | Она смонтирована, Константин. Там склейка. После биты что-то было.
      belova: The man who filmed it does weddings now. He’s at the Ukraina. | Тот, кто снимал, теперь свадьбы снимает. Он в «Украине».`); const u = spot('ukraina'); await drive(null, p, 'Find the cameraman. The <b>Hotel Ukraina</b>.', u, {}); await leg(async () => { const M = cast('man', beside(u, 4, 2)); M.hold('case'); void chat('man: I don’t do politics! I do brides! | Я политику не снимаю! Я невест снимаю!'); await chase(M, 'He knows you. He’s known you since you were twenty-one. <b>Catch him.</b>', { v: 5.2 }); }); await talk(st.who('man'), `
      man: I filmed the whole day! The market, the kiosk, all of it! They only bought the first four minutes! | Я весь день снимал! Рынок, ларёк, всё! А купили только первые четыре минуты!
      me: What’s on the rest? | А что на остальном?
      man: Don’t you remember? You went and got a lorry. You gave out bread till it got dark. There’s an hour and a half of you, giving out bread. | Вы не помните? Вы грузовик пригнали. Хлеб раздавали, пока не стемнело. Полтора часа, как вы хлеб раздаёте.
      me: Nobody films the bread. | Хлеб никто не снимает.
      man: I did. It was good light. | Я снял. Свет хороший был.`); await fight(beside(u, 2, 2), 4, 'They only bought four minutes. They’ve come for the other ninety.', { looks: ['guard', 'rival'], hp: 58 }); await drive(null, u, 'There’s a live programme on at noon. <b>New Arbat</b>, before they lock the doors.', p, { secs: secs([p], 9.5), late: 'The red light’s gone off. There’s a man doing a pancake recipe.', waves: [{ at: 60, n: 1 }, { at: 260, n: 1 }], block: 420, kind: 'volga', hp: 64, v: 20 }); await later(12, '12:00', 'Live. Nobody’s asked you'); await st.say(`
      host: We’re… there seems to be a… Mr Dyomin, you’re not in the programme. | У нас… тут, кажется… Господин Дёмин, вас нет в программе.
      me: I know. I’ve brought a cassette. It’s got a bat on it. I’d like you to hear about it from me. | Знаю. Я кассету принёс. Там бита. Хочу, чтобы вы услышали это от меня.`); const c = await ask('told', ['paper', 'Tell them everything', 'The kiosk, his name, and what he said. And then the bread.', { honest: 3 }], ['hand', 'Tell them why', 'You were twenty-one, and there wasn’t any other work.', { people: 1 }], ['no', 'Only show them the bread', 'It’s true as well.', { money: 1 }]); await st.say([`
      me: I hit a man called Gennady, because he hadn’t paid. He was forty-one. I’ve been to see him since. He made me tea. | Я ударил человека по имени Геннадий, потому что он не заплатил. Ему был сорок один. Я к нему потом ездил. Он мне чаю налил.
      me: I’m not asking you to forget it. I want you to know it. | Я не прошу забыть. Я хочу, чтобы вы знали.`, `
      me: There were two sorts of work in our town: the factory, and this. The factory had stopped. | В нашем городе было два вида работы: завод и вот это. Завод стоял.`, `
      host: That’s… quite a lot of bread. | Это… очень много хлеба.`][c]); say(c === 2 ? 'By Monday everybody’s asking what was in the first four minutes.' : 'On Sunday they don’t show it. There’s nothing left on it that anybody hasn’t heard.'); clue('bread');
  } },

  { id: 'm-taxis', where: 'arsen', hint: 'They can’t touch you, so they’ve started on your friends. Arsen’s been arrested for having a red car. All the other drivers are at his <b>lock-up</b>.', title: 'КОЛЬЦО ВСТАЛО', sub: 'The ring stops', run: async () => {
    await morning(10); const p = spot('arsen'); crowd(beside(p, 0, 1), 6, { looks: ['man', 'worker', 'lad', 'genka'], wide: 12, deep: 3 }); await see('senka', beside(p, 1, 0.6), '', '', `
      senka: They took him at five in the morning! They said the car was a weapon! | В пять утра забрали! Сказали, машина — это оружие!
      senka: So the drivers have stopped. All of them. All the way round the ring. Listen! | Ну и водители встали. Все. По всему кольцу. Слышишь?
      me: I can’t hear anything. | Ничего не слышу.
      senka: That’s what I mean! | Вот и я про то!`); const h = spot('hospital'), g = spot('gates'), F = kerb(g); for (const o of [-16, -8, 0, 8]) parkAt('semyorka', { x: F.x + Math.sin(F.face) * o + Math.cos(F.face) * 1, z: F.z + Math.cos(F.face) * o - Math.sin(F.face) * 1 }, F.face + 0.4 * (o > 0 ? 1 : -1), '#D9B23A'); await leg(async () => { const k = kerb(spot('hotel')), V = parkAt('van', k, k.face, '#F2F2EE'); await wheels('There’s an ambulance stuck behind them at the <b>Leningradskaya Hotel</b>. Get to it.', beside(k, 3, 0), 20); st.doing('getin', V); todo('The driver’s gone for help. There’s somebody in the back. <b>Take it.</b>', V); await st.aboard(V); await road.run(V, ['Go round by the <b>Red Gates</b>. They’ll open up if they see it’s you.', 'They’re moving! Now <b>Sklif</b>.'], [spot('gates'), h], { secs: secs([spot('gates'), h], 8.5), late: 'He’ll live. But he’ll tell people whose fault it was, and he’ll be right.', r: 20 }); G.leave(true); }); await see('rudakov', beside(h, 1, 1), '', 'The major’s waiting for you at <b>Sklif</b>, with his bicycle clips on.', `
      rudakov: They’ve got Arsen in the cellar at Petrovka. There’s no charge. They’re trying to think of one. | Арсен в подвале на Петровке. Обвинения нет. Придумывают.
      me: How do we get him out? | Как его вытащить?
      rudakov: I haven’t got the keys any more. But there’s a law: no charge by noon, and they’ve got to let him out. All I have to do is stand next to the clock. | Ключей у меня больше нет. Зато есть закон: не предъявят обвинение до полудня — обязаны выпустить. Мне надо только стоять рядом с часами.`); const m = spot('militsiya'), c = await ask('arsenout', ['paper', 'The clock', 'Stand on the steps till noon, whatever happens.', { honest: 2 }], ['wrench', 'The keys', 'It’s quicker.', { iron: 1 }]); await drive(st.who('rudakov'), beside(h, 1, 1), '<b>Petrovka</b>. The major’s coming with you.', m, {}); if (c) { const d = beside(m, 7, 0.3); G.city.push(d, 0.6); const dr = shut(d); await go('The cells have a door of their own, round the side. <b>Get to it.</b>', d, 2, { foot: true }); while ((await lock({ pins: 5, speed: 0.85 })) !== 'open') await wait(0.3); dr.open(); await wait(0.5); await fight(beside(m, 2, 1.8), 4, 'So much for quick.', { looks: ['guard'], hp: 60 }); } else await stand(beside(m, 0, 2), [3, 4, 4], 'They’d like you to stop standing there. <b>Eleven forty. Eleven fifty. Noon.</b>'); await see('arsen', beside(m, 1.4, 0.8), 'genka', '', `
      arsen: They asked me who I work for! I said, brother, look out of the window! | Они спрашивают: на кого работаешь? Я говорю: брат, посмотри в окно!
      arsen: Is it true the whole ring stopped? For me? | Правда, что всё кольцо встало? Из-за меня?
      me: And then it moved, for an ambulance. | А потом разъехалось, чтобы скорую пропустить.
      arsen: That’s even better. What can I guard for you? | Это ещё лучше. Что тебе посторожить?
      me: Ballot boxes. | Урны.`); mark('people'); clue('ringstopped');
  } },

  { id: 'm-pencils', where: 'books', hint: 'Grachyov’s backing both of you, so it’s already been counted. Unless somebody else counts it as well. Lavrova’s bought up every exercise book on the <b>Arbat</b>.', title: 'ТЫСЯЧА КАРАНДАШЕЙ', sub: 'A thousand pencils', run: async () => {
    await evening(18.5); const p = spot('books'); await see('lavrova', beside(p, 0.8, 0.5), 'nina', '', `
      lavrova: They’ll write down whatever number they like. We can’t stop that. But they’ve got to let people sit in the room. | Они запишут какую угодно цифру. Этого не остановить. Но они обязаны пускать в зал людей.
      lavrova: One chair, one exercise book, one pencil. Somebody comes in to vote, and you make a stroke. That’s all. | Один стул, одна тетрадь, один карандаш. Вошёл человек голосовать — ставите палочку. И всё.
      me: And that’s enough? | И этого хватит?
      lavrova: That’s what frightens them, Kostya. They’ve never met anybody who only counts. | Этого они и боятся, Костя. Они ни разу не видели человека, который просто считает.`); let n = 0; while (n < 8) { n = await beats({ n: 10, gap: 0.95, quicken: 0.97, label: 'One stroke each', skip: [3, 7] }); if (n < 8) await st.say('lavrova: The man with the ladder wasn’t voting. Again. | Человек со стремянкой не голосовал. Ещё раз.'); } const L = ['aid1', 'm9', 'm5', 'm7', 'kazansky'], T = ['The pensioners by the <b>chemist’s</b>. They’ve been counting all their lives. <b>1 of 5</b>', 'The night shift at <b>Park Kultury</b>. <b>2 of 5</b>', 'The students at <b>Smolenskaya</b>. <b>3 of 5</b>', 'The engine drivers at <b>Belorusskaya</b>. <b>4 of 5</b>', 'And the trains. <b>Kazansky</b>. A bundle for every town from here to the sea. <b>5 of 5</b>']; await leg(async () => { mine(); await wheels('A thousand of them, in the back. <b>Get in.</b>', mine(), 6); await road.run(G.car, T, L.map(spot), { waves: [{ at: 260, n: 1 }, { at: 800, n: 1 }, { at: 1500, n: 2 }, { at: 2200, n: 1 }], block: 1800, kind: ['volga', 'bumer'], hp: 62, v: 19.5, r: 19 }); }); await see('foreman', beside(spot('kazansky'), 0.6, 1), '', 'There’s somebody on the platform with an empty mailbag.', `
      foreman: Four thousand one hundred and six of us, and we can all count to four thousand one hundred and six. | Нас четыре тысячи сто шесть, и каждый умеет считать до четырёх тысяч ста шести.
      foreman: Give me the pencils. | Давай карандаши.`); mark('honest'); clue('thousand');
  } },

  { id: 'm-count', where: 'chamber', hint: 'They’re announcing it at midnight: fifty-two per cent, for Karelin. They finished counting on Thursday. Lavrova’s got the other numbers. The <b>Chamber</b>, now.', title: 'ПОДСЧЁТ', sub: 'The count', run: async () => {
    if (S.hour < 20 && S.hour > 3) await later(21); const p = spot('chamber'); await see('lavrova', beside(p, 0.8, 0.6), 'nina', '', `
      lavrova: The exercise books are coming in to the yards. I’ve got forty. I need all sixty-four, or it’s only an opinion. | Тетради собирают по дворам. У меня сорок. Нужны все шестьдесят четыре, иначе это просто мнение.
      me: And if I bring them? | А если привезу?
      lavrova: Then it’s arithmetic. | Тогда это арифметика.`); const L = ['m2', 'gorky', 'm6', 'court']; await leg(async () => { mine(); await wheels('Three hours. <b>Get in.</b>', mine(), 6); await road.run(G.car, ['<b>Tretyakovskaya</b>. Masha’s got them, in a pram. <b>1 of 4</b>', '<b>Gorky Park</b>. <b>2 of 4</b>', '<b>Barrikadnaya</b>. <b>3 of 4</b>', 'And the last ones, from the <b>court</b>. The judge counted that one herself. <b>4 of 4</b>'], L.map(spot), { secs: secs(L.map(spot), 9), late: 'Midnight. He’s already thanking everybody.', waves: [{ at: 160, n: 1 }, { at: 700, n: 2 }, { at: 1500, n: 2 }], block: 1100, kind: ['volga', 'bumer'], hp: 66, v: 20.5, r: 18 }); }); const c = spot('court'), q = beside(c, 0, 3); crowd(q, 9, { wide: 16, deep: 5, face: 0 }); await see('judge', beside(c, 0.8, 0.5), '', '', `
      judge: They’ve shut Mokhovaya. There are lorries across it. You’ll have to walk. | Моховую перекрыли. Поперёк стоят грузовики. Придётся пешком.
      me: There are two hundred men there. | Там двести человек.
      judge: Look behind you. | Обернитесь.`); await leg(async () => { const F = []; for (let i = 0; i < 9; i++) { const n = cast(['woman', 'worker', 'babushka', 'man', 'girl', 'lad', 'klava', 'clerk', 'raisa'][i], beside(c, (i - 4) * 1.2, 4 + (i % 3)), { code: null }); n.watch = false; n.mode = 'script'; n.script = (dt) => { const y = G.you, d = far(n.x, n.z, y.x, y.z); step(n, y.x - n.x, y.z - n.z, d > 5 + (i % 3) * 1.6 ? Math.min(6, 1.5 + d * 0.2) : 0, dt); }; F.push(n); } await go('They’ve come out of the houses. Hundreds of them. They don’t say anything. <b>Walk to the Chamber, and they’ll walk with you.</b>', beside(p, 0, 9), 6, { foot: true }); }); await st.say(`
      guard: Where are you all going? | Вы все куда?
      babushka: We’ve brought our homework, dear. | Домашнюю работу несём, милый.`); say('The men look at the exercise books. One of them moves his lorry.'); await later(23.9, '23:54', 'Out loud'); await black(async () => { await st.say(`
      lavrova: Yard one. Three hundred and twelve strokes. The protocol says nine hundred. | Двор первый. Триста двенадцать палочек. В протоколе девятьсот.
      lavrova: Yard two. Four hundred and six. The protocol says one thousand one hundred. | Двор второй. Четыреста шесть. В протоколе тысяча сто.
      me: She read for an hour and ten minutes. Nobody coughed. | Она читала час десять. Никто не кашлянул.`); const k = S.flags.ballots === 'kept'; G.hud.card(k ? '50,9 %' : '50,2 %', 'Dyomin, K. N.', 4.4); snd.play('hero'); await G.wait(3.4); }); await see('belova', beside(p, 1, 0.8), 'lena', 'Belova’s crying. It looks as though it’s for the first time.', `
      me: How many people voted? Really? | Сколько человек проголосовало? На самом деле?
      belova: Do you want to know that tonight? | Вы хотите знать это сегодня?
      me: I want to know it to the last one. | Я хочу знать всех, до последнего.`); mark('honest', 2); clue('strokes');
  } },

  { id: 'm-dawn', where: 'white', hint: 'You’ve won, and Karelin won’t come out. There are soldiers round the <b>White House</b>, and nobody’s told them whose they are.', title: 'РАССВЕТ', sub: 'The White House at dawn', run: async () => {
    await later(4.8, '4:50', 'It’s getting light'); const p = spot('white'), L = crowd(beside(p, 0, 2), 6, { looks: ['militsiya', 'guard'], wide: 14, deep: 3, pose: 'idle' }); st.know('guard', L[1]); await see('rudakov', beside(p, 0, 12, Math.PI), '', 'The major’s got one car, two men, and a bicycle.', `
      rudakov: I could try it. We’d last about a minute and a half. | Могу попробовать. Продержимся минуты полторы.
      me: No. I’ll go and ask. | Не надо. Я пойду спрошу.`); await go('Walk up to the soldiers. <b>Slowly, with your hands where they can see them.</b>', L[1], 3.4, { foot: true }); await talk(L[1], `
      guard: Stop there. We’ve got orders. | Стойте. У нас приказ.
      me: Whose? | Чей?
      guard: The President’s. | Президента.`); const c = await ask('soldiers', ['hand', '“When were you last paid?”', 'Look at his boots.', { people: 1 }], ['paper', '“Then read this. It’s got the numbers.”', 'Lavrova’s added them up for him.', { honest: 1 }], ['fist', '“You’re talking to him.”', 'Say it quietly.', { iron: 1 }]); await talk(L[1], [`
      me: When were you last paid? | Когда вам в последний раз платили?
      guard: In September. | В сентябре.
      me: It’ll be Friday. In your hand. | В пятницу заплатят. В руки.
      guard: He’s on the top floor. The lift’s off. | Он на последнем этаже. Лифт отключён.`, `
      me: Then read this. We counted it by hand. | Тогда прочтите вот это. Мы считали вручную.
      guard: My mum was one of these. She sat there for fourteen hours. | Моя мама там сидела. Четырнадцать часов.
      guard: He’s on the top floor. The lift’s off. | Он на последнем этаже. Лифт отключён.`, `
      me: You’re talking to him. | Вы с ним разговариваете.
      guard: …Yes, sir. He’s on the top floor. The lift’s off. | …Так точно. Он на последнем этаже. Лифт отключён.`][c]); L.forEach((n) => { n.mode = 'stand'; }); await fight(beside(p, 0, 1), 4, 'The soldiers have moved. His own guards haven’t. <b>1 of 2</b>', { looks: ['guard'], hp: 62 }); await fight(beside(p, 3, 1.4), 4, 'The stairs. <b>2 of 2</b>', { looks: ['guard'], hp: 64, gun: 1 }); await black(async () => { for (const n of [...G.folk]) if (n.down) n.remove(); G.hud.card('СЕДЬМОЙ ЭТАЖ', 'He’s in the last office, in his coat, feeding paper into a stove', 3.2); await G.wait(2.6); }); const K = await see('karelin', beside(p, 0.8, 0.2), 'changer', 'He’s walked down with you, all seven floors. There’s soot on his cuffs.', `
      karelin: You drove me round this city once. You were very good. | Вы меня однажды по городу возили. Очень хорошо возили.
      me: The ninth of May, nineteen ninety. Ten past two. | Девятое мая девяностого. Десять минут третьего.
      karelin: I don’t… | Я не…
      me: “There’s an engineer coming on Monday.” | «В понедельник приезжает инженер».
      karelin: Oh. That. I only passed it on. Somebody rang me. | А. Это. Я только передал. Мне самому позвонили.
      me: Who? | Кто?
      karelin: How should I know? He didn’t give his name. One doesn’t ask. | Откуда мне знать? Он не представился. О таком не спрашивают.
      me: You killed a man, and you didn’t ask who wanted it. | Вы убили человека и не спросили, кому это надо.
      karelin: I thought you’d understand. You’ve worked there. | Я думал, вы поймёте. Вы же там работали.`); await see('rudakov', beside(p, 2.2, 0.8), '', '', `
      rudakov: Anton Sergeyevich Karelin. I’m going to read you something. It’s long, and I’m going to read all of it. | Антон Сергеевич Карелин. Я вам сейчас кое-что зачитаю. Это длинно, но я прочту всё.`); await black(async () => { K.remove(); await G.wait(1); await st.say(`
      me: He never told me who’d rung him. I don’t think he was hiding it. I think he’d really never wondered. | Он так и не сказал, кто ему звонил. По-моему, не скрывал. По-моему, правда никогда не задумывался.
      me: And then somebody gave me the keys. | А потом кто-то отдал мне ключи.`); }); mark('honest'); clue('passedon');
  } },
];
void rnd; void ram; void trip; void soon; void limit; void noLimit; void now; void paper; void scared; void leave; void calmly; void before; void procession; void pickup; void wave; void back; void evening; void black;

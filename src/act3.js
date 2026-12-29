// Krysha 2, act three: Two Sets of Books. He works for Grachyov by day and undoes it by night, and looks for whoever's on the other end of line five.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, parkAt, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock, beats } from './games.js';
import { paper, match, ribbon } from './puzzles.js';
import { secs, idle, scared, calm, act } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, before, follow, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT3 = [
  { id: 'm-towns', where: 'books', hint: 'Thirty-one calls, to thirty-one towns. Lavrova’s been writing letters. She’s got three addresses in Moscow for you, at the <b>bookstall</b>.', title: 'ТРИДЦАТЬ ОДИН ГОРОД', sub: 'Thirty-one towns', run: async () => {
    await act('АКТ ТРЕТИЙ', 'Two sets of books. February 2001'); await morning(10.5); const b = spot('books'); await see('lavrova', beside(b, 0.8, 0.5), 'nina', 'Lavrova’s wearing two coats and selling Chekhov.', `
      lavrova: Thirty-one names, and every one of them had an accident. One had two. | Тридцать одна фамилия, и с каждым несчастный случай. С одним два раза.
      me: Is there anybody left to ask? | Спросить-то есть у кого?
      lavrova: A widow, a son, and a man who fell under a tram and lived. All three moved to Moscow. People do, when they want not to be found. | Вдова, сын и человек, который попал под трамвай и выжил. Все трое в Москве. Сюда едут, когда хотят, чтобы не нашли.
      me: What am I asking them? | Что мне у них спросить?
      lavrova: What they had in common. They didn’t know each other, Kostya. Somebody had a list. | Что у них общего. Они друг друга не знали, Костя. У кого-то был список.`);
    const w = spot('m2'), W = await see('woman', beside(w, 1.4, 1), '', 'The widow first. She sells flowers at <b>Tretyakovskaya</b>.', `
      woman: He weighed the cement for the dam. Every sack was four kilos short. He thought it was a mistake! | Он цемент на плотине взвешивал. В каждом мешке не хватало четыре кило. Он думал, ошибка!
      me: Who did he tell? | Кому он сказал?
      woman: He wrote it all down, and posted it. He put his best handwriting on. | Всё записал и отправил. Самым красивым почерком.
      me: Posted it where? | Куда отправил?
      woman: Where does anybody? | А куда все пишут?`); void W;
    const g = spot('gates'); await leg(async () => { const L = st.gang(beside(g, 0, 1), 3, { looks: ['lad', 'rival'], hp: 52, hit: 8, bat: 1, stand: true }); await go('The son works for what’s left of Granit, by the <b>Red Gates</b>. He won’t want to talk about it in front of his friends.', L[0], 6); st.loose(L); await beaten(L, 'He really doesn’t want to talk about it.'); }); const Y = cast('lad', beside(g, 1.6, 0.6)); scared(Y); await go('He’s eighteen. He was eight.', Y, 3.2, { foot: true }); await talk(Y, `
      lad: Dad was a bookkeeper! He just added things up! He wrote to the top, and nobody ever wrote back! | Папа бухгалтер был! Он просто складывал! Написал на самый верх, а оттуда ни ответа!
      me: To the top of what? | На самый верх чего?
      lad: Of everything! | Всего!`);
    const c = spot('christ'), E = cast('yegorych', beside(c, 3, 1)); await go('And the one the tram missed. He looks after the boiler at <b>Christ the Saviour</b>.', E, 6); await leg(async (n) => { if (n) back(E, beside(c, 3, 1)); void chat('yegorych: Not again! I don’t know anything! I’ve forgotten how to write! | Опять! Ничего не знаю! Я писать разучился!'); await chase(E, 'He’s seen the suit, and he’s off. <b>Catch him.</b>', { v: 4.9 }); }); await talk(E, `
      me: I’m not from them. My father was the thirty-first. | Я не от них. Мой отец был тридцать первым.
      yegorych: Then you’ll know. I wrote to the President. The reception room, by the Kremlin wall. There’s a box with a slot in it. | Тогда ты поймёшь. Я президенту написал. Приёмная, у кремлёвской стены. Там ящик с прорезью.
      yegorych: On the Friday I posted it. On the Tuesday there was a tram. | В пятницу опустил. Во вторник был трамвай.
      me: They all wrote to him. All thirty-one. So Dad did, too. He never told us. | Они все ему написали. Все тридцать один. Значит, и папа тоже. А нам не сказал.
      yegorych: Well, who else would you tell? | Ну а кому ещё скажешь?`); clue('towns');
  } },

  { id: 'm-letters', where: 'gate', hint: 'They’d all written to the President. So who reads his post? There’s a box with a slot in it, by the <b>Saviour’s Gate</b>.', title: 'ПОЧТОВЫЙ ЯЩИК', sub: 'The letter box', run: async () => {
    await morning(9.5); const p = spot('gate'), B = cast('babushka', beside(p, 1.8, 1.4), { code: null }); crowd(beside(p, 4, 2), 5, { wide: 6, deep: 3, pose: 'idle' }); st.know('babushka', B); await go('There’s a queue, and everybody in it’s holding an envelope.', B, 3.4, { foot: true }); await talk(B, `
      babushka: Is it your first time? You want to write clearly, dear. He’s a busy man. | Первый раз? Пиши разборчиво, милый. Он человек занятой.
      me: Does he answer? | А он отвечает?
      babushka: Not yet. This is my forty-first. | Пока нет. Это у меня сорок первое.`); await paper(['#To the President', '', 'Dear Sir,', '', 'My landlady’s roof leaks.', 'It’s over the bed.', '', 'K. Ivanov', 'Pyatnitskaya Street'], { squared: true }); snd.play('tick');
    await leg(async () => { const k = kerb(spot('square')); await wheels('You’ve drawn a small K in the corner of the envelope. Now wait for the post. <b>In your car.</b>', mine(), 6); await black(() => { S.hour = 12; }); const c = trip('van', k, kerb(spot('shchit')), 10, '#2E5A8C'); c.keep = true; say('Six sacks. He throws them in as if it’s potatoes.'); await tail(c, 'Follow the mail van. <b>Stay back.</b>', { close: 12, far: 130 }); });
    await st.say(`
      me: Not the post office. Not the Kremlin, either. Bolshaya Lubyanka, the yard gate. | Не на почту. И не в Кремль. Большая Лубянка, ворота во двор.`); await later(13.6, '13:40', 'Your own desk');
    await st.say('me: Third floor. My desk. And on it, one envelope, with a small K in the corner. | Третий этаж. Мой стол. А на нём один конверт, с маленькой буквой К в углу.'); await see('grachyov', beside(spot('shchit'), 0.9, 0.6), 'director', 'He’s waiting for you downstairs. He’s enjoying himself.', `
      grachyov: Your landlady’s roof leaks? | У вашей хозяйки крыша течёт?
      me: I wanted to see how good the post is. | Хотел проверить, как почта работает.
      grachyov: Four hours. It used to take nine days. Nobody ever writes in to thank us for that. | Четыре часа. Раньше шло девять дней. И никто не напишет, не поблагодарит.
      grachyov: Three thousand a week, and they all say the same. He doesn’t know. If only somebody would tell him. | Три тысячи в неделю, и все пишут одно: он не знает, вот бы ему кто-нибудь сказал.
      me: And does he know? | А он знает?
      grachyov: How would he? They all come to me. | Откуда? Они же все приходят ко мне.
      grachyov: I’ll have somebody see to the roof. | Насчёт крыши я распоряжусь.`); clue('post');
  } },

  { id: 'm-fourth', where: 'shchit', hint: 'You’re on the fourth floor now, and nobody’s told you how to get there. The Colonel goes home at eleven. Go round the back of <b>Shchit</b>.', title: 'КНОПКИ НЕТ', sub: 'No button for the fourth', run: async () => {
    await evening(23.2); const p = spot('shchit'), d = beside(p, 8, -2); G.city.push(d, 0.7); const dr = shut(d); await leg(async () => { const W = [cast('guard', beside(p, 3, 2.4, 1.57), { code: null }), cast('guard', beside(p, 13, 1.4, -1.57), { code: null }), cast('guard', beside(p, -4, 1.6, 1.57), { code: null })]; W[0].to = beside(p, 10, 2.6); W[1].to = beside(p, 5, 0.8); W[2].to = beside(p, 2, 1.2); if (!(await st.sneak(d, W, 'The lift’s got three buttons. The next house has got a fire escape. <b>Get to it.</b>', { sight: 6 }))) { await beaten(W, 'They’ll have a headache, and you’ll have an excuse.'); } W.forEach((n) => !n.down && n.remove()); }); while ((await lock({ pins: 4, speed: 0.8 })) !== 'open') await wait(0.4); dr.open(); await wait(0.7);
    await black(async () => { await G.wait(0.5); await st.say(`
      me: Over the next roof, and in at a skylight. One long room. A desk, a lamp, a cup of tea, and a telephone with a five on it. | Через соседнюю крышу, в слуховое окно. Одна длинная комната. Стол, лампа, чашка чая и телефон с пятёркой.
      me: There’s a drawer. It’s locked, and I’ve only got as far as thinking about it. | Ящик. Заперт. Я только подумал, как его открыть.`); snd.play('bell'); await G.wait(0.5); snd.play('bell'); await G.wait(0.4); await st.say(`
      me: It’s ringing. | Звонит.
      five: Is it done? | Сделано?
      me: I didn’t say anything. I breathed the way he does. | Я ничего не сказал. Подышал, как он.
      five: Well, ring me when it is. Tonight, remember. I’ve got people for breakfast. | Ну, позвоните, когда будет сделано. Сегодня, не забудьте. У меня люди к завтраку.`); }); clue('voice');
    const f = beside(p, -12, 1); await leg(async () => { limit(30, 'He got back to the front door first. “Working late?” says the Colonel. “How conscientious.”'); await go('There’s a car stopping outside. He’s come back for his gloves. <b>Be somewhere else.</b>', f, 4, { foot: true }); noLimit(); });
  } },

  { id: 'm-done', where: 'shchit', hint: '“Is it done?” Something’s going to happen tonight, and you’ve got an hour to find out what. Lebedev’s got the duty list. He’s outside <b>Shchit</b>.', title: '«СДЕЛАНО?»', sub: 'Is it done?', run: async () => {
    if (S.hour < 22 && S.hour > 2) await evening(23.6); const p = spot('shchit'); await see('lebedev', beside(p, 2, 1), 'edik', 'Lebedev’s come back in his slippers.', `
      lebedev: Three cars signed out for tonight. A Volga to the airport. A Mercedes to the baths. And a lorry, to the embankment by Kotelnicheskaya. | На ночь выписано три машины. «Волга» в аэропорт. «Мерседес» в баню. И грузовик, на набережную у Котельнической.
      me: What time? | На сколько?
      lebedev: They’re all for midnight. | Все на полночь.`); const c = await ask('', ['car', 'The Volga, to the airport', 'Somebody’s leaving who shouldn’t.'], ['car', 'The lorry, to the embankment', 'With a driver, no load, and no number plates.'], ['car', 'The Mercedes, to the baths', 'People have died in baths.']); if (c !== 1) await st.say('lebedev: Who goes to the river at midnight with an empty lorry? | А кто в полночь ездит к реке на пустом грузовике?');
    const e = spot('kotel'), q = beside(e, 6, 2); await leg(async (n) => { mine(); await wheels('It’s the lorry. <b>Get in.</b>', mine(), 6); st.doing('drive', null, ''); await road.run(G.car, 'Get to <b>Kotelnicheskaya</b> before midnight.', e, { secs: secs([e], c === 1 && !n ? 9.5 : 10.5), late: 'There’s a man lying by the kerb, and a briefcase in the river.', r: 26 }); const I = cast('inspector', q); I.hold('case'); I.watch = false; I.mode = 'script'; I.script = (dt) => step(I, Math.sin(q.face + 1.57), Math.cos(q.face + 1.57), 0.7, dt); const v = trip('truck', before(kerb(q), 250, spot('hospital')), kerb(q), 12, '#3A3F42'); v.keep = true; void chat('me: You! With the briefcase! Get off the road! | Эй! С портфелем! С дороги!'); await ram(v, 'There he is, walking home. And there’s the lorry. <b>Hit it before it gets to him.</b>', 'The lorry'); });
    const I = st.who('inspector'); I.mode = 'stand'; I.script = null; back(I, q); await go('He’s still holding his briefcase in front of him, like a shield.', I, 3.3); await talk(I, `
      inspector: Had they come for me? | Это за мной приезжали?
      me: What do you do? | Кем вы работаете?
      inspector: I’m a tax inspector. I found a bank with no customers. I thought somebody ought to know. | Налоговым инспектором. Я нашёл банк без клиентов. Подумал, кто-то должен знать.
      me: So you wrote to the President. | И написали президенту.
      inspector: On Friday. How did you know? | В пятницу. Откуда вы знаете?
      me: You’ve just died. Get in, and keep your head down. | Вы только что умерли. Садитесь и пригнитесь.`); mark('people'); clue('done');
  } },

  { id: 'm-lodgers', where: 'nyura', hint: 'He’s been asleep in the back of your car since midnight. He can’t go home, and he can’t stay there. There’s one flat nobody at work would ever look in: <b>Baba Nyura’s</b>.', title: 'ЖИЛЬЦЫ', sub: 'Nyura’s lodgers', run: async () => {
    await morning(9); const p = spot('nyura'), N = await see('nyura', beside(p, 0.4, -0.2), 'vera', 'Baba Nyura’s sweeping the same step she always sweeps.', `
      me: I need a room. Not for me. For somebody who isn’t here. | Мне нужна комната. Не мне. Человеку, которого тут нет.
      nyura: Does he play the guitar? | На гитаре играет?
      me: He’s a tax inspector. | Он налоговый инспектор.
      nyura: God help us. Behind the wardrobe, then. But the light’s gone, the ladder’s been stolen, and I’m out of herring. | Господи. Тогда поселим за шкафом. Только лампочка перегорела, лестницу украли, и селёдка кончилась.`);
    const f = spot('eat1'); await go('Herring first. The shop’s <b>round the corner</b>.', f, 3, { foot: true }); snd.play('cash'); say('Two tins, and a light bulb. You get change in chewing gum.'); await leg(async () => { const g = st.gang(beside(f, 5, 1), 2, { looks: ['lad', 'worker'], hp: 48, hit: 7, stand: true }); void chat('worker: This ladder? We found it! | Эта лестница? Мы её нашли!'); await wait(1.4); st.loose(g); await beaten(g, 'And there’s her ladder, going down the street between two men.'); });
    await go('Take it all back to <b>Nyura</b>.', N, 3.2); await talk(N, `
      nyura: You’ve brought the right herring. The last one brought sprats. | Селёдку правильную принёс. Прошлый кильку притащил.
      nyura: How many of these people have you got, that aren’t there? | И сколько у тебя таких, которых нет?
      me: Two, so far. There’s a woman as well, with a statistics degree. | Пока двое. Ещё женщина, статистик.
      nyura: Then you’d better get another tin. | Тогда бери ещё банку.`); const s = spot('leningradsky'), q = beside(s, 2.4, 1.4), P = cast('woman', q, { code: null }), I = cast('inspector', beside(q, 1.4, 0)); P.hold('case'); await go('Pilyugin’s wife’s been sitting in the waiting room at <b>Leningradsky</b> for two days. The inspector’s with her.', P, 7);
    await leg(async (n) => { if (n) { back(P, q); back(I, beside(q, 1.4, 0)); } await pickup(P, 'Get them in. Quietly.'); await pickup(I, 'Get them in. Quietly.'); if (!n) void chat(`
        inspector: Is it far? | Далеко?
        me: No. But there are militsiya all the way down the ring today, looking for somebody dead. | Нет. Но сегодня по всему кольцу милиция. Ищут покойника.`); await calmly('Take them to <b>Nyura’s</b>. Drive like a man with nothing in the back.', p); st.outOf(P); st.outOf(I); });
    await talk(N, `
      nyura: Wipe your feet. The wardrobe’s on wheels. If I start singing, you stop breathing. | Ноги вытирайте. Шкаф на колёсиках. Если я запою, вы не дышите.
      inspector: What will you be singing? | А что вы будете петь?
      nyura: You’ll know. | Поймёте.`); mark('people'); clue('wardrobe');
  } },

  { id: 'm-cellar', where: 'shchit', hint: 'Lebedev’s been down to the cellar for some paper, and he’s seen somebody you know. He’s waiting by the side door of <b>Shchit</b>, after dark.', title: 'СТУЛ И ЧАЙ', sub: 'A chair and some tea', run: async () => {
    await evening(22.5); const p = spot('shchit'), taken = S.flags.witness === 'taken'; await see('lebedev', beside(p, 5, 0.8), 'edik', 'He’s got his collar up, and a form in his hand.', taken ? `
      lebedev: Pilyugin. He’s got a chair and some tea. He’s had them since the winter. | Пилюгин. У него стул и чай. С зимы сидит.` : `
      lebedev: Pilyugin. They found him at a station, counting trains. He’s got a chair and some tea. | Пилюгин. Нашли на вокзале, поезда считал. У него стул и чай.`); await st.say(`
      me: How do we get him out? | Как его вытащить?
      lebedev: With a release form. It only needs a signature, and I’m no good at other people’s. | По форме на выдачу. Нужна только подпись, а я чужие не умею.
      lebedev: I took four forms off his desk. One of them he really signed. The others are his secretary, practising. | Я взял у него со стола четыре бланка. Один он правда подписал. На остальных секретарша тренировалась.`); while ((await match({ seed: 8, title: 'This is Grachyov’s hand. Which form did he sign?', names: ['Form 1', 'Form 2', 'Form 3', 'Form 4'] })) !== 'right') await st.say('lebedev: Look again. He never lifts the pen. | Посмотри ещё раз. Он ручку от бумаги не отрывает.');
    const d = beside(p, 8, 0.4); G.city.push(d, 0.6); await go('Give it to the man on the <b>side door</b>, and look bored.', d, 2.4, { foot: true }); snd.play('door'); const P = cast('pilyugin', beside(p, 9.4, 0.6), { look: 'teacher' }); await talk(P, `
      pilyugin: Seventeen. | Семнадцать.
      me: Seventeen what? | Чего семнадцать?
      pilyugin: Steps. And a hundred and four cars came in by that gate while I was down there. I’ve got them all. Shall I say them now? | Ступенек. А через эти ворота заехало сто четыре машины, пока я там сидел. Я все помню. Сказать?
      me: Later. Walk slowly. We’re both very bored. | Потом. Идите медленно. Делайте вид, что нам обоим очень скучно.`); const c = mine(); if (G.car) G.leave(true); const k = kerb(beside(p, 30, 0)); Object.assign(c, { x: k.x, z: k.z, face: k.face, vx: 0, vz: 0 });
    await leg(async (n) => { if (n) back(P, beside(p, 9.4, 0.6)); const W = [cast('guard', beside(p, 17, 2, -1.57), { code: null }), cast('guard', beside(p, 24, 1, -1.57), { code: null })]; W.forEach((q) => { q.watch = true; }); const off = st.each(() => { if (G.you.speed > 4.6 && W.some((q) => far(q.x, q.z, G.you.x, G.you.z) < 16)) st.flop('You hurried. Nobody hurries out of there with a prisoner.'); }); await st.lead(P, 'Walk him to your car. <b>Don’t run.</b>', c, { v: 1.8, r: 5 }); off(); });
    await leg(async (n) => { if (n) back(P, beside({ ...k }, 2.2, 0)); await pickup(P, 'Get him in the car.'); if (!n) void chat(`
        pilyugin: Lamp posts are very calming, I find. Eleven. Twelve. | Фонари, знаете, очень успокаивают. Одиннадцать. Двенадцать.
        me: Your wife’s behind a wardrobe on Pyatnitskaya. | Ваша жена за шкафом на Пятницкой.
        pilyugin: Is she? Thirteen. Oh, good. Fourteen. | Правда? Тринадцать. Вот хорошо. Четырнадцать.`); await calmly('Take him to <b>Nyura’s</b>. Slowly.', spot('nyura')); st.outOf(P); }); S.flags.witness = 'gone'; mark('people', 2); clue('cars104');
  } },

  { id: 'm-wedding', where: 'ukraina', hint: 'Karelin’s daughter’s getting married, and you’re on the door. Everybody who’s in on it’ll be in one room, signing the same book. The <b>Hotel Ukraina</b>.', title: 'СВАДЬБА', sub: 'The wedding', run: async () => {
    await evening(17.5); const p = spot('ukraina'), K = await see('karelin', beside(p, 0.8, 0.5), 'changer', 'The father of the bride’s on the steps.', `
      karelin: Captain. I said I’d remember you. | Капитан. Я же говорил, что запомню.
      karelin: My daughter, Alina. And Denis. He builds things. | Моя дочь Алина. И Денис. Он строит.
      stroev: I knock things down first. That’s where the money is. | Сначала сношу. На этом все деньги и делаются.
      alina: He’s joking. | Он шутит.
      karelin: Nobody gets in who isn’t on the list. | Кого нет в списке, не пускать.`); leave(K); const L = crowd(beside(p, 1, 1), 5, { looks: ['man', 'woman', 'clerk', 'girl', 'rival'], wide: 26, deep: 3 }); L[4].idle = 'idle'; await st.find(L, L[4], 'One of the guests hasn’t taken his hat off, and he’s got a lump under his arm. <b>Which one isn’t on the list?</b>', p); await leg(async () => { const g = st.gang(beside(p, 4, 2), 3, { looks: ['rival', 'lad'], hp: 54, hit: 9, bat: 1 }); void chat('rival: I’m from the groom’s side! | Я со стороны жениха!'); await beaten(g, 'He’s brought two more from the groom’s side.'); });
    await later(20, '20:00', 'The ninth toast'); await st.say(`
      me: Forty people, one book, one pen. Everybody writes a wish and signs it. All I’ve got to do is stay sober and turn the pages. | Сорок человек, одна книга, одна ручка. Каждый пишет пожелание и расписывается. Мне надо только не напиться и страницы переворачивать.`); await beats({ n: 6, gap: 1.35, label: 'Now! Into the plant' }); say('The plant’s leaning over. But you can still read.'); const Q = [[21, 'Who let the lorries through?', ['“Many happy years!” The railways', '“Love and concord!” Customs', '“Bitter!” The opera', '“Three sons!” The militsiya']], [34, 'And who signs for the news?', ['“Be happy!” Television', '“Peace and cement!” Building', '“To the parents!” Health', '“Until gold!” The Mint']]]; for (const [seed, title, names] of Q) while ((await match({ seed, title, names })) !== 'right') say('The vodka’s moving the letters about. Try again.');
    await st.say(`
      me: Customs. Television. Two ministers and a bishop. They’ve all wished the young couple a long life, in writing. | Таможня. Телевидение. Два министра и архиерей. Все письменно пожелали молодым долгих лет.`); await see('stroev', beside(p, 3, 1.2), '', 'The groom’s come out for some air. He’s holding a roll of paper.', `
      stroev: Do you want to see what her dad gave us? Look. Forty houses! Old ones, right in the middle! | Хочешь посмотреть, что нам тесть подарил? Гляди. Сорок домов! Старые, в самом центре!
      me: There are people living in them. | В них люди живут.
      stroev: Well, not for ever. | Ну не вечно же.`); await paper(['#A GIFT, WITH LOVE', '', ' 1. Ostozhenka 7', ' 2. Ostozhenka 9', ' 3. Bolshaya Nikitskaya 22', ' ...', '17. Pyatnitskaya 31', '    (four floors, one old', '     woman, a wardrobe)', ' ...', '40. Pokrovka 4']); clue('gift');
  } },

  { id: 'm-tenth', where: 'vesta', hint: 'Rosa Karlovna’s sums won’t come out, and it’s keeping her awake. See her at <b>Vesta Bank</b>.', title: 'ДЕСЯТИНА', sub: 'The tenth that goes missing', run: async () => {
    await morning(11.5); const p = spot('vesta'); await see('rosa', beside(p, 0.8, 0.4), '', 'She hasn’t slept. The hat’s on back to front.', `
      rosa: I’ve added it up four times. What comes in, what goes out. There’s always a tenth missing. | Я четыре раза сложила. Приход, расход. И всегда не хватает десятой части.
      me: Perhaps somebody’s stealing. | Может, кто-то ворует.
      rosa: Young man, everybody’s stealing. That’s all written down. This isn’t written down! | Молодой человек, тут все воруют. Это всё записано. А это не записано!
      rosa: Every first Thursday, a boy with a brown case. He doesn’t sign. He just smiles. That’s him. | Каждый первый четверг, мальчик с коричневым портфелем. Не расписывается. Только улыбается. Вон он.`);
    await leg(async () => { const B = cast('clerk', beside(p, 3, 1.4)); B.hold('case'); await follow(B, spot('m1'), 'Follow the boy with the case. When he looks round, <b>stand still</b>.', { metres: 150, v: 1.9 }); snd.play('door'); S.flags.jd = [B.x, B.z, B.face]; B.remove(); }); const [x, z, face] = S.flags.jd, q = { x, z, face }; delete S.flags.jd; await leg(async () => { await wheels('He’s got into a car. It’s got a blue light on it. <b>Get in yours.</b>', mine(), 6); const c = trip('volga', kerb(q), kerb(spot('square')), 11, '#0E0F12'); c.keep = true; await tail(c, 'Follow the black Volga. <b>Stay back.</b>', { close: 12, far: 130 }); });
    const g = spot('gate'); await go('He’s left the car by the wall. See which door he goes in at. <b>On foot.</b>', beside(g, 4, 9), 5, { foot: true }); await st.say(`
      me: The Saviour’s Gate. They didn’t ask him for anything. They saluted. | Спасские ворота. У него ничего не спросили. Ему честь отдали.
      me: I’ve been counting floors in the wrong building. | Я этажи не в том здании считал.`); clue('tenth');
  } },

  { id: 'm-typist', where: 'paper', hint: 'Zhenya’s found somebody who used to type for the Kremlin, and she’s leaving Moscow tonight. Get to <b>Stolitsa</b>.', title: 'МАШИНИСТКА', sub: 'The typist', run: async () => {
    await evening(20.8); const p = spot('paper'), b = spot('belorussky'), Z = await see('zhenya', beside(p, 0.8, 0), 'inga', 'Zhenya’s already got her coat on.', `
      zhenya: Twenty years in the President’s office, on the machine by the window. She typed one page she can’t forget. | Двадцать лет просидела в канцелярии президента, за машинкой у окна. И одну страницу забыть не может.
      me: What’s on it? | И что на ней?
      zhenya: She wouldn’t say on the telephone. She said, “They listen, dear, I used to type that up as well.” | По телефону не сказала. «Они слушают, деточка, я это тоже печатала».
      zhenya: She’s leaving at nine fifty, from Belorussky. And we’re not the only ones who know. | Она уезжает в двадцать один пятьдесят, с Белорусского. И знаем об этом не только мы.`);
    await drive(Z, beside(p, 0.8, 0), 'Get to <b>Belorussky</b> before the train goes.', b, { secs: secs([b], 9), late: 'You can see its red lights, a long way off.', waves: [{ at: 60, n: 1 }, { at: 330, n: 1 }] }); const L = [['woman', -9], ['typist', -3], ['sveta', 3], ['raisa', 9]].map(([k, x]) => { const n = cast(k, beside(b, x, 1.4), { code: null, look: k }); G.city.push(n, 0.5); n.hold('case'); return n; }); const T = st.know('typist', L[1]); await st.find(L, T, 'Four women with suitcases. One of them’s <b>drumming on hers with all ten fingers</b>.', b); await talk(T, `
      typist: You’ve got two minutes, and so have I. | У вас две минуты, и у меня тоже.
      typist: Decree Number Five. One copy, no file, and they took the carbon paper away. But nobody ever asks about the ribbon. | Указ номер пять. Один экземпляр, нигде не подшит, и копирку забрали. А про ленту никто никогда не спрашивает.
      me: You kept the ribbon. | Вы сохранили ленту.
      typist: It’s all on there, letter by letter. You’ll want the same machine to read it on. A Moskva, the green one. | На ней всё, буква за буквой. Только читать надо на такой же машинке. «Москва», зелёная.`); st.know('typist', T);
    await stand(beside(b, 0, 2), [3, 4], 'They’ve found the platform. <b>Hold them off till the train goes.</b>'); snd.play('horn'); await black(async () => { await G.wait(0.8); G.hud.card('21:50', 'Berlin, by way of Minsk', 3); await G.wait(1.6); L.forEach((n) => n.remove()); }); await see('zhenya', beside(b, 1.2, 1), 'inga', 'Zhenya’s waving at a train.', `
      zhenya: Did you see her face? She looked ten years younger from the window. | Видели её лицо? Она из окна на десять лет моложе казалась.
      me: So that’s what one page weighs. | Вот сколько весит одна страница.
      zhenya: That’s my first line, thank you. | Спасибо, это у меня будет первая фраза.`); clue('typist');
  } },

  { id: 'm-ribbon', where: 'books', hint: 'You’ve got a typewriter ribbon, and nothing to read it on. You need a Moskva, a green one. Ask about on the <b>Arbat</b>.', title: 'ЛЕНТА', sub: 'The ribbon', run: async () => {
    await morning(12); const b = spot('books'), L = [['man', -8], ['babushka', -2.5], ['worker', 3], ['drunk', 8.5]].map(([k, x]) => { const n = cast(k, beside(b, x, 1.2), { code: null }); G.city.push(n, 0.5); return n; }); await st.find(L, L[3], 'Half the Arbat’s selling something out of a suitcase. <b>Who’s got a typewriter?</b>', b); st.know('drunk', L[3]); await talk(L[3], `
      drunk: A Moskva! Green! I wrote my dissertation on it! | «Москва»! Зелёная! Я на ней диссертацию написал!
      me: What was it about? | О чём?
      drunk: The harm that comes from drink. | О вреде пьянства.`); G.you.play('give', 0.7); snd.play('cash');
    const v = spot('lavrova'); await leg(async () => { mine(); await st.carry('case', 'It weighs as much as a calf, and it mustn’t be dropped. <b>Take it to Lavrova.</b>', v, { r: 5, gently: 4, spilt: 'The carriage has come off, and there’s a spring in the road.' }); }); await see('lavrova', beside(v, 1.1, 0.2), 'nina', 'Lavrova’s cleared the table, and drawn the curtains.', `
      lavrova: Every letter she hit has left a little shiny place. They’ve all run together. You read, and I’ll write. | Каждая буква оставила блестящий след. Только всё подряд, без пробелов. Вы читайте, а я запишу.
      lavrova: Say “stop” wherever a word ends. | Говорите «стоп», где слово кончается.`); const R = ['by order of the president of the country all letters of complaint are to be sent to colonel grachyov', 'nobody else is to be told and one tenth of the roof repairs is to come back by hand to line five']; for (const [i, t] of R.entries()) while ((await ribbon(t, { speed: i ? 1.1 : 0.95, slips: 5 })) !== 'ok') await st.say('lavrova: That doesn’t mean anything. Wind it back. | Бессмыслица какая-то. Отмотайте назад.');
    await paper(['#DECREE No. 5', '', 'By order of the President:', 'All letters of complaint go to', 'Col. Grachyov. Nobody else', 'is to be told.', 'One tenth of “Roof repairs”', 'comes back by hand. Line 5.', '', 'Drafted by: A.K.', 'Signed:  (a signature)']); await st.say(`
      lavrova: A.K. I’ve got the staff list for that year. There was only one. Kruglov, Aleksei. He died in ninety-six. | А. К. У меня есть список сотрудников за тот год. Был только один. Круглов, Алексей. Умер в девяносто шестом.
      me: So whoever’s on line five, it isn’t him. | Значит, на пятой линии не он.
      lavrova: But the signature underneath, Kostya. That’s the President’s. | Зато подпись внизу, Костя. Это подпись президента.`);
    await wave(() => st.gang(beside(v, 0, 2.4), 4, { looks: ['guard'], hp: 54, hit: 9, bat: 1 }), 'Somebody’s heard the typewriter through the wall. <b>Keep them out.</b>'); await wave(() => st.gang(beside(v, 3, 2.4), 4, { looks: ['guard', 'rival'], hp: 56, hit: 9, bat: 1, gun: 1 }), 'And their friends.'); const V = st.who('lavrova'); await drive(V, beside(v, 1.1, 0.2), 'She can’t stay here. Take her to <b>Nyura’s</b>, and the page with her.', spot('nyura'), { waves: [{ at: 70, n: 1 }, { at: 380, n: 1 }], talk: `
      lavrova: I’ve never lived behind a wardrobe before. | Я ещё никогда не жила за шкафом.
      me: There’s a tax inspector in there. You’ll get on. | Там налоговый инспектор. Вы поладите.` }); clue('decree');
  } },

  { id: 'm-copies', where: 'nyura', hint: 'You’ve got a decree with the President’s signature on it. Now somebody’s got to be given it. Lavrova’s typed three copies, at <b>Nyura’s</b>.', title: 'ТРИ ЭКЗЕМПЛЯРА', sub: 'Three copies', run: async () => {
    await evening(23); const p = spot('nyura'); await see('lavrova', beside(p, 0.8, 0.2), 'nina', 'Lavrova’s on the step, with three envelopes.', `
      lavrova: The Prosecutor General. A deputy who shouts a lot. And Judge Sotnikova. | Генеральному прокурору. Депутату, который громко кричит. И судье Сотниковой.
      me: And if they’re all in his book? | А если они все у него в книге?
      lavrova: Then we’ll know by the morning which of them isn’t. | Тогда утром узнаем, кого из них там нет.`);
    const W1 = spot('militsiya'), d1 = beside(W1, 7, -0.5); G.city.push(d1, 0.6); await drive(null, p, 'The Prosecutor first, behind <b>Petrovka</b>.', kerb(d1), {}); await leg(async () => { const W = [cast('militsiya', beside(W1, 1, 1.4, 1.57), { code: null }), cast('militsiya', beside(W1, 13, 1.6, -1.57), { code: null })]; W[0].to = beside(W1, 8, 2); W[1].to = beside(W1, 4, 1); if (!(await st.sneak(d1, W, 'Get to his letter box without being seen.', { sight: 6.5 }))) st.flop('“Who’s that by the Prosecutor’s door?” Not tonight, then.'); W.forEach((n) => n.remove()); snd.play('tick'); });
    const h = spot('hotel'); await drive(null, d1, 'The deputy lives at the <b>Leningradskaya Hotel</b>. All of it, some say.', h, { waves: [{ at: 260, n: 1 }], kind: ['volga'] }); const D = beside(h, 2, 1.4); await fight(D, 3, 'His bodyguards don’t take letters.', { looks: ['guard'], hp: 56 }); snd.play('tick'); say('Under the door. It goes in as far as the carpet, and somebody pulls it the rest of the way.'); const J = spot('school'); await drive(null, D, 'And the judge, over the river. She’s still up. She always is.', J, {}); await see('judge', beside(J, 0.8, 0.8), '', 'She’s on the step, as if she’d been told.', `
      judge: You again. Are you bleeding? | Опять вы. Кровь идёт?
      me: Not tonight. This is for you. You haven’t seen me. | Сегодня нет. Это вам. Вы меня не видели.
      judge: I never do. It’s remarkable how often. | Я вас никогда не вижу. Удивительно часто.`);
    await later(9, '9:00', 'Third floor'); await see('grachyov', beside(spot('shchit'), 0.8, 0.5), 'director', 'The Colonel’s got something to show you.', `
      grachyov: Somebody’s written me a letter. Twice. | Мне кто-то письмо написал. Дважды.
      me: What does it say? | И что пишут?
      grachyov: That I run the country. It’s flattering, and it’s badly typed. | Что я управляю страной. Лестно. И напечатано плохо.
      grachyov: One from the Prosecutor. One from a deputy. They came round with them before breakfast. | Одно от прокурора. Одно от депутата. Ещё до завтрака принесли.
      grachyov: It was somebody on the third floor. I’ve had to look at everybody. I’ve looked at you twice. | Кто-то с третьего этажа. Пришлось на всех посмотреть. На вас дважды.
      grachyov: I’d like you out of the building for a while. Orlov’s getting careless. Go and sit in his waiting room, and tell me who comes. | Вам пока лучше побыть вне этого здания. Орлов стал неаккуратен. Посидите у него в приёмной и рассказывайте, кто к нему ходит.`); await st.say(`
      me: Two copies. He said two. | Два экземпляра. Он сказал: два.
      me: So there’s one person in Moscow I can give it to. And one judge isn’t enough. | Значит, в Москве есть один человек, которому это можно отдать. А одного судьи мало.`); mark('honest', 2); clue('copies');
  } },
];
void rnd; void until; void todo; void parkAt; void calm; void idle; void now;

// Krysha 2, act four: Mercury. He's got a company, a judge and a newspaper, and he tries all three. It costs him the only friend he's got at work.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock } from './games.js';
import { dial } from './parlour.js';
import { paper } from './puzzles.js';
import { secs, scared } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, procession, before, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT4 = [
  { id: 'm-safe', where: 'm9', hint: 'Orlov said there’s something in the safe that isn’t on the list. It’s in the cellar where he started out, near <b>Park Kultury</b>.', title: 'ПЕРВЫЙ ОФИС', sub: 'The first office', run: async () => {
    await morning(11); const p = spot('m9'), d = beside(p, 9, 0.4); G.city.push(d, 0.6); const dr = shut(d, { most: 16 }); await see('arsen', beside(p, 2, 1.2), 'genka', 'Arsen knows the place. Arsen knows every place.', `
      arsen: This? This was the cooperative! Jeans, stereos, and a man with a stamp! I bought a hat here. | Это? Это же кооператив был! Джинсы, магнитофоны и человек с печатью! Я тут шапку покупал.
      me: Did he have a safe? | А сейф у него был?
      arsen: Brother, he had a safe before he had a chair. | Брат, сейф у него раньше стула появился.
      arsen: There’s been a black car round twice since breakfast. Be quick. | С утра два раза чёрная машина проезжала. Ты побыстрее.`);
    await go('Down the steps, to the <b>cellar door</b>.', d, 2, { foot: true }); while ((await lock({ pins: 3 })) !== 'open') await wait(0.4); dr.open(); await wait(0.7); let o; do { o = await dial({ n: 4, tip: 'Four numbers. Listen for the jump' }); if (o !== 'open') say('It’s slipped. There’s somebody walking about upstairs. Start again.'); } while (o !== 'open');
    await paper(['#From the Colonel’s own hand', '', '3 March 1990', '“Herman. You’re buying copper now.”', '', '9 May 1990', '“Stop the lorry this week.”', '', '11 May 1990', '“The engineer is no longer a', ' difficulty. Carry on.”']); await st.say(`
      me: The eleventh of May. My father had died the night before. | Одиннадцатое мая. Отец погиб накануне.
      me: “A difficulty.” | «Затруднение».`); clue('orlovletters');
    await stand(beside(p, 6, 2), [3, 4], 'They’ve come for the same thing. <b>They’re between you and the street.</b>'); await drive(null, d, 'Get the letters home, to <b>Kotelnicheskaya</b>.', spot('home'), { waves: [{ at: 60, n: 1 }, { at: 380, n: 2 }], block: 640, kind: ['bumer', 'volga'], hp: 66, v: 20 }); say('You put them in a biscuit tin, and you put the tin in the bath. While you’ve got them, he’ll be polite.');
  } },

  { id: 'm-money', where: 'vesta', hint: 'Mercury’s books say the factory’s wages went off every month. The men say they never came. One of them’s wrong. Ask Rosa Karlovna, at <b>Vesta Bank</b>.', title: 'КУДА ДЕЛАСЬ ЗАРПЛАТА', sub: 'Where the wages went', run: async () => {
    await morning(10); const p = spot('vesta'); await see('rosa', beside(p, 0.8, 0.4), '', 'She’s been expecting you. She’s been expecting anybody.', `
      rosa: On the first of the month I send the wages to Zavodogorsk, for four thousand people. I draw up the sheet myself, with a ruler. | Первого числа отправляю зарплату в Заводогорск, на четыре тысячи человек. Ведомость сама черчу, под линейку.
      me: And then? | А потом?
      rosa: And then a lorry comes for it. And I’ve started wondering why a lorry that’s going to the Urals turns left. | А потом за ней приезжает грузовик. И я начала думать, почему грузовик на Урал поворачивает налево.`);
    const w = spot('white'); await leg(async () => { await wheels('That’s it, by the side door. <b>Get in your car.</b>', mine(), 6); const c = trip('truck', kerb(p), kerb(w), 11, '#C9702E'); c.keep = true; await tail(c, 'Follow the wages. <b>Stay back.</b>', { close: 13, far: 130 }); }); await see('stroev', beside(w, 1.2, 1), '', 'There’s a hole in the ground by the <b>White House</b>, and a man in a helmet that’s never been dropped on.', `
      stroev: Kostya! Come and look! Forty-one floors! | Костя! Иди смотри! Сорок один этаж!
      me: What’s it made of? | Из чего она?
      stroev: Concrete, mostly. And a lot of people’s patience! | В основном из бетона. И из чужого терпения!`); await st.say('me: That’s eleven months’ wages: the canteen, the foundry and the night shift. He’s built nine floors out of them. | Это зарплата за одиннадцать месяцев: столовая, литейка, ночная смена. На неё он уже девять этажей построил.');
    await leg(async () => { mine(); const c = trip('truck', before(kerb(w), 260, spot('m5')), kerb(w), 12, '#C9702E'); c.keep = true; await ram(c, 'Here comes the second one. <b>Don’t let it get to the site.</b>', 'The wages'); await go('It’s in sacks. They haven’t even taken the labels off.', c, 4.5, { stop: true }); snd.play('cash'); }); const Z = await see('rosa', beside(p, 0.8, 0.4), '', 'Go back to <b>Rosa Karlovna</b>.', `
      rosa: I’ve put my hat on. And the grey book’s in my bag. | Я надела шляпу. И серая книга у меня в сумке.
      me: Do you know what you’re doing? | Вы понимаете, что делаете?
      rosa: Thirty-eight years, and I’ve never taken so much as a paper clip. But if you’re going to start, start big. | Тридцать восемь лет чужой скрепки не взяла. А уж если начинать, то по-крупному.`); await fight(beside(p, 0, 2), 4, 'The bank’s got its first customer, and it doesn’t like it.', { looks: ['guard'], hp: 56 }); await drive(Z, beside(p, 0.8, 0.4), 'Get her to your flat on <b>Kotelnicheskaya</b>. She lives upstairs from you.', spot('home'), { waves: [{ at: 50, n: 1 }, { at: 360, n: 2 }], talk: `
      rosa: Do I have to lie down on the seat? | Мне лечь на сиденье?
      me: You can if you like. | Если хотите.
      rosa: I won’t. It’d crush the hat. | Не буду. Шляпу помну.` }); clue('wagesroute');
  } },

  { id: 'm-carriage', where: 'kazansky', hint: 'No banks this time, and no lorries. The wages are going home the way your father’s folder should’ve come: by train. The foreman’s at <b>Kazansky</b>.', title: 'ПОЧТОВЫЙ ВАГОН', sub: 'The mail carriage', run: async () => {
    await morning(9.7); const k = spot('kazansky'), v = beside(k, 3, 1), F = await see('foreman', v, '', 'Stepanych’s standing on the platform as if he’s guarding it.', `
      foreman: They gave me the mail carriage. I told them it’s samovars. | Мне почтовый вагон дали. Я сказал, что везу самовары.
      me: It’s eleven sacks. | Одиннадцать мешков.
      foreman: I’ll sign for every note. | За каждую бумажку распишусь.`); const c = mine(); if (G.car) G.leave(true); const q = kerb(beside(k, -20, 4)); Object.assign(c, { x: q.x, z: q.z, face: q.face, vx: 0, vz: 0 }); await leg(async () => { limit(140, 'The ten forty-two’s gone, and it’s gone empty.'); for (let i = 1; i < 4; i++) { await go(`Get a sack out of the car. <b>${i} of 3</b>`, c, 3.4, { foot: true }); snd.play('door'); await st.carry('bag', `Take it to <b>Stepanych</b>. <b>${i} of 3</b>`, F, { r: 3 }); G.you.hold(null); snd.play('thud'); } noLimit(); });
    await stand(beside(k, 2, 2), [3, 4, 4], 'Somebody’s told them about the samovars. <b>Hold the platform till the train goes.</b>'); snd.play('horn'); await talk(F, `
      foreman: Four thousand one hundred and six people. I know them all by their coats. | Четыре тысячи сто шесть человек. Я их всех по пальто знаю.
      me: Ring me when it gets there. | Позвони, когда доедет.
      foreman: That’s what he used to say. Your father. He meant the lorries. | Он тоже так говорил. Отец твой. Про машины.`); await black(async () => { snd.play('train'); await G.wait(1.8); F.remove(); G.hud.card('ДОЕХАЛО', 'Two days later, a telegram', 3); await G.wait(2); }); say('“Arrived. All of it. Klavdia in the canteen’s crying into the soup. Send samovars.”'); mark('people'); mark('honest'); clue('payday');
  } },

  { id: 'm-tender', where: 'mercury', hint: 'If you’re going to own a company, you’ll run it straight. A children’s hospital needs eleven kilometres of cable, and you’ve got the cheapest cable in Russia. The bid’s ready, at <b>Mercury</b>.', title: 'КОНВЕРТ', sub: 'Sealed bids', run: async () => {
    await morning(10.8); const p = spot('mercury'), t = spot('m8'); await see('rosa', beside(p, 0.8, 0.4), '', 'She runs your accounts now. In one colour.', `
      rosa: Cost of the copper, cost of the lorry, and eight per cent so that you can eat. I’ve never written such a short one. | Медь, перевозка и восемь процентов, чтобы вам было на что обедать. Никогда такой короткой сметы не писала.
      rosa: It’s got to be at the mayor’s office by noon. Sealed. And there’s suddenly a parade in every street between here and there. | К полудню должно быть в мэрии. В запечатанном виде. А между нами и мэрией вдруг на каждой улице парад.`);
    const T = secs([t], 7.5) + 20; await leg(async () => { await wheels('Take the envelope. <b>Get in.</b>', mine(), 6); await road.run(G.car, 'The mayor’s office, on <b>Tverskaya</b>.', kerb(t), { waves: [{ at: 40, n: 1 }, { at: 200, n: 1 }], block: 150, kind: ['volga'], hp: 70, v: 19, r: 26, secs: T, late: 'It’s twelve o’clock. They’ve shut the hatch, and you can hear them laughing behind it.' }); }); await fight(beside(t, 2, 2), 3, 'They’re not letting anybody up the steps. It’s for the parade.', { looks: ['guard'], hp: 54 }); await later(13, '13:00', 'Eleven envelopes'); await see('clerk', beside(t, 0.8, 1), '', 'The man from the committee’s come out to tell you himself.', `
      clerk: Yours is the lowest. By a long way. | Ваше предложение самое дешёвое. С большим отрывом.
      me: So we’ve won. | Значит, мы выиграли.
      clerk: No. | Нет.
      clerk: It’s just that you haven’t put anything in for the roof. | Просто вы ничего не заложили на крышу.
      me: What’s wrong with the hospital’s roof? | А что с крышей у больницы?
      clerk: Nothing. | Ничего.`); await st.say('me: Stroev’s got it. Three times the price, and he doesn’t make cable. | Выиграл Строев. В три раза дороже, и кабель он не делает.'); await ask('tender', ['paper', '“Then I’ll see you in court.”', 'There’s one judge in Moscow who can add up.', { honest: 1 }], ['cash', '“How much is the roof, usually?”', 'You only want to know.', { money: 1 }]).then((c) => st.say(c ? `
      me: And how much is the roof, usually? | А сколько обычно закладывают на крышу?
      clerk: Twenty per cent. But you’re too late. | Двадцать процентов. Но вы уже опоздали.` : `
      me: Then I’ll see you in court. | Тогда увидимся в суде.`)); clue('tender');
  } },

  { id: 'm-dock', where: 'court', hint: 'You’re taking them to court over the cable, and you’ve drawn Judge Sotnikova. You need three witnesses at the <b>city court</b> by three o’clock, and all three have stopped answering the telephone.', title: 'ДЕНЬ В СУДЕ', sub: 'A day in court', run: async () => {
    await morning(11.5); const p = spot('court'); await see('judge', beside(p, 0.8, 0.5), '', 'She’s eating an apple on the steps. Judges are allowed to.', `
      judge: Three o’clock. If there’s nobody on the witnesses’ bench but you, I’ll have to find against you. | Заседание в три часа. Если на скамье для свидетелей будете только вы, мне придётся вам отказать.
      judge: And I’ll do it, too. I’m sorry. | И откажу. Сожалею.`); const L = [['hospital', 'doctor', 'woman', 'The hospital’s bookkeeper, at <b>Sklif</b>. <b>1 of 3</b>', `
        woman: They told me I’d lose my job. I said, I’ve got two of them, which one? | Сказали, работу потеряю. Я говорю, у меня их две, которую?`], ['m7', 'worker', 'worker', 'The lorry driver, at <b>Belorusskaya</b>. <b>2 of 3</b>', `
        worker: I delivered it! Three boxes, and two of them were empty! I signed for ten! | Я же возил! Три ящика, и два пустые! А расписался за десять!`], ['home', 'rosa', 'rosa', 'And Rosa Karlovna, from the flat upstairs. <b>3 of 3</b>', `
        rosa: Will there be a cross-examination? I’ve done my hair. | А перекрёстный допрос будет? Я причёску сделала.`]]; const got = []; for (const [id, look, code, text, line] of L) { const s = spot(id); await leg(async () => { mine(); await wheels('Get in the car.', mine(), 6); await road.run(G.car, text, kerb(s), { waves: got.length ? [{ at: 120, n: 1 }] : [], kind: ['volga', 'bumer'], hp: 62, v: 19.5, r: 17 }); }); const g = st.gang(beside(s, 0, 1.6), got.length + 1, { looks: ['guard'], hp: 52, hit: 8, bat: 1 }); await beaten(g, 'Somebody’s been sent to keep them at home.'); const n = cast(code, beside(s, 1, 0.6), { look }); await leg(async (k) => { if (k) back(n, beside(s, 1, 0.6)); await pickup(n, 'Get them in the car.'); }); void chat(line); await wait(4); got.push(n); }
    await leg(async (n) => { if (n) for (const q of got) back(q, beside(spot('home'), 1, 0.6)); if (n) for (const q of got) await pickup(q, 'Get them in again.'); await road.run(G.car, 'All three. Get them to <b>court</b> by three.', p, { secs: secs([p], 9.5), late: 'It’s five past three. She’s sorry. She did say.', waves: [{ at: 60, n: 1 }, { at: 420, n: 2 }], kind: ['bumer'], hp: 66, v: 20, r: 17 }); got.forEach((q) => st.outOf(q)); }); await later(17.2, '17:10', 'All rise'); await see('judge', beside(p, 0.8, 0.5), '', 'She’s come out in the old coat.', `
      judge: I found that a cable costs what a cable costs. | Я установила, что кабель стоит столько, сколько стоит кабель.
      me: Nobody’s ever won one of those. | Такого ещё никто не выигрывал.
      judge: No. I had to look up how to write it. | Да. Мне пришлось смотреть, как это пишется.`); const h = spot('school'); await later(21); await drive(null, p, 'She’s gone home by tram, by herself. <b>See that she gets there.</b>', h, {}); await fight(beside(h, 0, 1.6), 4, 'It’s the same two as last time, and they’ve brought friends.', { looks: ['guard', 'rival'], hp: 56 }); await later(8.5, '8:30', 'The next morning'); const J = await see('judge', beside(h, 0.8, 0.8), '', 'She’s got a suitcase, a rug, and her tram pass.', `
      judge: They’ve given me a court of my own. It’s eight time zones away. | Мне дали собственный суд. В восьми часовых поясах отсюда.
      judge: One case a month. I’m told it’s generally about a reindeer. | Одно дело в месяц. Говорят, обычно про оленя.`); await drive(J, beside(h, 0.8, 0.8), 'Take her to <b>Yaroslavsky</b>. It’s seven days by train.', spot('yaroslavsky'), { r: 18, talk: `
      me: I’ll get you back. | Я вас верну.
      judge: Do it properly, or I’ll send you down. | Только по закону, а то посажу.
      judge: I’ve still got your envelope. It’s in the lining of the old coat. Nobody ever wants to steal that coat. | А конверт ваш у меня. В подкладке старого пальто. Это пальто никто красть не хочет.` }); mark('honest'); clue('reindeer');
  } },

  { id: 'm-morning', where: 'm8', hint: 'Zhenya’s on a train, and the paper’s in the kiosks. Go and see what happens when everybody knows. <b>Pushkin Square</b>, first thing.', title: 'УТРО', sub: 'The next morning', run: async () => {
    const all = S.flags.print !== false; await later(7.2, '7:00', all ? 'Forty thousand copies' : 'Four hundred copies, off a school duplicator'); const p = spot('m8'), A = await see('arsen', beside(p, 1.6, 1.4), 'genka', all ? 'Arsen’s got the paper open on the bonnet.' : 'She printed it anyway. Arsen’s got one open on the bonnet.', `
      arsen: It’s all in here, brother! The lorries, the judges, the ring! They’ve even spelt my name right! | Тут всё, брат! Фуры, судьи, кольцо! Даже мою фамилию правильно написали!
      arsen: And there are two black cars going from kiosk to kiosk, buying the lot. | А по киоскам две чёрные машины ездят и всё скупают.`); leave(A);
    await leg(async () => { await wheels('Then get there first. <b>Get in.</b>', mine(), 6); await road.run(G.car, ['The kiosk by the <b>Arbat</b>. Take what’s left. <b>1 of 4</b>', '<b>Belorusskaya</b>. <b>2 of 4</b>', '<b>Lubyanka</b>, right under his window. <b>3 of 4</b>', 'And give the whole lot out at the <b>station</b>. <b>4 of 4</b>'], [spot('m4'), spot('m7'), spot('m1'), spot('kazansky')], { secs: secs([spot('m4'), spot('m7'), spot('m1'), spot('kazansky')], 10), late: 'Every kiosk in the middle of Moscow’s got a gap where the paper was.', waves: [{ at: 260, n: 1 }, { at: 1000, n: 1 }, { at: 1700, n: 1 }], kind: ['volga'], hp: 60, v: 19, r: 18 }); });
    const k = spot('kazansky'), C = crowd(beside(k, 0, 1), 7, { looks: ['worker', 'babushka', 'man', 'woman', 'clerk', 'girl', 'lad'], wide: 13, deep: 4, pose: 'idle', face: Math.PI }); st.know('worker', C[0]); st.know('babushka', C[1]); await go('They’re reading it out to each other, all along the front of the station.', C[1], 3.6, { foot: true }); await talk(C[1], `
      worker: “Received”! It’s all here! With the numbers! | «Получено»! Тут всё! С цифрами!
      babushka: I always knew. | Я всегда знала.
      me: So what are you going to do? | И что вы будете делать?
      babushka: What can you do, dear? I’ve got potatoes on. | А что тут сделаешь, милый? У меня картошка варится.`); await later(21, '21:00', 'The news'); await st.say(`
      host: Good evening. Today the President appointed a new prime minister, Anton Karelin. | Добрый вечер. Сегодня президент назначил нового премьер-министра. Им стал Антон Карелин.
      host: And now the weather. | А теперь о погоде.
      me: Everybody knows. Nobody’s resigned. And the bride’s father’s been promoted. | Все всё знают. И никто не ушёл в отставку. А отца невесты повысили.`); mark('people'); clue('nobody');
  } },

  { id: 'm-tea', where: 'shchit', hint: 'You haven’t been back to the third floor for a year. Now the Colonel’s asked you to tea, with a card. <b>Shchit</b>, at six.', title: 'ЧАЙ', sub: 'The Colonel’s tea', run: async () => {
    await evening(18); const p = spot('shchit'); await see('grachyov', beside(p, 0.8, 0.5), 'director', 'He’s had a table brought out. There’s a cloth on it.', `
      grachyov: Do sit down. It’s your landlady’s recipe. I’ve grown rather fond of it. | Садитесь. Это рецепт вашей хозяйки. Я как-то привык.
      grachyov: You’ve got some letters of mine, in a biscuit tin. I’d like them back. In return, there’s a ministry. Railways? | У вас мои письма, в коробке из-под печенья. Хочу получить их назад. Взамен могу предложить министерство. Железные дороги, например?
      me: What would I do with the railways? | Что мне делать с железными дорогами?
      grachyov: Nothing at all. That’s what’s so good about it. | Ничего. Этим оно и прекрасно.`); const c = await ask('letters', ['no', '“I’ll keep the tin.”', 'It’s the only thing he’s ever asked you for.', { honest: 1 }], ['hand', '“You can have the tin.”', 'Lavrova’s copied them all out. In pencil.', { iron: 1 }]); await talk(st.who('grachyov'), c ? `
      me: You can have the tin. | Забирайте свою коробку.
      grachyov: Thank you. Have another cup. I’m in no hurry at all this evening. | Благодарю. Ещё чашечку. Я сегодня совершенно никуда не тороплюсь.` : `
      me: I’ll keep the tin. | Коробка останется у меня.
      grachyov: A pity. Have another cup. I’m in no hurry at all this evening. | Жаль. Ещё чашечку. Я сегодня совершенно никуда не тороплюсь.`); await st.say(`
      me: He looked at the clock. In four years I’ve never seen him look at a clock. | Он посмотрел на часы. За четыре года я ни разу не видел, чтобы он смотрел на часы.
      me: I asked to use the telephone, and rang Pyatnitskaya. Nyura picked it up. She was singing. | Я попросил позвонить и набрал Пятницкую. Трубку сняла Нюра. Она пела.`);
    const n = spot('nyura'); await leg(async () => { await wheels('She said she’d sing. <b>Get to the car.</b>', mine(), 6); await road.run(G.car, 'Get to <b>Nyura’s</b>. As fast as it’ll go.', n, { secs: secs([n], 11.5), late: 'The wardrobe’s in the yard, on its back, with its doors open.', waves: [{ at: 60, n: 1 }], kind: ['volga'], hp: 60, v: 19, r: 17 }); }); await fight(beside(n, 0, 1.6), 4, 'Six of them went in. Four have come out to see who’s on the stairs.', { looks: ['guard'], hp: 58 }); await fight(beside(n, 2, 1.8), 3, 'And the two who were moving the wardrobe, and their driver.', { looks: ['guard', 'rival'], hp: 60, gun: 1 }); const N = await see('nyura', beside(n, 0.4, -0.2), 'vera', 'Nyura’s in the doorway with a frying pan.', `
      nyura: Three verses! I sang three verses, and I only know two! | Три куплета! Я три куплета спела, а знаю только два!
      nyura: Take them. They’re under the bath. | Забирай их. Они под ванной.`); void N; const q = beside(n, 1.8, 0.8), P = cast('pilyugin', q, { look: 'teacher' }), I = cast('inspector', beside(q, 1.3, 0)); await drive([P, I], q, 'Yegorych’s boiler room, under <b>Christ the Saviour</b>. Nobody goes down there but God.', spot('christ'), { waves: [{ at: 50, n: 1 }, { at: 300, n: 2 }], talk: `
      pilyugin: Six pairs of boots. One of them was new. | Шесть пар сапог. Одна пара новая.
      inspector: How did they know? | Как они узнали?
      me: Somebody signed something. Or somebody didn’t. | Кто-то что-то подписал. Или не подписал.` }); mark('people');
  } },

  { id: 'm-thirtytwo', where: 'hospital', hint: 'The office says that Lebedev fell. They’ve said there won’t be a funeral. Arsen’s waiting for you at <b>Sklif</b>.', title: 'ТРИДЦАТЬ ДВА', sub: 'Thirty-two', run: async () => {
    await evening(17.2); const p = spot('hospital'); await see('arsen', beside(p, 1.4, 1.2), 'genka', 'Every taxi in Moscow’s outside the hospital.', `
      arsen: Sixty of them, and more coming. They’ve all got their lights on. I didn’t ask them to. | Шестьдесят машин, и ещё едут. У всех огоньки горят. Я их не просил.
      me: They said he’s not to be driven past Shchit. | Сказали, мимо «Щита» его не везти.
      arsen: So which way are we going? | И как поедем?
      me: Past Shchit. | Мимо «Щита».`); const m = spot('m2'), s = spot('shchit'); await leg(async () => { await wheels('You’ve got him with you. <b>Get in.</b>', mine(), 6); const off = procession(['semyorka', 'volga', 'kopeyka', 'semyorka', 'devyatka', 'volga', 'kopeyka'], ['#D9B23A', '#D9B23A', '#C2A66E']); await calmly('Drive slowly. Go past <b>Shchit</b>.', kerb(s), { max: 12, r: 16, why: 'Nobody drives like that at a funeral.' }); void chat(`
        guard: The road’s closed! Turn them round! | Дорога закрыта! Разворачивайте!
        me: Open it. | Откройте.`); for (let i = 0; i < 7; i++) { snd.play('horn', 3); await wait(0.42); } say('Sixty horns, all at once. A window opens on the third floor. Then all the others. The men in the road look at each other, and take their hats off.'); await wait(3.4); await calmly('Now take him home, to <b>Tretyakovskaya</b>.', kerb(m), { max: 12, r: 15, why: 'Nobody drives like that at a funeral.' }); off(); });
    const M = cast('masha', beside(m, 1, 1), { look: 'girl' }); if (M.body?.group) M.body.group.scale.setScalar(0.8); await go('She’s ten now. She’s got a coat on over her apron.', M, 3); await talk(M, `
      masha: He said six o’clock. | Он сказал, в шесть.
      me: I know he did. | Я знаю.
      masha: It is six o’clock. | Сейчас шесть.
      masha: I made the soup. I made too much. | Я суп сварила. Много получилось.
      me: I’ll stay. | Я останусь.`); await later(9, '9:00', 'Monday'); await see('grachyov', beside(s, 0.8, 0.5), 'director', 'One more thing to do at <b>Shchit</b>.', `
      grachyov: An accident. That roof’s never been safe. | Несчастный случай. Эта крыша всегда была опасной.
      me: That’s your pass, and your car keys. The pencil’s mine. | Вот пропуск и ключи от машины. Карандаш мой.
      grachyov: And where are you going to go, Konstantin Nikolayevich? Every floor in this city’s mine. | И куда вы пойдёте, Константин Николаевич? В этом городе все этажи мои.
      me: The ground floor. | На первый.`); { S.car = 'semyorka'; if (!S.cars.includes('semyorka')) S.cars.push('semyorka'); if (G.car) G.leave(true); G.mycar('semyorka'); } await see('lavrova', beside(spot('nyura'), 1, 0.4), 'nina', 'You’ve got the old red Zhiguli again. Lavrova’s at <b>Nyura’s</b>.', `
      lavrova: I said it’d take an election. I didn’t say a big one. | Я сказала, нужны выборы. Я не говорила, что большие.
      lavrova: You don’t start with a country, Kostya. Start with a house. | Со страны не начинают, Костя. Начните с дома.
      me: Which house? | С какого?
      lavrova: This one. Read what’s on the door. | С этого. Прочтите, что на двери.`); mark('honest'); clue('groundfloor');
  } },
];
void far; void rnd; void step; void until; void todo; void now; void scared; void wave; void soon;

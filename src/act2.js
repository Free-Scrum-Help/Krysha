// Krysha 2, act two: The Third Floor, the chapters in between. By day he does what Grachyov tells him, and every job shows him one more piece of how it all works.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, choose, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, soon, black } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock } from './games.js';
import { dial } from './parlour.js';
import { paper, lorries } from './puzzles.js';
import { secs, idle, scared } from './moscow2.js';
import { see, ask, leave, crowd, fight, say, drive, follow, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT2 = [
  { id: 'm-judge', where: 'court', hint: 'Lavrova’s been counting coats outside the <b>city court</b>, near Kuznetsky Most. She says there’s one missing.', title: 'ДВЕНАДЦАТЫЙ СУДЬЯ', sub: 'The twelfth judge', run: async () => {
    await evening(17.6); const p = spot('court'); await see('lavrova', beside(p, -3, 0.8), 'nina', 'Lavrova’s by the steps, pretending to read the notices.', `
      lavrova: Eleven people have come out of that door this week in a new coat. I counted. | Из этой двери на этой неделе вышли одиннадцать человек в новых пальто. Я считала.
      me: And how many judges are there? | А судей сколько?
      lavrova: Twelve. That’s the twelfth. In the old one, with a tram pass. | Двенадцать. Вон двенадцатая. В старом, с проездным.`);
    await leg(async () => { const J = cast('judge', beside(p, 1.5, 1)); J.hold('bag'); await follow(J, spot('school'), 'Follow her home, on foot. When she stops and looks round, <b>stand still</b>.', { metres: 150 }); S.flags.jd = [J.x, J.z, J.face]; });
    const [x, z, face] = S.flags.jd, q = { x, z, face }, J = now.bin.find((n) => n.code === 'judge') || cast('judge', q); delete S.flags.jd; scared(J); say('Two men in Shchit jackets, on her steps. You sat next to one of them at lunch. He mustn’t see your face.'); await fight(q, 3, 'Turn your collar up. <b>Don’t say a word.</b>', { looks: ['guard'], hp: 50 });
    J.mode = 'stand'; J.script = null; J.pose = J.idle = 'idle'; await go('She hasn’t run. She’s picking up her shopping.', J, 3.2, { foot: true }); await talk(J, `
      judge: You’re bleeding on my newspapers. | Вы мне кровью на газеты капаете.
      me: Sorry. Do they come often? | Извините. Часто они приходят?
      judge: Every time I find somebody guilty who’s paid not to be. | Каждый раз, когда я признаю виновным того, кто заплатил.
      me: The other eleven take it. Why don’t you? | Остальные одиннадцать берут. А вы почему нет?
      judge: I worked it out once. A coat lasts six years. I’ve got to look in the mirror every morning. | Я однажды посчитала. Пальто носят лет шесть. А в зеркало мне смотреть каждое утро.
      judge: And who are you? | А вы кто такой?
      me: I work with them. | Я с ними работаю.
      judge: Then you’d better go out through the yard. | Тогда вам лучше через двор.`); clue('twelve');
  } },

  { id: 'm-lorries', where: 'gorky', hint: 'Four hundred lorries a night, and two hundred and sixty on paper. Go and look for the rest yourself, after dark, by <b>Gorky Park</b>. There’s only one bridge they can use.', title: 'СТО СОРОК', sub: 'A hundred and forty lorries', run: async () => {
    await evening(23.4); const p = spot('gorky'), k = kerb(p); await go('Stand by the railings, where you can see the bridge.', beside(p, 2, 3), 3, { foot: true }); let n = 0; while (n < 9) { n = await lorries({ n: 12 }); if (n < 9) say(`You got ${n} right out of twelve. Pilyugin would be ashamed of you. Start again.`); }
    await st.say(`
      me: Every other one’s got Mercury’s seal on. On paper they don’t exist. | Каждая вторая с пломбой «Меркурия». На бумаге их нет.`);
    const e = spot('estate'); await leg(async () => { await wheels('Get in your car. One of them’s turning off.', mine(), 6); const c = trip('truck', k, kerb(e), 10.5, '#4B6E4F'); c.keep = true; await tail(c, 'Follow the lorry with the red seal. <b>Stay back.</b>', { close: 13, far: 130 }); });
    const d = beside(e, -9, -3); G.city.push(d, 0.8); const dr = shut(d, { most: 16 }); await leg(async () => { const W = [cast('militsiya', beside(e, -3, 3.4, -1.57), { code: null }), cast('militsiya', beside(e, -13, 2.4, 1.57), { code: null })]; W[0].to = beside(e, -11, 3.6); W[1].to = beside(e, -5, 0.6); if (!(await st.sneak(d, W, 'It’s gone into a warehouse with no name on. There are two <b>militsiya</b> at the gate. Get round to the back door.', { sight: 7 }))) st.flop('They’ve seen you, and one of them’s writing down your face.'); W.forEach((q) => { q.mode = 'stand'; q.script = null; }); });
    while ((await lock({ pins: 4, speed: 0.8 })) !== 'open') await wait(0.4); dr.open(); await wait(0.7); await black(async () => { await G.wait(0.6); await st.say(`
      me: Televisions. Meat. Cigarettes. Every box says “copper, scrap”. | Телевизоры. Мясо. Сигареты. И на каждой коробке: «медь, лом».
      me: It’s the first scrap copper I’ve seen with a remote control. | Первый раз вижу медный лом с пультом.`); }); clue('scrap');
    void chat(`
      militsiya: Stop! This is a police checkpoint! | Стоять! Это пост милиции!
      me: Guarding what? | И что охраняете?
      militsiya: We don’t get told! We get petrol! | Нам не говорят! Нам бензин дают!`); await leg(async () => { mine(); await wheels('Time to go. <b>Get to your car.</b>', mine(), 6); await road.run(G.car, 'Lose them. Get back to <b>Shchit</b>, where nobody’ll look for you.', spot('shchit'), { waves: [{ at: 30, n: 1 }, { at: 260, n: 1 }, { at: 620, n: 1 }], kind: ['bobik'], hp: 80, v: 18.5, r: 16 }); }); mark('honest');
  } },

  { id: 'm-rudakov', where: 'militsiya', hint: 'So who tells the militsiya what to guard? Grachyov’s got an envelope for a major on <b>Petrovka</b>. Take it to him, and have a look at him.', title: 'ЧЕТВЕРО И ОДНА МАШИНА', sub: 'Four men and one car', run: async () => {
    await evening(20.5); const p = spot('militsiya'), R = await see('rudakov', beside(p, 0.8, 0.4), '', 'The major’s on the steps, drinking tea out of a jam jar.', `
      me: From the Colonel. | От полковника.
      rudakov: Put it in the glove box. I don’t like to touch it before supper. | Положите в бардачок. Я до ужина такое в руки не беру.
      rudakov: It’s for petrol, you know. I’ve got four men, one car, and two hundred thousand people. What the state gives me runs out by Thursday. | Это же на бензин. У меня четверо, одна машина и двести тысяч населения. Что даёт государство, кончается к четвергу.
      me: It’s Friday. | Сегодня пятница.
      rudakov: Exactly. And the car’s out. Is that Volga yours? | Вот именно. И машина на выезде. «Волга» ваша?
      me: It’s the Colonel’s. | Полковника.
      rudakov: Then you’re on duty. Get in. | Значит, вы на дежурстве. Поехали.`);
    await drive(R, beside(p, 0.8, 0.4), 'Somebody’s robbing the all-night shop on <b>Tverskaya</b>. Get there before they’ve finished.', spot('eat2'), { secs: secs([spot('eat2')], 7) + 25, late: 'They’ve finished. They even shut the door behind them.', talk: `
      me: Two of your men are guarding a warehouse on the Estate. | Двое ваших охраняют склад в посёлке.
      rudakov: That’s what the petrol’s for. I don’t ask what’s in it. If I ask, I’ll be doing my rounds on foot. | За это и бензин. Я не спрашиваю, что там. Спрошу — буду ходить на вызовы пешком.` });
    await fight(beside(spot('eat2'), 0, 0.8), 3, 'Three of them, with a till under one arm.', { looks: ['lad', 'rival'], hp: 48 });
    const h = beside(spot('eat2'), 2.4, 1), M = cast('man', h, { code: null }); scared(M); await go('They’ve hurt the man behind the counter. The ambulance says forty minutes.', M, 3.2, { foot: true }); await drive([M, R], h, 'He hasn’t got forty minutes. <b>Sklif</b>, and don’t stop for anything.', spot('hospital'), { secs: secs([spot('hospital')], 9.5) + 15, late: 'You got him there. They said ten minutes sooner would’ve been better.', get: 'Get them both in.' });
    const t = spot('m8'); await drive(R, beside(spot('hospital'), 1, 1), 'There’s a little girl lost on <b>Pushkin Square</b>. Red boots, and she won’t tell anybody her name.', t, { talk: `
      rudakov: He’ll live. That’s one. | Жить будет. Это раз.
      me: Do you count them? | Вы их считаете?
      rudakov: Somebody ought to. | Должен же кто-то.` }); const L = [['girl', -8, 1], ['woman', -3, 1.4], ['masha', 3, 0.6], ['babushka', 8, 1.2]].map(([k, x, z]) => { const n = cast(k === 'masha' ? 'girl' : k, beside(t, x, z), { code: null, big: k === 'masha' ? 0.7 : 1 }); G.city.push(n, 0.5); return n; }); if (L[2].body?.group) L[2].body.group.scale.setScalar(0.66); await st.find(L, L[2], 'Somebody here’s about six, and trying not to cry. <b>Ask.</b>', t); await st.say(`
      masha: Mum’s in the shop. She’s only been two hours. | Мама в магазине. Она всего два часа.
      rudakov: Then we’ll wait with you. We’ve got nowhere to be. | Тогда мы с тобой подождём. Нам спешить некуда.`); await later(4.6);
    await see('rudakov', beside(t, 1.6, 2), '', 'It’s nearly five in the morning. The major’s still here.', `
      rudakov: Twenty-six years I’ve been in. Do you know what I dreamt of, when I joined? This. What we did tonight. | Двадцать шесть лет служу. Знаете, о чём я мечтал, когда шёл? Вот об этом. О том, что мы сегодня делали.
      me: What would it take, to do it every night? | А что нужно, чтобы так каждую ночь?
      rudakov: Petrol. From somebody who doesn’t want anything for it. | Бензин. От кого-нибудь, кому за это ничего не надо.`); mark('people'); clue('petrol');
  } },

  { id: 'm-granit', where: 'gorky', hint: 'Arsen’s free, and he’s got something to show you. It’s collection day on the ring, and he’s watching Granit’s van by <b>Gorky Park</b>.', title: 'ДЕНЬ СБОРА', sub: 'Collection day', run: async () => {
    await morning(11); const p = spot('gorky'); await see('arsen', beside(p, -4, 1.5), 'genka', 'Arsen’s behind a tree. It’s a thin tree.', `
      arsen: Look at this, brother. A receipt! All sorts of people have robbed me, but never with a receipt. | Смотри, брат. Квитанция! Кто меня только не грабил, но с квитанцией — ни разу.
      me: I know that paper. | Я знаю эту бумагу.
      arsen: It’s only paper. | Бумага как бумага.
      me: It’s got a number in the corner. They’re done on the machine next to my desk. | Тут номер в углу. Их печатают на машине рядом с моим столом.`);
    let c; await leg(async () => { await wheels('That’s the van. <b>Get in your car.</b>', mine(), 6); c = trip('van', kerb(beside(p, 6, 0)), kerb(spot('m7')), 10, '#2A2D33'); c.keep = true; await tail(c, 'Follow Granit’s van round the ring. <b>Stay back.</b>', { close: 12, far: 130 }); say('Forty stalls, and he hasn’t had to raise his voice once. He puts the bags in the back and writes it all down.'); await wait(3); });
    await leg(async (n) => { if (n || !c || c.gone) { c = trip('van', kerb(spot('m7')), kerb(spot('shchit')), 11, '#2A2D33'); c.keep = true; await wheels('Back in your car.', mine(), 6); } else st.send(c, kerb(spot('shchit')), 11); const s = spot('lubyanka'); void s; await tail(c, 'Now he’s heading for the centre. <b>See where it all goes.</b>', { close: 12, far: 130 }); });
    await st.say(`
      me: That’s our yard. That’s the second floor’s door. | Это наш двор. И дверь второго этажа.
      me: I took Arsen away from my own boss. | Я Арсена у собственного начальника отбил.`);
    const i = await ask('collection', ['hand', 'Stop the van, and give it back', 'Forty stalls. You’ve got all their names on the receipts.', { people: 2 }], ['paper', 'Copy the receipts, and let it go in', 'Money’s only money. The numbers are worth more.', { honest: 1 }], ['cash', 'Stop the van, and keep it', 'It’s been stolen once already.', { money: 2 }]);
    if (i === 1) { await go('He’s left the back open while he rings the bell. <b>Take the book.</b>', beside(spot('shchit'), 6, 3), 3, { foot: true }); snd.play('tick'); await paper(['#GRANIT. THE GARDEN RING, WEEK 48', '', 'Stalls, 40 . . . . . . $ 6,200', 'Taxis, 112  . . . . . $ 5,600', 'Flowers, 9  . . . . . $   450', '', 'Paid in: 2nd floor', 'Passed up: 4th floor, less 10%', 'Ten per cent: “roof”']); G.hud.page('You put it back exactly where it was. Lavrova copies it all out again, because of your sevens.'); }
    else { await leg(async () => { mine(); const v = trip('van', kerb(spot('shchit')), kerb(spot('gates')), 14, '#2A2D33'); v.keep = true; await ram(v, 'He’s seen you. <b>Stop the van.</b>', 'Granit’s van'); await go('The bags are in the back.', v, 4, { stop: true }); snd.play('cash'); }); if (i === 2) G.gain(4000); else { await leg(async () => { mine(); await wheels('Back in your car, with the bags.', mine(), 6); await road.run(G.car, ['Give it back. First the flower sellers at <b>Belorusskaya</b>. <b>1 of 3</b>', 'The taxis, at the <b>station</b>. <b>2 of 3</b>', 'And the stalls by the <b>park</b>. <b>3 of 3</b>'], [spot('m7'), spot('kazansky'), spot('gorky')], { waves: [{ at: 200, n: 1 }, { at: 900, n: 1 }], kind: ['devyatka'], hp: 60, v: 18, r: 17 }); }); G.hud.page('One of the old women gives you a carnation. She won’t take anything for it, so you know it’s a serious matter.'); } }
    clue('granit');
  } },

  { id: 'm-news', where: 'shchit', hint: 'It’s Thursday. On Thursdays the third floor writes, and nobody’s told you what. Grachyov’s got something for you to deliver, at <b>Shchit</b>.', title: 'ПРОГРАММА «ВРЕМЕНА»', sub: 'Tonight’s news', run: async () => {
    await evening(19.8); const p = spot('shchit'), w = beside(spot('slab'), 2, 2); await see('grachyov', beside(p, 0.8, 0.5), 'director', 'The Colonel’s outside, in his good coat, holding a cassette.', `
      grachyov: The news is on at nine. This is it. | Новости в девять. Вот они.
      me: What’s happened? | А что случилось?
      grachyov: Nothing yet. It’s ten to eight. | Пока ничего. Без десяти восемь.
      grachyov: The studio on New Arbat. Give it to the one who reads it out. | Студия на Новом Арбате. Отдадите тому, кто читает.`);
    const c = await ask('cassette', ['paper', 'Stop at a video shop on the way', 'It takes four minutes to copy a cassette. You’ll have to drive like Arsen.', { honest: 1 }], ['hand', 'Take it straight there', 'You’ve had this job for a month.']); await leg(async (n) => { mine(); await wheels('Take the cassette to <b>New Arbat</b>.', mine(), 6); const v = spot('bar'); if (!c) { const T = secs([v, spot('slab')], 11); await road.run(G.car, ['There’s a video shop on <b>Nikitskaya</b>. Copy it.', 'Now <b>New Arbat</b>, and quickly.'], [kerb(v), kerb(spot('slab'))], { secs: T, late: 'It’s nine o’clock, and there isn’t any news. The Colonel’s very disappointed.', r: 16 }); } else await road.run(G.car, 'The studio on <b>New Arbat</b>, before nine.', kerb(spot('slab')), { secs: secs([spot('slab')], 9), late: 'It’s nine o’clock, and there isn’t any news. The Colonel’s very disappointed.', r: 16 }); void n; });
    const L = [['girl', -6, 1], ['clerk', -1, 1.4], ['sveta', 4, 1.2], ['man', 9, 1.4]].map(([k, x, z]) => { const n = cast(k, beside(spot('slab'), x, z), { code: null }); G.city.push(n, 0.5); return n; }); L[2].idle = 'idle'; await st.find(L, L[2], 'One of them’s wearing a lot of make-up and a radio microphone. <b>Who reads the news?</b>', w); st.know('host', L[2]); await talk(L[2], `
      host: Is that it? Give it here. Is it a long one? | Это оно? Давайте. Длинное?
      me: Don’t you want to see it first? | А посмотреть сначала не хотите?
      host: I see it when everybody else does. That way I look surprised. | Я смотрю вместе со всеми. Так удивление получается настоящее.
      host: Thursdays are always the good ones. You must have somebody talented up there. | По четвергам всегда хорошие. У вас там кто-то талантливый.`);
    await later(21); const e = beside(spot('eat3'), 1, 1.6), B = cast('babushka', e, { code: null }); crowd(spot('eat3'), 4, { wide: 7, deep: 3, pose: 'idle', face: Math.PI }); st.know('babushka', B); await go('There’s a television on in the window of the all-night shop, and people have stopped to watch.', B, 3.4); await talk(B, `
      babushka: Sh. The news is on. They say they’ve put the pensions up. | Тише. Новости. Говорят, пенсии подняли.
      me: And have they? | А их подняли?
      babushka: Well, it says so, doesn’t it? | Ну, говорят же.`); clue('news');
  } },

  { id: 'm-vesta', where: 'vesta', hint: 'The envelopes, Granit’s money, the lorries’: it’s all got the same paper band round it. <b>Vesta Bank</b>, off Myasnitskaya.', title: 'БАНК БЕЗ КЛИЕНТОВ', sub: 'The bank with no customers', run: async () => {
    await evening(19); const p = spot('vesta'); await see('rosa', beside(p, 0.8, 0.4), '', 'You know that hat.', `
      rosa: The sad taxi driver! They’ve moved me here. They said I was asking too much about the plumbing. | Грустный таксист! Меня сюда перевели. Сказали, слишком интересуюсь сантехникой.
      me: What do you do here? | И что вы тут делаете?
      rosa: I wait for a customer. It’s been two months. And every morning there’s more in the safe than there was. | Жду клиента. Третий месяц. А в сейфе каждое утро больше, чем было.
      rosa: The grey book’s in there. I haven’t told you that. And I haven’t told you that the guards change at midnight. | Серая книга там. Я вам этого не говорила. И что охрана меняется в полночь, тоже не говорила.`);
    await later(23.8); const d = beside(p, 6, -1); G.city.push(d, 0.7); const dr = shut(d); await leg(async () => { const W = [cast('guard', beside(p, -5, 1.2, 1.57), { code: null }), cast('guard', beside(p, 9, 1.6, -1.57), { code: null })]; W[0].to = beside(p, 3, 1.3); W[1].to = beside(p, 1, 2); if (!(await st.sneak(d, W, 'Midnight. Two of them, and one’s telling the other about his operation. <b>Get to the side door.</b>', { sight: 6.5 }))) await beaten(W, 'Finish it before somebody rings.'); }); while ((await lock({ pins: 4 })) !== 'open') await wait(0.4); dr.open(); await wait(0.7); let o; do { o = await dial({ n: 3, tip: 'The safe’s older than the bank. Listen for the jump' }); if (o !== 'open') say('It’s slipped. Start again, and breathe out.'); } while (o !== 'open');
    await black(async () => { await G.wait(0.4); }); await paper(['#VESTA BANK. THE GREY BOOK', '', 'Judges, 11  . . . . . roof repairs', 'Petrol, militsiya . . roof repairs', 'Television  . . . . . roof repairs', 'Copper, scrap . . . . roof repairs', 'Granit  . . . . . . . roof repairs', '', 'Paid from: one account', 'In the name of: ROOF REPAIRS', 'Address: Kudrinskaya Square 1']); await st.say(`
      me: Judges, police, television, lorries. All paid for out of the same account. | Судьи, милиция, телевизор, фуры. Всё с одного счёта.
      me: “Roof repairs.” There must be some roof. | «Ремонт крыши». Вот это, наверное, крыша.`); await fight(beside(p, 2, 2), 4, 'The new shift’s come early.', { looks: ['guard'], hp: 54 }); await leg(async () => { mine(); await wheels('More of them. <b>Get to your car.</b>', mine(), 6); await road.run(G.car, 'Get away from the bank. <b>Lavrova’s</b>.', spot('lavrova'), { waves: [{ at: 60, n: 1 }, { at: 420, n: 2 }], kind: ['bumer'], hp: 64, v: 20, r: 16 }); });
    clue('repairs');
  } },

  { id: 'm-roof', where: 'kudrin', hint: '“Roof repairs” has got an address: the tower on <b>Kudrinskaya</b>. So go and see what’s wrong with the roof.', title: 'РЕМОНТ КРЫШИ', sub: 'Roof repairs', run: async () => {
    await morning(10); const p = spot('kudrin'), y = G.you, D = cast('guard', beside(p, 0.8, 0.3)); await go('You’ve borrowed a bucket from Nyura. There’s a man on the door.', D, 3.2); y.hold('bucket'); await talk(D, `
      me: I’ve come about the roof. | Я насчёт крыши.
      guard: Another one? There’s never been anything wrong with the roof. | Опять? Да с этой крышей никогда ничего не было.
      me: Eleven million dollars have been spent on mending it. | На её ремонт ушло одиннадцать миллионов долларов.
      guard: Ha. Stairs are on the left. The lift’s for residents. | Ха. Лестница налево. Лифт для жильцов.`); snd.play('door');
    await black(async () => { G.hud.card('24', 'floors, on foot', 2.6); await G.wait(2.4); await st.say(`
      me: Twenty-four floors, and then a ladder, and then a door with a new lock on it. | Двадцать четыре этажа, потом лестница, потом дверь с новым замком.`); }); while ((await lock({ pins: 5, speed: 0.85 })) !== 'open') await wait(0.4); await black(async () => { await G.wait(0.5); await st.say(`
      me: One room, right under the spire. A chair, a heater, and a telephone with no dial. There’s a five on it. | Одна комната, под самым шпилем. Стул, обогреватель и телефон без диска. На нём цифра пять.
      me: There are only four floors where I work. | А у нас на работе всего четыре этажа.`); }); clue('five');
    await fight(beside(p, 0, 2), 4, 'Somebody’s been up to check on the heater. They’re waiting for you at the bottom.', { looks: ['guard', 'rival'], hp: 54 }); await leg(async () => { const M = cast('man', beside(p, 4, 2)); scared(M); await chase(M, 'The one with the key’s running. <b>Catch him.</b>', { v: 5.2 }); }); const M = st.who('man'); await talk(M, `
      man: I only sit there! It’s never even rung! Eleven months I’ve been sitting next to it! | Я просто сижу! Он ни разу не звонил! Одиннадцать месяцев рядом сижу!
      me: And if it does ring? | А если зазвонит?
      man: I say, “Putting you through.” And I plug it through to the Lubyanka, the fourth floor. | Говорю: «Соединяю». И втыкаю в Лубянку, на четвёртый этаж.
      me: So who’s on the other end? | А кто на том конце?
      man: I’ve got children. | У меня дети.`);
  } },

  { id: 'm-six', where: 'shchit', hint: 'Lebedev saw you outside the bank, and he hasn’t said a word about it. Every day he goes home at six, to the minute. See where. Start at <b>Shchit</b>.', title: 'ДОМОЙ В ШЕСТЬ', sub: 'Why he goes home at six', run: async () => {
    if (S.hour < 17.9 || S.hour > 18.2) await later(17.98); const p = spot('shchit'); await leg(async () => { const L = cast('lebedev', beside(p, 0.8, 0.6), { look: 'edik' }); await go('One minute to six. He’s putting his gloves on.', beside(p, 5, 1), 4, { foot: true }); await follow(L, spot('gates'), 'Follow Lebedev. When he looks round, <b>stand still</b>.', { metres: 170, v: 1.9 }); S.flags.jd = [L.x, L.z, L.face]; });
    const [x, z, face] = S.flags.jd, q = { x, z, face }, L = st.who('lebedev') || cast('lebedev', q, { look: 'edik' }); delete S.flags.jd; scared(L); await leg(async () => { back(L, q); scared(L); const g = st.gang(beside(q, 0, 3), 3, { looks: ['lad'], hp: 50, hit: 8, bat: 1 }); void chat(`
      lad: Collecting on a Tuesday now, are you? | Вы теперь и по вторникам собираете?
      lebedev: I’m not collecting! I’m buying a doll! | Я не собираю! Я куклу покупаю!`); await beaten(g, 'Three market lads, and he’s wearing a Shchit coat. <b>Help him.</b>'); });
    L.mode = 'stand'; L.script = null; L.pose = L.idle = 'idle'; await go('He’s looking for his glasses.', L, 3.2, { foot: true }); await talk(L, `
      lebedev: You walk very loudly for somebody who isn’t there. | Для человека, которого тут нет, ты очень громко ходишь.
      me: Why didn’t you tell them about the bank? | Почему ты не сказал им про банк?
      lebedev: I’ve got a daughter. Masha. She’s six, and she won’t start eating until I’m home. | У меня дочка. Маша. Ей шесть, и она без меня за стол не садится.
      lebedev: If I stay till seven, the soup’s cold. If I stay till eight, I’m the sort of man who stays till eight. | Останусь до семи — суп остынет. Останусь до восьми — стану человеком, который остаётся до восьми.
      lebedev: What’s the time? | Который час?
      me: Eleven minutes past. | Одиннадцать минут седьмого.`);
    await drive(L, q, 'Get him home, to <b>Tretyakovskaya</b>, before the soup’s cold.', spot('m2'), { secs: secs([spot('m2')], 9.5), late: 'She waited. She’s asleep at the table, and the soup’s got a skin on it.', talk: `
      lebedev: I’ve got a key, Kostya. To the Committee’s old archive. I’ve had it two years. | У меня есть ключ, Костя. От старого архива Комитета. Второй год лежит.
      me: Why didn’t you use it? | Почему ты им не воспользовался?
      lebedev: I was waiting for somebody to go with. | Ждал, с кем пойти.` }); const M = cast('masha', beside(spot('m2'), 1, 1), { look: 'girl' }); if (M.body?.group) M.body.group.scale.setScalar(0.66); await go('There’s somebody very small at the door, with a spoon.', M, 3); await talk(M, `
      masha: You’re fifteen minutes late. I’ve written it down. | Ты опоздал на пятнадцать минут. Я записала.
      lebedev: This is Kostya. He’s the reason. | Это Костя. Это он виноват.
      masha: Does he like soup? | А он суп любит?`); await black(async () => { G.hud.card('18:31', 'Soup', 2.4); await G.wait(2.2); }); mark('people');
  } },
];
void far; void rnd; void step; void choose; void until; void todo; void pickup; void wave; void leave; void idle;

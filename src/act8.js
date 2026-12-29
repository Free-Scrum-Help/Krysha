// Krysha 2, act eight: The Top Floor, the chapters in between. He's got the power to put it right, and every time he does there's a quick way and a proper way.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, parkAt, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock, beats } from './games.js';
import { paper, match, lorries } from './puzzles.js';
import { secs, scared, act, suit, shake } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, before, follow, procession, later, spot, kerb, beside, mark, mine, pickup, wave, back, toward } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT8 = [
  { id: 'm-first', where: 'gate', hint: 'It’s your first day. There’s a desk, a flag, eleven cars, and that box with a slot in it. The <b>Saviour’s Gate</b>.', title: 'ПЕРВЫЙ ДЕНЬ', sub: 'Two thousand letters', run: async () => {
    await act('АКТ ВОСЬМОЙ', 'The top floor. May 2008'); await morning(9); await suit('suit'); const p = spot('gate'); await see('lavrova', beside(p, 1, 1), 'nina', 'Lavrova’s got the key to the letter box. She’s had to use both hands.', `
      lavrova: Two thousand, since Friday. They used to go to Lubyanka by four o’clock. | Две тысячи, с пятницы. Раньше к четырём они были на Лубянке.
      me: And where do they go now? | А теперь куда?
      lavrova: That’s what I’ve come to ask you. | Это я и пришла у вас спросить.
      me: Give me the top three. | Дайте три верхних.`); await paper(['#Dear Mr President,', '', '1. There’s a hole in the', '   road at Park Kultury.', '   My husband’s in it.', '', '2. We’ve been paid in soap.', '   The sewing works, Gorky Park', '', '3. My son went to the army.', '   He hasn’t come back, and', '   he hasn’t gone, either.'], { squared: true }); await leg(async () => { mine(); await shake('volga', 'You can’t go and look at a hole with eleven cars. <b>Lose your own bodyguards.</b>'); }); const h = spot('m9'); await go('The <b>hole</b>, at Park Kultury.', h, 12); await see('worker', beside(h, 3, 1.2), '', 'He’s only in it up to the waist. He’s got a flask.', `
      worker: I got in on Thursday, as a protest! And now I can’t get out! | Я в четверг в знак протеста залез! А вылезти не могу!
      worker: You look like that bloke off the wall. | Ты похож на того, со стены.`); let n = 0; while (n < 5) { n = await beats({ n: 6, gap: 1.1, label: 'Dig' }); if (n < 5) await st.say('worker: That was my foot! | Это нога моя!'); } const g = spot('gorky'); await drive(null, h, 'The <b>sewing works</b>, by Gorky Park.', g, {}); const B = await see('clerk', beside(g, 1, 1), '', 'The director’s got a very clean office.', `
      clerk: It’s excellent soap. | Мыло отличное.
      me: How many boxes would you say your car’s worth? | Как думаете, сколько ящиков стоит ваша машина?`); while ((await st.lean(B)) !== 'ok') say('He’s still thinking about soap.'); await st.say('clerk: Friday! In the hand! Every one of them! | В пятницу! В руки! Всем до одного!'); const m = spot('m6'); await drive(null, g, 'And the boy who hasn’t come back and hasn’t gone. His mother’s at <b>Barrikadnaya</b>.', m, {}); await leg(async () => { const L = cast('lad', beside(m, 6, 1)); await go('There’s somebody living in the boiler room, with a uniform for a pillow.', L, 5, { foot: true }); await chase(L, 'He thinks you’re the army. <b>Catch him.</b>', { v: 5.2 }); }); await talk(st.who('lad'), `
      lad: They said I’d be building a house! For a general! With a tower! | Сказали, буду дом строить! Генералу! С башней!
      me: Go upstairs. Your mum’s written to me. | Иди наверх. Мне твоя мама написала.
      lad: To you? Who are you? | Вам? А вы кто?
      me: I do the post. | Я почтой занимаюсь.`); await later(19); await see('lavrova', beside(p, 1, 1), 'nina', 'Go back to <b>the Gate</b>. Lavrova’s still opening envelopes.', `
      me: Every letter gets an answer. From a person, with a name. And none of them go to Shchit. | На каждое письмо будет ответ. От человека, с фамилией. И ни одно не пойдёт в «Щит».
      lavrova: That’s three hundred people, Kostya, just to read them. | Костя, на это нужно триста человек. Только чтобы читать.
      me: How many does Shchit employ? | А сколько работает в «Щите»?
      lavrova: Three hundred. | Триста.`); mark('people', 2); clue('answers');
  } },

  { id: 'm-customs', where: 'nyura', hint: 'You need honest people in the right chairs, and you only know five. The first of them’s moved back in at <b>Nyura’s</b>, and he’s counting her spoons.', title: 'ЧЕТЫРЕСТА', sub: 'Four hundred, on paper', run: async () => {
    await morning(10); const p = spot('nyura'), P = await see('pilyugin', beside(p, 1.6, 0.6), 'teacher', '', `
      me: How would you like to be head of customs? | Хотите быть начальником таможни?
      pilyugin: I’d have to count everything. | Мне придётся всё считать.
      me: Yes. | Да.
      pilyugin: Everything? | Всё?
      me: And nobody’ll be allowed to stop you. | И никто не посмеет вам мешать.
      pilyugin: I’ll get my slippers. | Я только тапочки возьму.`); const b = spot('belorussky'); await drive(P, beside(p, 1.6, 0.6), 'The customs house is at <b>Belorussky</b>.', b, { talk: `
      pilyugin: Two hundred and six lamp posts between here and there. There used to be two hundred and nine. | Отсюда дотуда двести шесть фонарей. Раньше было двести девять.` }); await st.say(`
      me: The old head of customs won’t come out. He’s got a sofa against the door. | Старый начальник таможни не выходит. Подпёр дверь диваном.`); await fight(beside(b, 0, 2), 4, 'And four of his nephews are in front of the sofa. <b>1 of 2</b>', { looks: ['guard', 'rival'], hp: 60 }); await fight(beside(b, 4, 2), 3, 'And his driver, and his driver’s nephews. <b>2 of 2</b>', { looks: ['guard'], hp: 62, gun: 1 }); await st.say('clerk: I’ll resign! It’s my health! Mind the sofa, it’s Italian! | Ухожу! По здоровью! Диван не поцарапайте, итальянский!'); await later(23.5, '23:30', 'His first night'); let n = 0; while (n < 11) { n = await lorries({ n: 14, speed: 1.15, label: 'Help him. Count the ones with the red seal' }); if (n < 11) await st.say('pilyugin: Forgive me, but that was a bread van. Shall we? | Простите, но это был хлебный фургон. Ещё разок?'); } await later(6, '6:00', 'The last one’s gone through'); await see('pilyugin', beside(b, 1.6, 0.8), 'teacher', '', `
      pilyugin: Four hundred came in. | Въехало четыреста.
      me: And on paper? | А на бумаге?
      pilyugin: Four hundred. I’ve checked it eleven times. I think I’m going to cry. | Четыреста. Я одиннадцать раз проверил. Кажется, я сейчас заплачу.`); say('Rudakov’s got the militsiya, and petrol. Judge Sotnikova’s got the high court, and the same coat. Rosa Karlovna’s got the treasury, and she’s thrown out the green book. By the end of the month there’s twice as much money, and nobody can think where it’s come from.'); mark('honest'); clue('fourhundred');
  } },

  { id: 'm-wires', where: 'shchit', hint: 'You’ve got a pen, and there’s a paper on your desk that shuts <b>Shchit</b>. You want to be there when they switch off the lights.', title: 'ПРОВОДА', sub: 'The man who knows the wires', run: async () => {
    await evening(20); const p = spot('shchit'); await see('grachyov', beside(p, 0.8, 0.5), 'director', 'He’s on the steps in his coat, with a plant in a pot.', `
      grachyov: Eleven years in that room. I’m only taking the plant. | Одиннадцать лет в этом кабинете. Беру только цветок.
      me: No speech? | И речи не будет?
      grachyov: No. Just look at the street, Konstantin Nikolayevich. | Нет. Просто посмотрите на улицу, Константин Николаевич.`); snd.play('clank'); say('The lamps go out. First Lubyanka, then the ring, one after another, all the way round.'); await wait(2); const L = [['aid1', 'The sub-station by the <b>chemist’s</b>. Somebody’s got to throw it over by hand. <b>1 of 4</b>', 'You get the south side back. And then every telephone in the city goes dead.'], ['theatre', 'The telephone exchange, behind the <b>theatre</b>. <b>2 of 4</b>', 'The telephones ring, all of them, at once. And then the water stops.'], ['m9', 'The pumping station at <b>Park Kultury</b>. <b>3 of 4</b>', 'That’s the water. And now the traffic lights are all green.'], ['hospital', '<b>Sklif</b>. Their generator’s got ten minutes in it. <b>4 of 4</b>', 'It holds. The surgeon hasn’t looked up. And outside, the lamps go off again.']]; for (const [i, [id, text, after]] of L.entries()) { const s = spot(id); await drive(null, st.you(), text, s, { secs: secs([s], 9.5) + (i ? 0 : 10), late: 'It’s gone out, and there’s somebody in the lift.', r: 17 }); let k = 0; while (k < 4) { k = await beats({ n: 5, gap: 1.1 - i * 0.08, label: 'Throw the switch' }); if (k < 4) say('It sparks at you. Again.'); } snd.play('clank'); say(after); await wait(2.6); } await see('grachyov', beside(spot('hospital'), 1.4, 1), 'director', 'He’s sitting on a bench outside <b>Sklif</b>, with his plant.', `
      grachyov: I’m not doing it. That’s what you’ve got to understand. I’ve only stopped preventing it. | Это не я делаю. Вот что поймите. Я просто перестал этому мешать.
      grachyov: Thirty years of wires. There’s no plan. There’s me. | Провода тридцать лет тянули. Схемы нет. Есть я.
      me: How long would it take to draw one? | Сколько времени нужно, чтобы её нарисовать?
      grachyov: Three years. If I were in the mood. | Года три. Если буду в настроении.
      me: You’ll have an office with a glass door, and no telephone. You’ll draw it. And I’ll know where you are, every minute. | Будет кабинет со стеклянной дверью, без телефона. Будете рисовать. И я каждую минуту буду знать, где вы.
      grachyov: You see? You’re very good at this. | Вот видите? У вас прекрасно получается.`); snd.play('click'); await see('lavrova', beside(spot('hospital'), -4, 1.4), 'nina', 'The lights are on again. Lavrova’s at the tram stop.', `
      lavrova: You’ve kept him. | Вы его оставили.
      me: There were people in the lifts. | В лифтах были люди.
      lavrova: There are always people in the lifts, Kostya. That’s what they’re for. | В лифтах всегда люди, Костя. Лифты для этого и делают.`); say('She doesn’t speak to you for a month. She sends the post up with a girl.'); mark('iron'); clue('wires');
  } },

  { id: 'm-wing', where: 'hospital', hint: 'There’s a letter in green crayon. “They opened our new hospital three times and I cut the ribbon but where’s the door.” <b>Sklif</b>.', title: 'КОРПУС БЕЗ ДВЕРЕЙ', sub: 'The wing with no doors', run: async () => {
    await morning(10.5); const p = spot('hospital'), M = await see('masha', beside(p, 1.2, 0.8), 'girl', '', `
      masha: I don’t live here. I only read to them. It’s that one, behind the trees. It’s very nice. It’s got a stork on it. | Я тут не живу. Я им читаю. Вон тот, за деревьями. Очень красивый. Там аист нарисован.
      me: And what’s it like inside? | А внутри как?
      masha: That’s what they’d like to know. | Вот и им интересно.`); void M; const d = beside(p, 12, 1); G.city.push(d, 0.7); await go('Go round and look for the <b>door</b>.', d, 2.4, { foot: true }); await st.say(`
      me: It’s a front. Four storeys of painted board, with a stork. Behind it there’s a field. | Это фасад. Четыре этажа крашеной фанеры, с аистом. За ней поле.
      me: It’s been opened three times. I was in the photograph for the third one. | Его три раза открывали. На фотографии с третьего открытия есть и я.`); await leg(async () => { const F = cast('worker', beside(p, 15, 1.6)); F.hold('case'); await go('There’s a man giving the stork another coat of paint.', F, 5, { foot: true }); void chat('worker: It’s not my stork! I only do storks for them! | Это не мой аист! Я им только аистов рисую!'); await chase(F, 'He’s dropped his brush. <b>Catch him.</b>', { v: 5 }); }); await talk(st.who('worker'), `
      worker: They pay me every spring, before the ribbon! They’re round by the Red Gates! There’s a sign! | Мне каждую весну платят, перед ленточкой! Они у Красных Ворот! Там вывеска!`); const g = spot('gates'); await drive(null, p, 'The builders’ yard, by the <b>Red Gates</b>.', g, {}); await st.say(`
      me: There is a sign. It’s blue, with a little roof on it. | Вывеска есть. Синяя, с маленькой крышей.
      me: “Common Roof. Building together.” | «Общая крыша. Строим вместе».`); await fight(beside(g, 0, 2), 4, 'They’ve seen you looking at it. <b>They don’t know who you are. They’ve never read their own sign.</b>', { looks: ['worker', 'guard'], hp: 60 }); await later(8, '8:00', 'The next morning, with bricks'); await stand(beside(p, 6, 2), [3, 4, 4], 'Real builders, real bricks, and three lorries of men who’d rather there weren’t. <b>Look after the bricks.</b>'); await st.say(`
      masha: Is there going to be a door? | А дверь будет?
      me: Two. | Две.
      masha: Can they keep the stork? | А аиста можно оставить?`); mark('people'); clue('stork');
  } },

  { id: 'm-ours', where: 'nyura', hint: 'The men who built a hospital out of plywood had your party’s sign on their gate. Somebody in Common Roof signed for it. Rosa Karlovna’s brought the receipts to <b>Nyura’s</b>.', title: 'СВОИ', sub: 'One of ours', run: async () => {
    await evening(17); const p = spot('nyura'); await see('rosa', beside(p, 0.8, 0.4), '', 'She’s put them face down on the step.', `
      rosa: I’ve worked for thieves for forty-two years, and I’ve never minded turning over a page. | Я сорок два года работала на воров и ни разу не боялась перевернуть страницу.
      rosa: I don’t want to turn this one over. | А эту не хочу.`); while ((await match({ seed: 52, title: 'This one signed for the hospital. Who is it?', names: ['Rudakov', 'The goalkeeper', 'Tanya', 'Senka'], tries: 3 })) !== 'right') say('You look again. You’re hoping it’s one of the others.'); await st.say(`
      me: She does her T like that. She did it five hundred times, on this floor. | Это она так «Т» пишет. Я пятьсот раз видел, на этом самом полу.`); const m = spot('council'); await drive(null, p, 'Her office is over the <b>district council</b>. She’s just coming out.', m, {}); await leg(async () => { const T = cast('tanya', beside(m, 1, 1)); T.hold('case'); await follow(T, spot('school'), 'Follow Tanya. When she looks round, <b>stand still</b>.', { metres: 130, v: 1.9 }); S.flags.jd = [T.x, T.z, T.face]; }); const [x, z, face] = S.flags.jd, q = { x, z, face }, T = st.who('tanya') || cast('tanya', q); delete S.flags.jd; back(T, q); await st.say('me: Another yard. She’s giving out envelopes. To the boiler man. To a woman with twins. To somebody’s gran. | Ещё один двор. Она раздаёт конверты. Истопнику. Женщине с двойней. Чьей-то бабушке.'); await go('She’s seen you. She doesn’t run.', T, 3.2, { foot: true }); await talk(T, `
      tanya: Sixty-four yards. Do you know what they’ve got to live on? You put the wages right. You didn’t put the yards right. | Шестьдесят четыре двора. Вы знаете, на что они живут? С зарплатами вы разобрались. А с дворами нет.
      tanya: It was only going to be the once. Three per cent. Nobody’d miss it. | Я думала: один раз. Три процента. Никто бы не заметил.
      me: Forty children missed it. | Сорок детей заметили.
      tanya: …I didn’t know it was the hospital. I only signed. They showed me where. | …Я не знала, что это больница. Я только подписала. Мне показали где.`); const c = await ask('tanya', ['paper', 'Take her to Judge Sotnikova', 'The first trial of the new court. Your own friend.', { honest: 3 }], ['hand', 'Send her home. You’ll sort it out', 'One telephone call.', { iron: 2 }]); await st.say(c ? 'me: Go home. I’ll sort it out. | Иди домой. Я сам всё улажу.' : 'me: We’re going to see Judge Sotnikova. Now. | Поедем к судье Сотниковой. Сейчас.'); if (!c) { await drive(T, q, 'Take her to <b>court</b>.', spot('court'), { talk: `
      tanya: Will you be there? | Вы придёте?
      me: Every day. | Каждый день.
      tanya: I got a five for that essay. | А за ту курсовую мне пятёрку поставили.` }); await see('judge', beside(spot('court'), 0.8, 0.5), '', '', `
      judge: Is this one yours? | Это ваша?
      me: Yes. | Да.
      judge: Then sit at the back. | Тогда сядьте в последний ряд.`); } else { await st.say(`
      me: I picked up the telephone. It rang four times. A man said, “I’m listening.” It took a minute and a half. | Я снял трубку. Четыре гудка. Мужчина сказал: «Слушаю». Полторы минуты.
      me: She said thank you. She didn’t look at me when she said it. | Она сказала спасибо. И не посмотрела на меня.`); } clue('threepercent');
  } },

  { id: 'm-bread', where: 'eat1', hint: 'The shops have run out of bread. Pilyugin says there’s more flour in Moscow than there’s ever been. Look at the queue by <b>Nyura’s</b>.', title: 'ОЧЕРЕДЬ', sub: 'Bread', run: async () => {
    await morning(8); const p = spot('eat1'); crowd(beside(p, 4, 0), 8, { wide: 16, deep: 3, pose: 'idle', face: 1.57 }); await see('nyura', beside(p, 1, 0.8), 'vera', 'Nyura’s eleventh. She was first, but she lent her place.', `
      nyura: I’ve stood in this queue in forty-seven, and in sixty-three, and in ninety-one. It’s the same queue. They only change the hats. | Я в этой очереди в сорок седьмом стояла, в шестьдесят третьем и в девяносто первом. Очередь та же. Только шапки другие.`); await see('pilyugin', beside(p, 3, 2), 'teacher', '', `
      pilyugin: Thirty lorries of flour came in on Monday. Thirty went to a warehouse on the Estate. None came out. I’ve been sitting opposite. | В понедельник въехало тридцать фур с мукой. Тридцать ушли на склад в посёлке. Ни одна не вышла. Я напротив сижу.
      me: Whose warehouse? | Чей склад?
      pilyugin: The old customs man. And Stroev. And a gentleman from the news. They’ve all put in a tenth. | Старого таможенника. И Строева. И господина из новостей. Вошли в долю, каждый по десятой части.`); const e = spot('estate'); await drive(null, p, 'The warehouse, on the <b>Estate</b>.', e, { r: 18 }); await fight(beside(e, -6, 2), 4, 'They’ve hired everybody you ever sacked. <b>1 of 2</b>', { looks: ['guard', 'rival'], hp: 60 }); await fight(beside(e, -12, 2), 4, 'The ones with the keys. <b>2 of 2</b>', { looks: ['guard'], hp: 62, gun: 1 }); const d = beside(e, -12, 0.2); G.city.push(d, 0.7); const dr = shut(d, { kind: 'wide', sign: 'СКЛАД № 3', most: 16 }); await go('There’s a chain on the warehouse. <b>Get it off.</b>', d, 2.2, { foot: true }); while ((await lock({ pins: 5, speed: 0.9 })) !== 'open') await wait(0.3); dr.open(); await wait(0.5); await leg(async () => { const k = kerb(e), t = parkAt('truck', k, k.face, '#C9702E'); st.doing('getin', t); todo('Flour, up to the roof. <b>Take the first lorry.</b> The others’ll follow you.', t); await st.aboard(t); const off = procession(['truck', 'truck', 'truck'], ['#4B6E4F', '#3E6AA0', '#C9702E']); await road.run(t, ['Get it out before there’s a riot. <b>Three Stations</b>. <b>1 of 3</b>', 'The bakery by <b>Lubyanka</b>. <b>2 of 3</b>', 'And <b>Nyura’s</b>. She’s kept your place. <b>3 of 3</b>'], [spot('kazansky'), spot('m1'), p], { waves: [{ at: 200, n: 1 }, { at: 1000, n: 1 }], kind: ['bumer'], hp: 62, v: 16, r: 21 }); off(); G.leave(true); }); await st.say(`
      nyura: It’s warm! Don’t anybody push! He’s from my house! | Тёплый! Не толкайтесь! Он из моего дома!`); await see('grachyov', beside(spot('shchit'), 0.8, 0.5), 'director', 'There’s a man behind a glass door at <b>Shchit</b>, drawing wires.', `
      me: You knew about the flour. | Вы знали про муку.
      grachyov: Since Sunday. | С воскресенья.
      me: You didn’t say anything. | И ничего не сказали.
      grachyov: You didn’t ask. I thought it’d be better if you learnt to. | Вы не спросили. Я решил, что вам полезно научиться.`); mark('people'); clue('flour');
  } },

  { id: 'm-loses', where: 'school', hint: 'Moscow’s voting for a mayor, and Common Roof’s going to lose. Some of your own people have offered to help. <b>School 1113</b>.', title: 'МЫ ПРОИГРЫВАЕМ', sub: 'Your own election', run: async () => {
    await morning(11); const p = spot('school'); await see('senka', beside(p, 1.4, 0.8), '', 'Senka’s in a suit. It fits him, and he’s sorry about it.', `
      senka: It’s all right, it’s all sorted. The lads have got a box ready. Ours. | Всё нормально, всё решено. Ребята урну приготовили. Нашу.
      me: Where are they? | Где они?
      senka: We’re only going to help! We’ve done so much for them! | Мы же только поможем! Мы для них столько сделали!
      me: That’s what Karelin’s people used to say, Senka. Word for word. | Так у Карелина говорили, Сенька. Слово в слово.`); const c = await ask('ownvote', ['paper', 'Guard the other side’s box', 'Against your own men, if that’s what it takes.', { honest: 3 }], ['hand', 'Send your men home, and hope', 'They’ll listen. They’ve always listened.', { people: 1 }]); await st.say(c ? 'me: Everybody goes home. I mean everybody. | Все по домам. Я сказал: все.' : 'me: We’re guarding their box. From our own people. | Будем охранять их урну. От своих же.'); await leg(async () => { const L = cast('lad', beside(p, 7, 1.6)); L.hold('case'); void chat('lad: It’s for you! We’re doing it for you! | Это же для вас! Мы для вас!'); await chase(L, c ? 'One of them hasn’t listened. He’s got two hundred ballots in a sports bag. <b>Catch him.</b>' : 'There’s the first of them, with a sports bag. <b>Catch him.</b>', { v: 5.4 }); }); await fight(beside(p, 0, 2), 4, 'They’re wearing your badge. <b>They’re still not getting in.</b>', { looks: ['lad', 'worker'], hp: 58 }); await later(20, '20:00', 'It’s shut'); const v = spot('council'); await leg(async () => { const q = kerb(p), V = parkAt('van', q, q.face, '#E8E6DE'); st.doing('getin', V); todo('The box is in the van. It’s full of votes for somebody else. <b>You’re driving.</b>', V); await st.aboard(V); await road.run(V, ['By way of <b>Park Kultury</b>. Your own people have shut the bridge.', 'Now the <b>council</b>.'], [spot('m9'), v], { waves: [{ at: 80, n: 1 }, { at: 420, n: 2 }], block: 560, kind: ['semyorka', 'devyatka'], hp: 60, v: 18, r: 18 }); G.leave(true); }); await later(23.5, '23:30', 'Counted out loud'); await st.say(`
      judge: Common Roof, thirty-one per cent. The other gentleman, forty-four. | «Общая крыша» — тридцать один процент. Другой господин — сорок четыре.
      me: We’ve lost Moscow. | Мы проиграли Москву.`); const O = await see('man', beside(v, 1, 0.8), '', 'The other gentleman’s come out on the steps. He looks frightened.', `
      man: What happens now? | И что теперь?
      me: You’re the mayor. | Вы мэр.
      man: No, but what happens? | Нет, а что теперь будет?
      me: You mend the lifts. And in four years they vote again. | Лифты почините. А через четыре года опять проголосуют.
      man: …That’s all? | …И всё?`); void O; await see('lavrova', beside(v, -3, 1.2), 'nina', '', `
      lavrova: That’s the first time I’ve seen anybody lose, and nobody fell out of a window. | Первый раз вижу, что кто-то проиграл и никто не выпал из окна.`); mark('honest'); clue('lost');
  } },

  { id: 'm-pipes', where: 'lavrova', hint: 'The engineer’s at <b>Lavrova’s</b>, with his folder. He says three hundred and sixty kilometres of pipe have never been in the ground. He wants to show you where they aren’t.', title: 'СЕМЬСОТ СОРОК', sub: 'Seven hundred and forty', run: async () => {
    await morning(9); const p = spot('lavrova'), E = await see('engineer', beside(p, 1.4, 0.4), 'father', 'He’s ready. He’s brought a spade, and sandwiches for three.', `
      engineer: It’s nearest at the Estate. On paper there’s a pipe there as wide as this doorway. | Ближайшая — в посёлке. По бумагам там труба шириной с эту дверь.
      me: And in the ground? | А в земле?
      engineer: I thought you’d like to look for yourself. People generally don’t. | Я подумал, вы захотите сами посмотреть. Обычно не хотят.`); const e = spot('estate'), q = beside(e, 16, -12); G.city.push(q, 0.8); await drive(E, beside(p, 1.4, 0.4), 'Take him to the <b>Estate</b>. By yourself, in your own car.', e, { r: 18, waves: [{ at: 500, n: 1 }], kind: 'volga', talk: `
      engineer: My wife asked if you’d be cross. | Жена спрашивала, не рассердитесь ли вы.
      me: What did you say? | А вы что?
      engineer: That I’d find out by Friday. | Сказал, к пятнице узнаю.` }); toward(E, beside(q, 1.6, 0)); await go('Go after him. He’s got a stick, and he knows where to put it.', q, 2.6, { foot: true }); for (let i = 0; i < 3; i++) { let n = 0; while (n < 5) { n = await beats({ n: 6, gap: 1.05, label: 'Dig' }); if (n < 5) say('The spade’s hit your foot.'); } say(['One metre. Earth.', 'Two metres. Earth, and somebody’s boot.', 'Three metres. There’s no pipe. There’s never been a pipe.'][i]); await wait(1.4); } await leg(async () => { back(E, beside(q, 1.6, 0)); scared(E); await fight(beside(q, 0, 7), 4, 'Three cars, from your own Ministry of Energy. They haven’t recognised you, with mud on.', { looks: ['guard'], hp: 62 }); }); await fight(beside(q, 4, 7), 4, 'The ones from the third car have recognised you. <b>It hasn’t stopped them.</b>', { looks: ['guard', 'rival'], hp: 64, gun: 1 }); E.mode = 'stand'; E.script = null; E.pose = E.idle = 'idle'; await talk(E, `
      engineer: This was on the front seat. It’s the order for the pipe. | Вот, на переднем сиденье лежало. Приказ на трубу.
      engineer: I’m sorry. It’s got your name on it. | Простите. Там ваша фамилия.`); await paper(['#ORDER. PIPELINE, SECTION 7', '', 'Laid:  1,100 km', 'Paid:  1,100 km', '', 'One tenth: line 5', 'By Decree No. 5', '(not cancelled)', '', 'Approved:', 'THE PRESIDENT', '  [ a stamp ]  K. Dyomin']); while ((await match({ seed: 63, title: 'Your signature. Is it yours?', names: ['A birthday card to Mum', 'The wages law', 'The stamp in your outer office', 'The notebook'], tries: 3 })) !== 'right') say('It’s very like yours. It’s too like yours.'); await st.say(`
      me: It’s a stamp. There’s one in my outer office. Somebody brings me things, and somebody’s got a stamp. | Это печать. Лежит у меня в приёмной. Кто-то носит мне бумаги, а у кого-то есть печать.
      me: Decree Number Five. Nobody ever cancelled it. Line five’s been ringing in my office for three years, and I never asked what it was for. | Указ номер пять. Его никто не отменил. Пятая линия три года звонит в моей приёмной, а я ни разу не спросил зачем.
      me: I’m the fifth floor. | Пятый этаж — это я.`); await drive(E, beside(q, 1.6, 0), 'Get him to <b>Yaroslavsky</b>. He’s got to be home by Friday.', spot('yaroslavsky'), { r: 18, waves: [{ at: 200, n: 1 }, { at: 700, n: 2 }], block: 900, kind: ['bumer', 'volga'], hp: 66, v: 20.5 }); await talk(E, `
      engineer: What will you do? | Что вы будете делать?
      me: Cancel it. In writing. And then find out who’s been answering the telephone. | Отменю. Письменно. А потом узнаю, кто снимал трубку.
      engineer: You are like him, you know. There was an engineer at Zavodogorsk. I met him once, at a conference. He corrected my sums. | А вы на него похожи. Был в Заводогорске инженер. Мы раз встретились, на конференции. Он мне расчёты поправил.`); mark('honest'); clue('fifthfloor');
  } },

  { id: 'm-lastnight', where: 'nyura', hint: 'It’s Sunday night. You’ve got the red book, and nine hundred and twelve people know it. At ten tomorrow you’re due in room 412. Lavrova’s at <b>Nyura’s</b>, with a thermos.', title: 'НОЧЬ НА ПОНЕДЕЛЬНИК', sub: 'Sunday night', run: async () => {
    if (S.hour < 22 && S.hour > 3) await later(23); const p = spot('nyura'); await see('lavrova', beside(p, 0.8, 0.2), 'nina', '', `
      lavrova: The telephone’s rung a hundred and four times. Nyura’s been singing into it. | Телефон сто четыре раза звонил. Нюра в него поёт.
      me: What do they want? | Чего хотят?
      lavrova: To buy it. To burn it. One of them only wanted to know what it says next to his name. | Купить. Сжечь. Один просто хотел знать, что написано рядом с его фамилией.
      lavrova: It’s four kilometres to room 412. They’re on every corner of it. | До четыреста двенадцатого четыре километра. И они на каждом углу.
      me: I’m not going by myself. | Я не один пойду.`); const s1 = spot('gorky'), s2 = spot('m5'), s3 = spot('m8'), s4 = spot('court'), z = spot('kontrol'); const A = await see('arsen', beside(p, 2.4, 1), 'genka', '', `
      arsen: I’ll take you as far as the park, brother. For you? Nothing. If you drive. | До парка довезу, брат. Для тебя? Нисколько. Если сам поведёшь.`); await drive(A, beside(p, 2.4, 1), '<b>Gorky Park</b>. Every taxi in Moscow’s on the ring tonight, getting in the way. <b>1 of 5</b>', s1, { waves: [{ at: 60, n: 2 }, { at: 260, n: 2 }], kind: ['bumer', 'volga'], hp: 66, v: 20.5 }); await see('rudakov', beside(s1, 1, 1), '', '', `
      rudakov: I’ve got four men and one car. I thought you’d like that. | У меня четверо и одна машина. Я подумал, вам понравится.`); await stand(beside(s1, 0, 3), [4, 4], 'Rudakov’s got the gates. <b>Hold the park with him. 2 of 5</b>'); await drive(null, s1, 'On to <b>Smolenskaya</b>. Pilyugin’s been watching the bridge.', s2, { waves: [{ at: 100, n: 1 }] }); await see('pilyugin', beside(s2, 1, 1), 'teacher', '', `
      pilyugin: Four roads out of here. Thirty-one cars on the first. Twenty on the second. On the third, nineteen, and then a gap of ninety seconds. | Отсюда четыре дороги. На первой тридцать одна машина. На второй двадцать. На третьей девятнадцать, а потом девяносто секунд пусто.
      me: And the fourth? | А на четвёртой?
      pilyugin: That’s a river. | Это река.`); const c = await ask('', ['flag', 'The first road', 'Thirty-one cars.'], ['flag', 'The third road, when the gap comes', 'Ninety seconds.'], ['flag', 'The second road', 'It’s only twenty.']); await drive(null, s2, c === 1 ? 'Now! The third road. <b>Pushkin Square</b>. <b>3 of 5</b>' : '<b>Pushkin Square</b>, the hard way. <b>3 of 5</b>', s3, { waves: c === 1 ? [{ at: 420, n: 1 }] : [{ at: 40, n: 2 }, { at: 200, n: 2 }, { at: 420, n: 1 }], kind: ['bumer', 'volga'], hp: 66, v: 20.5 }); await see('senka', beside(s3, 1, 1), '', '', `
      senka: You can’t drive from here. But there’s the yards. I know the yards. I’ve been chased through all of them. | Отсюда не проехать. А есть дворы. Я дворы знаю. За мной по всем гонялись.
      senka: First time by you. | В первый раз ты.`); const d = beside(s4, -8, 1); G.city.push(d, 0.7); await leg(async () => { const Q = cast('senka', beside(s3, 1, 1)); const W = [cast('guard', beside(s4, -14, 3, 1.57), { code: null }), cast('guard', beside(s4, 0, 2.4, -1.57), { code: null }), cast('guard', beside(s4, -6, 6, 3), { code: null })]; W[0].to = beside(s4, -6, 3); W[1].to = beside(s4, -9, 1.4); W[2].to = beside(s4, -14, 5); Q.watch = false; await go('Follow the yards to the <b>court</b>. On foot. <b>4 of 5</b>', beside(s4, -20, 3), 6, { foot: true }); if (!(await st.sneak(d, W, 'They’re looking for a man with a book. <b>Get to the little door in the wall.</b>', { sight: 7 }))) await beaten(W, 'They’ve found one.'); W.forEach((n) => !n.down && n.remove()); }); await see('judge', beside(s4, 0.8, 0.5), '', 'There’s one window lit, in the whole building.', `
      judge: I’ve been sitting since midnight. It’s a hearing. Nobody may enter or leave while the court’s in session. | Я с полуночи заседаю. Идёт слушание. Пока идёт суд, никто не имеет права ни войти, ни выйти.
      me: What’s the case? | Какое дело?
      judge: A reindeer. | Об олене.
      judge: There’s a back door. It comes out behind the Committee. Mind the step, it’s been broken since nineteen ninety. | Есть чёрный ход. Выходит за Комитетом. Осторожно, ступенька сломана с девяностого года.`); await later(9.6, '9:36', 'Monday'); await leg(async () => { await go('It’s light. The street’s empty. <b>Walk to room 412. By yourself. 5 of 5</b>', beside(z, 0, 2.4), 4, { foot: true }); }); await st.say(`
      me: He bought the ticket. I’m the one who got here. Twenty-one years later. | Он купил билет сюда. А дошёл я. Через двадцать один год.`); mark('people'); clue('allofthem');
  } },
];
void far; void rnd; void step; void tail; void now; void ram; void trip; void soon; void black; void limit; void noLimit; void leave; void calmly; void before; void pickup; void wave;

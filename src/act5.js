// Krysha 2, act five: One House. He goes into politics where it starts, in a yard, because somebody wants to knock his landlady's house down.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, parkAt, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { shut } from './doors.js';
import { lock, beats } from './games.js';
import { paper, match, snap } from './puzzles.js';
import { secs, scared, act, shake } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, before, follow, blaze, view, unview, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);
const small = (n, k = 0.8) => { if (n.body?.group) n.body.group.scale.setScalar(k); return n; };

export const ACT5 = [
  { id: 'm-notice', where: 'nyura', hint: 'There’s a paper on <b>Nyura’s</b> door. Read it, and then find out who else has.', title: 'ОБЪЯВЛЕНИЕ', sub: 'The notice', run: async () => {
    await act('АКТ ПЯТЫЙ', 'One house. September 2005'); await morning(9); const p = spot('nyura'), N = await see('nyura', beside(p, 0.4, -0.2), 'vera', 'Nyura’s looking at it from a long way back, as if it might bite.', ''); await paper(['#TO ALL RESIDENTS', '', 'Your house is unsafe.', 'It will be made safe', 'by being knocked down.', '', 'You have TEN DAYS.', '', 'New flats: end of the', 'line, then a bus.', '', 'STROEV AND CO.', '“Building tomorrow”']); await talk(N, `
      nyura: Unsafe! There were three bombs fell in this yard, and they’re the ones that broke! | Аварийный! В этот двор три бомбы упало, так это они сломались!
      me: How many flats are there? | Сколько тут квартир?
      nyura: Twelve. And half of them haven’t said hello to each other since nineteen eighty. | Двенадцать. И половина с восьмидесятого года друг с другом не здоровается.
      me: If all twelve sign, they’ve got to hold a hearing. It’s the law. | Если все двенадцать подпишут, обязаны провести слушания. По закону.
      nyura: They’ll sign. But they’ll want something. | Подпишут. Только каждый чего-нибудь захочет.`);
    const f = beside(p, -7, 0.6), dr = shut(f, { kind: 'box' }); await see('worker', f, '', 'Flat two’s sitting in the dark. He won’t sign what he can’t see.', `
      worker: They cut my electric off on Monday. They said it was the house getting tired. | Мне в понедельник свет отрезали. Сказали, дом устал.`); while ((await lock({ pins: 3 })) !== 'open') await wait(0.3); dr.open(); say('It’s only a fuse. Somebody had taken it out and put it on top of the box.');
    await leg(async () => { const L = st.gang(beside(p, 9, 1.4), 3, { looks: ['lad', 'rival'], hp: 50, hit: 8, bat: 1, stand: true }); await go('Flat seven’s boy hasn’t been let through the yard for a week. <b>Those are the ones who haven’t let him.</b>', L[0], 6, { foot: true }); void chat('lad: This yard’s closed! It’s being improved! | Двор закрыт! Идёт благоустройство!'); st.loose(L); await beaten(L, 'They’ve got helmets that say “Stroev”.'); });
    const m = spot('eat1'), K = cast('klava', beside(m, 3, 1), { code: null }); await go('Flat eleven left her glasses at the shop, and she’s been too cross to go back. <b>Fetch them.</b>', K, 3.2, { foot: true }); G.you.play('give', 0.7); await go('Back to the yard. They’re all out on the step.', N, 3.2); crowd(beside(p, 0, 1), 8, { looks: ['worker', 'klava', 'man', 'woman', 'babushka', 'girl', 'raisa', 'lad'], wide: 12, deep: 4, face: Math.PI }); await talk(N, `
      nyura: Twelve. And they’ve had an idea, God help us. | Двенадцать. И у них идея, прости господи.
      nyura: The house needs an elder. Somebody who’ll go and shout. We had a vote. Thirty-one for, two against. | Дому нужен старший. Чтобы ходил и кричал. Мы проголосовали. Тридцать один за, двое против.
      me: Who was against? | А кто против?
      nyura: Me. You’ll be out every night. | Я. Ты ж теперь дома не появишься.`); mark('people'); clue('elder');
  } },

  { id: 'm-dozers', where: 'nyura', hint: 'Somebody rang at five in the morning and put the receiver down. They’re not waiting for the ten days. <b>Nyura’s</b>, now.', title: 'ШЕСТЬ УТРА', sub: 'Six in the morning', run: async () => {
    if (S.hour < 5 || S.hour > 7) await later(5.6); const p = spot('nyura'), k = kerb(p); await see('arsen', beside(p, 2, 1.4), 'genka', 'It’s still dark. Arsen’s parked across the gate, asleep at the wheel.', `
      arsen: I’ve blocked it, brother! And there’s nine more, all the way round. Let them build their tomorrow somewhere else! | Я перекрыл, брат! И ещё девять машин вокруг. Пусть строят своё завтра в другом месте!`); for (const o of [-9, -3, 4, 10]) { const c = parkAt('volga', { x: k.x + Math.sin(k.face) * o + Math.cos(k.face) * 1.2, z: k.z + Math.cos(k.face) * o - Math.sin(k.face) * 1.2 }, k.face + 0.5, '#D9B23A'); c.keep = true; }
    await leg(async () => { mine(); const t = trip('truck', before(k, 240, spot('council')), k, 9, '#C9A23A'); t.keep = true; void chat('worker: We’ve got orders! Six o’clock, flat by lunch! | У нас приказ! В шесть начать, к обеду чтоб ровно было!'); await ram(t, 'Here comes the first one. <b>Stop it before it gets to the yard.</b>', 'The big yellow one'); }); await leg(async () => { await go('Get back to the gate.', beside(p, 0, 2), 5, { foot: true }); S.hp = Math.max(S.hp, 90); await st.hold(beside(p, 0, 3), [{ n: 3, looks: ['worker'], hp: 50, hit: 8 }, { n: 4, looks: ['worker', 'rival'], hp: 52, hit: 8, bat: 1 }, { n: 4, looks: ['guard', 'rival'], hp: 56, hit: 9, bat: 1 }], 'They’re coming on foot. <b>Nobody gets through the gate.</b>'); }); const Q = cast('senka', beside(p, 3, 1.6)); scared(Q); await go('One of them’s put his hands up. He looks familiar.', Q, 3.2, { foot: true }); await talk(Q, `
      senka: I know you! You ran after me at Kazansky! With the socks! | Я тебя знаю! Ты за мной на Казанском бежал! С носками!
      me: You’ve been promoted. | Тебя повысили.
      senka: Ten dollars a night, and a helmet. They said it was empty. There’s a cat in the window! | Десять долларов за ночь и каска. Сказали, дом пустой. А там кот в окне!
      me: There’s a cat, and thirty-three people. Do you want a job? | Там кот и тридцать три человека. Работа нужна?
      senka: What’s the pay? | А сколько платят?
      me: Soup. | Суп.`); await later(9, '9:00', 'They’ve gone home'); await see('nyura', beside(p, 0.4, -0.2), 'vera', '', `
      nyura: The one in the suit dropped this. | Тот, что в костюме, вот это уронил.
      me: It’s signed. “District council. Potapov.” So it isn’t the builder who’s got to be stopped. | Подпись. «Районный совет. Потапов». Значит, останавливать надо не строителя.`); mark('people'); clue('senka');
  } },

  { id: 'm-potapov', where: 'council', hint: 'Councillor Potapov signed for the bulldozers. He’s at the <b>district council</b>, just down the road, and he’s off to dinner at six.', title: 'ДЕПУТАТ ПОТАПОВ', sub: 'Councillor Potapov', run: async () => {
    await evening(17.8); const p = spot('council'); await see('senka', beside(p, -4, 1), '', 'Senka’s across the road, being a lamp post.', `
      senka: That’s him, in the good hat. I’ve carried his shopping. He’s got three fridges. | Вон он, в хорошей шляпе. Я ему сумки таскал. У него три холодильника.
      senka: I’ve got you a camera. | Я тебе фотоаппарат раздобыл.
      me: Who from? | У кого?
      senka: I borrowed it from a tourist. He won’t miss it till Friday. | Одолжил у туриста. До пятницы не хватится.
      me: Then it goes back on Thursday. | Значит, в четверг вернёшь.`); await leg(async () => { const T = cast('potapov', beside(p, 1.4, 1)); T.hold('case'); await follow(T, spot('m2'), 'Follow Potapov to his dinner. When he looks round, <b>stand still</b>.', { metres: 140, v: 1.6 }); S.flags.jd = [T.x, T.z, T.face]; T.remove(); }); const [x, z, face] = S.flags.jd, q = { x, z, face }; delete S.flags.jd;
    let give = false, t = 0; const T = cast('potapov', beside(q, -0.7, 0, 1.5)), B = cast('stroev', beside(q, 0.8, 0, -1.5)); T.watch = B.watch = false; T.idle = 'talk'; await view(async () => { const c = beside(q, 1.2, 7.4); st.shot(c.x, 1.6, c.z, q.x, 1.35, q.z, 24); }); const off = st.each(() => 0); off(); const tick = G.each((dt) => { t += dt; const was = give; give = t % 5.2 > 3.4 && t % 5.2 < 4.7; if (give && !was) { B.play('give', 1.1); T.hold('case'); snd.play('tick'); } if (!give && was) T.hold(null); }); try { let r; while ((r = await snap(() => give, { label: 'when the money’s in his hand' })) !== 'ok') { say(r === 'none' ? 'Senka’s got another film. He doesn’t say where from.' : 'Missed.'); await G.wait(0.6); } } finally { tick(); } await unview(() => { T.remove(); B.remove(); });
    await st.say(`
      me: It was in the napkin. Twenty thousand, and a house number on each bundle. | Деньги были в салфетке. Двадцать тысяч, и на каждой пачке номер дома.
      senka: Forty houses! He’s sold forty! He’s only got one street! | Сорок домов! Он сорок продал! А у него всего одна улица!`); const h = spot('m1'); await leg(async () => { mine(); const c = trip('bumer', kerb(q), kerb(spot('belorussky')), 14, '#2B2F3A'); c.keep = true; void chat('potapov: I’m not here! I’m at the theatre! | Меня тут нет! Я в театре!'); await ram(c, 'He saw the flash, and he’s leaving for the airport. <b>Stop him.</b>', 'Potapov'); }); void h; const c2 = st.you(), P = cast('potapov', { x: c2.x + 3, z: c2.z + 2, face: 0 }); G.city.push(P, 0.5); scared(P); await go('He’s got a ticket to Cyprus in one hand, and a sandwich in the other.', P, 3.3); await talk(P, `
      potapov: I’ll resign! I’ll resign tonight! It’s my health! | Я уйду! Сегодня же уйду! По здоровью!
      me: And the forty houses? | А сорок домов?
      potapov: They only told me where to sign! They always tell me where to sign! | Мне только показывали, где подписать! Мне всегда показывают, где подписать!`); const c = await ask('potapov', ['paper', 'Give the photograph to Major Rudakov', 'He’s still got one car. It’s nearer than you’d think.', { honest: 2 }], ['hand', 'Let him catch his plane', 'His seat’ll be just as empty.', { iron: 1 }]); say(c ? 'He waves from the taxi. There’s an empty seat on the district council.' : 'The major reads it twice, and takes his cap off. There’s an empty seat on the district council.'); clue('potapov');
  } },

  { id: 'm-names', where: 'nyura', hint: 'There’s an empty seat on the council, and the yard’s been talking. They’re all in <b>Nyura’s</b> kitchen, and somebody’s brought a list.', title: 'ПЯТЬСОТ ПОДПИСЕЙ', sub: 'Five hundred signatures', run: async () => {
    await morning(10); const p = spot('nyura'), Y = await see('tanya', beside(p, 1.4, 0.4), '', 'There’s a student on the step, with a clipboard and no gloves.', `
      tanya: You’re Dyomin. You’re standing. You need five hundred signatures by Friday, and you’ve got thirty-three and a cat. | Вы Дёмин. Вы выдвигаетесь. Нужно пятьсот подписей к пятнице, а у вас тридцать три и кот.
      me: Who are you? | А вы кто?
      tanya: Tanya. Third year, politics. I wrote my essay on why it’s impossible. | Таня. Третий курс, политология. Курсовая у меня о том, почему это невозможно.
      me: What mark did you get? | И что поставили?
      tanya: Five. I’d like to be wrong. | Пять. Хочу оказаться неправой.`); await leg(async () => { mine(); await pickup(Y, 'She’s coming with you. She can’t drive, either.'); await road.run(G.car, ['The queue at the <b>chemist’s</b>. <b>1 of 4</b>', 'The mothers outside <b>School 1113</b>. <b>2 of 4</b>', 'The flower sellers at <b>Tretyakovskaya</b>. <b>3 of 4</b>', 'And the pensioners at <b>Park Kultury</b>, who’ve been waiting all day to be asked. <b>4 of 4</b>'], [spot('aid1'), spot('school'), spot('m2'), spot('m9')], { secs: secs([spot('aid1'), spot('school'), spot('m2'), spot('m9')], 8.5), late: 'It’s Friday night, and you’re eleven short.', r: 17 }); st.outOf(Y); });
    await later(20, '20:00', 'Five hundred and twelve'); await see('tanya', beside(p, 1.4, 0.4), '', 'Back at <b>Nyura’s</b>. Tanya’s got the sheets all over the kitchen floor.', `
      tanya: Something’s wrong. Somebody’s been helping us. | Что-то не так. Нам кто-то помог.
      tanya: There are sheets here I’ve never seen. If one signature’s false, they throw out all five hundred. | Тут листы, которых я не видела. Если хоть одна подпись липовая, выбросят все пятьсот.
      me: False ones are all by the same hand. Nobody bothers to be forty people. | Липовые всегда написаны одной рукой. За сорок человек по-разному писать лень.`); for (const [seed, names] of [[14, ['Petrov, flat 3', 'Sidorova, flat 9', 'Akhmetov, flat 40', 'Zaitsev, flat 12']], [27, ['Orlova, flat 1', 'Kuzmin, flat 22', 'Belkin, flat 7', 'Serova, flat 18']]]) while ((await match({ seed, title: 'This one’s false. Who else did he sign for?', names })) !== 'right') await st.say('tanya: No, I met her. She gave me a jam tart. | Нет, я её видела. Она мне пирожок с вареньем дала.');
    await st.say(`
      tanya: That’s all of them. Five hundred and one. | Все. Пятьсот одна.
      me: Is that enough? | Хватит?
      tanya: It’s one too many. It’s beautiful. | На одну больше. Красота.`); await drive(Y.gone ? null : st.who('tanya'), beside(p, 1.4, 0.4), 'They shut at nine. Get the sheets to the <b>council</b>.', spot('council'), { secs: secs([spot('council')], 5) + 20, late: 'The man with the key’s just gone home. He says he waited.', waves: [{ at: 40, n: 2 }], kind: ['devyatka'], hp: 58, v: 18 }); clue('ballot');
  } },

  { id: 'm-water', where: 'nyura', hint: 'Tanya says nobody votes for a speech. There’s been no hot water in the district since May. Start at <b>Nyura’s</b>, with a towel.', title: 'ГОРЯЧАЯ ВОДА', sub: 'Hot water', run: async () => {
    await morning(10); const p = spot('nyura'); await see('tanya', beside(p, 1.4, 0.4), '', '', `
      tanya: “Two weeks,” they said. In May. “They’re changing the pipes.” | «На две недели», сказали. В мае. «Трубы меняют».
      me: Has anybody looked at the pipes? | А трубы кто-нибудь видел?
      tanya: Nobody. There’s a fence now, round where they were. | Никто. Там, где они были, теперь забор.`); const d = beside(spot('eat1'), 8, 0.6); G.city.push(d, 0.6); await go('Look behind the <b>fence</b>.', d, 2.4, { foot: true }); await st.say(`
      me: A hole. Two hundred metres of it. They haven’t changed the pipes, they’ve sold them. | Яма. Двести метров ямы. Они трубы не поменяли, они их продали.
      senka: I know who buys pipes! There’s a yard by the river. They don’t ask, they’ve got a magnet! | Я знаю, кто трубы берёт! Двор у реки. Не спрашивают ничего, у них магнит!`); const y = spot('kotel'), g = beside(y, 10, 1); G.city.push(g, 0.6); await drive(null, d, 'The scrapyard, by the river at <b>Kotelnicheskaya</b>.', kerb(g), {}); await fight(g, 4, 'They’ve got your pipes, and they’ve got a dog. The dog’s all right.', { looks: ['worker', 'rival'], hp: 54 }); await leg(async () => { const t = parkAt('truck', kerb(g), kerb(g).face, '#3E6AA0'); st.doing('getin', t); todo('They’re already loaded, for Turkey. <b>Take the lorry.</b>', t); await st.aboard(t); await road.run(t, 'Take the pipes back to <b>Nyura’s street</b>.', spot('nyura'), { waves: [{ at: 80, n: 1 }, { at: 420, n: 1 }], kind: ['devyatka', 'bumer'], hp: 66, v: 17, r: 18 }); G.leave(true); });
    await later(17, '17:00', 'Six fitters, one of them sober'); await stand(beside(p, 0, 2.4), [3, 4], 'The fitters need till nine. Somebody’d rather they didn’t get it. <b>Look after them.</b>'); await later(20.95, '20:57', 'Everybody’s in the bathroom'); await go('Stand in the <b>yard</b>, and listen.', beside(p, 0, 4), 3.4, { foot: true }); await wait(1.2); snd.play('hero'); for (let i = 0; i < 6; i++) { G.look.burst(p.x + rnd(-5, 5), 4 + i * 1.5, p.z + 1, { n: 14, col: '#EAF2F4', v: 1.2, up: 1.6, g: -0.4, life: 2.6, size: 0.7, a: 0.4, grow: 2 }); await wait(0.4); } await st.say(`
      nyura: It’s hot! It’s HOT! | Горячая! ГОРЯЧАЯ!
      tanya: Listen. That’s the whole street shouting. | Слышите? Это вся улица кричит.
      me: What are they shouting? | Что кричат?
      tanya: They’re not shouting anything. They’re just shouting. | Ничего не кричат. Просто кричат.`); mark('people'); clue('water');
  } },

  { id: 'm-keeper', where: 'school', hint: 'Stroev’s put somebody up against you, and he’s famous. There’s a debate tonight in the yard of <b>School 1113</b>.', title: 'ВРАТАРЬ', sub: 'The goalkeeper', run: async () => {
    await evening(18.5); const p = spot('school'); crowd(beside(p, 0, 3), 9, { wide: 16, deep: 6, face: Math.PI, pose: 'idle' }); await see('tanya', beside(p, -3, 0.8), '', 'Tanya’s biting her pencil.', `
      tanya: He kept goal for eleven years. My gran’s got a picture of him in the toilet. | Он одиннадцать лет в воротах стоял. У моей бабушки его портрет в туалете висит.
      me: What does he think about pipes? | А что он думает о трубах?
      tanya: Nothing. That’s what’s worrying me. | Ничего. Это меня и беспокоит.`); const K = await see('keeper', beside(p, 2, 0.8), '', 'He’s very big, and he’s holding a piece of paper upside down.', `
      keeper: Good evening. I’m for the people, and against, er, the other thing. | Добрый вечер. Я за народ и против этого… другого.
      babushka: Are you going to mend the lift? | Лифт почините?`); const a = await ask('', ['hand', '“I don’t know. Which one?”', 'And write it down.'], ['paper', '“Lifts come under paragraph nine.”', 'It’s true. Nobody’ll thank you for it.'], ['no', '“Ask him. He’s good at going up for things.”', 'It’ll get a laugh.']); await st.say(['me: I don’t know. Which one’s broken? | Не знаю. А в каком подъезде сломан?\nbabushka: Number four! He asked which one! Nobody’s ever asked which one! | В четвёртом! Он спросил, в каком подъезде! Никто никогда не спрашивал!', 'me: Lifts come under paragraph nine. | Лифты — это параграф девятый.\nbabushka: What paragraph? I’ve got a pram! | Какой параграф? У меня коляска!', 'me: Ask him. He’s good at going up for things. | Вы его попросите. Он высоко прыгает.\nbabushka: Leave him alone, he’s a nice boy. But who’s going to mend the lift? | Не трогай его, он хороший мальчик. А лифт-то кто починит?'][a]); if (a) await st.say('me: Which one is it? | А в каком подъезде?'); await talk(K, `
      worker: And who’s paying for your posters, goalie? | А плакаты твои кто оплатил, вратарь?
      keeper: It’s written here. “Do not answer that one.” | Тут написано: «На этот вопрос не отвечать».`);
    await leg(async () => { back(K, beside(p, 2, 0.8)); scared(K); const g = st.gang(beside(p, 3, 4), 4, { looks: ['guard', 'rival'], hp: 56, hit: 9, bat: 1 }); void chat('rival: You had one job! One! It was on the paper! | Тебе одно поручили! Одно! На бумажке же написано!'); await beaten(g, 'His own people have come to take him home, by the ears. <b>Help him.</b>'); }); K.mode = 'stand'; K.script = null; K.pose = K.idle = 'idle'; await go('He’s straightening his nose.', K, 3.2, { foot: true }); await talk(K, `
      keeper: They said it was an advert. For yoghurt. | Мне сказали, это реклама. Йогурта.
      me: Who said? | Кто сказал?
      keeper: Karelin’s party. They’ve got a whole floor of us. There’s a boxer, and a man who does the weather. | Партия Карелина. Нас там целый этаж. Боксёр есть и тот, который погоду ведёт.
      keeper: Is there a camera on? Good. I’m voting for him. | Камера работает? Хорошо. Я голосую за него.`); mark('people'); clue('keeper');
  } },

  { id: 'm-kiosk', where: 'm2', hint: 'It’s the night before the vote, and there’s smoke over <b>Tretyakovskaya</b>. That’s where the bread kiosk is.', title: 'ХЛЕБ', sub: 'The bread kiosk', run: async () => {
    if (S.hour < 21.5 && S.hour > 4) await later(22.6); const p = spot('m2'), q = beside(p, 6, 2); G.city.push(q, 0.8); const off = blaze(q, { size: 1.6, h: 1.3 }), off2 = blaze(beside(q, 1.6, -0.6), { size: 1.2, h: 1.6 }), K = cast('klava', beside(q, 0.4, -0.9), { code: null }); scared(K); await leg(async () => { back(K, beside(q, 0.4, -0.9)); scared(K); limit(32, 'You were too late. She’d gone back in for the till.'); await go('Klava’s still inside! <b>Get her out!</b>', K, 1.9, { foot: true }); snd.play('crash'); noLimit(); K.mode = 'stand'; K.script = null; const s = beside(p, -7, 3); limit(24, 'The roof’s come down.'); await st.lead(K, 'Get her away from it. <b>Across the square.</b>', s, { v: 2.6, r: 4 }); noLimit(); });
    st.know('klava', K); await talk(K, `
      klava: The rolls! I’d just put the rolls in for tomorrow! | Булочки! Я только на завтра булочки поставила!
      klava: It was a lad, with a can. He said sorry first. | Парень с канистрой. Он сначала извинился.`); await leg(async () => { const L = cast('lad', beside(p, 11, 5)); L.watch = false; await go('There’s somebody standing in a doorway, watching it burn.', L, 9); await chase(L, 'He’s dropped the can. <b>Catch him.</b>', { v: 5.5 }); }); off(); off2(); const L = st.who('lad'); await talk(L, `
      lad: They’ve got my brother! They said it’s only bread! | У них мой брат! Сказали, это всего лишь хлеб!`); const c = await ask('arson', ['paper', 'Take him to Major Rudakov', 'And see whether he does it properly.', { honest: 2 }], ['hand', 'Let him go, and find the brother', 'Two brothers for one kiosk.', { people: 1 }]); const m = spot('militsiya'); if (!c) { await drive(L, st.you().x ? { x: L.x, z: L.z, face: 0 } : p, 'Take him to <b>Petrovka</b>.', m, { waves: [{ at: 200, n: 1 }] }); await see('rudakov', beside(m, 0.8, 0.4), '', '', `
        rudakov: Do you want this done, or do you want it done by the book? | Вам сделать или вам по закону сделать?
        me: What’s the difference? | А в чём разница?
        rudakov: About four hours, and my job. | Часа четыре и моя должность.
        rudakov: Sit down, son. Name, and then your brother’s. | Садись, сынок. Фамилия, и потом фамилия брата.`); await later(8, '8:00', 'He got the brother back. And the men who’d had him'); await see('rudakov', beside(m, 0.8, 0.4), '', 'The major’s on the steps, with his things in a box.', `
        rudakov: The first proper arrest in this building for nine years. They’ve asked me to leave by lunch. | Первый нормальный арест в этом здании за девять лет. Попросили до обеда освободить кабинет.
        me: I haven’t got any petrol. | У меня бензина нет.
        rudakov: I’ve got a bicycle. | У меня велосипед.`); } else { await fight(beside(spot('estate'), 0, 2), 4, 'His brother’s in a garage on the <b>Estate</b>, with four men and a pack of cards.', { looks: ['rival', 'guard'], hp: 56 }); await later(8, '8:00', 'Two brothers, one packet of rolls'); await see('rudakov', beside(p, 0.8, 1.4), '', 'Major Rudakov’s looking at what’s left of the kiosk. He’s in his own coat.', `
        rudakov: I wrote it up as arson. They wanted “electrical”. So I’ve been given the rest of the year off. | Я написал «поджог». Они хотели «проводка». Так что я до конца года в отпуске.
        me: I haven’t got any petrol. | У меня бензина нет.
        rudakov: I’ve got a bicycle. | У меня велосипед.`); } clue('bicycle');
  } },

  { id: 'm-polling', where: 'school', hint: 'It’s polling day. You know how they’ll do it, because you used to work with the people who do it. <b>School 1113</b>, before it opens.', title: 'ВЫБОРЫ В ШКОЛЕ', sub: 'Polling day', run: async () => {
    await later(7.7, '7:45', 'One box'); const p = spot('school'); await see('rudakov', beside(p, 0.8, 0.8), '', '', `
      rudakov: One box, one door, one register. I’ve looked inside it. It’s empty. That’s already a record. | Одна урна, одна дверь, один список. Я в неё заглянул. Пустая. Уже рекорд.
      me: It leaves here at eight tonight, and it’s got to be the same box when it gets there. | В восемь вечера её увезут. Надо, чтобы доехала та же самая.`); const L = crowd(beside(p, 0, 1), 6, { wide: 20, deep: 3, looks: ['man', 'woman', 'worker', 'clerk', 'raisa', 'rival'] }); await st.find(L, L[5], 'Somebody’s voted three times. He’s changed his hat, but not his shoes. <b>Which one?</b>', p); await leg(async () => { const n = cast('rival', beside(p, 8, 1.4)); void chat('rival: I like voting! It’s my right! | Люблю голосовать! Имею право!'); await chase(n, 'He’s got forty ballot papers down his trousers. <b>Catch him.</b>', { v: 5.2 }); }); await later(20, '20:00', 'It’s shut'); const c = spot('council'); await leg(async () => { const q = kerb(p), V = parkAt('van', q, q.face, '#E8E6DE'); st.doing('getin', V); todo('The box is in the back of the van. <b>You’re driving.</b>', V); await st.aboard(V); const s = [spot('m9'), c]; await road.run(V, ['The bridge is “closed”. They’ve sent you round by <b>Park Kultury</b>.', 'Now the <b>council</b>. Don’t stop for anybody.'], s, { waves: [{ at: 50, n: 1 }, { at: 260, n: 2 }, { at: 700, n: 2 }], block: 480, kind: ['volga', 'bumer'], hp: 64, v: 17.5, r: 17 }); G.leave(true); }); await fight(beside(c, 0, 1.8), 4, 'There’s another box on the steps, exactly the same, and four men to go with it.', { looks: ['guard'], hp: 56 }); await later(23.6, '23:40', 'Counted out loud'); await see('tanya', beside(c, 0.8, 0.6), '', 'Tanya’s come out of the door. She’s walking very carefully.', `
      tanya: Four thousand and nine for the goalkeeper. | За вратаря — четыре тысячи девять.
      tanya: Four thousand two hundred and twenty-one for you. | За вас — четыре тысячи двести двадцать один.
      me: Two hundred and twelve. | Двести двенадцать.
      tanya: I’ll have to give my five back. | Пятёрку придётся вернуть.`); snd.play('hero'); mark('honest'); clue('councillor');
  } },

  { id: 'm-slides', where: 'council', hint: 'Your first day as a councillor, and your first bill. The district’s paid for a playground six times, and you’ve never seen it. Ask at the <b>council</b>.', title: 'ШЕСТЬ ГОРОК', sub: 'Six playgrounds', run: async () => {
    await morning(10); const p = spot('council'); await see('rosa', beside(p, 0.8, 0.4), '', 'Rosa Karlovna’s moved in. She’s brought her own ruler.', `
      rosa: Slide, one. Swings, two. Paid for in ninety-eight. And in ninety-nine. And every year since. | Горка — одна. Качели — двое. Оплачено в девяносто восьмом. И в девяносто девятом. И каждый год с тех пор.
      me: And where is it? | И где она?
      rosa: On paper it’s lovely. | На бумаге прелестная.`); await paper(['#PLAYGROUND, PYATNITSKAYA', '', '1998  slide, swings  . . paid', '1999  slide, swings  . . paid', '2000  slide, swings  . . paid', '2001  slide, swings  . . paid', '2002  slide, swings  . . paid', '2003  slide, swings  . . paid', '', 'Delivered to: D. Stroev', 'Country house, the Estate']); const e = spot('estate'), g = beside(e, -6, 2); G.city.push(g, 0.8); const dg = shut(g, { kind: 'wide', most: 16 }); await drive(null, p, 'So go and see. Stroev’s country house, on the <b>Estate</b>.', e, { r: 18 }); await st.say('me: Six slides. In a row. He’s got them round his swimming pool. | Шесть горок. В ряд. Они у него вокруг бассейна стоят.'); await leg(async () => { const W = [cast('guard', beside(e, 0, 4, -1.57), { code: null }), cast('guard', beside(e, -11, 1.4, 1.57), { code: null })]; W[0].to = beside(e, -9, 4); W[1].to = beside(e, -2, 1); if (!(await st.sneak(g, W, 'There’s a gate at the side. <b>Get to it</b> without the guards seeing.', { sight: 7 }))) await beaten(W, 'All right, then. The front way.'); }); while ((await lock({ pins: 4 })) !== 'open') await wait(0.4); dg.open(); await wait(0.7); await later(12.5, '12:30', 'Six slides, one lorry, one sober fitter'); await leg(async () => { const k = kerb(e), t = parkAt('truck', k, k.face, '#C9702E'); st.doing('getin', t); todo('Senka’s tied them on with somebody’s curtains. <b>Get in the lorry.</b>', t); await st.aboard(t); const load = road.stow(t, 5, 2); await road.run(t, 'Take them home, to <b>Pyatnitskaya</b>. Mind the corners.', spot('nyura'), { cargo: { name: 'Slides', n: 6, per: 1.4, least: 1, soft: true, why: 'That was the last one. It’s in the river.' }, waves: [{ at: 120, n: 1 }, { at: 600, n: 1 }], kind: ['bumer'], hp: 64, v: 16.5, r: 18, told: { lost: (n) => { load(n / 6); say(`Clang. That leaves ${n}.`); S.flags.slides = n; } }, talk: '' }); G.leave(true); }); const n = S.flags.slides ?? 6, M = small(cast('masha', beside(spot('nyura'), 1.6, 1.4), { look: 'girl' })); await go('There’s somebody waiting to see if it works.', M, 3); await talk(M, `
      masha: Dad said these were a kind of fairy tale. | Папа говорил, что это сказка такая.
      me: You go first. | Давай ты первая.
      masha: You’re the councillor. You go first. | Ты же депутат. Ты и первый.`); snd.play('hero'); say(n > 5 ? 'Six slides, for one yard. They queue up for all of them.' : `${n} slide${n === 1 ? '' : 's'}. It’s ${n} more than they’ve ever had.`); mark('people'); clue('onpaper');
  } },

  { id: 'm-view', where: 'kudrin', hint: 'Stroev wants to show you something, and he isn’t cross. He’s at the top of the tower on <b>Kudrinskaya</b>.', title: 'КВАРТИРА С ВИДОМ', sub: 'A flat with a view', run: async () => {
    await evening(20); const p = spot('kudrin'), B = await see('stroev', beside(p, 0.8, 0.4), '', 'He’s holding a bunch of keys as if it’s a bunch of flowers.', `
      stroev: Two hundred metres. Five windows. You can see the Kremlin from the bath. | Двести метров. Пять окон. Кремль из ванны видно.
      me: I’ve got a flat. | У меня есть квартира.
      stroev: Not for you! For your mum. Mums like a view. | Да не тебе! Маме. Мамы любят вид из окна.`); const c = await ask('stroevflat', ['hand', 'Take the keys, and keep him talking', 'Senka’s tourist had a tape recorder as well.', { honest: 1 }], ['no', 'Give them back, and ask him who’s paying', 'He’s never been asked before.', { honest: 1 }], ['cash', 'Take the keys', 'She would like it, too.', { money: 2 }]); await talk(B, (c === 1 ? 'me: You can have your keys back. Who’s paying you? | Ключи заберите. Кто вам платит?\n' : 'me: That’s generous. So who decides which houses come down? | Щедро. А кто решает, какие дома сносить?\n') + `
      stroev: You think it’s me. I only knock down what he tells me to. | Ты думаешь, это я. А я сношу только то, что он говорит.
      me: Who? | Кто?
      stroev: My father-in-law! Anton Sergeyevich! He draws a ring on the map, and I send the lads! | Тесть мой! Антон Сергеевич! Он на карте кружком обведёт, а я ребят посылаю!
      stroev: What’s that clicking? | А что это щёлкает?`); void c; await fight(beside(p, 0, 1.8), 4, 'It’s the end of the tape. <b>Thirty floors down, four men at a time. 1 of 3</b>', { looks: ['guard', 'rival'], hp: 54 }); await fight(beside(p, 4, 2), 4, 'The twelfth floor. Somebody’s left a pram on the landing. <b>2 of 3</b>', { looks: ['guard'], hp: 56 }); await fight(beside(p, -4, 2), 3, 'The front hall. One of them’s got a gun. <b>3 of 3</b>', { looks: ['guard'], hp: 62, gun: 1 }); await drive(null, p, 'Get the tape out of here. Take it to <b>Lavrova</b>, at Nyura’s.', spot('nyura'), { waves: [{ at: 60, n: 1 }, { at: 400, n: 2 }], block: 700, kind: ['bumer'], hp: 66, v: 20 }); await see('lavrova', beside(spot('nyura'), 0.8, 0.2), 'nina', '', `
      lavrova: “He draws a ring round it on the map.” I’ve typed it twice, in case somebody says it’s my eyes. | «На карте кружком обведёт». Я два раза напечатала, чтобы не сказали, что я плохо вижу.
      lavrova: They’ve taken the notice down. Nyura’s keeping it. She says it’s good paper. | Объявление сняли. Нюра его себе оставила. Говорит, бумага хорошая.
      me: That’s one house saved, then. | Значит, один дом спасли.`); clue('onehouse');
  } },

  { id: 'm-yards', where: 'nyura', hint: 'Tanya copied the tape, and the copies have been copied. There’s a queue outside <b>Nyura’s</b>, and nobody in it’s from this street.', title: 'ШЕСТЬДЕСЯТ ЧЕТЫРЕ ДВОРА', sub: 'Sixty-four yards', run: async () => {
    await morning(9); const p = spot('nyura'), Y = await see('tanya', beside(p, 1.4, 0.4), '', 'Tanya’s got a map of Moscow, and she’s run out of pins.', `
      tanya: Sixty-four yards. They’ve all got a Stroev. They’ve all got a hole where something was. | Шестьдесят четыре двора. В каждом свой Строев, и в каждом яма на месте чего-нибудь.
      me: What do they want? | Чего они хотят?
      tanya: You. For ten minutes. Today, if possible. | Вас. На десять минут. Желательно сегодня.`); await leg(async () => { mine(); await pickup(Y, 'Get Tanya in the car.'); await road.run(G.car, ['<b>Kropotkinskaya</b>. They’ve lost a library. <b>1 of 6</b>', '<b>Smolenskaya</b>. No lift since the Olympics. <b>2 of 6</b>', '<b>Barrikadnaya</b>. Their roof’s in somebody’s dacha. <b>3 of 6</b>', '<b>Belorusskaya</b>. They only want to shake your hand. <b>4 of 6</b>', '<b>Petrovka</b>. Half of them are militsiya. <b>5 of 6</b>', '<b>Three Stations</b>. They haven’t got a yard. They’ve got a square. <b>6 of 6</b>'], [spot('m3'), spot('m5'), spot('m6'), spot('m7'), spot('militsiya'), spot('kazansky')], { waves: [{ at: 240, n: 1 }, { at: 900, n: 1 }, { at: 1500, n: 2 }], block: 1200, kind: ['volga', 'devyatka'], hp: 60, v: 18.5, r: 18 }); st.outOf(Y); }); const k = spot('kazansky'); crowd(beside(k, 0, 2), 9, { wide: 16, deep: 5, face: Math.PI, pose: 'idle' }); await see('worker', beside(k, 0.6, 1), '', 'Somebody’s found you a box to stand on.', `
      worker: What are you, then? A party? | Вы кто, партия, что ли?
      me: I’m the elder of a house. | Я старший по дому.
      worker: And what did you do before? | А раньше кем был?
      me: Roofs. | Крышами занимался.
      babushka: Then you can do ours! We’ve all got the same one! | Вот и нашу почини! Она у нас у всех общая!`); G.hud.card('ОБЩАЯ КРЫША', 'Common Roof', 4); snd.play('hero'); await wait(3); await see('tanya', beside(k, 2.4, 1.4), '', '', `
      tanya: “Common Roof.” Do you know that you can’t translate it into English? | «Общая крыша». Вы знаете, что на английский это не переводится?
      me: Good. Then nobody’ll steal it. | Вот и хорошо. Значит, не украдут.`); mark('people', 2); clue('commonroof');
  } },

  { id: 'm-cold', where: 'nyura', hint: 'It’s January, it’s minus twenty-five, and the heating’s gone off. Only in the yards that voted for you. <b>Nyura’s</b>, quickly.', title: 'МИНУС ДВАДЦАТЬ ПЯТЬ', sub: 'Minus twenty-five', run: async () => {
    await later(20.5, '−25°', 'January 2006'); const p = spot('nyura'), O = await see('rudakov', beside(p, 1, 0.6), '', 'The major’s got frost on his moustache.', `
      rudakov: Sixty-four boiler houses. All switched off at once, from one desk. | Шестьдесят четыре котельные. Все отключили разом, с одного пульта.
      me: How long have we got? | Сколько у нас времени?
      rudakov: By midnight the pipes burst. By morning people start to freeze. | К полуночи полопаются трубы. А к утру начнут замерзать люди.
      rudakov: Three of them will still light by hand, if you know how to hit them. Yegorych knows. | Три ещё можно руками зажечь, если знать, куда стукнуть. Егорыч знает.`); void O; const E = cast('yegorych', beside(spot('christ'), 3, 1)); await drive(null, p, 'Fetch Yegorych from <b>Christ the Saviour</b>.', spot('christ'), { secs: secs([spot('christ')], 8), late: 'You were too slow. In the next yard they’re already burning chairs.' }); const B = [['m9', 'The first boiler house, by <b>Park Kultury</b>. <b>1 of 3</b>'], ['school', 'The second one’s under <b>School 1113</b>. <b>2 of 3</b>'], ['nyura', 'And the last one, under <b>Nyura’s</b>. <b>3 of 3</b>']]; for (const [i, [id, text]] of B.entries()) { const s = spot(id), from = i ? beside(spot(B[i - 1][0]), 2, 1) : beside(spot('christ'), 3, 1); await drive(E, from, text, s, { secs: secs([s], 7.5) + 15, late: 'The pipes have gone. You can hear them, all the way up the house.', get: 'Get Yegorych in.', talk: i ? '' : `
      yegorych: You don’t hit it hard. You hit it where it’s sorry. | Бить надо не сильно. Бить надо туда, где ей стыдно.` }); if (i === 1) await fight(beside(s, 0, 2), 3, 'There’s a chain on this one, and three men to look after the chain.', { looks: ['guard'], hp: 56 }); let k = 0; while (k < 4) { k = await beats({ n: 5, gap: 1.2 - i * 0.12, label: 'Hit it' }); if (k < 4) await st.say('yegorych: No, no. She’s taken offence. Again. | Нет, нет. Обиделась. Давай сначала.'); } snd.play('boom', 6); say(['It coughs, and then it roars. Twenty yards get warm.', 'That’s forty. Somebody upstairs has started to play the piano.', 'And that’s all of them. Yegorych kisses it.'][i]); await wait(1.6); }
    { const V = cast('babushka', beside(spot('m3'), 1, 1), { code: null }); await drive(null, p, 'There’s an old woman at <b>Kropotkinskaya</b> who won’t open the door to anybody but the elder.', spot('m3'), {}); await drive(V, beside(spot('m3'), 1, 1), 'Get her to the warm. <b>Nyura’s</b>. She’s brought the canary.', p, { secs: secs([p], 7), late: 'The canary’s stopped singing.' }); } await later(8, '8:00', 'Nobody died'); await see('lavrova', beside(p, 0.8, 0.2), 'nina', 'There are forty people asleep on Nyura’s floor.', `
      lavrova: It was on the television. They couldn’t think how not to show it. | По телевизору показали. Не придумали, как не показать.
      me: I’m a councillor. I can mend a pipe. I can’t get at the switch. | Я районный депутат. Трубу починить могу. До рубильника не дотянусь.
      lavrova: Where is it? | А где он?
      me: In the Chamber. Somebody voted for it to be there. | В Палате. Кто-то проголосовал, чтобы он стоял там.
      lavrova: Then you know which floor’s next. | Тогда вы знаете, какой этаж следующий.`); mark('people', 2); clue('switch');
  } },
];
void far; void step; void tail; void now; void morning; void soon; void black; void leave; void calmly; void shake; void wave;

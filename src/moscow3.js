// Krysha 2, the first and best-known chapters of acts seven and eight: The Campaign (the winter of 2007) and The Top Floor (2008 to 2012), and the six ways it can end.
// The party, the ministers, the candidates and the state are all made up, and nobody in it is meant to be anybody.
import { S, far, cap, save, pick } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chase, chat, choose, clue, evening, go, leg, morning, parkAt, ride, talk, todo, until, wait, beaten, gang, ram, wheels, trip, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import * as radio from './radio.js';
import * as input from './input.js';
import { spot, kerb, beside, mark, mine, pickup, wave, back, suit, secs, act, idle, scared, calm, tally } from './moscow2.js';
let G; export const init = (g) => (G = g);
const T = tally;

export const MOSCOW3 = [
  // ── Act seven ──
  { id: 'm-poster', at: 190, where: 'slab', hint: 'There’s a woman on <b>New Arbat</b> who gets people elected. She’s expecting you.', title: 'ОБЩАЯ КРЫША', sub: 'The face on the poster', run: async () => {
    await act('АКТ СЕДЬМОЙ', 'The campaign. November 2007'); await morning(10); const p = spot('slab'), B = cast('belova', beside(p, 0.6, 0), { look: 'lena' }); await go('Meet Marina Belova outside her office.', B, 3.2); await talk(B, `
      belova: Turn round. Again. Good, you can see you’ve carried things. With Karelin, you can see he’s been carried. | Повернитесь. Ещё раз. Хорошо. Видно, что вы в жизни тяжести таскали. А по Карелину видно, что таскали его.
      me: I drove him once. He sat in the back and never looked out of the window. | Я его возил однажды. Он сидел сзади и ни разу не посмотрел в окно.
      belova: And by March he wants to be President. He’s got the television, the trains and the weather forecast. You’ve got four per cent, and a surname nobody can spell. | А к марту он хочет стать президентом. У него телевидение, поезда и прогноз погоды. А у вас четыре процента и фамилия, в которой делают ошибки.
      me: And I’ve got a party. Common Roof. | А ещё у меня есть партия. «Общая крыша».
      belova: That’s the four per cent. People like it. They think you’re a builder. | Это и есть четыре процента. Людям нравится. Думают, что вы строитель.
      belova: Four posters, four squares, before his people get there with the paint. Yes, you. A candidate with glue on his sleeve is worth two per cent. | Четыре плаката, четыре площади, пока его люди не приехали с краской. Да, вы сами. Кандидат с клеем на рукаве даёт два процента.`);
    const L = ['kudrin', 'mfa', 'christ', 'bolshoi']; await leg(async () => { mine(); limit(secs(L.map(spot), 7) + 90, 'They’ve been round with the paint. It’s all over your face.'); for (const [i, id] of L.entries()) { const q = beside(spot(id), 2, -1); await go(`Put up a poster. <b>${i + 1} of 4</b>`, q, 3, { foot: true }); G.you.face = spot(id).face + Math.PI; G.you.play('give', 0.8); snd.play('thud', 4); await wait(0.9); snd.play('good'); G.hud.page(pick(['It’s crooked. It’s staying crooked.', 'An old woman tells you to put it lower, so she can see.', 'A boy asks if you’re the one off the poster. You say no.', 'A policeman watches you do it, and then he watches something else.'])); } noLimit(); });
    await leg(async () => { const g = gang(beside(spot('bolshoi'), 1, 6), 4, { looks: ['lad', 'track'], hp: 48, hit: 7, bat: 1 }); void chat('lad: Look, it’s come to life! | Гляди, ожил!'); await beaten(g, 'Four lads with a bucket of black paint.'); });
    await st.say('me: Two per cent for the glue. Nobody’s said what you get for the fighting. | Два процента за клей. А сколько дают за драку, никто не сказал.');
  } },

  { id: 'm-debate', at: 191, where: 'slab', hint: 'They’re laughing at the wrong one of you now, so Karelin’s got to debate you. It’s tonight, live. Belova’s waiting on <b>New Arbat</b>.', title: 'ДЕБАТЫ', sub: 'Live, at nine', run: async () => {
    await evening(20); const p = spot('slab'), B = cast('belova', beside(p, 0.6, 0), { look: 'lena' }); await go('Belova’s looking at her watch.', B, 3.2); await talk(B, `
      belova: They’ve moved it. It’s in a casino now, at Red Gates. They say the lighting’s better. We were told four minutes ago. | Они всё перенесли. Теперь дебаты в казино, у Красных Ворот. Говорят, там свет лучше. Нам сказали четыре минуты назад.
      me: He’s hoping I’ll be late. | Он надеется, что я опоздаю.
      belova: He’s hoping you’ll be dead. Late’s his second choice. | Он надеется, что вас убьют. Но если опоздаете, тоже неплохо.`);
    await leg(async (n) => { if (n || B.gone) { back(B, beside(p, 0.6, 0)); } await pickup(B, 'Get Belova in the car.'); if (!n) void chat(`
      belova: He’ll ask you about Zavodogorsk. Whatever you say, say it slowly. | Он спросит про Заводогорск. Что бы ни говорили, говорите медленно.
      me: And if it’s true? | А если это правда?
      belova: Then very slowly. | Тогда очень медленно.
      me: I could ask him about the ninth of May. | А я мог бы спросить его про девятое мая.
      belova: And who’ll back you up? One old lady and some ducks? He’d thank you for it. Ask him after you’ve won. | А кто подтвердит? Одна старушка и утки? Он вам только спасибо скажет. Спросите, когда победите.`); await road.run(G.car, 'Get to the casino at <b>Red Gates</b> before nine.', spot('gates'), { secs: secs([spot('gates')], 8), late: 'You can hear the music from the pavement. They’ve started with an empty chair.', waves: [{ at: 300, n: 1 }], block: 520, kind: 'volga', hp: 60, v: 18, r: 17 }); st.outOf(B); });
    const g = spot('gates'); let K, H; await st.move(async () => { // Upstairs they've hung a curtain and turned all the lights on
      G.cutting = true; G.mark = null; if (G.car) G.leave(true); await G.halls.enter('casino', { quick: true }); const h = G.halls.here(), X = h.x, y = G.you; for (const n of [...h.folk]) n.remove?.(); h.folk = []; h.uses = []; K = cast('karelin', { x: X + 1.5, z: -4.4, face: -0.5 }, { look: 'changer' }); H = cast('host', { x: X, z: -2.5, face: Math.PI }, { look: 'katya' }); y.x = X - 1.5; y.z = -4.4; y.face = 0.5; y.y = K.y = H.y = G.city.height(X, -4); K.watch = H.watch = false; G.cutting = true; G.hud.hide(true); st.shot(X + 1.9, y.y + 1.75, 1.2, X - 0.1, y.y + 1.25, -4.4, 44); });
    let score = 0; const Q = [[`
      host: Mr Dyomin, viewers are asking: where does your money come from? | Господин Дёмин, зрители спрашивают: откуда у вас деньги?`, [['paper', 'From copper that was stolen from my town', 'It was. You’ve got the delivery note.', 'honest', 2], ['cash', 'From hard work', 'Everybody says it.', 'money', 0], ['hand', 'From the same place as yours. Ask me what I did with it', 'You paid a factory once.', 'people', S.flags.wages === 2 ? 0 : 2]], [
      'me: From copper that was stolen from my town. I’ve got the delivery note. | С меди, которую украли у моего города. У меня есть накладная.', 'me: From hard work. | Честным трудом заработал.', 'me: From the same place as yours. But ask me what I did with it. | Оттуда же, откуда и ваши. Но вы спросите, на что я их потратил.']], [`
      karelin: He’s a man with a past. In the nineties they had a name for people like him. | Это человек с прошлым. В девяностые таких называли одним словом.`, [['fist', '“They did. And you used to ring us up.”', 'Slowly.', 'iron', 2], ['paper', '“Krysha. A roof. That’s what they called me.”', 'Very slowly.', 'honest', 2], ['no', '“I don’t know what he’s talking about.”', 'He’s got the photographs.', 'money', 0]], [
      'me: They did. And you used to ring us up. | Называли. А вы нам звонили.', 'me: Krysha. A roof. That’s what they called me. | Крыша. Так меня и называли.', 'me: I don’t know what he’s talking about. | Не понимаю, о чём он говорит.']], [`
      host: Last question. What’s the first thing you’ll do? | Последний вопрос. Что вы сделаете первым делом?`, [['hand', 'Pay everybody what they’re owed', 'Till the last one.', 'people', 2], ['fist', 'Find everybody who’s in a certain red book', 'He’s stopped smiling.', 'iron', 2], ['paper', 'Open the archive under the museum', 'Shelf nine.', 'honest', 2]], [
      'me: I’ll pay everybody what they’re owed. Till the last one. | Выплачу людям всё, что им должны. До последнего человека.', 'me: There’s a certain red book. I’ll find everybody who’s in it. | Есть одна красная книга. Я найду всех, кто в неё записан.', 'me: I’ll open the archive under the museum. Shelf nine. | Открою архив под музеем. Стеллаж девять.']]];
    for (const [q, list, said] of Q) { await st.say(q); G.hud.hide(false); const i = await choose(list.map(([icon, title, sub]) => ({ icon, title, sub }))); G.hud.hide(true); mark(list[i][3]); score += list[i][4]; await st.say(said[i]); snd.play(list[i][4] ? 'good' : 'bad'); await wait(0.5); }
    await st.say(score > 3 ? `
      karelin: Very moving. Who wrote that for you? | Очень трогательно. Кто вам это написал?
      me: Nobody. I’m not allowed to write anything down. | Никто. Мне ничего записывать нельзя.` : `
      karelin: You see, he’s just like us. | Видите, он такой же, как мы.`); await black(async () => { K.remove(); H.remove(); await G.halls.leave({ quick: true }); G.shot = null; G.cutting = false; G.hud.hide(false); const o = beside(g, -0.6, 0.6); G.you.x = o.x; G.you.z = o.z; G.city.push(G.you, 0.4); G.you.y = G.city.height(G.you.x, G.you.z); }); S.flags.debate = score; B.x = beside(g, 0.8, 1).x; B.z = beside(g, 0.8, 1).z; await go('Belova’s got the numbers.', B, 3.4, { stop: false }); await talk(B, score > 3 ? `
      belova: Nineteen per cent. In one evening. They’ve already lost the recording. | Девятнадцать процентов. За один вечер. Запись они уже потеряли.` : `
      belova: Eleven. You were careful, and it’s cost you four. We can work with careful, but it’s dearer. | Одиннадцать. Вы осторожничали, минус четыре. С осторожным работать можно, но дороже.`);
  } },

  { id: 'm-mum', at: 192, where: 'kazansky', hint: 'Mum’s seen the poster at the station at home, and she’s coming to make sure it’s you. She’s on the ten forty-two. <b>Kazansky</b>.', title: 'МАМА', sub: 'Three litres of cucumbers', run: async () => {
    await morning(10.6); const p = spot('kazansky'), M = cast('mum', beside(p, 0.6, 1)); await go('She’s the one with all the bags.', M, 3.2); await talk(M, `
      mum: You’re thinner than on the poster. | Ты худее, чем на плакате.
      me: That’s the glue, Mum. | Это клей, мам.
      mum: Nobody on the train believed me. I showed them your school photograph. Mind the cucumbers, I’ve carried them two thousand kilometres. | В поезде никто не верил, что ты мой. Я им твою школьную фотографию показала. Огурцы не урони, я их две тысячи километров везла.`);
    mine(); await leg(async (n) => { if (n) { back(M, beside(p, 0.6, 1)); } await pickup(M, 'Get Mum in the car.'); if (!n) void chat(`
      mum: Your father was going to bring me here. He’d worked it all out, on squared paper. Red Square, the ice cream at GUM, and back by the night train. | Отец хотел меня сюда привезти. Всё рассчитал, на бумаге в клетку. Красная площадь, мороженое в ГУМе, и ночным обратно.
      me: What did he say when he left? That Thursday? | Что он сказал, когда уходил? В тот четверг?
      mum: That he’d be back by six. | Что к шести вернётся.
      mum: Kostya, a man rang. Very well spoken. He said there’s a cassette from Zavodogorsk, and he’d hate me to see it on the television. | Костя, звонил мужчина. Очень культурный. Сказал, что есть кассета из Заводогорска и что ему бы не хотелось, чтобы я увидела её по телевизору.`); await road.run(G.car, 'Take Mum to your flat on <b>Kotelnicheskaya</b>. Gently.', spot('home'), { cargo: { name: 'Jars', n: 12, per: 4, least: 1, why: 'There’s brine coming out of the door. She isn’t saying anything, and that’s worse.' }, r: 15, told: { lost: (k) => { S.flags.jars = k; } } }); st.outOf(M); });
    { const k = S.flags.jars ?? 12; G.hud.page(k > 11 ? 'Twelve jars out of twelve. She counts them twice.' : `${k} jars out of twelve. She doesn’t say anything about the other${k > 10 ? '' : 's'}. She’s kept the lid${k > 10 ? '' : 's'}.`); }
    await talk(M, `
      mum: What’s on it, son? | Что на ней, сынок?
      me: Me, when I was twenty-one. | Я. Мне там двадцать один.
      mum: I was there when you were twenty-one. You hit people. And the winter the bread ran out, you found a lorry of it from somewhere, and gave it out till dark. | Я в твои двадцать один рядом была. Ты людей бил. А в ту зиму, когда хлеб кончился, нашёл где-то целый грузовик и раздавал, пока не стемнело.
      me: Nobody films the bread, Mum. | Хлеб никто не снимает, мам.`);
    const c = await choose([{ icon: 'paper', title: 'Show it yourself', sub: 'On your own poster site, with your own name on it.' }, { icon: 'cash', title: 'Buy it', sub: 'Everybody’s got a price, and he’s rung to say what it is.' }, { icon: 'fist', title: 'Go and take it', sub: 'You know how. It’s what’s on the cassette.' }]); S.flags.tape = c; mark(['honest', 'money', 'iron'][c]);
    if (c === 0) { mark('people'); await talk(M, `
      me: Then I’ll show it to them myself. | Тогда я сам её покажу.
      mum: Good. Then they’ll hear it from you, and not from him. | Правильно. Пусть от тебя услышат, а не от него.`); await evening(20.5); G.hud.page('Eleven million people watch it. Four million write to you. Some of them are from Zavodogorsk, and those are the ones you read.'); await wait(3); return; }
    const w = spot('white'); await go(c === 1 ? 'He’s waiting by the <b>White House</b>, with a briefcase.' : 'The man with the cassette’s at the <b>White House</b>.', w, 14); await leg(async () => {
      const H = cast('clerk', beside(w, 0.4, 1), { code: null }); H.hold('case'); st.know('clerk', H); await go('That’s him.', H, 4, { foot: true }); if (c === 1) { await talk(H, 'clerk: Two hundred thousand. It’s for the only copy. Well, nearly the only one. | Двести тысяч. Это единственная копия. Ну, почти единственная.'); G.you.play('give', 0.7); snd.play('cash'); H.hold(null); G.hud.page('You burn it in the sink. In January there’s another one, and he wants three.'); await wait(1.5); return; }
      const g = gang(beside(w, 3, 4), 4, { looks: ['guard'], hp: 56, hit: 9, bat: 1 }); void chat('clerk: Security! It’s him! It’s him off the cassette! | Охрана! Это он! Тот, с кассеты!'); await beaten(g, 'His guards first.'); await chase(H, 'He’s off with it. <b>Catch him.</b>', { v: 5.4, lose: 130 }); H.hold(null); G.hud.page('You watch it once, by yourself. You’d forgotten how young everybody was.'); await wait(2); });
  } },

  { id: 'm-rally', at: 193, where: 'square', hint: 'Your last rally, on <b>Red Square</b>. Somebody’s sent a warning.', title: 'МИТИНГ', sub: 'The one who isn’t clapping', run: async () => {
    await morning(15); const p = spot('square'), B = cast('belova', beside(p, 1.4, -4), { look: 'lena' }); await go('Belova’s behind the stage.', B, 3.2); await talk(B, `
      belova: There’s a letter. “He won’t finish the speech.” Go on, and don’t stand still. | Письмо пришло. «Он не закончит речь». Выходите и не стойте на месте.
      me: If I hide, he wins. | Если я спрячусь, он победит.
      belova: If you’re dead, he wins as well. Watch their hands. Everybody’ll be clapping except one. | Если вас убьют, он тоже победит. Смотрите на руки. Хлопать будут все, кроме одного.`);
    let X; await leg(async () => {
      const C = ['babushka', 'woman', 'worker', 'girl', 'man', 'clerk', 'klava', 'worker', 'woman', 'lad'].map((k, i) => { const n = cast(k, beside(p, ((i % 5) - 2) * 2.2 + (i > 4 ? 1 : 0), 4 + Math.floor(i / 5) * 2.4, Math.PI), { code: null }); n.watch = true; n.idle = 'talk'; return n; }); X = cast('man', beside(p, -5.6, 7.6, Math.PI), { code: null, look: 'worker' }); X.idle = 'idle'; X.hold('bag'); const all = [...C, X].sort(() => Math.random() - 0.5); st.know('worker', C[2]); snd.play('hero'); void chat(`
        me: They told me to talk about growth. I’d like to talk about wages. | Мне велели говорить про рост. А я хочу про зарплату.
        worker: Louder! | Громче!
        me: My father was an engineer. He counted what came in, and he counted what went out! | Мой отец был инженером. Он считал, сколько пришло и сколько ушло!`);
      await st.find(all, X, 'Everybody’s moving their hands. <b>One of them isn’t.</b> Find him.', p); X.hold(null); await chase(X, 'He’s dropped the bag. <b>Get him!</b>', { v: 5.7, lose: 130 }); });
    X.mode = 'stand'; st.know('man', X); await talk(X, `
      man: Don’t hit me! They’re blanks! I’m an actor! | Не бейте! Там холостые! Я актёр!
      me: Whose idea was it? | Кто придумал?
      man: A colonel. He said you’d get eight per cent for it, and I’d get a flat. | Полковник. Сказал, вам за это дадут восемь процентов, а мне квартиру.`); X.keep = false;
    const R = cast('grachyov', beside(p, 2, 0), { look: 'director' }); await go('He’s come to see how it went.', R, 3.4); await talk(R, `
      grachyov: You were on nineteen. Now you’ll be on twenty-seven. A man who’s been shot at is practically a saint. | У вас было девятнадцать. Теперь двадцать семь. Человек, в которого стреляли, — почти святой.
      me: You’re Karelin’s. | Вы же за Карелина.
      grachyov: I’m for whoever wins. I’ve got nine hundred people, Konstantin. I don’t mind which of them’s on the poster. | Я за того, кто победит. У меня девятьсот человек, Константин. Мне всё равно, кто из них на плакате.`);
    const c = await choose([{ icon: 'paper', title: 'Tell them it was blanks', sub: 'They’re still standing there. It’ll cost you the eight per cent.' }, { icon: 'no', title: 'Say nothing', sub: 'You need twenty-seven. You can be honest in April.' }]); mark(c ? 'iron' : 'honest', c ? 1 : 2); S.flags.blanks = c ? 'kept' : 'told'; if (!c) await st.say('me: They were blanks! Nobody was shooting at me! It was all a show! | Патроны были холостые! Никто в меня не стрелял! Это был спектакль!'); const V = cast('lavrova', beside(p, -1, 3, Math.PI), { look: 'nina' }); await go('Lavrova’s in the front row.', V, 3.4, { stop: false }); await talk(V, c ? `
      lavrova: I’ve written it down. In pencil, for now. | Я записала. Пока карандашом.` : `
      lavrova: They’ve gone home. But they went home talking, did you notice? | Все разошлись. Но уходили и разговаривали, вы заметили?`);
  } },

  { id: 'm-ballots', at: 194, where: 'white', hint: 'Election night. There are two vans leaving the <b>White House</b>, and the polls don’t close for an hour.', title: 'ВЫБОРЫ', sub: 'Ready-made votes', run: async () => {
    await evening(19.5); const p = spot('white'), A = cast('arsen', beside(p, 1, 1), { look: 'genka' }); await go('Arsen’s been watching the gate.', A, 3.2); await talk(A, `
      arsen: Two vans, brother. Ballot boxes. I looked in the window: they’re full. The voting’s still going on, and they’re full! | Два фургона, брат. Урны. Я в окно глянул: полные! Голосование ещё идёт, а они полные!
      me: Which way? | Куда?
      arsen: One’s for Belorussky. One’s for Kazansky. Eleven per cent, going for a drive. | Один на Белорусский. Другой на Казанский. Одиннадцать процентов кататься поехали.`);
    await leg(async () => { mine(); const v = trip('van', kerb(p), kerb(spot('belorussky')), 12, '#D8D4C8'); v.keep = true; await ram(v, 'Stop the first van. <b>1 of 2</b>', 'Van'); }); await leg(async () => { mine(); const to = kerb(spot(far(G.you.x, G.you.z, spot('kazansky').x, spot('kazansky').z) > 420 ? 'kazansky' : 'kotel')), on = G.city.trip(G.you, to), v = trip('van', on[Math.min(9, on.length - 4)] || kerb(G.you), to, 12.5, '#D8D4C8'); v.keep = true; await ram(v, 'Here comes the other one. <b>2 of 2</b>', 'Van'); await go('Look in the back.', v, 4, { stop: true }); snd.play('door'); });
    await st.say(`
      me: Karelin, Karelin, Karelin. And under those… Dyomin. A whole box of me. | Карелин, Карелин, Карелин. А под ними… Дёмин. Целая урна меня.
      me: Four per cent. Grachyov’s put a bet on both of us. | Четыре процента. Грачёв на обоих поставил.`);
    const c = await choose([{ icon: 'fist', title: 'Burn all of them', sub: 'His and yours.' }, { icon: 'cash', title: 'Burn his. Leave yours', sub: 'It’s going to be close.' }]); mark(c ? 'money' : 'honest', c ? 1 : 2); S.flags.ballots = c ? 'kept' : 'burnt'; const y = G.you; snd.play('glass'); G.look.burst(y.x + 2, 0.6, y.z + 2, { n: 30, col: '#FFB347', v: 3, up: 4, size: 0.2 }); await wait(2.2); const B = cast('belova', beside({ ...y, face: y.face }, 0, 5, Math.PI), { look: 'lena' }); await go('Belova’s come in a taxi, without her coat.', B, 3.4, { stop: false }); await talk(B, `
      belova: They’re announcing it at midnight. Fifty-two per cent. Not for you. | В полночь объявят. Пятьдесят два процента. Не за вас.
      me: They haven’t finished counting. | Ещё же не досчитали.
      belova: They finished on Thursday. | Досчитали в четверг.`);
  } },

  // ── Act eight ──
  { id: 'm-phone', at: 239, where: 'gate', hint: 'Three and a half years. You’ve got used to the desk, and nearly used to the telephone. Grachyov’s coming up with the evening papers. The <b>Saviour’s Gate</b>.', title: 'ВЕРХНИЙ ЭТАЖ', sub: 'A minute and a half', run: async () => {
    await evening(20.5); const p = spot('gate'), R = cast('grachyov', beside(p, 0.8, 0.6), { look: 'director' }); R.hold('case'); await go('Grachyov’s come with the papers. He finished drawing his wires, and you gave him back the Service. <b>Nobody else could read the drawing.</b>', R, 3.2); await talk(R, `
      grachyov: Three to sign, and one for the telephone. | Три на подпись и один звонок.
      me: What’s the call? | Что за звонок?
      grachyov: Nothing. An engineer, out in the Urals. He counts pipes. He says there are fewer in the ground than on paper. He’s got an appointment here on Monday, with a folder. | Пустяки. Инженер, с Урала. Считает трубы. Говорит, в земле их меньше, чем на бумаге. У него в понедельник приём, едет с папкой.
      me: On Monday. | В понедельник.
      grachyov: The train gets in at ten forty-two. If the governor heard your voice tonight, he’d understand. A minute and a half. You don’t even have to say anything. | Поезд приходит в десять сорок две. Если губернатор сегодня услышит ваш голос, он всё поймёт. Полторы минуты. Можно даже ничего не говорить.`);
    const c = await choose([{ icon: 'no', title: 'Don’t make the call', sub: 'He’ll make it himself, of course.' }, { icon: 'fist', title: 'Pick up the telephone', sub: 'To hear what it sounds like from this end.' }]); S.flags.call = !!c; mark(c ? 'iron' : 'honest', 2); if (c) await st.say(`
      me: It rings four times. A man says, “I’m listening.” He really is, too. He’s listening so hard I can hear his clock. | Четыре гудка. Мужчина говорит: «Слушаю». И правда слушает. Так слушает, что мне слышно его часы.
      me: I put it down. A minute and a half. So that’s all it is. | Я положил трубку. Полторы минуты. Вот, значит, и всё.`); else await talk(R, 'me: I’m not ringing anybody. | Я никому звонить не буду.\ngrachyov: As you like. I’ll ring him myself. It’s only that they like it better from you. | Как хотите. Я сам позвоню. Просто им приятнее, когда вы.'); R.remove();
    await black(() => { S.hour = 9.4; }); const out = beside(p, 6, 19); G.city.push(out, 0.6); await leg(async () => { const W = [cast('guard', beside(p, -4, 7, 1.57), { code: null }), cast('guard', beside(p, 7, 12, -1.57), { code: null })]; W[0].to = beside(p, 6, 7); W[1].to = beside(p, -4, 13); if (!(await st.sneak(out, W, 'Monday. You can’t go anywhere without forty men and a road closed. <b>Get past your own bodyguards.</b>', { sight: 6.5 }))) { G.hud.page('“Mr President, sir! Where are we going?” You tell them it’s an exercise, and send them to look for you in Gorky Park.'); await wait(1); } W.forEach((n) => n.remove()); });
    const k = spot('kazansky'); mine(); await go('The train’s in at 10:42. Get to <b>Kazansky station</b>, by yourself.', k, 15); S.hour = 10.72; let E; await leg(async () => { S.hp = Math.max(S.hp, cap() * 0.85); E = cast('engineer', beside(k, 0.6, 1.4), { look: 'father' }); E.hold('case'); E.watch = false; await go('He’s got a folder, a good tie, and no idea where he’s going.', E, 5, { foot: true }); scared(E); const g = gang(beside(k, 1, 7), 4, { looks: ['guard', 'rival'], hp: 58, hit: 9, bat: 1, gun: 1 }); void chat('guard: Comrade engineer! We’ve been sent to meet you! | Товарищ инженер! Нас прислали вас встретить!'); await beaten(g, 'Four men with one sign between them. <b>Don’t let them near him.</b>'); });
    calm(E); await talk(E, `
      engineer: Excuse me, you’re very like… | Простите, вы очень похожи на…
      me: So I’m told. How many pipes? | Мне говорили. Сколько труб?
      engineer: Eleven hundred kilometres on paper. In the ground, seven hundred and forty. I walked it. My wife said I’m mad. | По бумагам тысяча сто километров. В земле семьсот сорок. Я пешком прошёл. Жена говорит, я сумасшедший.
      me: Is she expecting you back? | Она вас ждёт?
      engineer: By Friday. | К пятнице.
      me: Then you’ll be back by Friday. | Значит, к пятнице вернётесь.`);
    await leg(async (n) => { if (n || E.gone) { back(E, beside(k, 0.6, 1.4)); } await pickup(E, 'Get him in the car.'); await road.run(G.car, 'Take the engineer to <b>Lavrova’s</b>. Nobody’ll look there.', spot('lavrova'), { waves: [{ at: 40, n: 1 }, { at: 420, n: 1 }, { at: 850, n: 2 }], block: 620, kind: ['bumer', 'volga'], hp: 66, v: 20, r: 16 }); st.outOf(E); }); const V = cast('lavrova', beside(spot('lavrova'), 1.2, 0), { look: 'nina' }); await go('Lavrova’s got the door open.', V, 3.4, { stop: false }); await talk(V, `
      lavrova: He’s early. | Рано приехал.
      me: Who is? | Кто?
      lavrova: The man with the folder. I waited till six for the last one. | Человек с папкой. Прошлого я ждала до шести.`); clue('pipes');
  } },

  { id: 'm-book', at: 240, where: 'shchit', hint: 'You’ve cancelled Number Five, in writing. Now you want everybody it ever paid. They’re all in one red book, on the fourth floor at <b>Shchit</b>. There still isn’t a button.', title: 'ДЕВЯТЬСОТ', sub: 'Nine hundred', run: async () => {
    await evening(22); const p = spot('shchit'); void chat(`
        guard: Mr President? | Господин президент?
        me: I’m not here. | Меня здесь нет.
        guard: Then we haven’t seen anybody. | Тогда мы никого не видели.`); await wave(() => { const g = gang(beside(p, 0, 4), 4, { looks: ['guard'], hp: 56, hit: 9, bat: 1 }); st.know('guard', g[0]); return g; }, 'First floor: doors. <b>1 of 3</b>'); await wait(0.6); await wave(() => gang(beside(p, 5, 3), 4, { looks: ['guard', 'rival'], hp: 56, hit: 9, bat: 1, gun: 1 }), 'Second floor: people. <b>2 of 3</b>'); await wait(0.6); await wave(() => gang(beside(p, -5, 3), 3, { looks: ['guard'], hp: 68, hit: 11, gun: 1 }), 'Third floor: telephones. <b>3 of 3</b>');
    await go('Up the stairs.', p, 2.4, { foot: true }); snd.play('door'); await black(async () => { await G.wait(0.6); await st.say(`
      me: The fourth floor’s one room. A desk, a lamp, and a cup of terrible tea, still warm. | Четвёртый этаж. Одна комната. Стол, лампа и чашка ужасного чая, ещё тёплого.
      me: Red cover. Nine hundred and twelve names. Next to each one, what they were bought with. A flat. A diploma. A daughter’s operation. | Красная обложка. Девятьсот двенадцать фамилий. И против каждой — чем купили. Квартира. Диплом. Операция дочери.
      me: On the last page there’s mine. “Never ask him about his father.” It’s been crossed out, and under it: “Ask him.” | На последней странице моя. «Про отца не спрашивать». Зачёркнуто, а ниже: «Спросить».`); }); clue('redbook');
    await leg(async () => { mine(); const q = kerb(p), c = trip('shestisoty', { x: q.x, z: q.z }, kerb(spot('kotel')), 14, '#0B0C0E'); c.keep = true; c.hp = c.k.hp; await ram(c, 'That’s his car. <b>Stop Grachyov before he gets to the river.</b>', 'Grachyov’s Mercedes'); await wait(0.6); S.flags.last = [c.x, c.z]; }); const [cx, cz] = S.flags.last, R = cast('grachyov', { x: cx + 2.4, z: cz + 1.4, face: 0 }, { look: 'director' }); G.city.push(R, 0.5); await go('He’s got out. He’s straightening his cuffs.', R, 3.4); await talk(R, `
      grachyov: You’ve dented it. That’s a state car. | Вы её помяли. Машина казённая.
      me: Nine hundred and twelve. I’ve got the book. | Девятьсот двенадцать. Книга у меня.
      grachyov: Then you’ve got the country. Congratulations. That’s all it is, you know. There isn’t anything else in the drawer. | Значит, и страна у вас. Поздравляю. Это ведь она и есть. Больше в ящике ничего нет.
      grachyov: I did remember, by the way. Nikolai Petrovich. He said on the telephone that he’d wear his good tie. | А я, кстати, вспомнил. Николай Петрович. Он сказал по телефону, что наденет хороший галстук.
      me: You talked to him. | Вы с ним говорили.
      grachyov: He rang to ask what floor. I told him the third. | Он позвонил спросить, какой этаж. Я сказал: третий.
      me: And the page? In the autumn of two thousand, under my door? | А страница? Осенью двухтысячного, под дверью?
      grachyov: Mine, naturally. I’d read about you. I’ve got nine hundred people, and there’s not one of them I’d leave all this to. | Моя, разумеется. Я про вас читал. У меня девятьсот человек, и ни одному я бы всего этого не оставил.
      me: So it was you who sent for me. | Значит, это вы меня позвали.
      grachyov: I gave you an address. You came by yourself. Your father did, too. | Я дал вам адрес. Пришли вы сами. Как и ваш отец.`);
    const c = await choose([{ icon: 'paper', title: 'Arrest him', sub: 'With a number, a lawyer, and a chair and some tea.' }, { icon: 'fist', title: 'Leave him by the river', sub: 'You know nine hundred people who’d understand.' }, { icon: 'hand', title: 'Keep him', sub: 'On the bottom floor. He knows where everything is.' }]); S.flags.colonel = ['jail', 'river', 'kept'][c]; mark(['honest', 'iron', 'money'][c], 2); await talk(R, ['me: You’ll stand trial. | Вас будут судить.\ngrachyov: A trial. How charming. I’ll need a pen. | Суд. Какая прелесть. Мне понадобится ручка.', 'grachyov: There. You see? It doesn’t even take a minute and a half. | Ну вот. Видите? Даже полутора минут не понадобилось.', 'me: You’ll stay. I need somebody who knows where everything is. | Вы останетесь. Мне нужен человек, который знает, где что лежит.\ngrachyov: I thought you might. Nine o’clock on Monday, then? | Я так и думал. Значит, в понедельник, в девять?'][c]);
    if (c === 1) { await black(async () => { snd.play('shot', 5); await G.wait(1); R.remove(); }); } else { R.mode = 'script'; R.script = (dt) => step(R, 1, 0.3, 1.5, dt); await wait(1.2); }
  } },

  { id: 'm-monday', at: 241, where: 'kontrol', hint: 'It’s Monday. You’ve got an appointment at ten. <b>Room 412</b>.', title: 'ПОНЕДЕЛЬНИК', sub: 'Ten o’clock, room 412', run: async () => {
    await morning(9.9); const p = spot('kontrol'), V = cast('lavrova', beside(p, 0.8, 0), { look: 'nina' }); V.hold('case'); await go('She’s waiting on the steps. The sushi bar’s shut on Mondays.', V, 3.2); await talk(V, `
      lavrova: You’re on time. That’s a first, for this room. | Вы вовремя. В этом кабинете такое впервые.
      lavrova: They let me have it back, for a week. I’ve dusted. | Мне его вернули, на неделю. Я пыль вытерла.
      me: The log, the lorries, the letters, the pipes, and the red book. And ours. | Журнал, фуры, письма, трубы и красная книга. И наша.
      lavrova: Forty-eight pages. I’ve been through it twice. You’re on eleven of them. | Сорок восемь листов. Я два раза перечитала. На одиннадцати — вы.
      me: I know. I wrote them. | Знаю. Я их сам писал.
      lavrova: It’s all in pencil, Kostya. There’s a rubber on the desk, and there’s a pen. | Тут всё карандашом, Костя. На столе есть ластик, и есть ручка.`);
    const t = T(), straight = t.honest >= 38 /* a bit over twenty come by themselves, and there are about thirty-five more to choose */, c = await choose([{ icon: 'paper', title: 'Open every drawer, and stay', sub: 'Print it all, yours too, and see if they still want you.' }, { icon: 'fist', title: 'Lock the book in your desk', sub: 'Somebody’s got to hold it. Better you.' }, straight ? { icon: 'hand', title: 'Make a statement', sub: 'As Dyomin, Konstantin Nikolayevich, witness and accused. Then go home.' } : { icon: 'hand', title: 'Leave it all on her desk', sub: 'You’ve signed too much to be the witness. But she can count.' }, { icon: 'no', title: 'Go out by the back stairs', sub: 'You never did like the view.' }]);
    const id = c === 0 ? (t.honest > t.people * 1.25 ? 'reformer' : 'people') : c === 1 ? (t.iron >= t.money * 1.5 ? 'iron' : 'pocket') : c === 2 && straight ? 'son' : 'ghost'; await talk(V, { reformer: `
      me: We’ll print it all. Mine as well. | Напечатаем всё. И про меня тоже.
      lavrova: Then we’ll need a bigger printing press. And Zhenya. | Тогда понадобится типография побольше. И Женя.`, people: `
      me: I’ll tell them all of it. Myself. | Я сам им всё расскажу.
      lavrova: They’ll shout at you. | На вас будут кричать.
      me: I’ll stand there till the last one’s finished. | Постою, пока последний не докричит.`, iron: `
      lavrova: He had a drawer like that. It used to stick. | У него был такой же ящик. Его заедало.`, pocket: `
      lavrova: He had a drawer like that. He never opened it himself, he had people. | У него был такой же ящик. Сам он его не открывал, у него были люди.`, son: `
      me: I’d like to make a statement. | Я хочу дать показания.
      lavrova: Surname, name, patronymic. I know them, but I have to ask. | Фамилия, имя, отчество. Я знаю, но обязана спросить.
      me: Dyomin. Konstantin. Nikolayevich. | Дёмин. Константин. Николаевич.
      lavrova: Sit down. We’ve been expecting you since nineteen ninety. | Садитесь. Мы вас ждём с девяностого года.`, ghost: `
      lavrova: You could just say goodbye. | Можно просто попрощаться.
      me: I’m no good at it. | Я не умею.`}[id]);
    await finale(id);
  } },
];

const END = {
  reformer: ['Реформатор', 'The Reformer', 'gate', 11, ['It comes out on a Tuesday, in forty million copies: nine hundred and twelve names, and eleven pages about you.', 'By Friday there’s nobody left to run the railways. You ring the people who’ve been doing the work, and it turns out they’ve been running them all along.', 'They vote again in the spring. You get thirty-eight per cent, and you’ve never been so pleased with a number. It’s been counted.', 'Zhenya came back for the first press conference. She asked the hardest question. You’d have been hurt if she hadn’t.']],
  people: ['Народный', 'The People’s President', 'square', 17, ['You read the names out loud, on the square, from a lorry. It takes four hours. When you get to your own, somebody at the back shouts “We know!”, and somebody else starts clapping.', 'Every works in the country gets its wages in cash, at a table, with somebody standing there till the last one. The accountants say it can’t go on. It goes on for six years.', 'The foreman’s Minister of Labour. He’s never learnt to use the telephone. He goes round.']],
  iron: ['Железный', 'The Iron President', 'gate', 22, ['You keep the book in the desk. You only open it when you need to. In the first year you need to eleven times.', 'The streets are clean, the trains are on time, and nobody rings you with bad news. After a while nobody rings you.', 'One evening there’s a new captain on the third floor. He’s polite, he’s from the provinces, and he keeps nothing in his drawer but a pencil. You write in the book, next to his name: “Never ask him about his father.”']],
  pocket: ['Карманный', 'The President in the Pocket', 'mercury', 20, ['You keep the book, and the nine hundred and twelve keep you. It’s an arrangement. There’s a yacht in it somewhere.', 'Mercury’s got a new building, with two fountains. The football team’s finally won something. You had to ring the referee.', 'On your birthday they give you a pen. It’s gold, and it weighs almost as much as a brick. You sign with it every day, and you’ve stopped reading what.']],
  ghost: ['Призрак', 'The Ghost', 'platform', 21, ['In the morning there’s a jacket on the back of the chair, a cup of tea, and an exercise book. They look for you for eight months.', 'Lavrova reads the forty-eight pages to a court, in the voice of somebody reading out a gas bill. It’s the most watched programme of the year.', 'There’s a man who mends roofs in a village on the White Sea. He’s good, he’s cheap, and he won’t have his photograph taken. A driver called Arsen comes to see him every summer, and they don’t talk about Moscow.']],
  son: ['Сын своего отца', 'His Father’s Son', 'kontrol', 10.2, ['You’re the first president to walk into a courtroom by himself, on time, and with a folder.', 'You talk for nine days. You start with a roof, in May 1990, and you don’t leave out the envelopes, or the saucepans, or the boy with the cassette. When they ask if you’ve anything to add, you say it’s all been added up.', 'They give you four years. Mum comes on the first Friday of every month, with cucumbers.', 'There’s a new brass plate, under the sushi sign. It says: “N. P. Dyomin Reading Room. Open Mondays”. There’s always a queue.']],
};
export const finale = async (id) => {
  const [ru, en, place, hour, lines] = END[id], y = G.you, f = S.flags, more = []; st.noLimit(); G.lawless = true; if (G.car) G.leave(true); await G.hud.fade(true, 1200); G.hud.job(''); st.aim(null); G.cutting = true; G.hud.hide(true); G.hud.quiet(); for (const n of st.now.bin) n.remove?.(); st.now.bin = []; radio.radio(0); S.hour = hour; G.warm = false; const p = spot(place) || spot('square'), q = beside(p, 0, 2.5); y.hold(id === 'son' || id === 'ghost' ? 'case' : null); Object.assign(y, { x: q.x, z: q.z, face: id === 'ghost' ? p.face + Math.PI : p.face, down: false, lie: 0, pose: 'idle' }); G.city.push(y, 0.4); y.y = G.city.height(y.x, y.z); const c = beside(p, 2.2, 8.6), l = beside(p, -1.2, 0); st.shot(c.x, 1.7, c.z, l.x, 2.3, l.z, 46);
more.push('Pilyugin’s still at the customs house. Four hundred come in, and four hundred are written down. He’s got a wife who checks.'); if (f.tanya === 0) more.push('Tanya got two years. She runs the yards now, and she shows everybody the receipts, even the people who don’t ask.'); else if (f.tanya) more.push('Tanya still sends you a card at New Year. She’s never once written your name on it.'); if (f.colonel === 'jail') more.push('Grachyov gets nineteen years. He says the tea’s better.'); else if (f.colonel === 'kept' && id !== 'son') more.push('Grachyov still comes in at nine. The next man on the poster’s already in his notebook.'); if (f.orlov === 'fair') more.push('In a town on the Lake of Geneva, a man who’s never carried his own bags gets an envelope on the first of every month. He keeps the stamps.');
  more.push(`Whatever else there is, there’s an engineer in the Urals who was home by Friday.`); f.act1 = true; f.end2 = id; S.job = 99; S.next = ''; save(); await G.wait(0.4); await G.hud.fade(false, 1600); snd.play('hero'); G.mode = 'end'; await G.wait(1.2); input.lock(false); G.hud.busy(true); const n = S.stats; G.hud.ending(ru, en, [...lines, ...more], `${n.fights} fights won, ${n.nicked} cars that weren’t yours, and one appointment kept. There are six endings.`, () => G.restart(), () => { st.now.job = null; st.now.stop = false; st.now.doing = ''; void G.carryOn(); }); await new Promise(() => { });
};
void far; void ride; void parkAt; void soon; void wheels; void idle; void cap; void suit;

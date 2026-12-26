// The places you look after, and why anybody would want them gone. Every one of them knows a piece of what happened on the roof.
// Part one: the pies, the all-night kiosk, the video salon, the grill, the workshop and the flowers.
import { S, takeRoof, can, pay, build, built, COST, TRADE, dollars, far, rnd } from './state.js';
import { ownerOf, up } from './trade.js';
import { leave } from './player.js';
import * as st from './stage.js';
import * as input from './input.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, talk, choose, black, evening, morning, mate, lean, near, know, clue } from './stage.js';
import { N } from './city.js';
import { fit } from './fitout.js';
let G; export const init = (g) => (G = g);
// Whoever runs the place, at their own counter, and whether they're paying you yet
export const own = (k, code) => { const n = ownerOf(k) || cast(code, at(k, 0.5, 1.5)); n.watch = undefined; return n; }, yours = (k) => S.roofs[k]?.by === 'you', roof = (k, share, mood = 90) => { if (!yours(k)) { takeRoof(k, 'fair'); if (share) S.roofs[k].share = share; } S.roofs[k].mood = Math.max(S.roofs[k].mood, mood); G.emit('roof', k); };
// A long way round the town from somewhere, for a car that doesn't want to be caught
export const roam = (p, legs = 3) => { let a = st.node(p); const L = [a]; for (let i = 0; i < legs; i++) { const b = [a[0] < N / 2 ? N - 1 : 1, (i % 2 ? a[1] >= N / 2 : a[1] < N / 2) ? N - 1 : 1]; if (b[0] === a[0] && b[1] === a[1]) b[0] = a[0] === 1 ? N - 1 : 1; L.push(...st.way(a, b)); a = b; } return L; };
// Men who turn up with something to say
export const lads = (p, n, o = {}) => { const l = gang(p, n, { stand: true, ...o }); l.forEach((m) => { m.team = 'civ'; m.safe = true; }); /* nobody starts till the talking's done */ know('rival', l[0]); if (l[1]) know('lad', l[1]); return l; };
const out = () => { if (G.car) leave(true); };

export const PLACES1 = [
  { id: 'station', at: 4, where: 'station', hint: 'Lyuda from the <b>station pies</b> wants a word. She’s saved you one with cabbage.', title: 'ПИРОЖКИ', sub: 'The pies', run: async () => {
    const L = own('station', 'lyuda'); await go('Talk to Lyuda, at the station pies.', L, 3);
    await talk(L, `
      lyuda: You’re the one who looks after Zina. Here. Cabbage. It’s free, so don’t tell anybody. | Это ты за Зиной присматриваешь? Держи. С капустой. Бесплатно, так что молчи.
      me: It’s very hot. | Горячий.
      lyuda: Somebody wants me gone. Not paying. Gone. | Меня отсюда выживают. Не денег хотят. А чтобы съехала.
      lyuda: They said, move to the other side of the square. There’s more people over there. | Говорят: переезжай на ту сторону площади. Там народу больше.
      me: So what’s wrong with that? | И что тут плохого?
      lyuda: Since when does anybody want me to have more people? | А с каких это пор кто-то о моей выручке печётся?
      lyuda: They’re coming tonight. With a lorry and a chain. | Сегодня ночью приедут. С грузовиком и цепью.
      me: Then tonight I’ll have my tea here. | Значит, чай сегодня пью у вас.`);
    await evening(22); st.shove(at('station', 0, 6), 7); const t = st.parkAt('truck', at('station', -7, 9), at('station').face + 1.57, '#4B6E4F'), m = lads({ ...at('station', 0, 3.4), face: at('station').face + Math.PI }, 3, { bat: 1, hp: 40 }), D = cast('worker', at('station', -3.2, 3.6), { code: 'worker' }); m.forEach((n) => (n.watch = false));
    await go('They’re here. Get back to the kiosk.', at('station', 0, 7), 4.5); out();
    await say(`
      rival: Round the corner posts. Gently, there’s hot fat in there. | За угловые стойки цепляй. Аккуратно, там масло горячее.
      me: She’s shut. | Закрыто.
      lad: She’s moving. | Переезжает.`);
    st.limit(80, 'They’ve towed the whole kiosk away, and the pies with it.'); loose(m); await beaten(m, 'Stop them before the chain’s on.'); st.noLimit(); await wait(0.8); await go('The driver’s still here.', D, 3);
    await talk(D, `
      worker: I only drive! I only drive the thing! | Я только водитель! Я баранку кручу!
      me: Who wants a pie stall that badly? | Кому так сдался ларёк с пирожками?
      worker: Nobody wants it. They want it not to be there. You can see the goods yard from her window. | Да никому. Надо, чтобы его тут не было. Из её окошка товарный двор видно.
      me: What’s there to see in the goods yard? | А что там смотреть, на товарном?
      worker: On a Thursday? Nothing. If I were her, that’s what I’d say. Nothing at all. | По четвергам? Ничего. Я бы на её месте так и говорил. Вообще ничего.`);
    st.walkOff(D, 1, -0.4, 3); void t; const L2 = own('station', 'lyuda'); await go('Tell Lyuda.', L2, 3);
    await talk(L2, `
      lyuda: Thursdays. The long train. They load it with the lights off, and I have to count my change by feel. | По четвергам, да. Длинный состав. Грузят без света, я сдачу на ощупь считаю.
      me: What do they load? | Что грузят?
      lyuda: Something heavy. The wagons go right down on their springs. | Тяжёлое что-то. Вагоны аж на рессорах проседают.
      lyuda: Come by whenever you like. And eat that, it’s getting cold. | Заходи, когда хочешь. И ешь давай, остынет.`);
    roof('station'); up(3); clue('thursday'); } },

  { id: 'night', at: 10, where: 'estate', hint: 'The woman in the <b>all-night kiosk</b> has stopped selling the Dutch spirit, and somebody minds.', title: 'ДО ШЕСТИ УТРА', sub: 'Till six in the morning', run: async () => {
    const W = own('estate', 'nina'), p = at('estate'); await go('Talk to Nina, in the all-night kiosk.', W, 3);
    await talk(W, `
      nina: You’re the young man who brought the Dutch spirit. | Это вы голландский спирт привезли.
      me: I drove a lorry. What’s wrong with it? | Я грузовик вёл. А что с ним?
      nina: It’s for cleaning windows. Four people on my staircase have gone blind since Sunday. One of them teaches the violin. | Он для мытья окон. В моём подъезде с воскресенья четверо ослепли. Один на скрипке преподаёт.
      me: It said what it was on the box. | На коробке же написано.
      nina: It did. In Dutch. | Написано. По-голландски.
      nina: I’ve taken it off the shelf. The gentlemen who deliver it say I’ll have put it back by the morning. | Я его с полки сняла. А молодые люди, которые возят, сказали, что к утру верну.
      nina: I’m here till six. I’ve got a book. You needn’t stay. | Я тут до шести. У меня книга. Вам оставаться незачем.
      me: I’ll stay. | Останусь.`);
    await evening(23); st.shove(at('estate', 0, 5), 6); const d = cast('drunk', at('estate', 0.6, 2.6), { code: 'drunk', sway: 0.8 }); d.face = p.face + Math.PI; await go('Stay with Nina till the morning.', at('estate', 0, 3), 5); out();
    await say(`
      drunk: Nina Petrovna! A bottle of the Dutch. I know, I know. I’ve got the one good eye, I’m saving it. | Нина Петровна! Бутылочку голландского. Знаю, знаю. У меня один глаз хороший, я его берегу.
      nina: Go home, Petrov. | Идите домой, Петров.`);
    const k = await choose([{ icon: 'glass', title: 'Buy him a kefir', sub: 'He won’t like it.' }, { icon: 'hand', title: 'Point him at his front door', sub: 'It’s that one. No, that one.' }]);
    if (k === 0) { S.soul += 1; G.you.play('give', 1); await say(`
      drunk: What is it? | Это что?
      me: It’s white, and you can see it. | Оно белое. И его видно.`); } else await say('drunk: I’m going, I’m going. Which way’s going? | Иду, иду. А куда — иду?');
    st.walkOff(d, 0.7, 0.7, 1.2); let m; await black(() => { S.hour = 1.4; d.remove(); st.parkAt('van', at('estate', 7, 8), p.face + 1.2, '#7C8A76'); m = lads({ ...at('estate', 0, 3.2), face: p.face + Math.PI }, 3, { hp: 44, bat: 1 }); });
    await say(`
      rival: Delivery. Twelve boxes. Sign here, gran. | Доставка. Двенадцать коробок. Распишись, бабуля.
      nina: I’m forty-eight. | Мне сорок восемь.
      me: She doesn’t want it. | Ей не надо.
      rival: Nobody asked her what she wants. | А её никто и не спрашивает.`);
    loose(m); await beaten(m, 'Refuse the delivery.'); await wait(1);
    await say('nina: That was page ninety-four. I’ll have to start the chapter again. | Это была девяносто четвёртая страница. Придётся главу сначала.');
    let T; await black(() => { S.hour = 4.3; m.forEach((n) => n.remove()); T = cast('lad', at('estate', 5, -3), { code: 'lad' }); T.hold('case'); });
    await say('nina: There’s somebody round the back. I can smell petrol. | Там кто-то сзади. Бензином пахнет.'); await st.chase(T, 'He’s got a can of petrol. Catch him!', { v: 5.5 });
    await talk(T, `
      lad: They said there’d be nobody in there! | Сказали, там никого не будет!
      me: Who said? | Кто сказал?
      lad: The one with the knuckles! There’s nine wagons of that stuff coming! If one kiosk stops selling it, they’ll all stop! | Этот, с кастетом! Там девять вагонов этой дряни идёт! Один ларёк откажется — и все откажутся!
      me: Give me the can. And get a job. | Канистру сюда. И иди работать.
      lad: This is a job. | Так это и есть работа.`);
    T.hold(null); st.walkOff(T, 0.5, 1, 3.4); const c = await choose([{ icon: 'bottle', title: 'Pour the boxes down the drain', sub: 'All twelve of them. Nobody drinks it.' }, { icon: 'cash', title: 'Sell them on', sub: 'Somebody’ll buy it. That’s the trouble with it.', price: '$300' }]);
    if (c === 0) { S.soul += 2; S.flags.spirit = 'poured'; } else { S.soul -= 2; S.flags.spirit = 'sold'; G.gain(300, true); }
    const W2 = own('estate', 'nina'); await black(() => { S.hour = 6; }); await go('It’s six. Go and see Nina.', W2, 3);
    await talk(W2, (c ? 'nina: The violin teacher’s learning to do it by ear. That’s a joke. He’s the one who made it. | Скрипач теперь на слух играет. Это шутка. Это он сам так шутит.\n' : 'nina: You’ve washed the whole street. It’ll be the cleanest drain in the Urals. | Вы всю улицу помыли. Самый чистый сток на Урале.\n') + `
      nina: I was on the night switchboard at the factory. Nineteen years. That’s why I don’t sleep. | Я на заводе ночной телефонисткой была. Девятнадцать лет. Потому и не сплю.
      nina: You’re Nikolai Dyomin’s son. You stand the same way. As if somebody’s about to ask you to move. | Вы сын Николая Дёмина. Стоите так же. Будто вас сейчас подвинуться попросят.
      me: Were you on that night? | Вы в ту ночь дежурили?
      nina: Somebody rang the gate, from the phone on the roof. At ten past eleven. He said, move the lorry. | С крыши на проходную позвонили, там аппарат стоит. В десять минут двенадцатого. Сказали: уберите машину.
      nina: And nobody rang for an ambulance till six in the morning. | А скорую вызвали только в шесть утра.
      me: They told us it was the morning. They said he was clearing the snow. | Нам сказали, утром. Сказали, снег чистил.
      nina: I wrote it all down. They didn’t need it for the report. | Я всё записала. Для акта это не понадобилось.`);
    roof('estate'); up(4); S.nerve += 0.3; clue('phone'); } },

  { id: 'tape', at: 13, where: 'video', hint: 'Genka’s got something to show you at the <b>video salon</b>. He says it isn’t a film.', title: 'КАССЕТА', sub: 'Not a film', run: async () => {
    const g = own('video', 'genka'); await go('Talk to Genka, at the video salon.', g, 3);
    await talk(g, `
      genka: Kostya! Sit down. Not there, that one’s got a spring. | Костян! Садись. Не туда, там пружина.
      genka: I get thirty people a night and I’ve got one telly, and on my telly everybody’s green. | У меня тридцать человек за вечер, а телевизор один. И в нём все зелёные.
      genka: I don’t want a roof, Kostya, I want a partner. You put in for a colour one, and we split what it makes. | Мне не крыша нужна, мне компаньон нужен. Ты вкладываешься в цветной, а прибыль делим.
      me: And who do I have to hit? | А бить кого?
      genka: Nobody! That’s the beauty of it. | Никого! В этом вся прелесть.`);
    const price = TRADE.video.cash * COST[0], c = built('video') ? 1 : await choose([{ icon: 'cash', title: 'Go in with him', sub: 'A colour television, with a remote. Nobody gets hurt.', price: dollars(price), off: !can(price) }, { icon: 'no', title: 'Not this time', sub: 'He’ll ask again. He asks everybody.' }]);
    if (c === 0 && (yours('video') || (roof('video'), true)) && build('video')) { fit(G.look, G.city, 'video', built('video')); snd.play('cash'); await say('genka: Partner! I’ll get the one with the remote! | Компаньон! Возьму с пультом!'); S.soul += 1; } else await say('genka: They’ll stay green, then. The offer’s open. | Значит, будут зелёные. Предложение в силе.');
    G.hud.card('КОМПАНЬОН', 'You can put money into any place that’s yours. It makes more, and more of that is yours', 4.6); await wait(3.4);
    await talk(g, `
      genka: That’s not why I rang, though. I got the camera the autumn your dad died. The first thing I ever filmed was out of my own window. | Но я не за этим звал. Камеру я купил той осенью, когда твой отец погиб. И первым делом снял вид из своего окна.
      genka: That’s the factory. It’s gone eleven at night. Watch the roof. | Это завод. Ночь, двенадцатый час. Смотри на крышу.
      me: There’s a light. | Там свет.
      genka: There’s a light that stays where it is, and two people who don’t. Now there’s one. And now there’s no light. | Свет стоит на месте, а двое ходят. Вот уже один. А вот и света нет.
      me: Somebody was holding it. | Его кто-то держал.
      genka: That’s what I thought. So I asked about a bit. | Вот и я подумал. Поспрашивал кое-кого.
      me: Who did you ask? | Кого?
      genka: Well. The queue. | Ну. Очередь.`);
    st.shove(at('video', 0, 5), 6); const m = lads({ ...at('video', 0, 6), face: at('video').face + Math.PI }, 2, { hp: 46 }); await wait(0.6);
    await say(`
      rival: Which of you’s the film director? | Кто тут режиссёр?
      genka: Him! | Он!`);
    const car = st.drives('devyatka', roam(at('video')), 14, '#5E1220'); loose(m); await beaten(m, 'Keep them out of the salon.'); await wait(0.6);
    await say('genka: There was a third one! He’s got the tape! The Devyatka, Kostya! | Там третий был! Кассета у него! «Девятка», Костян!'); await st.ram(car, 'He’s got the tape! Get a car and stop him.');
    const T = cast('lad', { x: car.x + Math.cos(car.face) * 1.8, z: car.z - Math.sin(car.face) * 1.8 }, { code: 'lad' }); T.pose = T.idle = 'scared'; await go('Get the tape off him.', T, 3);
    await talk(T, `
      lad: Take it! They said there was nothing on it but a roof! | Забирай! Сказали, там одна крыша, и всё!
      me: That’s right. | Всё верно.`);
    st.walkOff(T, 1, 0.4, 3.4); const g2 = own('video', 'genka'); await go('Take it back to Genka.', g2, 3.2);
    await talk(g2, `
      genka: Somebody’s driven over it. I can save the last four seconds. | По ней проехали. Последние четыре секунды спасу.
      me: What’s in them? | Что там?
      genka: The light going out. | Как свет гаснет.`);
    roof('video'); up(4); clue('light'); } },

  { id: 'feast', at: 16, where: 'shashlik', hint: 'Gia at the <b>shashlik grill</b> has done something brave, and he’d like some company.', title: 'СЧЁТ', sub: 'The bill', run: async () => {
    const g = own('shashlik', 'gia'); await go('Talk to Gia, at the grill.', g, 3);
    await talk(g, `
      gia: Kostya, my friend. The Centre eats here. Every day, since last summer. Do you know what they say when they’ve eaten? | Костя, дорогой. Центр здесь кушает. Каждый день, с прошлого лета. Знаешь, что говорят, когда покушают?
      me: Thank you? | Спасибо?
      gia: They don’t even say thank you! Eleven hundred skewers! So I sent them the bill. | Даже спасибо не говорят! Тысяча сто шампуров! И я послал им счёт.
      me: You sent the Centre a bill. | Ты послал Центру счёт.
      gia: It was a very polite bill. | Очень вежливый счёт.
      gia: They’ve rung. They said, we’re on our way, and we’ll settle up. | Позвонили. Сказали: уже едем, рассчитаемся.`);
    await evening(20); st.shove(at('shashlik', 0, 6), 8); await st.hold(at('shashlik', 0, 4), [2, { n: 3, bat: 1 }], 'Keep them off the grill.');
    const B = st.parkAt('bumer', at('shashlik', -9, 13), 1.2, '#101114'), K = cast('kastet', { ...at('shashlik', -3, 8), face: at('shashlik').face + Math.PI }); void B; await go('There’s one more. He hasn’t got his hands up.', K, 3.4);
    await talk(K, `
      kastet: Stop. Stop! Put the stool down. | Стоп. Стоп! Табуретку поставь.
      kastet: The old man’s rung. He asked what I was doing. I said, teaching a grill some manners. | Старик звонил. Спросил, чем занят. Говорю, шашлычника вежливости учу.
      kastet: He said: pay the man. And don’t go near the table by the tree. | А он: заплати человеку. И к столику под деревом не подходи.
      me: Why? | Почему?
      kastet: I don’t know why, Dyomin. He doesn’t say why. | Не знаю почему, Дёмин. Он не говорит почему.`);
    snd.play('cash'); st.walkOff(K, -1, 1, 2); const g2 = own('shashlik', 'gia'); await go('Ask Gia about the table.', g2, 3);
    await talk(g2, `
      gia: By the tree, that’s his. Thursdays. Always on his own. He orders two glasses. | Под деревом — его столик. По четвергам. Всегда один. Заказывает две рюмки.
      me: Who’s the other one for? | Вторая кому?
      gia: I asked. He said, it’s for Kolya. He doesn’t touch it. He pours it on the ground, and he goes home. | Я спросил. Говорит, Коле. Не трогает. Выливает на землю и едет домой.
      me: My father’s name was Kolya. | Моего отца звали Коля.
      gia: Half the country’s called Kolya. Eat something, you’ve gone white. | Полстраны Коли. Поешь, ты белый весь.
      gia: There’s a roof that eats your dinner, and there’s a roof that comes when it rains. I know which one I want. | Одна крыша твой обед ест, другая в дождь приходит. Я знаю, какую выбрать.`);
    roof('shashlik', 0, 95); up(5); S.nerve += 0.3; clue('glass'); } },

  { id: 'dentist', at: 22, where: 'tyres', hint: 'Three cars have come back to Uncle Slava’s <b>car repair</b> this week. None of them stopped.', title: 'ТРИ МАШИНЫ', sub: 'Three cars', run: async () => {
    const s = own('tyres', 'slava'); await go('Talk to Uncle Slava.', s, 3);
    await talk(s, `
      slava: Three this week, Kostya. A taxi, a dentist and the hearse. | Три за неделю, Кость. Такси, зубной врач и катафалк.
      slava: The brakes were perfect when they left here. Now people see my sign and cross the road. | Отсюда уезжали — тормоза как часы. А теперь люди вывеску видят и на ту сторону переходят.
      slava: The dentist’s still out there. He’s been going round since ten. He can’t stop. | А врач ещё катается. С десяти утра кругами ездит. Остановиться не может.
      me: How much petrol’s he got? | Бензина у него сколько?
      slava: I filled it up for him. As a present. | Полный бак. Я залил. В подарок.`);
    const a = st.node(at('tyres')), ring = [[a[0] + 1, a[1]], [a[0] + 1, a[1] + 1], [a[0], a[1] + 1], a], c = st.drives('volga', [a, ...Array.from({ length: 24 }, () => ring).flat()], 10, '#E8E6DE'); c.nobrakes = true; await st.halt(c, 'Get in front of the dentist, and let him run into you. Gently.');
    const D = cast('clerk', { x: c.x + Math.cos(c.face) * 1.8, z: c.z - Math.sin(c.face) * 1.8 }, { code: 'clerk' }); await go('He’s stopped. See if he’s all right.', D, 3);
    await talk(D, `
      clerk: Thank you. My whole life went past. It was mostly teeth. | Спасибо. Вся жизнь перед глазами прошла. В основном зубы.
      me: Where was the car last night? | Где машина ночью стояла?
      clerk: Where they all are. Outside Slava’s, under the lamp. | Где у всех. У Славы, под фонарём.`);
    st.walkOff(D, 1, 0.2, 1.4); await evening(23); const q = at('tyres', 4, 7); st.shove(q, 6); st.parkAt('volga', q, at('tyres').face, '#4B5A66'); const L = cast('lad', { ...at('tyres', 2, 6.2), face: at('tyres').face + 1.57 }, { code: 'lad' }); L.pose = L.idle = 'kneel'; L.watch = false;
    await go('Go back to Slava’s, now it’s dark. Quietly.', L, 5.5, { foot: true });
    await say(`
      me: What are you doing under there? | Ты чего там делаешь?
      lad: I’ve dropped a coin! | Монетку уронил!`); L.pose = L.idle = 'idle'; await st.chase(L, 'He’s dropped a pair of pliers as well. After him!', { v: 5.6 });
    await talk(L, `
      lad: A hundred dollars a car! It’s not personal! They’ve opened a service centre on the ring road, with coffee, and nobody goes! | Сто долларов за машину! Ничего личного! Они сервис открыли на кольцевой, с кофе, а туда никто не едет!
      me: Why not? | Почему?
      lad: Because everybody goes to Slava! | Так все к Славе ездят!`);
    const k = await choose([{ icon: 'hand', title: 'Give him to Slava', sub: 'He can put back what he’s cut. On all three.' }, { icon: 'cap', title: 'Give him to the captain', sub: 'He’ll be out by Friday.' }, { icon: 'run', title: 'Send him home', sub: 'On foot.' }]);
    if (k === 0) { S.soul += 1; await say('me: You’ll start with the hearse. And then you’ll sit next to the driver. | Начнёшь с катафалка. А потом сядешь рядом с водителем.'); } else if (k === 1) await say('me: The captain’s got a jeep that wants looking at. | У капитана уазик на ремонт просится.'); else { S.soul += 0.5; await say('me: Go home. And walk. | Иди домой. Пешком.'); }
    st.walkOff(L, 0.6, 1, 1.8); const s2 = own('tyres', 'slava'); await go('Tell Slava.', s2, 3);
    await talk(s2, `
      slava: You know, I did the railings at the works. All the way round that roof. Bolts as thick as my thumb. | А знаешь, перила на заводе я ставил. По всей крыше. Болты вот, с большой палец.
      slava: Then one morning they ring me. Come and take a length of it down. And on the form, it says I did it two days ago. | А тут утром звонят: приезжай, сними пролёт. А в бумаге стоит, что я его два дня назад снял.
      me: Which morning? | Каким утром?
      slava: The morning after he fell, Kostya. There was a railing there. I’ve felt sick about it for three years. | Наутро, как он упал, Кость. Были там перила. Меня три года от этого мутит.`);
    roof('tyres'); up(4); clue('railing'); } },

  { id: 'wreath', at: 26, where: 'flowers', hint: 'Sveta’s shut the <b>flower stall</b>, and she’s sitting inside with the light off.', title: 'ВЕНОК', sub: 'The order book', run: async () => {
    const V = own('flowers', 'sveta'), L = mate('lyokha'); void L; await go('Talk to Sveta, at the flower stall.', V, 3);
    await talk(V, `
      sveta: Three men came for my order book. I told them I’d lost it. | Приходили трое, за тетрадью с заказами. Я сказала, что потеряла.
      lyokha: She’s never lost anything. She’s got a box for bits of string. | Она ничего не теряет. У неё коробка для верёвочек есть.
      me: What’s in it? | Что в ней?
      sveta: Who’s died, and who paid. It’s only wreaths that sell now. | Кто умер и кто платил. Сейчас ведь одни венки и берут.
      sveta: And two of them were ordered on the Monday, and the men weren’t shot till the Wednesday. | А два венка заказали в понедельник. А людей тех застрелили в среду.
      me: Where is it, Sveta? | Света, где она?
      sveta: I pushed it into the big wreath for this afternoon. It’s gone to the cemetery. It’s one of theirs. | В большой венок сунула, который на сегодня. Он уже на кладбище. У них там похороны.`);
    const s = G.city.stones[1], F = Math.PI, w = st.drop('wreath', { x: s.x + 0.4, z: s.z + 2.2 }, 0), men = [[-5.5, 5.5, 1.57], [4.5, 7.5, -1.57], [8, 3.2, 3.1]].map(([x, z, f], i) => { const n = cast(i === 1 ? 'crimson' : 'rival', { x: s.x + x, z: s.z + z, face: f }, { code: null, hp: 46, hit: 8 }); return n; }), sad = [[-1.6, 6.4], [0, 6.9], [1.5, 6.3], [2.6, 7]].map(([x, z], i) => { const n = cast(['crimson', 'woman', 'rival', 'babushka'][i], { x: s.x + x, z: s.z + z + 4, face: F }, { code: null }); n.watch = false; n.idle = n.pose = 'arms'; return n; }); void sad; know('rival', men[0]);
    await go('Drive to the cemetery. Don’t park near the mourners.', at('cemetery', 0, -9), 9); out(); st.shove(s, 9);
    if (!(await st.sneak(w, men, 'Get the book out of the big wreath, without the family noticing.', { sight: 8 }))) { await say(`
      rival: Hey! That’s Valera’s! | Э! Это Валерино!
      me: He doesn’t need it. | Ему не надо.`); loose(men); await beaten(men, 'They’ve noticed.'); await st.take(w, 'Get the book out of the wreath.'); } else { w.remove(); snd.play('tick'); }
    const V2 = own('flowers', 'sveta'); mate('lyokha'); await go('Take the book back to Sveta.', V2, 3.2);
    await talk(V2, `
      me: There’s a chrysanthemum in it. | Тут хризантема внутри.
      sveta: That’s my bookmark. Look. Once a year, always the same day. White ones, to Dyomin. | Это закладка. Смотри. Раз в год, всегда в один день. Белые, Дёмину.
      me: That’s the day he fell. Who orders them? | В этот день он упал. Кто заказывает?
      sveta: He never says. He’s got lovely manners, and he pays too much. He asked me once whether they mind the cold. | Не говорит. Вежливый такой, и всегда переплачивает. Спросил один раз, не мёрзнут ли они.
      sveta: And there’s one here for later. A big one. It’s been paid for. They’ve left the name blank. | И вот ещё один, на потом. Большой. Уже оплачен. А имя пустое.
      lyokha: Who orders a wreath before anybody’s died? | Кто же венок заранее заказывает?
      sveta: Not him. The other one. With the knuckles. | Это не он. Это другой. С кастетом.`);
    const c = await choose([{ icon: 'paper', title: 'Tear out two pages, and give them the rest', sub: 'Your dad’s, and the one with no name. They can have their Mondays back.' }, { icon: 'fist', title: 'Keep all of it', sub: 'They’ll come back for it. You’ll be here.' }]);
    if (c === 0) { await say(`
      me: Tell them it turned up. | Скажи, что нашлась.
      sveta: And if they count the pages? | А если они страницы посчитают?
      lyokha: Them? Count? | Они? Посчитают?`); S.nerve += 0.2; } else { await evening(19); const m = lads({ ...at('flowers', 0, 6), face: at('flowers').face + Math.PI }, 4, { bat: 1, hp: 44 }); await say('rival: We’ve come for the book. And a bunch of something. | Мы за тетрадкой. И букетик какой-нибудь.'); loose(m); await beaten(m, 'Send them away without either.'); up(3); }
    roof('flowers'); up(3); S.soul += 0.5; clue('wreath'); } },
];

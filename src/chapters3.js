// The main story, 1995 to 1998: what happened on the roof, and what you do about it.
import { S, TRADE, mine, takeRoof, loseRoof, can, pay, worth, dollars, rnd, far, LAST } from './state.js';
import { ownerOf, up } from './trade.js';
import { leave } from './player.js';
import { hunted, roam, across } from './road.js';
import * as st from './stage.js';
import * as input from './input.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, talk, choose, black, evening, mate, crewed, lean, join, flop, Fail } from './stage.js';
let G; export const init = (g) => (G = g);
const Zina = () => ownerOf('zina') || cast('zina', at('zina', 1.5, -0.5)), left = (n, s = 15) => { free(n); G.after(s, () => n.remove()); };

export const ACT3 = [
  { id: 'witness', at: 36, where: 'hospital', hint: 'The doctor at the <b>hospital</b> has rung twice. She won’t say why.', title: 'СВИДЕТЕЛЬ', sub: 'The witness', run: async () => {
    const D = cast('doctor', at('hospital', 1.4, 0)); mate('sanya'); await go('Go and see the doctor.', D, 3);
    await talk(D, `
      doctor: The man from the market. Ward four. He’s been asking for you. | Тот, с рынка. Четвёртая палата. Он вас спрашивает.
      me: Which man? | Какой тот?
      doctor: The one with the tattoos on his knuckles. There was a militsiya man on his door. Since lunch, there hasn’t been. | С наколками на пальцах. У двери милиционер сидел. С обеда не сидит.
      sanya: Kastet. He’s alive. Give me five minutes with him. | Кастет. Живой. Дай мне с ним пять минут.`);
    const K = cast('kastet', at('hospital', -4, 1.4)); K.pose = K.idle = 'scared'; const p = at('hospital', -4, 9), men = gang({ x: p.x, z: p.z, face: Math.PI }, 4, { stand: true, hp: 48, gun: 1, bat: 1 }); men.forEach((m) => (m.watch = false)); await wait(0.8); await say(`
      kastet: Dyomin! They’re not here with oranges! | Дёмин! Они не апельсины принесли!
      rival: You go home, Kostya. This one’s ours. We’re tidying up. | Иди домой, Костян. Этот наш. Мы прибираемся.`);
    const c = await choose([{ icon: 'shield', title: 'Get him out of here', sub: 'He killed Lyokha. He also knows what happened on the roof.' }, { icon: 'no', title: 'Look the other way', sub: 'Nobody would blame you.' }]);
    if (c === 1) { S.flags.witness = 'dead'; S.soul -= 2; await G.hud.fade(true, 700); snd.play('shot', 8); await G.wait(0.5); K.remove(); men.forEach((m) => m.remove()); await G.hud.fade(false, 900); await go('The doctor’s still at the door.', D, 3); await talk(D, `
        doctor: He told me to tell you something. Two went up, and one came down. | Он просил вам передать. Двое поднялись, один спустился.
        me: Did he say who? | Не сказал, кто?
        doctor: He said you’d know the initials. | Сказал, инициалы вы знаете.`); mate('sanya'); await say(`
        me: Do you feel better? | Легче стало?
        sanya: No. | Нет.`); S.flags.vp = true; st.clue('two'); return; }
    K.safe = true; loose(men); await beaten(men, 'Get them away from Kastet.'); await wait(1); await say(`
      sanya: He shot Lyokha, Kostya. | Он Лёху убил, Костя.
      me: I know what he did. | Я знаю, что он сделал.
      me: Get in the car, Kastet. | Садись в машину, Кастет.`); await st.leg(async (n) => { if (n) { if (K.inCar) st.outOf(K); Object.assign(K, { ...at('hospital', -4, 1.4), mode: 'stand', down: false, lie: 0 }); } const S1 = mate('sanya'), off = hunted(() => (K.inCar && G.car === K.inCar ? G.car : null), S1, 4, { kind: ['devyatka', 'bumer', 'devyatka'], hp: 62, gap: 11, v: 21.5, pin: true }); let wall = 0, went = 0, from = null; st.each((dt) => { if (!K.inCar || G.car !== K.inCar) return; from ||= { x: G.car.x, z: G.car.z }; went += Math.hypot(G.car.vx, G.car.vz) * dt; if (!wall && went > 190) { const q = across(G.car, 95, 'volga'); if (q) { wall = 1; if (!now.chat) chat('sanya: They’ve shut the road. Go round! | Дорогу перекрыли. В объезд!'); } } });
    await st.ride([K], 'Get him to the garages at the far end of town.', at('garage'), { r: 13, pickup: 'Get a car, and pick Kastet up.', chat: `
      kastet: Why? | Почему?
      me: You’re going to tell me about the roof. | Ты мне про крышу расскажешь.
      kastet: I wasn’t on the roof. I was at the gate, keeping the lorry warm. Two went up, and one came down. | Я на крыше не был. Я у ворот сидел, машину грел. Двое поднялись, один спустился.
      kastet: The old man’s hands were shaking. I’d never seen that before. | У старика руки тряслись. Я такого за ним никогда не видел.
      me: And Lyokha? | А Лёха?
      kastet: That was meant to be you. | Это тебе было.` }); off(); });
    await say(`
      kastet: There’s a stove in there, and a bed? | Печка там есть? И койка?
      me: There’s a lock on it as well. | Там и замок есть.
      kastet: Fair enough. | Справедливо.`); left(K, 8); S.flags.witness = 'kept'; S.flags.vp = true; S.soul += 2; up(3); st.clue('two'); } },

  { id: 'callup', at: 39, where: 'zina', hint: 'Zina’s shut the <b>kiosk</b> in the middle of the day. Go and see her.', title: 'ПОВЕСТКА', sub: 'The call-up', run: async () => {
    const z = Zina(), d = cast('dima', at('zina', -1.2, 0.8)); d.pose = d.idle = 'arms'; await go('Zina’s sitting on a box outside.', z, 3.2);
    await talk(z, `
      zina: They’ve sent for Dima. Tomorrow, eight o’clock, with a spoon. | Димке повестка пришла. Завтра, к восьми, с ложкой.
      dima: Mum, everybody goes. | Мам, да все идут.
      zina: He’s eighteen. He can’t boil an egg. And they’re not sending them to paint fences, Kostya, I’ve got a television. | Восемнадцать лет. Яйцо сварить не может. И не заборы красить их шлют, Костя, у меня телевизор есть.
      me: What do you want to do, Dima? | Дим, а ты сам чего хочешь?
      dima: I want people to ask me, and not Mum. | Чтоб у меня спрашивали, а не у мамы.`);
    const c = await choose([{ icon: 'cross', title: 'Buy him a bad back', sub: 'The hospital writes the letter, the town hall stamps it. Before five.', price: '$500', off: !can(500) }, { icon: 'roof', title: 'Hide him at the gym', sub: 'Till the summer. There’s a patrol out looking for lads like him.' }, { icon: 'train', title: 'Take him to the train', sub: 'If that’s what he says he wants.' }]);
    if (c === 0) { pay(500); S.flags.dima = 'paid'; S.hour = 15.6; st.limit(150, 'The town hall’s shut. They’re coming for Dima in the morning.'); const D = cast('doctor', at('hospital', 1.4, 0)); await go('Get the letter from the hospital.', D, 3.4); if (G.car) leave(true); await say(`
        doctor: Flat feet, a bad back, and a murmur. Which would he like? | Плоскостопие, спина и шумы в сердце. Ему что больше нравится?
        me: All of them. | Всё сразу.
        doctor: Then he’s dead. I’ll put the back. | Тогда он труп. Напишу спину.`); const C = cast('clerk', at('town', 1.4, 0)); await go('Get it stamped at the town hall, before five.', C, 3.4); if (G.car) leave(true); await say(`
        clerk: We’re closed. | Мы закрыты.
        me: It’s ten to. | Без десяти.
        clerk: In here it’s five. | А у нас пять.`); st.noLimit(); const r = await lean(C, { width: 0.24 }); if (r !== 'ok') { await say('clerk: All right! All right. Fifty dollars, and you didn’t see a clock. | Ладно, ладно! Полста долларов, и часов вы тут не видели.'); pay(Math.min(50, worth())); } snd.play('clank'); G.emit('stamp'); S.soul += 1; }
    if (c === 1) { S.flags.dima = 'hidden'; st.soon(12, () => { G.crime(1.6, d.x, d.z, true); }); await st.ride([d], 'Get him to the gym.', at('gym', 0, 6), { r: 12, pickup: 'Get a car, and tell Dima to get in.', chat: `
        dima: How long for? | Надолго?
        me: Till they stop looking. | Пока искать не перестанут.
        dima: And then what do I tell people? | А потом я людям чего скажу?
        me: That you were lifting. | Что в качалке был.` }); G.lawless = true; S.heat = 0; const t = mate('tolik'); void t; await say(`
        tolik: Can he lift? | Жать умеет?
        dima: No. | Нет.
        tolik: He will. | Научится.`); G.lawless = false; }
    if (c === 2) { S.flags.dima = 'went'; S.hour = 20.4; await st.ride([d], 'The train’s at ten past nine.', at('platform', 0, 4), { r: 34, secs: 120, late: 'The train’s gone, and a patrol’s taken him off the platform.', pickup: 'Get a car, and tell Dima to get in.', chat: `
        dima: What’s it like? | А там как?
        me: Cold. You’re always hungry. Don’t volunteer. | Холодно. Жрать всё время хочется. Вперёд не лезь.
        dima: Sanya went to a war. | Саня вот на войне был.
        me: Then ask Sanya. | Вот у Сани и спроси.
        dima: I did. He gave me his socks. | Спросил. Он мне носки свои отдал.` }); const p = at('platform', 0, 3); await go('Walk him to the platform.', p, 5, { foot: true }); snd.play('train'); d.x = p.x + 1.4; d.z = p.z; await talk(d, `
        dima: Look after her. She’ll say she doesn’t need it. | Приглядывай за ней. Она скажет, что не надо.
        me: Write to her. | Пиши ей.
        dima: What about? | О чём?
        me: Write that it’s fine. | Пиши, что нормально.`); S.soul += 1; }
    up(2); left(d, 6); } },

  { id: 'baby', at: 41, where: 'estate', hint: 'It’s Sveta. She’s by the <b>all-night kiosk</b> on the Estate, and she says it’s now.', title: 'АЛЁШКА', sub: 'Alyosha', run: async () => {
    const V = cast('sveta', at('estate', 3.4, 2.6)); V.idle = V.pose = 'arms'; await go('Get to Sveta. Bring a car.', V, 6);
    await say(`
      sveta: Don’t look like that. It’s only a baby. | Чего ты так смотришь? Это всего лишь ребёнок.
      me: Where’s the ambulance? | А «скорая» где?
      sveta: They’ve got no petrol. They said to ring in the morning. | Бензина нет. Сказали, утром звоните.`);
    await st.ride([V], 'Get Sveta to the hospital!', at('hospital', 0, 6), { r: 14, secs: 85, late: 'Too late for the hospital. She had him in the car, by the bridge. They’re both all right, and you’re not.', pickup: 'Get a car, and pull up next to her.', chat: `
      sveta: Drive like Lyokha. | Гони, как Лёха.
      me: Lyokha drove into a fountain. | Лёха в фонтан заехал.
      sveta: Yes. But he got there. | Да. Зато доехал.
      sveta: He’d be sick by now. He’d be sick out of the window. | Его бы уже тошнило. В окно бы тошнило.
      sveta: Mind the bumps! No. Don’t mind them. Go! | Ямы объезжай! Нет, не объезжай! Гони!` });
    const D = cast('doctor', at('hospital', 1.4, 0)); await go('Get the doctor.', D, 3.2); if (G.car) leave(true); await say(`
      doctor: We’re closed for disinfecting. It’s on the door. | Мы на мойке. На двери написано.
      sveta: Kostya! | Костя!`);
    await lean(D, { from: 0.5, width: 0.3, shake: 0.9 }); await say('doctor: Bring her in. Bring her in! And take your boots off! | Заносите! Заносите! И сапоги снимите!');
    await black(async () => { S.hour = 5.4; V.remove(); G.cutting = true; await G.wait(1); snd.play('bell'); }, 900); G.cutting = false; const M = cast('mum', at('hospital', -1.6, 0.6)), z = cast('zina', at('hospital', -2.9, 1)); await go('It’s morning. The doctor’s come out.', D, 3.2); void M; void z;
    await talk(D, `
      doctor: A boy. Three six hundred. He’s already shouting at people. | Мальчик. Три шестьсот. Уже на всех орёт.
      zina: Who’s he like? | На кого похож?
      doctor: He’s got ears. | Уши есть.
      mum: Then it’s Lyokha. | Значит, Лёха.`);
    let W; await black(() => { D.remove(); const p = at('hospital', 0.2, 3.4); st.shove(p, 5); G.you.x = p.x; G.you.z = p.z; W = cast('sveta', at('hospital', 0.2, 1.4)); W.idle = W.pose = 'arms'; for (let i = 0; i < 24; i++) W.animate(0.04); W.hold('baby'); }); await talk(W, `
      sveta: Alyosha. Of course he’s Alyosha. | Алёшка. Конечно, Алёшка.
      sveta: Will you be his godfather? | Крёстным ему будешь?
      me: Which sort? | В каком смысле?
      sveta: The church sort, Kostya. | В церковном, Костя.`); S.flags.baby = true; S.soul += 1; up(1); G.hud.card('АЛЁШКА', 'Three kilos four hundred. He’s got Lyokha’s ears.', 4.5); } },

  { id: 'offer', at: 44, where: 'militsiya', hint: 'The <b>militsiya</b> would like a word. A polite one.', title: 'ПРЕДЛОЖЕНИЕ', sub: 'The offer', run: async () => {
    const p = at('militsiya'), C = cast('captain', at('militsiya', 0.8, -1)); await go('The militsiya have asked to see you. Asked, not dragged.', p, 3);
    await talk(C, `
      captain: Sit down. Well, there’s no chair. They took the chairs. | Садись. А, стульев нет. Стулья унесли.
      captain: I’ve got a file on you this thick. I’ve also got a new law. | У меня на тебя дело вот такой толщины. А ещё у меня закон новый.
      captain: A private security company. You get a licence, a stamp, and a uniform with a badge on it. You do exactly what you do now. | Частное охранное предприятие. Лицензия, печать, форма с нашивкой. Делаешь ровно то же, что и сейчас.
      me: And what do you get? | А тебе с этого что?
      captain: I’m retiring soon. You’ll want somebody who knows everybody. | Я скоро на пенсию. Тебе понадобится человек, который всех знает.
      me: The guns that killed Lyokha came out of your stores. | Стволы, из которых Лёху убили, с твоего склада.
      captain: I know. I found out afterwards. I’ve found everything out afterwards, all my life. | Знаю. Потом узнал. Я всю жизнь всё узнаю потом.
      captain: And there’s this one. Dyomin, Nikolai. The factory. An accident. I was a lieutenant, and I signed what I was given. | И вот ещё одно дело. Дёмин Николай. Завод. Несчастный случай. Я лейтенантом был. Что дали, то и подписал.
      me: Who gave it to you? | А кто дал?
      captain: Look at the cemetery, Kostya. The ones who didn’t change are all in there, holding their car keys. | Сходи на кладбище, Костя. Кто не перестроился, все там стоят. С ключами от машины.`);
    const c = await choose([{ icon: 'paper', title: 'Get the licence', sub: 'You go straight, more or less. Fewer fights, smaller envelopes. He gives you your dad’s file.', price: '$2,000', off: !can(2000) }, { icon: 'roof', title: 'Stay as you are', sub: 'It’s got you this far.' }, { icon: 'train', title: 'Think about the train', sub: 'There’s one every evening at ten past nine.' }]);
    if (c === 0) { pay(2000); S.flags.legal = true; S.flags.file = true; S.flags.war = false; S.soul += 1; for (const k of mine()) { S.roofs[k].share = 0.17; S.roofs[k].mood = Math.max(70, S.roofs[k].mood); } G.you.play('shake', 1.6); C.play('shake', 1.6); await say(`
        me: All right. Get me the licence. | Ладно. Оформляй лицензию.
        captain: Now, about the name. Krysha Limited is a bit much. | Теперь насчёт названия. «Крыша» как-то уж слишком.
        me: It’s a roofing company. | Мы крыши кроем.
        captain: And the file. You didn’t get it from me. There’s a page missing. I’ve always known there was a page missing. | И папка. Ты её не у меня взял. Там листа не хватает. Я всегда знал, что не хватает.`); G.hud.card('ООО «КРЫША»', 'With a stamp and everything', 4); up(8);
    } else if (c === 1) { S.flags.war = true; await say('me: I’ll stay as I am. | Останусь как есть.\ncaptain: Then I’ll see you in here, or I’ll see you in there. | Тогда увидимся или здесь, или там.'); up(5); } else { await say(`
        me: I keep thinking about the train. | А я всё про поезд думаю.
        captain: My sister went. She cleans offices in Hanover. She was a surgeon. | У меня сестра уехала. В Ганновере конторы моет. Хирургом была.
        captain: She says the buses come when they say they will. | Говорит, автобусы там приходят, когда написано.`);
      const d = await choose([{ icon: 'train', title: 'Go to the station tonight', sub: 'With whatever you’ve got in your pockets. You won’t be back, and you’ll never know.' }, { icon: 'roof', title: 'Stay', sub: 'Who’d look in on Zina?' }]); if (d === 0) return G.story.finale('train'); } } },

  { id: 'deputy', at: 53, where: 'square', hint: 'There are posters all over <b>Lenin Square</b>, and you know the face.', title: 'ДЕПУТАТ', sub: 'The candidate', run: async () => {
    const L = cast('lena', at('square', 2, 1)); await go('Look at the posters.', L, 3.2); await talk(L, `
      lena: Lena, from the Worker. It’s the town council, on Sunday. Your Viktor Palych is standing. And he’ll get in: he’s bought the pensioners a bus. | Лена, газета «Рабочий». В воскресенье выборы в городской совет. Ваш Виктор Палыч идёт. И пройдёт: он пенсионерам автобус купил.
      me: And what does he want to be on the council for? | А зачем ему в совет?
      lena: You can’t arrest a councillor. Not without a vote. And he’ll be the one counting. | Депутата нельзя арестовать. Без голосования. А голоса считать он будет сам.
      lena: The other one’s a physics teacher. He’s got one poster. He drew it himself. | Второй кандидат — учитель физики. У него один плакат. Сам рисовал.
      lena: Their driver’s drunk. Somebody’s got to fetch the old ladies. | Водитель у них пьяный. А старушек кому-то везти надо.`); left(L);
    const b = G.garage.make('bus', -96.3, -40, 0, '#9A1F1A'); b.lent = true; now.bin.push({ remove: () => (b.lent = false) }); todo('Get in the bus. It’s on Lenin Square.', b); await until(() => { aim(b); return G.car === b; });
    const stops = [['zina', 'Old Town', [-200, -12]], ['video', 'the East side', [170, -5]], ['flat', 'the south flats', [140, 95]]], queue = (k) => [0, 1, 2, 3].map((i) => cast(i % 3 ? 'babushka' : 'man', at(k, -3 + i * 1.6, 7 + (i % 2)))); let n = 0; const vera = cast('vera', at('zina', -4, 6)), klava = cast('klava', at('zina', -5.4, 6.4));
    for (const [i, [k, name]] of stops.entries()) { const q = [...queue(k), ...(i ? [] : [vera, klava])], p = at(k, 0, 9); todo(`Pick up the voters from ${name}. <b>${i + 1} of 3</b>`, p); await until(() => { aim(p); if (b.hp <= 0) flop('The bus is on its side. Nobody’s voting for anybody.'); return G.car === b && st.near(p, 15) && Math.hypot(b.vx, b.vz) < 1.6; }); for (const o of q) { snd.play('step'); o.remove(); n++; await wait(0.16); } snd.play('door'); if (!i) chat(`
        vera: I’m voting for the one with the bus. | Я за того голосую, у которого автобус.
        klava: You voted for the one with the sausage last time. Where’s the sausage? | Ты в тот раз за того голосовала, у которого колбаса. И где колбаса?
        vera: It was a good sausage. | Хорошая была колбаса.`, 0.8); if (i === 1) chat(`
        klava: Young man! You’ve gone past my sister’s! | Молодой человек! Вы мою сестру проехали!
        me: She’s not on the list. | Её в списке нет.
        klava: She’s been dead since eighty-four. She still votes. | Она с восемьдесят четвёртого покойница. И голосует.`, 0.8); }
    const T = at('town', 0, 16); todo('Take them to the town hall.', T); await until(() => { aim(T); if (b.hp <= 0) flop('The bus is on its side. Nobody’s voting for anybody.'); return G.car === b && st.near(T, 17) && Math.hypot(b.vx, b.vz) < 1.6; }); leave(true); const v2 = cast('vera', at('town', -1, 3)), k2 = cast('klava', at('town', 0.4, 3.6)); void k2; await go('They’re getting off. Vera wants to ask you something.', v2, 3.2);
    await talk(v2, `
      vera: You know him, Kostya. Is he a good man? | Ты ж его знаешь, Костя. Хороший он человек?`);
    const c = await choose([{ icon: 'eye', title: 'Tell them about the lorries', sub: 'And the roof. And the man who used to count.' }, { icon: 'cash', title: 'Say he’s bought them a bus', sub: 'There’s an envelope in it, on the driver’s seat.', price: '$800' }]);
    if (c === 0) { S.flags.deputy = 'teacher'; S.soul += 2; S.flags.war = true; up(5); await say(`
        me: He was on the factory roof with my father. Two went up, and one came down. | Он был на крыше завода с моим отцом. Двое поднялись, один спустился.
        klava: Kolya Dyomin mended my iron. | Коля Дёмин мне утюг чинил.
        vera: Give me the pencil. | Дай-ка карандаш.`); G.hud.card('УЧИТЕЛЬ ФИЗИКИ', 'Elected by eleven votes. Nine of them were on that bus.', 4.5); } else { S.flags.deputy = 'palych'; S.soul -= 2; G.gain(800, true); up(3); await say(`
        me: He bought you a bus. | Он вам автобус купил.
        vera: That’s what I said. | Вот и я говорю.`); G.hud.card('ДЕПУТАТ', 'Viktor Palych is on the town council now', 4); } } },

  { id: 'bout', at: 57, where: 'gym', hint: 'Tolik’s taken his picture down at the <b>gym</b>. Something’s wrong.', title: 'БОЙ', sub: 'The fight', run: async () => {
    const t = mate('tolik'); await go('Ask Tolik what’s going on.', at('gym'), 4); if (G.car) leave(true); await talk(t, `
      tolik: They’re selling the basement. For a casino. Another one. | Подвал продают. Под казино. Ещё одно.
      tolik: Forty lads come here. If they’re not here, they’re out there. | Сюда сорок пацанов ходит. Если не здесь, значит, на улице.
      me: How much? | Сколько?
      tolik: There’s a fight on the wasteland tonight, for the lease. Their man against ours. I can’t. My shoulder’s gone. | Сегодня на пустыре бой, за аренду. Их боец против нашего. Я не могу. Плечо вылетело.
      me: Who’s theirs? | А у них кто?
      tolik: They call him the Bull. He’s a nice lad, really. | Быком зовут. Вообще-то хороший парень.`);
    await evening(); const w = at('waste2'), crowd = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = (i / 10) * 6.28; return cast(['man', 'lad', 'worker', 'rival', 'clerk'][i % 5], { x: w.x + Math.sin(a) * 7.5, z: w.z - 2 + Math.cos(a) * 7.5, face: a + Math.PI }); }); crowd.forEach((n) => (n.idle = n.pose = 'arms'));
    const B = foe('rival', { x: w.x, z: w.z - 5, face: 0 }, { mode: 'stand', hp: 110, hit: 10.5, wary: true, sees: 40, look: 'tolik', code: null }), E = cast('rival', { x: w.x + 2.4, z: w.z + 6 }); await go('Go to the wasteland behind the works.', w, 6); if (G.car) leave(true); for (const n of G.folk) if (n.crew) { n.mode = 'script'; n.script = () => { n.speed = 0; }; n.safe = true; now.bin.push({ remove: () => { n.mode = 'follow'; n.safe = false; } }); }
    await go('Somebody wants a word before you start.', E, 3); await talk(E, `
      rival: Five thousand. You go down in the second minute. You’ll be tired by then anyway. | Пять тысяч. На второй минуте ложишься. Ты к тому времени и так устанешь.`);
    const took = (await choose([{ icon: 'no', title: 'Give it back', sub: 'You fight, and what happens, happens.' }, { icon: 'cash', title: 'Take the envelope', sub: 'If you lose, you keep it. If you win, they’ll want it back.', price: '$5,000' }])) === 1; if (took) G.gain(5000, true); S.weapon = 'fists'; G.arm(); S.hp = Math.max(S.hp, 100); const mid = { x: w.x, z: w.z - 2 }; G.you.x = w.x; G.you.z = w.z + 1; G.bout = 'on'; G.lawless = true; G.hud.card('БОЙ!', '', 1.4); snd.play('bell'); await wait(1); B.mode = 'fight'; let r = 'won'; todo(took ? 'Lose. Or don’t.' : 'Put the Bull on the floor.', B); crowd.forEach((n) => st.each(() => { if (rnd() < G.dt * 0.12) { n.play('shout', 0.8); if (rnd() < 0.3) G.bark(n, 'cheer'); } }));
    try { await until(() => { aim(B); const d = far(G.you.x, G.you.z, mid.x, mid.z); if (d > 6.4) { G.you.x = mid.x + (G.you.x - mid.x) * 6.4 / d; G.you.z = mid.z + (G.you.z - mid.z) * 6.4 / d; } if (G.bout === 'lost') { r = 'lost'; return true; } return B.down; }); } finally { G.bout = null; } snd.play('bell'); await wait(1.4); G.lawless = false; if (r === 'lost') { G.you.down = false; G.you.lie = 0; S.hp = 35; }
    if (r === 'won') { S.flags.gym = 'saved'; S.nerve += 0.5; up(10); await say(`
        tolik: You left your chin open the whole time. | Ты всё время челюсть открытой держал.
        me: Did we win? | Мы выиграли?
        tolik: We won. | Выиграли.`); if (took) { await say('rival: That was our money, champion. | А денежки-то наши, чемпион.'); const men = gang({ x: w.x + 3, z: w.z + 9, face: Math.PI }, 4, { bat: 2 }); for (const n of G.folk) if (n.crew) { n.mode = 'follow'; n.safe = false; } await beaten(men, 'They want their envelope back.'); up(4); } G.hud.card('ЗАЛ НАШ', 'The gym stays a gym', 4); }
    else if (took) { S.flags.gym = 'sold'; S.soul -= 3; await say(`
        tolik: You went down. | Ты лёг.
        me: He’s strong. | Он сильный.
        tolik: He didn’t hit you. | Он в тебя даже не попал.`); } else { S.flags.gym = 'saved'; S.soul += 1; await say(`
        tolik: You got up four times. The lads counted. | Ты четыре раза вставал. Пацаны считали.
        tolik: I sold my medal. We’ve got the lease for another year. | Я медаль продал. Аренда ещё на год.`); G.hud.card('ЗАЛ НАШ', 'It cost Tolik a medal', 4); } } },

  { id: 'fire', at: 62, where: 'home', hint: 'Somebody’s shouting under your window at <b>home</b>.', title: 'ПОЖАР', sub: 'Fire', run: async () => {
    if (S.hour < 21 && S.hour > 4) await black(() => { S.hour = 22.5; }); const K = cast('klava', at('home', 1, 2)), z = Zina(), p = at('zina'); z.pose = z.idle = 'scared'; let burn = 1; st.each(() => { if (burn < 0.05) return; for (let i = 0; i < 2; i++) if (rnd() < G.dt * 34 * burn) G.look.burst(p.x + rnd(-1.6, 1.6), rnd(0.5, 2.9), p.z - 1.7 + rnd(-1, 0.9), { n: 1, col: rnd() < 0.6 ? '#FF8A2A' : '#FFC45A', v: 0.5, up: 2.6, g: -2, life: 0.75, size: 0.75, grow: 0.6 }); if (rnd() < G.dt * 12 * burn) G.look.burst(p.x + rnd(-1, 1), 3.2, p.z - 1.6, { n: 1, col: '#2E2A28', v: 0.7, up: 3, g: -1.4, life: 2.6, size: 1.4, a: 0.6, grow: 2.6 }); G.look.boom.position.set(p.x, 2.4, p.z + 0.6); G.look.boom.intensity = (90 + Math.sin(G.time * 17) * 26 + rnd(24)) * burn; });
    await go('Klava’s in her nightdress.', K, 3); await say('klava: Kostya! It’s Zina’s! It’s burning! | Костя! У Зины! Горит!'); const men = gang(at('zina', 0, 7), 3, { stand: true, bat: 1, hp: 48 }); men.forEach((m) => { m.face += Math.PI; m.watch = false; }); await go('Get to the kiosk!', p, 11); if (G.car) leave(true); await say('rival: There’s going to be a supermarket here. Tell your auntie it’s got trolleys. | Тут супермаркет будет. Передай тётке: с тележками.');
    loose(men); await beaten(men, 'Get them away from the kiosk.'); await go('Find Zina.', z, 3.4); const back = S.flags.dima === 'went'; const d = cast('dima', at('casino', 0, 5.5), { mode: 'stand' }); d.watch = false;
    await talk(z, `
      zina: Six years. The chewing gum’s all melted together. | Шесть лет. Жвачка вся в один ком слиплась.
      zina: Where’s Dima? He was here. He took the petrol can. | А Димка где? Только что тут был. Канистру взял.
      ${back ? 'zina: He’s only been back a month. He doesn’t sleep. | Он месяц как вернулся. Не спит совсем.' : 'zina: He said, now it’s their turn. | Сказал: теперь их очередь.'}`);
    st.limit(80, 'You can see it from here. Dima’s lit up the whole of Lenin Square, and himself with it. They got him out, just.'); await go('Dima’s gone to the casino. Get there before he lights it!', d, 5); st.noLimit(); if (G.car) leave(true); await talk(d, back ? `
      dima: It’s Monday. There’s nobody in there. I checked. That’s more than they do. | Сегодня понедельник. Там никого. Я проверил. Они-то не проверяют.
      me: Put it down, Dima. | Поставь, Дим.
      dima: You said write that it’s fine. So I did. Every week. | Ты сказал: пиши, что нормально. Я и писал. Каждую неделю.` : `
      dima: It’s Monday. There’s nobody in there. I checked. | Сегодня понедельник. Там никого. Я проверил.
      me: Put it down, Dima. | Поставь, Дим.
      dima: Everybody’s always looking after me. Who’s looking after her? | Все всё время меня берегут. А её кто бережёт?`);
    const c = await choose([{ icon: 'hand', title: 'Take the can off him', sub: 'There’s a kiosk to build, and it won’t get built from prison.' }, { icon: 'fist', title: 'Give him a light', sub: 'It’s Viktor Palych’s casino, and it’s Monday.' }]);
    if (c === 0) { S.soul += 2; up(3); await say(`
        me: Give me the can. | Дай сюда канистру.
        dima: What do I do, then? | И чего мне тогда делать?
        me: Can you hold a hammer? | Молоток держать умеешь?
        dima: I can learn. | Научусь.`); burn = 0; G.look.boom.intensity = 0; await black(() => { S.hour = 12; const h = at('zina', 0, 3); G.you.x = h.x; G.you.z = h.z; }); await say('zina: It’s crooked. | Косо.'); await say('dima: It’s got a door, Mum. | Зато с дверью, мам.'); S.flags.casino = 'spared'; G.hud.card('НОВЫЙ ЛАРЁК', 'Same place, new shelves, and a door', 4); }
    else { S.flags.casino = 'burnt'; S.flags.war = true; S.soul -= 1; up(10); const q = at('casino', 0, 1); burn = 0; G.look.boom.intensity = 0; let f = 1; const off = G.each(() => { if (rnd() < G.dt * 40 * f) G.look.burst(q.x + rnd(-6, 6), rnd(0.6, 7), q.z - 1 + rnd(-1, 1), { n: 1, col: rnd() < 0.6 ? '#FF8A2A' : '#FFC45A', v: 0.8, up: 3.4, g: -2, life: 0.9, size: 1.3, grow: 0.8 }); G.look.boom.position.set(q.x, 4, q.z + 2); G.look.boom.intensity = (260 + rnd(60)) * f; }); G.after(40, () => { f = 0; off(); }); snd.play('boom', 6); loseRoof('casino'); S.roofs.casino = { by: 'nobody' }; S.flags.shut_casino = true; st.walkOff(d, 1, 0.6, 4.6); await say('me: Go home, Dima. Your mum’s asking where you are. | Иди домой, Дим. Мать тебя ищет.'); G.crime(2.2, G.you.x, G.you.z, true); todo('Get away from here, and lose the militsiya.', null); await until(() => S.heat < 0.5); G.hud.card('ПОНЕДЕЛЬНИК', 'Nobody was hurt. Somebody’s very angry.', 4); } } },

  { id: 'vault', at: 67, where: 'garage', hint: 'Sanya’s got an idea. He’s at the <b>garages</b>, in the north.', title: 'ИНКАССАТОРЫ', sub: 'The cash van', run: async () => {
    await go('Sanya and the others are at the garages.', at('garage'), 8); if (G.car) leave(true); const s = mate('sanya'); await talk(s, `
      sanya: Every Friday a van goes from the casino to the bank. Four men, one road. | Каждую пятницу от казино к банку идёт фургон. Четыре человека, одна дорога.
      me: I don’t need his money. | Мне его деньги не нужны.
      sanya: It isn’t the money. There’s a black book. Everything he’s ever paid for is in it. Who, when, how much. | Дело не в деньгах. Там чёрная книжка. Всё, за что он платил. Кому, когда, сколько.
      tolik: He writes it all down. He was in prison with an accountant. | Он всё записывает. С бухгалтером сидел.`);
    await talk(s, `
      sanya: First we look. Once round, a long way back. An ambush you haven’t walked through is only a queue. | Сначала смотрим. Один круг, издалека. Засада без разведки — это просто очередь.`); await st.leg(async () => { await st.wheels('Get a car, and wait for the van by the casino.', at('casino', 0, 12), 24); const V0 = st.drives('van', [[4, 2], [3, 2], [3, 3], [2, 3], [2, 4], [3, 4], [4, 4]], 11, '#8C8F92'); st.soon(9, () => chat(`
      sanya: Casino, twenty past. Two get out, two stay in. | Казино, ровно в двадцать минут. Двое вышли, двое сидят.
      tolik: The one on the left’s eating a pie. | Тот, что слева, пирожок ест.
      sanya: Write that down. | Запиши.
      tolik: I haven’t got a pen. | Ручки нет.
      sanya: Then remember it. Left one, pie. | Тогда запомни. Левый, пирожок.`, 2)); await st.tail(V0, 'It’s just left the casino. Follow it round, and don’t let them see you.', { far: 130 }); V0.lent = false; }); mate('sanya'); await say('sanya: There. That corner. Eleven seconds with nobody about. So, how do we do it? | Вот. Тот угол. Одиннадцать секунд никого. Ну, как делаем?');
    const quiet = (await choose([{ icon: 'car', title: 'Park a lorry in the road', sub: 'Loud, quick, and there are four of them with guns.' }, { icon: 'cap', title: 'Stop them in a militsiya jeep', sub: 'The captain’s nephew hires them out by the hour.', price: '$300', off: !can(300) }])) === 1; if (quiet) pay(300);
    let v, T; await st.leg(async (n) => { if (n && !T.gone) G.garage.remove(T); T = G.garage.make(quiet ? 'bobik' : 'truck', -32.3, -262, 0, quiet ? '#D2B13A' : '#C9702E'); T.lent = true; T.hp = 800; now.bin.push({ remove: () => (T.lent = false) }); todo(quiet ? 'Get in the jeep.' : 'Get in the lorry.', T); await until(() => { aim(T); return G.car === T; });
    v = st.drives('van', [[4, 2], [3, 2], [3, 3], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3], [3, 3], [3, 4]], 10, '#8C8F92'); v.hp = 190; const inside = []; let done = false;
    if (quiet) { st.doing('drive', v); todo('Come up behind the van, and sound your <b>horn</b>.', v); const off = G.each(() => { T.siren = G.car === T; }); now.bin.push({ remove: off }); await until(() => { aim(v); if (T.hp <= 0) flop('You’ve wrecked a militsiya jeep. It was hired.'); if (v.ai?.there) v.ai.plan = [[3, 2], [4, 2], [4, 3], [3, 3], [3, 4], [2, 4], [2, 3], [3, 3]], (v.ai.mood = 10), (v.ai.there = false); return G.car === T && far(v.x, v.z, T.x, T.z) < 20 && (input.held('horn') || input.held('hit')); }); v.ai = null; v.held = true; const o2 = G.each(() => { v.gas = 0; v.brake = 1; }); await until(() => Math.hypot(v.vx, v.vz) < 0.5); o2(); v.held = false; leave(true); const D = cast('man', { x: v.x + Math.cos(v.face) * 1.8, z: v.z - Math.sin(v.face) * 1.8 }); await go('Talk to the driver. Look official.', D, 3); await say(`
        man: What’s the matter, officer? | Что случилось, командир?
        me: Your back light’s out. Open up. | Задний фонарь не горит. Открывай.`); const r = await lean(D, { from: 0.56, width: 0.2, shake: 0.8 }); if (r === 'ok') { done = true; await say('man: Take what you want. I’m on a salary. | Берите что хотите. Я на окладе.'); } else await say('man: Since when do officers wear trainers? Lads! | С каких пор милиция в кроссовках? Пацаны!'); free(D); D.mode = 'flee'; D.from = G.you; D.fright = 9;
    } else { st.doing('ram', v); todo('Stop the van on its way to the bank.', v); await until(() => { aim(v); st.gauge('The van', (v.hp - 130) / Math.max(1, v.k.hp - 130)); if (T.hp <= 0 && !G.car) flop('The lorry’s finished, and the van’s gone.'); if (v.ai?.there) v.ai.plan = [[3, 2], [4, 2], [4, 3], [3, 3], [3, 4], [2, 4], [2, 3], [3, 3]], (v.ai.mood = 10), (v.ai.there = false); return v.hp < 130 || G.car === v; }); v.ai = null; v.held = false; v.gas = 0; if (G.car) leave(true); }
    G.lawless = true; if (!done) { inside.push(...gang({ x: v.x + Math.cos(v.face) * 3, z: v.z - Math.sin(v.face) * 3, face: v.face + 1.57 }, 4, { gun: quiet ? 1 : 2, hp: 46, hit: 8 })); await beaten(inside, 'There are four of them.'); } }); await go('Get the bags out of the van.', { x: v.x - Math.sin(v.face) * 3, z: v.z - Math.cos(v.face) * 3 }, 2.6, { foot: true }); snd.play('door'); snd.play('cash'); G.lawless = false; G.crime(2.6, v.x, v.z, true); G.gain(6000, true); todo('Lose the militsiya.', null); mate('sanya'); await say('sanya: That’s our cue. Go, go, go! | Всё, нам пора. Ходу, ходу!'); await until(() => S.heat < 0.5); const q = at('gym', 0, 4); await go('Get to the gym, and see what’s in the book.', q, 6); if (G.car) leave(true);
    mate('tolik'); mate('sanya'); await say(`
      tolik: The mayor’s in here. The captain’s in here. The priest’s in here, for a bell. | Тут мэр. Тут капитан. Тут батюшка, за колокол.
      sanya: Nineteen ninety. Here it is. | Девяностый год. Вот.
      me: Dyomin, N. One stone. Black. Two thousand four hundred roubles. | Дёмин Н. Камень, один. Чёрный. Две тысячи четыреста рублей.
      me: He bought it. He killed him, and he bought him a stone. | Это он купил. Убил, и камень купил.`); S.flags.black = true; up(8); st.clue('black'); } },

  { id: 'truth', at: 72, where: 'works', hint: 'Stepanych is at the <b>factory gates</b>. There’s somebody up on the roof, asking for you.', title: 'НА КРЫШЕ', sub: 'On the roof', run: async () => {
    await evening(20); const F = cast('foreman', at('works', 2, 0)); await go('Find Stepanych.', F, 3.2); await talk(F, `
      foreman: The director’s here. The old one, Gusev. He’s got no driver any more. He came on the trolleybus. | Директор тут. Бывший, Гусев. Шофёра у него больше нет. На троллейбусе приехал.
      foreman: He says he’ll only talk up there. I’ve swept the steps. | Говорит, разговаривать буду только там. Я лестницу подмёл.`);
    const R = G.city.spots.roof, y = G.you; await st.move(() => { G.cutting = true; G.hud.hide(true); if (G.car) leave(true); y.hold(null); y.x = R.x - 0.4; y.z = R.z + 1.2; y.y = 16.5; y.face = 0.5; y.speed = 0; for (const n of G.folk) if (n.crew) { n.mode = 'script'; n.script = () => { n.speed = 0; }; now.bin.push({ remove: () => (n.mode = 'follow') }); } }); const D = cast('director', { x: R.x + 1.5, z: R.z + 1.9, face: -2 }); D.y = 16.5; D.watch = false; y.face = 1.2; D.face = 0.1; now.bin.push({ remove: () => { G.shot = null; G.cutting = false; G.hud.hide(false); } });
    st.shot(R.x - 3.6, 18.6, R.z - 3.4, R.x + 1.2, 17.6, R.z + 4, 46); const lamp = G.look.boom.color.getHex(); G.look.boom.color.set('#FFC98A'); st.each(() => { G.look.boom.position.set(R.x - 1.4, 19.1, R.z - 0.6); G.look.boom.intensity = 85; }); now.bin.push({ remove: () => { G.look.boom.color.set(lamp); G.look.boom.intensity = 0; } }); await wait(1.4); await say(`
      director: You can see both gates from here. Did you know that? He told me that. He was very pleased about it. | Отсюда оба выезда видно. Вы знали? Это он мне сказал. Очень был доволен.
      director: I was the one holding the torch. | Я фонарь держал.`); D.face = -1.2; st.shot(R.x - 0.6, 18.12, R.z - 1.1, R.x + 1.25, 17.98, R.z + 2, 36); await say(`
      me: Tell me. | Рассказывайте.
      director: Viktor Palych offered him an envelope. Your father laughed. He said, put it in the wages. | Виктор Палыч ему конверт протянул. Ваш отец засмеялся. Говорит: в фонд зарплаты положите.
      director: Then Viktor Palych took him by the sleeve. Like that. And your father pulled his arm back. | Тогда Виктор Палыч его за рукав взял. Вот так. А отец ваш руку выдернул.
      director: That’s all. That’s all it was. A sleeve. | И всё. И больше ничего не было. Рукав.`); D.face = 0.1; st.shot(R.x + 4.4, 18.4, R.z - 1.4, R.x - 0.4, 17.8, R.z + 4.4, 48); await wait(1.2); await say(`
      me: And you wrote that he was clearing snow. | А вы написали, что он снег чистил.
      director: There wasn’t any. I know. I think about it every year, when it starts to snow. | Снега не было. Я знаю. Каждый год, как снег пойдёт, я об этом думаю.`);
    if (S.flags.factory === 'workers') { S.flags.gusev = true; await say(`
        director: They let me in, you know. The workers. They gave me a saucepan. | А меня ведь пустили. Рабочие. Кастрюлю подарили.
        director: I’ve written it down. All of it. I’ve signed it. | Я всё записал. Всё как было. И подписал.`); } else { S.flags.gusev = can(1000) && (await choose([{ icon: 'paper', title: 'Pay him to write it down', sub: 'And sign it. He’s got nothing else left to sell.', price: '$1,000' }, { icon: 'no', title: 'Leave him up here', sub: 'You’ve heard it now. It’s enough.' }])) === 0; if (S.flags.gusev) { pay(1000); await say('me: A thousand dollars. Write it down, the way it was, and sign it. | Тысяча долларов. Напишите всё как было и подпишите.\ndirector: I’d have done it for five hundred. | Я бы и за пятьсот написал.'); } else await say('director: Mind the third step. It’s loose. | На третьей ступеньке осторожно. Шатается.'); }
    await st.move(() => { G.shot = null; const p = at('works', 0, 2); y.x = p.x; y.z = p.z; y.y = G.city.height(p.x, p.z); G.cutting = false; G.hud.hide(false); G.arm(); }); D.remove(); S.flags.vp = true; S.nerve += 0.3; st.clue('sleeve'); } },

  { id: 'paper', at: 76, where: 'depot', hint: 'Lena’s at the printing works, by the <b>station yard</b>. She wants to see the book.', title: 'ГАЗЕТА', sub: 'The paper', run: async () => {
    const L = cast('lena', at('depot', 0.5, -1)); await go('Go and see Lena at the printing works.', L, 3.2); await talk(L, `
      lena: The switchboard log. Four seconds of film. The man who took the railing down. The slips for the suppers. | Журнал телефонистки. Четыре секунды плёнки. Человек, который снял перила. Талоны на ужин.
      lena: A notebook, a black book, and a man who held the torch. I’ve waited my whole life for this, and I’m thirty. | Тетрадь, чёрная книжка и человек, который держал фонарь. Я этого всю жизнь ждала, а мне тридцать.
      lena: We print at midnight. Two thousand copies. Once it’s out, he can’t put it back. | В полночь печатаем. Две тысячи экземпляров. Когда выйдет, назад уже не засунешь.
      lena: They’ve cut the phone. | Телефон отрезали.`);
    const legal = S.flags.legal, list = [{ icon: 'paper', title: 'Print it all', sub: 'Your name’s in there as well. Page nine.' }, ...(legal ? [{ icon: 'cap', title: 'Print it without page six', sub: 'That’s the captain. He gave you the file.' }] : []), { icon: 'cash', title: 'Sell the book back to Viktor Palych', sub: 'He’s rung you already. He was very polite.', price: '$10,000' }], c = await choose(list);
    if (c === list.length - 1) { S.flags.paper = 'sold'; S.soul -= 4; G.gain(10000, true); up(3); await say(`
        lena: You’re joking. | Ты шутишь.
        me: No. | Нет.
        lena: Then get out of my printing works. | Тогда вон из моей типографии.`); left(L); return; }
    if (legal && c === 1) S.flags.captain = 'spared'; await evening(23); S.gun = true; S.ammo = Math.max(S.ammo, 32); G.lawless = true; const p = at('depot', 0, 4); L.idle = L.pose = 'scared'; await say('lena: The machine takes twenty minutes. Kostya, there are cars. | Печатать двадцать минут. Костя, там машины подъехали.'); snd.play('skid'); await st.hold(p, [{ n: 3, bat: 1 }, { n: 4, bat: 1, gun: 1 }, { n: 4, gun: 2, hp: 50 }], 'Keep them out while it prints.'); G.lawless = false; S.heat = 0;
    L.pose = L.idle = 'idle'; await go('It’s stopped. Go and look.', L, 3); if (G.car) leave(true); await talk(L, `
      lena: Smell that. That’s ink. | Чувствуешь запах? Это краска.
      lena: What do I put for the headline? | Какой заголовок ставить?
      me: Seen from the roof. | «Видел с крыши».`); S.flags.paper = 'out'; S.soul += 3; up(10); left(L);
    await black(() => { S.hour = 8; }); const spots = ['station', 'zina', 'town', 'exchange']; st.limit(260, 'Somebody bought up the whole lot before breakfast. It’ll have to be done again.'); for (const [i, k] of spots.entries()) await st.carry('bag', `Get the papers round town before he does. <b>${i + 1} of 4</b>`, at(k, 0, 2), { r: 5 }); st.noLimit(); G.arm(); G.hud.card('«ВИДЕЛ С КРЫШИ»', 'By ten o’clock you can’t buy a copy. By noon they’re lending them.', 5); } },

  { id: 'august', at: LAST, where: 'exchange', hint: 'It’s on every radio. Go to the <b>exchange</b>.', title: 'ДЕФОЛТ', sub: 'The crash', run: async () => {
    chat('radio: The government of the Russian Federation has announced that it will not be paying its debts for ninety days. | Правительство Российской Федерации объявило о девяностодневном моратории на выплату долгов.'); await wait(3); const p = at('exchange'), crowd = ['babushka', 'woman', 'clerk', 'worker', 'zina', 'babushka', 'man', 'girl'].map((l, i) => cast(l, at('exchange', -4 + (i % 4) * 2.4, 0.5 + Math.floor(i / 4) * 1.6), i === 4 ? { code: 'zina' } : {})), A = crowd[4]; crowd.forEach((n) => { n.face = p.face + Math.PI; n.watch = false; }); const T1 = S.flags.teacher ? cast('teacher', at('exchange', 5.4, 1.2)) : null; void T1;
    await go('Half the town’s outside the exchange.', { x: p.x, z: p.z + 3 }, 5); if (G.car) leave(true); const w = worth(); await talk(A, `
      zina: It was six roubles to the dollar on Monday. It’s nine now, and they’ve shut the door. | В понедельник доллар шесть рублей был. Сейчас девять, и дверь закрыли.
      zina: I had the money for the winter stock in there. We all did. | У меня там на зимний товар лежало. У всех лежало.
      ${T1 ? 'teacher: It’s me. Bricks. I’ve still got your four hundred. I was going to bring it, I promise. | Это я. Кирпичи. Ваши четыреста у меня целы. Я собирался вернуть, честное слово.' : 'babushka: I sold my husband’s coat. I put the money in the bank, to be safe. | Я мужнино пальто продала. В банк положила, для сохранности.'}
      zina: You always said you were a roof, Kostya. It’s raining. | Ты всё говорил, что ты крыша, Костя. Дождь пошёл.`);
    const under = Math.max(500, Math.round(w * 0.6 / 100) * 100), out = S.flags.paper === 'out', c = await choose([{ icon: 'roof', title: 'Open your own safe', sub: 'Change their roubles yourself, at Monday’s price.', price: dollars(under), off: !can(under) }, { icon: 'train', title: 'Take your dollars and go', sub: 'There’s a train at ten past nine.' }, ...(S.flags.legal ? [{ icon: 'paper', title: 'Buy the exchange', sub: 'It’ll never be this cheap again.', price: dollars(4000), off: !can(4000) }] : []), { icon: out ? 'eye' : 'gun', title: 'Go and find Viktor Palych', sub: out ? 'His men have gone. He’s at the cemetery, by himself.' : 'It’s his exchange. He’s got the money, and you’ve got a reason.' }]);
    if (c === 0) { pay(under); S.soul += 5; for (const n of crowd) n.play('give', 1.2); snd.play('cash'); await wait(1); await say(`
        zina: What do we owe you? | Сколько мы тебе должны?
        me: A fifth. | Пятую часть.
        zina: A fifth of what? | Пятую часть чего?
        me: I’m joking, Zina. | Шучу, тёть Зин.`); return G.story.finale('roof'); } if (c === 1) return G.story.finale('train'); if (S.flags.legal && c === 2) { pay(4000); return G.story.finale('firm'); }
    crowd.forEach((n) => { free(n); n.mode = 'flee'; n.from = p; n.fright = 4; }); S.flags.last = true;
    if (out) { const s = G.city.stones[5], P = cast('palych', { x: s.x + 0.4, z: s.z + 2.6, face: Math.PI }); P.watch = false; await go('He’s at the cemetery.', { x: s.x + 0.4, z: s.z + 5 }, 4, { foot: true }); await talk(P, `
        palych: I come on Sundays. Your mother comes on Saturdays. We’ve never met. | Я по воскресеньям хожу. Мать твоя по субботам. Ни разу не встретились.
        palych: I read your paper. The bit about the sleeve’s true. | Читал я твою газету. Про рукав правда.
        palych: I’ve asked myself for eight years. Was I pushing him, or was I holding him? You’d think a man would know. | Восемь лет себя спрашиваю. Толкал я его или держал? Казалось бы, сам-то должен знать.
        me: Which is it? | И что же?
        ${S.flags.owed ? 'palych: You stood at that door for me, at the baths. I’ve never worked out why. | Ты тогда в бане за меня встал. Я так и не понял зачем.' : 'palych: Fifty-two Thursdays a year. I’ve counted. | Пятьдесят два четверга в году. Я считал.'}
        palych: I bought one stone in my life, Kostya. You work it out. | Я за всю жизнь один камень купил, Костя. Вот и считай.`);
      const d = await choose([{ icon: 'paper', title: 'Take him to the captain', sub: 'He goes to court, and so do you. You’re on page nine.' }, { icon: 'gun', title: 'Finish it here', sub: 'There’s nobody about. There’s only your father.' }, { icon: 'no', title: 'Leave him there', sub: 'Let him come on Sundays.' }]);
      if (d === 0) { S.soul += 4; await say(`
          me: Get your hat, Viktor Palych. | Берите шапку, Виктор Палыч.
          palych: I wondered which of you I’d get. Him or me. | А я всё гадал, кто мне достанется. Он или я.`); return G.story.finale('truth'); } if (d === 1) { S.soul -= 4; S.weapon = 'gun'; S.gun = true; G.arm(); G.you.play('shoot', 0.3); snd.play('shot'); return G.story.finale(S.soul < 3 ? 'granite' : 'authority'); } await say(`
          me: Come on Saturdays. She’d want to see your face. | Приходите по субботам. Она захочет на вас посмотреть.
          palych: That’s worse than prison. | Это хуже тюрьмы.
          me: Yes. | Да.`); S.flags.left = true; return G.story.finale('roof'); }
    const k = at('casino'), men = [-7, -3, 3, 7].map((x, i) => foe('rival', at('casino', x, 1 + (i % 2) * 2), { mode: 'stand', gun: i % 2 === 0, hp: 60, hit: 9, sees: 45, wary: true })), P = foe('palych', at('casino', 0, 0), { code: 'palych', mode: 'stand', gun: true, hp: 130, hit: 14, sees: 45 }); S.gun = true; S.ammo = Math.max(S.ammo, 32); await go(S.flags.casino === 'burnt' ? 'He’s at what’s left of the casino.' : 'He’s at the casino. He’s always at the casino.', k, 17, { stop: false }); G.lawless = true; if (G.car) leave(true); S.weapon = 'gun'; G.arm(); await say(`
      palych: Kostya. I said I’d send flowers. | Костя. Я же говорил, цветы пришлю.
      me: You sent a stone. | Вы камень прислали.`); [P, ...men].forEach((n) => (n.mode = 'fight')); await beaten([P, ...men], 'Finish it.'); G.lawless = false; return G.story.finale(S.soul < 1 ? 'granite' : 'authority'); } },
];

// A hundred things people in town could do with a hand with. Part one: the yard, the kiosk, the workshop, the school and the gym.
// Each one starts by talking to somebody. `at` is the month it can first turn up, `run` is what you do about it.
import { S, can, pay, rnd, pick, far } from './state.js';
import { up } from './trade.js';
import { toasts, bench } from './games.js';
import { leave } from './player.js';
import { hunted } from './road.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, talk, choose, black, evening, morning, mate, lean, flop } from './stage.js';
let G; export const init = (g) => (G = g);
const P = (code, spot, dx = 0, dz = 0, o = {}) => cast(code, at(spot, dx, dz), o), to = async (text, n, s) => { await go(text, n, 3.4); await talk(n, s); }, ours = () => now.giver, out = () => { if (G.car) leave(true); };

export const YARD = { code: 'vera', name: 'Baba Vera', spot: ['home', 6.4, 2.6], pal: ['klava', 7.9, 3], jobs: [
  { id: 'cat', at: 0, title: 'КОТ', sub: 'Custody of the cat', pay: 4, soul: 0.5, open: `
      vera: My son-in-law’s got my cat. He says it went to him in the divorce. | Зять кота моего забрал. Говорит, при разводе кот ему отошёл.
      klava: He isn’t even your son-in-law any more. | Да он тебе уже и не зять.
      vera: But it’s still my cat. He’s on the Estate, by the all-night kiosk. | А кот мой! В микрорайоне он, у ночного ларька.`, run: async () => {
    await to('Get the cat back.', P('man', 'estate', 4, 3), `
      man: Take it. It’s eaten both my slippers. | Забирайте. Он оба тапка сожрал.
      man: It’s in the bag. Don’t shake it. It remembers. | Он в сумке. Не трясите. Он запоминает.`);
    await st.carry('bag', 'Take the cat home. He doesn’t like corners.', ours(), { gently: 3, spilt: 'The cat’s left through the window. You can hear him all the way to the river.' });
    await talk(ours(), `
      vera: Barsik! Barsik, my little one! | Барсик! Барсинька мой!
      klava: That isn’t Barsik. Barsik was ginger. | Это не Барсик. Барсик рыжий был.
      vera: He is now. | Теперь Барсик.`); } },
  { id: 'sugar', at: 0, title: 'САХАР', sub: 'Sugar', pay: 3, soul: 0.5, open: `
      klava: A lorry’s gone over on Lenin Square, and there’s sugar all over the road! | На площади Ленина грузовик перевернулся, сахар по всей дороге!
      vera: It’s jam season. | А нам варенье варить.
      klava: You haven’t got any fruit. | У тебя и ягод-то нет.
      vera: I will have. | Так будут же.`, run: async () => { st.limit(110, 'The whole town got there before you. There isn’t a grain left.'); await st.gather(4, 'bag', at('square', 0, 6), 17, 'Pick up the sacks before everybody else does.'); st.noLimit(); await to('Take the sugar to Vera and Klava.', ours(), `
      vera: Four sacks! That’s us till the year two thousand. | Четыре мешка! Это нам до двухтысячного года.
      klava: If they have a year two thousand. | Если он ещё будет, двухтысячный.`); } },
  { id: 'bench', at: 1, title: 'ЛАВОЧКА', sub: 'The bench', pay: 0, name: 2, open: `
      vera: Look at this. Sunflower seeds. On our bench. | Погляди. Семечки. На нашей лавке.
      klava: Lads from the next yard. They come at night and play the guitar. They know one song. | Пацаны из соседнего двора. Ночью приходят, на гитаре играют. Одну песню знают.
      vera: Not even all of it. | И ту не до конца.`, run: async () => { await evening(22); const l = gang(at('home', 7, 5), 3, { stand: true, looks: ['lad'], hp: 32, hit: 5 }); await go('Wait for dark, and talk to the lads.', l[0], 3.6); const c = await choose([{ icon: 'fist', title: 'Tell them once', sub: 'They won’t listen the first time.' }, { icon: 'bottle', title: 'Sit down with them', sub: S.vodka ? 'Bring a bottle, and teach them the second verse.' : 'You haven’t got a bottle.', off: !S.vodka }]); if (c === 0) { loose(l); await beaten(l, 'Clear the bench.'); } else { S.vodka--; await toasts({ guests: ['lad', 'lad'], n: 3, lines: [[0, 'lad: To our yard! | За наш двор!'], [1, 'lad: To their yard, then. | Ну, тогда и за ихний.'], [0, 'lad: You know the second verse? | Ты второй куплет знаешь?']] }); l.forEach((n) => { n.team = 'civ'; }); S.soul += 0.5; } await morning(); await to('Tell Vera.', ours(), c === 0 ? `
      vera: It’s so quiet. | Тишина какая.
      klava: It’s a bit too quiet. | Прямо даже слишком.` : `
      vera: They came back. They swept up. | Приходили опять. Подмели.
      klava: And they know the whole song now, God help us. | И песню теперь всю знают, господи помилуй.`); } },
  { id: 'pension', at: 2, title: 'ПЕНСИЯ', sub: 'The pension', pay: 0, soul: 1, name: 1, open: `
      vera: He’s got my bag! My pension! In the hat, that one! | Сумку! Сумку вырвал! Пенсию! Вон тот, в шапке!`, run: async () => { const p = at('home', 16, 8), n = cast('lad', p); n.hold('bag'); await st.chase(n, 'Catch him!', { v: 5.5 }); await talk(n, `
      lad: I thought it was food! | Я думал, там еда!
      me: It’s her pension. | Это её пенсия.
      lad: This? This is all of it? | Вот это? Это вся?
      lad: Here. There’s a bit more in there than there was. | Держи. Там теперь чуть больше, чем было.`); n.hold(null); free(n); await to('Give Vera her bag back.', ours(), `
      vera: Oh, thank you. Oh, my heart. | Ой, спасибо. Ой, сердце.
      klava: Count it. | Пересчитай.
      vera: It’s gone up. Has there been a reform? | Прибавилось. Реформа, что ли, была?`); } },
  { id: 'potatoes', at: 7, title: 'КАРТОШКА', sub: 'Potatoes', pay: 5, open: `
      klava: We’ve got two sacks of potatoes, and one trolley, and it’s lost a wheel. | Картошки два мешка, тележка одна, и та без колеса.
      vera: Come to the garages with a car. We’ll go on ahead. We know a short cut. | Приезжай к гаражам на машине. Мы вперёд пойдём. Мы дорогу короткую знаем.`, run: async () => { const a = P('vera', 'garage2', 2, 6), b = P('klava', 'garage2', 3.4, 6.4); await st.ride([a, b], 'Take them home. Slowly.', at('home', 5, 6), { r: 13, pickup: 'Pick them up from the garages, in the south.', chat: `
      vera: Slower. You’ll bruise them. | Потише. Побьёшь.
      klava: They’re potatoes. | Это картошка.
      vera: My Fyodor drove like this. | Мой Фёдор тоже так ездил.
      klava: Your Fyodor’s in the ground. | Твой Фёдор в земле лежит.
      vera: That’s what I’m saying. | Вот и я про то.` }); await say(`
      vera: Take a bucket. Go on. You’re all bones. | Возьми ведро картошки. Бери, бери. Кожа да кости.
      klava: Not that bucket. That’s my good bucket. | Не это ведро. Это моё хорошее.`); S.hp = Math.max(S.hp, 100); } },
  { id: 'post', at: 10, title: 'ПОЧТАЛЬОН', sub: 'The postman', pay: 4, open: `
      vera: There’s been no post for nine days. | Девять дней почты нет.
      klava: He was at the fountain on Tuesday. He was explaining something to it. | Во вторник у фонтана был. Что-то ему объяснял.`, run: async () => { const n = P('drunk', 'fountain', 3, 1); await to('Find the postman.', n, `
      drunk: I can’t give it to them. It’s all bills. I open the bag, and it’s all bills. | Не могу я им это нести. Одни счета. Открываю сумку, а там одни счета.
      drunk: People used to write to each other. | Раньше люди друг другу письма писали.
      me: Come on. I’ll walk with you. | Пошли. Я с тобой пройдусь.`); await st.lead(n, 'Walk him back to Vera and Klava.', ours(), { v: 1.7, sway: 0.7, r: 5 }); await say(`
      drunk: Madam. You’ve got a letter. It’s from me. It says sorry. | Мадам. Вам письмо. От меня. Там написано: извините.
      vera: Nobody’s written to me since Fyodor. | Мне никто после Фёдора не писал.
      klava: Fyodor couldn’t write. | Фёдор писать не умел.`); S.soul += 0.5; } },
  { id: 'window', at: 15, title: 'ОКНО', sub: 'The window', pay: 0, soul: 0.5, open: `
      vera: Somebody’s put a football through my window. Again. | Мне опять мячом окно высадили.
      klava: That’s Vovka. I’d know that kick anywhere. | Это Вовка. Я этот удар где хочешь узнаю.`, run: async () => { const v = P('vovka', 'video', -6, 6); await go('Vovka’s outside the video salon. Have a word.', v, 3.4); await say('vovka: It wasn’t me. And it was an accident. | Это не я. И вообще случайно.'); const r = await lean(v, { from: 0.36, width: 0.2, shake: 0.2 }); await say(r === 'over' ? 'vovka: All right, all right! Don’t tell my dad! | Ладно, ладно! Только отцу не говорите!' : 'vovka: I’ll mend it. I know how. I’ve had practice. | Я вставлю. Я умею. Я уже набил руку.'); free(v); await black(() => { S.hour = Math.min(20, S.hour + 2); }); await to('See how he got on.', ours(), `
      vera: It’s a lovely job. It even opens. | Прекрасно вставил. Даже открывается.
      klava: It never used to open. | Сроду не открывалось.`); } },
  { id: 'serial', at: 22, title: 'СЕРИАЛ', sub: 'The serial', pay: 5, open: `
      klava: The television’s gone! It went pop! And it starts in three minutes! | Телевизор сдох! Хлопнул! А через три минуты начинается!
      vera: Today she finds out who his father is. | Сегодня она узнает, кто его отец.
      klava: Slava at the car repair’s got valves. Run! | У Славы в автосервисе лампы есть. Беги!`, run: async () => { st.limit(200, 'It’s over. She found out who his father was, and nobody in the building knows.'); const s = P('slava', 'tyres', 4, 4); await go('Get a valve from the car repair, up north.', s, 3.6); out(); await say('slava: A six-P-three-S. For the serial? Say no more. Mine’s watching as well. | Шесть пэ три эс. На сериал? Молчу. Моя тоже смотрит.'); await go('Back to Vera and Klava before it starts!', ours(), 4); st.noLimit(); out(); await talk(ours(), `
      vera: Sh! | Тихо!
      klava: It’s his uncle. I knew it was his uncle. | Это его дядя. Я так и знала, что дядя.`); } },
  { id: 'door', at: 30, title: 'ДВЕРЬ', sub: 'The door', pay: 0, soul: 1, name: 3, open: `
      vera: Every building’s got an iron door now. We’ve got a curtain. | У всех уже двери железные. А у нас занавеска.
      klava: We’ve collected the money. Eleven flats. It took a year. | Мы деньги собрали. Одиннадцать квартир. Год собирали.
      vera: The door’s at the factory. It weighs more than the pair of us. | Дверь на заводе. Она тяжелей нас обеих.`, run: async () => { const t = st.parkAt('truck', at('works', 12, 5), 0, '#4B6E4F'); await st.fetch1(t, 'Get in the lorry at the factory gates. The door’s in the back.', at('home', 6, 9), 'Take it to Vera and Klava. Don’t drop it.', { r: 13, fit: 0.55, late: 'The door’s in the road, and it’s bent like a spoon.' }); await talk(ours(), `
      vera: Listen to that. | Послушай.
      klava: What? | Что?
      vera: Clang. | Бум.
      vera: Here’s your key, Kostya. You don’t need to be a roof here. You live here. | Вот тебе ключ, Костя. Тебе тут крышей быть не надо. Ты тут живёшь.`); } },
] };

export const KIOSK = { code: 'zina', name: 'Zina', owner: 'zina', jobs: [
  { id: 'goods', at: 1, title: 'ТОВАР', sub: 'Stock', pay: 12, open: `
      zina: The shelves are empty. My supplier’s at the station with six boxes, and he won’t wait. He never waits. He’s from Moscow. | Полки пустые. Поставщик на вокзале, шесть коробок, и ждать не будет. Он никогда не ждёт. Он из Москвы.`, run: async () => { st.limit(130, 'He’s gone back to Moscow, with the boxes.'); const m = P('clerk', 'station', 5, 5); await go('Get to the station before he leaves.', m, 3.6); out(); await say(`
      clerk: Eleven minutes. In Moscow you’d have been fired. | Одиннадцать минут. В Москве бы вас уволили.
      me: In Moscow I’d have been robbed. | В Москве бы меня ограбили.`); st.noLimit(); await st.carry('bag', 'Take the boxes to Zina.', at('zina', 0, 1.6), { gently: 3, spilt: 'That was the good jam.' }); await say(`
      zina: What’s this? Snickers? People have to queue for butter, and I’ve got Snickers. | Это что? Сникерс? За маслом очередь, а у меня сникерс.
      zina: They’ll be gone by four. | К четырём разберут.`); } },
  { id: 'debts', at: 3, title: 'ДОЛГОВАЯ ТЕТРАДЬ', sub: 'On the slate', pay: 9, open: `
      zina: I write it in the book. Bread, tea, till payday. Only there isn’t a payday. | Я в тетрадку пишу. Хлеб, чай, до получки. А получки нет.
      zina: Ask these three. Nicely. If they can’t, they can’t. | Спроси вот этих троих. По-хорошему. Не могут так не могут.`, run: async () => { const l = [[P('worker', 'works', 4, 4), 'worker: Tell her Friday. I’ve got eleven saucepans, if she’d like a saucepan. | Скажи, в пятницу. У меня одиннадцать кастрюль есть, если ей кастрюля нужна.'], [P('woman', 'gum', 4, 3), 'woman: I thought she’d forgotten. Here. Tell her thank you. | Я думала, она забыла. Вот. Скажите ей спасибо.'], [P('clerk', 'town', -4, 3), 'clerk: A doctor of sciences, and I owe for tea. Take it. Take it, before I read the price of something. | Доктор наук, а должен за чай. Берите. Берите, пока я на цены не посмотрел.']]; for (const [i, [n, s]] of l.entries()) await to(`Ask them about Zina’s money. <b>${i + 1} of 3</b>`, n, s); await go('Take it to Zina.', at('zina'), 3.4); await say(`
      zina: Two out of three. That’s better than the state bank. | Двое из трёх. Это лучше, чем сбербанк.
      zina: Cross him out. I’ve got enough saucepans. | Этого вычеркни. Кастрюль у меня хватает.`); S.soul += 0.5; } },
  { id: 'inspector', at: 6, title: 'САНЭПИДНАДЗОР', sub: 'The inspector', pay: 10, name: 1, open: `
      zina: There’s an inspector going round. He finds a mouse in every kiosk, and he goes away when you pay him. | Тут инспектор ходит. В каждом ларьке мышь находит. Заплатишь — уходит.
      zina: It’s always the same mouse, Kostya. | Мышь одна и та же, Костя.`, run: async () => { const n = P('clerk', 'shashlik', 4, 3); n.hold('case'); await go('He’s doing the shashlik grill now.', n, 3.6); await say(`
      me: Can I see your papers? | Документы можно?
      clerk: Can I see yours? | А ваши?`); const r = await lean(n, { width: 0.2 }); if (r === 'ok') await say('clerk: Take the case. The mouse is in the side pocket. Her name’s Masha. | Забирайте чемодан. Мышь в боковом кармане. Машей зовут.'); else { await st.chase(n, 'He’s run for it!', { v: 5.3 }); await say('clerk: I used to be a real inspector! They shut us down! | Я раньше настоящий был! Нас сократили!'); } n.hold(null); free(n); await go('Tell Zina.', at('zina'), 3.4); await say(`
      zina: So where’s the mouse? | А мышь где?
      me: I let her go. | Отпустил.
      zina: By the kiosk? | У ларька?`); } },
  { id: 'gumbox', at: 11, title: 'ЖВАЧКА', sub: 'The chewing gum', pay: 14, open: `
      zina: They’ve had the whole box of chewing gum! Three hundred pieces, with the little cars on the wrappers! | Целую коробку жвачки утащили! Триста штук, с машинками!
      zina: On a moped! Towards the market! | На мопеде! К рынку!`, run: async () => { const p = at('market', 0, 2), l = gang(p, 3, { looks: ['lad'], stand: true, hp: 36, hit: 6 }); await go('Find whoever’s selling chewing gum at the market.', l[0], 4); out(); await say(`
      lad: Gum! Gum with cars! Swap you for a Volvo! | Жвачка! С машинками! На «Вольво» меняю!
      me: That’s Zina’s. | Это Зинина.
      lad: It’s everybody’s now. It’s a market. | Теперь общая. Рынок же.`); loose(l); await beaten(l, 'Get the gum back.'); const b = st.drop('case', { x: p.x, z: p.z }); await st.take(b, 'Pick up the box.'); await go('Take it back to Zina.', at('zina'), 3.4); await say(`
      zina: There’s forty missing. | Сорока штук нет.
      me: Stock loss. | Усушка.
      zina: Show me your tongue. | Покажи язык.`); } },
  { id: 'chicken', at: 13, title: 'НОЖКИ', sub: 'American legs', pay: 6, soul: 1, open: `
      zina: They’ve sent us chicken legs from America. Humanitarian. Look at the size. What was it, a horse? | Нам ножки куриные из Америки прислали. Гуманитарные. Ты глянь, какие. Это что за конь был?
      zina: They’re for the pensioners, and they’re thawing. Five addresses. Hurry! | Это пенсионерам. И они тают. Пять адресов. Быстрее!`, run: async () => { const l = [['flat', 'babushka: Is it a turkey? | Это индюк?'], ['video', 'man: It’s got a stamp on it in English. What does it say? It says leg. | Тут штамп английский. Чего написано? Написано: нога.'], ['estate', 'babushka: God bless America. And God bless you, but you’re dripping. | Дай бог здоровья Америке. И тебе. Только ты капаешь.'], ['gym', 'worker: One leg? What do I do with one leg? | Одна нога? А куда мне одна нога?'], ['town', 'babushka: Sixty years I waited for the Americans. And they come in a carrier bag. | Шестьдесят лет я американцев ждала. А они в пакете.']]; st.limit(270, 'They’ve thawed. You can smell America from the bridge.'); for (const [i, [k, s]] of l.entries()) { const n = P(s.split(':')[0], k, 5, 4); await st.carry('bag', `Get the chicken legs out while they’re frozen. <b>${i + 1} of 5</b>`, n, { r: 3.6 }); await say(s); free(n); } st.noLimit(); } },
  { id: 'nightshift', at: 18, title: 'НОЧНАЯ СМЕНА', sub: 'The night shift', pay: 20, name: 2, open: `
      zina: I’ve got to sleep, Kostya. One night. You just stand there and give people what they ask for. | Мне поспать надо, Костя. Одну ночь. Просто стой и давай, что просят.
      zina: And if they ask for the till, don’t. | А если кассу попросят, не давай.`, run: async () => { await evening(23); const p = at('zina', 0, 1.2); await go('Mind the kiosk.', p, 3, { foot: true }); const a = P('drunk', 'zina', 0.2, 4.6); await wait(0.6); await say(`
      drunk: Have you got anything for the soul? | Для души есть что-нибудь?
      me: Kefir. | Кефир.
      drunk: That’s for the body. | Это для тела.`); st.walkOff(a, 0.6, 1); const b = P('girl', 'zina', 0.4, 4.6); await wait(0.6); await say(`
      girl: One cigarette, please. No, two. I’m not by myself. | Одну сигарету, пожалуйста. Нет, две. Я не одна.`); st.walkOff(b, -0.6, 1); await wait(1); const l = gang(at('zina', 0, 9), 4, { hp: 42, hit: 7, bat: 1, stand: true }); l.forEach((n) => (n.face += Math.PI)); await say('rival: Evening. The till, please. And a chewing gum. | Вечер добрый. Кассу, пожалуйста. И жвачку.'); loose(l); await beaten(l, 'They asked for the till.'); await black(() => { S.hour = 7; }); await say(`
      zina: Anything happen? | Было чего?
      me: I sold two cigarettes. | Две сигареты продал.`); } },
  { id: 'fifty', at: 26, title: 'ЮБИЛЕЙ', sub: 'Zina’s birthday', pay: 0, soul: 1.5, open: `
      dima: Kostya! Come here. Don’t look at Mum. She’s fifty today, and she thinks everybody’s forgotten. | Кость! Иди сюда. На маму не смотри. Ей сегодня пятьдесят, она думает, все забыли.
      dima: There’s a cake at the Swallow. It’s got three storeys. | В «Ласточке» торт стоит. Трёхэтажный.`, run: async () => { const c = P('lyuda', 'cafe', 3, 2); await go('Get the cake from the Café Swallow.', c, 3.6); out(); await say(`
      lyuda: The top one’s meringue. If you brake, it’ll be the bottom one. | Верхний безе. Затормозишь, станет нижним.`); await st.carry('case', 'Drive it to Zina’s. Like glass. Like eggs. Like glass eggs.', at('zina', 0, 2), { gently: 2, spilt: 'It’s a one-storey cake now, and it’s on the ceiling.' }); const g = ['mum', 'vera', 'klava', 'dima'].map((k, i) => cast(k, at('zina', -2.4 + i * 1.6, 3.6 + (i % 2)))); void g; await say(`
      zina: What are you all standing there for? We’re shut. | Чего встали? Закрыто.
      mum: Happy birthday, Zina. | С днём рождения, Зина.
      zina: I’m forty-five. | Мне сорок пять.
      klava: You were forty-five at the Olympics. | Тебе на Олимпиаду сорок пять было.
      zina: There’s nowhere to sit. Sit on the boxes. Sit down, all of you. | Сесть негде. На ящики садитесь. Садитесь все.`); } },
  { id: 'heater', at: 33, title: 'ПЕЧКА', sub: 'The stove', pay: 0, name: 1, open: `
      zina: It’s minus twenty-six, and I’m selling ice-cream because it’s the only thing that hasn’t frozen. | Минус двадцать шесть, а я мороженым торгую. Больше ничего не покупают, всё замёрзло.
      zina: There was a stove in the watchman’s hut at the railway yard. He says come and get it, if his dogs know you. | У сторожа на станции печка была. Говорит, забирайте, если собаки вас знают.
      zina: He hasn’t got dogs. He’s got nephews. | Собак у него нет. У него племянники.`, run: async () => { const b = st.drop('case', at('depot', 0, 4)), l = gang(at('depot', -4, 7), 2, { stand: true, hp: 46 }); if (await st.sneak(b, l, 'Get the stove out without waking the nephews.')) { b.remove(); snd.play('clank'); } else { await say('rival: Uncle! There’s somebody at the stove! | Дядь! Тут кто-то у печки!'); await beaten(l, 'The nephews are up.'); await st.take(b, 'Get the stove.'); } await st.carry('case', 'Take it to Zina.', at('zina', 0, 1.6)); await say(`
      zina: It’s warm. Kostya, it’s warm. I can feel my ears. | Тепло. Костя, тепло. Я уши чувствую.
      zina: Take an ice-cream. | Возьми мороженое.`); S.roofs.zina && (S.roofs.zina.mood = 100); } },
] };

export const WORKSHOP = { code: 'slava', name: 'Uncle Slava', owner: 'tyres', jobs: [
  { id: 'myown', at: 2, title: 'КОПЕЙКА', sub: 'The mechanic’s own car', pay: 25, open: `
      slava: I mend cars for the whole town, and somebody’s pinched mine. | Я всему городу машины чиню, а мою угнали.
      slava: A green Kopeyka. The second gear’s in the glove box. I saw it behind the bathhouse. | Зелёная копейка. Вторая передача в бардачке. У бани её видел.`, run: async () => { const c = st.parkAt('kopeyka', at('sauna', -10, 8), 1.57, '#4B6552'); await st.fetch1(c, 'Get in the green Kopeyka.', at('tyres', 0, 6), 'Drive it back to Slava.', { r: 8, fit: 0.4 }); await say(`
      slava: They’ve cleaned it. Who steals a car and cleans it? | Помыли. Кто угоняет машину и моет?
      slava: I’m almost sorry you found it. | Я почти жалею, что ты её нашёл.`); } },
  { id: 'parts', at: 4, title: 'ЗАПЧАСТИ', sub: 'Spare parts', pay: 18, open: `
      slava: There’s a Volga come apart on the wasteland. The lads were in a hurry. | На пустыре «Волга» рассыпалась. Ребята торопились.
      slava: Four bits of it I need. The rest’s been there since Brezhnev. | Мне четыре детали нужны. Остальное там с Брежнева лежит.`, run: async () => { await st.gather(4, 'case', at('waste', 0, 2), 22, 'Find the parts on the wasteland.'); await go('Take them to Slava.', at('tyres'), 4); await say(`
      slava: Carburettor, carburettor, starter, and what’s this? | Карбюратор, карбюратор, стартёр, а это что?
      me: I thought it was important. | Я думал, важное что-то.
      slava: It’s a samovar. It is important. | Это самовар. Важное.`); } },
  { id: 'bet', at: 8, title: 'СПОР', sub: 'The bet', pay: 60, open: `
      slava: I’ve bet the sauna man that you can get round the middle of town in under a minute and a half. | Я с банщиком поспорил, что ты вокруг центра за полторы минуты объедешь.
      me: Can I? | А я могу?
      slava: I’ve put my welder on it. | Я сварочный аппарат поставил.`, run: async () => { await st.wheels('Get to the start, by the bathhouse, in something quick.', { x: 100, z: 0 }); G.hud.card('ПОШЁЛ!', '', 1.2); snd.play('horn'); await st.race([[4, 2], [3, 2], [2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [4, 3]], 'Round the middle of town.', { secs: 92, late: 'A minute and thirty-three. He’s carrying the welder out now.' }); up(1); await say('me: Tell him he can keep the welder. | Скажи, аппарат пусть себе оставит.'); G.hud.page('Slava: “He never had a welder. I had the welder. We’ve won his steam room.”'); S.hp = Math.max(S.hp, 100); } },
  { id: 'nightrace', at: 12, title: 'НОЧНАЯ ГОНКА', sub: 'The night race', pay: 150, name: 3, open: `
      slava: They race on Fridays. From the works to the park. There’s a lad with a cherry Devyatka who’s never lost. | По пятницам гоняются. От завода до парка. Там один на вишнёвой девятке, ни разу не проиграл.
      slava: His dad’s the prosecutor. That’s why nobody’s beaten him. | У него папа прокурор. Потому и не проиграл.`, run: async () => { await evening(23); await st.wheels('The start’s at the crossroads by the works. Bring a car.', { x: -100, z: -100 }); const y = G.car, r = G.garage.make('devyatka', y.x + Math.cos(y.face) * 4, y.z - Math.sin(y.face) * 4, y.face, '#5E1220'); r.lent = true; now.bin.push({ remove: () => { r.lent = false; } }); await say('lad: You brought that? To a race? | Ты на этом приехал? На гонку?'); G.hud.card('ПОШЁЛ!', '', 1.2); snd.play('horn'); G.lawless = true; await st.race([[3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [4, 5], [4, 6]], 'Beat him to the park.', { rival: r, v: 20 }); G.lawless = false; await say('lad: My dad’s going to hear about this! | Отец об этом узнает!'); await say('me: Tell him I said hello. | Привет передай.'); } },
  { id: 'borrowed', at: 16, title: 'ЧУЖОЙ БУМЕР', sub: 'Somebody else’s Bumer', pay: 120, open: `
      slava: A man left his Bumer here for an oil change, and three of my lads went for a drive. | Мужик оставил бумер на замену масла, а трое моих покататься взяли.
      slava: He’s coming at six. He isn’t a man who sits down to wait. | Он в шесть придёт. Он не из тех, кто сидя ждёт.
      slava: They’re at the park. They won’t give it back. They’ve named it. | Они у парка. Отдавать не хотят. Имя ей дали.`, run: async () => { const c = st.parkAt('bumer', at('cafe', -10, 8), 1.57, '#101114'), l = gang(at('cafe', -6, 9), 3, { stand: true, looks: ['worker', 'lad'], hp: 42 }); st.limit(260, 'He’s come for his car. Slava’s offered him the samovar.'); await go('Get the Bumer back from Slava’s lads, at the Café Swallow.', c, 6); out(); await say('lad: She’s called Gerda. You can’t have her. | Её Герда зовут. Не отдадим.'); loose(l); await beaten(l, 'Explain it to them.'); await st.fetch1(c, 'Get in Gerda.', at('tyres', 0, 6), 'Get her back to Slava before six.', { r: 8, fit: 0.6 }); st.noLimit(); await say(`
      slava: Not a scratch. Well, not a new one. | Ни царапины. Ну, новой ни одной.
      slava: He tipped me. Nobody’s ever tipped me. | Он мне на чай дал. Мне сроду никто на чай не давал.`); } },
  { id: 'motherinlaw', at: 19, title: 'ТЁЩА', sub: 'The mother-in-law', pay: 40, open: `
      slava: My mother-in-law’s train goes in two minutes. Two. | У тёщи поезд через две минуты. Через две.
      slava: She’s been here since New Year. Not this one. The one before. | Она у нас с Нового года. С прошлого.
      slava: If she misses it, I’ll have to sell the house. | Если опоздает, мне дом продавать придётся.`, run: async () => { const t = P('babushka', 'gum', 5, 5); t.hold('bag'); await st.ride([t], 'Get her to the station, whatever happens!', at('station', 0, 5), { r: 14, secs: 75, late: 'She’s missed it. She says it’s fate. She’s staying till Easter.', pickup: 'She’s outside the department store. Pick her up.', chat: `
      babushka: He’s told you to hurry, hasn’t he? | Это он вам велел торопиться?
      me: He’ll miss you. | Он скучать будет.
      babushka: He’s a good boy. He just can’t cook. | Он хороший мальчик. Только готовить не умеет.` }); snd.play('train'); G.hud.page('Slava: “Has it gone? Have you SEEN it go?”'); } },
  { id: 'blackvolga', at: 24, title: 'ЧЁРНАЯ ВОЛГА', sub: 'The black Volga', pay: 260, name: 2, open: `
      slava: There’s a customer who wants a black Volga. With curtains. | Есть клиент, хочет чёрную «Волгу». С занавесками.
      me: There’s only one in town. | Она одна в городе.
      slava: It’s outside the town hall. It’s been outside since Tuesday. I think they’ve lost the driver. | Она у горсовета стоит. Со вторника. По-моему, они водителя потеряли.`, run: async () => { const c = st.parkAt('volga', at('town', 13, 17), 0, '#17181B'), l = gang(at('town', 9, 14), 2, { stand: true, looks: ['militsiya'], hp: 60 }); l.forEach((n) => (n.team = 'civ')); if (!(await st.sneak(c, l, 'Get to the Volga without the guards seeing you.'))) { l.forEach((n) => { n.team = 'civ'; n.mode = 'stand'; }); G.crime(1.6, c.x, c.z, true); } await st.fetch1(c, 'Get in.', at('tyres', 0, 6), 'Take it to Slava. Don’t bring anybody with you.', { r: 8, fit: 0.4 }); await say(`
      slava: The curtains are real velvet. | Занавески-то бархатные.
      slava: There’s a man asleep on the back seat. | А на заднем сиденье мужик спит.
      me: I think that’s the driver. | По-моему, это водитель.`); } },
  { id: 'brakes', at: 27, title: 'ТОРМОЗА', sub: 'The brakes', pay: 70, open: `
      slava: I need this one at the garages in the south. There’s just one thing about it. | Эту надо в южные гаражи отогнать. Только один нюанс.
      me: What? | Какой?
      slava: You know how you press the pedal and it slows down? | Знаешь, как на педаль жмёшь, и она тормозит?
      me: Yes. | Знаю.
      slava: Well, it doesn’t do that. | Ну вот, она не тормозит.`, run: async () => { const c = st.parkAt('kopeyka', at('tyres', 4, 8), 0, '#8E2A22'); c.nobrakes = true; todo('Get in, and don’t think about it.', c); await st.aboard(c); const p = at('garage2', 0, 12); todo('Take it to the garages in the south. It’s got no brakes. Aim for something soft.', p); await until(() => { st.steer(c, p); if (c.hp <= 0) flop('It’s stopped now.'); if (G.car !== c && far(G.you.x, G.you.z, c.x, c.z) > 40) flop('It’s gone on without you.'); return G.car === c && st.near(p, 26); }); c.nobrakes = false; await until(() => Math.hypot(c.vx, c.vz) < 2.5 || (((c.vx *= 0.96), (c.vz *= 0.96)), false)); out(); await say('me: I need to sit down. | Мне надо посидеть.'); G.hud.page('Slava: “You see? People worry too much about brakes.”'); S.nerve = Math.min(10, S.nerve + 0.2); } },
  { id: 'rivals', at: 32, title: 'КОНКУРЕНТЫ', sub: 'The competition', pay: 90, name: 3, open: `
      slava: There’s a new place opened. European service. Yesterday they came to say my roof leaks. | Новый сервис открылся. Евро. Вчера приходили, сказали, крыша у меня течёт.
      slava: It does leak. But I don’t think that’s what they meant. | Она и правда течёт. Только, по-моему, они не про то.`, run: async () => { await st.hold(at('tyres', 0, 4), [{ n: 3, bat: 1 }, { n: 4, bat: 2 }], 'Stay with Slava.'); await say(`
      slava: Look what they left! Three German spanners! | Гляди, чего оставили! Три ключа немецких!
      slava: Do you think they’ll come back? I need a size nineteen. | Как думаешь, ещё придут? Мне бы на девятнадцать.`); } },
  { id: 'reunion', at: 46, title: 'ВСТРЕЧА ВЫПУСКНИКОВ', sub: 'The school reunion', pay: 0, soul: 1, name: 4, open: `
      slava: It’s thirty years since we left school. And Lena Sokolova’s coming. | Тридцать лет, как школу кончили. И Ленка Соколова придёт.
      slava: There’s a Shestisoty in for a wash. Black. If I turned up in that. One hour, Kostya. One. | Там шестисотый на мойку пригнали. Чёрный. Вот если б я на нём приехал. На один час, Костя. На один.`, run: async () => { const c = st.parkAt('shestisoty', at('sauna', -10, 8), 1.57, '#0D0E10'), s = P('slava', 'tyres', 3, 6); await st.fetch1(c, 'Get in the Shestisoty by the bathhouse. You’re borrowing it.', at('tyres', 0, 6), 'Pick up Slava. If there’s a scratch on it, we’re both dead.', { r: 9, fit: 0.8, late: 'There’s a dent in it the size of Slava’s future.' }); await st.ride([s], 'Take him to the Café Swallow. Pull up slowly, so they can see.', at('cafe', 0, 7), { r: 11, pickup: 'Tell Slava to get in the back.', chat: `
      slava: I’ve put my wedding suit on. It’s from the wedding. | Я костюм надел. Он у меня ещё со свадьбы.
      me: What’ll you tell her you do? | А что скажешь, кем работаешь?
      slava: Metal. I’ll say I’m in metal. | По металлу. Скажу, что по металлу.` }); const L = P('lyuda', 'cafe', 2, 5); await talk(L, `
      slava: Lena! | Ленка!
      lyuda: Slava! Your nails are black. Oh, thank God. I thought you’d be one of those. | Славка! Ногти чёрные. Слава богу. А я думала, ты из этих.
      slava: It isn’t my car. | Это не моя машина.
      lyuda: I can see that. It’s clean. | Я вижу. Она чистая.`); await st.fetch1(c, 'Get back in the Shestisoty, before anybody notices it’s gone.', at('sauna', -10, 8), 'Back to the bathhouse. Gently.', { r: 8, fit: 0.7, late: 'He’s noticed.' }); G.hud.page('Slava: “We talked till six. She can weld.”'); } },
] };

export const SCHOOL = { code: 'teacher', name: 'Arkady Lvovich', spot: ['flat', 7, 4], need: () => S.job > G.story.index('debtor'), jobs: [
  { id: 'bricks', at: 15, title: 'КИРПИЧИ', sub: 'Forty boxes of bricks', pay: 0, soul: 1, name: 1, open: `
      teacher: Konstantin. I hope you don’t mind. I’ve worked out where the bricks came from. | Константин. Надеюсь, вы не в обиде. Я вычислил, откуда кирпичи.
      teacher: They’ve got a stamp on them. It’s the old bathhouse. And there’s only one man in town who bought the old bathhouse. | На них клеймо. Это старая баня. А старую баню в городе купил только один человек.
      teacher: He sells televisions. At the market. | Он торгует телевизорами. На рынке.`, run: async () => { const n = P('man', 'market', 5, 3); await go('Find the man who sells televisions.', n, 3.6); out(); await say(`
      man: Best televisions in town! They don’t break! | Лучшие телевизоры в городе! Не ломаются!
      me: I believe you. They’re bricks. | Верю. Это кирпичи.`); const r = await lean(n, { from: 0.56, width: 0.18 }); if (r !== 'ok') { const l = gang(at('market', 5, 8), 3, { bat: 1 }); await say('man: Lads! We’ve got a complaint! | Ребята! У нас рекламация!'); await beaten(l, 'Customer services.'); } await say('man: Take the money! And take a television! A real one! There’s one real one! | Забирай деньги! И телевизор забирай! Настоящий! Один настоящий есть!'); free(n); await st.carry('case', 'Take it to the teacher.', ours(), { gently: 3, spilt: 'Now it really is a box of bricks.' }); await talk(ours(), `
      teacher: It works. There’s a man on it, talking about the economy. | Работает. Какой-то человек говорит про экономику.
      teacher: I think I preferred the bricks. | Пожалуй, кирпичи были лучше.`); } },
  { id: 'olympiad', at: 16, title: 'ОЛИМПИАДА', sub: 'The olympiad', pay: 0, soul: 1.5, open: `
      teacher: One of my pupils has got through to the physics final. In Moscow. The train leaves in under two minutes, and the bus hasn’t come. | Мой ученик прошёл в финал по физике. В Москве. Поезд через две минуты, а автобус не пришёл.
      teacher: He’s calculated it. He says we won’t make it. Prove him wrong. | Он посчитал. Говорит, не успеем. Докажите, что он ошибся.`, run: async () => { const v = P('genka', 'flat', 10, 8, { code: 'lad' }); await st.ride([v], 'Get him to the train!', at('station', 0, 5), { r: 14, secs: 95, late: 'He was right. He’s very upset about it.', pickup: 'Tell the boy to get in.', chat: `
      lad: At this speed we arrive eleven seconds late. | При такой скорости мы опоздаем на одиннадцать секунд.
      me: And at this one? | А при такой?
      lad: At this one we die. | При такой мы умрём.
      lad: But on time. | Но вовремя.` }); snd.play('train'); await say('lad: I forgot to allow for you. | Я вас не учёл.'); G.hud.page('A month later: “Second place. He says the first one was a rounding error. A.L.”'); } },
  { id: 'telescope', at: 21, title: 'ТЕЛЕСКОП', sub: 'The telescope', pay: 0, soul: 1, open: `
      teacher: Somebody’s stolen the school telescope. It’s from nineteen fifty-seven. The children saw the sputnik through it. | Украли школьный телескоп. Пятьдесят седьмого года. Дети в него спутник видели.
      teacher: One of the traders at the market has it. An older man, in a cap. He thinks it’s for spying on women. | Он у одного торговца на рынке. Пожилой, в кепке. Он думает, это за женщинами подглядывать.`, run: async () => { const L = [['worker', -8, 2], ['drunk', -3, 3.4], ['foreman', 2.4, 4], ['man', 7, 2.6], ['clerk', 11, 4]].map(([k, x, z]) => P(k, 'market', x, z, { code: k === 'foreman' ? 'worker' : k })); const n = await st.find(L, L[2], 'Ask round the market. He’s older, and he’s in a cap.', at('market')); const c = await choose([{ icon: 'cash', title: 'Buy it off him', sub: 'He wants a lot for it. He says it’s got a very long reach.', price: '$60', off: !can(60) }, { icon: 'eye', title: 'Tell him whose it is', sub: 'He’s got grandchildren at that school.' }]); if (c === 0) pay(60); else { const r = await lean(n, { from: 0.42, width: 0.24 }); if (r !== 'ok') { S.usd = Math.max(0, S.usd - 0); await say('worker: Don’t shout! People are looking! Take it! | Не ори! Люди смотрят! Забирай!'); } else await say('worker: From the school? My Katya’s at that school. Take it. | Со школы? У меня Катька в этой школе. Забирай.'); } await st.carry('case', 'Take the telescope back.', ours(), { gently: 3, spilt: 'You can see eleven of everything through it now.' }); await evening(22); await talk(ours(), `
      teacher: Look. There. That’s Saturn. | Смотрите. Вон там. Это Сатурн.
      me: It’s got rings. | У него кольца.
      teacher: They’ve been there the whole time, Konstantin. All through this. | Они всё это время там были, Константин. Всё это время.`); } },
  { id: 'truants', at: 25, title: 'ПРОГУЛ', sub: 'Truants', pay: 0, soul: 0.5, name: 1, open: `
      teacher: I’ve got a lesson, and nobody at it. They’re behind the garages, playing cards for cigarettes. | У меня урок, а на уроке никого. Они за гаражами, в карты на сигареты играют.
      teacher: They won’t listen to me. I wear a pullover. | Меня они не послушают. Я в пуловере.`, run: async () => { const l = [0, 1, 2].map((i) => P('lad', 'garage2', -3 + i * 2, 5 + (i % 2), { code: i ? null : 'lad' })); await go('Find his class. They’re at the garages, in the south.', l[0], 4); out(); await say(`
      lad: Whoa. Are you Krysha? | Ого. Ты Крыша, что ли?
      me: What’s the acceleration of a falling body? | Чему равно ускорение свободного падения?
      lad: What? | Чего?
      me: Nine point eight. I didn’t know that either. Look how I ended up. | Девять и восемь. Я тоже не знал. И вот кем стал.
      lad: You’ve got a jacket and a car. | У тебя куртка и машина.
      me: Get in. | Лезь в машину.`); await st.lead(l[0], 'Take them back to school. On foot or by car.', ours(), { v: 3, r: 6 }); l[1].remove(); l[2].remove(); await talk(ours(), `
      teacher: Sit down, please. Today we’re doing friction. | Садитесь, пожалуйста. Сегодня у нас трение.
      teacher: Konstantin, there’s a place at the back. | Константин, на задней парте есть место.`); } },
  { id: 'exam', at: 29, title: 'ЭКЗАМЕН', sub: 'The exam', pay: 0, soul: 1, open: `
      teacher: A parent’s left an envelope on my desk. His son’s to get a five in physics. | Один родитель оставил мне на столе конверт. Чтобы сыну пятёрку по физике.
      teacher: There’s two years’ salary in it. I’ve been sitting looking at it since lunch. | Там моя зарплата за два года. Я с обеда сижу и смотрю на него.
      teacher: Take it back to him, please. Quickly. | Верните его, пожалуйста. Поскорее.`, run: async () => { const n = P('crimson', 'restaurant', 3, 4, { code: 'man' }); await st.carry('case', 'Take the envelope back. He’s having lunch at the Ural.', n, { r: 3.6 }); const c = await choose([{ icon: 'hand', title: 'Give it all back', sub: 'As you were asked.' }, { icon: 'cash', title: 'Give most of it back', sub: 'Nobody’s counted it.', price: '$90' }]); if (c === 1) { G.gain(90, true); S.soul -= 1.5; } await say(`
      man: Isn’t it enough? How much does he want? | Мало, что ли? Сколько он хочет?
      me: He wants your son to do his homework. | Чтоб твой сын уроки делал.
      man: Is that legal? | А так можно?`); G.hud.page(c ? 'A.L.: “Thank you. He says it was a little light. I said it must have been friction.”' : 'A.L.: “He got a three. He earned it. He’s framed it.”'); } },
  { id: 'boiler', at: 35, title: 'КОЧЕГАР', sub: 'The stoker', pay: 0, soul: 1, open: `
      teacher: The ink’s frozen. The children are writing in gloves. Our stoker has gone for matches. | Чернила замёрзли. Дети в варежках пишут. Кочегар ушёл за спичками.
      teacher: On Monday. | В понедельник.`, run: async () => { const n = P('misha', 'sauna', 5, 5, { code: 'drunk' }); await to('Find the stoker. He likes to be warm.', n, `
      drunk: I’ve got the matches! I’ve just been drying them. | Спички есть! Я их просто сушил.
      me: For four days? | Четыре дня?
      drunk: They were very wet. | Они очень мокрые были.`); await st.lead(n, 'Get him back to the school.', at('flat', 5, 5), { v: 1.8, sway: 0.7, r: 5 }); await black(() => { }); await say(`
      drunk: Watch this. | Гляди.
      teacher: It’s warm! Children, take your hats off! | Тепло! Дети, снимайте шапки!
      drunk: I’m a stoker. I’ve got a diploma in philosophy, but I’m a stoker. | Я кочегар. У меня диплом философа, но я кочегар.`); } },
  { id: 'dawn', at: 53, title: 'ВЫПУСКНОЙ', sub: 'School’s out', pay: 0, soul: 2, name: 1, open: `
      teacher: It’s their last night. They always go to see the sun come up. We’ve always walked. | У них последний вечер. Всегда ходят встречать рассвет. Всегда пешком ходили.
      teacher: But there’s a girl in the class who can’t walk. I thought you might know somebody with a bus. | Но в классе есть девочка, которая не ходит. Я подумал, вдруг у вас есть знакомый с автобусом.`, run: async () => { await black(() => { S.hour = 3.6; }); const b = st.parkAt('bus', at('flat', 14, 17), 1.57, '#DAD3BD'), q = ['girl', 'lad', 'girl', 'lad', 'girl'].map((k, i) => P(k, 'flat', 1 + i * 1.5, 7 + (i % 2), { code: null })); todo('Get the bus.', b); await st.aboard(b); const p = at('flat', 4, 12); todo('Pull up outside the school.', p); await until(() => { st.steer(b, p); if (b.hp <= 0) flop('The bus is on its side, and there’s no other bus.'); return G.car === b && st.near(p, 17) && Math.hypot(b.vx, b.vz) < 1.5; }); for (const n of q) { n.remove(); snd.play('step'); await wait(0.15); } const w = at('cafe', -30, -20); todo('Drive them to the pond in the park, before the sun’s up.', w); st.soon(3, () => chat(`
      girl: Can you put the radio on? | А радио можно?
      lad: Can you drive in a circle? | А кругами можно?
      me: No. Yes. Hold on. | Нет. Да. Держитесь.`)); await until(() => { st.steer(b, w); if (b.hp <= 0) flop('The bus is on its side, and the sun came up without anybody.'); return G.car === b && st.near(w, 26) && Math.hypot(b.vx, b.vz) < 1.5; }); out(); S.hour = 4.9; const L = ['teacher', 'girl', 'lad', 'girl', 'lad'].map((k, i) => cast(k, { x: G.you.x + 2 + i * 1.3, z: G.you.z + 2 + (i % 2), face: 1.2 }, { code: i > 2 ? null : k })); L.forEach((n) => (n.watch = false)); await wait(1); await say(`
      teacher: Eight minutes ago it set off. And it’s only just got here. | Восемь минут назад он вылетел. И только сейчас долетел.
      girl: Who, sir? | Кто, Аркадий Львович?
      teacher: The light. | Свет.`); await wait(2); await say(`
      teacher: You’d have made a decent physicist, Konstantin. You ask why. | Из вас бы вышел неплохой физик, Константин. Вы спрашиваете «почему».`); } },
] };

export const GYM = { code: 'vovka', name: 'Vovka', spot: ['gym', -5, 5], need: () => S.job > G.story.index('gym'), jobs: [
  { id: 'plates', at: 2, title: 'БЛИНЫ', sub: 'The weights', pay: 0, name: 1, open: `
      vovka: They’ve nicked the weights! For scrap! A van, just now! Tolik’s going to cry! | Блины украли! На металлолом! Фургон, только что! Толик плакать будет!`, run: async () => { const c = st.drives('van', [[3, 1], [4, 1], [5, 1], [5, 2], [4, 2], [4, 3], [3, 3]], 11, '#7C8A76'); c.ai.plan = null; await st.ram(c, 'Stop the van with Tolik’s weights in it.', 'The van'); const n = cast('worker', { x: c.x + Math.cos(c.face) * 1.8, z: c.z - Math.sin(c.face) * 1.8 }); await to('Talk to the driver.', n, `
      worker: They told me it was scrap! It’s heavy, it’s round, it’s rusty! | Мне сказали, лом! Тяжёлое, круглое, ржавое!
      me: That’s the national team. | Это сборная страны.`); free(n); await st.fetch1(c, 'The weights are in the back. Get in the van.', at('gym', 0, 7), 'Take the weights back to the gym.', { r: 10, fit: 0 }); await say(`
      vovka: They’re all there! Even the wonky one! | Все на месте! Даже кривой!
      vovka: Tolik calls it Boris. | Толик его Борисом зовёт.`); } },
  { id: 'eggs', at: 4, title: 'ЯЙЦА', sub: 'Ninety eggs', pay: 5, open: `
      vovka: Tolik says a man needs ninety eggs a week. | Толик говорит, мужику девяносто яиц в неделю надо.
      vovka: There’s an auntie at the station who’s got them. You can’t post eggs. We tried. | На вокзале тётка продаёт. По почте яйца нельзя. Мы пробовали.`, run: async () => { const n = P('lyuda', 'station', -5, 5); await to('Get the eggs.', n, `
      lyuda: Ninety? Are you having a wedding? | Девяносто? Свадьба, что ли?
      me: Breakfast. | Завтрак.`); await st.carry('case', 'Get the eggs to the gym. You can break a few. You can’t break all of them.', at('gym', 0, 1), { gently: 4, spilt: 'It’s an omelette. It’s an omelette with a car in it.' }); await say(`
      vovka: Eighty-one, eighty-two. Where are the rest? | Восемьдесят один, восемьдесят два. А остальные где?
      me: On the ring road. | На кольцевой.`); } },
  { id: 'lost', at: 9, title: 'ШЕСТЁРКА', sub: 'The errand boy', pay: 0, soul: 1, name: 2, open: `
      vovka: Seryoga’s stopped coming. He’s running errands for the Centre now. He’s got a pager. He’s fifteen. | Серёга ходить перестал. Он теперь у Центра на побегушках. У него пейджер. Ему пятнадцать.
      vovka: He hits harder than I do. Can you get him back? | Он бьёт сильнее меня. Можешь его вернуть?`, run: async () => { const s = P('lad', 'casino', 5, 5), l = gang(at('casino', 8, 6), 2, { stand: true, looks: ['rival'], hp: 50 }); await go('Seryoga’s outside the casino.', s, 3.6); out(); await say(`
      lad: I can’t. They gave me a pager. | Я не могу. Мне пейджер дали.
      rival: The lad works. Leave him alone. | Пацан при деле. Отвали.`); loose(l); s.team = 'civ'; await beaten(l, 'Have a word with his managers.'); await st.lead(s, 'Take Seryoga back to the gym.', at('gym', 0, 3), { v: 3.2, r: 5 }); await say(`
      lad: What do I do with the pager? | А пейджер куда?
      vovka: Give it to Tolik. He wants to know what time it is. | Толику отдай. Он всё время спрашивает, который час.`); } },
  { id: 'sparring', at: 14, title: 'СПАРРИНГ', sub: 'Sparring', pay: 0, name: 1, open: `
      vovka: There’s a bloke who’s come from Chelyabinsk. He’s beaten everybody. He’s beaten the bag, it’s on the floor. | Тут мужик из Челябинска приехал. Всех положил. Он и грушу положил, на полу лежит.
      vovka: He says, is there anybody in this town at all? | Говорит: есть кто живой в этом городе?`, run: async () => { const b = P('worker', 'gym', 5, 6, { code: 'worker' }); await go('He’s outside, warming up.', b, 3.4); await say(`
      worker: No kicking, no biting, and nobody’s mum. | Ногами не бить, не кусаться, мать не трогать.`); b.safe = false; b.team = 'them'; b.mode = 'fight'; b.hp = b.max = 95; b.hit = 9; b.wary = true; for (const n of G.folk) if (n.crew) { n.mode = 'script'; n.script = () => { n.speed = 0; }; now.bin.push({ remove: () => (n.mode = 'follow') }); } G.lawless = true; await beaten([b], 'Put him on the floor. Politely.'); G.lawless = false; S.nerve = Math.min(10, S.nerve + 0.2); S.muscle = Math.min(10, S.muscle + 0.2); await wait(1); b.down = false; b.lie = 0; b.team = 'civ'; b.safe = true; b.mode = 'stand'; b.pose = b.idle = 'idle'; await say(`
      worker: That’s what I came for. | Вот за этим я и ехал.
      worker: Is there anywhere to eat? | А поесть тут где?`); } },
  { id: 'contest', at: 20, title: 'ШТАНГА', sub: 'The bench press', pay: 40, open: `
      vovka: The lads from the depot say they can lift more than us. They’ve brought their own bench. | Депошники говорят, они больше нас жмут. Свою скамейку притащили.
      vovka: Tolik can’t, it wouldn’t be fair. It’s got to be you. | Толику нельзя, нечестно будет. Давай ты.`, run: async () => { await go('Get to the gym.', at('gym'), 3.4); const n = await bench('worker'); if (n >= 5) { up(1); await say(`
      vovka: That’s more than theirs! That’s more than all of theirs! | Больше, чем у них! Больше, чем у них у всех!`); } else flop(`${n} out of 8. They’ve put a flag up.`); } },
  { id: 'lights', at: 26, title: 'СВЕТ', sub: 'The lights', pay: 0, soul: 0.5, name: 1, open: `
      vovka: They’ve cut us off! We’re lifting in the dark! Somebody’s dropped Boris on Seryoga! | Нам свет отрубили! В темноте жмём! Борис на Серёгу упал!
      vovka: You’ve got to get three stamps. The town hall, the bank, and the town hall again. | Надо три печати. Горсовет, банк, и опять горсовет.`, run: async () => { st.limit(210, 'It’s gone five. In there it’s always just gone five.'); const a = P('clerk', 'town', 2, 2), b = P('woman', 'bank', 1.6, 2); await go('The first stamp’s at the town hall.', a, 3.4); out(); await say('clerk: This needs a stamp from the bank to say that it needs a stamp from us. | Тут нужна печать из банка о том, что нужна печать от нас.'); await go('The bank.', b, 3.4); out(); await say('woman: And who’s going to sign for the stamp? | А за печать кто распишется?'); snd.play('clank'); await go('The town hall again. Hurry!', a, 3.4); st.noLimit(); out(); await say(`
      clerk: You came back. Nobody comes back. | Вы вернулись. Никто не возвращается.
      clerk: I’ll have to stamp it now. I’ve only got one stamp. I’ve been so frightened of losing it. | Придётся штамповать. У меня одна печать. Я так боялся её потерять.`); snd.play('clank'); await go('Go and see if it’s worked.', ours(), 4); await say(`
      vovka: We’ve got light! | Есть свет!
      vovka: It’s a lot dirtier in here than we thought. | Тут, оказывается, грязища.`); } },
  { id: 'firstbout', at: 31, title: 'ПЕРВЫЙ БОЙ', sub: 'The first bout', pay: 0, soul: 1, name: 2, open: `
      vovka: It’s the regional today. I’m on at four. I’ve been sick twice. | Сегодня областные. Я в четыре выхожу. Меня уже два раза стошнило.
      vovka: Can you take us? Tolik says if I walk there I’ll keep walking. | Отвезёшь? Толик говорит, если пешком, я мимо пройду.`, run: async () => { const v = P('vovka', 'gym', -1, 6), s = P('lad', 'gym', 0.6, 6.4); await st.ride([v, s], 'The hall’s next to the cinema, on Centre Square.', at('restaurant', 0, 6), { r: 13, secs: 130, late: 'They’ve called his name twice, and he wasn’t there.', pickup: 'Tell the boys to get in.', chat: `
      vovka: What if I lose? | А если проиграю?
      me: Then you’ll know what it’s like. | Будешь знать, как это.
      vovka: What’s it like? | И как это?
      me: It’s like winning, but quieter. | Как выиграть, только тише.` }); await black(() => { snd.play('bell'); }); await say(`
      vovka: I lost. | Я проиграл.
      vovka: On points! In the third! I hit him, Kostya! I hit him right on the nose! | По очкам! В третьем! Я ему попал, Костя! Прямо в нос!
      me: How do you feel? | Ну и как?
      vovka: Loud. | Громко.`); } },
  { id: 'medal', at: 58, title: 'МЕДАЛЬ', sub: 'Tolik’s medal', pay: 0, soul: 2, name: 1, open: `
      vovka: Don’t tell Tolik I said. He sold his medal. The Soviet one, the only one. | Ты только Толику не говори. Он медаль продал. Союзную, единственную.
      vovka: We had a whip-round. We’ve got eleven dollars and a watch. | Мы скинулись. Одиннадцать долларов и часы.
      vovka: The man at the exchange has got it. He uses it for a paperweight. | Она у менялы. Он ею бумажки придавливает.`, run: async () => { const n = P('changer', 'exchange', 3, 1); await go('Go and see the man at the exchange.', n, 3.4); out(); await say(`
      changer: It’s an antique. Three hundred. | Это антиквариат. Триста.
      me: It’s Tolik’s. | Это Толика.
      changer: It’s a market economy. | У нас рыночная экономика.`); const c = await choose([{ icon: 'cash', title: 'Pay him', sub: 'The boys’ eleven dollars, and the rest from you.', price: '$289', off: !can(289) }, { icon: 'eye', title: 'Talk about the market economy', sub: 'Supply, demand, and windows.' }]); if (c === 0) pay(289); else { const r = await lean(n, { from: 0.58, width: 0.17 }); if (r !== 'ok') { const l = gang(at('exchange', 0, 6), 3, { bat: 1, hp: 52 }); await say('changer: Security! | Охрана!'); await beaten(l, 'Security.'); } await say('changer: Take it. It didn’t even hold the paper down. | Забирай. Всё равно бумагу не держит.'); } await go('Take it to the gym.', at('gym', 0, 1), 3.4); out(); mate('tolik'); await say(`
      tolik: Where did you get this? | Откуда это?
      vovka: You dropped it. | Вы уронили.
      tolik: I didn’t drop it. | Я не ронял.
      me: It’s heavy, Tolik. It could happen to anybody. | Она тяжёлая, Толь. С каждым бывает.
      tolik: Yes. It is heavy. | Да. Тяжёлая.`); } },
] };

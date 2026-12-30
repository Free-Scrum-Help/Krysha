// The main story, 1993 and 1994: money, roses, a factory, and the worst day.
import { S, can, pay, rnd, pick, far } from './state.js';
import { crewNpc } from './crowd.js';
import { ownerOf, up } from './trade.js';
import { toasts } from './games.js';
import { leave } from './player.js';
import * as st from './stage.js';
import { hunted, roam, run as drive } from './road.js';
import * as input from './input.js';
import * as snd from './sound.js';
import * as radio from './radio.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, talk, choose, mate, lean, Fail, flop } from './stage.js';
let G; export const init = (g) => (G = g);

export const ACT2 = [
  { id: 'debtor', at: 14, where: 'exchange', hint: 'The man at the <b>exchange</b> has got a job.', title: 'ДОЛЖНИК', sub: 'The debtor', run: async () => {
    const b = ownerOf('exchange') || cast('changer', at('exchange', 1.5, 0)); await go('The man at the exchange wants something collected.', at('exchange'), 3);
    await talk(b, `
      changer: I lent a man two thousand dollars. For televisions. He said a month. | Я одному две тысячи долларов дал. На телевизоры. Он сказал, на месяц.
      changer: That was in the summer. Now he crosses the road when he sees me. | Это летом было. Теперь он от меня на другую сторону переходит.
      changer: Get it back, and half of it’s yours. That’s the usual, isn’t it? | Верни, и половина твоя. Так ведь принято?
      changer: That’s him there, in the Devyatka! He’s seen us! | Да вон же он, в девятке! Он нас увидел!`);
    let c = G.garage.make('devyatka', -96.3, 30, Math.PI, '#8E9296'); c.ai = { mood: 17, wait: 0 }; c.held = true; c.lent = true; G.garage.route(c, [2, 3], [2, 2]); c.vz = -10; now.bin.push({ remove: () => { c.lent = false; c.held = false; } });
    await st.leg(async (n) => { if (n) { if (!c.gone) G.garage.remove(c); c = st.drives('devyatka', roam(at('exchange'), 3), 15, '#8E9296'); } await st.ram(c, 'Catch him. Ram his car until it stops.'); }); const o = cast('teacher', { x: c.x + Math.cos(c.face) * 1.7, z: c.z - Math.sin(c.face) * 1.7 }); o.pose = 'scared'; await go('He’s got out. Talk to him.', o, 3.2);
    await talk(o, `
      teacher: Please. Not the face, I’ve got lessons on Monday. | Прошу вас. Только не по лицу, у меня в понедельник уроки.
      me: Lessons? | Какие уроки?
      teacher: I teach physics. Fourteen years. They haven’t paid us for half a year. | Я физику преподаю. Четырнадцать лет. Нам полгода не платят.
      teacher: So I bought forty televisions. And when I opened the boxes, there were bricks in them. Forty boxes of bricks. | Вот я и купил сорок телевизоров. Открываю коробки, а там кирпичи. Сорок коробок кирпичей.
      teacher: I weighed one, you know. It weighed exactly right. I was quite impressed. | Я одну взвесил, знаете ли. Вес точно сошёлся. Меня это даже восхитило.`);
    const d = await choose([{ icon: 'car', title: 'Take his car', sub: 'It covers most of it. It’s all he’s got.', price: '$1,000' }, { icon: 'hand', title: 'Give him more time', sub: 'You’ll have to tell the exchange he’s paid, and pay it yourself.', price: '−$400', off: !can(400) }, { icon: 'eye', title: 'Ask who sold him the bricks', sub: 'It’s further to go. But that’s where the money is.', price: '$1,000' }]); o.pose = 'idle';
    const book = async () => { S.flags.teacher = true; await say(`
        teacher: Why would you do that? | Зачем вы это делаете?
        me: I got two out of five in physics. I’d like to put that right. | У меня по физике двойка. Хочу исправить.
        me: And I’ve got a notebook full of numbers. | И тетрадка есть, с цифрами.
        teacher: Four hundred tonnes of copper in two years. And letters in the margin. V, P. Does that mean anything to you? | Четыреста тонн меди за два года. И буквы на полях. В, П. Вам это что-нибудь говорит?
        me: Yes. | Да.`); S.flags.vp = true; st.clue('letters'); };
    if (d === 0) { G.gain(1000, true); S.soul -= 1; up(4); await say('me: I’m taking the car. | Машину я забираю.\nteacher: Can I get the exercise books out of the back? | Можно я только тетради из багажника заберу?'); st.walkOff(o, 0.6, 0.8, 1.5); return; } if (d === 1) { pay(400); S.soul += 2; up(1); await say('me: Take your time. I’ll pay him back myself. | Не торопитесь. Я сам ему отдам.'); await book(); st.walkOff(o, 0.6, 0.8, 1.5); return; }
    await say(`
        me: Who sold you the bricks? | Кто вам продал эти кирпичи?
        teacher: A man with a gold tooth, behind the works. He gave me a receipt. It’s a very good receipt. | Человек с золотым зубом, за заводом. Он мне квитанцию дал. Очень хорошая квитанция.
        me: Has he got any more bricks? | А кирпичи у него ещё есть?
        teacher: He had a whole wall. | У него их целая стена.`); free(o); G.after(20, () => o.remove());
    const w = at('waste2'), men = gang({ x: w.x, z: w.z, face: 0 }, 3, { stand: true, hp: 48, bat: 1 }); men.forEach((n) => { n.safe = true; n.watch = false; }); st.know('rival', men[0]); await go('Go and see the man with the gold tooth. He’s on the waste ground behind the works.', w, 9); if (G.car) leave(true); await say(`
        rival: Televisions? All sold out, chief. | Телевизоры? Всё, командир, разобрали.
        me: I’ve come to return some. Forty of them. | Я вернуть. Сорок штук.
        rival: We don’t do returns. | Возврата не принимаем.`);
    let V = st.drives('van', roam(w, 4), 15, '#5E7FA0'); men.forEach((n) => (n.safe = false)); loose(men); await beaten(men, 'They don’t do returns. Explain it to them.'); await wait(0.6); mate('lyokha'); await say('lyokha: Kostya, the one with the tooth! He’s off in the van, and he’s got the cash box! | Костян, с зубом-то! В фургоне уходит, и касса у него!');
    await st.leg(async (n) => { if (n) V = st.drives('van', roam(w, 4), 15, '#5E7FA0'); const esc = hunted(() => G.car, null, 1, { v: 20 }); await st.ram(V, 'He’s got everybody’s money in that van. Stop him.', 'The van'); esc(); }); const T = cast('changer', { x: V.x + Math.cos(V.face) * 1.8, z: V.z - Math.sin(V.face) * 1.8 }, { look: 'rival', code: 'worker' }); T.pose = T.idle = 'scared'; await go('He’s got out. Talk to him about bricks.', T, 3.2);
    await talk(T, `
        worker: They’re good bricks! They’re fired bricks! You could build a sauna! | Кирпич-то хороший! Обожжённый! Баню можно сложить!
        me: The money. | Деньги.
        worker: Two thousand. That’s his. And don’t touch the tooth. | Две тысячи. Это его. Только зуб не трогайте.`); st.walkOff(T, 1, 0.4, 3); G.gain(1000, true); S.soul += 2.5; S.nerve += 0.3; up(7);
    const b2 = ownerOf('exchange') || cast('changer', at('exchange', 1.5, 0)), o2 = cast('teacher', at('exchange', 3.2, 1.4)); await go('Take the man at the exchange his half.', b2, 3.4); if (G.car) leave(true); await say(`
        changer: All of it? In one day? And where’s his car? | Всё? За один день? А машина его где?
        me: He needs it. He’s got lessons on Monday. | Она ему нужна. У него в понедельник уроки.`); await talk(o2, `
        teacher: I weighed the envelope. It’s exactly right again. | Я конверт взвесил. Опять сошлось.`); await book(); st.walkOff(o2, 0.6, 0.8, 1.5); } },

  { id: 'roses', at: 17, where: 'flowers', hint: 'Lyokha’s hiding behind a tree near the <b>flower stall</b>.', title: 'СТО ОДНА РОЗА', sub: 'A hundred and one roses', run: async () => {
    const L = mate('lyokha'), V = ownerOf('flowers'); L.guarding = null; if (V) V.safe = true; await go('Find out what Lyokha’s hiding from.', at('flowers', 0, 6), 4); if (G.car) leave(true);
    await talk(L, `
      lyokha: Don’t look! Don’t look over there. | Не смотри! Туда не смотри.
      me: At Sveta? You’ve been coming here for a year. | На Свету? Ты сюда год ходишь.
      lyokha: She thinks I come for the envelope. | Она думает, я за конвертом.
      lyokha: I’m going to give her a hundred and one roses. Like in the song. Only she’s got forty, and I can’t buy them off her, can I? | Я ей сто одну розу подарю. Как в песне. Только у неё самой сорок штук, а у неё же покупать нельзя!
      lyokha: She shuts at six. Kostya, I’m sweating. | Она в шесть закрывается. Костян, я весь мокрый.`);
    S.hour = 16.5; const A = cast('lyuda', at('market', 3.6, 1.5)), W = cast('clerk', at('restaurant', -2.4, 0.8)); st.limit(170, 'She’s shut the stall and gone home. Lyokha’s sitting on the kerb.');
    st.soon(9, () => chat(`
      lyokha: What do I say? Do I say something, or do I just hold them? | А чего говорить? Говорить надо, или просто держать?
      me: Say good evening. | Скажи: добрый вечер.
      lyokha: Good evening. Good evening. God, it sounds like the news. | Добрый вечер. Добрый вечер. Тьфу ты, как программа «Время».`, 1.4));
    await go('Get roses at the market, before six.', A, 4); if (G.car) leave(true); await say(`
      lyuda: How many? Has somebody died? | Сколько? У вас умер кто?
      lyokha: Not yet. | Пока нет.
      lyuda: It’s an even number for a funeral and an odd one for a wedding. Take fifty-one, you look terrible. | На похороны чётное, на свадьбу нечётное. Берите пятьдесят одну, на вас лица нет.`);
    G.you.play('give', 0.8); snd.play('cash'); G.you.hold('roses'); await go('Fifty more. There’s a vase in the window of the Restaurant Ural.', W, 4); if (G.car) leave(true); await say(`
      clerk: Those are for the tables. | Это на столы.
      me: How much are the tables? | А столы почём?
      clerk: Take the roses. Please. Only not in your teeth. | Берите розы. Ради бога. Только не в зубах.`);
    G.you.play('give', 0.8); snd.play('cash'); await go('A hundred and one. Back to Sveta before she shuts!', at('flowers', 0, 3), 5); if (G.car) leave(true); st.noLimit(); G.arm(); const v = st.who('sveta') || cast('sveta', at('flowers', 1.5, -0.5)); const l = mate('lyokha'); if (l.inCar) st.outOf(l); l.hold('roses'); l.x = v.x + Math.sin(v.face) * 1.7; l.z = v.z + Math.cos(v.face) * 1.7; G.city.push(l, 0.4); l.face = v.face + Math.PI; l.mode = 'script'; l.script = () => { l.speed = 0; if (!l.act) l.play('give', 9); l.act.t = 4.4; }; now.bin.push({ remove: () => { l.act = null; l.hold(null); l.mode = 'follow'; } });
    G.cutting = true; G.hud.hide(true); { const a = v.face + 1.35, mx = (v.x + l.x) / 2, mz = (v.z + l.z) / 2, k = G.city.ray(mx, 1.6, mz, mx + Math.sin(a) * 3.2, 1.6, mz + Math.cos(a) * 3.2) > 0.9 ? 1 : -1, b = v.face + 1.35 * k; st.shot(mx + Math.sin(b) * 3, 1.65, mz + Math.cos(b) * 3, mx, 1.45, mz, 40); }
    try { await say(`
      lyokha: Good evening. This is the news. | Добрый вечер. В эфире новости.
      sveta: A hundred and one. Forty of these are mine. You bought them this morning through a little boy. | Сто одна. Сорок из них мои. Ты их утром через пацана купил.
      lyokha: They were the best ones. | Они самые лучшие были.
      sveta: What do you actually do, Lyokha? | Лёш, а чем ты вообще занимаешься?
      lyokha: I drive. Badly. | Вожу. Плохо.
      sveta: I know. I’ve seen you park. | Знаю. Видела, как ты паркуешься.
      sveta: I finish at six. | Я в шесть заканчиваю.`); } finally { G.shot = null; G.cutting = false; G.hud.hide(false); }
    S.soul += 1; S.flags.roses = true; up(1); G.hud.card('СВЕТА', 'She said yes to the pictures. He’s forgotten which one.', 4); } },

  { id: 'jacket', at: 20, where: 'gum', hint: 'Tolik’s outside the <b>department store</b>, looking at the window.', title: 'МАЛИНОВЫЙ ПИДЖАК', sub: 'The crimson jacket', run: async () => {
    mate('tolik'); await say('tolik: We’ve been asked to the Ural. Everybody’ll be there. You can’t go like that. | Нас в «Урал» позвали. Там все будут. В таком виде нельзя.');
    if (S.jacket !== 'crimson') { todo('Buy a crimson jacket at the department store.', at('gum')); await until(() => S.jacket === 'crimson'); mate('tolik'); await say(`
      tolik: You look like a sofa. | Ты на диван похож.
      me: It cost three hundred dollars. | Триста долларов стоил.
      tolik: It’s a very good sofa. | Очень хороший диван.`); }
    const r = at('restaurant'), g1 = cast('crimson', at('restaurant', -2, 0.6), { code: 'man' }), g2 = cast('crimson', at('restaurant', 2, 0.6), { code: 'worker' }), g3 = cast('crimson', at('restaurant', 3.2, 1.6), { code: null }); [g1, g2, g3].forEach((g) => (g.idle = g.pose = 'arms')); await go('Go to the Restaurant Ural.', r, 3);
    await say(`
      man: Nice jacket. | Хороший пиджак.
      me: You too. | И у тебя.
      worker: Thank you. | Спасибо.`);
    const under = S.flags.under, n = await toasts({ guests: ['palych', 'tolik', 'lyokha', 'crimson'], n: 5, lines: [[0, 'palych: To those who made it to the table. | За тех, кто дошёл до стола.'], [2, 'lyokha: To Zina’s kiosk! | За Зинин ларёк!'], [1, 'tolik: To sofas. | За диваны.'], [3, 'man: To the dollar! God keep it! | За доллар! Дай бог ему здоровья!'], [0, under ? 'palych: And to young Kostya, who pays on time. | И за Костю, который платит вовремя.' : 'palych: And to young Kostya, who still hasn’t learned. | И за Костю, который так ничему и не научился.']] }); if (now.stop) throw new Fail(); S.nerve += 0.3 + n * 0.05; up(6);
    const P = cast('palych', at('restaurant', 0, 1.4)); await talk(P, `
      palych: Come outside a minute. It’s all smoke in there. | Выйдем на минутку. Накурено там.
      me: You said you knew my father. | Вы говорили, что отца моего знали.
      palych: Everybody knew him. He was the only man in that factory you couldn’t buy a drink. A stubborn man. I respected him. | Его все знали. Единственный на заводе, кому нельзя было налить. Упрямый был. Я его уважал.
      palych: They’re selling the factory next year. The whole thing, for bits of paper. | На будущий год завод продавать будут. Весь целиком, за бумажки.
      palych: Whoever’s standing at the gates that day will own nine thousand jobs. Think about where you’re going to stand. | Кто в тот день у ворот стоять будет, у того и девять тысяч рабочих мест. Подумай, где ты встанешь.`); free(P); G.after(12, () => P.remove()); } },

  { id: 'factory', at: 28, where: 'works', hint: 'Something’s happening at the <b>factory gates</b>.', title: 'ЗАВОД', sub: 'The factory gates', run: async () => {
    const p = at('works'), w = [['worker', -3, -3], ['worker', -1.4, -3.6], ['foreman', 0.6, -3.4], ['worker', 2.4, -3.2], ['babushka', 3.8, -3.8]].map(([l, x, z]) => cast(l, at('works', x, z))), D = cast('director', at('works', -5, 2)), F = w[2]; F.idle = 'arms'; await go('Everybody’s at the factory gates.', p, 5); if (G.car) leave(true);
    await talk(F, `
      foreman: You came. Good. They’re selling us today. | Пришёл. Хорошо. Продают нас сегодня.
      foreman: We’ve all put our vouchers in together. It’s enough to buy the place. The papers are upstairs, and the meeting’s at noon. | Мы ваучеры в одну кучу сложили. Хватает, чтоб завод выкупить. Бумаги наверху, собрание в полдень.
      foreman: And the director’s hired forty lads to make sure we don’t get up the stairs. | А директор сорок лбов нанял, чтоб мы по лестнице не поднялись.`);
    await talk(D, `
      director: Young man! A word. I’m the director. | Молодой человек! На пару слов. Я директор.
      director: Those people will run it into the ground in a year. I’ve got a buyer who’ll pay in dollars. For the metal. | Эти люди его за год угробят. А у меня покупатель, за доллары берёт. На металл.
      director: Six thousand of them are for you, if you go home and have your lunch. | Шесть тысяч из них ваши. Идите домой, пообедайте.`);
    const c = await choose([{ icon: 'fist', title: 'Stand with the workers', sub: 'There are six of them on the way, and there’s no money in it.' }, { icon: 'cash', title: 'Go and have your lunch', sub: 'It’s only a factory. It’s shutting anyway.', price: '$6,000' }]);
    if (c === 1) { S.flags.factory = 'sold'; S.soul -= 3; G.gain(6000, true); up(4); await say(`
        director: A pleasure. You’ve got a future. | Приятно иметь дело. У вас большое будущее.
        foreman: Your dad would’ve crossed the road. | Отец бы твой на другую сторону перешёл.`); w.forEach((n) => { free(n); n.mode = 'flee'; n.from = p; n.fright = 3; });
    } else { await say(`
        me: I’ve already eaten. | Я уже поел.
        director: Your father stood there as well! Ask Viktor Palych how that finished! | Ваш отец тут тоже стоял! Спросите у Виктора Палыча, чем кончилось!`); S.flags.vp = true; D.mode = 'flee'; D.from = G.you; D.fright = 9; free(D); w.slice(0, 4).forEach((n) => { n.team = 'crew'; n.safe = false; n.mode = 'fight'; n.hp = 80; n.sees = 20; });
      const lads = [0, 1, 2, 3, 4, 5].map((i) => foe(i % 3 ? 'lad' : 'rival', at('works', -7 + i * 2.8, 13 + (i % 2) * 2), { hp: 60, hit: 8.5, wary: i % 3 === 0, sees: 40 })); lads[0].hold('bat'); lads[3].hold('bat'); await beaten(lads, 'Hold the gates.'); await wait(1); w.forEach((n) => { if (!n.down) { n.team = 'civ'; n.safe = true; n.mode = 'stand'; n.pose = 'idle'; } }); S.flags.factory = 'workers'; S.soul += 4; up(9);
      const F2 = F.down || F.gone ? cast('foreman', at('works', 0.6, -2.4)) : F; await talk(F2, `
        foreman: They’ve all signed. It’s ours, as soon as the bank’s stamped it and the town hall’s stamped the stamp. Before noon. | Все подписали. Наше будет, как только банк печать поставит, а потом мэрия на печать печать. До полудня.
        me: What’s the time now? | А сейчас сколько?
        foreman: Twenty to. | Без двадцати.`); S.hour = 11.4; await st.leg(async () => { const B = cast('clerk', at('bank', 1.6, 1.4)), H = cast('clerk', at('town', 1.4, 0), { code: null }); let tails = hunted(() => G.car, null, 2, { kind: ['bumer', 'devyatka'], v: 21, gap: 9, pin: true }); st.limit(140, 'It’s five past twelve. The director’s cousin has got the building, and Stepanych has got the paper.'); const F3 = mate('lyokha'); void F3; st.soon(8, () => chat(`
        lyokha: What’s in the folder? | Чего в папке?
        me: Nine thousand signatures. | Девять тысяч подписей.
        lyokha: One of them’s just a cross. | Тут вместо одной просто крестик.
        me: That’s old Savelich’s brother. It counts. | Это брат Савелича. Считается.`, 1)); await st.carry('case', 'Get the papers stamped at the bank. The director’s lads know you’ve got them.', B, { r: 4 }); await say(`
        clerk: Is this urgent? | Это срочно?
        me: Can you hear that horn? | Слышите, сигналят?
        clerk: There. Stamped. Out the back way, please. | Всё. Печать. Через чёрный ход, пожалуйста.`); await st.carry('case', 'Now the town hall. Before noon.', H, { r: 4 }); st.noLimit(); tails(); await say(`
        me: Dinner break? | Обед?
        clerk: In four minutes. Give it here. My mother’s on page two. | Через четыре минуты. Давайте. У меня мама на второй странице.`); }); snd.play('good'); const F4 = cast('foreman', at('town', -1.8, 4)); await go('Stepanych has come on the tram.', F4, 3.4); await say('foreman: It’s ours! For what it’s worth. It’s ours! | Наш! Какой уж есть, а наш!'); G.gain(200); G.hud.card('НАШ ЗАВОД', 'They’ll make saucepans, and they’ll pay each other in money', 4); w.forEach(free); } } },

  { id: 'fund', at: 30, where: 'home', hint: 'Mum’s not answering the phone. Go <b>home</b>.', title: 'ЧУДО-ФОНД', sub: 'The Wonder Fund', run: async () => {
    const V = cast('klava', at('home', 1.2, 0.8)); await go('Find out where Mum is.', V, 3); await talk(V, `
      klava: She’s in the queue, Kostya. The whole building’s in the queue. It’s shut, and they’re all standing there. | В очереди она, Костя. Весь дом в очереди. Он закрыт, а они стоят.
      me: What queue? | В какой очереди?
      klava: The Wonder Fund! It was doubling every month. It was on the television, between the serial and the weather. | В «Чудо-фонд»! Каждый месяц вдвое! По телевизору показывали, между сериалом и погодой.`);
    const p = at('wonder', 0, 3), M = cast('mum', { x: p.x - 1.4, z: p.z, face: Math.PI }), Q = ['babushka', 'worker', 'woman', 'clerk', 'babushka', 'man'].map((l, i) => cast(l, at('wonder', -3 + i * 1.5, 1.4 + (i % 2)))); [M, ...Q].forEach((n) => (n.watch = false)); await go('Get to the Wonder Fund.', p, 5); if (G.car) leave(true);
    await talk(M, `
      mum: Don’t shout, Kostya. | Не кричи, Костя.
      me: How much? | Сколько?
      mum: All of it. What you gave me, and the boots. I wanted to buy you a flat. | Всё. Что ты давал, и те, что на сапоги. Я тебе квартиру купить хотела.
      mum: There’s a van round the back. They’re carrying bags out. I didn’t like to say anything. | Там сзади фургон. Мешки носят. Я уж не стала ничего говорить.`);
    let c; await st.leg(async () => { c = st.drives('van', roam(at('wonder'), 5), 15, '#5E7FA0'); const esc = hunted(() => G.car, null, 2, { kind: 'devyatka', v: 20, gap: 10, pin: true }); await st.ram(c, 'That’s the van! Get a car and stop it. Mind his friends.', 'The van'); esc(); }); const o = cast('clerk', { x: c.x + Math.cos(c.face) * 1.8, z: c.z - Math.sin(c.face) * 1.8 }, { look: 'director' }); o.pose = 'scared'; await go('See what’s in the van.', o, 3.4);
    await talk(o, `
      clerk: It’s all legal! Read the back of the certificate. It says it isn’t anything. | Всё по закону! Почитайте на обороте билета. Там написано, что он ничего не стоит.
      me: How much is in the bags? | Сколько в мешках?
      clerk: I stopped counting. You weigh it. | Я уж не считаю. Мы взвешиваем.`);
    const d = await choose([{ icon: 'hand', title: 'Drive it back to the queue', sub: 'Everybody gets back what they put in, more or less.' }, { icon: 'jacket', title: 'Take out what’s Mum’s', sub: 'You can’t look after the whole town.', price: '$700' }, { icon: 'cash', title: 'Keep the lot', sub: 'They’ve already lost it. It just doesn’t know who to.', price: '$4,000' }]); free(o); o.mode = 'flee'; o.from = G.you; o.fright = 9;
    if (d === 0) { await st.fetch1(c, 'Get in the van.', at('wonder', 0, 11), 'Take the money back to the queue.', { r: 11, fit: 0 }); S.soul += 4; S.flags.fund = 'back'; up(8); if (S.pyramid) { G.gain(S.pyramid * 0.5, true); S.pyramid = 0; } Q.forEach((n) => n.play('give', 1.2)); await go('Talk to Mum.', M, 3); await say(`
        babushka: One at a time! One at a time! There’s a list! | По одному! По одному! Список есть!
        mum: You did that in front of everybody. | Ты это при всех сделал.
        me: Is that bad? | Это плохо?
        mum: No. I’ll need a bigger saucepan. They’ll all be coming round. | Нет. Кастрюля побольше нужна. Теперь все в гости придут.`); }
    else { if (d === 1) { G.gain(700, true); S.flags.fund = 'mum'; } else { G.gain(4000, true); S.soul -= 3; S.flags.fund = 'kept'; up(3); } await go('Go back and tell Mum.', M, 3.4); if (G.car) leave(true); await say(d === 1 ? `
        me: Here. That’s yours. | Вот. Это твоё.
        mum: And Klava’s? | А Клавино?
        me: I could only carry yours. | Я только твоё унёс.
        mum: I see. | Понятно.` : `
        me: They’d gone. | Уехали они.
        mum: Well. We were silly. | Ну что ж. Сами дураки.
        mum: You’ve got a thread on your sleeve. From a money bag, is it? | У тебя нитка на рукаве. От инкассаторского мешка, что ли?`); } } },

  { id: 'toast', at: 34, where: 'market', hint: 'Lyokha’s at the <b>market</b>. He says it’s important.', title: 'ТРЕТИЙ ТОСТ', sub: 'The third toast', run: async () => {
    const L = mate('lyokha'); await go('Lyokha wants to show you something at the market.', at('market'), 5); if (G.car) leave(true);
    await talk(L, `
      lyokha: I’m going to ask Sveta to marry me. | Я Свете предложение сделаю.
      lyokha: I bought a ring. Look at it. It’s so small. I was frightened I’d sneeze. | Кольцо купил. Гляди. Маленькое какое. Я чихнуть боялся.
      me: She’ll say yes. | Она согласится.
      lyokha: You think so? You’ll have to do the toasts. You’re good at toasts. | Думаешь? Тосты ты будешь говорить. У тебя хорошо получается.
      lyokha: And listen, that notebook. I showed it to a bloke who knows about metal. Was that all right? | Слушай, а тетрадку ту я одному показал, он в металле понимает. Ничего, что я показал?`);
    if (!S.gun) { S.gun = true; mate('sanya'); await say('sanya: Kostya. Take this, and don’t ask. There’s a car been round the block three times. | Костя. Возьми, и не спрашивай. Одна машина уже третий круг вокруг рынка делает.'); } S.ammo = Math.max(S.ammo, 40); S.weapon = 'gun'; G.arm(); G.lawless = true; snd.play('skid');
    const m = G.city.spots.market, list = [-9, -4, 4, 9].map((x, i) => foe(i % 2 ? 'rival' : 'lad', { x: m.x + x, z: m.z + 24 + (i % 2) * 5 }, { gun: true, hp: 40, hit: 7, sees: 60, cool: 1.5 + i * 0.4 })); G.hud.page(input.touch ? 'Tap the shield to aim, and again to stop. The big button shoots. Slide off it and you’re looking round.' : 'Hold right click to aim, left click to shoot.'); const K = foe('kastet', { x: m.x + 1, z: m.z + 33 }, { code: 'kastet', gun: true, hp: 90, hit: 9, sees: 60, cool: 3 });
    await say('kastet: Kostya! The Centre says hello! You read too much! | Костян! Центр привет передаёт! Читаешь много!'); L.safe = true; await beaten([...list, K], 'It’s Kastet, and they’ve all got guns.'); await wait(1.2); G.lawless = false; S.heat = 0;
    const l = crewNpc('lyokha') || L; l.crew = null; l.team = 'civ'; l.keep = true; l.mode = 'script'; l.script = () => { l.speed = 0; }; now.bin.push(l); st.know('lyokha', l); if (l.inCar) l.inCar = null; const y = G.you; if (far(l.x, l.z, y.x, y.z) > 14) { l.x = y.x + 4; l.z = y.z + 2; G.city.push(l, 0.4); } l.down = true; l.downT = 0; l.lie = 1; S.crew = S.crew.filter((c) => c.id !== 'lyokha'); S.lost.push('lyokha'); aim(l); G.hud.job('Where’s Lyokha?'); await until(() => far(l.x, l.z, y.x, y.z) < 2.6); G.hud.job(''); await wait(0.5);
    await say('lyokha: It’s all right. It doesn’t hurt. | Да нормально. Не больно.'); await say('lyokha: Have you got the ring? I had it in my hand. | Кольцо у тебя? Я его в руке держал.'); await wait(2.4); await say('me: Lyokha? | Лёх?'); await wait(1.5); radio.radio(0); await G.hud.fade(true, 1800); snd.play('bell'); l.remove(); now.bin = now.bin.filter((q) => q !== l); S.hour = 14; G.stone(4, { name: 'АЛЕКСЕЙ', nick: 'Лёха', years: '1971 – 1994', look: 'lyokha' });
    const s = G.city.stones[4], ring = ['sveta', 'tolik', 'sanya', 'zina'].map((k, i) => cast(k, { x: s.x - 2.4 + i * 1.7, z: s.z + 3 + (i % 2) * 0.6, face: Math.PI })); ring.forEach((n) => (n.watch = false)); y.x = s.x + 0.3; y.z = s.z + 2.4; y.face = Math.PI; y.speed = 0; y.hold(null); G.cutting = true; G.hud.hide(true); st.shot(s.x + 3.4, 2.1, s.z + 5.6, s.x, 1.4, s.z, 40); await wait(0.2); await G.hud.fade(false, 1600); await wait(2.2); snd.play('bell');
    await say('sveta: He told everybody it was so small. | Он всем говорил, какое оно маленькое.'); await wait(2.6); await say('tolik: I should have stood in front of him. That’s all I do. I stand there. | Я должен был перед ним встать. Я ж только это и умею. Стоять.'); await wait(3); await G.hud.fade(true, 900); G.shot = null; G.cutting = false; G.hud.hide(false); ring.forEach((n) => n.remove());
    await toasts({ guests: ['sanya', 'tolik', 'zina'], n: 3, silent: true, lines: [[0, 'sanya: To everybody here. | За всех, кто здесь.'], [1, 'tolik: To our mothers. | За матерей.'], [0, 'sanya: The third one’s for Lyokha. | Третий за Лёху.']] }); if (now.stop) throw new Fail(); S.nerve += 0.5; S.soul += 1; const o = at('restaurant', 0, 1); y.x = o.x; y.z = o.z; G.arm(); } },
];

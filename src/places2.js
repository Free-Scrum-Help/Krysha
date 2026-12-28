// The places you look after, part two: the café, the market, the exchange, the bathhouse and the casino.
import { S, takeRoof, can, pay, dollars, far, rnd } from './state.js';
import { up } from './trade.js';
import { leave } from './player.js';
import { own, roam, lads } from './places1.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, talk, choose, black, evening, morning, mate, crewed, lean, know, clue } from './stage.js';
let G; export const init = (g) => (G = g);
const out = () => { if (G.car) leave(true); }, roof = (k, share, mood = 90) => { if (S.roofs[k]?.by !== 'you') { takeRoof(k, 'fair'); if (share) S.roofs[k].share = share; } S.roofs[k].mood = Math.max(S.roofs[k].mood, mood); G.emit('roof', k); };

export const PLACES2 = [
  { id: 'cafe', at: 32, where: 'cafe', hint: 'Lyokha wants you to look at a room, and he won’t say what for. He’s at <b>Café Swallow</b>.', title: 'ШЕСТОЙ СТОЛИК', sub: 'Table six', run: async () => {
    const R = own('cafe', 'rimma'); mate('lyokha'); const p = at('cafe'); st.shove(at('cafe', 0, 5), 6); const m = lads({ ...at('cafe', -4.5, 2.6), face: p.face + 1.2 }, 4, { arc: 0.9, hp: 46, bat: 1 }); m.forEach((n) => { n.watch = false; n.idle = n.pose = 'idle'; n.hold(null); });
    await go('Meet Lyokha at Café Swallow.', R, 3.2);
    await talk(R, `
      lyokha: It’s only a room. With tables in it. For a lot of people. Don’t ask. | Просто зал. Со столами. На много человек. Не спрашивай.
      me: Have you asked her yet? | Ты её-то спросил?
      lyokha: I’m starting with the room. | Я начал с зала.
      rimma: A Saturday, for sixty? It’s free. It’s always free, love. Nobody comes. | Суббота, на шестьдесят? Свободно. У нас всегда свободно, милый. Никто не ходит.
      rimma: They sit at table six. Four of them, all day, over one coffee. People look in, and they go home. | За шестым столиком сидят. Четверо, весь день, на один кофе. Люди заглянут и домой идут.
      me: And who’s your roof? | А крыша у вас кто?
      rimma: They are. That’s what I pay them for. | Так они и есть. За это и плачу.
      lyokha: Kostya, I need this room. And I need it with the windows in. | Костян, мне нужен этот зал. И со стёклами.`);
    const V = cast('vera', at('home', 1.4, 3)), K = cast('klava', at('home', 2.6, 2.6)); await go('You need somebody they can’t hit. Vera and Klava are on the bench at <b>home</b>.', V, 3);
    await talk(V, `
      me: Baba Vera, how many of you are there in the choir? | Баб Вер, сколько вас в хоре?
      vera: Eleven. Twelve, when Klava’s got her teeth in. | Одиннадцать. Двенадцать, когда Клава с зубами.
      klava: Is there cake? | А пирожные будут?
      me: As much as you like. You’ve only got to sing. | Сколько влезет. Только петь надо.
      vera: Sing what? | А что петь?
      me: Everything. | Всё.`);
    await black(() => { out(); V.remove(); K.remove(); const q = at('cafe', 2, 7); st.shove(q, 6); G.you.x = q.x; G.you.z = q.z; G.city.push(G.you, 0.4); for (let i = 0; i < 9; i++) { const b = cast(i === 0 ? 'vera' : i === 1 ? 'klava' : 'babushka', { ...at('cafe', 3.4 + (i % 5) * 0.95, 1.7 + Math.floor(i / 5) * 1.1), face: p.face - 0.9 }, { code: i === 0 ? 'vera' : i === 1 ? 'klava' : null }); b.watch = false; b.pose = b.idle = 'talk'; const off = st.each(() => { b.talkT = 1; if (b.gone) off(); }); } S.hour = Math.max(S.hour, 14); mate('lyokha'); });
    const r = m[0]; r.safe = true; await go('They’ve been singing for two hours. See how table six is getting on.', r, 3.4);
    await talk(r, `
      rival: They’re singing. They’ve got an accordion. One of them’s knitted me a sock. | Они поют. У них баян. Одна мне носок связала.
      lad: They asked me whether my mother knows where I am. | А меня спросили, знает ли мама, где я.
      rival: We don’t get paid for this. Come round the corner, Dyomin. Where they can’t see. | Нам за такое не платят. Пойдём за угол, Дёмин. Где они не видят.`);
    r.safe = false; m.at(-1).hold('bat'); loose(m); await beaten(m, 'Round the corner, then. Mind the choir.'); await wait(1); const R2 = own('cafe', 'rimma'); await go('Tell Rimma that table six is free.', R2, 3.2);
    await talk(R2, `
      rimma: I ran the canteen at the works for twenty years. Your dad always brought sandwiches. He said my cutlets were a state secret. | Я на заводе двадцать лет столовой заведовала. Твой папа бутерброды носил. Говорил, мои котлеты — государственная тайна.
      rimma: That last week he came and asked me for something. The slips for the drivers’ suppers. Four suppers, every Thursday night. And the works had two drivers. | А в ту неделю пришёл, попросил кое-что. Талоны на ужин водителям. Каждый четверг четыре ужина. А водителей на заводе двое.
      me: He was checking his sums. | Он цифры сверял.
      rimma: He said he was taking it all to Moscow. On the Monday. | Сказал, в понедельник везёт всё в Москву.
      me: And on the Thursday he fell. | А в четверг он упал.
      lyokha: Put us down for the nineteenth, Rimma Markovna. She’ll bring her own flowers. | Запишите нас на девятнадцатое, Римма Марковна. Цветы у неё свои.`);
    roof('cafe'); up(5); S.soul += 1; clue('monday'); } },

  { id: 'market', at: 38, where: 'market', hint: 'The traders at the <b>market</b> have sent for you. All of them.', title: 'ЗАКРЫТО', sub: 'Closed for the day', run: async () => {
    const R = own('market', 'raisa'), p = at('market'); await go('Talk to Raisa, at the market.', R, 3);
    await talk(R, `
      raisa: It was your friend who died here. Between the fish and the socks. | Это твой друг у нас погиб. Между рыбой и носками.
      me: Yes. | Мой.
      raisa: Forty of us saw it, and forty of us said we hadn’t. I’ve not slept properly since. | Сорок человек видели. И сорок человек сказали, что не видели. Я с тех пор не сплю толком.
      raisa: The Centre takes a third. On Sunday they said it’s going up to a half. They’ve had expenses. | Центр берёт треть. В воскресенье сказали, теперь половину. Расходы у них.
      raisa: So tomorrow we’re not opening. None of us. That hasn’t happened since Stalin died. | Так вот, завтра мы не откроемся. Никто. Такого не было с тех пор, как Сталин умер.
      me: And what do you want me to do? | А мне что делать?
      raisa: Stand in the gate. We’ll stand behind you. | В воротах встань. А мы за тобой.`);
    await black(() => { S.hour = 9; st.shove(at('market', 0, 8), 12); for (let i = 0; i < 15; i++) { const n = cast(['babushka', 'woman', 'worker', 'babushka', 'man'][i % 5], { ...at('market', (i % 8) * 1.25 - 4.4 + rnd(-0.2, 0.2), -3.4 - Math.floor(i / 8) * 1.3 + rnd(-0.2, 0.2)), face: p.face }, { code: null }); n.idle = n.pose = i % 3 ? 'arms' : 'idle'; if (i % 4 === 2) n.hold('bat'); } });
    await go('It’s morning, and nobody’s opened. Stand in the gate.', at('market', 0, 2), 4); out(); const from = { ...at('market', 0, 17), face: p.face + Math.PI };
    let m = lads(from, 3, { hp: 46 }); await say(`
      rival: What’s this? A holiday? | Это что? Праздник?
      me: Stocktaking. | Учёт.`); loose(m); await beaten(m, 'Hold the gate. <b>1 of 2</b>'); await wait(1); m = lads(from, 4, { hp: 48, bat: 2 }); loose(m); await beaten(m, 'Hold the gate. <b>2 of 2</b>'); await wait(1);
    const c = st.parkAt('bumer', at('market', 5, 21), p.face + 2.4, '#2B2F3A'); void c; m = lads({ ...at('market', 0, 13), face: p.face + Math.PI }, 4, { gun: 2, hp: 50 }); m.forEach((n) => { n.safe = true; n.team = 'civ'; }); m[0].hold('gun'); await go('There’s another car. Go and meet them.', { ...at('market', 0, 8.5) }, 3.4);
    await say(`
      rival: It’s one lad and some grannies. | Да тут один пацан и бабки какие-то.
      raisa: It’s a hundred and forty grannies. | Сто сорок бабок.
      raisa: And we all know where your mothers live. Yours buys her cabbage off me, Slavik. | И мы все знаем, где живут ваши матери. Твоя у меня капусту берёт, Славик.
      lad: Can we go? | Можно мы пойдём?`);
    m.forEach((n, i) => { n.hold(null); st.walkOff(n, 0.2 * (i - 1.5), p.face > 1 ? 1 : -1, 2.4); }); await wait(2); const R2 = own('market', 'raisa'); await go('Talk to Raisa.', R2, 3);
    await talk(R2, `
      raisa: The lad who sold them the guns has gone to stay with his mother. He left this for you. | Парень, что стволы им продал, к матери уехал. Тебе вот оставил.
      me: It’s got a number on it. | Тут номер.
      raisa: It’s out of the militsiya stores. All four of them were. And there’s one man with the key. | Со склада милиции. Все четыре. А ключ там у одного человека.
      me: Ryabov. | Рябов.
      raisa: Forty of us didn’t say that. | Сорок человек этого не говорили.`);
    const k = await choose([{ icon: 'hand', title: 'Take a fifth, the same as everybody', sub: 'It’s still less than a third, and nobody gets shot.' }, { icon: 'glass', title: 'Take a tenth', sub: 'There were a hundred and forty of them, and they stood behind you.' }]); roof('market', k ? 0.1 : 0.2, k ? 100 : 85); if (k) { S.roofs.market.share = 0.1; S.soul += 2; await say('me: A tenth will do. | Хватит и десятой части.\nraisa: A tenth? Sit down, love. You’re not well. | Десятую? Сядь, милый. Ты не заболел?'); } else await say('me: A fifth. The same as everybody. | Пятую часть. Как со всех.\nraisa: A fifth. In my day that was called a tax. | Пятую часть. В моё время это называлось налог.');
    S.flags.stores = true; up(9); S.nerve += 0.5; clue('stores'); } },

  { id: 'fake', at: 48, where: 'exchange', hint: 'The money changer’s put the shutters down at the <b>exchange</b>. He says it’s the presidents.', title: 'ДЕВЯТЬ ПРЕЗИДЕНТОВ', sub: 'Nine presidents', run: async () => {
    const C = own('exchange', 'changer'), q = cast('clerk', at('exchange', 4.2, 3.4), { code: null }); q.watch = false; await go('Talk to the money changer.', C, 3);
    await talk(C, `
      changer: Look at that. And that. And that. | Смотри. Вот. И вот. И вот.
      me: It’s nine hundred dollars. | Девятьсот долларов.
      changer: It’s the same hundred dollars, nine times. Look at the number. | Это одни и те же сто долларов. Девять раз. На номер посмотри.
      changer: Somebody’s been feeding them to me since New Year. One more week, and I’m shut. | Кто-то мне их с Нового года скармливает. Ещё неделя, и закроюсь.
      me: What does your roof say? | А крыша твоя что?
      changer: The Centre? The Centre says, sell us the place, if it’s such a worry. | Центр? Центр говорит: продай нам точку, раз такие нервы.
      changer: That’s him! In the queue! Don’t look! | Вот он! В очереди! Не смотри!`);
    const g = at('garage2'), a = st.node(at('exchange')), b = st.node(g), t = st.drives('volga', [a, [a[0] - 1, a[1]], ...st.way([a[0] - 1, a[1]], b)], 9.5, '#4B5A66'); q.remove(); t.seats.push(q); await st.tail(t, 'Follow the Volga, and don’t let him see you.'); t.ai = null; t.held = false; t.vx = t.vz = 0;
    const m = lads({ ...at('garage2', 0, 6), face: at('garage2').face }, 3, { hp: 48, gun: 1 }), W = cast('clerk', at('garage2', 2.6, 1.6), { code: 'clerk' }); W.watch = false; await go('He’s stopped at the garages. Go and see what’s in there.', at('garage2', 0, 9), 7, { foot: true });
    await say(`
      rival: We’re closed. We’re printing. I mean, we’re painting. | Закрыто. Печатаем. То есть красим.
      me: What colour? | В какой цвет?
      rival: Green. | В зелёный.`); loose(m); await beaten(m, 'Get past them.'); await go('There’s a man in there with a magnifying glass.', W, 3);
    await talk(W, `
      clerk: Mind the ink! Do what you like, but mind the ink! | Осторожно, краска! Делайте что хотите, только краску не трогайте!
      me: You did these? | Это вы рисовали?
      clerk: I did the certificates for the Party. Twenty-six years. Do you know how hard it is to do the eyes? | Я для партии грамоты печатал. Двадцать шесть лет. Вы знаете, как трудно глаза даются?
      me: They’ve all got the same number. | У них у всех один номер.
      clerk: I told them! I said, give me another week! And they said, who reads the numbers? | Я говорил! Дайте ещё неделю! А они: да кто эти номера читает?`);
    const k = await choose([{ icon: 'bottle', title: 'Burn the lot', sub: 'The paper, the plates, and nine hundred presidents.' }, { icon: 'hand', title: 'Burn it, and find him some work', sub: 'Lena at the paper needs somebody who minds about ink.' }, { icon: 'cash', title: 'Keep a suitcase of them', sub: 'Nobody reads the numbers.', price: '$3,000' }]);
    if (k === 2) { G.gain(3000, true); S.soul -= 2; S.flags.fakes = true; await say('clerk: You won’t spend them all in one place, will you? | Вы только не тратьте всё в одном месте, ладно?'); } else { S.soul += k ? 2 : 1; if (k) S.flags.printer = true; await say(k ? `
      me: I know somebody who needs a printer. It’s a newspaper. | Я знаю, где нужен печатник. В газете.
      clerk: A newspaper? With words in it? | Газета? Со словами?
      me: Mostly. | В основном.` : 'clerk: Not that one. That one came out so well. | Только не эту. Эта так хорошо вышла.'); const f = at('garage2', -1.5, 4); G.look.burst(f.x, 0.4, f.z, { n: 26, col: '#FF9A3C', v: 1.2, up: 3.4, g: -2, life: 1.2, size: 0.7, grow: 0.8 }); }
    st.walkOff(W, 0.6, 0.8, 1.7); const C2 = own('exchange', 'changer'); await go('Go back and tell the money changer.', C2, 3);
    await talk(C2, `
      changer: I’ve got something for you as well. I used to change money on the corner by the cinema, when they could shoot you for it. | У меня для тебя тоже кое-что есть. Я раньше у кинотеатра валюту менял, когда за это расстрелять могли.
      changer: That spring, when your father died, the factory never got its wages. They said the van had been robbed. | Той весной, когда твой отец погиб, завод зарплату не получил. Сказали, машину ограбили.
      changer: A week later a man comes up to me with a bag of new roubles, still in the factory’s paper bands. He wants to know what a gravestone costs. | Через неделю подходит ко мне человек с сумкой новых рублей, ещё в заводских лентах. И спрашивает, почём нынче памятник.
      me: He bought it out of their wages. | Он его на их зарплату купил.
      changer: You asked everybody who paid for it. Well. Everybody did. | Ты всё спрашивал, кто за него платил. Ну вот. Все и платили.`);
    roof('exchange'); up(6); clue('wages'); } },

  { id: 'steam', at: 50, where: 'sauna', hint: 'There’s one rule at the <b>bathhouse</b>, and somebody’s about to break it.', title: 'ЧЕТВЕРГ', sub: 'Thursday', run: async () => {
    const Y = own('sauna', 'semyonych'); if (crewed('sanya')) mate('sanya'); await go('Talk to Semyonych, at the bathhouse.', Y, 3);
    await talk(Y, `
      semyonych: There’s one rule in here. Everything stays outside. Guns, debts, boots. | Тут одно правило. Всё остаётся за дверью. Стволы, долги, сапоги.
      semyonych: I’ve got men in here washing each other’s backs who’d shoot each other in the street. | У меня люди друг другу спины трут, которые на улице друг в друга стреляют.
      semyonych: Two lads came for the key to the yard door. They left me a thousand dollars, and a smell of aftershave. | Приходили двое за ключом от задней двери. Оставили тысячу долларов и запах одеколона.
      me: Who comes on a Thursday? | А кто у тебя по четвергам?
      semyonych: You know who comes on a Thursday. | Сам знаешь, кто по четвергам.
      sanya: So it’s not only us who’d like him dead. Good. Let’s go home. | Значит, не мы одни ему этого желаем. Отлично. Поехали домой.
      semyonych: Not in here. He can be the devil himself. He’s paid for his birch twigs. | Только не здесь. Да пусть хоть чёрт. Он за веник заплатил.`);
    const c = await choose([{ icon: 'shield', title: 'Stand at the yard door', sub: 'For the man who was on the roof with your father.' }, { icon: 'run', title: 'Go home', sub: 'It’s five minutes’ walk. You’ll hear about it on the news.' }]);
    if (c === 0) {
      await evening(20); st.shove(at('sauna', 0, 7), 8); await go('Stand at the door of the bathhouse.', at('sauna', 0, 2.4), 3.4); out(); const f = at('sauna').face, m = lads({ ...at('sauna', 0, 13), face: f + Math.PI }, 5, { gun: 1, bat: 1, hp: 50 });
      await say(`
        rival: You? You’re standing here for him? You, of all people? | Ты? Ты тут за него стоишь? Именно ты?
        me: There’s a rule. | Тут правило.`); loose(m); await beaten(m, 'Nobody goes in with his boots on.'); await wait(1.4);
      const P = cast('palych', at('sauna', 0.8, 1.6)); await go('Somebody’s come out to look.', P, 3);
      await talk(P, `
        palych: Those boys were mine. I paid for their teeth. | Это мои ребята были. Я им зубы вставлял.
        palych: You could have gone and stood across the road for five minutes. | Мог бы пять минут через дорогу постоять.
        me: Semyonych has got a rule. | У Семёныча правило.
        palych: Your father had one as well. It was a great inconvenience to everybody. | У отца твоего тоже было. Всем от этого одни неудобства.
        me: You’re always here on a Thursday. | Ты всегда тут по четвергам.
        palych: I don’t like to be at home on Thursdays. | Не люблю по четвергам дома сидеть.
        palych: Now I owe you something. I don’t care for it. | Теперь я тебе должен. Мне это не нравится.`);
      st.walkOff(P, 1, 0.3, 1.5); S.flags.owed = true; S.flags.war = false; S.soul += 2; S.nerve += 0.5; up(7); const Y2 = own('sauna', 'semyonych'); await go('Give Semyonych his key back.', Y2, 3); await talk(Y2, `
        semyonych: You’ve still got your boots on. | Ты сам-то в сапогах.
        me: I’m outside. | Я снаружи.
        semyonych: Come on a Friday. I’ll do your back myself. | В пятницу приходи. Сам тебя попарю.`);
    } else {
      await black(() => { out(); const h = at('home', 0, 3); G.you.x = h.x; G.you.z = h.z; S.hour = 9.5; S.crew.forEach((q) => mate(q.id)); }); const Y2 = own('sauna', 'semyonych'); await go('It was on the news. Go and see Semyonych.', Y2, 3);
      await talk(Y2, `
        semyonych: He went out through the boiler room. He’s thin, for a big man. | Он через котельную ушёл. Вроде крупный, а пролез.
        me: And you? | А ты?
        semyonych: I’m not thin. It’s only the arm. | А я не пролез. Да ничего, только рука.
        semyonych: I’m not cross with you. I’d just put you down as somebody who’d stay. | Я не в обиде. Просто думал, ты из тех, кто останется.`); S.soul -= 2; S.flags.steam = 'left';
    }
    roof('sauna', 0, c ? 45 : 95); clue('thursdays'); } },

  { id: 'table', at: 65, get where() { return S.flags.casino === 'burnt' ? 'restaurant' : 'casino'; }, hint: 'Edik from the casino’s rung. There’s a man at table two with a <b>grenade</b>.', title: 'СТАВКА', sub: 'The last bet', run: async () => {
    const burnt = S.flags.casino === 'burnt', k = burnt ? 'restaurant' : 'casino', f = at(k).face; st.shove(at(k, 0, 6), 8); const E = burnt ? cast('edik', at(k, 2.4, 3)) : own('casino', 'edik'), D = cast('director', { ...at(k, -2.6, 2.2), face: f }); D.watch = false; await go('Talk to Edik.', E, 3);
    await talk(E, (burnt ? 'edik: They moved the tables in here after the fire. I wish they hadn’t. | После пожара столы сюда перенесли. Лучше бы не переносили.\n' : '') + `
      edik: He’s been in there since Friday. He’s lost the car, the flat and the dacha. | Он там с пятницы. Проиграл машину, квартиру и дачу.
      edik: Then he asked for a tea with lemon, and he took that out of his sock. | Потом попросил чай с лимоном и достал это из носка.
      me: Who is he? | Кто он?
      edik: He used to run the factory. | Директором завода был.
      edik: The Centre says not to ring anybody. They’re coming to deal with it themselves. And there are nineteen people in there. | Центр сказал никому не звонить. Сами едут разбираться. А там девятнадцать человек.`);
    await go('He’s come out on the steps. Talk to him. Slowly.', D, 3.6); D.hold('grenade');
    await talk(D, `
      director: Nobody comes any nearer! I’m the director! | Никому не подходить! Я директор!
      me: You were. | Были.
      director: Nine thousand people stood up when I came in! | Девять тысяч человек вставали, когда я входил!
      director: I put the factory on red. Everything I got for it. He stood behind me, and he said, go on, Gusev. | Я завод на красное поставил. Всё, что за него дали. А он сзади стоял и говорил: давай, Гусев.
      me: Give it to me. | Отдайте.
      director: Do you know what I held for that man? Seven years I’ve been holding it! | Вы знаете, что я для него держал? Семь лет держу!
      me: What did you hold? | Что держали?
      director: Nothing. I was speaking in general. | Ничего. Это я вообще.`);
    const r = await lean(D, { from: 0.56, width: 0.22, shake: 0.8 }); D.hold(null); if (r === 'ok') S.nerve += 0.4; else { D.play('shout', 1); G.shake = 0.5; snd.play('clank'); await say('edik: Get down! | Ложись!'); await wait(1.6); }
    await say(`
      director: It’s a paperweight. It was on my desk. They gave it to me for the fortieth anniversary of the Victory. | Это пресс-папье. Со стола моего. На сорок лет Победы подарили.
      me: It’s heavy. | Тяжёлое.
      director: That’s the idea of them. | Так в этом и смысл.`);
    const m = lads({ ...at(k, 0, 12), face: f + Math.PI }, 4, { hp: 52, gun: 1, bat: 1 }); await say(`
      rival: We’ll take it from here. He’s coming for a drive. | Дальше мы сами. Он с нами прокатится.
      me: He’s going home. | Он едет домой.
      rival: He hasn’t got one. We’ve got the keys. | У него дома нет. Ключи у нас.`); loose(m); await beaten(m, 'He’s not going for a drive.'); await wait(1);
    const c = await choose([{ icon: 'hand', title: 'Give him his keys back', sub: 'They were in the big one’s pocket.' }, { icon: 'cash', title: 'Keep the keys', sub: 'A flat’s a flat.', price: '$4,000' }]); await go('Tell him.', D, 3);
    if (c === 0) { S.soul += 2; S.flags.keys = 'back'; await talk(D, `
      director: Why would you do that? You know who I am. | Зачем вам это? Вы же знаете, кто я.
      me: You owe me an answer. | Вы мне ответ должны.
      director: Yes. Not here. | Да. Не здесь.`); } else { S.soul -= 2; S.flags.keys = 'kept'; G.gain(4000, true); await talk(D, `
      director: The small one’s for the back room. It’s my daughter’s. | Маленький ключ — от дальней комнаты. Она дочкина.
      me: You owe me an answer. | Вы мне ответ должны.
      director: Then you’ll have to come and find me. I haven’t got an address. | Тогда ищите меня сами. Адреса у меня теперь нет.`); }
    st.walkOff(D, 1, 0.4, 1.2); const E2 = burnt ? E : own('casino', 'edik'); await go('Tell Edik it’s over.', E2, 3);
    await talk(E2, `
      edik: Nineteen people, and not one of them went home. They’re back at the tables. | Девятнадцать человек, и ни один домой не пошёл. Обратно за столы сели.` + (burnt ? '' : `
      edik: The Centre’s frightened off everybody who can count. Would you do it? Be the roof? | Центр всех приличных распугал. Может, вы возьмётесь? Крышей быть?`));
    if (!burnt) roof('casino'); up(7); clue('held'); } },
];

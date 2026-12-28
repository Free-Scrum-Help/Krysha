// Krysha 2, act six: The Chamber. He tries to put it right by law, and he finds out whose voice it was on line five.
import { S, far, rnd } from './state.js';
import { step } from './crowd.js';
import * as st from './stage.js';
import { cast, chat, chase, clue, evening, go, leg, morning, now, talk, tail, todo, until, wait, beaten, ram, wheels, trip, soon, black, limit, noLimit } from './stage.js';
import * as road from './road.js';
import * as snd from './sound.js';
import { lock, beats } from './games.js';
import { cards } from './parlour.js';
import { paper, match } from './puzzles.js';
import { secs, scared, act, suit, shake } from './moscow2.js';
import { see, ask, leave, crowd, fight, stand, say, drive, calmly, before, follow, view, unview, later, spot, kerb, beside, mark, mine, pickup, wave, back } from './kit.js';
let G; export const init = (g) => (G = g);

export const ACT6 = [
  { id: 'm-stations', where: 'yaroslavsky', hint: 'To stand for the Chamber, Common Roof needs signatures from the whole country by midnight. They’re coming in by train. <b>Three Stations</b>.', title: 'ТРИ ВОКЗАЛА', sub: 'Three stations', run: async () => {
    await act('АКТ ШЕСТОЙ', 'The Chamber. June 2006'); await evening(20.8); const y = spot('yaroslavsky'), l = spot('leningradsky'), k = spot('kazansky'); await see('tanya', beside(y, 0.8, 1), '', 'Tanya’s got three timetables, and she’s standing on a suitcase.', `
      tanya: Vladivostok on this platform. Murmansk on that one. Kazan’s across the road. Three boxes, three trains, forty minutes. | Владивосток на этом. Мурманск на том. Казань через дорогу. Три коробки, три поезда, сорок минут.
      me: And who else knows? | А кто ещё знает?
      tanya: Look at the men eating ice cream. Do they look as though they like ice cream? | Посмотрите на мужчин с мороженым. Похоже, что они любят мороженое?`);
    await fight(beside(y, 2, 2), 3, 'They don’t like ice cream. <b>The Vladivostok box. 1 of 3</b>', { looks: ['guard', 'rival'], hp: 54 }); await see('man', beside(y, -3, 1), '', '', `
      man: Seven days I’ve sat on this box. I’ve slept on it. Is it over? | Семь дней на этой коробке сижу. Спал на ней. Всё?
      me: Nearly. | Почти.`); await leg(async () => { limit(75, 'The Murmansk box’s gone off in the wrong taxi.'); await st.carry('case', 'Now <b>Leningradsky</b>, next door. Take the box with you. <b>2 of 3</b>', l, { r: 6 }); noLimit(); }); await leg(async () => { const c = cast('lad', beside(l, 3, 2)); c.hold('case'); void chat('lad: Your box? This is my box! | Какая ваша? Это моя коробка!'); await chase(c, 'He’s got Murmansk under his arm. <b>Catch him.</b>', { v: 5.2 }); }); await go('And Kazan, across the square. <b>3 of 3</b>', k, 7); await stand(beside(k, 1, 3), [3, 4], 'Here come the rest of the ice creams. <b>Nobody touches the boxes.</b>');
    await drive(null, k, 'It’s twenty to twelve. Get all three to the <b>Chamber</b>, on Mokhovaya.', spot('chamber'), { secs: secs([spot('chamber')], 10), late: 'It’s one minute past midnight. The man at the hatch shows you his watch. He’s very sorry, and he isn’t.', waves: [{ at: 80, n: 1 }, { at: 420, n: 2 }], kind: ['volga', 'bumer'], hp: 64, v: 20 }); await see('tanya', beside(spot('chamber'), 0.8, 0.6), '', '', `
      tanya: 23:56. He stamped it as if it hurt him. | Двадцать три пятьдесят шесть. Он печать ставил, как будто ему больно.
      me: So what happens now? | И что теперь?
      tanya: Now six months of tea with people. | Теперь полгода ходить к людям и пить с ними чай.`); await later(23, '19', 'That’s how many seats you win in December. Out of four hundred and fifty'); say('Nineteen. Zhenya sends a telegram from Berlin: “IT’S A START STOP WHO’S THE MAN WITH THE ACCORDION”.'); clue('nineteen');
  } },

  { id: 'm-nineteen', where: 'chamber', hint: 'Your first vote’s at three. You’ve got nineteen seats, and only eighteen of them have got anybody in. Get to the <b>Chamber</b>.', title: 'ДЕВЯТНАДЦАТЬ', sub: 'Nineteen', run: async () => {
    await morning(12.5); await suit('suit'); const p = spot('chamber'); await see('tanya', beside(p, 0.8, 0.6), '', 'Tanya’s counting heads. She’s done it four times.', `
      tanya: Eighteen. It’s the keeper. He rang from somewhere, and then somebody took the telephone off him. | Восемнадцать. Вратаря нет. Он откуда-то звонил, а потом у него трубку забрали.
      me: What did he say? | Что он сказал?
      tanya: “There’s steam, and somebody’s singing about a raspberry.” | «Тут пар, и кто-то поёт про малину».
      me: That’s a bath house. | Это баня.`); const c = await ask('', ['flag', 'The one by the Red Gates', 'It’s cheap, and nobody sings.'], ['flag', 'The one off Neglinnaya', 'Marble, gold taps, and an accordion on Fridays.'], ['flag', 'The one on the Estate', 'It’s shut. It’s been shut since the flood.']); if (c !== 1) await st.say('tanya: He said there was a fountain. With a mermaid. | Он сказал, там фонтан. С русалкой.'); const b = spot('court'); await drive(null, p, 'The baths off <b>Neglinnaya</b>. You’ve got till three.', b, { secs: secs([b], 7) + 20, late: 'They’ve started without him.' }); await fight(beside(b, -2, 2), 4, 'Four men in towels. One of them’s still got his holster on.', { looks: ['guard', 'rival'], hp: 56 }); const K = cast('keeper', beside(b, 1, 0.8)); await go('He’s been scrubbed. He’s pink.', K, 3.2, { foot: true }); await talk(K, `
      keeper: They wouldn’t let me stop! Every time I said I’d got to go, they poured another bucket! | Они меня не отпускали! Только скажу, что пора, а они ещё тазик!
      me: Can you remember which button it is? | Помните, какая кнопка?
      keeper: The green one. I’ve written it on my hand. It’s washed off. | Зелёная. Я на руке записал. Смылось.`); await drive(K, beside(b, 1, 0.8), 'Get him to the <b>Chamber</b> before the bell.', p, { secs: secs([p], 9.5), late: 'You can hear the bell from the street.', waves: [{ at: 60, n: 1 }, { at: 200, n: 1 }], kind: ['bumer'], hp: 62, v: 20 });
    await later(15.2, '15:00', 'The vote'); await st.say(`
      me: Nineteen green lights, and four hundred red ones. We lost. | Девятнадцать зелёных лампочек и четыреста красных. Мы проиграли.
      me: But there are only sixty people in the room. | Но в зале всего шестьдесят человек.
      me: There’s one man, running along the rows. He’s got a card in each hand and three in his teeth. | По рядам бегает один человек. В каждой руке карточка, и ещё три в зубах.`); clue('runner');
  } },

  { id: 'm-buttons', where: 'chamber', hint: 'One man’s voting for forty who aren’t there. The next vote’s on wages, and it’s tomorrow. Wait for him outside the <b>Chamber</b>.', title: 'ОДИН ЗА СОРОК', sub: 'The man who votes for forty', run: async () => {
    await morning(10); const p = spot('chamber'); await see('rudakov', beside(p, -3, 0.8), '', 'The major’s holding a newspaper with a hole in it.', `
      rudakov: He comes out for a smoke once an hour. He keeps the cards in his socks. | Раз в час выходит покурить. Карточки в носках держит.
      me: Is that against the law? | Это нарушение закона?
      rudakov: No. I looked. They forgot to write one. | Нет. Я проверял. Такой закон забыли написать.`); await leg(async () => { const R = cast('clerk', beside(p, 2, 1)); await go('There he is, in the white trainers.', R, 6, { foot: true }); void chat('clerk: I’ve got a sitting! I’ve got forty sittings! | У меня заседание! У меня сорок заседаний!'); await chase(R, 'He’s quick. He does eleven kilometres a day in there. <b>Catch him.</b>', { v: 6 }); }); const R = st.who('clerk'); await talk(R, `
      clerk: They’re only cards! Somebody’s got to press them! They’re in Cyprus! | Это просто карточки! Кому-то же надо нажимать! Они на Кипре!
      me: All forty of them? | Все сорок?
      clerk: It’s got a very good climate! | Там климат хороший!`); say('Forty cards, still warm. By one o’clock there are forty deputies at the airport in Cyprus, shouting.'); await fight(beside(p, 0, 2), 4, 'Somebody wants his cards back before two.', { looks: ['guard'], hp: 58 }); const k = kerb(p); await leg(async () => { mine(); await wheels('Don’t give them the chance. <b>Get in the car.</b>', mine(), 6); await shake('volga', 'They only want to know where you’re going. <b>Lose them.</b> Drive fast, turn often, or take the metro.'); }); void k;
    await later(14.3, '14:00', 'Everybody votes for himself'); await st.say(`
      me: “Wages are to be paid on the day, into the hand, before anything else.” One line. My father could’ve written it. | «Зарплата выплачивается в срок, в руки, раньше всего остального». Одна строчка. Её мог бы написать отец.
      me: Two hundred and five for. Two hundred and four against. | Двести пять — за. Двести четыре — против.`); snd.play('hero'); await see('keeper', beside(p, 1.4, 1), '', 'The goalkeeper’s waving at you from the steps.', `
      keeper: I pressed it! The green one! | Я нажал! Зелёную!`); mark('people'); clue('wageslaw');
  } },

  { id: 'm-prices', where: 'casino', hint: 'A deputy you’ve never met wants to sell you his vote. He says there’s a price list. He plays cards at the <b>Metelitsa</b>.', title: 'ПРЕЙСКУРАНТ', sub: 'The price list', run: async () => {
    await evening(21.5); const p = spot('casino'), B = await see('potapov', beside(p, 0.8, 0.5), '', 'He’s got a good hat. You’ve seen that hat before.', (S.flags.potapov ? `
      potapov: I came back. Cyprus was full of people I know. | Я вернулся. На Кипре одни знакомые.` : `
      potapov: They let me out. They couldn’t find anybody to try me who hadn’t bought a house. | Меня отпустили. Не нашли судью, который не покупал бы у меня дом.`) + `
      potapov: I’m a deputy now, a proper one. A “yes” from me’s five thousand. A “no”’s seven, because it’s harder on the nerves. | Я теперь депутат, настоящий. Моё «за» стоит пять тысяч. «Против» — семь: это нервная работа.
      me: Who set the prices? | Кто цены установил?
      potapov: It’s printed! It’s all printed! But I don’t show it to just anybody. Do you play? | Так напечатано же! Всё напечатано! Но я кому попало не показываю. В картишки играете?`); let w = 0, n = 0; while (w < 2) { n++; const r = await cards({ bet: 'The price list', dealer: 'Potapov' }); if (r === 'won') w++; if (w < 2) await st.say(r === 'won' ? 'potapov: Beginner’s luck. Once more. | Новичкам везёт. Ещё разок.' : 'potapov: You think too long. That’s an honest man’s mistake. | Долго думаете. Ошибка честного человека.'); if (n > 7) break; } await talk(B, `
      potapov: Take it, then. I’ve got another one at home. We’ve all got one. | Ну берите. У меня дома ещё один. У всех есть.`); await paper(['#PRICE LIST, 2006 TO 2007', '', 'For  . . . . . . . . $ 5,000', 'Against  . . . . . . $ 7,000', 'Not in the room  . . $ 3,000', 'A question  . . . .  $ 1,500', 'A shout  . . . . . . $   400', 'A fight  . . . by arrangement', '', 'Printed at: the Prime', 'Minister’s office. Copies: 450']); void chat(`
      rival: Put that back on the table, friend. | Положи на стол, приятель.
      me: I won it. | Я его выиграл.`); await fight(beside(p, 0, 2), 4, 'Nobody’s supposed to win it.', { looks: ['guard', 'rival'], hp: 58, gun: 1 }); await drive(null, p, 'Get it to <b>Lavrova</b>, at Nyura’s.', spot('nyura'), { waves: [{ at: 50, n: 1 }, { at: 420, n: 1 }, { at: 760, n: 1 }], kind: ['bumer'], hp: 64, v: 20 }); await see('lavrova', beside(spot('nyura'), 0.8, 0.2), 'nina', '', `
      lavrova: Four hundred and fifty copies. They’ve got it printed like a menu. | Четыреста пятьдесят экземпляров. Как меню напечатали.
      me: Who can we give it to? | Кому отдать?
      lavrova: A judge. And I only know of one. | Судье. А я знаю только одну.
      me: She’s eight time zones away, with a reindeer. | Она за восемь часовых поясов отсюда, с оленем.
      lavrova: You’re a deputy now, Kostya. A deputy can send for anybody he likes. Article sixty-one. | Вы теперь депутат, Костя. Депутат может вызвать в Москву кого угодно. Статья шестьдесят первая.`); clue('pricelist');
  } },

  { id: 'm-judgeback', where: 'yaroslavsky', hint: 'You asked for Judge Sotnikova back, by paragraph sixty-one, and they couldn’t find a reason to say no. Her train’s in at 8:40. <b>Yaroslavsky</b>.', title: 'ОБРАТНЫЙ ПОЕЗД', sub: 'The long train back', run: async () => {
    await later(8.6, '8:40', 'From the other end of the country'); const p = spot('yaroslavsky'), J = await see('judge', beside(p, 0.8, 1), '', 'The same old coat. A new rug.', `
      judge: It’s already Tuesday where I’ve come from. | Там, откуда я приехала, уже вторник.
      me: How was the reindeer? | Как олень?
      judge: Not guilty. | Невиновен.
      judge: I’m sitting at ten. If I’m not in that chair by ten, somebody else will be, and he’s already had breakfast with them. | У меня заседание в десять. Если я не займу кресло, его займёт другой, а он с ними уже завтракал.`); await drive(J, beside(p, 0.8, 1), 'Get her to <b>court</b> by ten.', spot('court'), { secs: secs([spot('court')], 9), late: 'It’s five past ten. There’s somebody in her chair, brushing off crumbs.', waves: [{ at: 60, n: 2 }, { at: 380, n: 2 }], block: 260, kind: ['volga', 'bumer'], hp: 68, v: 20.5, talk: `
      judge: Have you got the price list? | Прейскурант при вас?
      me: Yes. And the grey book. And the tape. | Да. И серая книга. И плёнка.
      judge: And I’ve got Decree Number Five. It’s been to the Pacific and back in the lining of this coat. | А у меня указ номер пять. Он в подкладке этого пальто до Тихого океана и обратно съездил.` }); await fight(beside(spot('court'), 0, 2), 4, 'They’ve locked the front door from the outside. <b>Unlock it.</b>', { looks: ['guard'], hp: 58 }); await later(12, '12:00', '“Roof repairs”'); await see('judge', beside(spot('court'), 0.8, 0.5), '', 'She’s on the steps, with an apple.', `
      judge: Vesta Bank, account “Roof repairs”. Frozen, until somebody can show me the roof. | Банк «Веста», счёт «Ремонт крыши». Заморожен, пока мне не покажут крышу.
      me: All of it? | Весь?
      judge: To the last kopeck. I’d stay in tonight, if I were you. | До копейки. Я бы на вашем месте сегодня дома посидела.`); snd.play('hero'); mark('honest', 2); clue('frozen');
  } },

  { id: 'm-nobody', where: 'militsiya', hint: 'The account’s frozen, so nobody’s been paid, so nobody’s turned up for work. Not the militsiya, not the ambulances, not the bridge. Rudakov’s on his own, on <b>Petrovka</b>.', title: 'ДЕНЬ БЕЗ КОНВЕРТОВ', sub: 'The day the envelopes didn’t come', run: async () => {
    await evening(20.5); const p = spot('militsiya'), R = await see('rudakov', beside(p, 0.8, 0.4), '', 'He’s got a telephone in each hand, and they’re both ringing.', `
      rudakov: Two hundred men on the list for tonight. In fact it’s me and the dog. | По списку на ночь двести человек. А на деле — я и собака.
      me: What’s come in? | Какие вызовы?
      rudakov: A fire, a baby, and a bank. Which would you like first? | Пожар, роды и банк. С чего начнём?`); const c = await ask('', ['hand', 'The baby', 'It’s not going to wait.'], ['steam', 'The fire', 'It isn’t either.']); const f = spot('theatre'), m = spot('m5'), W = cast('woman', beside(m, 1, 1)); const baby = async () => { await drive(R, beside(p, 0.8, 0.4), 'She’s in the metro at <b>Smolenskaya</b>, on a bench.', m, { secs: secs([m], 9.5), late: 'You’re an uncle, by the look of it. It’s a girl. She didn’t need you at all.' }); await drive([W, R], beside(m, 1, 1), 'To <b>Sklif</b>. Quickly, and don’t brake.', spot('hospital'), { secs: secs([spot('hospital')], 10.5), late: 'You’ve got an extra passenger, and she’s shouting.', talk: `
      woman: Don’t tell me to breathe! I am breathing! | Хватит мне твердить «дыши»! Я дышу!
      rudakov: I’ve done this once before. It was a cow. | Я один раз роды принимал. У коровы.` }); say('It’s a boy. She says she’ll call him Rudak. The major has to go and stand in the corridor.'); }, fire = async () => { await drive(c ? R : null, c ? beside(p, 0.8, 0.4) : beside(spot('hospital'), 1, 1), 'There’s smoke coming out of a <b>theatre</b>, and half a ballet’s on the roof.', f, { secs: secs([f], 9.5), late: 'They’ve come down by themselves, in a sort of order. The curtain’s gone.' }); const L = crowd(beside(f, 0, 3), 5, { looks: ['girl', 'woman', 'clerk'], wide: 8, deep: 3 }); for (let i = 0; i < 2; i++) { const g = L[i]; st.know('girl', g); await st.lead(g, `Get them across the road. <b>${i + 1} of 2</b>`, beside(f, -11 + i * 3, 9), { v: 2.4, r: 4 }); } }; if (c) { await fire(); await baby(); } else { await baby(); await fire(); }
    const v = spot('vesta'); await drive(null, st.you(), 'And the bank. Somebody’s come to unfreeze <b>Vesta</b> by hand.', v, { r: 17 }); await fight(beside(v, 0, 2), 5, 'Five men and a drill.', { looks: ['guard', 'rival'], hp: 58 }); await later(6, '6:00', 'One night, one car, one bicycle'); await see('grachyov', beside(p, 1.4, 0.8), 'director', 'There’s somebody on the steps at <b>Petrovka</b>, admiring the dawn.', `
      grachyov: You’ve turned the heating off, Konstantin Nikolayevich. In your own way. | Вы ведь тоже отключили отопление, Константин Николаевич. По-своему.
      me: You were paying them not to work. | Вы им платили, чтобы они не работали.
      grachyov: I was paying them to come in. Did you think it held itself up? | Я им платил, чтобы они приходили. Вы думали, оно само держится?
      grachyov: Anybody can take a roof off. Think about it, when it rains. | Снять крышу может каждый. Подумайте об этом, когда дождь пойдёт.`); await st.say('me: He’s right about the rain. That’s the worst of it. | Насчёт дождя он прав. Вот что хуже всего.'); mark('people'); clue('rain');
  } },

  { id: 'm-daughter', where: 'ukraina', hint: 'Somebody’s left a note for you at Nyura’s, in very good handwriting. “I was at my own wedding, and so were you.” The <b>Hotel Ukraina</b>, the side door.', title: 'ДОЧЬ', sub: 'The daughter', run: async () => {
    await evening(22); const p = spot('ukraina'), A = await see('alina', beside(p, 4, 0.6), '', 'She’s in dark glasses, at night.', `
      alina: You threw a man down those steps at my wedding. I remember thinking, at least somebody’s working. | Вы на моей свадьбе человека с этой лестницы спустили. Я подумала: хоть кто-то работает.
      alina: I’m leaving Denis. I’ve got a son, and a suitcase, and two guards who say I’ve got a headache. | Я ухожу от Дениса. У меня сын, чемодан и два охранника, которые говорят, что у меня болит голова.
      me: Why me? | Почему ко мне?
      alina: Because you’re the only person my father’s ever been polite about. | Потому что вы единственный, о ком отец отзывается вежливо.`); const h = spot('kotel'), d = beside(h, 7, 0.4); G.city.push(d, 0.6); await drive(A, beside(p, 4, 0.6), 'Their flat’s in the other tower, on <b>Kotelnicheskaya</b>.', h, { waves: [], kind: ['volga'] }); await leg(async () => { const W = [cast('guard', beside(h, 1, 1.6, 1.57), { code: null }), cast('guard', beside(h, 12, 1.8, -1.57), { code: null })]; W[0].to = beside(h, 8, 2.2); W[1].to = beside(h, 4, 1); if (!(await st.sneak(d, W, 'The boy’s asleep, on the ninth floor. Get in by the <b>kitchen stairs</b>.', { sight: 6.5 }))) await beaten(W, 'Quietly! There’s a child asleep.'); W.forEach((n) => !n.down && n.remove()); }); while ((await lock({ pins: 4, speed: 0.75 })) !== 'open') await wait(0.4); await black(async () => { await G.wait(0.5); await st.say(`
      me: A little boy, asleep on a box of papers. She’d put him there so that nobody’d look under him. | Мальчик спит на коробке с бумагами. Она его туда положила, чтобы никто под ним не искал.`); }); const q = beside(h, 5, 1), B = cast('lad', beside(q, 1.2, 0), { code: null }); if (B.body?.group) B.body.group.scale.setScalar(0.6); back(A, q); await drive([A, B], q, 'Take them to <b>Lavrova</b>. The boy’s still asleep. Try to keep him that way.', spot('nyura'), { cargo: { name: 'Asleep', n: 100, per: 24, least: 15, soft: true, why: 'He’s awake, and so’s the rest of Moscow.' }, waves: [{ at: 260, n: 1 }], kind: ['volga'], hp: 56, v: 18 }); await talk(A, `
      alina: That’s all of it. The accounts are on top. The letters to my mother are underneath. Please don’t read those. | Тут всё. Счета сверху. Письма маме внизу. Их, пожалуйста, не читайте.`); await ask('alina', ['hand', 'Give her the letters back, unread', 'They’re nobody’s business.', { people: 1, honest: 1 }], ['paper', 'Read them all', 'You didn’t start this to be polite.', { iron: 2 }]); await st.say(`
      me: There’s a photograph in with the accounts. Nineteen ninety. A young man at a desk, very pleased with himself. | Между счетами фотография. Девяностый год. Молодой человек за столом, очень собой доволен.
      me: Behind him there’s a window with a red star in it. And by his hand there’s a telephone, with no dial, and a five on it. | За ним окно, в окне красная звезда. А под рукой телефон без диска, с пятёркой.
      lavrova: What’s Karelin’s first name? | Как зовут Карелина?
      me: Anton. Oh. A.K. | Антон. А. К.`); clue('photo5');
  } },

  { id: 'm-operator', where: 'nyura', hint: 'A photograph of a telephone isn’t proof. But somebody used to connect those calls. Lavrova’s found her. Start at <b>Nyura’s</b>.', title: 'КОММУТАТОР', sub: 'The switchboard', run: async () => {
    await morning(11); const p = spot('nyura'); await see('lavrova', beside(p, 0.8, 0.2), 'nina', '', `
      lavrova: Government exchange, night shift, nineteen seventy to ninety-one. She never saw one of them. She knew them all by their voices. | Правительственный коммутатор, ночная смена, с семидесятого по девяносто первый. Никого из них в глаза не видела. Знала всех по голосам.
      lavrova: She feeds the ducks, by Christ the Saviour. Take a tape of Karelin’s last speech. | Кормит уток у Христа Спасителя. Возьмите запись последней речи Карелина.
      me: Who else has thought of her? | Кто ещё о ней вспомнил?
      lavrova: Anybody who’s seen that photograph’s gone. | Тот, кто заметил, что фотография пропала.`); const c = spot('christ'); await drive(null, p, 'Get to <b>Christ the Saviour</b>, before anybody else does.', c, { secs: secs([c], 9.5), late: 'The ducks are there. She isn’t.', waves: [{ at: 120, n: 1 }], kind: ['volga'] }); const O = cast('operator', beside(c, 3, 2)); await leg(async () => { back(O, beside(c, 3, 2)); scared(O); const g = st.gang(beside(c, 4, 5), 4, { looks: ['guard'], hp: 58, hit: 9, bat: 1 }); void chat('guard: Come along, granny. You’re wanted on the telephone. | Пойдёмте, бабушка. Вас к телефону.'); await beaten(g, 'Four of them, for one old lady and a bag of bread.'); }); O.mode = 'stand'; O.script = null; O.pose = O.idle = 'idle'; await go('She’s giving the rest of the bread to the ducks.', O, 3.2, { foot: true }); await talk(O, `
      operator: Say something. | Скажите что-нибудь.
      me: Good morning. | Доброе утро.
      operator: Never heard you. That’s a good sign. | Вас я ни разу не слышала. Это хороший знак.
      me: Would you listen to somebody for me? | Послушаете для меня одного человека?`); await black(async () => { snd.play('click'); await G.wait(0.6); await st.say(`
      karelin: …and I give you my word that every letter will be answered. | …И даю вам слово, что на каждое письмо будет ответ.
      operator: Again. Only the end. | Ещё раз. Только конец.
      operator: That’s him. Line five. The ninth of May, nineteen ninety, at ten past two. He said, “There’s an engineer coming on Monday.” And on the Thursday night he rang again. “Is it done?” | Это он. Пятая линия. Девятое мая девяностого, десять минут третьего. Сказал: «В понедельник приезжает инженер». А в четверг ночью позвонил опять: «Сделано?»
      me: You remember that? | Вы это помните?
      operator: It was Victory Day. It was the only call. | Так День Победы был. Один звонок за всю смену.`); }); await st.say(`
      me: Karelin rang Grachyov. Grachyov rang the factory. | Карелин позвонил Грачёву. Грачёв позвонил на завод.
      me: And in two thousand and one I drove Karelin through an ambush, and I was proud of my driving. | А в две тысячи первом я провёз Карелина через засаду. И гордился, что хорошо вожу.`); await drive(O, beside(c, 3, 2), 'Take her somewhere safe. <b>Nyura’s</b>. There’s room behind the wardrobe.', p, { waves: [{ at: 60, n: 1 }, { at: 300, n: 2 }], kind: ['volga', 'bumer'], hp: 64, v: 20 }); clue('karelin');
  } },

  { id: 'm-motorcade', where: 'home', hint: 'You know who it was. You know what time he drives home tonight, and which way. There’s something in the drawer in your <b>flat</b> that you haven’t touched for years.', title: 'КОРТЕЖ', sub: 'The motorcade', run: async () => {
    await evening(22.8); await st.say(`
      me: Eleven at night, the White House to Kotelnicheskaya. Three cars. He sits in the middle one, on the right. | Одиннадцать вечера, от Белого дома до Котельнической. Три машины. Он сидит во второй, справа.
      me: I used to plan that route. | Я этот маршрут сам составлял.`); const w = spot('white'), had = [S.gun, S.weapon]; await drive(null, st.you(), 'Go to the <b>White House</b>. Don’t think about it.', kerb(beside(w, 22, 0)), { r: 18 }); await leg(async () => { const k = kerb(w), c = trip('shestisoty', k, kerb(spot('christ')), 12, '#0B0C0E'), d = trip('volga', before(kerb(spot('christ')), 700, w), kerb(spot('christ')), 12, '#0B0C0E'); c.keep = true; void d; await tail(c, 'That’s him. <b>Stay behind them.</b>', { close: 11, far: 130 }); }); const p = spot('christ'), K = cast('karelin', beside(p, 1, 1), { look: 'changer' }); K.watch = false; K.idle = 'idle'; scared(K); K.mode = 'stand'; K.script = null; await leg(async () => { const W = [cast('guard', beside(p, -5, 4, 1.57), { code: null }), cast('guard', beside(p, 7, 3, -1.57), { code: null })]; W[0].to = beside(p, 4, 5); W[1].to = beside(p, -3, 6); const q = beside(p, 1, 7); G.city.push(q, 0.5); if (!(await st.sneak(q, W, 'He’s stopped at the cathedral. He’s lighting a candle. <b>Get close.</b>', { sight: 6 }))) st.flop('They’ve seen something in your hand.'); W.forEach((n) => n.remove()); });
    await st.say('me: Ten metres. He’s got his back to me. He’s counting out his change for the candle. | Десять метров. Он ко мне спиной. Отсчитывает мелочь за свечку.'); const c = await ask('motorcade', ['no', 'Put it away', 'He couldn’t remember an engineer. You’d remember him every day.', { honest: 2 }], ['fist', 'Lift it', 'Once. For Nikolai.', { iron: 2 }]); await see('lavrova', beside(p, 3.4, 7.4), 'nina', '', c ? `
      lavrova: Put your arm down, Kostya. You’ll catch cold. | Опустите руку, Костя. Простудитесь.
      me: He said “Is it done?” That’s all he said. | Он сказал: «Сделано?» Больше ничего.
      lavrova: And in the morning there’d be another one. You told me that. You wrote it in the notebook. | А утром будет другой. Это вы мне сказали. Сами в тетрадь записали.` : `
      lavrova: I followed you. I took the number six tram. | Я ехала за вами. На шестом трамвае.
      me: In the morning there’d only be another one. | Утром просто был бы другой.
      lavrova: Yes. It’s got to be in daylight, with a stamp on it. | Да. Это надо делать днём и с печатью.`); await st.say('lavrova: Give me that. I’ve got a drawer for it. | Дайте это мне. У меня для этого есть ящик.'); void had; G.hud.page('She carries it home on the tram, in a string bag, under some leeks.'); clue('daylight');
  } },

  { id: 'm-half', where: 'chamber', hint: 'A commission of the Chamber could open Decree Number Five. For that you need half the votes, plus one. Tanya’s got a list, at the <b>Chamber</b>.', title: 'ПОЛОВИНА ПЛЮС ОДИН', sub: 'Half plus one', run: async () => {
    await morning(8.5); const p = spot('chamber'); await see('tanya', beside(p, 0.8, 0.6), '', 'She hasn’t been to bed.', `
      tanya: We’re five short. And there are five who’d vote for it tomorrow, if they weren’t each being held by something. | Не хватает пяти. И есть пятеро, которые бы проголосовали, если бы каждого чем-нибудь не держали.
      me: By what? | Чем?
      tanya: A debt. A letter. A son in the army. A dog. And one who won’t say. | Долгом. Письмом. Сыном в армии. Собакой. А один не говорит.`); const S1 = spot('casino'), S2 = spot('hotel'), S3 = spot('belorussky'), S4 = spot('gorky'); await drive(null, p, 'The debt’s at the <b>Metelitsa</b>. <b>1 of 5</b>', S1, {}); await fight(beside(S1, 0, 2), 3, 'He doesn’t owe them anything. He won, that night. They’ve got the wrong list.', { looks: ['guard'], hp: 56 }); await drive(null, S1, 'The letter’s in a hotel safe, at the <b>Leningradskaya</b>. <b>2 of 5</b>', S2, { waves: [{ at: 300, n: 1 }] }); while ((await lock({ pins: 5, speed: 0.85 })) !== 'open') await wait(0.3); say('It’s a love letter, to his own wife. They’d told him it was to somebody else’s, and he couldn’t remember.'); await drive(null, S2, 'The son’s train leaves <b>Belorussky</b> in five minutes, for somewhere without a name. <b>3 of 5</b>', S3, { secs: secs([S3], 11), late: 'You can hear them singing, a long way down the line.' }); await see('lad', beside(S3, 1, 1.4), '', 'They’ve shaved his head. He looks about twelve.', `
      lad: Dad said not to ask anybody for anything. | Папа сказал никого ни о чём не просить.
      me: Your dad’s asked me to give you this. It says you’ve got flat feet. | Папа просил передать. Тут написано, что у тебя плоскостопие.
      lad: I have got flat feet! | У меня правда плоскостопие!`); await leg(async () => { await wheels('The dog’s by <b>Gorky Park</b>. <b>4 of 5</b>', kerb(S4), 16); const D = cast('rival', beside(S4, 3, 2)); void chat('rival: I only walk it! I’m the dog-walker! | Я его только выгуливаю! Я выгульщик!'); await chase(D, 'He’s got a spaniel under his arm, and it’s enjoying itself. <b>Catch him.</b>', { v: 5.3 }); });
    await drive(null, S4, 'And the one who won’t say. He’s asked you to come to the <b>Ryumochnaya</b>, on Nikitskaya. <b>5 of 5</b>', spot('bar'), {}); await see('potapov', beside(spot('bar'), 0.8, 0.5), '', '', `
      potapov: Nobody’s got anything on me. I’ve got it all on myself. I wrote it down. Forty houses. | На меня ни у кого ничего нет. Всё только у меня самого. Вот, записал. Сорок домов.
      me: Why? | Зачем?
      potapov: I went past yours. There’s a slide in the yard. I went down it. | Я мимо вашего проходил. Там горка во дворе. Я прокатился.`); await later(17, '17:00', 'Everybody votes for himself'); await st.say(`
      me: Two hundred and twenty-five. That’s exactly half. And then one more green light, at the back. | Двести двадцать пять. Ровно половина. И ещё одна зелёная лампочка, в последнем ряду.
      me: He had his good hat on. | Он был в хорошей шляпе.`); snd.play('hero'); mark('honest'); mark('people'); clue('commission');
  } },

  { id: 'm-hour', where: 'gate', hint: 'The commission’s allowed to see the decree. One person, one hour, and no pencils. It’s you. The <b>Saviour’s Gate</b>.', title: 'ОДИН ЧАС БЕЗ КАРАНДАША', sub: 'One hour, no pencils', run: async () => {
    await morning(10); const p = spot('gate'), D = await see('guard', beside(p, 0.8, 0.6), '', 'He’s got a tray, for pencils.', `
      guard: Pencils, pens, paper, watches. Anything you can write with. | Карандаши, ручки, бумага, часы. Всё, чем пишут.
      guard: What’s that behind your ear? | А за ухом что?
      me: A habit. | Привычка.`); void D; let ok = false; while (!ok) { await black(async () => { snd.play('door'); await G.wait(0.8); }); await paper(['#THE PRESIDENT. DECREE No. 5', '', 'Date: 14 March 1990', 'Drafted: A. Karelin, 3rd dept.', 'Copies: 1', '', 'All letters: Col. Grachyov', 'One tenth: line 5', 'Until cancelled in writing', '', 'Signed: ~~~~~  (blue)', 'Serial 0118, same as No. 4'], { secs: 14 }); await black(async () => { await G.wait(0.4); }); await st.say('lavrova: Quickly, before you talk to anybody. Who drafted it? | Быстро, пока ни с кем не говорили. Кто составил?'); const a = await ask('', ['paper', 'A. Karelin, third department', ''], ['paper', 'A. Kruglov, third department', ''], ['paper', 'A. Karelin, first department', '']); await st.say(['me: Karelin, third department. | Карелин, третий отдел.', 'me: Kruglov, third department. | Круглов, третий отдел.', 'me: Karelin, first department. | Карелин, первый отдел.'][a]); await st.say('lavrova: And when does the decree expire? | И когда он прекращает действовать?'); const b = await ask('', ['paper', 'On 14 March 1995', ''], ['paper', 'When it’s cancelled, in writing', ''], ['paper', 'When the President changes', '']); await st.say(['me: On the fourteenth of March, nineteen ninety-five. | Четырнадцатого марта девяносто пятого.', 'me: When it’s cancelled, in writing. | Когда его письменно отменят.', 'me: When the President changes. | Когда сменится президент.'][b]); await st.say('lavrova: What made you suspect the signature wasn’t genuine? | Что было не так с подписью?'); const c = await ask('', ['paper', 'It was in blue', ''], ['paper', 'It wasn’t there', ''], ['paper', 'It had a serial number', 'The same as on Number Four.']); await st.say(['me: It was in blue. | Её поставили синими чернилами.', 'me: It wasn’t there. | Её там не было.', 'me: It had a serial number. The same as on Number Four. | На ней был номер. Такой же, как на четвёртом.'][c]); ok = a === 0 && b === 1 && c === 2; if (G.bot) ok = true; if (!ok) await st.say('lavrova: No. You’ve still got forty minutes. Go back in. | Нет. У вас ещё сорок минут. Идите обратно.'); } while ((await match({ seed: 41, title: 'Decree No. 5. Nobody signs exactly the same way twice.', names: ['Decree No. 1', 'Decree No. 2', 'Decree No. 4', 'Decree No. 9'], tries: 3 })) !== 'right') say('Look at how it ends.'); await see('lavrova', beside(p, 4, 9), 'nina', 'Lavrova’s on a bench on the <b>square</b>, with her eyes shut, waiting.', `
      me: It’s a stamp. Look at the squiggle on Decrees Four and Five. Every last stroke is identical. | Это не подпись. Это печать. Та же закорючка, точь-в-точь, и на четвёртом указе, и на пятом.
      lavrova: So the President never signed it. | То есть президент его не подписывал.
      me: I doubt he even knew the decree existed. Somebody brought him papers, and somebody had a stamp. | Думаю, он и не знал, что такой указ есть. Кто-то носил ему бумаги, а у кого-то была печать.
      lavrova: “Until cancelled in writing.” Kostya, nobody’s ever cancelled it. | «До письменной отмены». Костя, его никто никогда не отменял.`); clue('stamp');
  } },

  { id: 'm-doors', where: 'chamber', hint: 'You’re reading your report out to the Chamber tonight. All of it, with the numbers. Karelin’s heard. Get to the <b>Chamber</b> early.', title: 'ДВЕРИ', sub: 'They lock the doors', run: async () => {
    await evening(18.5); const p = spot('chamber'); await see('keeper', beside(p, 0.8, 0.6), '', 'The goalkeeper’s standing in the doorway. He’s filling it.', `
      keeper: They’ve put a chain on the back door. And there’s a man with a paper from the Prime Minister. | На заднюю дверь цепь повесили. И там человек с бумагой от премьера.
      me: What does it say? | Что в ней?
      keeper: “The Chamber is dissolved.” Does that mean we can go home? | «Палата распущена». Это значит, можно домой?`); await st.say(`
      karelin: Citizens. The Chamber has worked very hard, and it deserves a rest. In March you’ll choose a new President. I shall be standing. | Граждане. Палата много потрудилась и заслужила отдых. В марте вы выберете нового президента. Я буду баллотироваться.
      me: He’s sealed the report in with us. | Он отчёт вместе с нами опечатал.`); while ((await lock({ pins: 5, speed: 0.9 })) !== 'open') await wait(0.3); snd.play('clank'); await fight(beside(p, 4, 2), 4, 'The chain’s off. <b>Now the men who put it on. 1 of 2</b>', { looks: ['guard'], hp: 60 }); await leg(async () => { const g = st.gang(beside(p, 0, 2.4), 5, { looks: ['guard', 'rival'], hp: 60, hit: 9, bat: 1, gun: 1 }); const K = cast('keeper', beside(p, 1, 0.6)); K.team = 'you'; K.mode = 'follow'; K.safe = true; void chat('keeper: Nothing gets past me! Nothing ever got past me! | Мимо меня ничего не пройдёт! Никогда не проходило!'); await beaten(g, 'And the front steps. The goalkeeper’s in the doorway, saving things. <b>2 of 2</b>'); }); await drive(null, p, 'Get the report to the yards. First <b>Kropotkinskaya</b>.', spot('m3'), { waves: [{ at: 50, n: 1 }, { at: 280, n: 1 }], kind: ['volga'], hp: 62, v: 20 }); await leg(async () => { mine(); await wheels('Back in the car.', mine(), 6); await road.run(G.car, ['Forty pages, and every yard copies one. <b>Smolenskaya</b>. <b>2 of 4</b>', '<b>Barrikadnaya</b>. They’ve got a school full of pens. <b>3 of 4</b>', 'And the last page, to <b>Nyura’s</b>. <b>4 of 4</b>'], [spot('m5'), spot('m6'), spot('nyura')], { waves: [{ at: 200, n: 1 }, { at: 800, n: 2 }], block: 1000, kind: ['volga', 'bumer'], hp: 64, v: 20, r: 17 }); }); await later(7, '7:00', 'Sixty-four yards, in pencil'); await see('lavrova', beside(spot('nyura'), 0.8, 0.2), 'nina', 'There’s a page of it on every door in the street.', `
      lavrova: Eleven thousand copies, by hand. Some of them have corrected your spelling. | Одиннадцать тысяч экземпляров, от руки. Кое-кто даже ваши ошибки исправил.
      me: He’ll be President in March. And then there’ll be nothing left to hold on to. | В марте он станет президентом. И тогда нам не за что будет ухватиться.
      lavrova: There’s one floor left, Kostya. | Один этаж остался, Костя.
      nyura: Telephone! There’s a woman! She says she gets people elected, and have you got a decent tie? | Телефон! Женщина какая-то! Говорит, она людей на выборы водит, и спрашивает, есть ли у тебя приличный галстук!`); mark('honest'); clue('lastfloor');
  } },
];
void far; void rnd; void step; void todo; void until; void now; void ram; void beats; void leave; void calmly; void follow; void view; void unview; void pickup; void wave; void soon;

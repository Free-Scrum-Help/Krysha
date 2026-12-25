// The main story, 1992 to 1994. Each line of script is 'who: English | Russian'.
import { S, TRADE, mine, takeRoof, can, pay, rnd, pick, clamp, far, dollars } from './state.js';
import { ownerOf, up } from './trade.js';
import { toasts, bench } from './games.js';
import { cam, leave } from './player.js';
import { Person } from './people.js';
import * as st from './stage.js';
import * as input from './input.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, talk, choose, black, evening, join, mate, crewed, lean, faceOff, near, you, flop, Fail, heard } from './stage.js';
let G; export const init = (g) => (G = g);
const Z = () => ownerOf('zina') || cast('zina', at('zina', 1.5, -0.5));

export const ACT1 = [
  { id: 'home', at: 0, where: 'platform', title: 'ДЕМБЕЛЬ', sub: 'Coming home', run: async () => {
    const p = at('platform'), y = G.you; y.x = p.x; y.z = p.z + 4; y.face = Math.PI / 2; cam.yaw = Math.PI / 2; snd.play('train'); S.hour = 9;
    G.stone(5, { name: 'НИКОЛАЙ', nick: 'Дёмин', years: '1944 – 1990', look: 'father' });
    const L = cast('lyokha', { x: -222, z: -34, face: -1.6 }); G.bring('kopeyka', -206.4, -30, 0, '#C8C2A8'); await wait(4.4);
    await go('Your friend Lyokha’s waiting outside the station. Walk round to him.', L, 3.2);
    await talk(L, `
      lyokha: Kostya! Two years! And you’re still wearing the coat! | Костян! Два года! И всё в той же шинели!
      me: They let you keep it. | Сказали: носи, не жалко.
      lyokha: Your mum’s made soup. She’s been up since five. | Мать борща наварила. С пяти утра на ногах.
      lyokha: And I got your dad’s old car going. You drive. I’ve seen how I drive. | А я батину твою машину завёл. Садись за руль. Я-то знаю, как я вожу.`);
    const q = join('lyokha', L); if (q !== L) { q.x = L.x; q.z = L.z; q.face = L.face; L.remove(); }
    todo(`Get in the car. ${input.touch ? '' : '<b>F</b>'}`, G.garage.all.find((c) => c.yours)); await until(() => G.car?.yours);
    const news = chat(`
      lyokha: They let go of the prices on the second of January. Everything, all in one day. | Второго января цены отпустили. Все сразу, в один день.
      lyokha: Bread was sixty kopecks. Now it’s nearly four roubles. | Хлеб был шестьдесят копеек. Теперь почти четыре рубля.
      lyokha: The factory’s stopped paying people. They got their wages in saucepans. | На заводе денег не платят. Зарплату кастрюлями выдали.
      me: Did you go to Dad’s funeral? | А на похоронах отца ты был?
      lyokha: I carried him. I went to the army office and shouted, so they’d let you come. They said a funeral isn’t a reason. | Я гроб нёс. Я в военкомат ходил, орал, чтоб тебя отпустили. Сказали, похороны не причина.`, 0.8);
    await go('Drive home, to Old Town.', { x: -159, z: -7 }, 7);
    const M = cast('mum', at('home', 0, 0.4)); await go('Go and see Mum.', M, 3); await news;
    await talk(M, `
      mum: Oh, look at you. You’re so thin. | Ой, ты посмотри на себя. Худой какой!
      me: I’m the same as I was, Mum. | Какой был, такой и есть, мам.
      mum: I had nine thousand roubles in the savings bank, for a flat for you. Yesterday I went to ask. It’d buy a pair of boots. | У меня на книжке девять тысяч лежало, тебе на квартиру. Вчера пошла, спросила. Сапоги на них купить можно.
      me: Mum. What was Dad doing on the factory roof? | Мам. А что отец на крыше делал?
      mum: Clearing the snow, they said. He slipped. | Снег чистил, сказали. Поскользнулся.
      me: It was October. There wasn’t any snow. | Так ведь октябрь был. Какой снег?
      mum: Your soup’s going cold, Kostya. | Борщ стынет, Костя.
      me: I’ll find a job. | Я работу найду.
      mum: Where, love? Go and see Zina at the kiosk. She might want some boxes lifting. | Где, сынок? Сходи к Зине в ларёк. Может, ей ящики таскать надо.`);
    S.hp = 100; free(M); G.after(20, () => M.remove()); } },

  { id: 'kiosk', at: 0, where: 'zina', hint: 'Go and see Zina at the <b>kiosk</b>.', title: 'ЛАРЁК', sub: 'The kiosk', run: async () => {
    const z = Z(), p = at('zina'), a = foe('drunk', at('zina', -1.2, 0.3), { code: 'drunk', mode: 'stand', hp: 30, hit: 5, slow: 1.4, sway: 0.7 }), b = foe('lad', at('zina', 0.4, 0.8), { code: 'lad', mode: 'stand', hp: 34, hit: 5, slow: 1.3 }); a.face = b.face = p.face + Math.PI; a.watch = b.watch = false;
    await go('Two men are bothering Zina at her kiosk.', p, 6);
    await say(`
      zina: I’ve told you, you’ve had four bottles, and you’ve paid for none! | Я вам русским языком говорю: четыре бутылки взяли, ни за одну не заплатили!
      lad: So this makes five. What are you going to do about it? | Ну, значит, пятая будет. И чего ты сделаешь?
      drunk: And who’s this in the coat? A tank driver? | А это кто в шинели? Танкист, что ли?`);
    a.mode = b.mode = 'fight'; G.hud.page(input.touch ? 'The fist hits. Hold the shield to block. The arrow dodges.' : 'Left click to hit. Hold right click to block. Space to dodge.');
    await beaten([a, b], 'See them off.'); await wait(1.2); await go('Talk to Zina.', z, 3);
    await talk(z, `
      zina: Every night they come. Every single night. | Каждую ночь приходят. Каждую божью ночь.
      zina: The militsiya said to ring them when somebody gets killed. | В милиции сказали: убьют, тогда и звоните.
      zina: Here. It’s what I’d have lost anyway. And a bottle, it’s good for bruises. | Держи. Всё равно бы отняли. И бутылку возьми, к синякам прикладывать.
      zina: Would you come by every month? I’d pay you. I’d sooner pay you than them. | Ты бы заходил раз в месяц, а? Я бы платила. Лучше тебе, чем этим.`);
    G.you.play('give', 1); z.play('give', 1); G.gain(44); S.vodka += 1; takeRoof('zina', 'fair'); S.roofs.zina.mood = 85; S.flags.paidFirst = true; up(3); await wait(1); mate('lyokha');
    await say(`
      lyokha: You know what that’s called, don’t you? | Ты хоть знаешь, как это называется?
      me: Helping Zina. | Зине помочь.
      lyokha: It’s called a roof. A krysha. And there are a lot of kiosks in this town. | Это называется крыша. А ларьков в городе много.`);
    G.hud.card('КРЫША', 'Zina pays you a fifth of what she makes, every month', 4); await wait(3); if (!input.touch) G.hud.page('V to drink. It dulls the pain, and then it dulls you.'); } },

  { id: 'gym', at: 1, where: 'gym', hint: 'Lyokha’s waiting at the <b>gym</b>, on the Estate.', title: 'КАЧАЛКА', sub: 'The gym', run: async () => {
    const t = cast('tolik', at('gym', 1.6, 0.2)); mate('lyokha'); await go('Lyokha knows a gym in a basement on the Estate.', at('gym'), 3.2);
    await talk(t, `
      tolik: It’s ten roubles, and you put the weights back. | Десять рублей. И блины за собой убирать.
      lyokha: Tolik! This is Kostya. Tolik was going to lift for the Soviet Union. | Толян! Это Костя. Толик за Советский Союз должен был выступать.
      tolik: At the Olympics. I trained for six years. | На Олимпиаде. Шесть лет готовился.
      tolik: Then there wasn’t a Soviet Union. | А потом Союза не стало.
      me: So what are you doing now? | И чем теперь занимаешься?
      tolik: Lifting. Show me what you’ve got. | Поднимаю. Покажи, что можешь.`);
    const n = await bench('tolik'); if (now.stop) throw new Fail();
    await talk(t, (n > 5 ? 'tolik: That’s not bad, for a tank driver. | Для танкиста неплохо.' : 'tolik: My gran does more than that, and she’s dead. | Моя бабка больше жмёт. А она умерла.') + `
      me: Zina at the kiosk pays me to keep people off her. There are others who would. | Мне Зина из ларька платит, чтоб её не трогали. Другие тоже бы платили.
      tolik: Do I have to talk to anybody? | А разговаривать надо?
      me: No. You just have to stand there. | Нет. Просто стоять.
      tolik: I can do that. | Стоять могу.`);
    const q = join('tolik', t); q.x = t.x; q.z = t.z; t.remove(); G.hud.card('Tolik', 'He’s with you now', 3); up(2); } },

  { id: 'roof', at: 2, where: 'home', hint: 'Lyokha’s had an idea. He’s outside <b>your flat</b>.', title: 'ПОД КРЫШЕЙ', sub: 'Who’s your roof?', run: async () => {
    mate('lyokha'); await say(`
      lyokha: Right. The station pies, the all-night kiosk, the flowers, the video place. None of them have got anybody. | Так. Пирожки на вокзале, ночной ларёк, цветы, видеосалон. Ни у кого никого нет.
      lyokha: You ask who their roof is. If they haven’t got one, that’s you. | Спрашиваешь: кто крыша? Если никого, значит, ты.
      lyokha: And leave the flowers to me. No reason. | А цветы я на себя беру. Просто так.`);
    const all = ['station', 'estate', 'flowers', 'video'], need = Math.min(2, 4 - all.filter((k) => S.roofs[k]?.by === 'you').length); let got = 0, was = -1; const off = G.on('roof', () => got++);
    try { const next = () => all.filter((k) => S.roofs[k]?.by !== 'you').map((k) => G.city.spots[k]).sort((a, b) => far(a.x, a.z, G.you.x, G.you.z) - far(b.x, b.z, G.you.x, G.you.z))[0]; await until(() => { if (got !== was) { was = got; G.hud.job(`Become the roof for two businesses. <b>${got} of ${need}</b>`); } const n = next(); if (n && !G.mark?.fare) aim(n); return got >= need; }); } finally { off(); }
    await wait(4); mate('lyokha'); mate('tolik'); await say(`
      lyokha: Go round once a month and pick up the envelopes. They light up on your map. | Раз в месяц обходишь и забираешь конверты. На карте загорятся.
      tolik: I just stood there. | Я просто стоял.
      lyokha: You stood there beautifully. | Ты прекрасно стоял.`); } },

  { id: 'stone', at: 3, where: 'home', hint: 'Mum’s asked you to take some flowers to the <b>cemetery</b>. She’s got them at home.', title: 'КАМЕНЬ', sub: 'The stone', run: async () => {
    const M = cast('mum', at('home', 0, 0.4)); await go('Get the flowers from Mum.', M, 3);
    await talk(M, `
      mum: Take these to your dad. I went on Saturday, but he liked it when there were a lot. | Отвези отцу. Я в субботу была, но он любил, когда много.
      mum: You’ll see the stone. Don’t be cross. | Там камень увидишь. Ты только не ругайся.
      me: Why would I be cross? | А чего мне ругаться?
      mum: Just don’t be. | Просто не ругайся.`);
    G.you.hold('roses'); free(M); G.after(20, () => M.remove()); const s = G.city.stones[5], men = [foe('worker', { x: s.x - 6, z: s.z + 2.6, face: Math.PI }, { mode: 'stand', hp: 40 }), foe('lad', { x: s.x - 7.6, z: s.z + 2.4, face: Math.PI }, { code: 'lad', mode: 'stand', hp: 42 }), foe('worker', { x: s.x + 5, z: s.z + 2.6, face: Math.PI }, { mode: 'stand', hp: 44 })]; men[2].hold('bat'); men.forEach((m) => (m.watch = false));
    let t = 0; st.each((dt) => { t -= dt; if (t < 0) { t = rnd(0.7, 1.6); const m = pick(men); if (!m.down && m.mode === 'stand') { m.play('jab', 0.5); snd.play('clank'); } } });
    await go('Take the flowers to your dad.', { x: s.x, z: s.z + 5 }, 7); if (G.car) leave(true);
    await say(`
      me: What are you doing? | Вы чего тут делаете?
      lad: What does it look like? It’s bronze. They won’t miss it. | А на что похоже? Бронза. Им уже не надо.
      me: That one’s my father. | Это мой отец.`);
    loose(men); await beaten(men, 'Get them off the graves.'); await wait(1); const m = cast('mason', { x: s.x + 9, z: s.z + 4, face: -1.6 }); await go('The mason’s come out to look.', m, 3);
    await talk(m, `
      mason: They take the letters off. Half this row hasn’t got a name any more. | Буквы сдирают. Полряда уже без фамилий стоит.
      me: Who put this one up? Nikolai Dyomin. | А этот кто ставил? Николай Дёмин.
      mason: I did. Black granite, three metres. That’s a boss’s stone, that is. He was a fitter. | Я ставил. Чёрный гранит, три метра. Это начальственный камень. А он слесарь был.
      me: Mum says the factory paid. | Мать говорит, завод заплатил.
      mason: The factory hasn’t paid for a nail since eighty-nine. A man came. Good coat. New notes. He wanted it done by Friday, and he didn’t want a receipt. | Завод с восемьдесят девятого гвоздя не купил. Человек приходил. Хорошее пальто, новые бумажки. Просил к пятнице и без квитанции.
      me: Who? | Кто?
      mason: I’ve got a bad memory. It’s why I’m still here and they’re under there. | У меня память плохая. Потому я тут, а они там.`);
    G.you.hold(null); mate('lyokha'); await say(`
      lyokha: Nobody buys a stranger a stone like that. | Чужому человеку такой камень не ставят.
      me: No. Only if you owe him one. | Нет. Только если должен.`); S.soul += 1; up(1); G.hud.card('КТО ЗАПЛАТИЛ?', 'Somebody bought your father’s gravestone', 4); } },

  { id: 'strelka', at: 5, where: 'zina', hint: 'Zina sounds frightened. Go to the <b>kiosk</b>.', title: 'СТРЕЛКА', sub: 'The meeting', run: async () => {
    const z = Z(); await go('Zina needs to see you.', at('zina'), 3);
    await talk(z, `
      zina: Three men came. In leather jackets, in June. | Трое приходили. В кожаных куртках, в июне.
      zina: They said this street belongs to the Centre. They said you’re to meet them tonight, on the wasteland. | Сказали, улица эта под Центром. И чтоб ты сегодня вечером на пустырь пришёл.
      zina: Don’t go, Kostya. | Не ходи, Костя.
      me: If I don’t go, they’ll be back here tomorrow. | Не пойду, так они завтра опять к вам придут.`);
    await evening(); const w = at('waste'), K = foe('kastet', { x: w.x, z: w.z - 3.5, face: 0 }, { code: 'kastet', mode: 'stand', hp: 70, hit: 9, wary: true, watch: true }), a = foe('rival', { x: w.x - 1.8, z: w.z - 4.2, face: 0 }, { mode: 'stand', hp: 46 }), b = foe('lad', { x: w.x + 1.8, z: w.z - 4.2, face: 0 }, { mode: 'stand', hp: 42 }); G.garage.make('bumer', w.x + 6, w.z - 8, -0.6);
    const all = [K, a, b]; all.forEach((n) => (n.idle = n.pose = 'arms')); await go('Meet them on the wasteland. Bring the lads.', w, 4.5); if (G.car) leave(true); K.safe = true;
    await talk(K, `
      kastet: So you’re the roof. I thought you’d be taller. | Так это ты крыша? Я думал, повыше будешь.
      me: I thought you’d be more people. | А я думал, вас побольше будет.
      kastet: I’m Kastet. This town’s got a Centre, and the Centre’s got everything in it. That includes your auntie with the chewing gum. | Я Кастет. В этом городе есть Центр, и всё, что в городе, оно под Центром. И тётка твоя с жвачкой тоже.`);
    const c = await choose([{ icon: 'eye', title: 'Stare him down', sub: 'If it works, nobody gets hurt.' }, { icon: 'fist', title: 'Hit him first', sub: 'He’s in the middle of a sentence.' }]); K.safe = false; let won = false;
    if (c === 0) { await say('me: She pays me. So you’d have to take it off me. | Она мне платит. Так что забирать придётся у меня.'); const r = await lean(K, { from: 0.6, width: 0.16 + S.crew.length * 0.02, shake: 0.7 });
      if (r === 'ok') { won = true; S.nerve += 0.6; await say(`
        kastet: You’re not right in the head. | Больной ты какой-то.
        kastet: All right. That street’s yours. For now. | Ладно. Улица твоя. Пока.`); } else await say(r === 'weak' ? 'kastet: He’s shaking. Look at him, he’s shaking! | Да он трясётся! Гляньте, трясётся!' : 'kastet: Did you hear how he talked to me? Get him! | Слыхали, как он со мной базарит? Вали его!');
    } else st.hurt(K, 26, G.you, { push: 3 });
    if (!won) { all.forEach((n) => (n.mode = 'fight')); await beaten(all, 'Put Kastet and his friends on the floor.'); await wait(1); } else all.forEach((n) => { n.team = 'civ'; st.walkOff(n, 1, -0.6, 1.8); });
    const P = cast('palych', { x: w.x + 9, z: w.z - 3, face: -1.6 }); await wait(1.4); await say('palych: That’ll do. That’ll do. | Хватит. Хватит, ребятки.'); await go('An old man’s got out of the car. See what he wants.', P, 3);
    await talk(P, `
      palych: My name’s Viktor Palych. I look after the Centre. Those were mine. | Меня Виктор Палыч зовут. Я за Центром смотрю. Это мои были.
      palych: Dyomin, aren’t you? I knew a Dyomin. He had the same chin. | Дёмин, верно? Знал я одного Дёмина. Такой же подбородок.
      me: My father. | Мой отец.
      palych: Yes. Well. | Да. Ну что ж.
      palych: Work with me. Keep what you’ve got. A fifth of it goes in the pot, for the lads in prison and their mothers. And nobody from the Centre touches you. | Иди ко мне. Что твоё, то твоё. Пятую часть в общий котёл, пацанам на зону и матерям ихним. И никто из Центра тебя не тронет.
      palych: Or don’t. It’s a free country now, they tell me. | А хочешь, не иди. Страна теперь, говорят, свободная.`);
    const d = await choose([{ icon: 'hand', title: 'Shake his hand', sub: 'You pay in every month, and the Centre leaves your places alone.' }, { icon: 'no', title: 'Say no', sub: 'You keep it all. They’ll come for it, and people will talk about you.' }]);
    if (d === 0) { G.you.play('shake', 1.6); P.play('shake', 1.6); S.flags.under = true; await say('palych: Good lad. Buy yourself a jacket. | Молодец. Куртку себе купи.'); up(3); } else { S.flags.war = true; S.nerve += 0.5; await say('palych: Pity. I’ll send flowers. | Жаль. Цветы пришлю.'); up(7); } free(P); G.after(15, () => P.remove()); } },

  { id: 'copper', at: 7, where: 'works', hint: 'An old friend of your dad’s wants a word, at the <b>factory gates</b>.', title: 'МЕДЬ', sub: 'Copper', run: async () => {
    const F = cast('foreman', at('works', 2, 0)); await go('Find Stepanych at the factory gates.', F, 3.2);
    await talk(F, `
      foreman: You’re Kolya’s boy. I worked next to your dad for nineteen years. | Ты Колин сын. Я с твоим отцом девятнадцать лет за одним станком стоял.
      foreman: The factory’s been shut since spring. So why do lorries go out of the gates every Thursday night? | Завод с весны стоит. А чего тогда каждый четверг по ночам фуры из ворот выходят?
      me: What’s in them? | И что в них?
      foreman: Your dad asked that. Out loud. | Твой отец тоже спросил. Вслух.
      foreman: I’ve got a wife and a bad heart. You’ve got a car. | У меня жена и сердце. А у тебя машина.`);
    if (S.hour < 21 && S.hour > 4) await black(() => { S.hour = 22; }); F.mode = 'script'; F.script = (dt) => st.step(F, -1, -0.4, 1.4, dt);
    todo('Get in a car, and wait near the gates. The lorry’s about to leave.'); await until(() => { aim(G.car ? at('works', 0, 6) : G.garage.all.find((c) => c.yours) || at('works')); return G.car && near(at('works'), 45); }); const t = st.drives('truck', [[1, 2], [2, 2], [3, 2], [3, 3], [2, 3], [2, 4], [1, 4], [1, 3]], 9.5, '#4B6E4F'); await wait(0.8); mate('lyokha');
    G.after(4, () => now.job && chat(`
      lyokha: Not so close. He’ll see us. | Не жмись так. Заметит.
      lyokha: And not so far, or we won’t see him. | И не отставай, а то потеряем.
      me: Do you want to drive? | Может, ты поведёшь?
      lyokha: God, no. | Боже упаси.`, 2));
    await st.tail(t, 'Follow the lorry, and don’t let him see you.'); t.ai = null; t.held = false; t.vx = t.vz = 0; const d = at('depot', 0, 3), D = cast('director', { x: d.x + 1, z: d.z - 1.2, face: 0 }), K = cast('kastet', { x: d.x + 1, z: d.z + 1, face: Math.PI }); D.watch = K.watch = false; const men = gang({ x: d.x + 4, z: d.z + 5, face: 1.57 }, 3, { stand: true, hp: 44 }); men.forEach((n) => (n.watch = false));
    await go('He’s stopped by the railway yard. Get out, and go and listen.', { x: d.x + 7, z: d.z - 6 }, 5, { foot: true });
    await say(`
      director: Twenty-two tons. The same as last month. | Двадцать две тонны. Как в прошлом месяце.
      kastet: The old man says hello. He says: no more clever people on the roof. | Старик привет передаёт. И чтоб больше никаких умников на крыше.
      director: There’s nobody left to be clever. | А умничать уже некому.
      lyokha: Did he say roof? | Он сказал «на крыше»?`);
    const c = await choose([{ icon: 'fist', title: 'Take the lorry back to the factory', sub: 'There are three of them, and it’s worth nothing to you.' }, { icon: 'cash', title: 'Take it, and sell it', sub: 'Copper’s copper. Somebody’s going to.', price: '$600' }, { icon: 'eye', title: 'Remember their faces, and go', sub: 'They don’t have to know you were here.' }]);
    D.mode = 'flee'; D.from = G.you; D.fright = 8; free(D); K.mode = 'flee'; K.from = G.you; K.fright = 8; free(K); if (c < 2) { t.lent = true; now.bin.push({ remove: () => (t.lent = false) }); loose(men); await beaten(men, 'Get past his men.');
      const to = c ? at('garage') : at('works', 0, 4); await st.fetch1(t, 'Get in the lorry.', to, c ? 'Take it to the garages. Shurup’s cousin buys metal.' : 'Take the copper back where it came from.', { r: 11 });
      if (c) { G.gain(600, true); S.flags.copper = 'sold'; S.soul -= 1; up(4); await say(`
        lyokha: Six hundred dollars! That’s the most money I’ve ever smelled. | Шестьсот долларов! Я столько денег в жизни не нюхал.
        me: It was the factory’s. | Это заводское было.
        lyokha: Yeah. I know. | Да. Я знаю.`); } else { S.flags.copper = 'back'; S.soul += 2; up(4); const F2 = cast('foreman', at('works', 3, 2)); await go('Tell Stepanych.', F2, 3); await talk(F2, `
        foreman: You brought it back? All of it? | Ты назад привёз? Всё?
        foreman: Nobody’s ever brought anything back. I don’t know which form that is. | Сроду никто ничего назад не привозил. Я и бланка такого не знаю.
        foreman: He’d have been proud of you. And then he’d have told you off for the gearbox. | Он бы тобой гордился. А потом бы за коробку передач отругал.`); }
    } else { men.forEach((m) => { m.team = 'civ'; free(m); }); S.flags.copper = 'seen'; S.nerve += 0.4; await say(`
        me: He went up there to count the lorries. | Он туда машины считать лазил.
        lyokha: You can see both gates from up there. | Оттуда оба выезда видать.`); } } },

  { id: 'load', at: 9, where: 'depot', hint: 'Somebody at the <b>station yard</b> is asking for you.', title: 'ГРУЗ', sub: 'The load', run: async () => {
    const p = at('depot'), s = cast('sanya', { x: p.x, z: p.z, face: 1.57 }); await go('There’s a driver at the station yard who needs somebody with him.', p, 4);
    await talk(s, `
      sanya: Are you Kostya? I’m Sanya. I was in Afghanistan, so I don’t need the speech. | Костя? Я Саня. Я в Афгане был, так что речей не надо.
      sanya: That’s four hundred boxes of spirit from Holland. It says it’s for cleaning windows. People drink it. | Четыреста ящиков спирта. Голландский. Написано: для мытья окон. Народ пьёт.
      sanya: The last two drivers got stopped on the way to the market. One of them’s still in hospital. | Двух водил уже тормознули по дороге на рынок. Один до сих пор в больнице.
      me: So who’s driving? | А кто за рулём?
      sanya: You are. I’ll be busy. | Ты. Я занят буду.`);
    const t = G.garage.make('truck', -192.5, 57, Math.PI, '#4B6E4F'); t.lent = true; t.hp = 520; now.bin.push({ remove: () => { if (!t.gone && G.car !== t) G.garage.remove(t); } }); todo('Get in the truck.', t); await until(() => G.car === t); const q = join('sanya', s); q.x = s.x; q.z = s.z; q.gun = true; s.remove(); await until(() => { aim(t); return q.inCar === t || (q.wait > 3 && ((q.inCar = t), t.seats.push(q), true)); });
    const M = { x: -150, z: 3 }, off = hunted(t, q, 2); try { todo('Drive the truck to the market. Don’t let them stop you.', M); await until(() => { aim(M); if (t.hp <= 0 || t.gone) flop('The truck’s finished, and so is the spirit.'); return G.car === t && far(t.x, t.z, M.x, M.z) < 16; }); } finally { off(); }
    await until(() => Math.hypot(t.vx, t.vz) < 2.5 || ((G.car && (G.car.hand = 1)), G.car && (G.car.vx *= 0.95), G.car && (G.car.vz *= 0.95), false)); leave(true); G.gain(450, true); up(5); S.nerve += 0.3; mate('sanya'); await wait(0.6);
    await say(`
      sanya: That’s the first time I’ve been driven by somebody worse than the army. | Первый раз меня везёт кто-то хуже, чем в армии.
      sanya: I’ll stay, if you’ll have me. It’s quiet at home. | Я останусь, если возьмёшь. Дома тихо очень.`); G.hud.card('Sanya', 'He’s with you now, and he’s brought something wrapped in a blanket', 4); } },

  { id: 'notebook', at: 11, where: 'home', hint: 'Mum’s rung. Something about your dad’s <b>garage</b>. Go home first.', title: 'ТЕТРАДЬ', sub: 'The notebook', run: async () => {
    const M = cast('mum', at('home', 0, 0.4)); await go('Ask Mum what’s happened.', M, 3);
    await talk(M, `
      mum: I went to your dad’s garage for some jars, and the lock’s off. There’s somebody in there. | Пошла к отцу в гараж за банками, а замок сорван. И внутри кто-то есть.
      me: What would anybody want in there? It’s spanners and jam. | Да что там брать? Ключи да варенье.
      mum: He kept a notebook. He used to take it to work in his sandwiches. | Он тетрадку вёл. На работу в бутербродах носил.`);
    free(M); G.after(20, () => M.remove()); const g = at('garage2'), t = cast('shurup', { x: g.x, z: g.z, face: 0 }); t.watch = false; t.hold('case'); await go('Get to the garages. Somebody’s in your dad’s.', g, 13); if (G.car) leave(true);
    await say(`
      me: Hey! | Эй!
      shurup: Oh, hell. | Ой, ёлки.`); await st.chase(t, 'After him! He’s got the notebook.', { v: 5.7 });
    await talk(t, `
      shurup: Not the hands! Not the hands, I work with them! | Только не по рукам! Не по рукам, я ими работаю!
      me: That’s my father’s. | Это моего отца.
      shurup: I didn’t know it was anybody’s! I just open things! Kastet gave me fifty dollars, for a school exercise book. | Да я не знал, что чьё-то! Я просто открываю! Мне Кастет полста баксов дал. За школьную тетрадку!
      shurup: He had a lovely set of spanners, your dad. I put them back in order of size. | Ключи у него, кстати, загляденье. Я их обратно по размеру разложил.`);
    t.hold(null); G.you.hold('case'); const c = await choose([{ icon: 'hand', title: 'Take him on', sub: 'He can start anything with a spoon.', price: '$50 a month' }, { icon: 'run', title: 'Let him go', sub: 'He’ll tell Kastet he found nothing.' }]);
    if (c === 0) { await say(`
        me: What do they call you? | Звать-то тебя как?
        shurup: Shurup. It means a screw. I hold things together. | Шуруп. Я всё скрепляю.
        me: You’re with me now. | Со мной теперь будешь.`); const q = join('shurup', t); q.x = t.x; q.z = t.z; t.remove(); G.hud.card('Shurup', 'He’s with you now. Count your spoons.', 3); } else { st.walkOff(t, 1, 0.3, 3.4); S.soul += 1; }
    mate('lyokha'); await say(`
      lyokha: What does it say? | Чего там написано?
      me: Dates. Lorries. Tons. And the same thing after every line. | Даты. Машины. Тонны. И в конце каждой строчки одно и то же.
      me: Seen from the roof. | «Видел с крыши».
      lyokha: So he wasn’t clearing any snow. | Значит, не снег он чистил.`); G.arm(); S.flags.book = true; up(2); G.hud.card('ВИДЕЛ С КРЫШИ', 'Your father counted the lorries, and somebody noticed', 4); } },
];
// Cars that come after another car, and won't leave it alone
export const hunted = (t, gunner, n = 2, { kind = 'devyatka', hp = 70, v = 21 } = {}) => {
  const chasers = []; const send = () => { const c = G.garage.cruise(t, kind); if (!c) return void G.after(1, () => now.job && !now.stop && chasers.length < n && send()); c.ai = null; c.hunter = true; c.crewIn = 1; c.hp = hp; chasers.push(c); }; for (let i = 0; i < n; i++) G.after(i * 13 + 0.1, () => now.job && !now.stop && send()); let told = 0;
  const off = G.each((dt) => { for (const c of chasers) { if (c.gone || c.hp <= 0) { c.held = false; continue; } c.held = true; const d = far(c.x, c.z, t.x, t.z); if (d < 40 && !told) { told = 1; if (gunner) G.bark(gunner, 'herethey'); } const l = G.city.ray(c.x, 1, c.z, t.x, 1, t.z) > 0.95; if (l) G.garage.steerTo(c, t.x + t.vx * 0.5, t.z + t.vz * 0.5, v); else { c.path2 = (c.path2 || 0) - dt; if (c.path2 <= 0 || far(c.x, c.z, c.tx, c.tz) < 9) { c.path2 = 6; const a = st.node(c), g = st.node(t), sx = Math.sign(g[0] - a[0]), sz = Math.sign(g[1] - a[1]), w = Math.abs(g[0] - a[0]) >= Math.abs(g[1] - a[1]), s = st.spotOf([a[0] + (w ? sx : 0), a[1] + (w ? 0 : sz)]); c.tx = s.x; c.tz = s.z; } G.garage.steerTo(c, c.tx, c.tz, v - 3); }
    if (gunner?.inCar && d < 20 && rnd() < dt * 0.55) { snd.play('shot', 5); G.look.burst(c.x, 1, c.z, { n: 9, col: '#FFD88A', v: 2 }); c.hp -= 24; if (c.hp <= 0) G.bark(gunner, 'oneless'); } } });
  const stop = () => { off(); chasers.forEach((c) => { c.held = false; c.hunter = false; }); }; now.bin.push({ remove: stop }); return stop;
};

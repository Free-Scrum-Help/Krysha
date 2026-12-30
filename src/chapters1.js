// The main story, 1992 to 1994. Each line of script is 'who: English | Russian'.
import { S, TRADE, backing, mine, takeRoof, can, pay, rnd, pick, clamp, far, dollars } from './state.js';
import { ownerOf, up } from './trade.js';
import { toasts, bench } from './games.js';
import { cam, leave } from './player.js';
import { Person } from './people.js';
import * as st from './stage.js';
import { hunted, roam, stow, run as drive } from './road.js';
import * as input from './input.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, free, gang, loose, beaten, say, chat, talk, choose, black, evening, join, mate, crewed, lean, faceOff, near, you, flop, Fail, heard } from './stage.js';
let G; export const init = (g) => (G = g);
const Z = () => ownerOf('zina') || cast('zina', at('zina', 1.5, -0.5));

// The first thing anybody sees: the Moscow train coming in out of the fog, the brakes, a lad in a coat, and the town he's come back to
const arrival = async (p, said) => {
  const y = G.you, R = G.city.rolling; G.cutting = true; G.hud.hide(true); void G.hud.fade(true, 0); y.x = p.x + 40; y.z = p.z + 60; let T = 0, shook = 0; const on = () => ['use', 'space', 'hit'].some((k) => input.eat(k)), rest = (s) => { let t = 0; return until(() => (t += G.dt) >= s || on()); }; /* E, a click or a tap moves it along */
  const sx = p.x - 8.4, film = (x, z, h, lx, ly, lz, fov) => (G.shot = { x, y: h, z, lx, ly, lz, cut: true, fov }), wife = cast('woman', { x: p.x + 1.4, z: p.z - 3.5, face: -1.4 }), man = cast('worker', { x: p.x - 1.2, z: p.z - 13, face: -0.6 }); for (const n of [wife, man]) { n.watch = false; n.fixed = true; }
  const off = st.each((dt) => { T += dt;
    if (T < 7) { const k = 192 - T * 12.4, nose = p.z - 52.4 + k; R.to(k); film(sx + 3.8, p.z + 52, 1.85, sx + 0.4, 2.35, Math.max(nose, p.z + 57), 46); if (nose < p.z + 64) { G.shake = 0.16; if (!shook++) snd.play('train'); } }
    else if (T < 12) { const u = Math.min(1, (T - 7) / 4.2); R.to(24 * (1 - u) ** 2); film(p.x - 3, p.z + 14 + (T - 7) * 0.12, 2.7, p.x - 7, 2.25, p.z - 20, 54); if (T > 7.1 && shook < 1000) { shook = 1000; snd.play('brakes'); } }
    else if (T < 200) { const u = Math.min(1, (T - 12) / 8); film(p.x + 3.2 - u * 0.75, p.z + 6.8 - u * 0.65, 2.92, p.x - 0.35, 2.58, p.z + 3.9, 39); }
    else { const u = T - 200; film(p.x - 24 + u * 0.3, p.z + 40, 21 + u * 0.35, p.x + 46, 5, p.z - 10, 50); } });
  await wait(0.2); snd.play('rails'); void G.hud.fade(false, 1400); await rest(1.7);
  await st.say(said[0]);
  if (T < 6) T = 7; /* somebody who's seen it before */ await until(() => T >= 11.9 || on()); y.x = p.x; y.z = p.z + 4; y.face = Math.PI / 2; y.hold('bag'); wife.fixed = man.fixed = false; st.walkOff(wife, 1, 0.8, 1.3); st.walkOff(man, 1, 0.5, 1.2); T = Math.max(T, 12); await rest(0.9);
  await st.say(said[1]); await rest(0.5);
  T = 200; G.hud.card('ДЕМБЕЛЬ', 'Coming home', 3.6); await rest(1); await st.say(said[2]); await rest(1.1);
  await G.hud.fade(true, 450); off(); R.to(0); G.shot = null; G.cutting = false; G.hud.hide(false); G.arm(); void G.hud.fade(false, 600);
};

export const ACT1 = [
  { id: 'home', at: 0, where: 'platform', title: 'ДЕМБЕЛЬ', sub: 'Coming home', quiet: true, run: async () => {
    const p = at('platform'), y = G.you; S.hour = 9; G.stone(5, { name: 'НИКОЛАЙ', nick: 'Дёмин', years: '1944 – 1990', look: 'father' });
    const L = cast('lyokha', { x: -222, z: -34, face: -1.6 }); G.bring('kopeyka', -206.4, -30, 0, '#C8C2A8'); await arrival(p, [
      'me: I left one country, and I’m coming back to another. Same train, though. Same cold tea. | Уезжал из одной страны, а возвращаюсь в другую. Поезд тот же. И чай такой же холодный.',
      'me: Two years in the army. I got a coat, a ticket home, and a telegram about my father. | Два года в армии. Выдали шинель, билет домой и телеграмму про отца.',
      'me: Zavodogorsk. Nobody gets off here by mistake. | Заводогорск. Здесь случайно не выходят.']);
    y.x = p.x + 19.5; y.z = p.z + 33.5; y.face = cam.yaw = Math.atan2(L.x - y.x, L.z - y.z); cam.pitch = 0.12; y.hold('bag');
    await go('That’s your friend <b>Lyokha</b>, waiting outside the station. Go over to him.', L, 3.2);
    await talk(L, `
      lyokha: Kostya! Two years! And you’re still wearing the coat! | Костян! Два года! И всё в той же шинели!
      me: They let you keep it. | Сказали: носи, не жалко.
      lyokha: Your mum’s made soup. She’s been up since five. | Мать борща наварила. С пяти утра на ногах.
      lyokha: And I got your dad’s old car going. You drive. I’ve seen how I drive. | А я батину твою машину завёл. Садись за руль. Я-то знаю, как я вожу.`);
    const q = join('lyokha', L); if (q !== L) { q.x = L.x; q.z = L.z; q.face = L.face; L.remove(); }
    todo(`Get in the car. ${input.touch ? '' : '<b>F</b>'}`, G.garage.all.find((c) => c.yours)); await until(() => G.car?.yours);
    const news = chat(`
      lyokha: They let go of the prices just after New Year. Everything, all in one day. | После Нового года цены отпустили. Все сразу, в один день.
      lyokha: Bread was sixty kopecks. Now it’s nearly four roubles. | Хлеб был шестьдесят копеек. Теперь почти четыре рубля.
      lyokha: The factory’s stopped paying people. They got their wages in saucepans. | На заводе денег не платят. Зарплату кастрюлями выдали.
      me: Did you go to Dad’s funeral? | А на похоронах отца ты был?
      lyokha: I carried him. I went to the army office and shouted, so they’d let you come. They said a funeral isn’t a reason. | Я гроб нёс. Я в военкомат ходил, орал, чтоб тебя отпустили. Сказали, похороны не причина.`, 0.8);
    await go('Drive home, to Old Town.', { x: -159, z: -7 }, 7);
    const M = cast('mum', at('home', 0, 0.4)); await go('Go and see Mum.', M, 3); await news;
    await talk(M, `
      mum: Oh, look at you. You’re so thin. | Ой, ты посмотри на себя. Худой какой!
      me: I’m the same as I was, Mum. | Какой был, такой и есть, мам.
      mum: I had nine thousand roubles in the savings bank, for a flat for you. Yesterday I went to ask. It’d buy a pair of boots. | У меня на книжке девять тысяч лежало, тебе на квартиру. Вчера пошла, спросила. Теперь на них только сапоги купить можно.
      me: Mum. What was Dad doing on the factory roof? | Мам. А что отец на крыше делал?
      mum: Clearing the snow, they said. He slipped. | Снег чистил, сказали. Поскользнулся.
      me: What snow? It was May. | Какой снег? Май был.
      mum: Your soup’s going cold, Kostya. | Борщ стынет, Костя.
      me: I’ll find a job. | Я работу найду.
      mum: Where, love? Go and see Zina at the kiosk. She might want some boxes lifting. | Где, сынок? Сходи к Зине в ларёк. Может, ей ящики таскать надо.`);
    S.hp = Math.max(S.hp, 100); free(M); G.after(20, () => M.remove()); } },

  { id: 'kiosk', at: 0, where: 'zina', hint: 'Go and see Zina at the <b>kiosk</b>.', title: 'ЛАРЁК', sub: 'The kiosk', run: async () => {
    const z = Z(), p = at('zina'), a = foe('drunk', at('zina', -1.2, 0.3), { code: 'drunk', mode: 'stand', hp: 30, hit: 5, slow: 1.4, sway: 0.7 }), b = foe('lad', at('zina', 0.4, 0.8), { code: 'lad', mode: 'stand', hp: 34, hit: 5, slow: 1.3 }); a.face = b.face = p.face + Math.PI; a.watch = b.watch = false;
    await go('Two men are bothering Zina at her kiosk.', p, 6);
    await say(`
      zina: I’ve told you, you’ve had four bottles, and you’ve paid for none! | Я вам русским языком говорю: четыре бутылки взяли, ни за одну не заплатили!
      lad: So this makes five. What are you going to do about it? | Ну, значит, пятая будет. И чего ты сделаешь?
      drunk: And who’s this in the coat? A tank driver? | А это кто в шинели? Танкист, что ли?`);
    a.mode = b.mode = 'fight'; G.hud.page(input.touch ? 'The fist hits. Hold the shield to block. The arrow dodges.' : 'Left click to hit. Hold right click to block. Space to dodge. A yellow ! means he’s about to swing.');
    await beaten([a, b], 'See them off.'); await wait(1.2); await go('Talk to Zina.', z, 3);
    await talk(z, `
      zina: Every night they come. Every single night. | Каждую ночь приходят. Каждую божью ночь.
      zina: The militsiya said to ring them when somebody gets killed. | В милиции сказали: убьют, тогда и звоните.
      zina: Here. It’s what I’d have lost anyway. And a bottle, it’s good for bruises. | Держи. Всё равно бы отняли. И бутылку возьми, к синякам прикладывать.
      zina: Would you come by every day? I’d pay you. I’d sooner pay you than them. | Ты бы заходил каждый день, а? Я бы платила. Лучше тебе, чем этим.`);
    G.you.play('give', 1); z.play('give', 1); G.gain(44); S.vodka += 1; takeRoof('zina', 'fair'); S.roofs.zina.mood = 85; S.flags.paidFirst = true; up(3); await wait(1); mate('lyokha');
    await say(`
      lyokha: You know what that’s called, don’t you? | Ты хоть знаешь, как это называется?
      me: Helping Zina. | Зине помочь.
      lyokha: It’s called a roof. A krysha. And there are a lot of kiosks in this town. | Это называется крыша. А ларьков в городе много.`);
    G.hud.card('КРЫША', 'Zina pays you a fifth of what she makes, every day', 4); await wait(3); if (!input.touch) G.hud.page('V to drink. It dulls the pain, and then it dulls you.'); } },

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
      lyokha: Right. The station pies, the all-night kiosk, the flowers, the video place. None of them have got anybody. | Так. Пирожки на вокзале, ночной ларёк, цветы, видеосалон. Крыши ни у кого нет.
      lyokha: You ask who their roof is. If they haven’t got one, that’s you. | Спрашиваешь: кто у вас крыша? Если никто, значит, ты.
      lyokha: And leave the flowers to me. No reason. | А цветы я на себя беру. Просто так.`);
    const all = ['station', 'estate', 'flowers', 'video'], need = Math.min(2, 4 - all.filter((k) => S.roofs[k]?.by === 'you').length); let got = 0, was = -1; const off = G.on('roof', () => got++);
    try { const next = () => all.filter((k) => S.roofs[k]?.by !== 'you').map((k) => G.city.spots[k]).sort((a, b) => far(a.x, a.z, G.you.x, G.you.z) - far(b.x, b.z, G.you.x, G.you.z))[0]; await until(() => { if (got !== was) { was = got; G.hud.job(`Become the roof for two businesses. <b>${got} of ${need}</b>`); } const n = next(); if (n && !G.mark?.fare) aim(n); return got >= need; }); } finally { off(); }
    await wait(4); mate('lyokha'); mate('tolik'); await say(`
      lyokha: They’ll send the envelopes round in the mornings. Or go yourself. People like to see a face. | По утрам конверты сами принесут. А можешь и зайти. Людям приятно видеть знакомое лицо.
      tolik: I just stood there. | Я просто стоял.
      lyokha: You stood there beautifully. | Ты прекрасно стоял.`); } },

  { id: 'stone', at: 3, where: 'home', hint: 'Mum’s asked you to take some flowers to the <b>cemetery</b>. She’s got them at home.', title: 'КАМЕНЬ', sub: 'The stone', run: async () => {
    const M = cast('mum', at('home', 0, 0.4)); await go('Get the flowers from Mum.', M, 3);
    await talk(M, `
      mum: Take your dad some flowers. I took some on Saturday, but he liked a lot of them. | Отвези отцу цветы. Я в субботу носила, но он любил, когда их много.
      mum: You’ll see the stone. Don’t be cross. | Там камень увидишь. Ты только не ругайся.
      me: Why would I be cross? | А чего мне ругаться?
      mum: Just don’t be. | Просто не ругайся.`);
    G.you.hold('roses'); free(M); G.after(20, () => M.remove()); const s = G.city.stones[5], men = [foe('worker', { x: s.x - 6, z: s.z + 2.6, face: Math.PI }, { mode: 'stand', hp: 40 }), foe('lad', { x: s.x - 7.6, z: s.z + 2.4, face: Math.PI }, { code: 'lad', mode: 'stand', hp: 42 }), foe('worker', { x: s.x + 5, z: s.z + 2.6, face: Math.PI }, { mode: 'stand', hp: 44 })]; men[2].hold('bat'); men.forEach((m) => (m.watch = false));
    let t = 0; st.each((dt) => { t -= dt; if (t < 0) { t = rnd(0.7, 1.6); const m = pick(men); if (!m.down && m.mode === 'stand') { m.play('jab', 0.5); snd.play('thud', far(m.x, m.z, G.you.x, G.you.z) * 1.6); } } });
    await go('Take the flowers to your dad.', { x: s.x, z: s.z + 5 }, 7); if (G.car) leave(true);
    await say(`
      me: What are you doing? | Вы чего тут делаете?
      lad: What does it look like? It’s bronze. They won’t miss it. | А на что похоже? Бронза. Им уже не надо.
      me: That one’s my father. | Это мой отец.`);
    loose(men); await beaten(men, 'Get them off the graves.'); await wait(1); const m = cast('mason', { x: s.x + 9, z: s.z + 4, face: -1.6 }); await go('The mason’s come out to look.', m, 3);
    await talk(m, `
      mason: They take the letters off. Half this row hasn’t got a name any more. | Буквы сдирают. Полряда уже без фамилий стоит.
      me: Who put this one up? Nikolai Dyomin. | А этот кто ставил? Николай Дёмин.
      mason: I did. Black granite, three metres. That’s a boss’s stone, that is. He was only an engineer. | Я ставил. Чёрный гранит, три метра. Такие только начальству ставят. А он простой инженер был.
      me: Mum says the factory paid. | Мать говорит, завод заплатил.
      mason: The factory hasn’t paid for a nail since eighty-nine. A man came. Good coat. New notes. He wanted it done by Friday, and he didn’t want a receipt. | Завод с восемьдесят девятого гвоздя не купил. Человек приходил. Хорошее пальто, новые бумажки. Просил к пятнице и без квитанции.
      me: Who? | Кто?
      mason: I’ve got a bad memory. It’s why I’m still here and they’re under there. | У меня память плохая. Потому я тут, а они там.`);
    G.you.hold(null); let V = st.drives('van', roam(at('cemetery'), 3), 13, '#8C8F92'); await say('mason: Hey! There goes their van! It’s got eleven names in it! | Эй! Фургон их уходит! Там одиннадцать фамилий!'); await st.leg(async (n) => { if (n) V = st.drives('van', roam(at('cemetery'), 3), 13, '#8C8F92'); await st.ram(V, 'The letters are in the van. Get a car and stop it.', 'The van'); }); const W = cast('worker', { x: V.x + Math.cos(V.face) * 1.8, z: V.z - Math.sin(V.face) * 1.8 }, { code: 'worker' }); W.pose = W.idle = 'scared'; await go('Get the letters off him.', W, 3.2);
    await talk(W, `
      worker: It’s twelve roubles a kilo! Everybody’s doing it! | Двенадцать рублей кило! Все так делают!
      me: Then everybody can put them back. | Вот все и вернут.`); st.walkOff(W, 1, 0.5, 3); snd.play('clank'); await st.carry('bag', 'Take the letters back to the mason.', { x: s.x + 9, z: s.z + 6 }, { r: 5 }); const m2 = st.who('mason') || m; await talk(m2, `
      mason: That’s an I. That’s Petrov’s O. That one’s upside down, it’s an M. | Это «И». Это «О», от Петрова. А эта вверх ногами, это «М».
      me: How do you know whose is whose? | А как вы знаете, где чьё?
      mason: These I know. It’s the living ones I get mixed up. | Этих я знаю. Это живых я путаю.`); S.soul += 1;
    mate('lyokha'); await say(`
      lyokha: Nobody buys a stranger a stone like that. | Чужому человеку такой камень не ставят.
      me: No. Only if you owe him one. | Нет. Только если ты ему должен.`); S.soul += 1; up(1); st.clue('stone'); } },

  { id: 'strelka', at: 5, where: 'zina', hint: 'Zina sounds frightened. Go to the <b>kiosk</b>.', title: 'СТРЕЛКА', sub: 'The meeting', run: async () => {
    const z = Z(); await go('Zina needs to see you.', at('zina'), 3);
    await talk(z, `
      zina: Three men came. In leather jackets, in this heat. | Трое приходили. В кожаных куртках, в такую жару.
      zina: They said this street belongs to the Centre. They said you’re to meet them tonight, on the wasteland. | Сказали, улица эта под Центром. И чтоб ты сегодня вечером на пустырь пришёл.
      zina: Don’t go, Kostya. | Не ходи, Костя.
      me: If I don’t go, they’ll be back here tomorrow. | Не пойду, так они завтра опять к вам придут.`);
    await evening(); const w = at('waste'), K = foe('kastet', { x: w.x, z: w.z - 3.5, face: 0 }, { code: 'kastet', mode: 'stand', hp: 70, hit: 9, wary: true, watch: true }), a = foe('rival', { x: w.x - 1.8, z: w.z - 4.2, face: 0 }, { mode: 'stand', hp: 46 }), b = foe('lad', { x: w.x + 1.8, z: w.z - 4.2, face: 0 }, { mode: 'stand', hp: 42 }); G.garage.make('bumer', w.x + 6, w.z - 8, -0.6);
    const all = [K, a, b]; all.forEach((n) => (n.idle = n.pose = 'arms')); await go('Meet them on the wasteland. Bring the lads.', w, 4.5); if (G.car) leave(true); K.safe = true;
    await talk(K, `
      kastet: So you’re the roof. I thought you’d be taller. | Так это ты крыша? Я думал, повыше будешь.
      me: I thought you’d be more people. | А я думал, вас побольше будет.
      kastet: I’m Kastet. This town’s got a Centre, and the Centre’s got everything in it. That includes your auntie with the chewing gum. | Я Кастет. В этом городе есть Центр, и всё, что в городе, — под Центром. И тётка твоя со жвачкой тоже.`);
    const c = await choose([{ icon: 'eye', title: 'Stare him down', sub: 'If it works, nobody gets hurt.' }, { icon: 'fist', title: 'Hit him first', sub: 'He’s in the middle of a sentence.' }]); K.safe = false; let won = false;
    if (c === 0) { await say('me: She pays me. So you’d have to take it off me. | Она мне платит. Так что забирать придётся у меня.'); const r = await lean(K, { from: 0.6, width: 0.16 + backing(), shake: 0.7 });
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
    const d = await choose([{ icon: 'hand', title: 'Shake his hand', sub: 'You pay in, and the Centre leaves your places alone.' }, { icon: 'no', title: 'Say no', sub: 'You keep it all. They’ll come for it, and people will talk about you.' }]);
    if (d === 0) { G.you.play('shake', 1.6); P.play('shake', 1.6); S.flags.under = true; await say(`
        palych: Good lad. Buy yourself a jacket. | Молодец. Куртку себе купи.
        palych: And seeing as you’re one of us: there’s a bag on that seat. That’s the pot. The mothers are waiting for it at the station yard. | И раз уж ты с нами: вон на сиденье сумка. Это общак. Матери его ждут, у станции.
        kastet: I’d take it, only I’ve had my licence taken off me. | Я б сам отвёз, да у меня права отобрали.`); up(3); free(P); G.after(15, () => P.remove()); st.soon(12, () => { G.crime(1.7, you().x, you().z, true); chat(`
        lyokha: Kostya, there’s a patrol behind us. Why’s there a patrol? | Костян, сзади патруль. Откуда патруль?
        me: Because there’s a bag. | Из-за сумки.
        lyokha: Not to the mothers! Lose them first! | Только не к матерям! Сначала оторвись!`); }); const D = at('depot', 0, 2), Q = ['woman', 'babushka', 'babushka', 'woman'].map((l, i) => cast(l, at('depot', -2.4 + i * 1.5, -1.6 + (i % 2) * 0.7), { code: i === 1 ? 'babushka' : i ? null : 'woman' })); await st.carry('bag', 'Take the bag to the mothers, at the station yard. It’s the other end of town.', D, { r: 5 });
      if (S.heat > 0.5) { todo('Not with them behind you. Lose the militsiya first.', null); await until(() => S.heat < 0.5); await st.carry('bag', 'Now take it to the mothers.', D, { r: 5 }); } await talk(Q[1], `
        woman: Is that from Viktor Palych? He never forgets us. | Это от Виктора Палыча? Он нас не забывает.
        babushka: He put my Seryozha away as well. It was his lorry Seryozha was driving. | Он и Серёжку моего посадил. Серёжка-то на его машине ехал.
        me: And you still take it? | И вы всё равно берёте?
        babushka: Soap costs money, love. | Мыло денег стоит, сынок.`); S.soul += 0.5; }
    else { S.flags.war = true; S.nerve += 0.5; await say('palych: Pity. I’ll send flowers. | Жаль. Цветы пришлю.'); up(7); free(P); G.after(15, () => P.remove()); await wait(1.6); mate('lyokha'); await say(`
        lyokha: What did he mean, flowers? | Какие ещё цветы?
        me: Zina. | Зина.`); await st.leg(async () => { const men = gang({ ...at('zina', 0, 2.6), face: at('zina').face + Math.PI }, 3, { stand: true, hp: 44, bat: 2 }); men.forEach((n) => { n.watch = false; n.safe = true; }); let k = 0; const off = st.each((dt) => { if ((k -= dt) > 0) return; k = rnd(0.9, 1.7); const n = pick(men); n.play('swing', 0.8); if (near(n, 60)) snd.play(rnd() < 0.5 ? 'glass' : 'clank', far(n.x, n.z, you().x, you().z)); });
      st.limit(100, 'There’s no kiosk any more. There’s a lot of glass, and Zina sitting on a box.'); const tails = hunted(() => G.car, null, 1, { kind: 'bumer', v: 20, pin: true }); await go('They’re at the kiosk. Get back to Zina!', at('zina', 0, 3), 9); off(); tails(); st.noLimit(); if (G.car) leave(true); men.forEach((n) => (n.safe = false)); loose(men); await beaten(men, 'Get them away from the kiosk.'); }); await wait(1); const z2 = Z(); await go('See if Zina’s all right.', z2, 3); await talk(z2, `
        zina: They broke the ice cream sign, and the window, and one of them bought some gum. | Вывеску с мороженым разбили, окно разбили, а один жвачку купил.
        me: He paid for it? | Заплатил?
        zina: With a hundred. I haven’t got change. | Сотней. А у меня сдачи нет.`); } } },

  { id: 'copper', at: 7, where: 'works', hint: 'An old friend of your dad’s wants a word, at the <b>factory gates</b>.', title: 'МЕДЬ', sub: 'Copper', run: async () => {
    const F = cast('foreman', at('works', 2, 0)); await go('Find Stepanych at the factory gates.', F, 3.2);
    await talk(F, `
      foreman: You’re Kolya’s boy. I worked alongside your dad for nineteen years. | Ты Колин сын. Я с твоим отцом девятнадцать лет в одном цеху проработал.
      foreman: The factory’s been shut since spring. So why do lorries go out of the gates every Thursday night? | Завод с весны стоит. А чего ж тогда каждый четверг ночью фуры из ворот выезжают?
      me: What’s in them? | И что в них?
      foreman: Your dad asked that. Out loud. | Твой отец тоже спросил. Вслух.
      foreman: I’ve got a wife and a bad heart. You’ve got a car. | У меня жена и сердце. А у тебя машина.`);
    if (S.hour < 21 && S.hour > 4) await black(() => { S.hour = 22; }); F.mode = 'script'; F.script = (dt) => st.step(F, -1, -0.4, 1.4, dt);
    let t; await st.leg(async () => { todo('Get in a car, and wait near the gates. The lorry’s about to leave.'); await until(() => { aim(G.car ? at('works', 0, 6) : G.garage.all.find((c) => c.yours) || at('works')); return G.car && near(at('works'), 45); }); t = st.drives('truck', [[1, 2], [2, 2], [3, 2], [3, 3], [2, 3], [2, 4], [1, 4], [1, 3]], 9.5, '#4B6E4F'); await wait(0.8); mate('lyokha');
    st.soon(4, () => chat(`
      lyokha: Not so close. He’ll see us. | Не жмись так. Заметит.
      lyokha: And not so far, or we won’t see him. | И не отставай, а то потеряем.
      me: Do you want to drive? | Может, ты поведёшь?
      lyokha: God, no. | Боже упаси.`, 2));
    await st.tail(t, 'Follow the lorry, and don’t let him see you.'); }); t.ai = null; t.held = false; t.vx = t.vz = 0; const d = at('depot', 0, 3), D = cast('director', { x: d.x + 1, z: d.z - 1.2, face: 0 }), K = cast('kastet', { x: d.x + 1, z: d.z + 1, face: Math.PI }); D.watch = K.watch = false; const men = gang({ x: d.x + 4, z: d.z + 5, face: 1.57 }, 3, { stand: true, hp: 44 }); men.forEach((n) => (n.watch = false));
    await go('He’s stopped by the railway yard. Get out, and go and listen.', { x: d.x + 7, z: d.z - 6 }, 5, { foot: true });
    await say(`
      director: Twenty-two tonnes. The same as last month. | Двадцать две тонны. Как в прошлом месяце.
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
        lyokha: You can see both gates from up there. | Оттуда оба выезда видать.`); } st.clue('lorries'); } },

  { id: 'load', at: 9, where: 'depot', hint: 'Somebody at the <b>station yard</b> is asking for you.', title: 'ГРУЗ', sub: 'The load', run: async () => {
    const p = at('depot'), s = cast('sanya', { x: p.x, z: p.z, face: 1.57 }); await go('There’s a driver at the station yard who needs somebody with him.', p, 4);
    await talk(s, `
      sanya: Are you Kostya? I’m Sanya. I was in Afghanistan, so I don’t need the speech. | Костя? Я Саня. Я в Афгане был, так что речей не надо.
      sanya: Four hundred boxes of spirit from Holland. It says it’s for cleaning windows. People drink it. | Четыреста ящиков спирта. Голландский. Написано: для мытья окон. Народ пьёт.
      me: So where’s the lorry? | А машина где?
      sanya: On the ring road, by the café. That’s where the last driver got out of it. He’s in hospital now. So’s the one before. | На кольце, у кафе. Там последний водила из неё вышел. Теперь в больнице. И предпоследний тоже.
      me: So who’s driving? | А кто за рулём?
      sanya: You are. I’ll be busy. | Ты. Я занят буду.`);
    const F = at('cafe', -9, 14); let t = st.parkAt('truck', F, F.face + 1.57, '#4B6E4F'), boxes = stow(t); t.hp = 640; now.bin.push({ remove: () => { if (!t.gone && G.car !== t) G.garage.remove(t); } }); const q = join('sanya', s); q.x = s.x; q.z = s.z; q.gun = true; s.remove();
    const men = gang({ x: F.x + 4, z: F.z + 1, face: 1.57 }, 3, { stand: true, hp: 42, bat: 1 }); men.forEach((n) => { n.watch = false; n.safe = true; }); st.soon(7, () => chat(`
      sanya: On a mountain road, the first lorry gets blown up. The second one gets shot at. The third one gets home. | На горной дороге первую машину подрывают. По второй стреляют. Третья доезжает.
      me: Which one are we? | А мы которая?
      sanya: The third. That’s why I waited. | Третья. Я потому и ждал.`, 1));
    await go('The lorry’s at the café on the ring road, right across town. Sanya’s coming with you.', F, 15); if (G.car) leave(true); await say(`
      lad: Easy, it’s glass! Leave some for the next lot! | Аккуратней, стекло! Другим оставь!
      sanya: There isn’t a next lot. | Других не будет.`);
    loose(men); men.forEach((n) => (n.safe = false)); await beaten(men, 'Get them away from the lorry.'); await wait(0.6);
    const left = await st.leg(async (n) => { if (n) { if (!t.gone) G.garage.remove(t); t = st.parkAt('truck', F, F.face + 1.57, '#4B6E4F'); boxes = stow(t); t.hp = 640; }
    todo('Get in the lorry.', t); st.doing('getin', t); await st.aboard(t); q.wait = 9; await until(() => { aim(t); return q.inCar === t || q.gone || q.down; });
    st.soon(1.2, () => chat('sanya: Every hole in the road is a box. Mind the holes, and mind the Devyatkas. | Каждая яма — минус ящик. Объезжай ямы. И девятки.')); let said = 0;
    return drive(t, 'Get the lorry to the market. Don’t shake it about, and don’t let them stop you.', { x: -150, z: 3 }, { r: 17, waves: [{ at: 60, n: 1 }, { at: 230, n: 2, gap: 7 }], block: 330, gunner: q, cargo: { name: 'Boxes', n: 400, least: 120, per: 70, why: 'There’s more glass on the road than there is in the lorry.' }, finished: 'The lorry’s finished, and so is the spirit.', told: {
      lost: (n) => { boxes(n / 400); if (n < 300 && !said) { said = 1; if (!now.chat) chat('sanya: You can smell it from here. The street’s going to be very clean. | Аж отсюда пахнет. Зато улица чистая будет.'); } }, block: () => chat('sanya: They’ve put two Volgas across the road. Round, or through? | Две «Волги» поперёк поставили. В объезд или насквозь?') } }); });
    leave(true); const usd = Math.round(left * 1.6 / 10) * 10; G.gain(usd, true); up(5); S.nerve += 0.3; S.stats.boxes = left; mate('sanya'); await wait(0.6);
    await say((left > 330 ? `
      sanya: You hardly broke anything. Have you done this before? | Почти ничего не разбил. Ты уже возил, что ли?
      me: Only eggs. | Только яйца.` : `
      sanya: That’s the first time I’ve been driven by somebody worse than the army. | Первый раз меня везёт кто-то хуже, чем в армии.`) + `
      sanya: I’ll stay, if you’ll have me. It’s quiet at home. | Я останусь, если возьмёшь. Дома тихо очень.`); G.hud.card('Sanya', `He’s with you now. ${left} boxes out of 400 got there`, 4); } },

  { id: 'notebook', at: 11, where: 'home', hint: 'Mum’s rung. Something about your dad’s <b>garage</b>. Go home first.', title: 'ТЕТРАДЬ', sub: 'The notebook', run: async () => {
    const M = cast('mum', at('home', 0, 0.4)); await go('Ask Mum what’s happened.', M, 3);
    await talk(M, `
      mum: I went to your dad’s garage for some jars, and the lock’s off. There’s somebody in there. | Пошла к отцу в гараж за банками, а замок сорван. И внутри кто-то есть.
      me: What would anybody want in there? It’s spanners and jam. | Да что там брать? Ключи да варенье.
      mum: He kept a notebook. He used to take it to work in his sandwiches. | Он тетрадку вёл. На работу в бутербродах носил.`);
    free(M); G.after(20, () => M.remove()); const g = at('garage2'), t = cast('shurup', { x: g.x, z: g.z, face: 0 }); t.watch = false; t.hold('case'); await go('Get to the garages. Somebody’s in your dad’s.', g, 13); if (G.car) leave(true);
    await say(`
      me: Hey! | Эй!
      shurup: Oh, hell. | Ой, ёлки.`); let C = st.drives('kopeyka', roam(g, 4), 14, '#B08A3E'); const route = C.ai; C.ai = null; C.vx = C.vz = 0; C.held = true; t.mode = 'script'; t.safe = true; t.script = (dt) => st.step(t, C.x - t.x, C.z - t.z, 6.4, dt); st.doing('foot', t); todo('After him! He’s got the notebook.', t); let ran = 0;
    await until(() => { aim(t); ran += G.dt; return far(t.x, t.z, C.x, C.z) < 2.6 || ran > 14 || (!G.car && far(t.x, t.z, G.you.x, G.you.z) < 1.3); });
    if (far(t.x, t.z, C.x, C.z) > 2.6 && ran <= 14) { st.knock(t, 0, 0); snd.play('fall'); await wait(1); t.down = false; } else { t.x = C.x; t.z = C.z; t.inCar = C; C.driver = t; snd.play('door'); C.ai = route; await wait(0.7);
      mate('lyokha'); chat(`
      lyokha: He’s started it with a spoon! Did you see? With a spoon! | Он её ложкой завёл! Видал? Ложкой!
      me: Get in! | Садись давай!`); await st.leg(async (n) => { if (n) { if (!C.gone) G.garage.remove(C); C = st.drives('kopeyka', roam(g, 4), 14, '#B08A3E'); t.keep = true; t.inCar = C; C.driver = t; } await st.ram(C, 'He’s off in somebody’s Kopeyka. Get a car and stop him.', 'The Kopeyka'); }); C.driver = null; t.inCar = null; t.x = C.x + Math.cos(C.face) * 1.8; t.z = C.z - Math.sin(C.face) * 1.8; G.city.push(t, 0.4); t.speed = 0; }
    t.mode = 'stand'; t.keep = true; t.safe = true; t.script = null; t.pose = t.idle = 'scared'; await go('Get the notebook off him.', t, 3.2);
    await talk(t, `
      shurup: Not the hands! Not the hands, I work with them! | Только не по рукам! Не по рукам, я ими работаю!
      me: That’s my father’s. | Это моего отца.
      shurup: I didn’t know it was anybody’s! I just open things! Kastet gave me fifty dollars, for a school exercise book. | Да я не знал, что чьё-то! Я просто открываю! Мне Кастет полста баксов дал. За школьную тетрадку!
      shurup: He had a lovely set of spanners, your dad. I put them back in order of size. | Ключи у него, кстати, загляденье. Я их обратно по размеру разложил.`);
    t.hold(null); G.you.hold('case'); const c = await choose([{ icon: 'hand', title: 'Take him on', sub: 'He can start anything with a spoon.', price: '$15 a day' }, { icon: 'run', title: 'Let him go', sub: 'He’ll tell Kastet he found nothing.' }]);
    if (c === 0) { await say(`
        me: What do they call you? | Звать-то тебя как?
        shurup: Shurup. It means a screw. I hold things together. | Шуруп. Я всё скрепляю.
        me: You’re with me now. | Со мной теперь будешь.`); const q = join('shurup', t); q.x = t.x; q.z = t.z; t.remove(); G.hud.card('Shurup', 'He’s with you now. Count your spoons.', 3); } else { st.walkOff(t, 1, 0.3, 3.4); S.soul += 1; }
    mate('lyokha'); await say(`
      lyokha: What does it say? | Чего там написано?
      me: Dates. Lorries. Tonnes. And the same thing after every line. | Даты. Машины. Тонны. И в конце каждой строчки одно и то же.
      me: Seen from the roof. | «Видел с крыши».
      lyokha: So he wasn’t clearing any snow. | Значит, не снег он чистил.`); G.arm(); S.flags.book = true; up(2); st.clue('book'); } },
];

// Old friends. There were five of them at the quarry in June 1988, and somebody had a camera.
import { S, can, pay, dollars, clamp, far, save } from './state.js';
import { leave } from './player.js';
import { up } from './trade.js';
import { lock } from './games.js';
import { dial, cards } from './parlour.js';
import { dressed } from './goods.js';
import * as halls from './halls.js';
import * as st from './stage.js';
import * as snd from './sound.js';
import { now, at, until, wait, go, todo, aim, cast, foe, gang, loose, beaten, say, chat, meet as talk, choose, black, evening, gather, flop, lean } from './stage.js';
let G; export const init = (g) => (G = g); const out = () => { if (G.car) leave(true); }, ours = () => now.giver, gone = () => S.lost.includes('lyokha');
// Somebody who comes with you, on foot or in the car, and hits whoever you're hitting
export const pal = (code, p, o = {}) => { const n = cast(code, p, { team: 'crew', mode: 'follow', gun: false, pal: true, hp: 120, hit: 10, sees: 16, run: 5.2, ...o }); return n; };
// Everybody's gone home, and the lights are off
export const dark = (id, on = true) => { halls.night(id, on); if (on) { halls.visit(id); now.bin.push({ remove: () => { halls.night(id, false); for (const k in halls.all[id].bars) halls.close(id, k); if (halls.here() === halls.all[id]) halls.visit(id); } }); } };
export const outOf = async (text) => { const h = halls.here(); if (!h) return; const p = G.city.spots[h.where]; st.doing('go', p); todo(text, p); await until(() => !halls.here()); await wait(0.4); };
// Two men with torches, walking up and down
const watch = (id, routes, look = 'guard') => routes.map(([a, b, c, d], i) => { const h = halls.all[id], g = cast(look, { x: h.x + a, z: b, face: Math.atan2(c - a, d - b) }, { code: i ? null : look, hp: 46, hit: 7 }); g.to = { x: h.x + c, z: d }; g.torch = true; return g; });
const pick = async (what, p, o) => { for (;;) { G.fiddling = true; let r; try { r = await lock(o); } finally { G.fiddling = false; } if (r === 'open') return snd.play('clank'); if (r === 'jam') { G.hud.page(`The wire’s snapped. You’ve got another one. ${what}`); await wait(0.4); } else { await wait(2.5); await go('Go back to the lock.', p, 1.6, { foot: true }); } } };

export const FRIENDS = { name: 'Old friends', ru: 'СТАРЫЕ ДРУЗЬЯ', from: 'strelka', who: { ryzhy: 'Ryzhy', marat: 'Marat', inga: 'Inga', tamara: 'Tamara' }, home: { inga: 'bank.clerk1' }, gone: (c) => (c === 'inga' && !!S.saga?.thursday), jobs: [
  { id: 'photo', title: 'ФОТОГРАФИЯ', sub: 'The photograph', who: 'ryzhy', at: ['bar.booth', -0.95, 0.85], sit: 0.02, face: 0, holds: 'glass', near: 2.8, hint: 'A man with red hair’s been asking for you at the <b>Ryumochnaya</b>, the bar down the steps at the end of your building. He says he’s paying.', pay: 0, name: 2, run: async () => {
    const R = ours(); await talk(R, `
      ryzhy: Dyomin! You’ve got old. Sit down, I’m paying. That won’t happen twice. | Дёмин! Ты постарел. Садись, я плачу. Второго раза не будет.
      me: Ryzhy. They told me you were in Germany. | Рыжий. А мне сказали, ты в Германии.
      ryzhy: I was. Then they took Germany away. We sold the tanks for scrap, and changed the saucepans for beer. | Был. Потом Германию забрали. Танки сдали на лом, кастрюли поменяли на пиво.
      ryzhy: Look what I found in my kitbag. | Смотри, что в вещмешке нашёл.
      me: Tenth B. The quarry. The summer of eighty-eight. | Десятый «Б». Карьер. Лето восемьдесят восьмого.
      ryzhy: You, me, Marat, Inga and Lyokha. We swore an oath, on a bottle of lemonade. Do you remember what it was? | Ты, я, Марат, Инга и Лёха. Мы клятву давали, на бутылке лимонада. Помнишь, какую?
      me: That we’d open a café by the sea. With five chairs. | Что откроем кафе у моря. На пять стульев.`); await say(gone() ? `
      ryzhy: I went to the cemetery first. That’s why this is the second bottle. | Я сначала на кладбище заехал. Поэтому и бутылка вторая.
      me: He keeps his chair. | Стул за ним.
      ryzhy: He keeps his chair. | Стул за ним.` : `
      ryzhy: Does Lyokha still hit people? | А Лёха всё дерётся?
      me: These days he gets paid for it. | Теперь ему за это платят.`); await say(`
      ryzhy: I’ve seen it, Kostya. It’s in Sochi, on the front. There’s a board on the door: for sale. Eight thousand dollars. | Я это кафе видел, Костян. В Сочи, на набережной. На двери табличка: продаётся. Восемь тысяч долларов.
      me: And how much have you got? | А у тебя сколько?
      ryzhy: I’ve got a photograph. | У меня есть фотография.
      ryzhy: Come on. We need Marat. He cuts keys, up at the garages. For people who’ve lost theirs, and for people who haven’t. | Пошли. Нужен Марат. Он в гаражах ключи точит. Тем, кто потерял, и тем, кто не терял.`);
    const p = at('bar', 1.2, 0.6); const P = await swap(R, 'ryzhy', p), g = at('garage', 0, 0), M = cast('marat', { ...at('garage', -1.6, -2.6), face: 0 }), L = gang({ ...at('garage', 1.2, -0.6), face: Math.PI }, S.job > 14 ? 4 : 3, { stand: true, hp: 44, bat: 1 }); M.pose = M.idle = 'scared'; await go('Take Ryzhy to see Marat, at the garages in the north.', g, 8); out(); await say(`
      rival: The lathe’s for this month. The drill’s for next month. | Станок — за этот месяц. Дрель — за следующий.
      marat: It’s only the third. | Сегодня только третье число.
      rival: That’s why it’s only a drill. | Поэтому только дрель.`); loose(L); await beaten(L, 'They’re taking Marat’s tools. Put them back.'); await wait(1); M.pose = M.idle = 'arms'; await talk(M, `
      marat: You’ve broken my door. | Вы мне дверь сломали.
      ryzhy: The door was them. We only broke them. | Дверь — это они. А мы — их.
      marat: I know what you’ve come for. You’re holding the photograph upside down. | Я знаю, зачем вы пришли. Ты фотографию вверх ногами держишь.
      me: Can you still open a safe? | Сейф ещё открыть сможешь?
      marat: My dad made them, at Factory Number Four. When I was six, he gave me one for my birthday. Locked. With the present inside. | Отец их делал, на четвёртом заводе. Мне на шесть лет сейф подарил. Закрытый. С подарком внутри.
      ryzhy: And what was in it? | И что там было?
      marat: I got it open when I was nine. It was a chocolate hare. | Я его в девять лет открыл. Там был шоколадный заяц.`); void P; } },

  { id: 'stocktaking', title: 'ПЕРЕУЧЁТ', sub: 'Stocktaking', who: 'marat', at: ['bar.tableC', 0.75, -0.5], face: -0.9, holds: 'glass', hint: 'Marat’s at the <b>Ryumochnaya</b> with a drawing of the department store. He says it’s a map of some galoshes.', name: 3, run: async () => {
    const M = ours(); await talk(M, `
      marat: There’s a stockroom in the department store. On paper, it’s full of galoshes. | В универмаге склад есть. По бумагам там калоши.
      me: And not on paper? | А не по бумагам?
      marat: Forty Japanese video recorders. The owner told the customs they were galoshes. So who’s he going to complain to? | Сорок японских видиков. Хозяин на таможне сказал, что калоши. Ну и кому он пожалуется?
      me: And who’s the owner? | А хозяин кто?
      marat: The Centre. You do like them, don’t you? | Центр. Ты же их любишь.
      me: How do we get in? | Как войдём?
      marat: We don’t get in. We just don’t go home. | А мы не войдём. Мы просто домой не уйдём.`);
    if (S.hour >= 20 || S.hour < 9.5) await black(() => { S.hour = 18; }); await go('Go into the department store before it shuts, and find the fitting rooms.', at('store.hide'), 1.9); await say('marat: Behind the curtain. Breathe through your nose. | За занавеску. Дыши носом.'); await black(() => { S.hour = 23; dark('store'); G.you.x = at('store.hide').x + 0.3; G.arm(); }, 900); G.hud.card('23:00', 'They’ve locked up, and gone home', 2.6);
    const W = watch('store', [[-9, -6.4, -9, 3.4], [4.6, 0.4, 4.6, -4.4]]); await wait(1.6); chat('guard: Eleven o’clock, and all’s well. And cold. | Двадцать три ноль-ноль, всё спокойно. И холодно.'); const s = at('store.stock', 0, 0.2); let seen = !(await st.sneak(s, W, 'Get to the stockroom door. There are two watchmen.', { sight: 7.5 })); if (seen) seen = await dummy(W); await go('Now the stockroom door.', s, 1.6, { foot: true }); await pick('Try again.', s, { pins: 3, width: 0.19, speed: 0.75 }); halls.open('store', 'stock'); snd.play('door'); await wait(0.5); const q = at('store.inside'); await gather(4, 'case', q, 2.6, 'Pass the boxes out to Marat, through the hatch.', (k) => k === 2 && chat('marat: Careful. It says “this way up”. In Japanese, but it does. | Осторожно. Тут написано «не кантовать». По-японски, но написано.')); await wait(0.5);
    const g = W.find((n) => !n.down) || W[0]; if (!g.down && !seen) { g.x = at('store.stock').x - 1.4; g.z = at('store.stock').z + 1.4; g.mode = 'stand'; g.team = 'civ'; g.safe = true; await say('guard: Who’s in there? The galoshes? | Кто там? Калоши?'); await dummy([g]); }
    await outOf('Out the way you came, before anybody counts the galoshes.'); const v = st.parkAt('van', at('gum', 7, 9), 0, '#8C8F92'); const M2 = pal('marat', at('gum', 5, 8)); await st.fetch1(v, 'Marat’s loaded the van. Get in.', at('garage', 0, 0), 'Take the van up to the garages, and don’t go over any bumps.', { fit: 0.45, r: 9, late: 'Forty video recorders, in four hundred pieces.' }); await talk(M2, `
      marat: Thirty-seven video recorders. | Тридцать семь видиков.
      me: You said forty. | Ты сказал сорок.
      marat: And three boxes of galoshes. Somebody at the customs was an honest man. | И три коробки калош. Кто-то на таможне оказался честный.`); G.gain(1500, true); } },

  { id: 'window', title: 'ОКОШКО № 3', sub: 'Window three', who: 'inga', at: ['bank.clerk1', 0, 0], near: 2.8, hour: () => S.hour >= 9 && S.hour < 18, wait: [9.1, 'Wait till it opens', 'Nine o’clock, and there’s a queue already.'], hint: 'Inga’s behind the first window at the <b>City Bank</b>. She’s sent Ryzhy’s carnation back, with a note in it for you. It’s open from nine till six.', run: async () => {
    const I = ours(); await talk(I, `
      inga: Don’t smile. He’s watching. Fill this in. | Не улыбайся. Он смотрит. Заполняй бланк.
      me: What is it? | Это что?
      inga: An application for a wastepaper bin. Write slowly. | Заявка на урну. Пиши медленно.
      inga: So Ryzhy’s back. I’ve had a carnation on my window for three days. I like asters. | Значит, Рыжий вернулся. У меня третий день гвоздика на окошке. А я люблю астры.
      inga: In eighty-eight I waited for him on the platform, with a suitcase. Did he tell you that? | Я его в восемьдесят восьмом на перроне ждала. С чемоданом. Он рассказывал?
      me: He said he missed the train. | Сказал, что опоздал на поезд.
      inga: There were eleven more trains that day. | В тот день было ещё одиннадцать поездов.`); await say(`
      inga: Now listen. On Friday, this bank’s going to shut. Nobody knows. The manager’s got a ticket to Vienna, and there are eleven thousand people’s savings in the vault. | Теперь слушай. В пятницу банк закроется. Никто не знает. У управляющего билет в Вену. А в хранилище вклады одиннадцати тысяч человек.
      me: So go to the militsiya. | Так иди в милицию.
      inga: They’ve had theirs back already. He gave it to them personally. | Им уже вернули. Он лично раздал.
      inga: On Friday he’s going to rob this bank, Kostya. I want you to rob it on Thursday. | В пятницу он этот банк ограбит, Костя. Я хочу, чтобы вы ограбили в четверг.`);
    const V = G.hall?.folk.find((n) => n.code === 'valentin'), look = [['bank.gate', 'Have a look at the gate, and what’s behind it.', 'An iron gate. One lock, and it’s younger than you are.'], ['bank.column', 'See how the guard’s placed, from behind the column.', 'Two chairs, one telephone. At night there are two of them, and they walk.'], ['bank.boss', 'Take a look at the manager’s door.', 'He’s packed. There’s a suitcase by the desk, and it isn’t for shirts.']]; for (const [k, text, note] of look) { await go(text, at(k), 1.7, { foot: true }); await wait(0.4); st.gauge('Looking', 0, '#8EE07A'); let t = 0; await until(() => { const d = far(G.you.x, G.you.z, at(k).x, at(k).z); t = clamp(t + G.dt * (d < 2 && G.you.speed < 0.4 ? 0.55 : -0.8)); st.gauge('Looking. Stand still', t, '#8EE07A'); return t >= 1; }); G.hud.page(note); snd.play('tick'); }
    st.gauge(null); const M = V && !V.gone ? V : cast('valentin', at('bank.boss', 0, 0)); await talk(M, `
      valentin: Can I help you, young man? | Вам помочь, молодой человек?
      me: I’m looking for a bin. | Урну ищу.
      valentin: We don’t keep them. People put things in them. | А мы их не держим. Люди в них бросают.`); await outOf('Get out of there, slowly, like a man who’s been refused a bin.'); out(); const MM = cast('marat', at('bank', 2.4, 1.2)); await talk(MM, `
      me: Factory Number Four. Nineteen fifty-three. It’s on the door of the vault. | Завод номер четыре. Пятьдесят третий год. На двери хранилища написано.
      marat: Fifty-three? | Пятьдесят третий?
      marat: Then that’s my grandfather’s door. | Тогда это дедова дверь.`); } },

  { id: 'thursday', title: 'ЧЕТВЕРГ', sub: 'Thursday night', who: 'ryzhy', at: ['bar.booth', -0.95, 0.85], sit: 0.02, face: 0, near: 2.8, hint: 'It’s Thursday. They’re waiting for you at the <b>Ryumochnaya</b>, and nobody’s drinking.', name: 8, run: async () => {
    const R = ours(), M = cast('marat', at('bar.booth', 0.9, 0.85)); Object.assign(M, { watch: false, fixed: true, face: Math.PI, pose: 'sit', idle: 'sit' }); M.y += 0.02; await talk(R, `
      ryzhy: Once more. Inga’s left the street door on the latch. | Ещё раз. Инга уличную дверь на защёлке оставила.
      marat: You open the gate. I open Grandad. | Ты открываешь решётку. Я открываю деда.
      ryzhy: And I sit in the car, looking like a man who isn’t sitting in a car. | А я сижу в машине с таким видом, будто не сижу в машине.
      me: And if there’s a bell? | А если сигнализация?
      marat: There’s a bell. | Сигнализация есть.
      ryzhy: He means there isn’t a bell that’s ever worked. | Он хочет сказать, она никогда не работала.
      marat: No. I mean there’s a bell. | Нет. Я хочу сказать, есть сигнализация.`);
    await black(() => { S.hour = 23.5; dark('bank'); }); await go('The City Bank, on Bank Street. The door’s on the latch.', at('bank.door'), 2.4); const W = watch('bank', [[-6.2, 1.0, 1.0, 0.9], [2.8, 4.2, -5.6, 4.4]]); await wait(0.6); const g = at('bank.gate'), k = halls.all.bank; if (!(await st.sneak(g, W, 'Get to the iron gate, on the right, past two guards.', { sight: 7 }))) { G.bark(W[0], 'halt'); await beaten(W, 'They’ve seen you. Quietly, and quickly.'); await go('Now the gate.', g, 1.5, { foot: true }); } await pick('It’s an iron gate. It’s got all night.', g, { pins: S.job > 16 ? 4 : 3, width: 0.17, speed: 0.8 }); halls.open('bank', 'gate'); await wait(0.6); const P = pal('marat', { x: k.x + 5.1, z: -0.2 }); await go('Marat’s behind you. Go through to the vault.', at('bank.vault'), 1.5, { foot: true }); chat(`
      marat: Hello, Grandad. | Здравствуй, дед.
      marat: You turn. I’ll listen. He always was a quiet man. | Крути. Я слушаю. Он вообще тихий был.`); G.fiddling = true; try { for (;;) { const r = await dial({ n: 3, wide: 0.03, slips: 4 }); if (r === 'open') break; await say('marat: Again. From nought. He doesn’t like to be hurried. | Ещё раз. С нуля. Он спешки не любит.'); } } finally { G.fiddling = false; } halls.open('bank', 'vault'); snd.play('door'); G.shake = 0.12; await wait(1.3); await gather(5, 'bag', at('bank.inside', 0.6, 0), 1.7, 'Eleven thousand people’s money. Get it in the bags.', (n) => n === 3 && chat('marat: There’s a suitcase here, with a ticket in it. Vienna. One way. | Тут чемодан. И билет внутри. Вена. В один конец.')); void P;
    snd.play('bad'); const bell = st.each(() => { if (Math.floor(G.time * 5) !== Math.floor((G.time - G.dt) * 5)) snd.play('pager'); }); chat('marat: There’s the bell. | А вот и сигнализация.'); G.lawless = false; const more = gang({ x: k.x + 0.5, z: 2.4, face: Math.PI }, W.every((n) => n.down) ? 2 : 1, { looks: ['guard'], hp: 44, hit: 7 }); for (const n of W) if (!n.down) { n.team = 'them'; n.mode = 'fight'; n.safe = false; n.target = G.you; } void more; await outOf('The bell’s gone! Get out into the street.'); bell(); S.heat = Math.max(S.heat, 2.4); snd.play('skid'); const c = st.parkAt('volga', at('bank', 6, 8), Math.PI / 2, '#1E2226'), D = pal('ryzhy', at('bank', 4.6, 7)); void D; st.doing('getin', c); todo('Get in the car.', c); await until(() => { aim(c); return G.car === c; }); st.doing('drive'); todo('Lose the militsiya.', null); await chat(`
      ryzhy: So that’s the bell. | Так вот она какая.
      marat: I did say. | Я же говорил.`); await until(() => S.heat < 0.5); await go('Up to the garages, with the lights off.', at('garage', 0, 0), 8); out(); await black(() => { S.hour = 3; });
    const I = cast('inga', at('garage', 1.4, -2)); await talk(I, `
      inga: I’ve counted it. Three times, on paper. It’s all here. Every rouble, and the ones he said had never existed. | Я пересчитала. Три раза, на бумаге. Всё здесь. До рубля. И те, которых, как он говорил, никогда не было.
      ryzhy: And in the suitcase there are seven thousand dollars, and a guidebook to Vienna. | А в чемодане семь тысяч долларов и путеводитель по Вене.
      marat: The suitcase is his. The rest isn’t. | Чемодан его. Остальное нет.
      inga: There’ll be a queue at eight o’clock, Kostya. I know all of them. I know what each of them’s saving for. | В восемь будет очередь, Костя. Я их всех знаю. И на что каждый копит, знаю.`);
    const pick1 = await choose([{ icon: 'hand', title: 'Give it all back in the morning', sub: 'You keep the suitcase. That’s only fair.', price: `+${dollars(1800)}` }, { icon: 'cash', title: 'Give them half', sub: 'They’d have got nothing. Half’s more than nothing.', price: `+${dollars(6000)}` }, { icon: 'bag', title: 'Keep it', sub: 'There’s a café by the sea in there. There are eleven.', price: `+${dollars(13000)}` }]); S.flags.bank = ['back', 'half', 'kept'][pick1]; const mine1 = S.bank || 0; S.bank = 0; if (mine1) G.gain(mine1); G.gain([1800, 6000, 13000][pick1], true); S.soul += [4, -1, -5][pick1]; await say(['me: In the morning we give it all back. | Утром всё вернём.', 'me: We’ll give them half. | Половину отдадим.', 'me: We’re keeping it. | Оставим себе.'][pick1]);
    if (pick1 === 2) { await say(`
      inga: I see. | Понятно.
      inga: You know, Lyokha would have given it back. He wouldn’t have understood the question. | Знаешь, Лёха бы вернул. Он бы даже вопроса не понял.
      ryzhy: Inga. | Инга.
      inga: Get your hands off my coat. | Руки от пальто убери.`); return; }
    await black(() => { S.hour = 8; const y = G.you, p = at('bank', 0, 4.5); y.x = p.x; y.z = p.z; y.face = Math.PI; I.x = at('bank', 1.1, 0.4).x; I.z = at('bank', 1.1, 0.4).z; I.face = 0; I.hold('bag'); I.watch = false; ['vera', 'klava', 'babushka', 'worker', 'woman', 'babushka', 'man', 'clerk', 'babushka'].forEach((l, i) => { const n = cast(l, { ...at('bank', -0.4 - i * 0.95, 1.2 + (i % 2) * 0.3), face: Math.PI / 2 }, { code: i < 2 ? l : null }); n.watch = false; }); }); const V = st.who('vera'); await talk(V, `
      vera: I had eleven hundred roubles in there, for my funeral. | У меня там тысяча сто на похороны лежало.
      inga: Eleven hundred and forty. That’s the interest. Sign here. | Тысяча сто сорок. Это проценты. Распишитесь.
      vera: Interest? Well. Then I’ll have to live a bit longer. | Проценты? Ну. Тогда придётся ещё пожить.`); if (pick1 === 1) await say(`
      inga: This is half, Baba Vera. The other half’s in him. | Тут половина, баб Вер. Вторая половина вот в нём.`); await say('klava: Is that the one who robbed the bank? He’s ever so polite. | Это он банк ограбил? Вежливый какой.'); up(3); } },

  { id: 'interval', title: 'АНТРАКТ', sub: 'The interval', who: 'marat', at: ['bar.counter', 0.4, 0.1], face: Math.PI, holds: 'glass', hint: 'Marat’s at the bar in the <b>Ryumochnaya</b>. Ryzhy hasn’t been seen since Saturday.', name: 6, run: async () => {
    const M = ours(), I = cast('inga', { ...at('bar.counter', 0, 0), x: at('bar.counter').x + 1.5, z: -1.3 }); I.watch = false; I.face = -1.4; await talk(M, `
      marat: He took his share to the casino, to double it. | Он свою долю в казино понёс. Удваивать.
      me: When? | Когда?
      marat: On Saturday. He’s still doubling it. | В субботу. До сих пор удваивает.
      inga: He owes them eleven thousand. They’re keeping him in the room where they count the money, and letting him watch. | Он должен одиннадцать тысяч. Его держат в комнате, где деньги считают. И дают смотреть.
      inga: On Friday nights they have a singer. Their singer’s got a sore throat. | По пятницам у них певица. У певицы ангина.
      me: Since when? | С каких пор?
      inga: Since four o’clock. I took her some ice cream. | С четырёх часов. Я её мороженым угостила.
      marat: And I’ve found the switch. For the whole street. You’ll have about a minute. | А я нашёл рубильник. На всю улицу. У тебя будет минута примерно.`);
    await black(() => { S.hour = 21; }); if (dressed(S).smart < 2) G.hud.page('They look you up and down at the casino. Something smarter wouldn’t hurt.'); await go('Go to Casino Ural.', at('casino.door'), 2.4); const h = halls.all.casino, D = G.hall?.folk.find((n) => n.bouncer); if (D && dressed(S).smart < 2) { await talk(D, 'rival: In that? Fifty dollars, and stand at the back. | В этом? Полсотни, и стой сзади.'); const c = await choose([{ icon: 'cash', title: 'Pay him', sub: 'It’s a very expensive jacket not to have.', price: dollars(50), off: !can(50) }, { icon: 'eye', title: 'Look at him', sub: 'Until he remembers who you are.' }]); if (c === 0) pay(50); else if ((await lean(D, { from: 0.56, width: 0.2 })) !== 'ok') { pay(Math.min(S.usd, 50)); await say('rival: Fifty, I said. | Полсотни, говорю.'); } }
    const I2 = cast('inga', { ...at('casino.singer'), face: 0 }); I2.watch = false; I2.y = halls.all.casino.y + 0.34; I2.idle = I2.pose = 'talk'; const sing = st.each(() => { if (!I2.gone) I2.talkT = 1; }); const DL = G.hall?.folk.find((n) => n.useLabel === 'Twenty-one') || M; await go('Sit down at the card table, and be nobody in particular.', at('casino.cards'), 1.7, { foot: true }); chat('clerk: And now, for one night only, Inga! She used to work in a bank. | А сейчас, только сегодня, Инга! Раньше работала в банке.'); st.faceOff(DL); const r = await cards({ bet: 'Nobody’s watching you', dealer: 'The dealer' }); st.faceOff(DL, false); G.arm(); if (r === 'won') G.gain(100); await say(`
      clerk: She’s good, isn’t she? I’ve dealt myself two kings. | Хорошо поёт, а? Я себе двух королей сдал.`);
    snd.play('thud'); dark('casino'); sing(); const cd = at('casino.count', 0, 0.1); G.hud.card('ТЕМНОТА', 'Marat’s found the switch', 2); st.limit(70, 'The lights came back on, with you in the middle of them.'); await go('Now! The door marked for staff, at the back on the right.', cd, 1.5, { foot: true }); await pick('Quickly.', cd, { pins: 2, width: 0.24, speed: 0.7 }); halls.open('casino', 'count'); const R = cast('ryzhy', { ...at('casino.inside', 1.0, 1.1), face: 0 }); R.pose = R.idle = 'scared'; const T = [foe('rival', { ...at('casino.inside', 0.4, -0.6), face: 0 }, { hp: 46 })]; await beaten(T, 'There’s one with him. Put him out as well.'); await say(`
      ryzhy: Kostya! I was just about to win. | Костян! Я как раз отыгрывался.`); const left = now.clock, c = await choose([{ icon: 'run', title: 'Take Ryzhy, and go', sub: 'That’s what you came for.' }, { icon: 'key', title: 'And the safe', sub: `It’s open on Saturdays. It’s Friday. You’ve got ${Math.round(left)} seconds.` }]); let rich = false; if (c === 1) { G.fiddling = true; try { rich = (await dial({ n: 2, wide: 0.036, slips: 3, stop: () => now.clock < 4 })) === 'open'; } finally { G.fiddling = false; } if (rich) { halls.open('casino', 'safe'); G.gain(5200, true); } else G.hud.page('It’s not going to open. Go!'); }
    st.noLimit(); const P = pal('ryzhy', { x: R.x, z: R.z }); void P; dark('casino', false); halls.night('casino', false); snd.play('tick'); const Q = gang({ x: h.x + 1.2, z: 2.2, face: Math.PI }, 3, { hp: 48, bat: 1 }); chat('rival: Lights! Hey! The ginger one’s out! | Свет! Эй! Рыжий сбежал!'); void Q; await outOf('The lights are on. Get him out of here.'); await st.wheels('Get in a car, and get well away.', at('square', 0, 2), 16); await chat(`
      ryzhy: She sang. Did you hear? She sang, and she looked straight at me. Through the wall. | Она пела. Ты слышал? Пела и прямо на меня смотрела. Через стену.
      me: You owe her eleven trains. | Ты ей одиннадцать поездов должен.
      ryzhy: Kostya, I told them about the bank. They had my hand in the door. | Костян, я им про банк рассказал. Они мне руку дверью держали.`); await say(`
      ryzhy: They know about the garage. They know about Marat. They’re coming on Sunday. | Про гараж знают. Про Марата знают. В воскресенье придут.`); out(); void rich; } },

  { id: 'sunday', title: 'ВОСКРЕСЕНЬЕ', sub: 'Sunday', who: 'inga', at: ['garage', 0.6, -2.2], hint: 'It’s Sunday. Everybody’s up at the <b>garages</b>, and nobody’s cutting keys.', name: 8, run: async () => {
    const I = ours(), M = cast('marat', at('garage', -1.6, -2.4)), R = cast('ryzhy', at('garage', 3.4, -1.6)); R.watch = false; R.face = 1.2; await talk(I, `
      inga: He won’t come over. He says he’s guarding the skip. | Не подходит. Говорит, помойку охраняет.
      marat: He told them everything. My address. My mother’s address. | Он им всё рассказал. Мой адрес. Мамин адрес.
      me: They had his hand in the door, Marat. | Ему руку дверью держали, Марат.
      marat: I know. I’ve mended the glove. | Знаю. Я ему перчатку зашил.`); await talk(R, `
      ryzhy: I can go now. If I’m not here, maybe they won’t either. | Я могу уйти. Не будет меня, может, и они не придут.
      ryzhy: I’m good at missing things. Trains, mostly. | Я вообще хорошо опаздываю. На поезда, в основном.`); const c = await choose([{ icon: 'hand', title: '“You’re one of five.”', sub: 'Stay where you are.' }, { icon: 'fist', title: '“Then earn it.”', sub: 'He goes in front.' }, { icon: 'no', title: '“Go.”', sub: 'You’ll manage with four chairs.' }]);
    if (c === 2) { S.soul -= 1; await say(`
      me: Go. | Иди.
      ryzhy: Right. Fair enough. | Ладно. Справедливо.`); st.walkOff(R, 0.9, 0.7, 2.6); } else await say(c === 0 ? `
      me: You’re one of five. Nobody’s taking the chair away. | Ты один из пяти. Стул у тебя никто не забирает.
      ryzhy: It’s dusty here. | Пыльно тут.` : `
      me: Then earn it. You’re in front. | Тогда заслужи. Пойдёшь первым.
      ryzhy: I’ve never been in front before. Which way is it? | Я первым никогда не был. Это куда?`); await wait(0.6); await say('inga: Three cars. No, four. | Три машины. Нет, четыре.'); snd.play('skid'); const here = at('garage', 0, 2); const A = pal('marat', M), B = c === 2 ? null : pal('ryzhy', R); I.x = at('garage', 0.6, -3.4).x; I.z = at('garage', 0.6, -3.4).z; I.pose = I.idle = 'scared'; G.lawless = true; void A; await st.hold(here, [{ n: 3, hp: 46 }, { n: 4, hp: 46, bat: 1 }], 'Hold the garage.');
    if (!B) { const K = st.drives('truck', [[2, 2], [2, 1], [2, 0]], 14, '#5E6E50'); K.k = { ...K.k }; void K; await say('inga: There’s a lorry. Who’s driving that lorry? | Грузовик. Кто за рулём этого грузовика?'); snd.play('horn'); await wait(1); } else await say('inga: There’s more of them. | Ещё идут.'); const p = at('garage', 0, 14), T = gang({ ...p, face: Math.PI }, 5, { hp: 50, bat: 2, gun: S.job > 20 ? 1 : 0 }), K = foe('boss', { ...at('garage', 0, 17), face: Math.PI }, { hp: 74, hit: 9, wary: true }); await beaten([...T, K], 'That’s all of them. Finish it.'); G.lawless = false; S.heat = 0; await wait(1);
    const H = at('hospital', 0, 1.4); await black(() => { out(); S.hour = 19; const y = G.you, q = at('hospital', -1.6, 3.2); y.x = q.x; y.z = q.z; }); const D = cast('doctor', { ...H, face: 0 }), I3 = cast('inga', at('hospital', 1.5, 0.9)); I3.watch = false; await talk(D, `
      doctor: Two ribs, a collarbone, and a hand that somebody’s shut in a door. He asked me if the bed was booked. | Два ребра, ключица и рука, которую кто-то дверью прищемил. Спросил, не занята ли койка.
      me: Will he be all right? | Он поправится?
      doctor: He’s ginger. They always are. | Он рыжий. Рыжие всегда поправляются.
      inga: I’ll sit here for a while. | Я тут посижу.
      inga: There are eleven more trains today. | Сегодня ещё одиннадцать поездов.`); S.flags.ryzhy = ['stayed', 'earned', 'back'][c]; S.soul += c === 0 ? 2 : c === 1 ? 1 : 0; } },

  { id: 'sea', title: 'К МОРЮ', sub: 'To the sea', who: 'marat', at: ['station', 1.4, 0.5], hint: 'They’ve got a train. They’re at the <b>station</b>, with five chairs.', name: 4, soul: 1, run: async () => {
    const M = ours(), R = cast('ryzhy', at('station', 3, 0.2)), I = cast('inga', at('station', 4, 0.7)); R.watch = I.watch = false; I.hold('case'); await talk(M, `
      marat: They won’t let the chairs into the carriage. I told the guard it was a museum. | Стулья в вагон не пускают. Я проводнице сказал, что это музей.
      ryzhy: Eight thousand, Kostya. We’ve got five and a bit. He says we can pay the rest in cabbage pies. | Восемь тысяч, Костян. У нас пять с хвостиком. Он говорит, остальное можно пирожками.
      inga: I’ve bought four tickets. I know you’re not coming. I wanted to see you not take it. | Я четыре билета купила. Я знаю, что ты не поедешь. Хотела посмотреть, как ты его не возьмёшь.`); const c = await choose([{ icon: 'cash', title: 'Put in the rest', sub: 'It’ll be a quarter yours. They’ll send you your share, if anybody ever buys a coffee.', price: dollars(2500), off: !can(2500) }, { icon: 'hand', title: 'Carry the chairs', sub: 'You haven’t got the money, or you’ve got it, and you’d rather not say.' }]); if (c === 0) { pay(2500); S.flags.cafe = true; await say(`
      me: I’ll put in the rest. | Остальное добавлю я.
      ryzhy: That’s it, then. It’s ours. I’ve got to sit down. | Всё. Кафе наше. Мне надо сесть.
      marat: Not on those. They’re for the café. | Только не на эти. Эти для кафе.`); } else S.flags.cafe = 'pies';
    await st.carry('case', 'Take the last of the bags round to the platform.', at('platform', 0, 2), { r: 3.4 }); await black(() => { S.hour = 19.6; const q = at('platform', 0, 2); for (const [n, x, z] of [[M, -1.2, -1.3], [R, 0, -1.6], [I, 1.1, -1.3]]) { const w = { x: q.x + x, z: q.z + z }; n.x = w.x; n.z = w.z; n.y = G.city.height(w.x, w.z); n.face = 0; } G.you.x = q.x; G.you.z = q.z + 0.6; }); await talk(R, `
      ryzhy: One chair’s yours. One’s Lyokha’s. We’ll tell people they’re taken. | Один стул твой. Один Лёхин. Будем говорить, что занято.
      inga: Everybody stand still. Marat, take your hat off. | Все замерли. Марат, шапку сними.
      marat: I’m bald in this light. | Я при таком свете лысый.
      inga: Three. Two. Tenth B! | Три. Два. Десятый «Б»!`); snd.play('tick'); G.hud.fade(true, 60); await wait(0.15); G.hud.fade(false, 500); G.hud.card('1988 –', 'The same five. One’s behind the camera, and one’s always late', 4.4); await wait(3); snd.play('train'); await say(gone() ? `
      ryzhy: Did you see, Kostya? I’m on the train. I’m on it before it’s gone. | Видал, Костян? Я в поезде. Я в нём до отправления.` : `
      ryzhy: Tell Lyokha to learn to swim. And look, Kostya! I’m on the train. Before it’s gone! | Лёхе скажи, пусть плавать учится. Смотри, Костян! Я в поезде! До отправления!`); S.flags.sea = true; await black(() => { for (const n of [M, R, I]) n.remove(); }); await wait(0.5); G.after(40, () => G.hud.page('A postcard, from Sochi. A palm tree, five chairs, and two of them empty. “It’s raining. It’s wonderful. R.”')); save(); } },
] };
// Swap somebody who's sitting in a bar for the same person, on his feet and coming with you
const swap = async (n, code, p) => { await go('Go up to the street. He’s coming with you.', p, 6); if (!n.gone) n.remove(); return pal(code, p); };
// Stand in the window, and don't breathe
const dummy = async (W) => { const g = W.sort((a, b) => far(a.x, a.z, G.you.x, G.you.z) - far(b.x, b.z, G.you.x, G.you.z))[0]; for (const n of W) { n.team = 'civ'; n.mode = 'stand'; n.safe = true; n.target = null; } const c = await choose([{ icon: 'jacket', title: 'Stand like a dummy', sub: 'It’s a shop. There ought to be one.' }, { icon: 'fist', title: 'Put them to sleep', sub: 'Quietly. They’ve got families, and thermoses.' }]); if (c === 0) { const r = await lean(g, { from: 0.52, width: 0.24, shake: 0.5 }); if (r === 'ok') { await say(`
      guard: They’ve got a new dummy. It’s ugly. | Новый манекен привезли. Страшный какой.
      guard: Nice coat, though. Forty-eight, as usual. | А пальто хорошее. Сорок восьмой, как всегда.`); W.forEach((n) => { n.keep = true; n.watch = false; n.mode = 'script'; n.script = (dt) => { const t = { x: halls.all.store.x - 11, z: 6.6 }; if (far(n.x, n.z, t.x, t.z) > 1) st.step(n, t.x - n.x, t.z - n.z, 1.3, dt); else st.step(n, 0, 0, 0, dt); }; }); return false; } await say('guard: Dummies don’t sneeze. | Манекены не чихают.'); } W.forEach((n) => { n.safe = false; n.team = 'them'; n.mode = 'fight'; }); await beaten(W, 'Quietly, now.'); return true; };

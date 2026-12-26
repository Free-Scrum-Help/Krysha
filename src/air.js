// Between the songs, late at night, on any station you've got on: her.
import { S, pick } from './state.js';
import { read } from './who.js';
import * as voice from './voice.js';
let G, t = 35, last = ''; export const init = (g) => (G = g);
const BEFORE = [
  'katya: Midnight in the town. If you’re not asleep, that makes two of us. | Полночь в городе. Если вы не спите, нас уже двое.', 'katya: Somebody’s asked for something cheerful. I’ve looked. I’ll look again. | Просят что-нибудь весёлое. Я поискала. Поищу ещё.',
  'katya: To the man who drives round the square every night: you’ve got a headlamp out. The left one. | Тому, кто каждую ночь ездит вокруг площади: у вас фара не горит. Левая.', 'katya: Lost: one grey cat, with one ear. He answers to Comrade Colonel. | Пропал серый кот, одно ухо. Откликается на «товарищ полковник».',
  'katya: It’s two in the morning. You’re not asleep, and neither am I. | Два часа ночи. Вы не спите, и я не сплю.', 'katya: Four o’clock. The bakers are up. Wave to them. They’ve got nobody either. | Четыре часа. Пекари встали. Помашите им. У них тоже никого.'];
const SWEET = [
  'katya: This one’s for a roofer. He knows which one. He can’t sing, so he shouldn’t. | Эта песня для одного кровельщика. Он знает, для какого. Петь не умеет, так что пусть не поёт.', 'katya: Kostya, if you’re listening, put your seat belt on. Everybody else, put yours on as well. | Костя, если слушаешь, пристегнись. Остальные тоже пристегнитесь.',
  'katya: It’s stopped leaking. That’s all. That’s the news. | Больше не протекает. Всё. Это новости.', 'katya: He says he’ll be late. They all say that. The ones who mean it ring first. | Говорит, опоздает. Все так говорят. Кто всерьёз, тот звонит.'];
const COLD = ['katya: No requests tonight. Only music. | Сегодня без заявок. Просто музыка.', 'katya: Somebody’s stopped driving round the square. I noticed. I’m only saying. | Кто-то перестал ездить вокруг площади. Я заметила. Просто говорю.'];
const HOME = ['katya: This station belongs to nobody. That’s what it says on the paper. I’ve got the paper. | Эта станция ничья. Так в бумаге написано. Бумага у меня.', 'katya: Buy some bread on the way home. That’s not for everybody. Although. | Купи хлеба по дороге домой. Это не для всех. Хотя.', ...SWEET.slice(1)];
const AWAY = ['katya: This is Moscow. It’s midnight. Somewhere out there, there’s a town with a hole in one roof. Hello to it. | Это Москва. Полночь. Где-то есть город с дыркой в одной крыше. Привет ему.', 'katya: Nine million listeners, and I’m talking to one. | Девять миллионов слушателей. А говорю с одним.'];
export const ALL = [BEFORE, SWEET, COLD, HOME, AWAY].flat();
const set = () => { const s = S.saga || {}, k = S.flags.katya; if (k === 'gone') return null; if (k === 'moscow') return AWAY; if (k === 'with') return HOME; if (s.onair && !s.caller) return COLD; return s.roofer ? SWEET : BEFORE; };
export const update = (dt) => {
  if (!G.car || G.station < 1 || G.station > 3 || (S.hour < 22 && S.hour > 5) || G.story.running() || G.cutting || G.asking || S.heat > 0.5) { t = Math.max(t, 6); return; } if ((t -= dt) > 0) return; t = 75; const L = set(); if (!L) return; if (t > 70) voice.ready('air'); let s; do s = pick(L); while (s === last && L.length > 1); last = s; const [l] = read(s); G.hud.tell(null, l);
};

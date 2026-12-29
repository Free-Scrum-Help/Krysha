// Everybody with a voice. A line of script reads 'zina: What they say | Что говорят', and the first word is one of these.
// Name for the subtitles in English and Russian. `sex` picks a stand-in when somebody hasn't got their own recording of a line.
const P = (name, ru, sex = 'm') => ({ name, ru, sex });
export const WHO = {
  me: P('Kostya', 'Костя'), mum: P('Mum', 'Мама', 'f'), lyokha: P('Lyokha', 'Лёха'), tolik: P('Tolik', 'Толик'), sanya: P('Sanya', 'Саня'), shurup: P('Shurup', 'Шуруп'),
  zina: P('Zina', 'Зина', 'f'), dima: P('Dima', 'Димка'), sveta: P('Sveta', 'Света', 'f'), palych: P('Viktor Palych', 'Виктор Палыч'), kastet: P('Kastet', 'Кастет'),
  captain: P('Captain Ryabov', 'Капитан Рябов'), director: P('The director', 'Директор'), foreman: P('Stepanych', 'Степаныч'), teacher: P('Arkady Lvovich', 'Аркадий Львович'),
  mason: P('Savelich', 'Савелич'), lena: P('Lena', 'Лена', 'f'), gia: P('Gia', 'Гия'), genka: P('Genka', 'Генка'), misha: P('Misha', 'Миша'), vovka: P('Vovka', 'Вовка'), slava: P('Uncle Slava', 'Дядя Слава'), pasha: P('Pasha', 'Паша'), tyoma: P('Tyoma', 'Тёма'),
  vera: P('Baba Vera', 'Баба Вера', 'f'), klava: P('Baba Klava', 'Баба Клава', 'f'), lyuda: P('Lyuda', 'Люда', 'f'), doctor: P('The doctor', 'Доктор', 'f'), changer: P('The money changer', 'Меняла'), nina: P('Nina Petrovna', 'Нина Петровна', 'f'), rimma: P('Rimma Markovna', 'Римма Марковна', 'f'), raisa: P('Raisa', 'Раиса', 'f'), semyonych: P('Semyonych', 'Семёныч'), edik: P('Edik', 'Эдик'),
  tamara: P('Tamara', 'Тамара', 'f'), boris: P('Boris', 'Борис'), zhora: P('Zhora', 'Жора'), ryzhy: P('Ryzhy', 'Рыжий'), marat: P('Marat', 'Марат'), inga: P('Inga', 'Инга', 'f'), katya: P('Katya', 'Катя', 'f'), valentin: P('Valentin Sergeyevich', 'Валентин Сергеевич'), guard: P('', ''), radio: P('Radio', 'Радио', 'f'),
  vova: P('Uncle Vova', 'Дядя Вова'), kristina: P('Kristina', 'Кристина', 'f'), gosha: P('Gosha', 'Гоша'), diktor: P('The announcer', 'Диктор'),
  arsen: P('Arsen', 'Арсен'), rosa: P('Rosa Karlovna', 'Роза Карловна', 'f'), judge: P('Judge Sotnikova', 'Судья Сотникова', 'f'), rudakov: P('Major Rudakov', 'Майор Рудаков'), stroev: P('Stroev', 'Строев'), senka: P('Senka', 'Сенька'), tanya: P('Tanya', 'Таня', 'f'), potapov: P('Councillor Potapov', 'Депутат Потапов'),
  five: P('Line five', 'Пятая линия'), masha: P('Masha', 'Маша', 'f'), yegorych: P('Yegorych', 'Егорыч'), typist: P('The typist', 'Машинистка', 'f'), operator: P('The operator', 'Телефонистка', 'f'), alina: P('Alina', 'Алина', 'f'), keeper: P('The goalkeeper', 'Вратарь'), double: P('The other Dyomin', 'Другой Дёмин'), inspector: P('The inspector', 'Инспектор'), nyura: P('Baba Nyura', 'Баба Нюра', 'f'), porter: P('The doorman', 'Швейцар'), lavrova: P('Lavrova', 'Лаврова', 'f'), zhenya: P('Zhenya', 'Женя', 'f'), orlov: P('Orlov', 'Орлов'), grachyov: P('Grachyov', 'Грачёв'), lebedev: P('Lebedev', 'Лебедев'), pilyugin: P('Pilyugin', 'Пилюгин'), karelin: P('Karelin', 'Карелин'), belova: P('Belova', 'Белова', 'f'), host: P('The presenter', 'Ведущая', 'f'), engineer: P('The engineer', 'Инженер'),
  galya: P('Galya', 'Галя', 'f'), grisha: P('Grisha', 'Гриша'), valet: P('Jack', 'Валет'), kuzmich: P('Kuzmich', 'Кузьмич'), valya: P('Valya', 'Валя', 'f'), ferrari: P('Seryoga Ferrari', 'Серёга Феррари'), lyova: P('Lyova', 'Лёва'), rinat: P('Rinat', 'Ринат'), elvira: P('Elvira Arturovna', 'Эльвира Артуровна', 'f'), lydia: P('Lydia Sergeyevna', 'Лидия Сергеевна', 'f'), zhanna: P('Zhanna', 'Жанна', 'f'), sanych: P('Sanych', 'Саныч'),
  man: P('', ''), worker: P('', ''), clerk: P('', ''), lad: P('', ''), rival: P('', ''), drunk: P('', ''), militsiya: P('', ''), woman: P('', '', 'f'), girl: P('', '', 'f'), babushka: P('', '', 'f'),
};
// Whose voice a face has, when nobody's said
const VOICE = { boss: 'palych', coat: 'me', track: 'me', leather: 'me', crimson: 'man', mason: 'mason' };
export const voiceOf = (n) => (!n ? 'radio' : n.team === 'you' ? 'me' : n.code || VOICE[n.look] || (WHO[n.look] ? n.look : 'man'));
const LINE = /^(\w+): (.+?) \| (.+)$/, kept = new Map();
// 'zina: Hello | Привет' into { who, en, ru }
export const read = (s) => { let r = kept.get(s); if (!r) { r = s.split('\n').map((t) => t.trim()).filter(Boolean).map((t) => { const m = LINE.exec(t); if (!m) throw new Error(`That isn’t a line: ${t}`); return { who: m[1], en: m[2], ru: m[3] }; }); kept.set(s, r); } return r; };

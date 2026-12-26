// Who's who: a body and what it's wearing, a head, then anything extra. Where there are several, each person gets one of them.
//   'M15:shinel M08 ushanka:#7C7A74:star big:1.05 wide:2'   means body M15 in the shinel, head M08, a hat, 5 per cent taller, 2 cm broader
export const LOOKS = {
  coat: ['M15:shinel M08 ushanka:#77756E:star'], track: ['M10:blue M08'], leather: ['M04:vest M08'], crimson: ['BM01:crimson M08'],
  lyokha: ['M10:red M16'], tolik: ['M10:grey M11 big:1.07 wide:3.4'], sanya: ['P01:sanya BM06'], shurup: ['C05:blue M01 kepka:#55524B big:0.95 wide:-0.8'],
  boss: ['M15:black M03 collar:#2B2420 wide:2'], rival: ['M04:maroon M20 wide:1.6', 'M04:dark M14 wide:1.6', 'M04:brown C02 wide:2.4'],
  father: ['C02:blue M08 kepka:#4B4F57'], palych: ['M15:black M03 collar:#2B2420 wide:2'], kastet: ['M04:maroon M20 wide:1.6'], director: ['M15:black BM03 fur:#1F1B19 collar:#1F1B19 wide:1.4'], foreman: ['C02:blue C02 kepka:#4B4F57'], teacher: ['M13:argyle M14 kepka:#5E584A'],
  sveta: ['F09:plum F02 knit:#D8D2C4'], lena: ['F15:grey F15 knit:#7A2F3A'], dima: ['M02:green SM04 knit:#2E3238'], gia: ['M15:navy M07 ushanka:#2E2722'], genka: ['M17:blue M02'], misha: ['M20:brown BM07 ushanka:#4B4037'], vovka: ['M10:green M20 big:0.93 wide:-1'],
  vera: ['F06:red F06:red big:0.9'], klava: ['F06:blue F06:blue big:0.93'], lyuda: ['F09:brown F09 fur:#6A4F3A collar:#6A4F3A'], nina: ['BF03:brown BF04 collar:#6E6A62'], rimma: ['F02:mustard F01'], raisa: ['F06:black F06:black big:0.97'], semyonych: ['M05:vest M05'], edik: ['BM02:navy BM01'], doctor: ['BF03:green BF03'], changer: ['BM03:grey M13'], slava: ['C05:grey C05 kepka:#36342F'], pasha: ['P01:sanya D01 ushanka:#665D4B'], tyoma: ['M04:dark M14 wide:1.6'],
  zina: ['BF02:wine BF02'], mum: ['F06:cream F06:cream big:0.97'], mason: ['M05:dark M05 kepka:#3F3B36'],
  tamara: ['F11:brown F11'], boris: ['M07:navy BM04'], zhora: ['BM04:plain M13 big:1.08 wide:3.6'], ryzhy: ['M17:purple SM04:ginger'], marat: ['M03:tweed BM02 kepka:#3E4246'], inga: ['BF03:blue F04'], katya: ['F14:red F08'], valentin: ['BM03:grey BM07 wide:2'], guard: ['P01:militsiya M14', 'P01:militsiya BM06'],
  militsiya: ['P01:militsiya P03', 'P01:militsiya M13 ushanka:#4A505A:star', 'P01:militsiya BM03 ushanka:#4A505A:star', 'P01:militsiya S01'], captain: ['M15:captain S01 wide:2.4'],
  babushka: ['F06:red F06:red big:0.9', 'F06:blue F06:blue big:0.92', 'F06:green F06:green big:0.88', 'F06:black F06:black big:0.9', 'F06:cream F06:cream big:0.91'],
  woman: ['F09:brown F09 fur:#6A4F3A collar:#6A4F3A', 'F15:grey F15 fur:#3B322C', 'BF03:brown BF03 fur:#8A7660 collar:#8A7660', 'F14:red F14 knit:#D8D2C4', 'F09:plum F02 fur:#4A4440 collar:#4A4440', 'BF03:blue F01 knit:#7A2F3A', 'F02:mustard F02 fur:#5B4636'],
  girl: ['F04:brown F05', 'F07:brown F14', 'F05:white F05', 'F14:blue F15', 'F04:black F14 knit:#B8324A', 'F14:beige BF04'],
  man: ['M15:brown M13 ushanka:#4E3B2B', 'M07:grey M07', 'M15:navy M14 kepka:#3A3F4A', 'M03:tweed M03 kepka:#5E584A', 'M13:argyle M13', 'M15:herring BM07 ushanka:#2E2722', 'M02:green SM04 knit:#2E3238', 'M13:brown M02', 'M15:grey M05 fur:#3A332E'],
  worker: ['C02:blue C02 kepka:#4B4F57', 'C02:khaki M14 ushanka:#665D4B', 'C05:grey C05 knit:#33363C', 'C02:black M05 kepka:#36342F', 'C02:khaki D01', 'C05:blue M20 knit:#5A3030'],
  clerk: ['M15:grey BM03 fur:#2C2622 collar:#2C2622', 'M15:black BM01 ushanka:#1F1B19', 'BM03:dark BM03', 'BM02:navy M14', 'M15:olive BM07 fur:#4A4036', 'BM03:grey M13'],
  lad: ['M10:green M11', 'M17:purple M20', 'M10:purple M07', 'M10:black SM04', 'M20:black M02', 'M17:blue M01', 'M04:brown M11'],
  drunk: ['M05:vest D01', 'M03:brown M05 ushanka:#5F4C39', 'C02:khaki D01', 'M20:brown BM07 ushanka:#4B4037'],
};
// From May to September the coats and fur hats stay at home
export const SUMMER = {
  palych: ['BM03:dark M03 wide:2'], director: ['BM03:dark BM03 wide:1.4'], foreman: ['C02:blue C02'], teacher: ['M13:argyle M14'], sveta: ['F02:cream F02'], lena: ['F15:blue F15'], dima: ['M02:green SM04'], gia: ['M07:navy M07'], misha: ['M20:brown BM07'], lyuda: ['F09:brown F09'],
  militsiya: ['P01:militsiya P03', 'P01:militsiya S01', 'P01:militsiya BM03'], boss: ['BM03:dark M03 wide:2'], woman: ['F15:blue F15', 'BF03:brown BF03', 'F02:cream F02', 'F11:brown F01', 'F09:brown F09', 'BF03:green F01'], girl: ['F05:pink F05', 'F04:brown F15', 'F14:beige BF04', 'F07:brown F14', 'F11:brown F14'], marat: ['M03:tweed BM02'],
  man: ['M02:cream SM04', 'M13:argyle M13', 'M07:grey M07', 'M03:tweed M03 kepka:#5E584A', 'M13:brown M02', 'BM04:plain BM07', 'M07:navy M14'], worker: ['C02:blue C02 kepka:#4B4F57', 'C05:grey C05', 'C05:blue M20', 'C02:khaki M05'], clerk: ['BM03:dark BM03', 'BM02:navy M14', 'BM04:brown BM01', 'BM01:brown BM06', 'BM03:grey M13'], drunk: ['M05:vest D01', 'M03:brown M05', 'M20:brown BM07'],
};
export const read = (s) => { const [b, h, ...rest] = s.split(' '), [body, wear] = b.split(':'), [head, face] = h.split(':'), o = { body, wear, head, face, big: 1, wide: 0, key: s }; for (const r of rest) { const [k, v, x] = r.split(':'); if (k === 'big' || k === 'wide') o[k] = +v; else if (k === 'collar') o.collar = v; else if (k === 'chain') o.chain = +v; else { o.hat = k; o.hatCol = v; o.star = x === 'star'; } } o.female = body.includes('F'); return o; };

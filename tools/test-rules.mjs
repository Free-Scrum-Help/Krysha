// The sums: money, months, roofs. No browser needed.  node tools/test-rules.mjs
import * as T from '../src/state.js';
let bad = 0; const ok = (what, yes) => { if (!yes) { bad++; console.log('WRONG', what); } };
const near = (a, b, e = 0.01) => Math.abs(a - b) <= Math.abs(b) * e + 1e-9;
ok('a dollar was 125 roubles in July 1992', near(T.rate(6), 125)); ok('and 415 that December', near(T.rate(11), 415)); ok('and 3,550 at the end of 1994', near(T.rate(35), 3550)); ok('and 5,960 before the noughts came off', near(T.rate(71), 5960));
for (let m = 0; m < 80; m++) ok(`the rate in month ${m}`, T.rate(m) > 0 && Number.isFinite(T.rate(m))); ok('month 0 is January 1992', T.dateOf(0).month === 'January' && T.dateOf(0).year === 1992); ok('the last month is August 1998', T.dateOf(T.LAST).month === 'August' && T.dateOf(T.LAST).year === 1998); ok('noughts', T.roubles(6000000, 71) === '6 000 000 ₽' && T.roubles(6000000, 72) === '6 000 ₽');
{ const s = T.fresh(); s.rub = 1250; s.usd = 5; s.m = 6; ok('worth', near(T.worth(s), 15)); ok('can afford', T.can(15, s) && !T.can(15.1, s)); ok('pays', T.pay(12, s) && near(T.worth(s), 3) && s.rub >= 0 && s.usd >= 0); ok('won’t go below nothing', !T.pay(4, s) && near(T.worth(s), 3)); }
{ const s = T.fresh(); s.m = 6; s.rub = 12875; T.change(s); ok('changing money costs three per cent', s.usd === 100 && Math.abs(s.rub) < 1); }
for (let run = 0; run < 400; run++) { // a few hundred whole decades, played at random
  const s = T.fresh(); for (let i = 0; i < 90; i++) { const k = Object.keys(T.TRADE)[Math.floor(Math.random() * 12)], r = Math.random(); if (r < 0.2) T.takeRoof(k, r < 0.1 ? 'hard' : 'fair', s); else if (r < 0.24) T.loseRoof(k, s); if (r > 0.6) for (const q of T.mine(s)) { T.earn(s.roofs[q].due, s); s.roofs[q].due = 0; } if (r > 0.8) T.change(s); if (r > 0.9) T.pay(Math.random() * 300, s); if (r < 0.05 && s.crew.length < 4) s.crew.push({ id: Object.keys(T.CREW)[s.crew.length], hurt: 0 }); T.month(s); for (const v of [s.rub, s.usd, s.nerve, T.worth(s), T.due(s)]) ok('money stays sensible', Number.isFinite(v) && v >= -0.01); ok('nobody’s mood goes off the scale', T.mine(s).every((q) => s.roofs[q].mood >= 0 && s.roofs[q].mood <= 100)); }
}
// Drawing finer or coarser. A pretend computer: `cost` is the milliseconds a frame takes at each scale.
const { Pace } = await import('../src/pace.js');
const drive = (p, secs, cost, { hitch = 0, hz = 60 } = {}) => { let lo = 1, n = 0, low = 0; for (let t = 0; t < secs;) { let ms = Math.ceil(cost(p.scale) / (1000 / hz) - 1e-6) * (1000 / hz) || 1000 / hz; if (Math.random() < hitch) ms = 100; if (p.frame(ms / 1000)) n++; lo = Math.min(lo, p.scale); if (p.scale < 0.999) low += ms / 1000; t += ms / 1000; } return { lo, n, low }; };
for (const hz of [60, 120, 144]) { const p = new Pace(); ok(`a quick computer stays sharp at ${hz}`, drive(p, 300, () => 5, { hz }).lo === 1); ok('and a few hiccups don’t matter', drive(p, 300, () => 5, { hz, hitch: 0.02 }).lo === 1); }
for (const full of [30, 45, 60, 90]) { const p = new Pace(0.37), cost = (s) => 3 + full * s * s; drive(p, 10, cost); ok(`a slow one (${full} ms) eases off within seconds`, cost(p.scale) < 27 || p.scale < 0.371); drive(p, 120, cost); const r = drive(p, 900, cost); ok('and doesn’t keep changing its mind', r.n < 20); }
{ const p = new Pace(); drive(p, 5, (s) => 60 * s * s); ok('a bad patch makes it coarser', p.scale < 1); drive(p, 60, () => 5); ok('and it comes all the way back', p.scale === 1); }
for (const hz of [30, 24]) { const p = new Pace(0.37), r = drive(p, 1800, () => 5, { hz }); ok(`a battery saver at ${hz} doesn’t make it blurry`, p.scale === 1 && r.low < 8); }
console.log(bad ? `${bad} wrong` : 'All the sums are right.'); process.exit(bad ? 1 : 0);

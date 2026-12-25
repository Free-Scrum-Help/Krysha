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
const drive = (p, secs, cost, hitch) => { let lo = 1, n = 0; for (let t = 0; t < secs;) { let ms = Math.max(1000 / 60, cost(p.scale)); if (hitch && Math.random() < hitch) ms = 100; if (p.frame(ms / 1000)) n++; lo = Math.min(lo, p.scale); t += ms / 1000; } return { lo, n }; };
{ const p = new Pace(); ok('a quick computer stays sharp', drive(p, 300, () => 5).lo === 1); ok('and a few hiccups don’t matter', drive(p, 300, () => 5, 0.02).lo === 1); }
{ const p = new Pace(0.37); drive(p, 12, (s) => 60 * s * s); ok('a slow one eases off within seconds', 60 * p.scale ** 2 < 27 && p.scale >= 0.37); const { n } = drive(p, 600, (s) => 60 * s * s); ok('and doesn’t keep changing its mind', n < 24); ok('and ends up smooth', 60 * p.scale ** 2 < 30); }
{ const p = new Pace(); drive(p, 6, () => 60); ok('a bad patch makes it coarser', p.scale < 1); drive(p, 90, () => 5); ok('and it comes all the way back', p.scale === 1); }
{ const p = new Pace(); drive(p, 40, () => 34); ok('if drawing less doesn’t help, it stays sharp', p.scale === 1); }
console.log(bad ? `${bad} wrong` : 'All the sums are right.'); process.exit(bad ? 1 : 0);

// Everything that is remembered between visits, and all the sums. No drawing in here, so it can be tested on its own.
import { cap as most, dressed } from './goods.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const far = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

// The street rate for a dollar, in the roubles of the day. [months since January 1992, roubles]. End-of-month figures from
// October 1992 are the OECD series held by FRED; the first nine months are round numbers either side of the 125 it began at in July.
const RATE = [[0, 110], [3, 160], [6, 125], [8, 254], [9, 398], [10, 447], [11, 415], [12, 572], [14, 684], [16, 991], [18, 990], [20, 1201], [23, 1247],
  [26, 1753], [29, 1985], [32, 2596], [35, 3550], [36, 4004], [38, 4897], [39, 5100], [42, 4415], [47, 4640], [50, 4854], [59, 5560], [71, 5960], [78, 6240], [79, 7905], [80, 16060], [83, 20650]];
export const LAST = 79; // August 1998
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const rate = (m) => { for (let i = 1; i < RATE.length; i++) if (m <= RATE[i][0]) { const [a, p] = RATE[i - 1], [b, q] = RATE[i]; return lerp(p, q, clamp((m - a) / (b - a))); } return RATE.at(-1)[1]; };
// `m` is how far the story's got, in months since January 1992. Nobody sees it: it decides the season, who's around, and what year goes on a gravestone.
export const dateOf = (m) => ({ year: 1992 + Math.floor(m / 12), month: MONTHS[Math.floor(m) % 12] });

export const dollars = (n) => '$' + Math.floor(n).toLocaleString('en-GB');

export const fresh = () => ({
  v: 1, m: 0, day: 0, hour: 9, usd: 23, muscle: 1, nerve: 1, name: 0, hp: 100, drunk: 0, sore: 0, heat: 0,
  weapon: 'fists', bat: false, gun: false, ammo: 0, vodka: 0, kefir: 0, pies: 0, jacket: 'coat', hat: 'army', gold: 'none', clothes: ['coat'], hats: ['none', 'army'], golds: ['none'], homes: ['mum'], home: 'mum', car: 'kopeyka', cars: ['kopeyka'], tune: {},
  crew: [], lost: [], roofs: {}, built: {}, mood: {}, job: 0, stage: 0, deaths: 0, trained: -1, toasted: -1, owed: 0, pyramid: 0, vouchers: 0, soul: 0, flags: {}, sides: {}, clues: [], plot: 3, x: 0, z: 0, secs: 0, paid: -999, fund: 0, ride: null, orders: 0, sold: null, bank: 0, gifts: {}, told: {}, saga: {}, tips: { i: 0, done: -1 }, stats: { fights: 0, envelopes: 0, bottles: 0, wrecks: 0, nicked: 0 },
});

export let S = fresh();
const KEY = 'krysha.save';
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private window: the game still works, it just isn't kept */ } };
export const saved = () => { try { const t = JSON.parse(localStorage.getItem(KEY)); return t && t.v === 1 ? t : null; } catch { return null; } };
// Which town you're in. Going from one to the other starts the page again
export const TOWN = saved()?.town === 'moscow' ? 'moscow' : 'home', MSK = TOWN === 'moscow';
// The story used to have twelve jobs in it. This is where each of those is now, for games saved before it grew.
const WAS = [0, 1, 2, 3, 5, 7, 9, 11, 12, 14, 18, 25, 26];
// And then it had twenty-six, before every place got a story of its own
const THEN = [0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 14, 15, 18, 19, 21, 22, 24, 25, 26, 29, 30, 31, 33, 34, 35, 36, 37];
export const load = (from) => { S = { ...fresh(), ...from }; if (from && !from.plot) S.job = WAS[S.job] ?? 0; if (from && (from.plot || 1) < 3) S.job = THEN[S.job] ?? 0; S.plot = 3; if (from && from.day === undefined) { /* saved when there were roubles and a calendar */ S.usd = (from.usd || 0) + (from.rub || 0) / rate(S.m); S.trained = S.toasted = -1; for (const k in S.flags) if (k.startsWith('broke_')) delete S.flags[k]; if (!S.clothes.includes(S.jacket)) S.clothes = [...S.clothes, S.jacket]; S.hat = S.jacket === 'coat' ? 'army' : 'none'; } delete S.rub; S.stats = { ...fresh().stats, ...from?.stats }; return S; };
export const wipe = () => { S = fresh(); if (MSK) { put('krysha.part2', null); return toMoscow(true), (S = saved() || S); } try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } return S; };
// Off to Moscow, or home again. Each town keeps its own place in the story; what's in your pockets goes with you the first time.
const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); return true; } catch { return false; } }, got = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const toMoscow = (afresh = false) => {
  const now = saved(), here = now?.town === 'moscow', was = (here ? JSON.parse(got('krysha.part1') || 'null') : now) || fresh(), kept = !afresh && got('krysha.part2'); if (!here) put('krysha.part1', now ? JSON.stringify(now) : null); if (kept) return put(KEY, kept); const n = fresh(); for (const k of ['muscle', 'nerve', 'name', 'weapon', 'bat', 'gun', 'ammo', 'jacket', 'hat', 'gold', 'clothes', 'hats', 'golds', 'soul', 'stats']) if (was[k] !== undefined) n[k] = was[k];
  if (n.jacket === 'coat') { n.jacket = 'leather'; n.clothes = [...new Set([...n.clothes, 'leather'])]; } if (n.hat === 'army') n.hat = 'none'; Object.assign(n, { town: 'moscow', m: 105, day: was.day || 0, hour: 10.7, usd: Math.max(300, was.usd || 0), flags: { end: '', was: was.flags?.end || '', katya: was.flags?.katya || '' } }); return put(KEY, JSON.stringify(n));
};
// Nobody’s told there’s a second part until they’ve got there by themselves. After that they can go back and forth from the title
export const been = () => MSK || !!got('krysha.part2');
export const toHome = () => { const p = got('krysha.part1'); put('krysha.part2', got(KEY)); if (p) put(KEY, p); else put(KEY, null); };
export const options = { get: (k, d) => { try { const v = localStorage.getItem('krysha.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('krysha.' + k, JSON.stringify(v)); } catch { /* same */ } } };

// ── Money. It's all dollars: roubles melt, so everybody keeps dollars, in a tin. ──
export const can = (usd, s = S) => s.usd >= usd - 0.01;
export const pay = (usd, s = S) => { if (!can(usd, s)) return false; s.usd = Math.max(0, s.usd - usd); return true; };
export const earn = (usd, s = S) => { s.usd += usd; };
export const worth = (s = S) => s.usd;
export const cap = (s = S) => most(s) + (s.flags.katya === 'with' ? 10 : 0); // somebody to come home to
export const heal = (n, s = S) => { s.hp = Math.min(cap(s), s.hp + n); };

// ── The businesses. `cash` is what one makes in a day, in dollars, which is a lot better than they really did. Twenty to thirty per cent is what a roof really cost. ──
export const TRADE = {
  zina: { sign: 'ЛАРЁК', title: 'Auntie Zina’s kiosk', cash: 220, nerve: 0, rival: false },
  station: { sign: 'ПИРОЖКИ', title: 'Station pies', cash: 260, nerve: 1, rival: false },
  estate: { sign: 'ПРОДУКТЫ 24', title: 'All-night kiosk', cash: 240, nerve: 1, rival: false },
  flowers: { sign: 'ЦВЕТЫ', title: 'Flower stall', cash: 160, nerve: 1, rival: false },
  video: { sign: 'ВИДЕОСАЛОН', title: 'Video salon', cash: 420, nerve: 2, rival: false },
  shashlik: { sign: 'ШАШЛЫК', title: 'Shashlik grill', cash: 380, nerve: 2, rival: true },
  tyres: { sign: 'АВТОСЕРВИС', title: 'Car repair', cash: 620, nerve: 2, rival: false },
  cafe: { sign: 'КАФЕ «ЛАСТОЧКА»', title: 'Café Swallow', cash: 700, nerve: 3, rival: true },
  market: { sign: 'РЫНОК', title: 'The market', cash: 1800, nerve: 4, rival: true },
  exchange: { sign: 'ОБМЕН ВАЛЮТЫ', title: 'Money exchange', cash: 1400, nerve: 3, rival: true },
  sauna: { sign: 'БАНЯ', title: 'Bathhouse', cash: 900, nerve: 3, rival: false },
  casino: { sign: 'КАЗИНО', title: 'Casino Ural', cash: 3600, nerve: 5, rival: true },
};
export const mine = (s = S) => Object.keys(TRADE).filter((k) => s.roofs[k]?.by === 'you');
export const theirs = (s = S) => Object.keys(TRADE).filter((k) => TRADE[k].rival && s.roofs[k]?.by !== 'you');
// `how`: 'fair' takes a fifth and they like you for it, 'hard' takes a third and they don't
export const takeRoof = (k, how, s = S) => { s.roofs[k] = { by: 'you', share: how === 'hard' ? 0.33 : 0.2, mood: how === 'hard' ? 35 : 70, due: 0 }; };
export const loseRoof = (k, s = S) => { if (TRADE[k].rival || s.flags.war) s.roofs[k] = { by: 'them' }; else delete s.roofs[k]; };

// You can put money into a place that's yours. It makes half as much again each time, and more of that is yours, because now you're partners.
export const built = (k, s = S) => s.built?.[k] || 0;
export const makes = (k, s = S) => TRADE[k].cash * (1 + 0.5 * built(k, s));
export const cut = (k, s = S) => Math.max(s.roofs[k]?.share || 0, built(k, s) ? 0.2 : 0) + 0.1 * built(k, s);
export const pays = (k, s = S) => makes(k, s) * cut(k, s) * (1 + 0.02 * dressed(s).smart) * (minding('lyokha', s) ? 1.125 : 1); // people pay more to somebody who looks the part
export const income = (s = S) => mine(s).reduce((n, k) => n + pays(k, s), 0) - s.crew.filter((c) => !c.hurt).length * WAGE; export const WAGE = 15;
export const COST = [2.5, 7]; // in days of what it makes
export const build = (k, s = S) => { const n = built(k, s); if (n >= COST.length || !pay(TRADE[k].cash * COST[n], s)) return false; (s.built ||= {})[k] = n + 1; const r = s.roofs[k]; if (r) { r.mood = Math.min(100, r.mood + 25); r.share = 0.2; } return true; };

export const CAFE = 90; // what a quarter of a café by the sea brings in
// Morning. Yesterday's envelopes come in, whether you went round for them or not; new ones start to fill; people make up their minds about you.
// If you've only just been paid, sleeping again doesn't get you paid again.
export const dawn = (s = S, roll = Math.random) => {
  const news = []; s.day += 1; s.sore = 0; s.heat = Math.max(0, s.heat - 1); for (const c of s.crew) if (c.hurt) c.hurt = Math.max(0, c.hurt - 1); if (s.secs - s.paid < 150) return news; s.paid = s.secs;
  const from = mine(s).filter((k) => s.roofs[k].due >= 1), got = from.reduce((n, k) => n + s.roofs[k].due, 0); let kept = 0; if (got) { earn(got, s); s.stats.envelopes += from.length; news.push(['in', { usd: got, from }]); }
  for (const k of mine(s)) {
    const r = s.roofs[k]; r.due = pays(k, s) * (0.85 + roll() * 0.3);
    r.mood = clamp(r.mood + (r.share > 0.25 ? -4 : 1), 0, 100); if (r.mood <= 0 && roll() < 0.35) { delete s.roofs[k]; news.push(['shut', k]); }
  }
  for (const c of s.crew) if (!c.hurt) kept += WAGE;
  if (kept) { if (pay(kept, s)) news.push(['wages', kept]); else { s.nerve = Math.max(1, s.nerve - 0.2); news.push(['unpaid', kept]); } }
  if (s.bank > 0) { const v = Math.min(120, s.bank * 0.01); s.bank += v; } if (s.flags.cafe === true) { earn(CAFE, s); news.push(['cafe', CAFE]); }
  if (s.pyramid && s.m < 31 && s.fund < 6) { s.fund++; s.pyramid *= 1.6; } return news;
};
// The story moves on. Nobody's told how long it's been.
export const onward = (m, s = S) => { const was = s.m; s.m = Math.max(s.m, m); const news = []; if (s.pyramid && s.m >= 31) { news.push(['pyramid', s.pyramid]); s.pyramid = 0; } return s.m === was && !news.length ? null : news; };
export const due = (s = S) => mine(s).reduce((n, k) => n + s.roofs[k].due, 0);

// What people call you, from nobody upwards
export const RANKS = [[0, 'Nobody'], [6, 'Lad'], [16, 'Fighter'], [32, 'Brigadier'], [60, 'The Roof'], [100, 'Authority']];
export const rank = (s = S) => RANKS.filter(([n]) => s.name >= n).at(-1)[1];
export const known = (n, s = S) => { const was = rank(s); s.name = Math.max(0, s.name + n); return rank(s) !== was ? rank(s) : null; };
// What each of them's good at, out of five. `near` is what he does for you when he's with you, and `left` what he does when he's minding the places.
export const CREW = {
  lyokha: { title: 'Lyokha', was: 'Boxer', hp: 90, hit: 12, look: 'lyokha', fists: 3, grit: 3, nerve: 5, hands: 2, near: 'People pay more easily when he’s smiling at them.', left: 'Everybody likes him. An eighth more in the envelopes.' },
  tolik: { title: 'Tolik', was: 'Weightlifter', hp: 150, hit: 18, look: 'tolik', fists: 5, grit: 5, nerve: 3, hands: 1, near: 'Stands in front. A quarter off every blow you take.', left: 'Stands outside with his arms folded. Half as much trouble.' },
  sanya: { title: 'Sanya', was: 'Back from Afghanistan', hp: 110, hit: 13, look: 'sanya', gun: true, fists: 4, grit: 4, nerve: 4, hands: 3, near: 'Carries a pistol, and loses the militsiya twice as fast.', left: 'Sees them coming. You get half as long again to turn up.' },
  shurup: { title: 'Shurup', was: 'Mechanic', hp: 75, hit: 9, look: 'shurup', fists: 2, grit: 2, nerve: 1, hands: 5, near: 'Locks open more easily, and cars to order pay a sixth more.', left: 'Your car’s mended every morning, for nothing.' },
};
export const SEATS = 3; // there's room for three beside you
export const coming = (s = S) => s.crew.filter((c) => !c.out), beside = (id, s = S) => s.crew.some((c) => c.id === id && !c.out && !c.hurt), minding = (id, s = S) => s.crew.some((c) => c.id === id && c.out && !c.hurt);
// How much easier it is to lean on somebody with them standing behind you
export const backing = (s = S) => coming(s).reduce((n, c) => n + (c.hurt ? 0 : CREW[c.id].nerve * 0.0065), 0);
export const enlist = (id, s = S) => { if (!s.crew.some((c) => c.id === id)) s.crew.push({ id, hurt: 0, out: coming(s).length >= SEATS }); return s.crew.find((c) => c.id === id); };

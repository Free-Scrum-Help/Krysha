// Finds every line anybody says in the game's code, and lists it: which file, who, the English, and the Russian.
// With `en` after the file name, two English lines that share one Russian line are both listed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src'), out = new Map(), EN = process.argv[3] === 'en', add = (pack, who, en, ru) => { const k = `${who}|${EN ? en.trim() : ru}`; if (!out.has(k)) out.set(k, { pack, who, en: en.trim(), ru: ru.trim() }); };
const RX = /(?:^|['`]|\\n|\n)[ \t]*([a-z]+): ([^|\n'`]+?) \| ((?:(?!\\n)[^\n'`])+)/g;
const bits = (file, start) => { const s = fs.readFileSync(path.join(src, file), 'utf8'), at = [...s.matchAll(start)]; return at.map((m, i) => [m[1], s.slice(m.index, at[i + 1]?.index ?? s.length)]); };
const lines = (pack, s) => { for (const m of s.matchAll(RX)) add(pack, m[1], m[2], m[3]); };
for (const f of ['chapters1.js', 'chapters2.js', 'chapters3.js', 'places1.js', 'places2.js', 'moscow1.js', 'moscow2.js', 'moscow3.js', ...[2, 3, 4, 5, 6, 7, 8].map((n) => `act${n}.js`).filter((f) => fs.existsSync(path.join(src, f)))]) for (const [id, s] of bits(f, /\n  \{ id: '([\w-]+)'/g)) lines(id, s);
for (const f of ['sides1.js', 'sides2.js', 'sides3.js']) for (const [id, s] of bits(f, /\n  \{ id: '(\w+)'/g)) lines(`s-${id}`, s);
const { BARKS } = await import(path.join(src, 'barks.js')); let trade = false; for (const k in BARKS) { if (k === 'taken') trade = true; if (k === 'fast' || k === 'paperwork') trade = false; for (const l of BARKS[k]) add(trade ? 'trade' : 'street', l.who, l.en, l.ru); }
for (const f of ['story.js', 'raids.js']) lines('trade', fs.readFileSync(path.join(src, f), 'utf8')); lines('street', fs.readFileSync(path.join(src, 'sides.js'), 'utf8')); lines('orders', fs.readFileSync(path.join(src, 'steal.js'), 'utf8'));
for (const f of ['friends.js', 'katya.js']) for (const [id, s] of bits(f, /\n  \{ id: '(\w+)'/g)) lines(`g-${id}`, s); for (const [p, f] of [['tips', 'tips.js'], ['air', 'air.js'], ['inside', 'inside.js'], ['life', 'life.js'], ['life', 'work.js'], ['life', 'business.js'], ['yard', 'yard.js'], ['inside', 'katya.js']]) lines(p, fs.readFileSync(path.join(src, f), 'utf8'));
const { WHO } = await import(path.join(src, 'who.js')), all = [...out.values()]; for (const l of all) if (!WHO[l.who]) console.error('Nobody called', l.who, l.en);
fs.writeFileSync(process.argv[2] || '/dev/stdout', JSON.stringify(all, null, 1)); const by = {}; for (const l of all) by[l.who] = (by[l.who] || 0) + 1; console.error(all.length, 'lines,', new Set(all.map((l) => l.pack)).size, 'packs.', JSON.stringify(by));

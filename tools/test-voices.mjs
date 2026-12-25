// Is there a recording for every line anybody can say? Run lines.mjs first: node tools/voice/lines.mjs lines.json && node tools/test-voices.mjs lines.json
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/voice.js', import.meta.url), 'utf8'), key = new Function('return ' + src.match(/export const key = (.*);/)[1])(), lines = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), index = JSON.parse(fs.readFileSync(new URL('../voice/index.json', import.meta.url), 'utf8')), have = new Map(index.packs.flatMap((p) => Object.entries(p.lines))); let bad = 0;
for (const l of lines) if (!have.has(key(l.who, l.ru))) { bad++; console.log('Silent:', l.who, l.ru); } for (const p of index.packs) if (!fs.existsSync(new URL(`../voice/${p.name}.bin`, import.meta.url))) { bad++; console.log('No file:', p.name); }
console.log(bad ? `${bad} missing.` : `All ${lines.length} lines have a voice.`); process.exit(bad ? 1 : 0);

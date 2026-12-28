// Run from the repository root. Verify English packs without loading the game.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const index = JSON.parse(readFileSync('voice/en/index.json'));
const seen = new Set();
const chapters = new Set();
for (const { name, v, lines } of index.packs) {
  assert.match(name, /^en\/m-[a-z0-9-]+$/);
  assert(!chapters.has(name));
  chapters.add(name);
  const data = readFileSync('voice/' + name + '.bin');
  assert.equal(createHash('sha256').update(data).digest('hex').slice(0, 12), v, name);
  const start = 4 + data.readUInt32LE();
  const table = JSON.parse(data.subarray(4, start));
  assert.deepEqual(Object.keys(table).sort(), Object.keys(lines).sort());
  let next = 0;
  for (const [key, [offset, size]] of Object.entries(table)) {
    assert.match(key, /^en-[a-z0-9]+$/);
    assert(!seen.has(key), key);
    seen.add(key);
    assert.equal(offset, next);
    const at = start + offset;
    assert.equal(data[at], 255, key);
    assert.equal(data[at + 1] & 254, 242, key);
    assert.equal(data[at + 2] >> 2, 25, key); // MPEG-2 Layer III, 48 kbps / 24 kHz
    assert.equal(data[at + 3] >> 6, 3, key); // mono
    assert.equal(lines[key], Math.round(size / 60), key);
    next += size;
  }
  assert.equal(start + next, data.length);
}
assert(seen.size);
console.log(seen.size, 'English clips across', chapters.size, 'chapters');

// The Russian export de-duplicates short answers across chapters. Check the
// actual bilingual occurrences here so an edit cannot silently orphan a clip.
const cues = new Map();
const sources = ['moscow1', 'moscow2', 'moscow3', ...Array.from({length: 7}, (_, i) => 'act' + (i + 2))];
for (const file of sources) {
  const src = readFileSync('src/' + file + '.js', 'utf8');
  for (const [, pack, scene] of src.matchAll(/\n  \{ id: '(m-[\w-]+)'([\s\S]*?)(?=\n  \{ id: '|$)/g)) {
    for (const [, who, en, ru] of scene.replaceAll('\\n', '\n').matchAll(/(?:^|['`]|\n)[ \t]*([a-z]+): ([^|\n'`]+?) \| ([^\n'`]+)/g)) {
      const identity = [pack, who, en.trim(), ru.trim()].join('|');
      let hash = 2166136261;
      for (const byte of new TextEncoder().encode(identity)) hash = Math.imul(hash ^ byte, 16777619) >>> 0;
      const key = 'en-' + hash.toString(36);
      const prior = cues.get(key);
      if (prior) assert.equal(prior.identity, identity, 'English key collision');
      cues.set(key, { pack, identity, count: (prior?.count || 0) + 1 });
    }
  }
}
let covered = 0;
for (const p of index.packs) for (const key of Object.keys(p.lines)) {
  const cue = cues.get(key);
  assert(cue, 'Stale English audio ' + key);
  assert.equal('en/' + cue.pack, p.name);
  covered += cue.count;
}
const total = Array.from(cues.values()).reduce((sum, cue) => sum + cue.count, 0);
console.log(covered + '/' + total + ' English cues covered, ' + (total - covered) + ' fallbacks');

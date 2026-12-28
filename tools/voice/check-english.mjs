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

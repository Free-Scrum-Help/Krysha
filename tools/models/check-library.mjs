// Static model-library smoke test. Run from the repository root:
//   node tools/models/check-library.mjs
// This checks source contracts and generated geometry; it does not replace an in-game review.
import assert from 'node:assert/strict';
import { Mesher } from '../../src/mesher.js';
import { NAMES } from '../../src/surface.js';
import { MODEL_LIBRARY } from '../../src/lib-index.js';

const ids = new Set();
const triangles = (m) => Object.values(m.parts).reduce((n, p) => n + p.i.length / 3, 0);
const budgets = {
  'metro-round-prewar': [500, 2500],
  'metro-stalin-portico': [500, 2500],
  'metro-glass-1970s': [500, 2500],
  'street-bus-shelter-2000s': [500, 2500],
  'street-phone-box': [500, 2500],
  'street-traffic-light': [250, 250],
  'street-advertising-board': [250, 250],
  'street-road-sign': [250, 250],
  'street-flower-stall': [100, 8000],
  'street-kiosk-2000s': [100, 8000],
  'yard-courtyard-table': [250, 250],
  'moscow-office-block-2000s': [15000, 10000],
  'moscow-shopping-centre-2000s': [15000, 10000],
  'moscow-cinema-2000s': [15000, 10000],
  'moscow-hotel-2000s': [15000, 10000],
  'moscow-embassy-compound': [15000, 10000],
  'moscow-small-church': [15000, 10000],
  'moscow-construction-crane': [15000, 10000],
  'moscow-bridge-parapet-segment': [250, 250],
  'moscow-departure-board': [250, 250],
  'moscow-river-embankment-segment': [500, 2500],
  'moscow-moored-river-boat': [500, 2500],
};

assert.equal(MODEL_LIBRARY.length, 28, 'Unexpected number of registered assets');
for (const asset of MODEL_LIBRARY) {
  assert(asset && typeof asset.id === 'string' && asset.id.length, 'Asset needs an id');
  assert(!ids.has(asset.id), `Duplicate asset id: ${asset.id}`);
  ids.add(asset.id);
  assert(Array.isArray(asset.towns) && asset.towns.length, `${asset.id}: towns missing`);
  assert(Array.isArray(asset.size) && asset.size.length === 3 && asset.size.every((v) => Number.isFinite(v) && v > 0), `${asset.id}: invalid size`);
  assert(typeof asset.build === 'function', `${asset.id}: build() missing`);

  const m = new Mesher(), fine = new Mesher(), solids = [];
  asset.build(m, fine, (...args) => solids.push(args), {});
  for (const [label, mesh] of [['always', m], ['fine', fine]]) {
    for (const [key, part] of Object.entries(mesh.parts)) {
      assert(NAMES[key], `${asset.id}: unknown material key "${key}" in ${label}`);
      assert(part.i.length % 3 === 0, `${asset.id}: malformed triangle index list in ${label}/${key}`);
      assert(part.p.every(Number.isFinite), `${asset.id}: non-finite vertex in ${label}/${key}`);
    }
  }
  assert(solids.length > 0, `${asset.id}: no collision volumes registered`);
  const bounds = [asset.size[0] / 2 + 0.1, asset.size[1] + 0.1, asset.size[2] / 2 + 0.1];
  for (const mesh of [m, fine]) for (const [key, part] of Object.entries(mesh.parts)) {
    for (let i = 0; i < part.p.length; i += 3) {
      assert(Math.abs(part.p[i]) <= bounds[0], `${asset.id}/${key}: x exceeds declared size`);
      assert(part.p[i + 1] >= -0.1 && part.p[i + 1] <= bounds[1], `${asset.id}/${key}: y exceeds declared size`);
      assert(Math.abs(part.p[i + 2]) <= bounds[2], `${asset.id}/${key}: z exceeds declared size`);
    }
  }
  const near = triangles(m), close = triangles(fine), budget = budgets[asset.id];
  if (budget) {
    assert(near <= budget[0], `${asset.id}: always geometry ${near} tris exceeds ${budget[0]}`);
    assert(close <= budget[1], `${asset.id}: fine geometry ${close} tris exceeds ${budget[1]}`);
  }
  console.log(`${asset.id.padEnd(30)} always=${String(near).padStart(4)} fine=${String(close).padStart(4)} collision=${solids.length}`);
}
console.log(`OK: ${MODEL_LIBRARY.length} assets built; material keys, geometry and collision calls passed.`);

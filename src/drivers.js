// Somebody at every wheel. They're people like everybody else, sat down once in each sort of car and then kept as they are, so that a street full of traffic costs next to nothing.
import * as T from '../vendor/three.js';
import { Person, world, has } from './people.js';
import { seatOf } from './cars.js';
import { pick } from './state.js';
const WHO = { van: ['worker', 'man'], truck: ['worker'], bus: ['worker', 'man'], bobik: ['militsiya'], bumer: ['rival', 'crimson'], treshka: ['lad', 'rival'], gazelle: ['man', 'worker'], omega: ['clerk', 'man', 'crimson'], volvo850: ['clerk', 'woman', 'man'], pajero: ['crimson', 'man'], shestisoty: ['crimson'], volga: ['clerk', 'man'], devyatka: ['lad', 'man', 'girl'], golf: ['lad', 'clerk', 'woman'], semyorka: ['man', 'clerk', 'woman'], kopeyka: ['man', 'worker', 'woman'] };
export const whose = (c) => (c.who ||= c.hunter ? 'rival' : pick(WHO[c.kind] || ['man']));
const kept = {}, stage = new T.Group(), V = new T.Vector3(), W = new T.Vector3(), N = new T.Matrix3(); let spare = 0;
// Where every point of them ends up, with the car at nought and facing north
export const still = (mesh, bones) => {
  const g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, I = g.attributes.skinIndex, K = g.attributes.skinWeight, P = new Float32Array(p.count * 3), Q = new Float32Array(p.count * 3), out = new T.BufferGeometry(); for (const k in g.attributes) if (!['position', 'normal', 'skinIndex', 'skinWeight'].includes(k)) out.setAttribute(k, g.attributes[k]); out.setIndex(g.index); for (const q of g.groups) out.addGroup(q.start, q.count, q.materialIndex);
  if (!bones) N.getNormalMatrix(mesh.matrixWorld); for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = n.getX(i), b = n.getY(i), c = n.getZ(i); if (!bones) { V.set(x, y, z).applyMatrix4(mesh.matrixWorld); W.set(a, b, c).applyMatrix3(N); } else { V.set(0, 0, 0); W.set(0, 0, 0); for (let j = 0; j < 4; j++) { const w = K.getComponent(i, j); if (!w) continue; const o = I.getComponent(i, j) * 16; V.x += w * (bones[o] * x + bones[o + 4] * y + bones[o + 8] * z + bones[o + 12]); V.y += w * (bones[o + 1] * x + bones[o + 5] * y + bones[o + 9] * z + bones[o + 13]); V.z += w * (bones[o + 2] * x + bones[o + 6] * y + bones[o + 10] * z + bones[o + 14]); W.x += w * (bones[o] * a + bones[o + 4] * b + bones[o + 8] * c); W.y += w * (bones[o + 1] * a + bones[o + 5] * b + bones[o + 9] * c); W.z += w * (bones[o + 2] * a + bones[o + 6] * b + bones[o + 10] * c); } }
    W.normalize(); V.toArray(P, i * 3); W.toArray(Q, i * 3); }
  out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(Q, 3)); return out;
};
const seated = (kind, look, seat) => {
  const id = `${kind} ${look} ${seat} ${world.warm}`; if (kept[id]) return kept[id]; if (spare > 0 || !has(look)) return null; spare = 1; const p = new Person(stage, look), c = { kind, x: 0, y: 0, z: 0, face: 0, roll: 0, pitch: 0, turn: 0 }, s = seatOf(c, seat, p); p.inCar = c; p.pose = 'drive'; Object.assign(p, { x: s.x, y: s.y, z: s.z, face: 0 }); for (let i = 0; i < 24; i++) p.animate(0.05);
  stage.updateMatrixWorld(true); p.skeleton.update(); const L = []; p.fig.traverse((m) => { if (m.isMesh) L.push([still(m, m.isSkinnedMesh && p.skeleton.boneMatrices), m.material, m.name]); }); p.remove(); return (kept[id] = L);
};
const put = (c, look, seat) => { const L = seated(c.kind, look, seat); if (!L) return null; const g = new T.Group(); for (const [geo, m, name] of L) { const q = new T.Mesh(geo, m); q.name = name || 'driver'; q.receiveShadow = true; g.add(q); } c.inner.add(g); return g; };
// Called for every car that's drawn. One new one a frame, at most
export const crewed = (c, d, run) => {
  const on = run && !c.driver && !c.far && !c.nobody; for (const [seat, need] of [[-1, on], [0, on && c.kind === 'bobik' && c.crewIn > 1]]) { const k = seat < 0 ? 'man' : 'mate'; if (need && !c[k]) c[k] = put(c, whose(c), seat); if (c[k]) c[k].visible = need; }
};
export const breathe = () => { spare = Math.max(0, spare - 1); };
// So that the first one doesn't make the picture stop
export const warm = (scene) => { spare = 0; const L = seated('kopeyka', 'man', -1) || [], g = new T.Group(); for (const [geo, m] of L) g.add(new T.Mesh(geo, m)); scene.add(g); return () => scene.remove(g); };

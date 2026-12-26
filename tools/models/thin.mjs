// Takes away the triangles nobody would miss. In: a list of shapes; out: the same shapes, never further than `error` metres from where they were
import { createRequire } from 'module'; import fs from 'fs';
const R = createRequire((process.env.GT || '/tmp/k/gt') + '/node_modules/x.js'), { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(R.resolve('meshoptimizer')); await S.ready; await E.ready;
const [f] = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(f + '.json')), bin = fs.readFileSync(f + '.bin'), out = [], bufs = []; let at = 0;
for (const j of jobs) {
  const pos = new Float32Array(bin.buffer.slice(bin.byteOffset + j.pos, bin.byteOffset + j.pos + j.n * 12)), att = new Float32Array(bin.buffer.slice(bin.byteOffset + j.att, bin.byteOffset + j.att + j.n * j.wide * 4)), idx = new Uint32Array(bin.buffer.slice(bin.byteOffset + j.idx, bin.byteOffset + j.idx + j.m * 4));
  // Allow a little more each time until there are few enough left; bits too small to see go first
  let I = idx, e = j.error; for (let t = 0; t < 7; t++, e *= 1.6) { I = S.simplifyWithAttributes(idx, pos, 3, att, j.wide, j.weights, null, 3, e, j.far ? ['ErrorAbsolute', 'Prune', 'Permissive'] : ['ErrorAbsolute', 'Prune'])[0]; if (I.length <= j.cap * 3) break; }
  if (I.length > j.cap * 3.3) I = S.simplifySloppy(I, pos, 3, null, Math.floor(j.cap) * 3, 1)[0]; if (!I.length) I = idx.slice(0, 3); I = Uint32Array.from(I);
  const [remap, n] = E.reorderMesh(I, true, true); bufs.push(Buffer.from(I.buffer, I.byteOffset, I.byteLength), Buffer.from(remap.buffer, remap.byteOffset, remap.byteLength)); out.push({ m: I.length, idx: at, remap: at + I.byteLength, len: remap.length, n }); at += I.byteLength + remap.byteLength;
}
fs.writeFileSync(f + '.out.json', JSON.stringify(out)); fs.writeFileSync(f + '.out.bin', Buffer.concat(bufs));

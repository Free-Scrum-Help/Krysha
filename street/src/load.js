// Fetches the packed shapes and pictures, and keeps count for the loading bar.
import * as T from '../vendor/three.js';
export const base = new URL('../data/', import.meta.url).href;
export const load = { got: 0, all: 0, tell: () => {} };
const count = async (p) => { load.all++; load.tell(); try { return await p; } finally { load.got++; load.tell(); } };
const KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, int16: Int16Array, float32: Float32Array, uint32: Uint32Array };
// One file: the length of a header, the header, then the numbers it describes
export const shape = (name) => count((async () => {
  const r = await fetch(base + name + '.bin'); if (!r.ok) throw Error(`${name}: ${r.status}`); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), a = {};
  for (const k in h.arrays) { const [t, at, len, wide] = h.arrays[k]; a[k] = Object.assign(new KIND[t](b, 4 + n + at, len), { wide }); } return { ...h, a };
})());
let sharp = 8; export const setSharp = (n) => (sharp = n);
export const picture = (name, { srgb = false, repeat = true, flip = false, mips = true } = {}) => count(new Promise((ok, no) => new T.TextureLoader().load(base + name + '.webp', (t) => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.flipY = flip; t.anisotropy = sharp; if (!mips) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } ok(t); }, undefined, () => no(Error(`${name}: picture`)))));
// Squeezed positions and picture coordinates come back out in the shader through these two
export const attr = (a, normal) => new T.BufferAttribute(a, a.wide, normal);

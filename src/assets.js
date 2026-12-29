// Fetches the packed shapes and pictures the people and cars are made from, and keeps count for the loading bar.
import * as T from '../vendor/three.js';
const base = new URL('../models/', import.meta.url).href, KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, int16: Int16Array, float32: Float32Array, uint32: Uint32Array };
export const load = { got: 0, all: 0, tell: () => {}, small: false, sharp: 8 };
// A phone in a tunnel loses a file now and then. Ask again three times, a bit longer apart, before giving up
export const sure = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i === 3) throw e; await new Promise((r) => setTimeout(r, 500 * 3 ** i)); } } };
const kept = new Map(), once = (k, fn) => { if (!kept.has(k)) { load.all++; kept.set(k, sure(fn).then((v) => { load.got++; load.tell(load.got / load.all); return v; })); } return kept.get(k); };
// One file: the length of a header, the header, then the numbers it describes
export const shape = (name) => once(name, async () => {
  const r = await fetch(base + name + '.bin'); if (!r.ok) throw Error(`${name}: ${r.status}`); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), a = {};
  for (const k in h.arrays) { const [t, at, len, wide] = h.arrays[k]; a[k] = Object.assign(new KIND[t](b, 4 + n + at, len), { wide }); } return { ...h, a };
});
// On a phone every picture is halved, which takes a quarter of the memory
export const picture = (name, { srgb = false, clamp = false } = {}) => once(name + '.webp', () => new Promise((ok, no) => {
  const i = new Image(); i.onerror = () => no(Error(`${name}: picture`)); i.onload = () => { let s = i; if (load.small && i.width > 256) { s = document.createElement('canvas'); s.width = i.width / 2; s.height = i.height / 2; s.getContext('2d').drawImage(i, 0, 0, s.width, s.height); } const t = new T.Texture(s); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.flipY = false; t.anisotropy = load.sharp; t.needsUpdate = true; ok(t); }; i.src = base + name + '.webp';
}));
// A picture by itself, for stacking up with others
export const image = (name) => once(name + '.img', () => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(`${name}: picture`)); i.src = base + name + '.webp'; }));

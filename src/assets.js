// Fetches the packed shapes and pictures the people and cars are made from, and keeps count for the loading bar.
import * as T from '../vendor/three.js';
const base = new URL('../models/', import.meta.url).href, KIND = { uint8: Uint8Array, int8: Int8Array, uint16: Uint16Array, int16: Int16Array, float32: Float32Array, uint32: Uint32Array };
export const load = { got: 0, all: 0, tell: () => {}, small: false, sharp: 8 };
// A phone in a tunnel loses a file now and then. Ask again three times, a bit longer apart, before giving up
export const sure = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i === 3) throw e; await new Promise((r) => setTimeout(r, 500 * 3 ** i)); } } };
const kept = new Map(), once = (k, fn) => { if (!kept.has(k)) { load.all++; kept.set(k, sure(fn).then((v) => { load.got++; load.tell(load.got / load.all); return v; })); } return kept.get(k); };
// Undoes tools/models/squeeze.py: each column was written as steps from the number before, and a byte at a time
export const unsqueeze = (z) => {
  const n = new DataView(z).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(z, 4, n))), size = new DataView(z.slice(4 + n, 8 + n)).getUint32(0, true), out = new ArrayBuffer(4 + n + size), Z = new Uint8Array(z); new Uint8Array(out).set(Z.subarray(0, 4 + n)); let at = 8 + n;
  for (const [t, from, count, wide] of Object.values(h.arrays).sort((a, b) => a[1] - b[1])) { const b = KIND[t].BYTES_PER_ELEMENT, w = wide && count % wide === 0 ? wide : 1, rows = count / w, U = b === 1 ? Uint8Array : b === 2 ? Uint16Array : Uint32Array, v = new U(count), steps = t !== 'float32'; for (let c = 0, i = 0; c < w; c++) { let was = 0; for (let r = 0; r < rows; r++, i++) { let q = Z[at + i]; for (let k = 1; k < b; k++) q |= Z[at + i + k * count] << (8 * k); v[r * w + c] = steps ? (was += q) : q; } } new Uint8Array(out).set(new Uint8Array(v.buffer), 4 + n + from); at += count * b; } return out; };
const packed = typeof DecompressionStream === 'function', get = async (url) => { const r = await fetch(base + url); if (!r.ok) throw Error(`${url}: ${r.status}`); return r; };
const whole = async (name) => (await get(name + '.bin')).arrayBuffer(), bytes = async (name) => { if (!packed) return whole(name); /* an old browser gets them as they are */ try { const r = await get(`z/${name}.z`); return unsqueeze(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); } catch (e) { console.warn(`${name} wouldn't unpack:`, e.message); return whole(name); } };
// One file: the length of a header, the header, then the numbers it describes
export const shape = (name) => once(name, async () => {
  const b = await bytes(name), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), a = {};
  for (const k in h.arrays) { const [t, at, len, wide] = h.arrays[k]; a[k] = Object.assign(new KIND[t](b, 4 + n + at, len), { wide }); } return { ...h, a };
});
// ── What can wait ── A new game only needs the people and cars in its first scene. The others come while you're looking at the title.
const queue = [], blur = [], breath = (ms = 25) => new Promise((r) => setTimeout(r, ms)); let going; export const later = (fn) => queue.push(fn);
export const rest = () => (going ||= (async () => { const work = async () => { while (queue.length) { try { await queue.shift()(); } catch (e) { console.warn('Left behind:', e.message); } await breath(); } }; await Promise.all([work(), work(), work()]); })());
// Everybody gets the half-size pictures first: a quarter of the memory, and less than a third of the download. A phone stops there. On a computer the sharp ones take their place, one at a time
const where = (name, small = true) => `${base}${small ? 'small/' : ''}${name}.webp`, get1 = (name) => sure(async () => { const i = new Image(); i.src = where(name, false); await i.decode(); return i; });
export const sharpen = async () => { if (load.small) return; const work = async () => { while (blur.length) { const { t, name, put } = blur.shift(); try { const i = await get1(name); if (put) put(i); else { t.dispose(); t.image = i; t.needsUpdate = true; load.up?.(t); } } catch { /* it stays soft */ } await breath(60); } }; await Promise.all([work(), work(), work()]); };
export const left = () => blur.length; export const soft = (name, put) => load.small || blur.push({ name, put });
export const picture = (name, { srgb = false, clamp = false } = {}) => once(name + '.webp', () => new Promise((ok, no) => {
  const i = new Image(); i.onerror = () => no(Error(`${name}: picture`)); i.onload = () => { const t = new T.Texture(i); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.flipY = false; t.anisotropy = load.sharp; t.needsUpdate = true; if (!load.small && i.width >= 128) blur.push({ t, name }); load.up?.(t); ok(t); }; i.src = where(name);
}));
// A picture by itself, for stacking up with others
export const image = (name) => once(name + '.img', () => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(`${name}: picture`)); i.src = where(name); }));

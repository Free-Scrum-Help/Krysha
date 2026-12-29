// Dialogue audio. Each scene's recordings come in one file, fetched when the scene starts, and the mouths follow the sound.
import { clamp, options, MSK } from './state.js';
import { WHO } from './who.js';
import * as snd from './sound.js';
let list = null, bus, room; const packs = {}, made = new Map(), live = new Set(); export let volume = options.get('voices', 1);
export const setVolume = (v) => { volume = v; options.set('voices', v); if (bus) bus.gain.value = v * 1.15; };
// The same short name the recording tool gives a line
export const key = (who, ru) => { let h = 2166136261; for (const b of new TextEncoder().encode(`${who}|${ru}`)) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(36); };
let english = null;
export let language = MSK && options.get('moscowVoice', 'ru') === 'en' ? 'en' : 'ru';
export const setLanguage = (value) => {
  language = MSK && value === 'en' ? 'en' : 'ru';
  options.set('moscowVoice', language);
};
async function index(path) {
  try {
    const r = await fetch(path);
    if (!r.ok) return null;
    const data = await r.json();
    data.where = Object.create(null);
    for (const p of data.packs) for (const k of Object.keys(p.lines)) data.where[k] = p;
    return data;
  } catch { return null; }
}
export const init = async () => {
  [list, english] = await Promise.all([index('voice/index.json'), MSK ? index('voice/en/index.json') : null]);
};
const open = (p) => (p.file ||= fetch(`voice/${p.name}.bin?${p.v}`).then(async (r) => { if (!r.ok) throw new Error(p.name); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), at = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); p.at = at; p.data = b; p.from = 4 + n; return p; }).catch(() => { p.file = null; return null; }));
export const ready = (name) => {
  const ru = list?.packs.find((p) => p.name === name);
  const en = language === 'en' && english?.packs.find((p) => p.name === 'en/' + name);
  const fallback = ru ? open(ru) : null;
  if (!en) return fallback;
  return Promise.all([open(en), fallback]).then(([selected, original]) => selected ?? original);
};
// Your line if you've got one, somebody else's of the same sort if you haven't
const find = (who, ru) => { if (!list) return null; let k = key(who, ru); if (list.where[k]) return k; for (const w of WHO[who]?.sex === 'f' ? ['woman', 'zina', 'babushka', 'girl'] : ['man', 'worker', 'lad', 'clerk']) if (list.where[(k = key(w, ru))]) return k; return null; };
// A repeated Russian phrase may have a different translation in another scene.
function recording(who, ru, line) {
  if (language === 'en' && line?.pack && line.en && english) {
    const k = 'en-' + key(line.pack + '|' + who, line.en + '|' + ru);
    if (english.where[k]) return [k, english.where[k]];
  }
  const k = find(who, ru);
  return [k, list?.where[k]];
}
export const seconds = (who, ru, line) => {
  const [k, p] = recording(who, ru, line);
  return p ? p.lines[k] / 100 : 0;
};
export const load = async (who, ru, line) => {
  const [k, pack] = recording(who, ru, line), C = snd.context(); if (!k || !C) return null; if (made.has(k)) return made.get(k); const job = (async () => { const p = await open(pack), a = p?.at[k]; if (!a) return null; const b = await C.decodeAudioData(p.data.slice(p.from + a[0], p.from + a[0] + a[1])), d = b.getChannelData(0), n = Math.floor(b.sampleRate / 40), lips = new Float32Array(Math.ceil(d.length / n)); let top = 0.01; for (let i = 0; i < lips.length; i++) { let s = 0; for (let j = i * n, e = Math.min(d.length, j + n); j < e; j += 3) s += d[j] * d[j]; lips[i] = Math.sqrt((s * 3) / n); top = Math.max(top, lips[i]); } for (let i = 0; i < lips.length; i++) lips[i] = Math.pow(lips[i] / top, 0.7); return { b, lips }; })().catch(() => null);
  made.set(k, job); if (made.size > 70) made.delete(made.keys().next().value); return job;
};
const wires = (C) => { if (bus) return; bus = C.createGain(); bus.gain.value = volume * 1.15; bus.connect(snd.output()); room = C.createDelay(0.2); room.delayTime.value = 0.055; const g = C.createGain(), f = C.createBiquadFilter(); g.gain.value = 0.13; f.type = 'lowpass'; f.frequency.value = 2200; room.connect(f).connect(g).connect(bus); };
// Say it. `place` gives how far off they are and which side. Returns something you can stop.
export const speak = (who, ru, { n, place, line, rate = 1, near = false } = {}) => {
  const C = snd.context(), me = { stopped: false, stop() { me.stopped = true; try { me.s?.stop(); } catch { /* it had finished */ } if (n) n.voice = undefined; live.delete(me); } }; if (!C || !volume) return me; wires(C); live.add(me);
  load(who, ru, line).then((c) => { if (me.stopped || !c) return me.stop(); const s = (me.s = C.createBufferSource()), g = C.createGain(), f = C.createBiquadFilter(), q = C.createStereoPanner?.(); s.buffer = c.b; s.playbackRate.value = rate; f.type = 'lowpass'; s.connect(f).connect(g); (q ? g.connect(q) : g).connect(bus); g.connect(room); me.at = C.currentTime; me.c = c; me.rate = rate; me.move = () => { const [d, pan] = place ? place() : [0, 0]; g.gain.setTargetAtTime(near ? 1 : clamp(1.15 - d / 34, 0, 1) ** 1.5, C.currentTime, 0.05); f.frequency.setTargetAtTime(near ? 18000 : clamp(15000 - d * 380, 1500, 18000), C.currentTime, 0.05); q?.pan.setTargetAtTime(near ? pan * 0.3 : pan * 0.75, C.currentTime, 0.05); }; me.move(); s.onended = () => me.stop(); s.start(); me.n = n; });
  return me;
};
export const talking = () => live.size > 0;
export const hush = () => { for (const m of [...live]) m.stop(); };
// Every frame: move the sound with them, and open and shut their mouths
export const update = () => { const C = snd.context(); if (!C) return; for (const m of live) { if (!m.c) continue; m.move(); if (m.n) m.n.voice = m.c.lips[Math.floor((C.currentTime - m.at) * 40 * m.rate)] || 0; } snd.duck(live.size ? 0.45 : 1); };

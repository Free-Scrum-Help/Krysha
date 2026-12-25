// Bodies: how people are put together, what they wear and how they move.
import * as T from '../vendor/three.js';
import { Mesher, hex } from './mesher.js';
import { rnd, pick, clamp, lerp } from './state.js';

const SKIN = ['#E8B998', '#DFA885', '#D79B78', '#EBC2A4', '#C98F6B'], HAIR = ['#2A2019', '#4A3524', '#7A5A36', '#B08A55', '#8A8A88', '#1A1614'];
// hips, chest, head, left arm, left forearm, right arm, right forearm, left thigh, left shin, right thigh, right shin
const B = { hips: 0, chest: 1, head: 2, la: 3, lf: 4, ra: 5, rf: 6, lt: 7, ls: 8, rt: 9, rs: 10 };
const REST = [[-1, 0, 0.96, 0], [0, 0, 0.12, 0], [1, 0, 0.5, 0.01], [1, 0.216, 0.4, 0], [3, 0, -0.29, 0], [1, -0.216, 0.4, 0], [5, 0, -0.29, 0], [0, 0.105, -0.04, 0], [7, 0, -0.43, 0], [0, -0.105, -0.04, 0], [9, 0, -0.43, 0]];

export const LOOKS = {
  coat: { top: '#7A7458', legs: '#5E5A45', shoes: '#1D1B19', long: 1, belt: '#4A2E1C', hat: 'ushanka', hatCol: '#8C8B86', big: 1 }, // the army greatcoat you come home in
  track: { top: '#1D3F8C', legs: '#1D3F8C', shoes: '#E9E9E9', stripe: '#F2F2F2', hat: 'none', hair: 'crop' },
  leather: { top: '#17171A', legs: '#22262E', shoes: '#111', shine: 1, hat: 'none', hair: 'crop', chain: 1 },
  crimson: { top: '#8E1230', legs: '#17181C', shoes: '#111', shirt: '#F0F0EC', hat: 'none', hair: 'crop', chain: 1, big: 1.04, lapel: 1 },
  lyokha: { top: '#B32626', legs: '#17191D', shoes: '#EDEDED', stripe: '#F2F2F2', hair: 'short', hairCol: '#B08A55', skin: '#E8B998', name: 1 }, tolik: { top: '#3A3D42', legs: '#2A3350', shoes: '#E6E6E6', stripe: '#E6E6E6', hair: 'crop', big: 1.16, wide: 1.28, skin: '#DFA885' },
  sanya: { top: '#5C6246', legs: '#4E533C', shoes: '#1B1916', vest: '#3F5F92', hair: 'short', hairCol: '#4A3524', beard: 1, skin: '#D79B78' }, shurup: { top: '#5E6F86', legs: '#33415A', shoes: '#2A2522', hat: 'cap', hatCol: '#4B4B4B', big: 0.94, wide: 0.9, hairCol: '#7A5A36' },
  boss: { top: '#23242A', legs: '#23242A', shoes: '#111', long: 0.9, hat: 'none', hair: 'back', hairCol: '#8A8A88', shirt: '#2A2A2E', chain: 1, wide: 1.12 }, rival: { top: '#101113', legs: '#101113', shoes: '#111', shine: 1, hair: 'crop', chain: 1, wide: 1.12, shirt: '#6E1420' },
  zina: { female: 1, top: '#6E3B5C', legs: '#4A4038', shoes: '#33261F', hat: 'beret', hatCol: '#A03A5A', apron: '#E8E6DC', wide: 1.16, hairCol: '#A8542E' }, mum: { female: 1, top: '#56707E', legs: '#4A4038', shoes: '#33261F', hat: 'scarf', hatCol: '#D8C9A8', long: 0.8, hairCol: '#8A8A88', big: 0.95 }, mason: { top: '#6A6156', legs: '#45403A', shoes: '#201C18', hat: 'cap', hatCol: '#3B3833', apron: '#8C8474', beard: 1, hairCol: '#8A8A88' },
  militsiya: { top: '#4C5563', legs: '#3B4350', shoes: '#111', hat: 'ushanka', hatCol: '#3A3F47', badge: '#B3231C', belt: '#201A16' }, captain: { top: '#4C5563', legs: '#3B4350', shoes: '#111', hat: 'peak', hatCol: '#4C5563', badge: '#B3231C', belt: '#201A16', wide: 1.2, long: 0.7 },
  babushka: { female: 1, long: 1, hat: 'scarf', big: 0.87, wide: 1.12, old: 1 }, woman: { female: 1, long: 0.75, hat: 'fur' }, girl: { female: 1, hat: 'none', hair: 'long' }, man: { long: 0.4, hat: 'ushanka' }, worker: { hat: 'cap' }, clerk: { long: 0.9, hat: 'fur' }, lad: { stripe: '#EEE', hair: 'crop', hat: 'none' }, drunk: { hat: 'ushanka', hatCol: '#5A4634', beard: 1, top: '#4B4A44', legs: '#35332F' },
};
const TOPS = ['#5B4636', '#3D4A5C', '#6B6A62', '#4B5A48', '#7A3B36', '#2F3136', '#8A7A60', '#55506B', '#A08A4A', '#3A6A70'], LEGS = ['#2A2C33', '#3B3A36', '#33415A', '#4A4038'], SCARF = ['#C94F4F', '#E2B646', '#6FA3B8', '#D8C9A8', '#8E5BA0', '#EDEAE0'];
const cache = new Map();
const build = (o) => {
  const m = new Mesher(), k = 'plain', C = (h) => hex(h), W = o.wide || 1, skin = C(o.skin), top = C(o.top), dark = C(o.top).map((v) => v * 0.72), legs = C(o.legs), F = o.female, bone = (b) => (m.bone = B[b]);
  bone('hips'); m.lathe(k, 0, -0.12, 0, [[0, 0.02, 0.02], [0.02, 0.15 * W, 0.11 * W], [0.14, 0.165 * W, 0.12 * W], [0.24, 0.15 * W, 0.105 * W], [0.26, 0.05, 0.05]], { col: legs }); if (o.long) m.lathe(k, 0, -0.1 - 0.52 * o.long, 0, [[0, 0.235 * W, 0.2 * W], [0.52 * o.long, 0.175 * W, 0.135 * W], [0.24 + 0.52 * o.long, 0.165 * W, 0.12 * W]], { col: dark, n: 12 });
  bone('chest'); m.lathe(k, 0, -0.06, 0, [[-0.02, 0.05, 0.05], [0, 0.165 * W, 0.12 * W * (W > 1.1 ? 1.25 : 1)], [0.12, 0.175 * W, 0.128 * W * (W > 1.1 ? 1.25 : 1)], [0.3, 0.205 * W, 0.135 * W, F ? 0.02 : 0], [0.4, 0.212 * W, 0.12 * W], [0.46, 0.17 * W, 0.1 * W], [0.505, 0.1 * W, 0.075], [0.53, 0.05, 0.05]], { col: top, n: 12 }); m.lathe(k, 0, 0.42, 0.005, [[0, 0.062, 0.062], [0.1, 0.055, 0.055]], { col: skin, n: 8 });
  const front = 0.128 * W * (W > 1.1 ? 1.25 : 1); if (o.shirt) m.box(k, 0, 0.12, front - 0.012, 0.12, 0.3, 0.02, { col: C(o.shirt) }); if (o.lapel) for (const s of [-1, 1]) { m.box(k, s * 0.075, 0.1, front - 0.004, 0.06, 0.32, 0.02, { col: dark, turn: s * 0.2 }); m.box(k, 0.03, 0.02 + s * 0.05, front + 0.004, 0.016, 0.016, 0.016, { col: C('#E8C24A') }); } if (o.vest) for (let i = 0; i < 5; i++) m.box(k, 0, 0.13 + i * 0.05, front - 0.01, 0.13, 0.025, 0.02, { col: i % 2 ? C('#EDEFF2') : C(o.vest) });
  if (o.belt) { m.lathe(k, 0, -0.03, 0, [[0, 0.178 * W, 0.135 * W], [0.05, 0.18 * W, 0.137 * W]], { col: C(o.belt), n: 12 }); m.box(k, 0, -0.03, 0.137 * W, 0.06, 0.05, 0.02, { col: C('#D9A93A') }); } if (o.chain) for (let i = -4; i <= 4; i++) m.box(k, i * 0.021, 0.33 + i * i * 0.0052, front + 0.004 - Math.abs(i) * 0.006, 0.02, 0.02, 0.016, { col: C('#F0C23A') }); if (o.apron) { m.box(k, 0, -0.06, front, 0.24, 0.38, 0.015, { col: C(o.apron) }); }
  bone('head'); const H = C(o.hairCol); m.lathe(k, 0, 0.03, 0.012, [[0, 0.03, 0.03], [0.015, 0.062, 0.068, 0.012], [0.06, 0.082, 0.095, 0.006], [0.13, 0.092, 0.108], [0.2, 0.09, 0.104], [0.25, 0.066, 0.078], [0.275, 0.01, 0.01]], { col: skin, n: 12 }); m.box(k, 0, 0.115, 0.118, 0.026, 0.045, 0.034, { col: skin.map((v) => v * 0.93) }); for (const s of [-1, 1]) { m.box(k, s * 0.036, 0.155, 0.107, 0.024, 0.014, 0.012, { col: C('#F4F2EC') }); m.box(k, s * 0.036, 0.156, 0.112, 0.011, 0.012, 0.01, { col: C('#23303A') }); m.box(k, s * 0.038, 0.18, 0.108, 0.042, 0.011, 0.014, { col: H.map((v) => v * 0.8), turn: 0 }); m.box(k, s * 0.093, 0.13, 0.005, 0.018, 0.05, 0.03, { col: skin }); }
  m.box(k, 0, 0.083, 0.103, 0.044, 0.01, 0.012, { col: F ? C('#B0413E') : skin.map((v) => v * 0.6) }); if (o.beard) m.lathe(k, 0, 0.02, 0.018, [[0, 0.03, 0.04, 0.03], [0.03, 0.072, 0.082, 0.014], [0.075, 0.086, 0.1, 0.004]], { col: H, n: 12 });
  const hat = o.hat || 'none', hc = C(o.hatCol || pick(['#4A4038', '#2F3136', '#6E5A44'])); if (hat === 'none' || hat === 'cap' || hat === 'peak') { const g = o.hair === 'crop' ? 0.004 : 0.013, r = o.hair === 'crop' ? H.map((v, i) => lerp(v, skin[i], 0.35)) : H; m.lathe(k, 0, 0.03, -0.006, [[0.13, 0.094 + g, 0.1 + g, -0.012], [0.19, 0.093 + g, 0.106 + g, -0.004], [0.25, 0.07 + g, 0.083 + g], [0.282, 0.012, 0.012]], { col: r, n: 12 }); if (o.hair === 'long') m.lathe(k, 0, -0.1, -0.035, [[0, 0.07, 0.04], [0.1, 0.1, 0.07], [0.3, 0.1, 0.085]], { col: H, n: 10 }); }
  if (hat === 'ushanka' || hat === 'fur') { m.lathe(k, 0, 0.2, 0, [[-0.01, 0.112, 0.128], [0.03, 0.125, 0.138], [0.1, 0.12, 0.132], [0.135, 0.085, 0.095], [0.145, 0.01, 0.01]], { col: hc, n: 12 }); if (hat === 'ushanka') { for (const s of [-1, 1]) m.box(k, s * 0.108, 0.1, -0.01, 0.026, 0.13, 0.09, { col: hc }); m.box(k, 0, 0.215, 0.128, 0.15, 0.085, 0.024, { col: hc.map((v) => v * 1.18) }); if (o.badge) m.box(k, 0, 0.24, 0.142, 0.03, 0.03, 0.012, { col: C(o.badge) }); } }
  if (hat === 'cap' || hat === 'peak') { m.lathe(k, 0, 0.2, 0, [[0, 0.102, 0.118], [0.045, hat === 'peak' ? 0.15 : 0.118, hat === 'peak' ? 0.16 : 0.13], [0.085, 0.09, 0.1], [0.09, 0.01, 0.01]], { col: hc, n: 12 }); m.box(k, 0, 0.198, 0.145, 0.15, 0.014, 0.08, { col: hat === 'peak' ? C('#111') : hc.map((v) => v * 0.8) }); if (o.badge) { m.box(k, 0, 0.215, 0.118, 0.03, 0.035, 0.02, { col: C('#E8C24A') }); m.lathe(k, 0, 0.2, 0, [[0, 0.105, 0.121], [0.025, 0.107, 0.123]], { col: C(o.badge), n: 12 }); } }
  if (hat === 'scarf') { m.lathe(k, 0, 0.0, -0.012, [[0, 0.075, 0.08, -0.01], [0.09, 0.104, 0.1, -0.02], [0.19, 0.108, 0.112, -0.008], [0.27, 0.085, 0.092], [0.305, 0.01, 0.01]], { col: hc, n: 12 }); m.box(k, 0, -0.01, 0.075, 0.05, 0.05, 0.04, { col: hc }); m.box(k, 0, 0.06, 0.098, 0.125, 0.155, 0.014, { col: skin }); for (const s of [-1, 1]) { m.box(k, s * 0.034, 0.15, 0.106, 0.022, 0.014, 0.01, { col: C('#23303A') }); } m.box(k, 0, 0.115, 0.115, 0.026, 0.04, 0.03, { col: skin.map((v) => v * 0.93) }); m.box(k, 0, 0.085, 0.106, 0.04, 0.01, 0.01, { col: C('#A04A44') }); } if (hat === 'beret') { m.lathe(k, 0.015, 0.215, -0.01, [[0, 0.105, 0.115], [0.04, 0.145, 0.15], [0.075, 0.09, 0.1], [0.085, 0.01, 0.01]], { col: hc, n: 12 }); m.lathe(k, 0, 0.0, -0.04, [[0.02, 0.08, 0.06], [0.12, 0.112, 0.09], [0.22, 0.1, 0.1]], { col: H, n: 10 }); }
  const arm = W > 1.1 ? 1.2 : F ? 0.88 : 1; for (const [a, f, s] of [['la', 'lf', 1], ['ra', 'rf', -1]]) { bone(a); m.lathe(k, 0, -0.3, 0, [[0, 0.048 * arm, 0.05 * arm], [0.14, 0.058 * arm, 0.062 * arm], [0.27, 0.068 * arm, 0.072 * arm], [0.33, 0.045, 0.05], [0.345, 0.01, 0.01]], { col: top, n: 8 }); if (o.stripe) m.box(k, s * 0.058 * arm, -0.28, 0, 0.014, 0.52 / 2, 0.022, { col: C(o.stripe) }); bone(f); m.lathe(k, 0, -0.24, 0, [[0, 0.04 * arm, 0.042 * arm], [0.13, 0.046 * arm, 0.05 * arm], [0.25, 0.048 * arm, 0.05 * arm], [0.27, 0.02, 0.02]], { col: top, n: 8 }); if (o.stripe) m.box(k, s * 0.045 * arm, -0.22, 0, 0.012, 0.22, 0.02, { col: C(o.stripe) }); m.lathe(k, 0, -0.35, 0.005, [[0, 0.015, 0.02], [0.02, 0.034, 0.042], [0.08, 0.036, 0.046], [0.12, 0.028, 0.032]], { col: skin, n: 8 }); }
  for (const [t, s, q] of [['lt', 'ls', 1], ['rt', 'rs', -1]]) { bone(t); m.lathe(k, 0, -0.45, 0, [[0, 0.056, 0.06], [0.16, 0.072 * W, 0.08], [0.38, 0.086 * W, 0.092 * W], [0.46, 0.06, 0.06]], { col: legs, n: 8 }); if (o.stripe) m.box(k, q * 0.078 * W, -0.43, 0, 0.014, 0.4, 0.022, { col: C(o.stripe) }); bone(s); m.lathe(k, 0, -0.42, 0, [[0, 0.046, 0.052], [0.2, 0.054, 0.062], [0.42, 0.055, 0.06], [0.45, 0.02, 0.02]], { col: legs, n: 8 }); if (o.stripe) m.box(k, q * 0.052, -0.38, 0, 0.012, 0.36, 0.02, { col: C(o.stripe) }); m.box(k, 0, -0.49, 0.045, 0.092, 0.08, 0.235, { col: C(o.shoes), taper: 0.82, under: true }); }
  const g = m.geometry('plain'); if (o.shine || o.lapel) { const q = m.part(k), same = (i, h) => h.every((v, j) => Math.abs(q.c[i * 3 + j] - v) < 1e-4), on = [B.chest, B.la, B.lf, B.ra, B.rf]; g.setAttribute('gloss', new T.Float32BufferAttribute(q.b.map((b, i) => (on.includes(b) && (same(i, top) || same(i, dark)) ? 1 : 0)), 1)); } /* the jacket shines; the face, the trousers and the chain don't */ g.computeBoundingSphere(); return g;
};
export const lookOf = (id) => { const o = { ...LOOKS[id] }, given = LOOKS[id]; o.skin ||= pick(SKIN); o.hairCol ||= given.old ? '#B8B8B4' : pick(HAIR); o.top ||= pick(TOPS); o.legs ||= pick(LEGS); o.shoes ||= '#22201E'; if (given.hat === 'scarf' && !given.hatCol) o.hatCol = pick(SCARF); if (given.stripe && !given.top) o.legs = o.top; return o; };
const geo = (id) => { const fixed = LOOKS[id].skin || LOOKS[id].name || ['coat', 'track', 'leather', 'crimson', 'zina', 'mum', 'boss', 'mason', 'captain'].includes(id), n = fixed ? 0 : Math.floor(rnd(id === 'rival' || id === 'militsiya' ? 3 : 5)), key = id + n; if (!cache.has(key)) { const o = lookOf(id); if (fixed && !LOOKS[id].skin) { o.skin = SKIN[0]; if (!LOOKS[id].hairCol) o.hairCol = HAIR[1]; } cache.set(key, { g: build(o), o }); } return cache.get(key); };

let MATS, shadowGeo, shadowMat;
const E = new T.Euler(), QA = new T.Quaternion();
const sheen = (o) => {
  const m = new T.MeshPhongMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float gloss; varying float vGloss;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGloss;').replace('#include <specularmap_fragment>', 'float specularStrength = vGloss;');
  };
  m.customProgramCacheKey = () => 'sheen'; return m;
};
const getMats = () => (MATS ||= {
  base: new T.MeshLambertMaterial({ vertexColors: true }),
  leather: sheen({ shininess: 26, specular: '#26282E' }),
  crimson: sheen({ shininess: 18, specular: '#3A1C24' }),
});
const matFor = (o) => {
  const m = getMats();
  if (o.shine) return m.leather;
  if (o.lapel) return m.crimson;
  return m.base;
};
const getShadow = () => {
  if (shadowGeo) return [shadowGeo, shadowMat];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const q = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  q.addColorStop(0, 'rgba(0,0,0,0.42)');
  q.addColorStop(0.6, 'rgba(0,0,0,0.18)');
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  shadowGeo = new T.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2);
  shadowMat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  return [shadowGeo, shadowMat];
};

const PROPS = {}; const prop = (id) => { if (PROPS[id]) return PROPS[id]; const m = new Mesher(); if (id === 'bat') { m.lathe('plain', 0, -0.06, 0, [[0, 0.02, 0.02], [0.25, 0.022, 0.022], [0.55, 0.036, 0.036], [0.8, 0.038, 0.038], [0.82, 0.01, 0.01]], { col: hex('#B98A52'), n: 8 }); } if (id === 'gun') { m.box('plain', 0, 0, 0, 0.028, 0.2, 0.034, { col: hex('#2A2C30') }); m.box('plain', 0, -0.06, 0.03, 0.026, 0.09, 0.04, { col: hex('#4A2E1C') }); } if (id === 'bottle') { m.lathe('plain', 0, -0.02, 0, [[0, 0.032, 0.032], [0.15, 0.034, 0.034], [0.2, 0.014, 0.014], [0.27, 0.014, 0.014], [0.275, 0.005, 0.005]], { col: hex('#CFE6EA'), n: 8 }); m.lathe('plain', 0, 0.02, 0, [[0, 0.036, 0.036], [0.08, 0.036, 0.036]], { col: hex('#2F62B0'), n: 8 }); } if (id === 'glass') m.lathe('plain', 0, 0, 0, [[0, 0.018, 0.018], [0.07, 0.026, 0.026]], { col: hex('#DDEEF2'), n: 8 }); if (id === 'bag') { m.box('plain', 0, -0.42, 0, 0.32, 0.4, 0.2, { col: hex('#4F6FB0') }); for (let i = 0; i < 4; i++) m.box('plain', -0.12 + i * 0.08, -0.421, 0, 0.02, 0.402, 0.204, { col: hex('#E9E6DD') }); } if (id === 'case') m.box('plain', 0, -0.4, 0, 0.12, 0.34, 0.46, { col: hex('#2A1B14') }); return (PROPS[id] = m.geometry('plain')); };

export class Person {
  constructor(scene, look) {
    this.scene = scene; this.look = look; const { g, o } = geo(look); this.o = o; this.bones = REST.map(([p, x, y, z]) => { const b = new T.Bone(); b.position.set(x, y, z); b.userData.p = p; return b; }); this.bones.forEach((b) => b.userData.p >= 0 && this.bones[b.userData.p].add(b));
    this.mesh = new T.SkinnedMesh(g, matFor(o)); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    const [sg, sm] = getShadow(); this.shadow = new T.Mesh(sg, sm); this.shadow.position.y = 0.03; this.shadow.renderOrder = 1;
    this.body = new T.Group(); this.body.add(this.shadow, this.mesh); this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(this.bones, this.bones.map(() => new T.Matrix4())), new T.Matrix4()); /* every part is built round its own joint, so there's nothing to undo */ const s = (o.big || 1); this.tall = s; this.mesh.scale.setScalar(s); this.shadow.scale.set(s * (o.wide || 1), 1, s); scene.add(this.body);
    this.x = this.z = this.y = 0; this.face = 0; this.speed = 0; this.phase = rnd(6); this.pose = 'idle'; this.t = 0; this.act = null; this.lie = 0; this.sway = 0; this.q = this.bones.map(() => new T.Quaternion()); this.hipY = 0.96; this.blink = rnd(5);
  }
  wear(look) { const { g, o } = geo(look); this.look = look; this.o = o; this.mesh.geometry = g; this.mesh.material = matFor(o); this.tall = o.big || 1; this.mesh.scale.setScalar(this.tall); this.shadow.scale.set(this.tall * (o.wide || 1), 1, this.tall); }
  hold(id) { if (this.held === id) return; this.prop?.removeFromParent(); this.prop = null; this.held = id; if (id) { this.prop = new T.Mesh(prop(id), getMats().base); this.prop.castShadow = true; this.prop.position.set(0, -0.31, 0.02); if (id === 'bat') this.prop.rotation.x = 1.9; if (id === 'gun') { this.prop.rotation.x = Math.PI; } if (id === 'bottle' || id === 'glass') { this.prop.position.set(0, -0.31, 0.05); this.prop.rotation.x = 1.4; } this.bones[B.rf].add(this.prop); } }
  remove() { this.scene.remove(this.body); this.mesh.skeleton.dispose(); this.gone = true; }
  play(name, secs) { this.act = { name, t: 0, d: secs }; }
  head(v = new T.Vector3()) { return v.set(this.x, this.y + 1.78 * this.tall * (1 - this.lie * 0.75), this.z); }
  // Work out how every joint should be, then ease towards it
  animate(dt) {
    this.t += dt; const S = this.speed, run = clamp((S - 2.4) / 3), go = clamp(S / 1.2), t = this.t; this.phase += dt * (S > 0.05 ? 2.2 + S * (1.75 - run * 0.5) : 0); const p = this.phase, s = Math.sin(p), c = Math.cos(p), R = {}; const set = (b, x = 0, y = 0, z = 0) => (R[b] = [x, y, z]); const amp = lerp(0.52, 0.95, run) * go, br = Math.sin(t * 1.7 + this.blink) * 0.018;
    let hip = 0.96 - go * 0.015 + Math.abs(c) * 0.035 * go * (1 + run), rootX = 0, k = 13; set('hips', run * 0.16 * go, s * 0.09 * go, 0); set('chest', br + run * 0.12 * go, -s * 0.15 * go, 0); set('head', -run * 0.2 * go - br, s * 0.05 * go + Math.sin(t * 0.6 + this.blink * 3) * 0.12 * (1 - go), 0); set('lt', -s * amp); set('rt', s * amp); set('ls', Math.max(0, c) * (0.75 + run * 0.95) * go + 0.04); set('rs', Math.max(0, -c) * (0.75 + run * 0.95) * go + 0.04); const A = lerp(0.45, 0.85, run) * go, el = lerp(0.18, 1.35, run); set('la', s * A, 0, 0.1 + br); set('ra', -s * A, 0, -0.1 - br); set('lf', -el - Math.max(0, s) * 0.2); set('rf', -el - Math.max(0, -s) * 0.2);
    if (this.o.old && !this.act) { R.chest[0] += 0.32; R.head[0] -= 0.25; } if (this.held === 'bag' || this.held === 'case') { R.ra = [R.ra[0] * 0.3, 0, -0.08]; R.rf = [-0.08, 0, 0]; }
    switch (this.pose) {
      case 'guard': set('la', -1.15 + br * 2, 0, 0.1); set('ra', -0.95 - br * 2, 0, -0.1); set('lf', -1.75); set('rf', -1.95); R.chest[1] += -0.25; R.head[1] = 0.22; R.lt[0] -= 0.18 * (1 - go); R.rt[0] += 0.22 * (1 - go); R.ls[0] += 0.22; R.rs[0] += 0.25; hip -= 0.05; if (this.held === 'bat') { set('ra', -1.5, 0, -0.5); set('rf', -1.6); } break;
      case 'block': set('la', -1.75, 0, -0.35); set('ra', -1.75, 0, 0.35); set('lf', -1.7); set('rf', -1.7); R.chest[0] += 0.22; R.head[0] = 0.3; hip -= 0.09; R.lt[0] -= 0.3; R.ls[0] += 0.42; R.rt[0] += 0.1; R.rs[0] += 0.4; break;
      case 'aim': set('ra', -1.52, 0, 0.02); set('rf', -0.04); set('la', -1.42, -0.5, -0.25); set('lf', -0.35); R.chest[1] = 0; R.head[1] = 0; break;
      case 'arms': set('la', -0.62, 0.3, -0.18); set('ra', -0.62, -0.3, 0.18); set('lf', -1.62, 0, -0.75); set('rf', -1.62, 0, 0.75); break; // folded
      case 'talk': set('la', -0.5 + Math.sin(t * 2.3) * 0.25, 0, 0.25); set('lf', -1.25 + Math.sin(t * 3.1) * 0.35); set('ra', -0.3 + Math.sin(t * 1.9 + 1) * 0.3, 0, -0.2); set('rf', -1.1 + Math.sin(t * 2.7) * 0.4); R.head[0] += Math.sin(t * 4) * 0.05; break;
      case 'scared': set('la', -2.5, 0, 0.35); set('ra', -2.5, 0, -0.35); set('lf', -1.7); set('rf', -1.7); R.chest[0] += 0.4; hip -= go ? 0.05 : 0.2; if (!go) { R.lt[0] -= 0.6; R.rt[0] -= 0.6; R.ls[0] += 1.1; R.rs[0] += 1.1; } break;
      case 'sit': set('lt', -1.5, 0, 0.12); set('rt', -1.5, 0, -0.12); set('ls', 1.45); set('rs', 1.45); hip = 0.5; set('la', -0.75, 0, 0.05); set('ra', -0.75, 0, -0.05); set('lf', -0.8); set('rf', -0.8); break;
      case 'drive': set('lt', -1.35, 0, 0.14); set('rt', -1.35, 0, -0.14); set('ls', 1.1); set('rs', 1.1); hip = 0.36; set('la', -1.2, 0, 0.1); set('ra', -1.2, 0, -0.1); set('lf', -0.35); set('rf', -0.35); R.chest[0] = -0.1; break;
      case 'bench': set('la', -1.5 - (this.lift || 0) * 0, 0, 0.55 * (1 - (this.lift || 0))); set('ra', -1.5, 0, -0.55 * (1 - (this.lift || 0))); set('lf', -1.5 * (1 - (this.lift || 0))); set('rf', -1.5 * (1 - (this.lift || 0))); set('lt', -0.35, 0, 0.3); set('rt', -0.35, 0, -0.3); set('ls', 1.45); set('rs', 1.45); hip = 0.62; rootX = -Math.PI / 2; k = 40; break;
      case 'dance': { const d = Math.sin(t * 8), e = Math.sin(t * 4); hip -= Math.abs(d) * 0.07; set('hips', 0, e * 0.4, 0); set('chest', 0.05, -e * 0.5, d * 0.08); set('la', -1.6 + d * 0.5, 0, 0.7); set('ra', -1.6 - d * 0.5, 0, -0.7); set('lf', -1.1); set('rf', -1.1); set('lt', -0.35 * Math.max(0, e)); set('rt', -0.35 * Math.max(0, -e)); set('ls', 0.6 * Math.max(0, e)); set('rs', 0.6 * Math.max(0, -e)); break; }
      case 'warm': set('la', -0.95, 0, -0.1); set('ra', -0.95, 0, 0.1); set('lf', -0.65 + br * 3); set('rf', -0.65 - br * 3); R.chest[0] += 0.08; break;
    }
    if (this.act) {
      const a = this.act; a.t += dt; const u = a.t / a.d; if (u >= 1) this.act = null; else { const hit = u < 0.35 ? -(u / 0.35) : u < 0.55 ? lerp(-1, 1, (u - 0.35) / 0.2) : 1 - (u - 0.55) / 0.45, w = Math.sin(u * Math.PI); k = 34;
        if (a.name === 'jab') { set('la', hit > 0 ? -1.55 : -0.7, 0, hit > 0 ? -0.1 : 0.3); set('lf', hit > 0 ? -0.08 : -2.1); R.chest[1] = hit * -0.55; } if (a.name === 'cross') { set('ra', hit > 0 ? -1.55 : -0.6, 0, hit > 0 ? 0.12 : -0.4); set('rf', hit > 0 ? -0.05 : -2.1); R.chest[1] = hit * 0.75; R.hips[1] = hit * 0.3; } if (a.name === 'hook') { set('ra', -1.45, hit * 0.5, -0.9 + hit * 0.95); set('rf', -1.35); R.chest[1] = hit * 1; R.hips[1] = hit * 0.45; } if (a.name === 'kick') { set('rt', hit > 0 ? -1.45 : 0.5); set('rs', hit > 0 ? 0.1 : 1.3); R.chest[0] = hit > 0 ? -0.3 : 0.2; }
        if (a.name === 'swing') { set('ra', hit > 0 ? -0.95 : -2.7, 0, hit > 0 ? 0.5 : -0.5); set('rf', hit > 0 ? -0.35 : -1.2); set('la', -1.2, 0, 0.1); set('lf', -1.2); R.chest[1] = hit * 0.85; R.chest[0] = hit > 0 ? 0.25 : -0.1; } if (a.name === 'shoot') { set('ra', -1.52 - w * 0.22, 0, 0.02); set('rf', -0.04 - w * 0.2); set('la', -1.42, -0.5, -0.25); set('lf', -0.35); }
        if (a.name === 'hurt') { R.chest[0] = -0.45 * w; R.head[0] = -0.4 * w; R.chest[1] = 0.3 * w; } if (a.name === 'drink') { set('ra', -1.35 * Math.min(1, w * 2), 0.35, 0.1); set('rf', -2.05 * Math.min(1, w * 2)); R.head[0] = -0.55 * w; R.chest[0] = -0.12 * w; } if (a.name === 'give') { set('ra', -1.3 * w, 0, -0.05); set('rf', -0.35 * w); } if (a.name === 'shake') { set('ra', -1.1 * Math.min(1, w * 2), 0, 0.05); set('rf', -0.55 + Math.sin(u * 28) * 0.15); } if (a.name === 'shout') { set('ra', -1.7, 0, -0.15); set('rf', -0.3 + Math.sin(u * 24) * 0.25); R.head[0] = -0.15; R.chest[0] = 0.12; } if (a.name === 'wave') { set('ra', -2.7, 0, -0.2); set('rf', -0.5 + Math.sin(u * 26) * 0.4); } if (a.name === 'grab') { set('ra', -1.5 * w, 0, 0.1); set('la', -1.5 * w, 0, -0.1); set('rf', -0.4); set('lf', -0.4); R.chest[0] = 0.2 * w; } } }
    if (this.sway) { const d = this.sway; R.hips[2] += Math.sin(t * 1.4) * 0.11 * d; R.chest[2] += Math.sin(t * 1.4 + 1) * 0.14 * d; R.chest[0] += Math.cos(t * 1.1) * 0.12 * d; R.head[2] += Math.sin(t * 1.9) * 0.2 * d; }
    const L = this.lie; if (L > 0.01 && this.pose !== 'bench') { rootX = -L * Math.PI / 2; hip = lerp(hip, 0.14, L); set('la', -0.3, 0, 1.1 * L); set('ra', -0.2, 0, -1.3 * L); set('lf', -0.4); set('rf', -0.3); set('lt', -0.15, 0, 0.2); set('rt', -0.4, 0, -0.1); set('ls', 0.3); set('rs', 0.7); set('chest', 0, 0.2, 0); set('head', 0.1, 0.5, 0); }
    const f = 1 - Math.exp(-dt * k); this.hipY = lerp(this.hipY, hip, f); for (const n in B) { const r = R[n], i = B[n]; E.set(r[0] + (n === 'hips' ? rootX : 0), r[1], r[2]); this.q[i].slerp(QA.setFromEuler(E), f); this.bones[i].quaternion.copy(this.q[i]); } this.bones[0].position.y = this.hipY; this.body.position.set(this.x, this.y, this.z); this.body.rotation.y = this.face;
    this.shadow.visible = !this.inCar; this.shadow.scale.set(this.tall * (this.o.wide || 1) * (1 + this.lie * 0.35), 1, this.tall * (1 + this.lie * 0.85));
  }
}
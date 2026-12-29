// What the engines sound like. They're real ones, recorded (sound/CREDITS.md): a few loops at known revs, the nearest two played together and bent to the revs you're doing.
import { clamp, options } from './state.js';
import * as snd from './sound.js';
const AT = { idle: 1000, pull: 2500, coast: 2500, high: 6500, lorry: 700, haul: 1200 };
// Revs ticking over and flat out, how much higher or lower than the engine that was recorded, how sharp, how loud
const TUNE = {
  kopeyka: [900, 5000, 1.05, 1, 1], semyorka: [880, 5100, 1.02, 1, 1], devyatka: [860, 5500, 1.1, 1.05, 0.95], volga: [760, 4200, 0.88, 0.85, 1], bobik: [780, 4000, 0.85, 1.05, 1.1], van: [780, 4000, 0.86, 0.95, 1.05],
  golf: [840, 5600, 1.13, 0.95, 0.85], gazelle: [800, 4300, 0.9, 0.95, 1.05], omega: [720, 5600, 1.16, 0.8, 0.85], volvo850: [740, 5600, 1.2, 0.85, 0.85], treshka: [760, 6200, 1.3, 0.95, 0.9], pajero: [700, 4300, 0.95, 0.85, 0.95], bumer: [720, 5600, 1.24, 0.85, 0.85], shestisoty: [640, 4700, 1.3, 0.6, 0.62], bus: [640, 1800, 1, 1, 1.1, 1], truck: [620, 1800, 0.92, 1, 1.25, 1],
};
export let volume = options.get('engines', 0.7); export const setVolume = (v) => { volume = v; options.set('engines', v); };
const up = (x) => Math.sin(clamp(x) * Math.PI / 2), down = (x) => Math.cos(clamp(x) * Math.PI / 2);
class Motor {
  constructor(C) { this.C = C; this.cut = C.createBiquadFilter(); this.cut.type = 'lowpass'; this.cut.Q.value = 0.4; this.cut.frequency.value = 900; this.out = C.createGain(); this.out.gain.value = 0; this.side = C.createStereoPanner?.(); this.cut.connect(this.out); (this.side ? this.out.connect(this.side) : this.out).connect(snd.effects()); this.on = {}; for (const n in AT) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = snd.clip(n); s.loop = true; g.gain.value = 0; s.connect(g).connect(this.cut); s.start(0, Math.random() * s.buffer.duration); this.on[n] = { s, g }; } this.load = 0; this.t = Math.random() * 9; }
  // rev and load: 0 to 1. loud: how much of it reaches you
  run(kind, rev, load, loud, pan, dt) {
    const T = this.C.currentTime, set = (p, v, k = 0.05) => p.setTargetAtTime(v, T, k), [slow, top, note, sharp, big, diesel] = TUNE[kind] || TUNE.kopeyka; this.load += (load - this.load) * Math.min(1, dt * 9); this.t += dt; const L = clamp(this.load), r = clamp(rev);
    const rpm = (slow + (top - slow) * r) * (1 + (Math.sin(this.t * 1.9) * 0.006 + Math.sin(this.t * 4.3) * 0.004) * (1.4 - r)), w = { idle: 0, pull: 0, coast: 0, high: 0, lorry: 0, haul: 0 };
    if (diesel) { const a = (rpm - 820) / 330; w.lorry = down(a); w.haul = up(a) * (0.62 + 0.38 * L); } else { const a = (rpm - 1350) / 750, b = (rpm - 4300) / 1500, m = up(a) * down(b); w.idle = down(a); w.pull = m * Math.sqrt(L); w.coast = m * Math.sqrt(1 - L) * 0.8; w.high = up(b) * (0.4 + 0.6 * L); }
    for (const n in AT) { const o = this.on[n]; set(o.g.gain, w[n]); if (w[n] > 0.004) set(o.s.playbackRate, (rpm / AT[n]) * note, 0.03); } set(this.cut.frequency, (800 + r * 1500 + L * 1500) * sharp); set(this.out.gain, loud * big * (volume / 0.7) * (0.11 + L * 0.19 + r * 0.05), 0.06); if (this.side) set(this.side.pan, pan, 0.08);
  }
  hush(k = 0.12) { this.out.gain.setTargetAtTime(0, this.C.currentTime, k); this.load = 0; }
}
let mine, near = [], road, squeal, was = null, wake = 0;
const bed = (C, n) => { const s = C.createBufferSource(), g = C.createGain(); s.buffer = snd.clip(n); s.loop = true; g.gain.value = 0; s.connect(g).connect(snd.effects()); s.start(); return { s, g }; };
// Somebody else's car: they don't keep count of their revs, so work them out from how fast they're going
const guess = (v, max) => { let g = 0; while (g < 3 && v > max * [0.27, 0.48, 0.74, 1.04][g] * 0.62) g++; return long(0.14 + 0.86 * clamp(v / (max * [0.27, 0.48, 0.74, 1.04][g])), g); };
// Top gear's a long one: it settles down on the open road
const long = (rev, g) => (g === 3 ? 0.14 + (rev - 0.14) * 0.76 : rev);
// He turns the key, and it catches
export const start = () => { if (snd.hit('start', 0.4 * (volume / 0.7))) wake = 1.05; };
export const update = (dt, { car, cars, ear, speed, quiet }) => {
  const C = snd.context(); if (!C || !(snd.clip('idle') && snd.clip('haul') && snd.clip('high') && snd.clip('coast') && snd.clip('pull') && snd.clip('lorry') && snd.clip('road') && snd.clip('squeal'))) return; if (!mine) { mine = new Motor(C); near = [new Motor(C), new Motor(C)]; road = bed(C, 'road'); squeal = bed(C, 'squeal'); }
  const T = C.currentTime, on = car && car.hp > 0 && !quiet; if (car !== was) { was = car; if (!car) wake = 0; } wake = Math.max(0, wake - dt);
  if (on && wake <= 0) mine.run(car.kind, long(car.rev ?? 0.14, car.gear), car.shift > 0 ? 0.1 : Math.abs(car.gas || 0) * (0.5 + 0.5 * clamp(Math.abs(car.acc || 0) / 2.2)), 1, 0, dt); else mine.hush(); const v = on ? Math.abs(speed(car)) : 0, loose = on && car.skid ? clamp((car.slid || 0) * 1.6 + 0.25) * clamp((Math.hypot(car.vx, car.vz) - 3) / 6) : 0;
  road.g.gain.setTargetAtTime((volume / 0.7) * 0.17 * clamp(v / 30) ** 1.4, T, 0.15); road.s.playbackRate.setTargetAtTime(0.7 + clamp(v / 36) * 0.6, T, 0.2); squeal.g.gain.setTargetAtTime(quiet ? 0 : loose * 0.22 * (ear.dry ?? 1), T, loose ? 0.05 : 0.12); squeal.s.playbackRate.setTargetAtTime(0.85 + clamp(v / 30) * 0.3, T, 0.1);
  // The two nearest cars with their engines running, on whichever side they are
  const L = quiet ? [] : cars.filter((c) => c !== car && (c.ai || c.driver || c.crewIn) && c.hp > 0).map((c) => [c, Math.hypot(c.x - ear.x, c.z - ear.z)]).filter((q) => q[1] < 42).sort((a, b) => a[1] - b[1]).slice(0, 2); near.forEach((m, i) => { const q = L.find((p) => p[0] === m.car) || L.find((p) => !near.some((n) => n.car === p[0])); if (!q) { m.car = null; return m.hush(0.25); } if (m.car !== q[0]) { m.car = q[0]; m.pace = Math.abs(speed(m.car)); } const c = q[0], f = Math.abs(speed(c)), a = (f - m.pace) / Math.max(dt, 0.001); m.pace = f; const dx = c.x - ear.x, dz = c.z - ear.z, d = Math.max(1, q[1]); m.run(c.kind, guess(f, c.k.max), clamp(0.25 + a * 0.18), 0.75 * clamp(1 - d / 42) ** 1.8 * (car ? 0.6 : 1), clamp((dx * ear.rx + dz * ear.rz) / d, -1, 1) * 0.8, dt); void i; });
};

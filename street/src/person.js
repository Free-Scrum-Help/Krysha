// People: Microsoft Rocketbox bodies, redressed, with their own skeletons, faces and movements.
import * as T from '../vendor/three.js';
import { shape, picture, attr } from './load.js';
import { live } from './look.js';
let moves; const cast = {}, Q = new T.Quaternion(), P = new T.Quaternion(), V = new T.Vector3(), W = new T.Vector3(), E = new T.Euler(), M = new T.Matrix4(), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k, dt) => 1 - Math.exp(-k * dt);
export const loadMoves = async () => { moves = await shape('moves'); };
export const loadPerson = (id, opt = {}) => (cast[id] ||= (async () => {
  const d = await shape(id), parts = []; await Promise.all(Object.entries(d.parts).map(async ([k, q]) => {
    const g = new T.BufferGeometry(), a = d.a, n = a[k + '.pos'].length / 4, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) pos[i * 3 + j] = (a[k + '.pos'][i * 4 + j] / 65535) * q.size[j] + q.lo[j]; for (let j = 0; j < 2; j++) uv[i * 2 + j] = (a[k + '.uv'][i * 2 + j] / 65535) * q.us[j] + q.ulo[j]; }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('normal', attr(a[k + '.nor'], true)); g.setAttribute('skinIndex', attr(a[k + '.bi'], false)); g.setAttribute('skinWeight', attr(a[k + '.bw'], true)); g.setIndex(new T.BufferAttribute(a[k + '.tri'], 1)); const cut = k === 'hair' || k === 'glasses' || k === 'helmet', f = `${id}-${k}-`;
    const [map, rough, normal] = await Promise.all([picture(f + 'c', { srgb: true }), cut ? null : picture(f + 'r'), cut ? null : picture(f + 'n')]), m = new T.MeshStandardMaterial({ map, roughness: cut ? { hair: 0.62, glasses: 0.15, helmet: 0.42 }[k] : 1, metalness: 0, ...(rough ? { roughnessMap: rough } : {}), ...(normal ? { normalMap: normal, normalScale: new T.Vector2(1, 1) } : {}) });
    if (k === 'hair') { m.alphaTest = 0.35; m.alphaToCoverage = true; m.side = T.DoubleSide; } if (k === 'glasses') { m.transparent = true; m.depthWrite = false; } live(m, { skin: k === 'head', cloth: k === 'body' }); parts.push({ k, g, m });
  })); const n = d.bones.length, loc = [], bind = []; for (let i = 0; i < n; i++) { loc.push(new T.Matrix4().fromArray(d.a.local, i * 16)); bind.push(new T.Matrix4().fromArray(d.a.bind, i * 16)); } const track = moves.bones.map((b) => d.bones.findIndex((x) => x.n === b)); return { d, parts, loc, bind, track, at: Object.fromEntries(d.bones.map((b, i) => [b.n, i])), ...opt };
})());

export class Person {
  constructor(id, scene, made) {
    this.id = id; this.made = made; this.bones = made.d.bones.map((b, i) => { const o = new T.Bone(); made.loc[i].decompose(o.position, o.quaternion, o.scale); o.userData.rest = o.quaternion.clone(); o.userData.bind = new T.Quaternion().setFromRotationMatrix(M.copy(made.bind[i]).invert()); return o; }); made.d.bones.forEach((b, i) => b.p >= 0 && this.bones[b.p].add(this.bones[i]));
    this.body = new T.Group(); this.body.add(this.bones[0]); const sk = new T.Skeleton(this.bones, made.bind); this.meshes = made.parts.map(({ k, g, m }) => { const s = new T.SkinnedMesh(g, m); s.bind(sk, new T.Matrix4()); s.castShadow = k !== 'glasses'; s.receiveShadow = true; s.frustumCulled = false; s.name = k; this.body.add(s); return s; }); scene.add(this.body);
    this.hipRest = this.bones[0].position.clone(); this.x = this.y = this.z = 0; this.face = 0; this.speed = 0; this.now = null; this.was = null; this.mix = 1; this.fade = 0.3; this.t = Math.random() * 5; this.blink = 1 + Math.random() * 3; this.jaw = 0; this.say = 0; this.gaze = { yaw: 0, pitch: 0 }; this.eyes = { x: 0, y: 0, t: 0 }; this.look = null; this.rate = 1; this.lean = 0; this.buf = [new Float32Array(moves.bones.length * 4), new Float32Array(moves.bones.length * 4)]; this.hip = [new T.Vector3(), new T.Vector3()]; this.play('idle');
  }
  bone(n) { return this.bones[this.made.at[n]]; }
  // Change to another movement, melting from the last one
  play(name, { fade = 0.3, at = null, once = null } = {}) { if (this.now?.name === name) return this; const c = moves.clips[name]; if (!c) throw Error('no such movement: ' + name); if (this.now) { this.was = this.now; this.mix = 0; this.fade = fade; } this.now = { name, c, t: at ?? (c.speed ? (this.was?.c.speed ? (this.was.t / this.was.c.dur) * c.dur : 0) : Math.random() * c.dur * 0.6), once }; if (once) this.now.t = 0; return this; }
  sample(s, dt, k, rate) { s.t += dt * rate; const { c, name } = s; if (s.t >= c.dur) { if (s.once) { const f = s.once; s.once = null; s.t = c.dur - 1e-3; f(); } else s.t %= c.dur; } const f = (s.t / c.dur) * (c.n - 1), i = Math.min(c.n - 2, Math.floor(f)), u = f - i, q = moves.a[name + '.q'], p = moves.a[name + '.p'], n = moves.bones.length * 4, o = this.buf[k], A = i * n, B = A + n; for (let j = 0; j < n; j++) o[j] = (q[A + j] + (q[B + j] - q[A + j]) * u) / 32767; this.hip[k].set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).lerp(V.set(p[i * 3 + 3], p[i * 3 + 4], p[i * 3 + 5]), u); }
  // Turn a bone by an amount given in the direction the person faces, whatever way its own axes point
  nudge(n, x, y, z) { const b = this.bone(n); if (!b) return; Q.setFromEuler(E.set(x, y, z)); P.copy(b.userData.bind); b.quaternion.multiply(P.invert().multiply(Q).multiply(b.userData.bind)); }
  update(dt) {
    const c = this.now.c, rate = c.speed ? clamp(this.speed / c.speed, 0.55, 1.6) : this.rate; this.sample(this.now, dt, 0, rate); if (this.was) { this.mix = Math.min(1, this.mix + dt / this.fade); this.sample(this.was, dt, 1, this.was.c.speed ? clamp(this.speed / this.was.c.speed, 0.4, 1.4) : 1); if (this.mix >= 1) this.was = null; }
    const m = this.was ? this.mix * this.mix * (3 - 2 * this.mix) : 1, [a, b] = this.buf; this.made.track.forEach((i, k) => { if (i < 0) return; const o = this.bones[i].quaternion, j = k * 4; o.set(a[j], a[j + 1], a[j + 2], a[j + 3]); if (m < 1) { P.set(b[j], b[j + 1], b[j + 2], b[j + 3]); o.slerp(P, 1 - m); } o.normalize(); });
    const h = this.bones[0].position.copy(this.hip[0]); if (m < 1) h.lerp(this.hip[1], 1 - m); this.body.position.set(this.x, this.y, this.z); this.body.rotation.set(0, this.face, this.lean); this.living(dt);
  }
  living(dt) {   // blinking, looking about, talking
    this.t += dt; for (const b of ['REyeBlinkTop', 'LEyeBlinkTop', 'REyeBlinkBottom', 'LEyeBlinkBottom', 'MJaw', 'REye', 'LEye', 'LMouthCorner', 'RMouthCorner', 'MUpperLip', 'MBottomLip', 'LInnerEyebrow', 'RInnerEyebrow', 'MMiddleEyebrow']) { const o = this.bone(b); if (o) o.quaternion.copy(o.userData.rest); }
    if ((this.blink -= dt) < -0.16) this.blink = Math.random() < 0.15 ? 0.12 : 1.6 + Math.random() * 4; const lid = this.blink < 0 ? Math.sin((-this.blink / 0.16) * Math.PI) : 0; for (const s of 'RL') { this.nudge(s + 'EyeBlinkTop', lid * 0.62 + this.eyes.y * 0.4, 0, 0); this.nudge(s + 'EyeBlinkBottom', -lid * 0.12, 0, 0); }
    if (this.say > 0) { this.say -= dt; const v = Math.abs(Math.sin(this.t * 9.3) * 0.6 + Math.sin(this.t * 14.1 + 1) * 0.4) * (0.55 + 0.45 * Math.sin(this.t * 2.3)); this.jaw += (v - this.jaw) * ease(22, dt); } else this.jaw += (0 - this.jaw) * ease(12, dt); this.nudge('MJaw', this.jaw * 0.17, 0, 0); this.nudge('MUpperLip', -this.jaw * 0.05, 0, 0);
    let yaw = 0, pitch = 0; if (this.look) { const t = typeof this.look === 'function' ? this.look() : this.look; this.bone('Head').getWorldPosition(W); V.set(t.x - W.x, (t.y ?? 1.62) - W.y, t.z - W.z); let d = Math.atan2(V.x, V.z) - this.face; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.9) { yaw = clamp(d, -1.05, 1.05); pitch = clamp(-Math.atan2(V.y, Math.hypot(V.x, V.z)), -0.4, 0.5); } }
    this.gaze.yaw += (yaw - this.gaze.yaw) * ease(5, dt); this.gaze.pitch += (pitch - this.gaze.pitch) * ease(5, dt); this.nudge('Neck', this.gaze.pitch * 0.4, this.gaze.yaw * 0.4, 0); this.nudge('Head', this.gaze.pitch * 0.45, this.gaze.yaw * 0.45, 0);
    if ((this.eyes.t -= dt) < 0) { this.eyes.t = 0.4 + Math.random() * 2; this.eyes.x = (Math.random() - 0.5) * 0.18; this.eyes.y = (Math.random() - 0.5) * 0.08; } for (const s of 'RL') this.nudge(s + 'Eye', this.eyes.y + this.gaze.pitch * 0.15, this.eyes.x + this.gaze.yaw * 0.15, 0);
  }
  show(v) { this.body.visible = v; }
}

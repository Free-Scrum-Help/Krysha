// Krysha 2: the yard behind Kostya's place. A concrete fence with the diamonds on, a frame for beating carpets, a sandpit with a mushroom in it,
// and a football pitch with a goalkeeper on it who'll bet you he saves three out of five.
// The fence, the sandpit, the carpet frame and the football all come from Dvor (https://github.com/Free-Scrum-Help/Dvor).
import * as T from '../vendor/three.js';
import { hex } from './mesher.js';
import { S, can, pay, dollars, far, save, clamp, rnd, pick } from './state.js';
import { Npc } from './crowd.js';
import { run, words, pushing, pen, TAG, HOT, PAPER } from './games.js';
import * as input from './input.js';
import * as snd from './sound.js';
import * as voice from './voice.js';
import * as st from './stage.js';
import { cam } from './player.js';
import { line, chin } from './life.js';
export const YARD = { x: 201, z: 345 }; const Y0 = 0.14, W = 13, L = 24, GOAL = { z: -11.45, w: 5, h: 2.1 }, SPOT = -2.6;
let G; export const init = (g) => { G = g; };

// ── What's in it ──
const C = { conc: hex('#A9A698'), post: hex('#928F83'), green: hex('#4A7058'), line: hex('#D9D6C8'), white: hex('#E8E5DA'), blue: hex('#4F7F92'), yell: hex('#C79B43'), iron: hex('#5B7478'), wood: hex('#9A6A42'), sand: hex('#B79F70'), red: hex('#A83A2E'), rug: hex('#74272A'), gold: hex('#C6A263'), navy: hex('#2B3E55') };
// One panel of the fence every yard in the Union had. `a` to `b` along x, facing both ways
const panel = (m, solid, a, b, z) => {
  const w = b - a, H = 2.3, M = 0.13, nx = Math.max(1, Math.round(w / 0.45)), ny = 5, dx = (w - 2 * M) / nx, dy = (H - 2 * M) / ny;
  m.box('concrete', (a + b) / 2, 0, z, w, H, 0.12, { col: C.conc, uv: [0.4, 0.4] });
  for (const s of [1, -1]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x0 = a + M + i * dx, y0 = M + j * dy, Z = z + s * 0.061, top = [x0 + dx / 2, y0 + dy / 2, z + s * 0.14], q = [[x0, y0, Z], [x0 + dx, y0, Z], [x0 + dx, y0 + dy, Z], [x0, y0 + dy, Z]];
    for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4], P = s > 0 ? [A, B, top] : [B, A, top], u = P[1].map((v, n) => v - P[0][n]), v = P[2].map((r, n) => r - P[0][n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); m.add('concrete', P, n.map((r) => r / l), [0, 1, 2], C.conc, P.map((p) => [p[0] * 0.4, p[1] * 0.4])); }
  }
  solid((a + b) / 2, z, w, 0.3, H);
};
const goal = (m, solid, z, s) => {
  const { w, h } = GOAL; for (const x of [-w / 2, w / 2]) { m.rod('paint', [[x, 0, z], [x, h, z]], 0.055, { col: C.white, n: 8 }); m.rod('paint', [[x, h, z], [x, 0.02, z + s * 1.1]], 0.025, { col: C.white, n: 5 }); m.rod('paint', [[x, 0.02, z], [x, 0.02, z + s * 1.1]], 0.025, { col: C.white, n: 5 }); solid(x, z, 0.12, 0.12, 2); }
  m.rod('paint', [[-w / 2, h, z], [w / 2, h, z]], 0.055, { col: C.white, n: 8 }); m.rod('paint', [[-w / 2, 0.02, z + s * 1.1], [w / 2, 0.02, z + s * 1.1]], 0.025, { col: C.white, n: 5 });
  const net = hex('#B9B8AC'); for (let i = 1; i < 17; i++) { const x = -w / 2 + (i * w) / 17; m.rod('paint', [[x, h, z], [x, 0.02, z + s * 1.1]], 0.006, { col: net, n: 3 }); } for (let i = 1; i < 8; i++) { const t = i / 8; m.rod('paint', [[-w / 2, h * (1 - t), z + s * 1.1 * t], [w / 2, h * (1 - t), z + s * 1.1 * t]], 0.006, { col: net, n: 3 }); }
};
export const raise = (city) => {
  city.start(); const m = city.m, solid = (x, z, w, d, h) => city.solid(x, z, w, d, h);
  m.frame(YARD.x, YARD.z, 0, () => {
    // The pitch, with boards round it and a way in
    m.box('concrete', 0, 0, 0, W, 0.035, L, { col: C.green, uv: [0.25, 0.25] }); const T0 = 0.0365, strip = (x, z, w, d) => m.quad('paint', [x - w / 2, T0, z + d / 2], [x + w / 2, T0, z + d / 2], [x + w / 2, T0, z - d / 2], [x - w / 2, T0, z - d / 2], [0, 0, 1, 1], C.line);
    for (const s of [-1, 1]) { strip(s * (W / 2 - 0.35), 0, 0.07, L - 0.9); strip(0, s * -GOAL.z, W - 0.7, 0.07); strip(0, s * 6.6, 7.4, 0.07); for (const x of [-3.7, 3.7]) strip(x, s * 9.03, 0.07, 4.85); goal(m, solid, s * -GOAL.z, s); } strip(0, 0, W - 0.7, 0.07); m.box('paint', 0, 0.03, SPOT, 0.2, 0.008, 0.2, { col: C.line });
    for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, b = ((i + 1) / 28) * 6.283, p = (t, r) => [Math.sin(t) * r, T0, Math.cos(t) * r]; m.quad('paint', p(a, 1.95), p(a, 2.02), p(b, 2.02), p(b, 1.95), [0, 0, 1, 1], C.line, [0, 1, 0]); }
    const X = W / 2 + 0.12, Z = L / 2 + 0.75; for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) { const z = -Z + (i + 0.5) * ((2 * Z) / 10); if (s > 0 && i === 6) continue; m.box('planks', s * X, 0.05, z, 0.05, 1.05, (2 * Z) / 10 - 0.03, { col: i % 2 ? C.blue : C.yell, uv: [0.5, 0.5] }); m.box('paint', s * (X + 0.05), 0, z - Z / 10, 0.07, 1.14, 0.07, { col: C.iron }); solid(s * X, z, 0.2, (2 * Z) / 10, 1.1); } for (let i = 0; i < 5; i++) { const x = -X + (i + 0.5) * ((2 * X) / 5); m.box('planks', x, 0.05, s * Z, (2 * X) / 5 - 0.03, 1.05, 0.05, { col: i % 2 ? C.yell : C.blue, uv: [0.5, 0.5] }); }
      // High netting behind each goal, or it'd be the kitchen window again
      for (let i = 0; i <= 4; i++) m.rod('paint', [[-X + (i * X) / 2, 0, s * (Z + 0.06)], [-X + (i * X) / 2, 3.6, s * (Z + 0.06)]], 0.035, { col: C.iron, n: 6 }); for (const y of [1.2, 2.4, 3.58]) m.rod('paint', [[-X, y, s * (Z + 0.06)], [X, y, s * (Z + 0.06)]], 0.02, { col: C.iron, n: 5 }); for (let i = 1; i < 34; i++) m.rod('paint', [[-X + (i * 2 * X) / 34, 1.2, s * (Z + 0.06)], [-X + (i * 2 * X) / 34, 3.58, s * (Z + 0.06)]], 0.005, { col: C.iron, n: 3 }); for (let i = 1; i < 7; i++) m.rod('paint', [[-X, 1.2 + i * 0.34, s * (Z + 0.06)], [X, 1.2 + i * 0.34, s * (Z + 0.06)]], 0.005, { col: C.iron, n: 3 }); solid(0, s * Z, 2 * X, 0.2, 3.6); }
    // The fence, at both ends of the yard, with a gap where everybody's always walked
    for (const z of [-19, 40]) for (let x = -14.4; x < 14; x += 3.2) { if (Math.abs(x - 4.8) < 0.1) continue; panel(m, solid, x + 0.06, x + 3.14, z); m.box('concrete', x, 0, z, 0.2, 2.45, 0.26, { col: C.post, uv: [0.4, 0.4] }); }
    // For beating carpets on
    m.frame(-8, 20.5, 0.35, () => { for (const s of [-1, 1]) { m.rod('paint', [[s * 1.5, 0, 0], [s * 1.5, 1.95, 0]], 0.045, { col: C.iron, n: 8 }); m.rod('paint', [[s * 1.5, 1.95, -0.32], [s * 1.5, 1.95, 0.32]], 0.03, { col: C.iron, n: 6 }); } for (const z of [-0.3, 0.3]) m.rod('paint', [[-1.55, 1.95, z], [1.55, 1.95, z]], 0.032, { col: C.iron, n: 8 }); for (const [z, h] of [[0.34, 1.5], [-0.34, 1.05]]) { const s = Math.sign(z); m.box('plaster', -0.25, 1.98 - h, z, 1.7, h, 0.02, { col: C.rug }); for (let k = 0; k < Math.floor(h / 0.4); k++) { m.box('plaster', -0.25, 1.98 - 0.32 - k * 0.42, z + s * 0.012, 1.05, 0.2, 0.004, { col: k % 2 ? C.navy : C.gold }); m.box('plaster', -0.25, 1.98 - 0.27 - k * 0.42, z + s * 0.015, 0.5, 0.1, 0.004, { col: C.rug }); } for (const u of [-1.02, 0.52]) m.box('plaster', u, 1.98 - h + 0.05, z + s * 0.012, 0.05, h - 0.08, 0.004, { col: C.gold }); } m.box('plaster', -0.25, 1.98, 0, 1.7, 0.02, 0.7, { col: C.rug }); solid(0, 0, 3.1, 0.7, 2); });
    // The sandpit. The mushroom's to keep the rain off, and doesn't
    m.frame(4.5, 22, 0.2, () => { for (const s of [-1, 1]) { m.box('planks', s * 1.6, 0, 0, 0.16, 0.3, 3.36, { col: C.wood, uv: [0.5, 0.5] }); m.box('planks', 0, 0, s * 1.6, 3.36, 0.3, 0.16, { col: C.wood, uv: [0.5, 0.5] }); } m.box('gravel', 0, 0, 0, 3.05, 0.16, 3.05, { col: C.sand, uv: [0.3, 0.3] }); m.tube('paint', 0, 0.1, 0, 0.13, 0.09, 2, { col: C.white, n: 12 }); m.lathe('paint', 0, 2.05, 0, [[-0.06, 0.09], [0, 1.2], [0.12, 1.16], [0.32, 0.95], [0.48, 0.62], [0.56, 0.3], [0.58, 0.01]].map(([y, r]) => [y, r]), { col: C.red, n: 24 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i < 3 ? 0.42 : 0.86, y = r < 0.5 ? 0.53 : 0.39; m.ball('paint', Math.cos(a) * r, 2.05 + y, Math.sin(a) * r, 0.11, { col: C.white, sy: 0.45, n: 8, m: 5 }); } solid(0, 0, 0.3, 0.3, 2.6); });
    for (const [x, z, t] of [[-8.6, 3, Math.PI / 2], [-8.6, -4, Math.PI / 2], [0.5, 25.6, Math.PI]]) m.frame(x, z, t, () => { for (let i = 0; i < 4; i++) m.box('planks', 0, 0.45, -0.18 + i * 0.12, 1.9, 0.045, 0.1, { col: C.wood, uv: [0.5, 0.5] }); for (const y of [0.68, 0.85]) m.box('planks', 0, y, -0.27, 1.9, 0.11, 0.04, { col: C.wood, uv: [0.5, 0.5] }); for (const s of [-0.75, 0.75]) { m.box('paint', s, 0, -0.02, 0.07, 0.46, 0.44, { col: C.iron }); m.box('paint', s, 0.45, -0.3, 0.05, 0.5, 0.04, { col: C.iron }); } solid(0, 0, 1.9, 0.55, 0.9); });
  }, Y0);
  city.finish(YARD.x, YARD.z); city.details.at(-1).r = 95;
};

// ── The ball, and the ring that shows where you're aiming ──
let ball, ring; const things = () => {
  if (ball) return; const g = new T.SphereGeometry(0.11, 32, 24), p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), F = Array.from({ length: 12 }, (_, i) => { const y = (2 * i) / 11 - 1, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)); }), v = new T.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).normalize(); const k = F.some((f) => f.dot(v) > 0.93) ? 0.03 : 0.82; c.set([k, k, k * 0.97], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); ball = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })); ball.castShadow = true; G.look.scene.add(ball);
  ring = new T.Mesh(new T.TorusGeometry(0.9, 0.09, 6, 40), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, side: T.DoubleSide, fog: false })); ring.renderOrder = 9; ring.visible = false; G.look.scene.add(ring);
};
const put = (x, y, z) => ball.position.set(YARD.x + x, Y0 + y, YARD.z + z);

// ── He's there from eight in the morning until it's dark ──
let him = null, tick = 0; const told = (k, n = 1) => { S.told ||= {}; const v = S.told[k] || 0; S.told[k] = v + n; return v; };
export const open = () => S.job > 0 && S.hour >= 8 && S.hour < 21;
export const update = (dt) => {
  if ((tick -= dt) > 0) return; tick = 0.4; const y = G.car || G.you, d = far(YARD.x, YARD.z, y.x, y.z); if (d < 110) { things(); if (!G.game) put(0, 0.146, SPOT); } if (ball) ball.visible = d < 110;
  const busy = G.story.running(), on = open() && !busy; if (him && (him.gone || (!on && d > 25) || d > 120)) { him.remove(); him = null; } else if (!him && on && d < 85 && (d > 14 || !G.warm)) { him = new Npc('keeper', YARD.x + 0.4, YARD.z + GOAL.z + 3.2, { code: 'keeper', mode: 'script', keep: true, safe: true }); him.face = 0; him.idle = him.pose = 'arms'; him.watch = false; voice.ready('yard'); }
  if (him) { him.useLabel = 'Talk to the goalkeeper'; him.near = 4; him.use = busy ? null : () => bet(him); }
};
// The pitch is bigger than an arm's reach, so you can shout to him from the spot
export const uses = () => { if (!him?.use || G.car || G.game) return []; const x = G.you.x - YARD.x, z = G.you.z - YARD.z; return Math.abs(x) < W / 2 && z > GOAL.z + 1 && z < 2 ? [{ d: 1.2, label: 'Five shots at the goalkeeper', act: () => bet(him) }] : []; };
export const extra = () => [{ id: 'yard', x: YARD.x, z: YARD.z, name: `The yard: five shots at a goalkeeper${open() ? '' : ', in the daytime'}`, icon: 'ball', col: '#F0A03C', sort: 'work' }];
const next = (k, L) => L[told(k) % L.length], STAKE = [0, 20, 100, 300], PURSE = 700, purse = () => (S.yard?.day === S.day ? S.yard : (S.yard = { day: S.day, won: 0 }));
const bet = async (n) => {
  if (!told('yard')) await chin(n, `
      keeper: Five shots. If three go in, I pay. Nothing gets past me, so bring your wallet. | Пять ударов. Три забьёшь — плачу я. Мимо меня ничего не проходит, так что готовь кошелёк.
      keeper: I’ve played in front of forty thousand people. Here there’s one dog. The dog’s stricter. | Я играл перед сорока тысячами. А тут одна собака. Собака строже.`);
  const c = await G.hud.ask(STAKE.map((v, i) => ({ icon: 'ball', title: v ? dollars(v) : 'For fun', sub: v && purse().won + v > PURSE ? 'He’s turned his pockets out. Try him tomorrow.' : ['Nobody’s counting. He is.', 'He takes his jacket off the post.', 'He spits on his gloves.', 'He’s stopped smiling, and the dog’s sat down.'][i], price: v ? dollars(v) : '', off: v > 0 && (!can(v) || purse().won + v > PURSE) }))); if (c < 0) return;
  const v = STAKE[c]; if (v) pay(v); const wins = S.told.ywins || 0; let goals = 0; try { goals = await five(n, [0.1, 0.22, 0.36, 0.5][c] + Math.min(0.12, wins * 0.01), [2.0, 2.4, 2.9, 3.5][c]); } finally { over(n); }
  if (goals >= 3) { told('ywins'); if (v) { G.gain(v * 2); purse().won += v; } G.rise?.(1); line(n, next('ywon', ['keeper: I saw it all the way. I saw it go in, too. | Я его всё время видел. И как в ворота залетел, тоже видел.', 'keeper: The sun was in my eyes. All right, it was behind me. It got in somehow. | Солнце в глаза. Ну да, оно сзади. Но как-то попало.'])); }
  else { snd.play('bad'); line(n, next('ylost', ['keeper: Don’t be upset. Better men than you have hit me in the stomach. | Не расстраивайся. Мне и получше люди в живот попадали.', 'keeper: Nothing gets past me. I did tell you. | Мимо меня ничего не проходит. Я же говорил.'])); } save();
};
const over = (n) => { G.shot = null; G.cutting = false; G.hud.busy(false); ring.visible = false; Object.assign(n, { x: YARD.x + 0.4, z: YARD.z + GOAL.z + 3.2, y: Y0, roll: 0, face: 0, pose: 'arms', speed: 0 }); put(0, 0.146, SPOT); Object.assign(G.you, { x: YARD.x - 0.9, z: YARD.z + SPOT + 1.6, face: Math.PI }); cam.yaw = Math.PI; G.you.hold(null); G.arm(); };
let drag = [0, 0], from = null; const at = (e) => { const t = e.changedTouches?.[0]; return t ? [t.clientX, t.clientY] : null; }, quiet = { passive: true, capture: true }; addEventListener('touchstart', (e) => (from = at(e)), quiet); addEventListener('touchmove', (e) => { const p = at(e); if (!from || !p) return; drag[0] += p[0] - from[0]; drag[1] += p[1] - from[1]; from = p; }, quiet); addEventListener('touchend', () => (from = null), quiet);

// ── Five shots ── Move the ring, hold to put your foot through it, let go to shoot. On a phone it's all one thumb.
// He guesses which way you're going from where the ring's spent its time, so don't look where you're shooting until you have to.
export const five = async (n, wise, quick) => {
  if (G.bot) return G.bot.goals ?? 5; things(); const y = G.you, marks = []; G.cutting = true; G.hud.busy(true); y.hold(null); let goals = 0;
  for (let i = 0; i < 5; i++) { const r = await shot(n, wise, quick, marks); marks.push(r); if (r === 'goal') goals++; if (goals === 3 && i < 4 && marks.length - goals > 2) break; }
  return goals;
};
const shot = (n, wise, quick, marks) => {
  const y = G.you, X = YARD.x, Z = YARD.z, gz = GOAL.z, aim = { x: 0, y: 1.0 }; let t = 0, state = 'aim', power = 0, lean = 0, f = null, end = null, seen = 0, kx = 0; const B = { x: 0, y: 0.146, z: SPOT, vx: 0, vy: 0, vz: 0 }; input.look();
  Object.assign(n, { x: X, z: Z + gz + 0.45, y: Y0, face: 0, roll: 0, pose: 'goalie', speed: 0 }); Object.assign(y, { x: X - 0.72, z: Z + SPOT + 1.35, face: Math.PI - 0.42, speed: 0, vx: 0, vz: 0 }); y.y = Y0; drag = [0, 0];
  return run((dt) => {
    t += dt; y.speed = 0; if (!f) y.x = X - 0.72; if (state === 'aim' || state === 'hold') {
      const [ax, ay] = input.axis(), [lx, ly] = input.look(); aim.x = clamp(aim.x + ax * dt * 3.1 + lx * 0.0042 + drag[0] * 0.013, -3.1, 3.1); aim.y = clamp(aim.y + ay * dt * 2.2 - ly * 0.0036 - drag[1] * 0.011, 0.14, 2.75); drag = [0, 0]; const wob = 0.05 + power * 0.1; aim.sx = aim.x + Math.sin(t * 2.3) * wob; aim.sy = Math.max(0.12, aim.y + Math.sin(t * 3.1 + 1) * wob);
      lean += (clamp(aim.x / 1.6, -1, 1) - lean) * Math.min(1, dt * 1.6); kx = Math.sin(t * 1.7) * 0.42; n.speed = 0.0; n.x = X + kx; n.y = Y0 + Math.abs(Math.sin(t * 5)) * 0.02;
      if (state === 'aim' && t > 0.35 && pushing()) state = 'hold'; else if (state === 'hold') { power = Math.min(1, power + dt * 0.72); if (!pushing() || power >= 1) go(); }
    }
    if (f) {
      f.t += dt; if (f.t < f.wind) { const k = f.t / f.wind; y.z = Z + SPOT + 1.35 - k * 0.92; y.x = X - 0.72 + k * 0.5; } else if (!f.off) { f.off = true; snd.play('punch'); snd.play('thud'); }
      if (f.off && !end) { const u = Math.min(1, (f.t - f.wind) / f.time); B.x = f.x * u; B.z = SPOT + (gz - SPOT) * u; B.y = 0.146 + (f.y - 0.146) * u + f.loft * 4 * u * (1 - u); if (u >= 1) land(); }
      else if (end) { B.vy -= 9.8 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; if (B.y < 0.146) { B.y = 0.146; B.vy *= -0.45; B.vx *= 0.8; B.vz *= 0.8; } if (end === 'goal') { B.z = Math.max(gz - 1.0 + B.y * 0.42, B.z); B.x = clamp(B.x, -GOAL.w / 2 + 0.15, GOAL.w / 2 - 0.15); } if (end !== 'goal') B.z = Math.max(gz - 1.05, B.z); if ((seen += dt) > 1.7) return end; }
      // He goes the way he's decided to, and he's as long as he is
      const k = clamp((f.t - f.wind - f.late) / 0.42); if (k > 0) { const e = k * k * (3 - 2 * k); n.x = X + f.kx0 + f.dx * e; n.roll = f.dive ? -Math.sign(f.dx) * 1.28 * e : 0; n.y = Y0 + (f.dive ? Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.12 + 0.35 * clamp(f.y / 2)) : 0); n.pose = f.dive || f.y > 1.3 ? 'dive' : 'goalie'; }
    }
    put(B.x, B.y, B.z); ball.rotation.x -= dt * (f?.off ? 14 : 0); G.shot = { x: X + 0.42, y: 2.0, z: Z + SPOT + 3.7, lx: X - 0.02 + (f?.off ? B.x * 0.18 : 0), ly: 0.86, lz: Z + gz, cut: true, fov: 45 };
    ring.visible = !f; if (!f) { const s = 0.36 - power * 0.17 + Math.max(0, power - 0.84) * 1.6; ring.position.set(X + aim.sx, Y0 + aim.sy, Z + gz + 0.1); ring.scale.setScalar(s); ring.material.color.set(state === 'aim' ? '#ffffff' : power < 0.45 ? '#ffffff' : power < 0.84 ? TAG : HOT); }
    draw(marks, end, state, power);
  });
  function go() { // which way he goes is mostly a guess, and partly where the ring's been
    state = 'gone'; const wild = Math.max(0, power - 0.84) * 6, x = aim.sx + rnd(-1, 1) * (0.1 + wild), h = Math.max(0.11, aim.sy + rnd(-0.08, 0.1) + wild * rnd(0.3, 1.1)), time = 8.85 / (11.5 + 15 * power), reads = rnd() < wise ? Math.sign(x) : rnd() < 0.3 ? Math.sign(lean) || 1 : pick([-1, 0, 1]), late = 0.1 + rnd(0, 0.08), most = quick * Math.max(0.05, time - late + 0.12), want = reads === 0 ? 0 : reads === Math.sign(x) ? x - kx : reads * rnd(0.9, 1.9), dx = clamp(want, -most, most);
    f = { t: 0, wind: 0.3, x, y: h, loft: 0.14 * (1.1 - power), time, late, kx0: kx, dx, dive: Math.abs(dx) > 0.55, off: false }; y.play('kick', 0.62);
  }
  function land() {
    const reach = kx + f.dx, near = Math.abs(f.x - reach - (f.dive ? Math.sign(f.dx) * 0.55 : 0)), hit = f.dive ? near < 0.56 && f.y < 1.3 : near < 0.52 && f.y < 2.15, post = Math.abs(Math.abs(f.x) - GOAL.w / 2) < 0.11 && f.y < GOAL.h + 0.06, bar = Math.abs(f.y - GOAL.h) < 0.1 && Math.abs(f.x) < GOAL.w / 2, out = Math.abs(f.x) > GOAL.w / 2 || f.y > GOAL.h;
    if (post || bar) { end = 'post'; snd.play('clank'); Object.assign(B, { vx: -Math.sign(f.x) * 2.5, vy: 1.2, vz: 6 }); } else if (out) { end = 'wide'; snd.play('bump', 8); Object.assign(B, { vx: f.x * 0.5, vy: 0, vz: -3 }); } else if (hit) { end = 'saved'; snd.play('block'); snd.play('thud'); Object.assign(B, { vx: rnd(-2.5, 2.5) + Math.sign(f.dx) * 1.5, vy: 2.2, vz: 4.5 }); } else { end = 'goal'; snd.play('good'); Object.assign(B, { vx: f.x * 0.2, vy: 0.4, vz: -5 }); }
    if (end !== 'goal') snd.play('bad');
  }
};
const SAYS = { goal: ['Goal!', TAG], saved: ['He got to it', '#FF8A72'], post: ['Off the post', '#FF8A72'], wide: ['Over somebody’s balcony', '#FF8A72'] };
const draw = (marks, end, state, power) => {
  const g = pen(), low = input.touch ? 350 : 540; g.clearRect(0, 0, 720, 560); /* on a phone the ball's where the words usually go */ const all = end ? [...marks, end] : marks; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(280 + i * 40, 30, 12, 0, 7); g.lineWidth = 4; g.strokeStyle = '#000A'; g.stroke(); g.fillStyle = all[i] === 'goal' ? TAG : all[i] ? '#B32616' : '#FFFFFF44'; g.fill(); }
  if (state === 'hold') { g.fillStyle = '#0009'; const y = low === 350 ? 372 : 470; g.fillRect(200, y, 320, 22); g.fillStyle = '#E9C800'; g.fillRect(200 + 320 * 0.45, y, 320 * 0.39, 22); g.fillStyle = HOT; g.fillRect(200 + 320 * 0.84, y, 320 * 0.16, 22); g.fillStyle = PAPER; g.fillRect(200 + 320 * power - 3, y - 7, 6, 36); }
  if (end) words(SAYS[end][0], low, 40, SAYS[end][1]); else if (state !== 'gone') words(state === 'hold' ? 'Let go in the yellow' : input.touch ? 'Slide your thumb to aim. Hold, then let go' : 'Aim, then hold E and let go', low, 30);
};

// How your car behaves: four tyres that hold until they don't, an engine with gears, and springs. No drawing in here, so it can be tested on its own.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const G = 9.81, GEARS = [0.27, 0.48, 0.74, 1.04];
// Which wheels push, how well the tyres hold, how soft the springs are, and how much of the weight is over the front
export const FEEL = {
  kopeyka: { rear: 1, grip: 1.05, soft: 1.25, front: 0.54 }, semyorka: { rear: 1, grip: 1.08, soft: 1.15, front: 0.54 }, devyatka: { rear: 0, grip: 1.16, soft: 0.9, front: 0.6 }, volga: { rear: 1, grip: 1.0, soft: 1.6, front: 0.53 }, golf: { rear: 0, grip: 1.2, soft: 0.95, front: 0.61 }, bumer: { rear: 1, grip: 1.3, soft: 0.75, front: 0.51 }, shestisoty: { rear: 1, grip: 1.24, soft: 1.05, front: 0.53 },
  bobik: { rear: 0.5, grip: 1.0, soft: 1.5, front: 0.52 }, van: { rear: 0.5, grip: 0.95, soft: 1.5, front: 0.55 }, bus: { rear: 1, grip: 0.9, soft: 1.5, front: 0.45 }, truck: { rear: 1, grip: 0.9, soft: 1.3, front: 0.45 },
};
// How hard a tyre pushes sideways when it's pointing `a` away from where it's going: more and more, then a little less as it lets go
const bite = (a, b) => Math.sin(1.55 * Math.atan(b * a));
// `slip`: 0 on a dry road, 1 on packed snow. `ground(x, z)`: how high the road is there.
export const ride = (c, dt, slip = 0, ground = null) => {
  const F = FEEL[c.kind] || FEEL.kopeyka, k = c.k, W = k.L * 0.6, a = W * (1 - F.front), b = W * F.front, mu = F.grip * (k.grip || 1) * lerp(1.75, 0.78, clamp(slip)), alive = c.hp > 0, dead = !c.driver && !c.held; let left = Math.min(dt, 0.1); let sideways = 0, spinning = 0; const f0 = c.vx * Math.sin(c.face) + c.vz * Math.cos(c.face);
  while (left > 1e-6) {
    const h = Math.min(left, 1 / 120); left -= h; const sn = Math.sin(c.face), cs = Math.cos(c.face); let f = c.vx * sn + c.vz * cs, s = c.vx * cs - c.vz * sn, r = c.spin; const v = Math.abs(f), way = f < 0 ? -1 : 1, gas = alive && !dead ? c.gas : 0, brake = dead ? 0.35 : c.nobrakes ? 0 : c.brake, hand = c.hand && !c.nobrakes ? 1 : 0;
    // Steering: as much as the tyres can use at this speed and a little more, and always enough to catch a slide
    const slide = v > 3 ? Math.atan2(s, v) : 0, most = Math.min(0.62, Math.atan((W * mu * G * 1.3) / Math.max(1, v * v)) + 0.035) + (c.steer * slide > 0 ? Math.min(0.4, Math.abs(slide)) : 0), want = clamp(c.steer, -1, 1) * most, rate = lerp(3.6, 2.2, clamp(v / 25)); c.turn += clamp(want - c.turn, -rate * h, rate * h);
    // The engine, and the gap while he finds the next gear
    const g = (c.gear = clamp(c.gear ?? 0, 0, 3)), top = k.max * GEARS[g]; c.shift = Math.max(0, (c.shift || 0) - h); if (gas > 0 && f > 0 && v > top * 0.97 && g < 3) { c.gear++; c.shift = 0.2; } else if (g > 0 && v < k.max * GEARS[g - 1] * 0.62) { c.gear--; c.shift = gas > 0.5 ? 0.12 : 0; } const rev = clamp(v / top, 0, 1.05); let push = 0; if (gas > 0) push = c.shift > 0 ? 0 : gas * k.power * 0.8 * (1 - 0.8 * clamp((Math.abs(slide) - 0.09) / 0.25) * clamp(v / 8)) * (1.22 - g * 0.1) * (0.82 + 0.3 * Math.sin(Math.min(1, rev) * 2.6)) * clamp((1 - v / k.max) * 5) * (1 - 0.45 * (v / k.max) ** 2); else if (gas < 0) push = gas * Math.max(k.power, 6.5) * (k.mass > 3 ? 0.6 : 1) * clamp((1 + f / (k.mass > 3 ? 8 : 15)) * 2.4); /* second gear backwards, more or less */ else if (v > 0.5) push = -way * Math.min(1.5, 0.25 + v * 0.05);
    c.rev = lerp(c.rev ?? 0.1, alive && !dead ? clamp(0.14 + rev * 0.86 * (c.shift > 0 ? 0.75 : 1) + (spinning ? 0.25 : 0)) : 0, Math.min(1, h * 14));
    // Weight goes forward under braking and back when you put your foot down
    const lift = clamp((c.acc || 0) * 0.5 / (W * G), -0.22, 0.22), wf = F.front - lift, wr = 1 - wf, Lf = mu * G * wf, Lr = mu * G * wr;
    let xf = push * (1 - F.rear), xr = push * F.rear; if (brake > 0) { const B = 11.5 * brake * Math.min(1, mu / 1.5 + 0.25) * (v < 0.4 ? v / 0.4 : 1); xf -= way * B * 0.62; xr -= way * B * 0.38; } if (hand) xr = -way * Lr * 0.75 * (v < 0.6 ? v / 0.6 : 1); if (Math.abs(xf) > Lf) { xf = Math.sign(xf) * Lf * 0.94; } let loose = 0; if (Math.abs(xr) > Lr) { loose = gas > 0 ? Math.min(1, Math.abs(xr) / Lr - 1) : 0; xr = Math.sign(xr) * Lr * 0.94; } spinning = loose;
    const stiff = lerp(9.5, 6.2, clamp(slip)), af = Math.atan2(s + r * a, Math.max(v, 1.2)) - c.turn * way, ar = Math.atan2(s - r * b, Math.max(v, 1.2)), yf = -bite(af, stiff) * Lf * Math.sqrt(Math.max(0.12, 1 - (xf / Lf) ** 2 * 0.85)), yr = -bite(ar, stiff * 1.25) * Lr * 1.06 * (hand ? 0.34 : Math.sqrt(Math.max(0.16, 1 - (xr / Lr) ** 2 * 0.8)) * (1 - loose * 0.2));
    const ct = Math.cos(c.turn), st = Math.sin(c.turn), ax = xf * ct + xr - yf * st * clamp(v / 3) - f * 0.045 - way * Math.min(v / h, 0.28), ay = yf * ct + xf * st + yr, spin = (a * (yf * ct + xf * st) - b * yr) / (a * b * 1.12 + 0.25);
    // Crawling along there's no sliding: it simply goes where the wheels point
    const roll = clamp((v - 1.6) / 2.6); f += (ax + r * s * roll) * h; if (brake > 0 && Math.sign(f) !== way && !gas) f = 0; s += (ay - r * f) * h * roll; r += spin * h * roll; if (roll < 1) { const q = Math.min(1, h * 16) * (1 - roll); s += -s * q; r += ((f * Math.tan(c.turn)) / W - r) * q; }
    // A little help from the seat of your trousers: the slide never quite becomes a spin unless you ask for one
    if (!hand && v > 4) { const out = Math.abs(slide) - lerp(0.3, 0.4, clamp(slip)); r *= Math.exp(-h * (0.6 + (out > 0 ? out * 14 : 0))); } r = clamp(r, -2.6, 2.6); sideways = Math.max(sideways, Math.abs(ar) * clamp((v - 3) / 4), Math.abs(af) * 0.7 * clamp((v - 5) / 4));
    c.acc = lerp(c.acc || 0, xf + xr, Math.min(1, h * 10)); c.lat = lerp(c.lat || 0, ay, Math.min(1, h * 12)); c.spin = r; c.face = turnTo(c.face + r * h); const sn2 = Math.sin(c.face), cs2 = Math.cos(c.face), sn1 = lerp(sn, sn2, 0.5), cs1 = lerp(cs, cs2, 0.5); c.vx = sn1 * f + cs1 * s; c.vz = cs1 * f - sn1 * s; c.x += c.vx * h; c.z += c.vz * h; c.wheel += ((hand ? f * 0.1 : f) / c.s.r) * h;
    // Springs
    const soft = F.soft, K = 95 / soft, D = 9 / Math.sqrt(soft); let tp = clamp(-c.acc * 0.0045 * soft, -0.075, 0.075), tr = clamp(c.lat * 0.0046 * soft, -0.09, 0.09); if (ground) { const n = Math.sin(c.face), m = Math.cos(c.face), A = ground(c.x + n * a, c.z + m * a), B_ = ground(c.x - n * b, c.z - m * b), l = ground(c.x + m * c.s.w * 0.8, c.z - n * c.s.w * 0.8), q = ground(c.x - m * c.s.w * 0.8, c.z + n * c.s.w * 0.8), y = (A + B_) / 2; tp -= Math.atan2(A - B_, W); tr += Math.atan2(l - q, c.s.w * 1.6); const up = y - c.y; c.vy = (c.vy || 0) + (up * 230 / Math.sqrt(soft) - (c.vy || 0) * 21) * h; c.y += c.vy * h; if (c.y < y - 0.1) c.y = y - 0.1; }
    if (v > 6) { c.shake = (c.shake || 0) + v * h; tp += Math.sin(c.shake * 0.9) * Math.sin(c.shake * 0.37 + 1) * 0.0035 * soft; tr += Math.sin(c.shake * 0.71 + 2) * Math.sin(c.shake * 0.29) * 0.004 * soft; }
    c.vp = (c.vp || 0) + ((tp - c.pitch) * K - (c.vp || 0) * D) * h; c.pitch += c.vp * h; c.vr = (c.vr || 0) + ((tr - c.roll) * K - (c.vr || 0) * D) * h; c.roll += c.vr * h;
  }
  const f = c.vx * Math.sin(c.face) + c.vz * Math.cos(c.face); c.was = f; c.skid = sideways > 0.2 || (spinning > 0.3 && Math.abs(f0) < 14) || (c.brake > 0.8 && Math.abs(f) > 8 && slip < 0.4); c.slid = sideways;
};

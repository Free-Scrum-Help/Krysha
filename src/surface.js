// What the town is made of: scanned concrete, plaster, brick, paint and tarmac, worn and dirtied where they would be.
import * as T from '../vendor/three.js';
import { image, picture, load } from './assets.js';
import { lit, U as LIGHT } from './light.js';
export const LAYER = ['concrete', 'plaster', 'metal', 'wood', 'planks', 'tile', 'snow', 'asphalt', 'tar', 'earth', 'grass', 'gravel', 'cobble', 'leaves', 'brick', 'slab'], SIZE = [3, 3, 1.7, 1.3, 2.2, 1.25, 2.3, 2.7, 3.3, 3, 2.6, 1.7, 2.4, 2.4, 1.2, 2];
const L = Object.fromEntries(LAYER.map((n, i) => [n, i]));
export const W = { uSnow: { value: 0 }, uWet: { value: 0 }, uMelt: { value: 0 }, uGrow: { value: 0 }, uFall: { value: 0 }, uTime: { value: 0 }, uLit: { value: 0 }, uGlow: { value: 0 }, uRich: { value: 1 }, tC: { value: null }, tN: { value: null }, tZ: { value: null }, tMask: { value: null }, uKinds: { value: new Float32Array(36) }, uR: { value: null }, uRM: { value: new T.Matrix4() }, uROn: { value: 0 } };
const U = { ...W, ...LIGHT };

// Cloudy noise that repeats without a join, four different ones in one picture
const clouds = (n = 256) => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, out = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) { const f = new Float32Array(n * n); let amp = 1; for (const cells of [[4, 8, 16, 32, 64], [6, 12, 24, 48, 96], [16, 32, 64, 128], [3, 9, 27, 81]][c]) { const g = Float32Array.from({ length: cells * cells }, rnd); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * cells, v = (y / n) * cells, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => g[((j + r) % cells) * cells + ((i + p) % cells)]; f[y * n + x] += amp * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b); } amp *= 0.55; }
    let m = 0, d = 0; for (const v of f) m += v; m /= f.length; for (const v of f) d += (v - m) ** 2; d = Math.sqrt(d / f.length); for (let i = 0; i < f.length; i++) out[i * 4 + c] = Math.max(0, Math.min(255, (0.5 + ((f[i] - m) / d) * 0.19) * 255)); }
  const t = new T.DataTexture(out, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
// All the surfaces in one stack, so a whole block of the town can be drawn at once
const stack = (pics, n, srgb) => {
  const d = new Uint8Array(n * n * 4 * pics.length), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(0, n); g.scale(1, -1);
  pics.forEach((p, i) => { g.drawImage(p, 0, 0, n, n); d.set(g.getImageData(0, 0, n, n).data, i * n * n * 4); }); const t = new T.DataArrayTexture(d, n, n, pics.length); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = load.sharp; t.needsUpdate = true; return t;
};
export const tex = {};
export const prepareTown = async () => {
  const [day, night, goods, print, farc, farl, ...p] = await Promise.all([...['day', 'night', 'goods', 'print', 'far-c', 'far-l'].map((n) => picture('t-' + n, { srgb: true, clamp: !n.startsWith('far') })), ...LAYER.map((n) => image('s-' + n)), ...LAYER.map((n) => image(`s-${n}-n`))]), n = load.small ? 512 : 1024, k = LAYER.length;
  W.tC.value = stack(p.slice(0, k), n, true); W.tN.value = stack(p.slice(k), n, false); W.tZ.value = clouds(); for (const t of [day, night, goods, print, farc, farl]) { t.flipY = true; t.needsUpdate = true; } Object.assign(tex, { day, night, goods, print, farc, farl });
};

// ── Shader parts ──
const HEAD = `uniform highp sampler2DArray tC, tN; uniform sampler2D tZ, tMask; uniform float uSnow, uWet, uMelt, uGrow, uFall, uTime, uLit, uGlow;
  const float SZ[16] = float[16](${SIZE.map((v) => (1 / v).toFixed(4)).join(', ')});
  vec3 wN, bN, C, G; float R;
  vec2 face(vec3 p, vec3 n){ vec3 a = abs(n); return a.y > a.x && a.y > a.z ? vec2(p.x, -p.z) : a.x > a.z ? vec2(n.x > 0.0 ? -p.z : p.z, p.y) : vec2(n.z > 0.0 ? p.x : -p.x, p.y); }
  vec3 tilt(vec3 n, vec2 b){ vec3 a = abs(n); return normalize(a.y > a.x && a.y > a.z ? n + vec3(b.x, 0.0, -b.y) : a.x > a.z ? n + vec3(0.0, b.y, n.x > 0.0 ? -b.x : b.x) : n + vec3(n.z > 0.0 ? b.x : -b.x, b.y, 0.0)); }
  vec3 see(int l, vec2 q){ return texture(tC, vec3(q * SZ[l], float(l))).rgb; } vec3 feel(int l, vec2 q){ return texture(tN, vec3(q * SZ[l], float(l))).rgb; }
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
// A material whose colour, bumps, shine and glow come from a few lines of shader
export const make = (name, { code, attrs = '', send = '', bend = '', extra = '', head = HEAD, after = '', uniforms = {}, leafy = false, ...o }) => {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms); const vary = [...attrs.matchAll(/(\w+) (\w+)/g)].map(([, t, n]) => [t, n, 'v' + n[0].toUpperCase() + n.slice(1)]);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vary.map(([t, n, v]) => (n === 'uv' ? '' : `attribute ${t} ${n}; `) + `varying ${t} ${v};`).join('\n')}\n${send}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vary.map(([, n, v]) => `${v} = ${n};`).join(' ')}\n${bend}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${vary.map(([t, , v]) => `varying ${t} ${v};`).join('\n')}\n${head}\n${extra}`)
      .replace('#include <map_fragment>', `wN = normalize(inverseTransformDirection(normalize(vNormal), viewMatrix)); ${o.side === T.DoubleSide && !leafy ? 'if (!gl_FrontFacing) wN = -wN;' : ''} bN = wN; R = 0.85; C = vec3(0.5); G = vec3(0.0); ${code} diffuseColor.rgb = C;`).replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = R;').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(bN, 0.0)).xyz);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = G;');
    lit(s); if (after) s.fragmentShader = after(s.fragmentShader);
  }; m.customProgramCacheKey = () => 'town-' + name; m.name = name; return m;
};
// Weather, shared by everything out of doors: snow on top, damp all over
const WEATHER = `{ vec2 f_ = face(vAt, wN); vec4 za = texture2D(tZ, f_ * 0.055), zb = texture2D(tZ, f_ * 0.47); float up = smoothstep(0.55, 0.82, wN.y) * snowy; float sn = up * smoothstep(0.40, 0.62, uSnow * 1.25 - (za.r - 0.5) * 0.5 - (zb.g - 0.5) * 0.7 - 0.12); if (sn > 0.003) { vec3 sc = see(6, f_), sb = feel(6, f_); C = mix(C, sc * (0.86 + 0.28 * zb.r), sn); bN = normalize(mix(bN, tilt(wN, (sb.xy - 0.5) * 1.8), sn)); R = mix(R, 0.62 + sb.z * 0.3, sn); } float damp = uWet * (1.0 - sn) * (wN.y > 0.5 ? 1.0 : 0.45 + 0.4 * za.g); C *= 1.0 - 0.42 * damp; R = mix(R, R * 0.42, damp * (wN.y > 0.5 ? 1.0 : 0.5)); }`;
export const materials = () => {
  const M = {};
  // Nearly everything solid. `surf` says which surface, how worn, and whether snow settles on it
  M.solid = make('solid', { vertexColors: true, attrs: 'vec4 surf', code: `
    int l = int(vSurf.x + 0.5); float wear = vSurf.y / 255.0, snowy = vSurf.z / 255.0; vec2 f = face(vAt, wN); vec3 k = see(l, f), b = feel(l, f); vec4 z = texture2D(tZ, f * 0.085), y = texture2D(tZ, f * 0.83); float out_ = step(-5.0, vAt.y); C = vColor.rgb * k * (l < 6 || l == 14 ? 2.5 : 1.0); float K = 1.7; R = 0.45 + 0.5 * b.z;
    if (l == 2) { vec4 st = texture2D(tZ, vec2(f.x * 1.7, f.y * 0.14)); float a_ = z.r * 0.28 + y.g * 0.36 + st.b * 0.24 + (0.66 - pow(k.g, 0.4545)) * 0.5 + 0.06, t_ = mix(0.80, 0.565, wear), r = smoothstep(t_, t_ + 0.045, a_); vec3 rust = mix(vec3(0.150, 0.058, 0.024), vec3(0.050, 0.026, 0.017), y.r) * (0.7 + 0.6 * y.b); C *= (0.84 + 0.32 * z.g) * (0.9 + 0.2 * st.b); C = mix(C, C * vec3(0.72, 0.56, 0.44), smoothstep(t_ - 0.10, t_, a_) * 0.6); C = mix(C, rust, r * 0.94); R = mix(0.36 + 0.30 * b.z + 0.1 * z.g, 0.92, r); K = 0.6 + r * 1.6; }
    else C *= mix(1.0, 0.66 + 0.68 * z.r, 0.35 + 0.4 * wear);
    if (l == 0) C *= mix(vec3(1.0), vec3(0.74, 0.71, 0.66), smoothstep(0.50, 0.72, z.g) * wear);
    C = mix(C, vec3(0.055, 0.046, 0.037), out_ * snowy * smoothstep(0.75, 0.0, vAt.y + (y.r - 0.5) * 0.7) * smoothstep(0.7, 0.2, wN.y) * (0.22 + 0.4 * wear));
    bN = tilt(wN, (b.xy - 0.5) * K); ${WEATHER}` });
  M.inside = make('inside', { vertexColors: true, attrs: 'vec4 surf', code: `int l = int(vSurf.x + 0.5); vec2 f = face(vAt, wN); vec3 k = see(l, f), b = feel(l, f); vec4 z = texture2D(tZ, f * 0.21); C = vColor.rgb * k * 2.5 * (0.88 + 0.24 * z.r); R = 0.45 + 0.4 * b.z; bN = tilt(wN, (b.xy - 0.5) * 0.9);` });
  // The outside walls. `grid` counts panels and floors, `surf` is: surface, kind of wall, number of floors, seed
  M.wall = make('wall', { vertexColors: true, attrs: 'vec4 surf; vec4 grid; vec2 uv', code: `
    int l = int(vSurf.x + 0.5), kind = int(vSurf.y + 0.5); float snowy = 0.0, H = vSurf.z * vGrid.w; vec2 u = vUv, s = vGrid.zw, id = floor(vGrid.xy + 1e-4), f = vGrid.xy - id, m = min(f, 1.0 - f) * s; vec2 q = u + vSurf.w * 7.3; vec3 k = see(l, q), b = feel(l, q); vec4 z = texture2D(tZ, q * 0.031), y = texture2D(tZ, q * 0.23), x = texture2D(tZ, q * 1.7); C = vColor.rgb * k * 2.5; R = 0.62 + 0.34 * b.z; float K = 1.5; vec2 e = vec2(0.0);
    C *= (0.74 + 0.52 * z.r) * (0.90 + 0.20 * y.g);
    if (kind == 0) { float h = h1(id + vSurf.w), g = h1(id * 1.7 + 3.1 + vSurf.w); C *= 1.0 + (h - 0.5) * 0.24; C *= vec3(1.0 + (g - 0.5) * 0.05, 1.0, 1.0 - (g - 0.5) * 0.06); vec3 pb = feel(11, u * 3.0); b.xy = mix(b.xy, pb.xy, 0.45); float d = min(m.x, m.y) + (x.g - 0.5) * 0.012, w = 0.013 + 0.009 * y.b; float seam = smoothstep(w + 0.010, w, d), smear = smoothstep(0.105, 0.05, d + (x.r - 0.5) * 0.05) * smoothstep(0.50, 0.58, texture2D(tZ, id * 0.37 + u * 0.09).a); C = mix(C, vec3(0.16, 0.155, 0.15) * (0.6 + 0.8 * x.b), smear * 0.72); C = mix(C, vec3(0.022), seam * 0.9); e = (m.x < m.y ? vec2(sign(0.5 - f.x), 0.0) : vec2(0.0, sign(0.5 - f.y))) * smoothstep(w + 0.03, w, d) * -0.9; }
    if (kind == 1) { K = 1.9; C *= 0.90 + 0.22 * x.r; float belt = smoothstep(0.10, 0.07, m.y); C *= 1.0 - belt * 0.12; }
    if (kind == 2 || kind == 4) { if (kind == 4) { float c = fract(u.y / 0.46), g = smoothstep(0.055, 0.025, min(c, 1.0 - c)); float j = fract(u.x / 0.92 + 0.5 * mod(floor(u.y / 0.46), 2.0)); g = max(g, smoothstep(0.025, 0.012, min(j, 1.0 - j))); C *= 1.0 - 0.55 * g; e.y = (c < 0.5 ? -1.0 : 1.0) * smoothstep(0.10, 0.04, min(c, 1.0 - c)) * 0.55; }
      float low = smoothstep(2.2, 0.0, u.y) * 0.15 + smoothstep(H - 1.6, H, u.y) * 0.10, peel = smoothstep(0.775, 0.79, y.r * 0.55 + z.g * 0.35 + x.g * 0.12 + low), rim = smoothstep(0.755, 0.775, y.r * 0.55 + z.g * 0.35 + x.g * 0.12 + low) - peel; vec3 bk = see(14, q), bb = feel(14, q); C = mix(C, vec3(0.60, 0.56, 0.50) * k * 1.9, rim * 0.8); C = mix(C, vec3(0.36, 0.13, 0.075) * bk * 2.3, peel); b = mix(b, bb, peel); K = mix(1.3, 2.0, peel); R = mix(R, 0.92, peel); }
    if (kind == 3) { K = 1.1; vec2 t = floor(q / (${SIZE[5]} / 8.0)); float h = h1(t); C *= 0.84 + 0.30 * h; if (h > 0.985 && y.r > 0.52) { C = vec3(0.17, 0.15, 0.13) * k * 2.5; R = 0.95; } else R = 0.22 + 0.25 * x.b; }
    float under = 0.30 * s.y - f.y * s.y, col = texture2D(tZ, vec2(q.x * 0.9, q.y * 0.02)).b; float drip = smoothstep(0.0, 0.05, under) * exp(-under * 1.5) * smoothstep(0.17, 0.24, f.x) * smoothstep(0.17, 0.24, 1.0 - f.x) * smoothstep(0.38, 0.68, col) * step(0.5, u.y); drip = max(drip, exp(-max(0.0, H - u.y) * 1.1) * smoothstep(0.30, 0.66, col) * 0.95); C *= mix(vec3(1.0), vec3(0.40, 0.39, 0.38), drip * 0.62);
    C = mix(C, vec3(0.075, 0.063, 0.050), smoothstep(1.5, 0.0, u.y + (y.r - 0.5) * 1.7) * 0.55); C *= 1.0 - 0.16 * smoothstep(0.52, 0.75, z.a);
    bN = tilt(wN, (b.xy - 0.5) * K + e); ${WEATHER}` });
  // Old glass with somebody's room behind it. `room` is: which picture, when the light goes on, how warm it is, and what kind of window
  M.glass = make('glass', { attrs: 'vec4 room; vec2 uv', uniforms: { tD: { value: tex.day }, tE: { value: tex.night } }, extra: 'uniform sampler2D tD, tE;', code: `
    int kind = int(vRoom.w + 0.5); float on = step(vRoom.y / 255.0, uLit), z = vRoom.z / 255.0, t = vRoom.x; vec3 V = normalize(cameraPosition - vAt); vec3 tU = normalize(vec3(wN.z, 0.0, -wN.x)); vec2 par = vec2(dot(V, tU), V.y) / max(dot(V, wN), 0.35) * 0.035; vec2 g = clamp(vUv * 0.92 + 0.04 - par, 0.012, 0.988); vec2 a = vec2(mod(t, 4.0) + g.x, 5.0 - floor(t / 4.0) + g.y) / vec2(4.0, 6.0); vec3 dy = texture2D(tD, a).rgb, nt = texture2D(tE, a).rgb, tone = mix(vec3(1.0, 0.80, 0.55), vec3(1.0, 0.97, 0.86), z);
    vec4 n = texture2D(tZ, vAt.xy * 0.21 + vAt.zy * 0.23 + z * 7.0), d = texture2D(tZ, vec2(vAt.x + vAt.z, vAt.y) * 0.9);
    if (kind == 1) { on = step(vRoom.y / 255.0, uGlow); C = dy * 0.30; G = nt * vec3(0.86, 1.0, 0.72) * on * uGlow * 1.1; }
    else if (kind == 3) { vec3 dirt = mix(vec3(0.030, 0.034, 0.036), vec3(0.13, 0.125, 0.11), smoothstep(0.35, 0.8, d.r)); C = dirt; G = vec3(1.0, 0.86, 0.60) * on * uGlow * (0.10 + 0.22 * d.g); }
    else if (kind == 4) { C = dy * 0.5; G = nt * tone * uGlow * 1.5 + dy * 0.10; }
    else { C = dy * 0.36; G = nt * tone * on * uGlow * (0.55 + 0.8 * z); G += nt * vec3(0.4, 0.5, 0.8) * (1.0 - on) * uGlow * 0.012; }
    C *= 0.86 + 0.28 * d.g; R = kind == 3 ? 0.35 + 0.4 * d.r : 0.05 + 0.10 * smoothstep(0.4, 0.8, d.b); vec2 w = (n.rg - 0.5) * (kind == 3 ? 0.10 : 0.055) + vec2(fract(z * 17.0) - 0.5, fract(z * 31.0) - 0.5) * 0.03; bN = tilt(wN, w);` });
  M.clear = make('clear', { transparent: true, depthWrite: false, code: 'C = vec3(0.0); R = 0.05; bN = tilt(wN, (texture2D(tZ, face(vAt, wN) * 0.5).rg - 0.5) * 0.02);', after: (f) => f.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight * 0.6, 0.10);') }); M.clear.blending = T.CustomBlending; M.clear.blendSrc = T.OneFactor; M.clear.blendDst = T.OneMinusSrcAlphaFactor;
  M.goods = make('goods', { vertexColors: true, attrs: 'vec2 uv', uniforms: { tG: { value: tex.goods } }, extra: 'uniform sampler2D tG;', code: 'C = vColor.rgb * texture2D(tG, vUv).rgb; R = 0.30;' });
  M.print = make('print', { vertexColors: true, attrs: 'vec2 uv', uniforms: { tG: { value: tex.print } }, extra: 'uniform sampler2D tG;', code: 'C = vColor.rgb * texture2D(tG, vUv).rgb; R = 0.6;' });
  M.cloth = make('cloth', { vertexColors: true, side: T.DoubleSide, code: 'vec4 z = texture2D(tZ, face(vAt, wN) * 0.7); C = vColor.rgb * (0.80 + 0.35 * z.r); R = 0.92; bN = tilt(wN, (z.gb - 0.5) * 0.35); float snowy = 0.7;' + WEATHER });
  M.gold = new T.MeshStandardMaterial({ color: '#E0A83A', metalness: 1, roughness: 0.24 }); M.lamp = make('lamp', { code: 'C = vec3(0.55, 0.53, 0.48); R = 0.4; G = vec3(1.0, 0.72, 0.38) * kNight * 9.0;' }); M.tube = make('tube', { vertexColors: true, code: 'C = vec3(0.6); G = vColor.rgb * (0.5 + 7.0 * kNight);' });
  M.neon = make('neon', { vertexColors: true, code: 'C = vec3(0.1); G = vColor.rgb * (0.8 + 5.0 * kNight);' });
  M.marble = make('marble', { vertexColors: true, code: 'vec4 z = texture2D(tZ, face(vAt, wN) * 0.6); C = vColor.rgb * (0.7 + 0.7 * z.b); R = 0.08; float snowy = 1.0;' + WEATHER });
  M.ice = make('ice', { code: 'vec2 f = vAt.xz; vec4 z = texture2D(tZ, f * 0.05), y = texture2D(tZ, f * 0.4); float cold = smoothstep(0.15, 0.5, uSnow); vec3 water = mix(vec3(0.020, 0.026, 0.020), vec3(0.040, 0.038, 0.026), z.g); C = mix(water, vec3(0.30, 0.38, 0.42) * (0.6 + 0.6 * y.b), cold); R = mix(0.04, 0.16 + 0.25 * y.g, cold); vec2 w = vec2(sin(f.x * 3.1 + uTime * 1.3 + f.y), cos(f.y * 2.7 - uTime * 1.1 + f.x * 0.6)) * 0.02 * (1.0 - cold); bN = tilt(wN, w + (y.rg - 0.5) * 0.08 * cold); float snowy = 0.72;' + WEATHER });
  M.rusty = make('rusty', { code: 'vec2 f = face(vAt, wN); vec4 z = texture2D(tZ, f * 0.5), y = texture2D(tZ, f * 2.3); vec3 k = see(2, f); C = mix(vec3(0.13, 0.050, 0.020), vec3(0.045, 0.024, 0.016), z.r) * (0.7 + 0.9 * k.g); C = mix(C, vec3(0.16, 0.18, 0.17) * k * 2.0, smoothstep(0.62, 0.70, z.g)); R = 0.92; bN = tilt(wN, (y.rg - 0.5) * 0.5); float snowy = 1.0;' + WEATHER });
  M.decal = make('decal', { vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, attrs: 'vec2 uv', uniforms: { tG: { value: tex.stencils } }, extra: 'uniform sampler2D tG;', code: 'C = vColor.rgb; diffuseColor.a = texture2D(tG, vUv).a * (0.55 + 0.4 * texture2D(tZ, vAt.xy * 0.7 + vAt.z).r); R = 0.8;' });
  M.window = make('window', { code: 'C = vec3(0.05, 0.07, 0.09); R = 0.1; G = vec3(1.0, 0.72, 0.38) * uGlow * 0.5;' });
  M.sign = make('sign', { attrs: 'vec2 uv', uniforms: { tG: { value: tex.signs } }, extra: 'uniform sampler2D tG;', code: 'C = texture2D(tG, vUv).rgb; R = 0.42; G = C * uGlow * 0.16;' });
  // The blocks past the edge of town, which nobody can walk to
  M.far = make('far', { attrs: 'vec2 uv', uniforms: { tF: { value: tex.farc }, tL: { value: tex.farl } }, extra: 'uniform sampler2D tF, tL;', code: 'if (abs(wN.y) > 0.5) C = mix(vec3(0.10), vec3(0.62, 0.65, 0.71), uSnow); else { C = texture2D(tF, vUv).rgb; G = texture2D(tL, vUv).rgb * uGlow * 0.55; } R = 0.9;' });
  return M;
};
// The names the builders use, and which surface each one means: [material, surface, wear, snow]
export const NAMES = { plain: ['solid', L.metal, 70, 255], paint: ['solid', L.metal, 95, 255], steel: ['solid', L.metal, 165, 255], concrete: ['solid', L.concrete, 170, 255], roof: ['solid', L.tar, 60, 255], plaster: ['solid', L.plaster, 120, 255], wood: ['solid', L.wood, 150, 255], planks: ['solid', L.planks, 170, 255], brick: ['solid', L.brick, 120, 255], granite: ['solid', L.concrete, 0, 255], marble: ['marble', L.plaster, 0, 0], slab: ['solid', L.slab, 60, 255], cobble: ['solid', L.cobble, 60, 255], gravel: ['solid', L.gravel, 60, 230], earth: ['solid', L.earth, 60, 255], tilework: ['solid', L.tile, 60, 255], dry: ['solid', L.metal, 60, 0], frame: ['solid', L.plaster, 60, 0], sill: ['solid', L.metal, 150, 255], reveal: ['solid', L.plaster, 90, 255], bark: ['solid', L.planks, 60, 60], dryconc: ['solid', L.concrete, 150, 0], in: ['inside', L.plaster, 0, 0], inwood: ['inside', L.wood, 0, 0], tile: ['inside', L.tile, 0, 0] };

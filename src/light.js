// The light everything shares: how much sky each spot can see, the street lamps, and the haze.
import * as T from '../vendor/three.js';
import { clamp } from './state.js';
const dot = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
// What the shaders are told. The same objects go to every material, so a change here reaches all of them.
export const U = { kNight: { value: 0 }, kOpen: { value: dot(255, 255, 255, 255) }, kLampV: { value: dot(0, 0, 0, 0) }, kLampC: { value: dot(0, 0, 0, 0) }, kMap: { value: new T.Vector4(-340, -340, 1 / 680, 1 / 680) }, kBare: { value: 1 }, kIn: { value: 0 } };
// Haze: thicker near the ground, brighter towards the sun. `near` is how thick, `far` is how much the sun shows in it.
// Before the corners of each dot are averaged, everything's squeezed to between nothing and one, and `unsqueeze` lets it out again afterwards. Otherwise one corner full of sky drowns three of dark roof, and the edge comes out like a saw.
export const SQUEEZE = 'gl_FragColor.rgb /= 1.0 + max(max(gl_FragColor.r, gl_FragColor.g), max(gl_FragColor.b, 0.0));', UNSQUEEZE = 'vec3 open_(vec3 c){ return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.045); }';
Object.assign(T.ShaderChunk, {
  premultiplied_alpha_fragment: `#ifdef PREMULTIPLIED_ALPHA\n gl_FragColor.rgb *= gl_FragColor.a;\n#endif\n#ifndef PLAIN_LIGHT\n ${SQUEEZE}\n#endif`,
  fog_pars_vertex: '#ifdef USE_FOG\n varying vec3 vFogV;\n#endif', fog_vertex: '#ifdef USE_FOG\n vFogV = mvPosition.xyz;\n#endif', fog_pars_fragment: '#ifdef USE_FOG\n uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying vec3 vFogV;\n#endif',
  fog_fragment: `#ifdef USE_FOG
    { float fl = max(length(vFogV), 0.001); vec3 fd = (vec4(vFogV, 0.0) * viewMatrix).xyz; float fh = exp(-max(0.0, cameraPosition.y + fd.y * 0.6) / 60.0), ff = 1.0 - exp(-fl * fogNear * (0.45 + 0.55 * fh)); vec3 fc = fogColor;
    #if defined( RE_Direct ) && NUM_DIR_LIGHTS > 0
      fc += directionalLights[ 0 ].color * fogFar * pow(max(dot(vFogV / fl, directionalLights[ 0 ].direction), 0.0), 8.0);
    #endif
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, ff); }
  #endif` });
const shadow = 'getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] )';
// Adds the shared light to a material while it's being compiled
export const lit = (s) => {
  if (s.vertexShader.includes('vAt;')) return; Object.assign(s.uniforms, U);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q_ = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n q_ = instanceMatrix * q_;\n#endif\n vAt = (modelMatrix * q_).xyz; }');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vAt; uniform sampler2D kOpen, kLampV, kLampC; uniform vec4 kMap; uniform float kNight, kBare, kIn;
    float openAt(vec3 at, vec3 n){ if (at.y < -5.0) return 1.0; float o = texture2D(kOpen, (at.xz + n.xz * 2.2 - kMap.xy) * kMap.zw).r; return mix(o, 1.0, smoothstep(0.0, 28.0, at.y)); }`)
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
    { vec3 wn_ = inverseTransformDirection(geometryNormal, viewMatrix); float op_ = openAt(vAt, wn_); irradiance *= op_; radiance *= op_ * mix(1.0, smoothstep(-0.5, 0.3, reflect(-geometryViewDir, geometryNormal).y + 0.5), 0.35);
      if (kIn > 0.0 || (kNight > 0.01 && vAt.y > -5.0)) { vec2 q_ = (vAt.xz - kMap.xy) * kMap.zw; vec4 V_ = texture2D(kLampV, q_); float l_ = length(V_.xyz); if (l_ > 0.002) { vec3 C_ = texture2D(kLampC, q_).rgb * (kIn > 0.0 ? kIn : kNight * smoothstep(13.0, 5.5, vAt.y)); float ls_ = 1.0;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
          if (receiveShadow) ls_ = ${shadow};
        #endif
        directLight.direction = normalize((viewMatrix * vec4(V_.xyz, 0.0)).xyz); directLight.color = C_ * l_ * ls_; directLight.visible = true; RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); irradiance += C_ * l_ * 0.30; } } }`);
};
T.MeshStandardMaterial.prototype.onBeforeCompile = function (s) { lit(s); }; T.MeshStandardMaterial.prototype.customProgramCacheKey = () => 'lit';

// How much of the sky you can see from each spot on the ground, worked out from the heights of the buildings
export const openness = (solids, half = 340, n = 512) => {
  const step = (half * 2) / n, H = new Float32Array(n * n), at = (v) => clamp(Math.floor((v + half) / step), 0, n - 1);
  for (const b of solids) { if (b.h < 2.4 || b.x1 - b.x0 < 1 || b.z1 - b.z0 < 1) continue; for (let j = at(b.z0); j <= at(b.z1); j++) for (let i = at(b.x0); i <= at(b.x1); i++) { if (b.s) { const X = (i + 0.5) * step - half - b.x, Z = (j + 0.5) * step - half - b.z; if (Math.abs(X * b.c - Z * b.s) > b.hw || Math.abs(X * b.s + Z * b.c) > b.hd) continue; } if (H[j * n + i] < b.h) H[j * n + i] = b.h; } }
  const out = new Uint8Array(n * n), dirs = Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)]), R = [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (const [dx, dz] of dirs) { let t = 0; for (const r of R) { const x = Math.round(i + dx * r), z = Math.round(j + dz * r); if (x < 0 || z < 0 || x >= n || z >= n) break; const k = H[z * n + x] / (r * step); if (k > t) t = k; } s += 1 / (1 + t * t); } out[j * n + i] = 255 * clamp(0.24 + 0.76 * (s / 12)); }
  // walls take their light from the open ground beside them, so spread it under the buildings
  for (let k = 0; k < 3; k++) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const a = j * n + i; if (H[a] > 0) out[a] = Math.max(out[a - 1] * (H[a - 1] ? 0 : 1), out[a + 1] * (H[a + 1] ? 0 : 1), out[a - n] * (H[a - n] ? 0 : 1), out[a + n] * (H[a + n] ? 0 : 1)) || out[a]; }
  const t = new T.DataTexture(out, n, n, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; U.kOpen.value = t; U.kMap.value.set(-half, -half, 1 / (half * 2), 1 / (half * 2));
};
// The lamps inside one room, the same way. Each is [x, height, z, colour, how strong, how far]
export const lampMap = (lamps, ray, half, n) => {
  const step = (half * 2) / n, V = new Float32Array(n * n * 4), C = new Float32Array(n * n * 4), W = 40, hf = T.DataUtils.toHalfFloat;
  for (const [x, y, z, col, I, R] of lamps) {
    const q = new T.Color(col), c = [q.r, q.g, q.b], far = Array.from({ length: W }, (_, i) => { const a = ((i + 0.5) / W) * Math.PI * 2; return ray(x + Math.cos(a) * 0.05, z + Math.sin(a) * 0.05, x + Math.cos(a) * R, z + Math.sin(a) * R, Math.min(y, 1.9)) * R; }), h = Math.max(0.5, y - 0.8), i0 = Math.max(0, Math.floor((x - R + half) / step)), i1 = Math.min(n - 1, Math.ceil((x + R + half) / step)), j0 = Math.max(0, Math.floor((z - R + half) / step)), j1 = Math.min(n - 1, Math.ceil((z + R + half) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x - ((i + 0.5) * step - half), dz = z - ((j + 0.5) * step - half), d = Math.hypot(dx, dz); if (d > R) continue; const w = ((Math.atan2(-dz, -dx) / (Math.PI * 2) + 1) % 1) * W - 0.5, a = (Math.floor(w) + W) % W, f = w - Math.floor(w), wall = far[a] * (1 - f) + far[(a + 1) % W] * f, sh = clamp((wall + 0.5 - d) / 0.7); if (sh <= 0) continue; const l = Math.hypot(d, h), e = (I / (l * l + 0.7)) * (1 - (d / R) ** 2) ** 2 * sh, k = (j * n + i) * 4; V[k] += (dx / l) * e; V[k + 1] += (h / l) * e; V[k + 2] += (dz / l) * e; C[k] += c[0] * e; C[k + 1] += c[1] * e; C[k + 2] += c[2] * e; C[k + 3] += e; }
  }
  const v = new Uint16Array(V.length), q = new Uint16Array(V.length); for (let k = 0; k < V.length; k += 4) { const w = C[k + 3] || 1; for (let j = 0; j < 3; j++) { v[k + j] = hf(V[k + j]); q[k + j] = hf(C[k + j] / w); } } const pic = (a) => { const t = new T.DataTexture(a, n, n, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }; return { V: pic(v), C: pic(q), map: new T.Vector4(-half, -half, 1 / (half * 2), 1 / (half * 2)) };
};
// Every street lamp in town, on one picture of the ground: which way its light comes from, how strong it is, and what colour. `ray` says how far light gets before a wall stops it.
export const lampLight = (lamps, ray, half = 340, n = 1024) => {
  const step = (half * 2) / n, V = new Float32Array(n * n * 4), C = new Float32Array(n * n * 4), W = 48;
  for (const [x, y, z, col] of lamps) {
    const tall = y > 5, R = tall ? 26 : 11, I = tall ? 215 : 17, far = Array.from({ length: W }, (_, i) => { const a = ((i + 0.5) / W) * Math.PI * 2; return ray(x + Math.cos(a) * 0.4, z + Math.sin(a) * 0.4, x + Math.cos(a) * R, z + Math.sin(a) * R) * R; }), c = col ? [((col >> 16) & 255) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255].map((v) => v ** 2.2 * 1.5) : tall ? [1, 0.62, 0.29] : [1, 0.82, 0.58];
    const i0 = Math.max(0, Math.floor((x - R + half) / step)), i1 = Math.min(n - 1, Math.ceil((x + R + half) / step)), j0 = Math.max(0, Math.floor((z - R + half) / step)), j1 = Math.min(n - 1, Math.ceil((z + R + half) / step)), h = y - 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x - ((i + 0.5) * step - half), dz = z - ((j + 0.5) * step - half), d2 = dx * dx + dz * dz, d = Math.sqrt(d2); if (d > R) continue; const w = ((Math.atan2(-dz, -dx) / (Math.PI * 2) + 1) % 1) * W - 0.5, a = (Math.floor(w) + W) % W, f = w - Math.floor(w), wall = far[a] * (1 - f) + far[(a + 1) % W] * f, sh = clamp((wall + 1.2 - d) / 1.6); if (sh <= 0) continue; const l = Math.sqrt(d2 + h * h), e = (I / (l * l + 1)) * (tall ? Math.min(1, (h / l) * 1.5) : 1) * (1 - (d / R) ** 2) ** 2 * sh, k = (j * n + i) * 4; V[k] += (dx / l) * e; V[k + 1] += (h / l) * e; V[k + 2] += (dz / l) * e; C[k] += c[0] * e; C[k + 1] += c[1] * e; C[k + 2] += c[2] * e; C[k + 3] += e; }
  }
  const v = new Uint16Array(V.length), q = new Uint16Array(V.length), hf = T.DataUtils.toHalfFloat; for (let k = 0; k < V.length; k += 4) { v[k] = hf(V[k]); v[k + 1] = hf(V[k + 1]); v[k + 2] = hf(V[k + 2]); const w = C[k + 3] || 1; q[k] = hf(C[k] / w); q[k + 1] = hf(C[k + 1] / w); q[k + 2] = hf(C[k + 2] / w); }
  // colours carry on a little past the edge of the light, so it doesn't end in a dark ring
  for (const [a, u] of [[v, U.kLampV], [q, U.kLampC]]) { const t = new T.DataTexture(a, n, n, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; u.value = t; }
};

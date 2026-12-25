// Every texture is painted here when the game starts, so there's nothing to download.
import * as T from '../vendor/three.js';
import { rnd, pick } from './state.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c, { repeat = true, colour = true } = {}) => { const t = new T.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const speckle = (g, w, h, n, dark = 0.06, light = 0.05, size = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < 0.55 ? `rgba(0,0,0,${rnd(dark)})` : `rgba(255,255,255,${rnd(light)})`; g.fillRect(rnd(w), rnd(h), rnd(1, size), rnd(1, size)); } };
const streaks = (g, w, h, n, a = 0.1) => { for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h * 0.6), l = rnd(20, h * 0.5), q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(40,36,30,${rnd(a)})`); q.addColorStop(1, 'rgba(40,36,30,0)'); g.fillStyle = q; g.fillRect(x, y, rnd(2, 9), l); } };

const LIT = ['#FFD58A', '#FFC46B', '#FFE3B0', '#F7B45C', '#BFD6FF', '#FFCF7A', '#FFB48A'], CURTAIN = ['#7C8A99', '#8B7B6B', '#6B7A6E', '#98797A', '#5D6C80'];
// A wall is four windows wide and four floors high. The glow map is the same windows, some with somebody at home.
const wall = ({ base, seam, w = 512, h = 512, cols = 4, rows = 4, frame = '#D9D5C8', win = [0.3, 0.52], y = 0.24, balcony = 0, brick = 0, trim, lit = 0.42 }) => {
  const [c, g] = canvas(w, h), [e, q] = canvas(w, h), W = w / cols, H = h / rows; g.fillStyle = base; g.fillRect(0, 0, w, h); q.fillStyle = '#000'; q.fillRect(0, 0, w, h);
  if (brick) { for (let r = 0; r < h / 6; r++) for (let k = -1; k < w / 14; k++) { g.fillStyle = `rgba(${brick > 1 ? '30,10,5' : '60,50,40'},${rnd(0.02, 0.16)})`; g.fillRect(k * 14 + (r % 2) * 7, r * 6, 13, 5); } }
  speckle(g, w, h, 5000);
  if (seam) { g.fillStyle = seam; for (let r = 0; r <= rows; r++) g.fillRect(0, r * H - 2, w, 4); for (let k = 0; k <= cols; k++) g.fillRect(k * W - 2, 0, 4, h); }
  streaks(g, w, h, 40);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const ww = W * win[0] * 2, hh = H * win[1], x = k * W + (W - ww) / 2, t = r * H + H * y, on = Math.random() < lit, col = pick(LIT);
    if (trim) { g.fillStyle = trim; g.fillRect(x - 8, t - 8, ww + 16, hh + 16); g.fillRect(x - 13, t - 13, ww + 26, 7); }
    g.fillStyle = frame; g.fillRect(x - 3, t - 3, ww + 6, hh + 6); const glass = g.createLinearGradient(x, t, x + ww, t + hh); glass.addColorStop(0, '#46586A'); glass.addColorStop(0.5, '#25313D'); glass.addColorStop(1, '#384756'); g.fillStyle = glass; g.fillRect(x, t, ww, hh);
    if (Math.random() < 0.6) { g.fillStyle = pick(CURTAIN); g.globalAlpha = 0.5; const s = rnd(0.15, 0.32) * ww; g.fillRect(x, t, s, hh); g.fillRect(x + ww - s, t, s, hh); g.globalAlpha = 1; }
    if (on) { const b = rnd(0.55, 1); q.globalAlpha = b; q.fillStyle = col; q.fillRect(x, t, ww, hh); q.globalAlpha = 1; q.fillStyle = 'rgba(0,0,0,.45)'; const s = rnd(0.12, 0.3) * ww; q.fillRect(x, t, s, hh); q.fillRect(x + ww - s, t, s, hh); if (Math.random() < 0.3) { q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(x + ww * rnd(0.3, 0.6), t + hh * 0.45, ww * 0.12, hh * 0.55); } }
    g.fillStyle = frame; g.fillRect(x + ww * 0.62, t, 3, hh); g.fillRect(x, t + hh * 0.3, ww * 0.62, 3); q.fillStyle = '#000'; q.fillRect(x + ww * 0.62, t, 3, hh); q.fillRect(x, t + hh * 0.3, ww * 0.62, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 3, t + hh + 3, ww + 6, 4);
    if (balcony && (k + r) % balcony === 0) { const by = t + hh * 0.5; g.fillStyle = pick(['#8FA3A0', '#B7A98A', '#9A8577', '#A3A7A9', '#7E93A8']); g.fillRect(x - 10, by, ww + 20, H * 0.36); g.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 9; i++) g.fillRect(x - 10 + (i * (ww + 20)) / 9, by, 2, H * 0.36); g.fillRect(x - 12, by + H * 0.36, ww + 24, 5); q.fillStyle = '#000'; q.fillRect(x - 10, by, ww + 20, H * 0.36); if (Math.random() < 0.5) for (let i = 0; i < 4; i++) { g.fillStyle = pick(['#C9C2B4', '#A85A52', '#5E7FA0', '#D8C06A']); g.fillRect(x + i * 16, by - 2, 11, rnd(12, 22)); } }
  }
  return { map: texture(c), glow: texture(e) };
};
const plain = (w, h, draw, o) => { const [c, g] = canvas(w, h); draw(g, w, h); return texture(c, o); };

export const walls = () => ({
  panel: wall({ base: '#A9A79E', seam: '#6E6C66', balcony: 3 }), panel2: wall({ base: '#8FA0A6', seam: '#5E6B70', balcony: 4, frame: '#CFCBBE' }), tower: wall({ base: '#B8AD97', seam: '#7D7565', balcony: 2 }),
  brick: wall({ base: '#B9AE9C', brick: 1, balcony: 5, lit: 0.45 }), stalin: wall({ base: '#DCC596', trim: '#EDE3CC', win: [0.24, 0.6], y: 0.2 }), rose: wall({ base: '#CFA596', trim: '#EADFCF', win: [0.24, 0.6], y: 0.2 }),
  works: wall({ base: '#8C6152', brick: 2, win: [0.4, 0.66], y: 0.17, frame: '#5A6460', lit: 0.12 }), civic: wall({ base: '#B7B9B3', seam: '#8C8E88', win: [0.36, 0.56], y: 0.2, lit: 0.3 }),
});
export const flats = () => ({
  asphalt: plain(512, 512, (g, w, h) => { g.fillStyle = '#4A4B4E'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, 0.2, 0.1, 3); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(25,25,28,${rnd(0.15, 0.4)})`; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(10, 60), rnd(8, 40), rnd(3), 0, 7); g.fill(); } g.strokeStyle = 'rgba(20,20,22,.6)'; for (let i = 0; i < 12; i++) { g.beginPath(); let x = rnd(w), y = rnd(h); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo((x += rnd(-30, 30)), (y += rnd(-30, 30))); g.stroke(); } }),
  slab: plain(256, 256, (g, w, h) => { g.fillStyle = '#8B8A86'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd(0.1)})`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } speckle(g, w, h, 5000, 0.15, 0.1); g.strokeStyle = 'rgba(50,48,44,.6)'; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 64, -5, 0, 300); g.strokeRect(-5, i * 64, 300, 0); } }),
  earth: plain(256, 256, (g, w, h) => { g.fillStyle = '#B5B5B5'; g.fillRect(0, 0, w, h); speckle(g, w, h, 12000, 0.22, 0.18, 4); }),
  concrete: plain(256, 256, (g, w, h) => { g.fillStyle = '#C9C7C0'; g.fillRect(0, 0, w, h); speckle(g, w, h, 6000, 0.12, 0.1, 3); streaks(g, w, h, 22, 0.16); }),
  fence: plain(256, 256, (g, w, h) => { g.fillStyle = '#B2AFA6'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + 32, Y = y * 64 + 32, d = [[0, -28, 28, 0, '#D3D0C7'], [28, 0, 0, 28, '#8D8A81'], [0, 28, -28, 0, '#77746C'], [-28, 0, 0, -28, '#C2BFB5']]; for (const [a, b, c, e, f] of d) { g.fillStyle = f; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + a, Y + b); g.lineTo(X + c, Y + e); g.fill(); } } streaks(g, w, h, 20, 0.3); speckle(g, w, h, 3000); }),
  metal: plain(256, 256, (g, w, h) => { g.fillStyle = '#C4C4C4'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 5, 0, 3, h); } speckle(g, w, h, 3000, 0.16); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(120,60,25,${rnd(0.1, 0.4)})`; g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(3, 16), rnd(4, 26), 0, 0, 7); g.fill(); } }),
  garage: plain(512, 256, (g, w, h) => { const C = ['#5D7A6A', '#7B4B3E', '#5E6F86', '#8A8577']; for (let i = 0; i < 4; i++) { const x = i * 128; g.fillStyle = '#8E8B84'; g.fillRect(x, 0, 128, h); g.fillStyle = C[i]; g.fillRect(x + 10, 34, 108, h - 34); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 63, 34, 3, h); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.strokeRect(x + 16, 44, 42, 196); g.strokeRect(x + 70, 44, 42, 196); g.fillStyle = '#222'; g.fillRect(x + 58, 140, 12, 16); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '600 24px Oswald'; g.fillText(pick(['14', '27', '88', '103', '61', '7']), x + 82, 80); } streaks(g, w, h, 30, 0.3); speckle(g, w, h, 5000, 0.14); }),
  goods: plain(512, 256, (g, w, h) => { g.fillStyle = '#1C1712'; g.fillRect(0, 0, w, h); const C = ['#E0483A', '#F2B632', '#3E7CC2', '#48A35F', '#F4EFE2', '#A04FA0', '#EE7F31', '#2C2C2C', '#79C8D8']; for (let r = 0; r < 4; r++) { let x = 4; const y = r * 64; while (x < w - 10) { const k = rnd(10, 26), t = rnd(26, 50), col = pick(C); g.fillStyle = col; if (Math.random() < 0.4) { g.fillRect(x + 2, y + 58 - t * 0.7, k * 0.7, t * 0.7); g.fillRect(x + 2 + k * 0.2, y + 58 - t, k * 0.3, t * 0.4); } else g.fillRect(x, y + 58 - t, k, t); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 2, y + 58 - t * 0.5, k * 0.6, 7); x += k + 4; } g.fillStyle = '#6B5A45'; g.fillRect(0, y + 58, w, 6); } g.strokeStyle = '#3B3F42'; g.lineWidth = 7; for (let i = 0; i <= 4; i++) g.strokeRect(i * 128, 0, 0, h); }),
  cloth: plain(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#C8C8C8'; g.fillRect(i * 32, 0, 32, h); } speckle(g, w, h, 3000, 0.1); }),
  granite: plain(256, 256, (g, w, h) => { g.fillStyle = '#1E1F23'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, 0.4, 0.16, 2); }),
  ice: plain(256, 256, (g, w, h) => { g.fillStyle = '#C5D8E4'; g.fillRect(0, 0, w, h); speckle(g, w, h, 4000, 0.05, 0.2); g.strokeStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(rnd(w), rnd(h), rnd(20, 90), rnd(6), rnd(6)); g.stroke(); } }),
});
// All the shop signs on one sheet
const SIGNS = [];
export const signs = (list) => {
  const [c, g] = canvas(1024, 1024), rows = 16, H = 1024 / rows; g.fillStyle = '#222'; g.fillRect(0, 0, 1024, 1024);
  list.forEach(([id, text, bg, fg, font = '600'], i) => { const x = (i % 2) * 512, y = Math.floor(i / 2) * H; g.fillStyle = bg; g.fillRect(x, y, 512, H); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, y + H - 6, 512, 6); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 46; const f = () => (g.font = font === 'hand' ? `${s}px Neucha` : `${font} ${s}px Oswald`); f(); while (g.measureText(text).width > 480) { s -= 2; f(); } g.fillText(text, x + 256, y + H / 2 + 2); SIGNS[id] = [x / 1024, 1 - (y + H) / 1024, (x + 512) / 1024, 1 - y / 1024]; });
  return texture(c, { repeat: false });
};
export const signAt = (id) => SIGNS[id] || [0, 0, 1, 1];
// A soft round blob, for smoke, lamplight and snow
export const blob = () => plain(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, { repeat: false });
export { canvas, texture };

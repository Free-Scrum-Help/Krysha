// Lettering: shop signs, graffiti and garage numbers, all painted here when the game starts.
import * as T from '../vendor/three.js';
import { rnd, pick } from './dice.js';

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c, colour = true) => { const t = new T.CanvasTexture(c); if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// All the shop signs on one sheet, each a painted tin board that's been out in the weather
const SIGNS = [];
export const signs = (list) => {
  const [c, g] = canvas(2048, 2048), rows = 16, H = 128, W = 1024; g.fillStyle = '#222'; g.fillRect(0, 0, 2048, 2048);
  list.forEach(([id, text, bg, fg, font = '600'], i) => {
    const x = (i % 2) * W, y = Math.floor(i / 2) * H; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = bg; g.fillRect(x, y, W, H); const q = g.createLinearGradient(0, y, 0, y + H); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.20)'); g.fillStyle = q; g.fillRect(x, y, W, H); if (font !== 'hand') { g.strokeStyle = fg; g.globalAlpha = 0.75; g.lineWidth = 4; g.strokeRect(x + 12, y + 10, W - 24, H - 20); g.globalAlpha = 1; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 92; const f = () => (g.font = font === 'hand' ? `${s}px Neucha` : `${font} ${s}px Oswald`); f(); while (g.measureText(text).width > W - 84) { s -= 3; f(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(text, x + W / 2 + 3, y + H / 2 + 8); g.fillStyle = fg; g.fillText(text, x + W / 2, y + H / 2 + 5);
    for (let k = 0; k < 26; k++) { const a = rnd(), X = x + rnd(W), Y = y + (a < 0.5 ? rnd(8) : rnd(H)), l = rnd(14, 90), d = g.createLinearGradient(0, Y, 0, Y + l); d.addColorStop(0, `rgba(58,34,18,${rnd(0.1, 0.42)})`); d.addColorStop(1, 'rgba(58,34,18,0)'); g.fillStyle = d; g.fillRect(X, Y, rnd(1.5, 6), l); } for (let k = 0; k < 90; k++) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${rnd(0.16)})` : `rgba(210,200,180,${rnd(0.2)})`; const r = rnd(1, 7); g.beginPath(); g.ellipse(x + rnd(W), y + rnd(H), r * rnd(1, 3), r, 0, 0, 7); g.fill(); } g.restore(); void rows;
    SIGNS[id] = [(x + 3) / 2048, 1 - (y + H - 3) / 2048, (x + W - 3) / 2048, 1 - (y + 3) / 2048];
  });
  return texture(c);
};
export const signAt = (id) => SIGNS[id] || [0, 0, 1, 1];
// White paint on nothing: what gets written on walls and garage doors
export const WALLS = ['ЦОЙ ЖИВ', 'МАША, Я ТЕБЯ ЛЮБЛЮ', 'КОЛЯ ДУРАК', 'СПАРТАК', 'УРАЛМАШ РУЛИТ', 'ПАНКИ ХОЙ', 'МАШИНЫ НЕ СТАВИТЬ', 'ВИТЯ + ОЛЯ'];
export const stencils = () => {
  const [c, g] = canvas(1024, 1024); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; WALLS.forEach((t, i) => { const x = (i % 2) * 512 + 256, y = Math.floor(i / 2) * 128 + 66; let s = 78; do { g.font = `${s}px Neucha`; s -= 3; } while (g.measureText(t).width > 470); g.save(); g.translate(x, y); g.rotate(rnd(-0.05, 0.05)); g.fillText(t, 0, 0); g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(t, 0, 0); g.restore(); });
  for (let d = 0; d < 10; d++) { g.font = '600 112px Oswald'; g.fillText(String(d), (d % 5) * 128 + 64, 512 + Math.floor(d / 5) * 128 + 72); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.6)})`; g.fillRect(rnd(1024), rnd(1024), rnd(1, 5), rnd(1, 5)); } return texture(c, false);
};
// A soft round blob, for smoke, lamplight and snow
export const blob = () => { const [c, g] = canvas(64, 64), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return texture(c); };
// The glow round a street lamp: bright in the middle, and mostly not there
export const glow = () => { const [c, g] = canvas(128, 128), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const t = i / 12; q.addColorStop(t, `rgba(255,255,255,${(Math.exp(-t * 7) * 0.8 + 0.10 * (1 - t) ** 2 * (1 - t)).toFixed(4)})`); } g.fillStyle = q; g.fillRect(0, 0, 128, 128); return texture(c); };
// Birch leaves and spruce needles, seen against nothing
export const leaves = () => { const [c, g] = canvas(256, 256); for (let i = 0; i < 150; i++) { const a = rnd(6.28), r = Math.sqrt(rnd()) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = rnd(7, 12), v = Math.floor(rnd(130, 255)); g.save(); g.translate(x, y); g.rotate(rnd(6.28)); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(0, -s * 1.2); g.quadraticCurveTo(s * 1.05, -s * 0.1, 0, s); g.quadraticCurveTo(-s * 1.05, -s * 0.1, 0, -s * 1.2); g.fill(); g.strokeStyle = 'rgba(60,60,60,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); g.restore(); } return texture(c); };
export const needles = () => { const [c, g] = canvas(256, 256); g.lineCap = 'round'; const twig = (x, y, a, l, k) => { const n = Math.floor(l / 2.2); g.strokeStyle = '#6a5040'; g.lineWidth = k ? 1.6 : 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); for (let i = 0; i < n; i++) { const t = i / n, X = x + Math.cos(a) * l * t, Y = y + Math.sin(a) * l * t; for (const s of [-1, 1]) { const b = a + s * rnd(0.5, 1), q = rnd(7, 12) * (1 - t * 0.35), v = Math.floor(rnd(110, 250)); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(b) * q, Y + Math.sin(b) * q); g.stroke(); } } }; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) twig(8 + i * 24, 128, s * rnd(0.55, 0.85), 88 - i * 6.5, 1); twig(4, 128, 0, 246, 0); return texture(c); };
void pick;

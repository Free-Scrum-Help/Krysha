// A photograph of somebody, for the menu: stood against a wall, looking at the camera, the way they do it at the militsiya
import * as T from '../vendor/three.js';
import { Person, has } from './people.js';
let G; export const init = (g) => (G = g); const kept = {}, W = 208, H = 256;
export const face = (look) => {
  if (kept[look]) return kept[look]; const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H; cv.className = 'face'; const r = G.look.r, sc = new T.Scene(), c = new T.PerspectiveCamera(17, W / H, 0.1, 20), rt = new T.WebGLRenderTarget(W, H), p = new Person(sc, look); p.pose = 'arms'; for (let i = 0; i < 40; i++) p.animate(0.03);
  sc.add(new T.HemisphereLight('#EEF2FF', '#4A4038', 1.5)); const l = new T.DirectionalLight('#FFF1DC', 3.2); l.position.set(-1.6, 2.6, 3.4); sc.add(l); const tall = p.tall || 1; c.position.set(0.16, 1.64 * tall, 2.5); c.lookAt(0, 1.6 * tall, 0); const was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; r.setRenderTarget(rt); r.setClearColor('#000', 0); r.clear(); r.render(sc, c); const px = new Uint8Array(W * H * 4); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; rt.dispose(); p.remove();
  const d = g.createImageData(W, H), out = d.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4, open = 1 / Math.max(0.06, 1 - Math.max(px[a], px[a + 1], px[a + 2]) / 255), back = 74 + 26 * (1 - y / H) - 20 * Math.hypot(x / W - 0.5, y / H - 0.45), on = px[a + 3] > 127; for (let k = 0; k < 3; k++) out[b + k] = on ? Math.min(255, Math.pow(Math.min(1, (px[a + k] / 255) * open * 0.92), 1 / 2.1) * 255) : back * [1, 0.97, 0.9][k]; out[b + 3] = 255; }
  g.putImageData(d, 0, 0); if (has(look)) kept[look] = cv; return cv;
};

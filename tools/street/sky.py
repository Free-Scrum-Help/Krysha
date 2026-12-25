import bpy, numpy as np, cv2, sys
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/k/st/out'
def exr(f):
    im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, :3].copy()
rng = np.random.default_rng(7)
def noise(w, h, cell, wrap=True):
    gw, gh = max(2, round(w / cell)), max(2, round(h / cell)); g = rng.random((gh + 3, gw)).astype(np.float32); g = np.concatenate([g, g[:, :3]], 1); x = np.arange(w) * gw / w; y = np.arange(h) * gh / h; return cv2.remap(cv2.GaussianBlur(g, (0, 0), .5), np.tile((x + .5).astype(np.float32), (h, 1)), np.tile((y + .5).astype(np.float32)[:, None], (1, w)), cv2.INTER_CUBIC)
def clouds(w, h, seed, stretch=1.0):
    """Cloud detail as it lies on a flat ceiling seen from the ground"""
    global rng; rng = np.random.default_rng(seed); n = 2048; t = np.zeros((n, n), np.float32); amp = 1; c = 400
    for _ in range(8): t += amp * (noise(n, n, c) - .5); amp *= .58; c /= 2
    v, u = np.mgrid[0:h, 0:w].astype(np.float32); el = (1 - (v + .5) / h) * np.pi / 2; az = u / w * 2 * np.pi; r = np.minimum(1 / np.tan(np.maximum(el, .03)), 14) * 190 * stretch; X = n/2 + r * np.sin(az); Y = n/2 + r * np.cos(az); d = cv2.remap(t, X % n, Y % n, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); return d * np.clip(el * 4, 0, 1)
def bake(a, name, w=2048, h=512, detail=.25, seed=3, mask=None):
    up = np.maximum(np.nan_to_num(a[:128]), 1e-3)
    if mask is not None:
        m = mask; L = np.log(up + 1e-4); lo, hi = L.min(), L.max(); q = ((L - lo) / (hi - lo) * 255).astype(np.uint8); pad = 64; q2 = np.concatenate([q[:, -pad:], q, q[:, :pad]], 1); m2 = np.concatenate([m[:, -pad:], m, m[:, :pad]], 1); q2 = cv2.inpaint(q2, m2, 6, cv2.INPAINT_TELEA)[:, pad:-pad]; f = np.exp(q2.astype(np.float32) / 255 * (hi - lo) + lo); sm = cv2.GaussianBlur(np.concatenate([f] * 3, 1), (0, 0), 9)[:, 512:1024]; k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 3)[..., None]; up = up * (1 - k) + (sm * .75 + f * .25) * k
    b = cv2.resize(np.concatenate([up] * 3, 1), (w * 3, h), interpolation=cv2.INTER_CUBIC)[:, w:2*w]; b = np.maximum(cv2.GaussianBlur(b, (0, 0), 2.2), 1e-4); d = clouds(w, h, seed); d = d / (d.std() + 1e-6); b = b * np.exp(np.clip(d, -2.5, 2.5) * detail)[..., None]
    top = float(np.percentile(b, 99.8)); e = np.clip(b / top, 0, 1) ** (1/2.2); e = e + (rng.random(e.shape) - .5) / 255; Image.fromarray((np.clip(e, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{name}.webp', quality=93, method=6); print(name, 'white =', round(top, 3), 'mean', np.round(b.mean((0, 1)), 3)); return e
city = exr('/tmp/k/sky/city.exr'); L = city[:128].mean(2); base = cv2.GaussianBlur(np.concatenate([L] * 3, 1), (0, 0), 25)[:, 512:1024]
v, u = np.mgrid[0:128, 0:512]; dark = (city[:128, :, 2] < .62 * np.median(L[40:80])) ; blue = city[:128, :, 2] / (city[:128, :, 0] + 1e-4)
m = (dark & (v > 30)).astype(np.uint8); m = cv2.dilate(m, np.ones((5, 5), np.uint8)); 
for x in range(512):   # everything below the top of a tower goes too
    r = np.nonzero(m[34:, x])[0]
    if len(r): m[34 + r[0]:, x] = 1
m[112:] = 1; m = cv2.dilate(m, np.ones((5, 7), np.uint8)) * 255
A = bake(city, 'sky-day', detail=.13, seed=3, mask=m)
ven = exr('/tmp/k/sky/venice.exr'); mv = np.zeros((128, 512), np.uint8); mv[118:] = 255; mv[96:, :215] = 255; mv[104:, 430:] = 255
B = bake(ven, 'sky-dusk', detail=.07, seed=11, mask=mv)
Image.fromarray((np.vstack([A, B]) * 255).clip(0, 255).astype(np.uint8)).save('/tmp/k/st/skies.png')

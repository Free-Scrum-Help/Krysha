"""Public-domain scans (ambientCG, through OSM2World's default style) made ready for the web"""
import sys, os, glob, numpy as np, cv2
from PIL import Image
S = '/tmp/k/src_OSM2World-default-style/textures/cc0textures/'; OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/krysha/street/data'
def get(n, k):
    a = np.asarray(Image.open(glob.glob(f'{S}{n}/{n}_{k}.*')[0]).convert('RGB')).astype(np.float32) / 255; return a
def put(a, name, size, q=85):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((size, size), Image.LANCZOS) if im.size[0] != size else im; f = f'{OUT}/{name}.webp'; im.save(f, quality=q, method=6, alpha_quality=55); return os.path.getsize(f) // 1024
def flat(a, k=.7, s=180):   # take out the big light and dark areas that give the repeat away
    L = a.mean(2); w = np.pad(L, 512, mode='wrap'); lo = cv2.GaussianBlur(w, (0, 0), s)[512:-512, 512:-512]; return a * (1 - k + k * L.mean() / lo)[..., None]
def make(name, src, size=1024, tint=(1, 1, 1), gain=1, sat=1, rough=(1, 0), bump=1, contrast=1, even=.7):
    c = flat(get(src, 'Color'), even); m = c.mean((0, 1)); c = (c - m) * contrast + m; g = c.mean(2, keepdims=True); c = (g + (c - g) * sat) * np.array(tint) * gain; o = get(src, 'ORM'); r = np.clip(o[..., 1] * rough[0] + rough[1], .05, 1); n = get(src, 'Normal'); n = np.dstack([(n[..., :2] - .5) * bump + .5, n[..., 2]]); print(name, src, 'mean', np.round(c.mean((0, 1)), 2), 'rough', round(float(r.mean()), 2), put(np.dstack([c, r]), name + '-c', size, 72), 'KB', put(n, name + '-n', size, 78), 'KB')
make('asphalt', 'Asphalt003', 1024, gain=.95, sat=.7, contrast=1.7, bump=1.3)
make('asphalt2', 'Asphalt010', 1024, tint=(1.04, 1, .96), gain=1.05, sat=.5, contrast=1.8, bump=1.2)
make('mud', 'Ground003', 1024, tint=(1.02, .88, .8), gain=.62, sat=.42, contrast=1.1, bump=1.4)
make('snow', 'Snow006', 1024, tint=(.98, 1, 1.03), gain=1.16, contrast=1.3, bump=1.8)
make('concrete', 'Concrete034', 1024, tint=(1.0, .975, .93), gain=.92, contrast=1.25, bump=1.3)
make('metal', 'Metal002', 1024, contrast=1.3, sat=.3)

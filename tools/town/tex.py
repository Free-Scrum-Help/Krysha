"""Public-domain scans (ambientCG, through OSM2World's default style) made ready for the town. One picture for colour, one for bumps with roughness in the blue."""
import sys, os, glob, numpy as np, cv2
from PIL import Image
S = '/tmp/k/src_OSM2World-default-style/textures/cc0textures/'; OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/krysha/models'; N = 1024
def get(n, k):
    a = np.asarray(Image.open(glob.glob(f'{S}{n}/{n}_{k}.*')[0]).convert('RGB')).astype(np.float32) / 255; h, w = a.shape[:2]; return np.concatenate([a] * (w // h), 0) if h < w else np.concatenate([a] * (h // w), 1) if w < h else a
def put(a, name, q): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((N, N), Image.LANCZOS) if im.size[0] != N else im; f = f'{OUT}/{name}.webp'; im.save(f, quality=q, method=6); return os.path.getsize(f) // 1024
def flat(a, k, s=180):   # take out the big light and dark areas that give the repeat away
    L = a.mean(2); w = np.pad(L, 512, mode='wrap'); lo = cv2.GaussianBlur(w, (0, 0), s)[512:-512, 512:-512]; return a * (1 - k + k * L.mean() / lo)[..., None]
def save(name, c, n, r, bump=1, q=76): n = np.dstack([(n[..., :2] - .5) * bump + .5, np.clip(r, .03, 1)]); print(f'{name:9} mean', np.round((c ** 2.2).mean((0, 1)), 3), 'rough', round(float(r.mean()), 2), put(c, f's-{name}', q), '+', put(n, f's-{name}-n', 80), 'KB')
def make(name, src, mean, sat=1, rough=(1, 0), bump=1, contrast=1, even=.7, q=76):
    """`mean` is the average brightness it should end up with, so colours in the game mean what they say"""
    c = flat(get(src, 'Color'), even); g = c.mean(2, keepdims=True); c = g + (c - g) * sat; m = c.mean((0, 1)); c = (c - m) * contrast + m; c = np.clip(c, .01, 1); mean = np.broadcast_to(np.array(mean, float), 3)
    for _ in range(4): c = np.clip(c * (mean / (c ** 2.2).mean((0, 1))) ** (1 / 2.2), 0, 1)
    save(name, c, get(src, 'Normal'), get(src, 'ORM')[..., 1] * rough[0] + rough[1], bump, q)
if __name__ == '__main__':
    # surfaces that get tinted sit at a middling grey; the rest keep their own colour
    make('concrete', 'Concrete034', .40, sat=.5, contrast=1.7, bump=1.5)
    make('plaster', 'Plaster002', .40, sat=.4, contrast=1.8, bump=1.5)
    make('metal', 'Metal002', .40, sat=.3, contrast=1.3)
    make('wood', 'Wood026', .40, sat=.25, contrast=1.35, bump=1.6)
    make('planks', 'WoodSiding008', .40, sat=.25, contrast=1.2, bump=1.4)
    make('tile', 'Tiles036', .40, sat=0, contrast=1.1)
    make('snow', 'Snow006', (.62, .655, .71), contrast=1.3, bump=1.8, q=70)
    make('asphalt', 'Asphalt003', (.105, .105, .108), sat=.6, contrast=1.9, bump=1.4)
    make('tar', 'Asphalt010', (.062, .061, .060), sat=.4, contrast=1.8, bump=1.2)
    make('earth', 'Ground003', (.075, .060, .044), sat=.42, contrast=1.15, bump=1.4, q=70)
    make('grass', 'Ground003', (.075, .090, .030), sat=.95, contrast=1.1, bump=1.4, q=70)
    make('gravel', 'Gravel004', (.20, .185, .165), sat=.7, contrast=1.1, bump=1.3, q=66)
    make('cobble', 'PavingStones016', (.16, .155, .15), sat=.45, contrast=1.15, bump=1.4, q=70)
    make('leaves', 'Ground042', (.10, .058, .024), sat=.9, bump=1.2, q=68)
    # brick: the bricks can be tinted, the mortar stays grey
    c, n, o = get('Bricks029', 'Color'), get('Bricks029', 'Normal'), get('Bricks029', 'ORM'); red = np.clip((c[..., 0] - c[..., 2]) / .35, 0, 1); red = cv2.GaussianBlur(red, (0, 0), 1.2); L = flat(c, .6).mean(2); br = L / L[red > .8].mean(); g = np.clip(br, 0, 2) * .40 ** (1 / 2.2); mo = np.clip(.80 + (L / L.mean() - 1) * .8, 0, 1) * .62; a = g * red + mo * (1 - red); save('brick', np.dstack([a, a, a]), n, np.clip(o[..., 1] * .4 + .55, 0, 1), 1.5)
    # paving: half-metre concrete slabs, four by four, no two quite alike
    R = np.random.default_rng(4); fit = lambda a: np.concatenate([a] * (2048 // a.shape[0]), 0); c, n = fit(flat(get('Concrete034', 'Color'), .7)).mean(2), fit(get('Concrete034', 'Normal')); M = 2048; k = M // 4; y, x = np.mgrid[0:M, 0:M].astype(np.float32); out = np.zeros((M, M), np.float32); nn = np.zeros((M, M, 3), np.float32); nn[..., 2] = 1; w = cv2.GaussianBlur(R.random((M, M)).astype(np.float32), (0, 0), 14); w = (w - w.mean()) / w.std() * 2.2; ro = np.full((M, M), .86, np.float32)
    for i in range(4):
        for j in range(4):
            s = np.s_[j * k:(j + 1) * k, i * k:(i + 1) * k]; a = np.roll(c, tuple(R.integers(0, M, 2)), (0, 1))[s]; b = np.roll(n, tuple(R.integers(0, M, 2)), (0, 1))[s]; q = np.minimum.reduce([x[s] - i * k, (i + 1) * k - 1 - x[s], y[s] - j * k, (j + 1) * k - 1 - y[s]]) + w[s] * .8; e = np.clip((q - 4) / 7, 0, 1); t = R.uniform(.95, 1.05); out[s] = ((a / c.mean() - 1) * 1.9 + 1) * t * (.30 + .70 * e); tl = R.uniform(-.035, .035, 2); gx, gy = np.gradient(e, axis=1) * 5, np.gradient(e, axis=0) * 5; nn[s] = np.dstack([(b[..., 0] - .5) * 2.4 - gx + tl[0], (b[..., 1] - .5) * 2.4 + gy + tl[1], np.ones_like(e)]); ro[s] = .80 + .14 * (1 - e)
            if R.random() < .45:   # a crack across it
                p = np.array([R.uniform(0, k), 0]); d = np.array([R.uniform(-.5, .5), 1.]); pts = [p]
                while pts[-1][1] < k: d[0] += R.normal(0, .35); d[0] = np.clip(d[0], -1.2, 1.2); pts.append(pts[-1] + d * 18)
                m = np.zeros((k, k), np.uint8); cv2.polylines(m, [np.array(pts).astype(np.int32)], False, 255, 3, cv2.LINE_AA); out[s] *= 1 - .6 * m / 255.
    nn /= np.linalg.norm(nn, axis=2, keepdims=True); out = np.clip(out, .02, 2) * (.21 ** (1 / 2.2)); save('slab', np.dstack([out, out * .985, out * .955]), nn * .5 + .5, ro)

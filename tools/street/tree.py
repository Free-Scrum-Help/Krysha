"""Bare winter birches, three of them, and their bark"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from build import *; from pack import *; from PIL import Image; import street as S
OUT = '/home/claude/krysha/street/data'; arr, meta = {}, dict(parts={})
def grow(seed, height, thin=False):
    R = np.random.default_rng(seed); B = Build(); u = lambda a, b: R.uniform(a, b); unit = lambda v: v / (np.linalg.norm(v) + 1e-9)
    def limb(p, d, L, r, level, n):
        path, rad = [np.array(p)], [r]; d = unit(np.array(d)); droop = [0, .02, -.02, -.22, -.55][level]; wob = [.05, .16, .22, .20, .14][level]
        for i in range(n): d = unit(d + R.normal(0, wob, 3) * [1, 1, .5] + np.array([0, 0, droop + (.10 if level == 1 else 0)])); path.append(path[-1] + d * L / n); rad.append(max(r * (1 - (i + 1) / n * [.72, .80, .85, .85, .7][level]), .0016))
        path, rad = np.array(path), np.array(rad); white = [1, .95, .45, .0, 0][level]; c = np.array([[*(np.array([.80, .78, .74]) * white + np.array([.085, .055, .045]) * (1 - white)), 1 if white > .4 else 0]] * len(path)); 
        if level == 0: c[0, :3] = [.12, .10, .09]; c[1, :3] = [.42, .40, .37]
        if level == 1: f = np.linspace(1, .15, len(path))[:, None]; c[:, :3] = c[:, :3] * f + np.array([.085, .055, .045]) * (1 - f)
        B.tube('tree', path, rad, c, [8, 5, 3, 3, 3][level], vs=.5); return path, rad
    path, rad = limb((0, 0, -.1), (u(-.05, .05), u(-.05, .05), 1), height, height * .0145, 0, 14)
    def spawn(path, rad, level, count, lo):
        for _ in range(count):
            t = u(lo, .99) * (len(path) - 1); i = int(min(t, len(path) - 2)); p = path[i] + (path[i + 1] - path[i]) * (t - i); d = unit(path[i + 1] - path[i]); a = u(0, 6.28); ref = unit(np.cross(d, [np.cos(a), np.sin(a), .3])); r0 = rad[i]; k = 1 - (t / (len(path) - 1))
            if level == 1: q, r = limb(p, d * .55 + ref * .85, height * (.13 + .26 * k) * u(.75, 1.2), r0 * u(.35, .55), 1, 6); spawn(q, r, 2, int(4 + 4 * k), .2)
            elif level == 2: q, r = limb(p, d * .6 + ref * .8, u(.5, 1.25) * (1.5 if thin else 1), max(r0 * .5, .0055) * (1.4 if thin else 1), 2, 4); spawn(q, r, 3, 3, .15)
            elif thin: continue
            elif level == 3: q, r = limb(p, d * .6 + ref * .7, u(.5, 1.1), .0048, 3, 3); spawn(q, r, 4, 1, .3)
            else: limb(p, d * .5 + ref * .5, u(.35, .8), .003, 4, 2)
    spawn(path, rad, 1, 20, .24); return B.done()['tree']
for i, (s, h, th) in enumerate(((3, 11.5, False), (8, 9.5, False), (21, 13., False), (5, 12., True))):
    d = grow(s, h, th); P, N = np.column_stack([d['pos'][:, 0], d['pos'][:, 2], -d['pos'][:, 1]]), np.column_stack([d['nor'][:, 0], d['nor'][:, 2], -d['nor'][:, 1]]); q, lo, sz = q16(P); k = f't{i}'; arr[k + '.pos'] = np.column_stack([q, np.zeros(len(P), np.uint16)]); arr[k + '.nor'] = n8(N); arr[k + '.tri'] = d['tri'].astype(np.uint32 if len(P) > 65535 else np.uint16); arr[k + '.col'] = np.round(np.clip(d['col'], 0, 1) ** (1/2.2) * 255).astype(np.uint8); uv = d['uv']; us = uv.max(0); arr[k + '.uv'] = np.round(uv / us * 65535).astype(np.uint16); meta['parts'][k] = dict(lo=lo, size=sz, ulo=[0, 0], us=us.tolist()); print(k, len(P), len(d['tri']))
print(pack(f'{OUT}/trees.bin', meta, arr) // 1024, 'KB')
W, H = 256, 512; X, Y = np.meshgrid(np.arange(W) / W * 6, np.arange(H) / H * 12); per = lambda c, sd: (lambda a: a)(np.sin(X / 6 * 2 * np.pi * c + 5 * S.noise2(X * 0, Y, 1.1, sd)) * .5 + .5); n = S.fbm(X, Y * 1.0, 1.4, 3); b = np.ones((H, W)) * (.90 + .12 * (n - .5)); R = np.random.default_rng(4)
for _ in range(120): cx, cy, w, h = R.uniform(0, 6), R.uniform(0, 12), R.uniform(.15, 1.0), R.uniform(.02, .06); dx = np.abs((X - cx + 3) % 6 - 3); b *= 1 - .65 * np.clip(1.4 - np.maximum(dx / w, np.abs(Y - cy) / h) ** 2, 0, 1)
for _ in range(9): cx, cy, w = R.uniform(0, 6), R.uniform(0, 12), R.uniform(.4, 1.1); dx = np.abs((X - cx + 3) % 6 - 3); b *= 1 - .88 * np.clip(1.3 - (dx / w) ** 2 - ((Y - cy + dx * .4) / (w * .45)) ** 2 + (S.fbm(X, Y, .3, 8) - .5), 0, 1)
Image.fromarray((np.clip(np.dstack([b, b * .985, b * .95]), 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/bark.webp', quality=82)

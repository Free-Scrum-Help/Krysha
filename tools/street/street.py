"""Models one street in a made-up Russian factory town, January 1992, in a thaw."""
import sys, os, json; sys.path.insert(0, os.path.dirname(__file__)); from build import *; import cv2
R = np.random.default_rng(1992); rnd = lambda a, b=None: float(R.uniform(0, a) if b is None else R.uniform(a, b)); pick = lambda l: l[int(R.integers(len(l)))]; hx = hexc
X0, X1, Y0, Y1 = -60, 60, -15, 17                       # the ground you can see close up
BAY, FL, ZB = 3.2, 2.7, .8; HX0 = -38.4; NB = 21; HX1 = HX0 + NB * BAY; HY = 17.; HT = ZB + 5 * FL; KX, KY = 8., -7.6
LMW = 2048; GPX = 16.; FPX = 28.                       # baked light: dots to a metre on the ground and on the house
LM = dict(ground=(8, 8, GPX), front=(8, 8 + int(32 * GPX) + 16, FPX))
def glm(x, y): return np.stack([(LM['ground'][0] + (np.asarray(x) - X0) * GPX) / LMW, (LM['ground'][1] + (np.asarray(y) - Y0) * GPX) / LMW], -1)
FL0 = (LM['front'][0], LM['front'][1]); GAB = (FL0[0], FL0[1] + int(15.2 * FPX) + 16)
# ── noise ──
def noise2(x, y, cell, seed):
    g = np.random.default_rng(seed).random((257, 257)); u = np.asarray(x) / cell + 1000; v = np.asarray(y) / cell + 1000; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); q = lambda p, r: g[(j + r) % 257, (i + p) % 257]; return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b
def fbm(x, y, cell, seed, o=4):
    s, t, a = 0., 0., 1.
    for k in range(o): s = s + a * noise2(x, y, cell / 2 ** k, seed + k); t += a; a *= .5
    return s / t
smooth = lambda a, b, x: np.clip((np.asarray(x) - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((np.asarray(x) - a) / (b - a), 0, 1))
ENT = [HX0 + (s * 7 + 3.5) * BAY for s in range(3)]      # the three front doors
TREES = [(-41, 9.6), (-33.5, 10.8), (-20.5, 9.2), (-9.5, 10.9), (3.5, 9.4), (14, 10.7), (24.5, 9.3), (36, 10.4), (-27, -11.8), (-6.5, -12.2), (18.5, -11.6), (33, -12.4), (46, 9), (-49, -11)]
HOLES = [(-21, 1.9, 1.3, .055), (-19.2, 2.6, .7, .04), (4.5, -1.5, 1.5, .06), (15.5, 2.2, 1.1, .05), (-34, -2.4, 1.4, .055), (29, -.6, 1.2, .05), (-6, -2.9, .9, .04), (41, 1.6, 1.6, .06), (-46, 1.2, 1.3, .05), (10.5, -6.1, .8, .035), (-14.6, 14.6, 1.6, .05), (12.4, 14.9, 1.4, .05), (-2.5, 5.7, 1.1, .03), (22, -5.6, 1.2, .035)]
def ground(x, y):
    """-> height, and how much snow, wet, mud and patching there is"""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); ay = np.abs(y); road = ay < 4.07; n1 = fbm(x, y, 7, 1); n2 = fbm(x, y, 2.2, 9); n3 = fbm(x, y, .7, 21, 3); z = np.where(road, .055 * (1 - (ay / 4) ** 2) + (n1 - .5) * .05 - .012, .14); dip = np.zeros_like(x)
    wx, wy = x + (fbm(x, y, 1.3, 131, 3) - .5) * 1.5, y + (fbm(x, y, 1.1, 137, 3) - .5) * 1.1
    for (hx_, hy_, r, d) in HOLES: q = np.hypot((wx - hx_) * .70, wy - hy_) / (r * (.55 + .9 * n2)); dip = np.maximum(dip, d * (1 - smooth(.30, 1, q)))
    verge = ((y > 7.1) & (y < 13.0)) | (y < -7.3); pad = (np.abs(x - KX) < 3.2) & (y < -6) & (y > -10.4); path = np.zeros_like(x, bool)
    for e in ENT: path |= (np.abs(x - e - .8 * np.sin(y * .7 + e)) < .85) & (y > 7) & (y < 13.2)      # trodden ways across the grass
    soft_v = np.where(y > 0, smooth(7.0, 7.35, y + (n3 - .5) * .3) * (1 - smooth(12.75, 13.05, y + (n3 - .5) * .3)), smooth(7.2, 7.6, -y + (n3 - .5) * .3)); pd = np.maximum(smooth(3.6, 3.1, np.abs(x - KX)) * smooth(10.9, 10.3, -y), 0); soft_v = soft_v * (1 - np.where(y < 0, pd, 0)); mud = soft_v; z = z - dip + np.where(road, 0, (n1 - .5) * .035 + (n2 - .5) * .02) + mud * (n2 - .45) * .10
    edge_ = ay + (fbm(x, y, 1.5, 143, 3) - .5) * .55; bank = np.where(ay > 4.0, np.exp(-((edge_ - 4.98) / .40) ** 2), 0) * smooth(.38, .62, fbm(x, y * .3, 4.5, 44)) * (.72 + .56 * n3) ; gap = np.ones_like(x)
    for e in [*ENT, KX, KX - 1.6, KX + 1.6, -30, 12.5, 27]: gap = np.minimum(gap, smooth(.9, 2.2, np.abs(x - e)))
    bank = bank * gap; drift = mud * smooth(.40, .56, fbm(x, y, 5.5, 71) * .75 + n2 * .25); 
    for tx, ty in TREES: drift = drift * smooth(.35, 1.3, np.hypot(x - tx, y - ty) + (n3 - .5) * .5)
    drift = drift * np.where(path, .12, 1) * (1 - np.where(y < 0, pd, 0) * .95); wallside = np.where(y > 15.6, smooth(15.7, 16.7, y) * smooth(.5, .7, fbm(x, y, 3, 88)) , 0); fenceside = np.where(y < -13.2, smooth(13.2, 14.2, -y), 0); slush = np.where(road, smooth(3.35, 3.95, ay) * smooth(.5, .68, fbm(x, y, 2.4, 53)), 0) * .55
    snow = np.clip(np.maximum.reduce([bank * 1.15, drift, wallside * .9, fenceside * .9, slush]), 0, 1); z = z + bank * (.20 + .24 * n2 + (fbm(x, y, .9, 151, 2) - .5) * .16) + drift * (.05 + .10 * n2 + (n3 - .5) * .05) + wallside * .10 + fenceside * .16
    level = np.where(road, .004 + .012 * smooth(3.0, 3.9, ay), np.where(mud > .5, .118, .128)) + (n1 - .5) * .012; deep = (level - (z - snow * .2)); puddle = smooth(-.012, .010, deep) * (1 - smooth(.25, .5, snow)); track = np.where(road, np.exp(-((ay - 1.15) / .28) ** 2) + np.exp(-((ay - 2.65) / .28) ** 2), 0); damp = np.clip(.66 + (n1 - .5) * 1.5 + (n2 - .5) * .5 + snow * .4 + track * .22, 0, 1); wet = np.clip(np.maximum(puddle, damp * .55), 0, 1)
    patch = np.where(road, smooth(.55, .58, noise2(np.floor((x + (n3 - .5) * .22) / 5.5) * 5.5 + 3, np.floor((y + 4 + (n3 - .5) * .22) / 4) * 4, 1.7, 5)) , 0); return dict(z=z, snow=snow, wet=wet, mud=mud, patch=patch, puddle=puddle)
B = Build(); P = 'paint'; WHITE = hx('#D8D3C5', .35); rail = [hx(c, .4) for c in ('#5E7F8E', '#7D9A7A', '#A9A27F', '#8C5A4A', '#6F7F9A', '#B7AFA0', '#8FA7A5')]
# ── ground meshes: road, north side, south side ──
def field(k, xs, ys):
    X, Y = np.meshgrid(xs, ys); g = ground(X, Y); Z = g['z']; e = .05; zx = (ground(X + e, Y)['z'] - ground(X - e, Y)['z']) / (2 * e); zy = (ground(X, np.clip(Y + e, ys[0], ys[-1]))['z'] - ground(X, np.clip(Y - e, ys[0], ys[-1]))['z']) / (2 * e); N = np.stack([-zx, -zy, np.ones_like(Z)], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]; n, m = len(xs), len(ys); a = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)).ravel(); T = np.concatenate([np.stack([a, a + 1, a + n + 1], 1), np.stack([a, a + n + 1, a + n], 1)]); B.add(k, np.stack([X, Y, Z], -1).reshape(-1, 3), N, T, [0, 0, 0, 0], np.stack([X, Y], -1).reshape(-1, 2), glm(X, Y).reshape(-1, 2))
xs, xf = np.arange(X0, X1 + .01, .5), np.arange(X0, X1 + .01, .2); field('ground', xs, np.linspace(-4.02, 4.02, 19)); near_ = np.arange(4.14, 6.32, .145); field('ground', xf, near_); field('ground', xf, -near_[::-1]); field('ground', xs, np.r_[near_[-1], np.arange(6.6, Y1 + .01, .42), Y1 + .3]); field('ground', xs, -np.r_[near_[-1], np.arange(6.6, 15.01, .42)][::-1])
for s in (1, -1):
    x = X0
    while x < X1: l = 1.0; sink = rnd(-.02, .012); B.box('conc', (x + l / 2, s * 4.085, .065 + sink), (l - .012, .15, .20), hx(pick(['#8F8C86', '#85827C', '#99958D']), .1), turn=rnd(-.012, .012), faces='xXyYZ'); x += l
# ── the block of flats ──
kinds = ['W', 'B', 'W', 'S', 'W', 'B', 'W'] * 3; holes, glass = [], []; seen = []
def pane(x0, x1, z0, z1, y, tile, lit, tone, flip=False):   # one sheet of old glass with a painted room behind it
    u0, v0 = (tile % 4) / 4, 1 - (tile // 4 + 1) / 4; e = .004; U0, U1 = (u0 + .25 - e, u0 + e) if flip else (u0 + e, u0 + .25 - e); B.quad('glass', (x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), [lit, tone, rnd(1), 0], [[U0, v0 + e], [U1, v0 + e], [U1, v0 + .25 - e], [U0, v0 + .25 - e]], (0, -1, 0))
def bar(x0, x1, z0, z1, y, t, col=WHITE): B.box(P, ((x0 + x1) / 2, y, (z0 + z1) / 2), (abs(x1 - x0), t, abs(z1 - z0)), col, faces='xXyzZ')
def casement(x0, x1, z0, z1, y, split=(.62,), vent=True, col=WHITE):
    f = .055; bar(x0, x1, z0, z0 + f, y, .07, col); bar(x0, x1, z1 - f, z1, y, .07, col); bar(x0, x0 + f, z0, z1, y, .07, col); bar(x1 - f, x1, z0, z1, y, .07, col); w = x1 - x0
    for s in split: bar(x0 + w * s - .05, x0 + w * s + .05, z0 + f, z1 - f, y - .005, .08, col)
    e = [0, *split, 1]; 
    for a, b in zip(e, e[1:]):
        l, r = x0 + w * a + .05, x0 + w * b - .05; q = .035; bar(l, l + q, z0 + f, z1 - f, y - .02, .05, col); bar(r - q, r, z0 + f, z1 - f, y - .02, .05, col); bar(l, r, z0 + f, z0 + f + q, y - .02, .05, col); bar(l, r, z1 - f - q, z1 - f, y - .02, .05, col)
    if vent: l, r = x0 + w * e[-2] + .05, x1 - .05; h = z0 + (z1 - z0) * .66; bar(l, r, h - .025, h + .025, y - .025, .06, col)
def reveal(x0, x1, z0, z1, d=.13, sill=True):
    c = hx('#A8A296', 0); y = HY; B.quad('conc', (x0, y, z0), (x0, y + d, z0), (x0, y + d, z1), (x0, y, z1), c); B.quad('conc', (x1, y + d, z0), (x1, y, z0), (x1, y, z1), (x1, y + d, z1), c); B.quad('conc', (x0, y + d, z1), (x1, y + d, z1), (x1, y, z1), (x0, y, z1), c); B.quad('conc', (x0, y, z0), (x1, y, z0), (x1, y + d, z0), (x0, y + d, z0), c)
    if sill: B.box(P, ((x0 + x1) / 2, y - .015, z0 + .012), (x1 - x0 + .06, .20, .014), hx('#8E9298', .55), tilt=np.array([[1, 0, 0], [0, .985, .17], [0, -.17, .985]]))
def room(): return dict(lit=1 if R.random() < .42 else 0, tone=rnd(1), tile=int(R.integers(0, 12)), flip=R.random() < .5)
def snowcap(x0, x1, y0, y1, z, h, seed=0, k='snow'):
    nx, ny = max(3, int((x1 - x0) / .12)), max(3, int((y1 - y0) / .12)); X, Y = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(y0, y1, ny + 1)); e = np.minimum(np.minimum(X - x0, x1 - X) / .16, np.minimum(Y - y0, y1 - Y) / .16); f = lambda X, Y, e: h * np.clip(e, 0, 1) ** .45 * (.55 + .75 * noise2(X, Y, .5, 300 + seed)); Z = z + f(X, Y, e); gx = np.gradient(Z, axis=1) / np.gradient(X, axis=1); gy = np.gradient(Z, axis=0) / np.gradient(Y, axis=0); N = np.stack([-gx, -gy, np.ones_like(Z)], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]; n = nx + 1; a = (np.arange(ny)[:, None] * n + np.arange(nx)).ravel(); B.add(k, np.stack([X, Y, Z], -1).reshape(-1, 3), N, np.concatenate([np.stack([a, a + 1, a + n + 1], 1), np.stack([a, a + n + 1, a + n], 1)]), hx('#EEF1F5', 0))
def cloth(x0, x1, z, y, drop, col, seed):
    n, m = 10, 6; X, Z = np.meshgrid(np.linspace(x0, x1, n + 1), np.linspace(0, 1, m + 1)); Y = y + .035 * np.sin(X * 23 + seed) * Z + .02 * np.sin(X * 9 + seed * 2); zz = z - .02 * np.sin((X - x0) / (x1 - x0) * np.pi) - Z * drop; nrm = np.stack([-.035 * 23 * np.cos(X * 23 + seed) * Z * .6, -np.ones_like(X), 0 * X], -1).reshape(-1, 3); nrm /= np.linalg.norm(nrm, axis=1)[:, None]; k = n + 1; a = (np.arange(m)[:, None] * k + np.arange(n)).ravel(); B.add('cloth', np.stack([X, Y, zz], -1).reshape(-1, 3), nrm, np.concatenate([np.stack([a, a + k, a + k + 1], 1), np.stack([a, a + k + 1, a + 1], 1)]), col)
def balcony(bx, z, n):
    x0, x1 = bx + .1, bx + BAY - .1; d = .92; y = HY - d; kind = pick(['bars', 'sheet', 'sheet', 'glazed', 'glazed', 'bars']); col = rail[n % len(rail)] if R.random() < .7 else pick(rail); B.box('conc', ((x0 + x1) / 2, HY - d / 2, z - .07), (x1 - x0, d, .14), hx('#9A958B', .25), seg=(6, 2, 1)); H = 1.02
    for px in (x0 + .03, x1 - .03): B.box(P, (px, y + .03, z + H / 2), (.045, .045, H), hx('#6F7478', .7))
    for zz in (z + .10, z + H): B.box(P, ((x0 + x1) / 2, y + .03, zz), (x1 - x0, .04, .045), hx('#6F7478', .7), seg=(6, 1, 1)); [B.box(P, (px, HY - d / 2, zz), (.04, d, .045), hx('#6F7478', .7)) for px in (x0 + .03, x1 - .03)]
    if kind == 'bars':
        for q in np.arange(x0 + .14, x1 - .1, .125): B.box(P, (q, y + .03, z + H / 2 + .05), (.014, .014, H - .1), hx('#6F7478', .75), faces='xXyY')
        for px in (x0 + .03, x1 - .03):
            for q in np.arange(y + .15, HY - .05, .125): B.box(P, (px, q, z + H / 2 + .05), (.014, .014, H - .1), hx('#6F7478', .75), faces='xXyY')
    else:
        w = (x1 - x0) / 3
        for i in range(3): c = col * np.array([1, 1, 1, 1]) * rnd(.9, 1.06); B.box(P, (x0 + w * (i + .5), y - .002, z + .56), (w - .02, .018, .84), c, seg=(3, 3, 1))
        for px in (x0, x1): B.box(P, (px, HY - d / 2, z + .56), (.018, d - .06, .84), col, seg=(1, 2, 2))
    if kind == 'glazed':
        t = z + 2.50; fr = pick([WHITE, hx('#8B6A45', .3), hx('#9FB0B0', .4)]); n_ = 5; w = (x1 - x0) / n_; tl = 12 + int(R.integers(4)); lit = 1 if R.random() < .2 else 0; tn = rnd(1)
        for i in range(n_ + 1): bar(x0 + w * i - .03, x0 + w * i + .03, z + H, t, y + .02, .06, fr)
        bar(x0, x1, z + H, z + H + .06, y + .02, .07, fr); bar(x0, x1, t - .06, t, y + .02, .07, fr); bar(x0, x1, z + 2.02, z + 2.07, y + .015, .05, fr); u0, v0 = (tl % 4) / 4, 1 - (tl // 4 + 1) / 4; B.quad('glass', (x0, y + .03, z + H), (x1, y + .03, z + H), (x1, y + .03, t), (x0, y + .03, t), [lit, tn, rnd(1), 0], [[u0 + .004, v0 + .004], [u0 + .246, v0 + .004], [u0 + .246, v0 + .246], [u0 + .004, v0 + .246]], (0, -1, 0))
        for px, sx in ((x0, -1), (x1, 1)):
            for q in (y + .03, HY - d * .5, HY - .03): B.box(P, (px, q, (z + H + t) / 2), (.05, .05, t - z - H), fr)
            a, b = ((y + .03, HY), (HY, y + .03))[sx < 0]; B.quad('glass', (px, a, z + H), (px, b, z + H), (px, b, t), (px, a, t), [lit, tn, rnd(1), 0], [[u0 + .004, v0 + .004], [u0 + .08, v0 + .004], [u0 + .08, v0 + .246], [u0 + .004, v0 + .246]])
        B.box(P, ((x0 + x1) / 2, HY - d / 2, t + .02), (x1 - x0 + .1, d + .1, .03), hx('#7B8084', .6), seg=(4, 2, 1)); snowcap(x0, x1, y - .02, HY - .02, t + .03, .07, int(z * 7 + bx))
    else:   # open: washing, skis, jars, junk
        if R.random() < .75:
            zz = z + 2.1; B.tube(P, [(x0, y + .12, zz + .08), ((x0 + x1) / 2, y + .12, zz), (x1, y + .12, zz + .08)], .003, hx('#B9B5A8'), 3);


        q = x0 + rnd(.1, .5)
        while q < x1 - .45 and R.random() < .85: w = rnd(.28, .7); cloth(q, min(q + w, x1 - .1), z + 2.1, y + .12, rnd(.35, .95), hx(pick(['#D9D6CE', '#8FA6B8', '#B06A62', '#C9BFA4', '#6E7F6A', '#D8C7CC', '#5D6680'])), q); q += w + rnd(.03, .2)
        if R.random() < .5:
            for i in range(2): B.box(P, (x1 - .25 - i * .1, HY - .1, z + 1.05), (.08, .02, 2.0), hx(pick(['#B24A3A', '#3F6A9A', '#C2A34A'])), tilt=np.array([[1, 0, 0], [0, .995, .1], [0, -.1, .995]]))
        for i in range(int(R.integers(1, 4))): w, h = rnd(.25, .55), rnd(.25, .7); B.box(P, (rnd(x0 + .4, x1 - .4), HY - .25, z + h / 2), (w, .35, h), hx(pick(['#7A5B3E', '#8C8F92', '#A08A62', '#55606A', '#D5D2C8']), .3))
        snowcap(x0 + .06, x1 - .06, y + .06, HY - .3, z, .05, int(z * 5 + bx))
fix = []; bn = 0
for b, k in enumerate(kinds):
    bx = HX0 + b * BAY
    if k == 'S':
        holes.append((b * BAY + .75, .14, b * BAY + 2.45, 2.35))
        for i in range(4): z0 = ZB + FL * (i + 1) - .35; holes.append((b * BAY + .85, z0, b * BAY + 2.35, z0 + 1.35)); x0, x1 = bx + .85, bx + 2.35; reveal(x0, x1, z0, z0 + 1.35); pane(x0, x1, z0, z0 + 1.35, HY + .11, 10 + i % 2, 1 if R.random() < .8 else 0, .55, i % 2); casement(x0, x1, z0, z0 + 1.35, HY + .09, (.5,), False)
        continue
    for f in range(5):
        z = ZB + f * FL
        if k == 'W' or f == 0:
            x0, x1, z0, z1 = bx + .65, bx + 2.55, z + .85, z + 2.35; holes.append((x0 - HX0, z0, x1 - HX0, z1)); reveal(x0, x1, z0, z1); r = room(); pane(x0, x1, z0, z1, HY + .115, r['tile'], r['lit'], r['tone'], r['flip']); casement(x0, x1, z0, z1, HY + .095, (.62,) if not r['flip'] else (.38,), not r['flip'])
            if f == 0 and R.random() < .8:   # bars on the ground floor: a rising sun, as ever
                g = hx('#3C4043', .5); yb = HY - .02; cx, cz = x0 + .02, z0 + .02; 
                for a in np.linspace(.08, 1.49, 8): L = min((x1 - x0 - .04) / max(np.cos(a), 1e-3), (z1 - z0 - .04) / max(np.sin(a), 1e-3)); B.tube(P, [(cx, yb, cz), (cx + np.cos(a) * L, yb, cz + np.sin(a) * L)], .007, g, 5)
                B.tube(P, [(cx + np.cos(a) * .4, yb, cz + np.sin(a) * .4) for a in np.linspace(0, np.pi / 2, 8)], .009, g, 5); [bar(*q, yb, .02, g) for q in ((x0, x1, z0, z0 + .02), (x0, x1, z1 - .02, z1), (x0, x0 + .02, z0, z1), (x1 - .02, x1, z0, z1))]
        else:
            x0, xm, x1 = bx + .40, bx + 1.72, bx + 2.47; z0, z1 = z + .85, z + 2.35; holes += [(x0 - HX0, z0, xm - HX0, z1), (xm - HX0, z + .06, x1 - HX0, z1)]; reveal(x0, xm, z0, z1); reveal(xm, x1, z + .06, z1, sill=False); r = room(); pane(x0, xm, z0, z1, HY + .115, r['tile'], r['lit'], r['tone']); casement(x0, xm, z0, z1, HY + .095, (.6,)); pane(xm, x1, z + .75, z1, HY + .115, r['tile'], r['lit'], r['tone']); casement(xm, x1, z + .75, z1, HY + .095, (), True); B.box(P, ((xm + x1) / 2, HY + .10, z + .40), (x1 - xm, .05, .68), WHITE); B.box(P, ((xm + x1) / 2, HY + .07, z + .40), (x1 - xm - .2, .02, .48), WHITE * .93); balcony(bx, z, bn); bn += 1
B.wall('panel', (HX0, HY, 0), (1, 0, 0), (0, 0, 1), NB * BAY, HT + .65, holes, [1, 1, 1, 0], (0, 0)); p = B.m['panel']; uv = p['uv'][-1]; p['lm'][-1] = np.column_stack([(FL0[0] + uv[:, 0] * FPX) / LMW, (FL0[1] + uv[:, 1] * FPX) / LMW]); p['uv'][-1] = np.column_stack([uv[:, 0] / (NB * BAY) * .75, uv[:, 1] / 15.])
for s, (gx, u0) in enumerate(((HX0, 0), (HX1, 1))):
    o, U = ((HX0, HY + 11.5, 0), (0, -1, 0)) if s == 0 else ((HX1, HY, 0), (0, 1, 0)); B.wall('panel', o, U, (0, 0, 1), 11.5, HT + .65, [], [1, 1, 1, 0], (0, 0), 2.9); uv = p['uv'][-1]; p['lm'][-1] = np.column_stack([(GAB[0] + s * 340 + uv[:, 0] * FPX) / LMW, (GAB[1] + uv[:, 1] * FPX) / LMW]); p['uv'][-1] = np.column_stack([.751 + s * .125 + uv[:, 0] / 11.5 * .123, uv[:, 1] / 15.])
B.quad('conc', (HX1, HY + 11.5, 0), (HX0, HY + 11.5, 0), (HX0, HY + 11.5, HT + .65), (HX1, HY + 11.5, HT + .65), hx('#9A958B')); B.box('conc', ((HX0 + HX1) / 2, HY + 5.75, HT + .2), (NB * BAY - .3, 11.2, .1), hx('#5B5854')); snowcap(HX0 + .2, HX1 - .2, HY + .25, HY + 3, HT + .25, .2, 1)
for i in range(NB * 2): B.box('conc', (HX0 + (i + .5) * BAY / 2, HY + .08, HT + .69), (BAY / 2 - .01, .36, .08), hx('#8C877E', .2), faces='xXyYZ')
B.solid(HX0, HY - .05, HX1, HY + 12, 16)
# roof: vents, aerials
for e in ENT: B.box('conc', (e, HY + 3.4, HT + 1.4), (2.4, 2.2, 2.2), hx('#8F8A80')); snowcap(e - 1.2, e + 1.2, HY + 2.3, HY + 4.5, HT + 2.5, .16, 5)
for i in range(16):
    x = HX0 + rnd(2, NB * BAY - 2); y = HY + rnd(1, 4); h = rnd(1.6, 3.2); B.tube(P, [(x, y, HT), (x + rnd(-.1, .1), y, HT + h)], .015, hx('#55585A', .4), 5)
    if R.random() < .75:
        a = rnd(3.1); d = np.array([np.cos(a), np.sin(a), 0]); e = np.array([-d[1], d[0], 0]); c = np.array([x, y, HT + h - .1]); B.tube(P, [c - d * .5, c + d * .5], .009, hx('#777A7C', .3), 4); [B.tube(P, [c + d * t - e * l, c + d * t + e * l], .006, hx('#777A7C', .3), 4) for t, l in ((-.45, .42), (-.2, .36), (.05, .33), (.28, .3), (.48, .27))]
for x in (HX0 + 7 * BAY, HX0 + 14 * BAY): B.tube(P, [(x, HY - .09, .35), (x, HY - .09, HT + .3), (x, HY + .1, HT + .55)], .055, hx('#7F8588', .7), 10); B.tube(P, [(x, HY - .09, .36), (x, HY - .2, .22), (x, HY - .42, .16)], .055, hx('#7F8588', .7), 10); [B.box(P, (x, HY - .05, z), (.15, .12, .03), hx('#5F6568', .7)) for z in np.arange(1.2, HT, 2.7)]
# front doors
SIGN = {}
for i, e in enumerate(ENT):
    y = HY; B.quad('conc', (e - .85, y + .48, .14), (e + .85, y + .48, .14), (e + .85, y + .48, 2.35), (e - .85, y + .48, 2.35), [.01, .01, .01, 0]); dc = pick([hx('#5A3A2C', .35), hx('#3E5247', .4), hx('#4B4F57', .45)]); B.quad('conc', (e - .85, y, .14), (e - .85, y + .5, .14), (e - .85, y + .5, 2.35), (e - .85, y, 2.35), hx('#8A8478')); B.quad('conc', (e + .85, y + .5, .14), (e + .85, y, .14), (e + .85, y, 2.35), (e + .85, y + .5, 2.35), hx('#8A8478')); B.quad('conc', (e - .85, y + .5, 2.35), (e + .85, y + .5, 2.35), (e + .85, y, 2.35), (e - .85, y, 2.35), hx('#8A8478'))
    for s in (-1, 1): B.box(P, (e + s * .42, y + .36, 1.2), (.80, .06, 2.1), dc, seg=(2, 5, 1)); [B.box(P, (e + s * .42, y + .32, z), (.56, .02, h), dc * .85) for z, h in ((.65, .7), (1.75, .75))]; B.tube(P, [(e + s * .1, y + .30, 1.05), (e + s * .1, y + .24, 1.08), (e + s * .1, y + .24, 1.28), (e + s * .1, y + .30, 1.31)], .012, hx('#A8A8A4', .3), 6)
    B.box('conc', (e, y - .75, .09), (3.2, 1.7, .22), hx('#8B877F', .2), seg=(8, 4, 1)); B.box('conc', (e, y - 1.8, .06), (2.6, .5, .12), hx('#8B877F', .2), seg=(6, 1, 1)); B.box('conc', (e, y - .8, 2.72), (3.3, 1.9, .16), hx('#8E897F', .3), seg=(8, 4, 1)); snowcap(e - 1.6, e + 1.6, y - 1.72, y, 2.80, .16, i)
    for s in (-1, 1): B.box('conc', (e + s * 1.5, y - .85, 1.35), (.18, 1.5, 2.6), hx('#958F84', .2), seg=(1, 4, 6)); B.solid(e + s * 1.42, y - 1.6, e + s * 1.6, y)
    B.lathe('emit', (e, y - .5, 2.56), [(0, 0), (.05, .005), (.085, .03), (.09, .08)], [1, .80, .5, .55], 12)
    for s in (-1, 1):   # benches where the old women sit
        bx_ = e + s * 2.9; [B.box(P, (bx_, y - 1.35 + j * .13, .60), (1.7, .10, .04), hx('#6D7F6A', .5), seg=(4, 1, 1)) for j in range(3)]; [B.box(P, (bx_, y - 1.0 + j * .02, .78 + j * .15), (1.7, .035, .10), hx('#6D7F6A', .5), seg=(4, 1, 1)) for j in range(2)]; [B.box('conc', (bx_ + q, y - 1.2, .36), (.10, .5, .44), hx('#8B877F', .2)) for q in (-.6, .6)]; B.solid(bx_ - .85, y - 1.55, bx_ + .85, y - .9, .8); snowcap(bx_ - .8, bx_ + .2, y - 1.38, y - 1.08, .62, .05, 9 + i)
    B.lathe('conc', (e + 1.95, y - 1.7, .13), [(.16, 0), (.2, .02), (.22, .5), (.19, .52), (.17, .4)], hx('#8D8A84', .1), 14)
    SIGN[i] = (e + 1.95, y - .02)
B.quad('print', (HX1 - 2.6, HY - .02, 2.75), (HX1 - .9, HY - .02, 2.75), (HX1 - .9, HY - .02, 3.2), (HX1 - 2.6, HY - .02, 3.2), [1, 1, 1, 0], [[0, .75], [.5, .75], [.5, .882], [0, .882]], (0, -1, 0))   # the street name
for i, (x, _) in SIGN.items(): B.box(P, (x, HY - .02, 1.65), (.72, .03, .9), hx('#6B5B47', .3)); B.quad('print', (x - .33, HY - .038, 1.23), (x + .33, HY - .038, 1.23), (x + .33, HY - .038, 2.07), (x - .33, HY - .038, 2.07), [1, 1, 1, 0], [[.0 + .25 * i, 0], [.25 * i + .25, 0], [.25 * i + .25, .32], [.25 * i, .32]], (0, -1, 0))
# ── the kiosk ──
KW, KD, KH = 3.4, 2.4, 2.75; k0, k1, yb = KX - KW / 2, KX + KW / 2, KY - KD; RED = hx('#7E2A24', .5); GRY = hx('#6C7276', .55); Zk = .14
B.box('conc', (KX, KY - KD / 2, Zk + .06), (KW + .1, KD + .1, .14), hx('#807C74'), seg=(6, 4, 1)); B.solid(k0 - .05, yb, k1 + .05, KY + .28)
def ribs(a, b, z0, z1, nrm, col, step=.11):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = int(L / step); d = (b - a) / L; nrm = np.array([*nrm, 0.]); up = np.array([0, 0, 1.])
    for i in range(n):
        q = np.array([*(a + d * L * i / n), 0]); w = np.array([*(d * L / n), 0]); pr = [(0, 0), (.30, 0), (.42, .018), (.88, .018), (1, 0)]
        for (s, h), (t, g) in zip(pr, pr[1:]):
            A, C = q + w * s + nrm * h, q + w * t + nrm * g
            for zz in range(3): za, zb_ = z0 + (z1 - z0) * zz / 3, z0 + (z1 - z0) * (zz + 1) / 3; B.quad(P, A + up * za, C + up * za, C + up * zb_, A + up * zb_, col)
ribs((k1, KY), (k0, KY), Zk + .13, 1.05, (0, 1), RED); ribs((k0, KY), (k0, yb), Zk + .13, 1.05, (-1, 0), RED); ribs((k1, yb), (k1, KY), Zk + .13, 1.05, (1, 0), RED); ribs((k0, KY - 1.1), (k0, yb), 1.05, 2.3, (-1, 0), RED); ribs((k1, yb), (k1, KY - 1.1), 1.05, 2.3, (1, 0), RED); ribs((k0, yb), (k1, yb), Zk + .13, 2.3, (0, -1), RED)
for x in (k0, KX - .55, KX + .55, k1): B.box(P, (x, KY, 1.3), (.06, .07, 2.3), GRY)
for x in (k0, k1): B.box(P, (x, KY - 1.1, 1.68), (.06, .06, 1.25), GRY); B.box(P, (x, yb, 1.3), (.06, .06, 2.3), GRY)
for z in (1.05, 2.3): B.box(P, (KX, KY, z), (KW, .07, .06), GRY, seg=(8, 1, 1)); [B.box(P, (x, KY - .55, z), (.06, 1.1, .06), GRY, seg=(1, 3, 1)) for x in (k0, k1)]
B.box(P, (KX, KY + .16, 1.07), (KW + .04, .34, .035), hx('#8B8F92', .5), seg=(8, 1, 1)); B.box(P, (KX, KY - .85, 1.68), (KW - .1, .04, 1.25), hx('#C8C2B2', .1), seg=(8, 1, 4))     # shelf outside, back board inside
B.box(P, (KX, KY - KD / 2 + .12, 2.72), (KW + .5, KD + .55, .10), hx('#5B6064', .5), seg=(8, 5, 1)); snowcap(k0 - .2, k1 + .2, yb - .1, KY + .35, 2.77, .20, 77); B.box(P, (KX, KY + .20, 2.48), (KW + .3, .10, .42), hx('#E3DFD2', .25), seg=(8, 1, 1)); B.quad('print', (KX + 1.75, KY + .256, 2.29), (KX - 1.75, KY + .256, 2.29), (KX - 1.75, KY + .256, 2.67), (KX + 1.75, KY + .256, 2.67), [1, 1, 1, 1], [[0, .885], [1, .885], [1, 1], [0, 1]], (0, 1, 0))
B.box(P, (KX, KY - .42, 2.34), (KW - .2, .9, .03), hx('#D8D4C6', .1)); B.box('emit', (KX, KY - .2, 2.29), (2.4, .05, .045), [1, .97, .86, 1.]); B.box('emit', (KX, KY + .12, 2.24), (1.2, .04, .04), [1, .97, .86, .9])
for x in np.arange(k0 + .12, k1 - .05, .14):   # bars over the glass, with a gap to be served through
    lo = 1.55 if abs(x - KX) < .27 else 1.08; B.tube(P, [(x, KY + .055, lo), (x, KY + .055, 2.27)], .006, hx('#4A4E50', .6), 5)
B.box(P, (KX, KY + .055, 1.55), (.56, .015, .015), hx('#4A4E50', .6)); [B.box(P, (KX + s * .27, KY + .02, 1.31), (.03, .05, .48), GRY) for s in (-1, 1)]
for a, b in ((k0 + .03, KX - .58), (KX - .52, KX - .28), (KX + .28, KX + .52), (KX + .58, k1 - .03)): B.quad('clear', (b, KY + .01, 1.08), (a, KY + .01, 1.08), (a, KY + .01, 2.27), (b, KY + .01, 2.27), [1, 1, 1, 0], [[b, 1.08], [a, 1.08], [a, 2.27], [b, 2.27]], (0, 1, 0))
B.quad('clear', (KX + .28, KY + .01, 1.56), (KX - .28, KY + .01, 1.56), (KX - .28, KY + .01, 2.27), (KX + .28, KY + .01, 2.27), [1, 1, 1, 0], None, (0, 1, 0)); B.quad('clear', (k0 - .005, KY - .03, 1.08), (k0 - .005, KY - 1.07, 1.08), (k0 - .005, KY - 1.07, 2.27), (k0 - .005, KY - .03, 2.27), [1, 1, 1, 0], None, (-1, 0, 0)); B.quad('clear', (k1 + .005, KY - 1.07, 1.08), (k1 + .005, KY - .03, 1.08), (k1 + .005, KY - .03, 2.27), (k1 + .005, KY - 1.07, 2.27), [1, 1, 1, 0], None, (1, 0, 0))
# goods: bottles, tins, packets, in eight rows and eight columns of labels
def label(t): return (t % 8) / 8, 1 - (t // 8 + 1) / 8
def wrap(x, y, z, t, r, z0, z1):
    u, v = label(t); n = 8; a = np.linspace(.30, np.pi - .30, n + 1); P_ = [(x + r * np.cos(q), y + r * np.sin(q), z + h) for h in (z0, z1) for q in a]; N_ = [(np.cos(q), np.sin(q), 0) for _ in (0, 1) for q in a]; B.add('goods', P_, N_, [w for i in range(n) for w in ([i, i + 1, i + n + 2], [i, i + n + 2, i + n + 1])], [1, 1, 1, 0], [[u + .004 + .117 * i / n, v + .004 + .117 * j] for j in (0, 1) for i in range(n + 1)])
def bottle(x, y, z, t, h=.27, r=.036, col='#CFE3DF'):
    c = hx(col, 0); B.lathe('goods', (x, y, z), [(r * .9, 0), (r, .01), (r, h * .58), (r * .8, h * .68), (r * .36, h * .8), (r * .36, h * .93)], np.array([c * .7, c * .8, c, c * 1.25, c * .9, c * 1.1]), 9, [[.955, .012], [.99, .02]]); wrap(x, y, z, t, r * 1.03, h * .14, h * .52); B.lathe('goods', (x, y, z), [(r * .42, h * .9), (r * .42, h), (0, h)], hx(pick(['#B9B9B4', '#A83A2C', '#C9A13A', '#2C4E86'])), 7, [[.955, .012], [.99, .02]])
def packet(x, y, z, t, w, h, d, turn=0):
    u, v = label(t); q = np.array([[0, 0], [1, 0], [0, 1], [1, 1]]) * .117 + [u + .004, v + .004]; B.box('goods', (x, y, z + h / 2), (w, d, h), [1, 1, 1, 0], turn=turn, faces='Y', uv=np.array([[1, 0], [1, 1], [0, 0], [0, 1]]) * .117 + [u + .004, v + .004]); B.box('goods', (x, y, z + h / 2), (w, d, h), hx(pick(['#B8B2A2', '#8A3A34', '#4A5E86', '#C2A65A'])), turn=turn, faces='xXZ', uv=np.full((4, 2), .97) * [1, .02])
def tin(x, y, z, t, r=.036, h=.1): wrap(x, y, z, t, r, 0, h); B.lathe('goods', (x, y, z), [(r, h), (0, h)], hx('#B9BDC0'), 10, [[.955, .012], [.99, .02]])
for row, z in enumerate((1.10, 1.42, 1.74, 2.02)):
    ys = KY - .18 - row * .17; B.box(P, (KX, ys, z - .012), (KW - .12, .17, .016), hx('#A9A698', .1), seg=(8, 1, 1)); x = k0 + .12
    while x < k1 - .12:
        if row < 2 and abs(x - KX) < .33: x = KX + .34; continue
        g = pick(['bottle', 'bottle', 'packet', 'tin', 'choc', 'bottle'] if row else ['packet', 'choc', 'tin', 'packet']); n = int(R.integers(2, 5)); t = int(R.integers(0, 56))
        for _ in range(n):
            if x > k1 - .1 or (row < 2 and abs(x - KX) < .31): break
            if g == 'bottle': t0 = t % 16; bottle(x, ys, z, t0, col=['#7C908E', '#8A9C9A', '#33401F', '#4E2C12'][t0 % 4], h=.27 if row < 3 else .2); x += .088
            elif g == 'tin': tin(x, ys, z, 16 + t % 12); x += .084
            elif g == 'packet': packet(x, ys, z, 28 + t % 14, .058, .092, .024); x += .066
            else: packet(x, ys, z, 42 + t % 14, .11, .17, .03); x += .125
        x += rnd(.01, .05)
for i in range(9): x = pick([rnd(k0 + .15, KX - .65), rnd(KX + .65, k1 - .15)]); z = rnd(1.15, 2.1); B.quad('print', (x + .06, KY + .018, z), (x - .06, KY + .018, z), (x - .06, KY + .018, z + .075), (x + .06, KY + .018, z + .075), [1, 1, 1, 0], [[(i % 8) / 8, .66], [(i % 8 + 1) / 8, .66], [(i % 8 + 1) / 8, .745], [(i % 8) / 8, .745]], (0, 1, 0))   # prices, by hand
for x, s in ((KX - 2.35, 0), (KX + 2.3, 1)): [B.box('goods', (x + rnd(-.1, .1), KY - .6 - j * .1, Zk + .17 + j * .31), (.42, .32, .30), hx('#9A7B52'), turn=rnd(-.2, .2), uv=np.full((4, 2), .97) * [1, .02]) for j in range(2 + s)]; B.solid(x - .25, KY - .95, x + .25, KY - .4, .7)
# ── street lamps, wires, fence, bins, swings ──
LAMPS = []
for i, x in enumerate((-37, -13, 13.5, 38)):
    y = 4.95; B.lathe('conc', (x, y, 0), [(.17, 0), (.165, 1), (.15, 3), (.135, 5), (.115, 7.6), (.10, 8.2)], hx('#8E8A83', .1), 12); arm = [(x, y, 7.9), (x, y - .2, 8.5), (x, y - .8, 8.85), (x, y - 1.7, 8.95)]; B.tube(P, arm, .032, hx('#5E6468', .6), 8); B.box(P, (x, y - 1.95, 8.93), (.24, .62, .12), hx('#8B9094', .4)); B.lathe('emit', (x, y - 1.98, 8.82), [(0, -.05), (.07, -.045), (.10, -.01), (.105, .05)], [1, .62, .25, 1.], 12); LAMPS.append([x, 8.75, -(y - 1.98)]); B.solid(x - .17, y - .17, x + .17, y + .17); B.box(P, (x, y - .17, .9), (.16, .02, .28), hx('#6A7074', .5))
    B.quad('print', (x + .15, y - .19, 1.45), (x - .15, y - .19, 1.45), (x - .15, y - .19, 1.87), (x + .15, y - .19, 1.87), [1, 1, 1, 0], [[.75, .0], [1, .0], [1, .32], [.75, .32]][::1], (0, -1, 0)) if 0 else B.quad('print', (x - .15, y - .185, 1.45), (x + .15, y - .185, 1.45), (x + .15, y - .185, 1.87), (x - .15, y - .185, 1.87), [1, 1, 1, 0], [[.75, 0], [1, 0], [1, .32], [.75, .32]], (0, -1, 0))
sag = lambda a, b, d, n=14: [np.array(a) * (1 - t) + np.array(b) * t - np.array([0, 0, d * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n)]
pts = [(-75, 4.95, 8.1), *[(x, 4.95, 8.1) for x in (-37, -13, 13.5, 38)], (75, 4.95, 8.1)]
for a, b in zip(pts, pts[1:]): [B.tube(P, sag((a[0], a[1] + o, a[2] + h), (b[0], b[1] + o, b[2] + h), .55 + h * .1), .009, hx('#1C1D1F', 0), 4) for o, h in ((-.12, 0), (.14, .12))]
B.tube(P, sag((-13, 4.95, 7.9), (-10, HY, 11.2), .4), .008, hx('#1C1D1F'), 4); B.tube(P, sag((13.5, 4.95, 7.9), (KX + 1.2, KY - .5, 2.8), .5), .008, hx('#1C1D1F'), 4)
FY = -14.6
for i in range(40):   # concrete fence with the pyramid pattern
    x = X0 + 1.5 + i * 3.0; lean = rnd(-.015, .03); dz = rnd(-.05, .03); W, H = 2.94, 2.2; nx, nz = 9, 7; c = hx(pick(['#8F8B84', '#98938A', '#86827B']), .15)
    for a in range(nx):
        for b in range(nz):
            u0, v0 = x - W / 2 + .12 + a * (W - .24) / nx, .15 + dz + .1 + b * (H - .2) / nz; du, dv = (W - .24) / nx, (H - .2) / nz; ap = (u0 + du / 2, FY + .085 + lean * (v0 + dv / 2), v0 + dv / 2); q = [(u0 + du, FY + lean * v0, v0), (u0, FY + lean * v0, v0), (u0, FY + lean * (v0 + dv), v0 + dv), (u0 + du, FY + lean * (v0 + dv), v0 + dv)]
            for e in range(4): s, t = np.array(q[e]), np.array(q[(e + 1) % 4]); N = np.cross(t - s, np.array(ap) - s); N /= np.linalg.norm(N); B.add('conc', [s, t, ap], N, [[0, 1, 2]], c)
    for g in ((x - W / 2 + .06, .12), (x + W / 2 - .06, .12)): B.box('conc', (g[0], FY, .15 + dz + H / 2), (g[1], .10, H), c, seg=(1, 1, 4))
    for z in (.15 + dz + .05, .15 + dz + H - .05): B.box('conc', (x, FY, z), (W, .10, .10), c, seg=(5, 1, 1))
    B.box('conc', (x + 1.5, FY - .02, 1.15), (.14, .2, 2.4), hx('#7F7B74', .1), seg=(1, 1, 4)); snowcap(x - W / 2, x + W / 2, FY - .05, FY + .05, .15 + dz + H, .045, i)
B.solid(X0, FY - 1, X1, FY + .25)
for i, x in enumerate((-44.6, -43.2)):   # skips
    y = 14.6; G = hx('#4E6250', .6); [B.box(P, (x + a, y + b, .75), s, G, seg=(3, 3, 3)) for a, b, s in ((-.6, 0, (.04, 1.0, 1.1)), (.6, 0, (.04, 1.0, 1.1)), (0, -.5, (1.2, .04, 1.1)), (0, .5, (1.2, .04, 1.1)))]; B.box(P, (x, y, .3), (1.2, 1.0, .05), G); B.solid(x - .65, y - .55, x + .65, y + .55, 1.3)
    for j in range(16): B.box(pick(['goods', P]), (x + rnd(-.45, .45), y + rnd(-.35, .35), rnd(.95, 1.35)), (rnd(.15, .5), rnd(.1, .4), rnd(.08, .3)), hx(pick(['#9A7B52', '#D9D6CE', '#2B2C2F', '#6E7F86', '#A24A3E', '#C8BFA8'])), turn=rnd(3), tilt=np.array([[np.cos(j), 0, np.sin(j)], [0, 1, 0], [-np.sin(j), 0, np.cos(j)]]), uv=np.full((4, 2), .97) * [1, .02])
sx, sy = -24.5, 10.2; BL = hx('#3E5F86', .6)
for s in (-1.3, 1.3): B.tube(P, [(sx + s, sy - .8, .1), (sx + s, sy, 2.3), (sx + s, sy + .8, .1)], .03, BL, 8)
B.tube(P, [(sx - 1.4, sy, 2.3), (sx + 1.4, sy, 2.3)], .03, BL, 8); [B.tube(P, [(sx + a, sy, 2.28), (sx + a, sy + .05, .62)], .009, hx('#6A6E70', .8), 5) for a in (-.75, -.35, .35, .75)]; [B.box(P, (sx + a, sy + .05, .6), (.46, .22, .035), hx('#8A3B2E', .5)) for a in (-.55, .55)]
for x in (30, 31.6): B.tube(P, [(x, 10.4, .1), (x, 10.4, 1.9)], .035, hx('#5E6468', .8), 8)
B.tube(P, [(30, 10.4, 1.9), (31.6, 10.4, 1.9)], .035, hx('#5E6468', .8), 8); cloth(30.15, 31.45, 1.92, 10.36, 1.5, hx('#8C2F33'), 2.)
for s, ex in ((-1, -47.5), (1, 47.5)):   # both ends are dug up, as they always were
    for y in (-3, -1, 1, 3): B.box('conc', (ex, y, .3), (.5, 1.6, .55), hx('#8D8982', .2), turn=rnd(-.08, .08), seg=(1, 3, 2)); snowcap(ex - .22, ex + .22, y - .75, y + .75, .57, .06, int(y + 9))
    for y in (-3.4, 0, 3.4): B.box(P, (ex - s * .9, y, .55), (.06, .06, 1.1), hx('#B9B4A6', .4))
    for z in (.95, .6): [B.box(P, (ex - s * .92, -3.6 + j * .6 + .3, z), (.03, .6, .16), hx('#B3281F' if j % 2 else '#DAD6CA', .35)) for j in range(12)]
    B.solid(ex - s * 1.1, -15, ex + s * 1, 17, 1.2)

# ── tin garages, a road sign, drains, litter, and what's left of a slogan ──
for i, (gx_, c_) in enumerate(((-20.2, '#4E5F4A'), (-16.9, '#5E3A2E'), (-13.6, '#5C6670'))):
    gy, W, D_, H = -9.1, 3.0, 4.9, 2.35; c = hx(c_, .62); a, b = gx_ - W / 2, gx_ + W / 2; ribs((b, gy), (gx_ + 1.12, gy), .14, H, (0, 1), c); ribs((gx_ - 1.12, gy), (a, gy), .14, H, (0, 1), c); ribs((a, gy), (a, gy - D_), .14, H, (-1, 0), c, .16); ribs((b, gy - D_), (b, gy), .14, H, (1, 0), c, .16)
    for s in (-1, 1): B.box(P, (gx_ + s * .555, gy + .01, 1.16), (1.09, .035, 1.96), c * 1.12, seg=(4, 1, 5)); B.box(P, (gx_ + s * .555, gy + .035, 1.55), (.80, .02, .05), c); B.box(P, (gx_ + s * .555, gy + .035, .75), (.80, .02, .05), c); [B.box(P, (gx_ + s * 1.09, gy + .03, z), (.05, .05, .12), hx('#3A3D3F', .8)) for z in (.5, 1.8)]
    B.box(P, (gx_, gy + .01, 2.25), (2.25, .035, .2), c, seg=(5, 1, 1)); B.box(P, (gx_ + .06, gy + .05, 1.12), (.09, .05, .11), hx('#8C8F90', .5)); B.box(P, (gx_, gy - D_ / 2, H + .04), (W + .16, D_ + .16, .06), hx('#55595C', .7), seg=(5, 6, 1)); snowcap(a - .02, b + .02, gy - D_, gy + .04, H + .07, .17, 40 + i); B.solid(a, gy - D_, b, gy + .06, 2.4); u_ = .5 + .125 * i; B.quad('print', (gx_ + .75, gy + .032, 1.68), (gx_ + .30, gy + .032, 1.68), (gx_ + .30, gy + .032, 2.05), (gx_ + .75, gy + .032, 2.05), [1, 1, 1, 0], [[u_, .50], [u_ + .125, .50], [u_ + .125, .60], [u_, .60]], (0, 1, 0))
    B.box('conc', (gx_, gy - D_ / 2, .1), (W + .1, D_ + .1, .12), hx('#7F7B74'), seg=(3, 3, 1))
sx_ = -31.5; B.tube(P, [(sx_, -4.75, 0), (sx_, -4.75, 2.95)], .032, hx('#8A8E90', .5), 8); B.quad('print', (sx_ - .30, -4.70, 2.30), (sx_ - .30, -4.70, 2.90), (sx_ - .30, -4.70, 2.90), (sx_ - .30, -4.70, 2.30), [1, 1, 1, 0]) if 0 else None
n_ = 20; an = np.linspace(0, 2 * np.pi, n_ + 1)[:-1]
for sg, col_ in ((1, 0), (-1, 1)): ring = [(sx_ + .036 * sg, -4.75 + .30 * np.cos(q), 2.62 + .30 * np.sin(q)) for q in an]; B.add('print' if sg > 0 else P, [*ring, (sx_ + .036 * sg, -4.75, 2.62)], [sg, 0, 0], [[j, (j + 1) % n_, n_][::1 if sg > 0 else -1] for j in range(n_)], [1, 1, 1, 0] if sg > 0 else hx('#6E7274', .5), [[.0625 + .060 * np.cos(q), .56 + .060 * np.sin(q)] for q in an] + [[.0625, .56]])
for x, y in ((-24, 3.86), (0.5, 3.86), (22, -3.86), (-9, -3.86)):
    z = float(ground(x, y)['z']) + .012; B.box(P, (x, y, z), (.62, .32, .02), hx('#2E2C2A', .5)); [B.box(P, (x - .26 + j * .065, y, z + .014), (.022, .27, .012), hx('#4A4643', .6)) for j in range(9)]
for i in range(150):   # what the thaw uncovers
    k = R.random(); x, y = (KX + float(R.normal(0, 2.4)), float(R.uniform(-7.2, -4.3))) if k < .38 else (pick(ENT) + float(R.normal(0, 2.6)), float(R.uniform(13.2, 15.6))) if k < .62 else (rnd(-44, 44), pick([rnd(4.3, 7), rnd(-7, -4.3), rnd(3.2, 3.9), rnd(-3.9, -3.2), rnd(8, 12.5)])); g_ = ground(x, y); z = float(g_['z']); 
    if float(g_['snow']) > .5 or abs(x - KX) < 1.9 and y < -7.0: continue
    j = R.random(); tn = rnd(3.1)
    if j < .45: B.box('goods', (x, y, z + .005), (.075, .008, .008), hx(pick(['#D8CFB8', '#C9A06A'])), turn=tn, uv=np.full((4, 2), .97) * [1, .02])
    elif j < .62: c = hx(pick(['#33401F', '#4E2C12', '#6E7F7C'])); d_ = np.array([np.cos(tn), np.sin(tn), 0]); q0 = np.array([x, y, z + .034]); B.tube('goods', [q0 + d_ * v for v in (0, .15, .18, .21, .26)], [.033, .033, .022, .013, .012], c, 9, caps=True); p_ = B.m['goods']; p_['uv'][-1][:] = [.97, .02]; p_['uv'][-2][:] = [.97, .02]; p_['uv'][-3][:] = [.97, .02]
    elif j < .80: w_ = rnd(.10, .32); n__ = 5; X_, Y_ = np.meshgrid(np.linspace(-1, 1, n__), np.linspace(-1, 1, n__)); Z_ = .012 + .030 * R.random((n__, n__)); Q_ = np.stack([x + (X_ * np.cos(tn) - Y_ * np.sin(tn)) * w_ * .5, y + (X_ * np.sin(tn) + Y_ * np.cos(tn)) * w_ * .38, z + Z_], -1).reshape(-1, 3); a_ = (np.arange(n__ - 1)[:, None] * n__ + np.arange(n__ - 1)).ravel(); u, v = label(55); B.add('goods', Q_, [0, 0, 1], np.concatenate([np.stack([a_, a_ + 1, a_ + n__ + 1], 1), np.stack([a_, a_ + n__ + 1, a_ + n__], 1)]), [.75, .74, .70, 0], np.stack([X_ * .058 + u + .0625, Y_ * .058 + v + .0625], -1).reshape(-1, 2))
    else: t_ = 28 + int(R.integers(14)); u, v = label(t_); q = np.array([[0, 0], [1, 0], [0, 1], [1, 1]]) * .117 + [u + .004, v + .004]; B.box('goods', (x, y, z + .012), (.058, .088, .02), [.8, .8, .8, 0], turn=tn, faces='Z', uv=q); B.box('goods', (x, y, z + .012), (.058, .088, .02), hx('#8A857A'), turn=tn, faces='xXyY', uv=np.full((4, 2), .97) * [1, .02])
def letters(txt, x0, z0, size, gap_):
    import bpy, subprocess; f = bpy.data.fonts.load(subprocess.run(['fc-match', '-f', '%{file}', 'Fira Sans:style=Black'], capture_output=True, text=True).stdout); x = x0
    for i, ch in enumerate(txt):
        if ch == ' ': x += size * .5; continue
        c = bpy.data.curves.new('t', 'FONT'); c.font = f; c.body = ch; c.size = size * 1.42; c.extrude = .07; c.resolution_u = 3; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); V = np.array([v.co for v in m.vertices]); T = np.array([q.vertices[:] for q in m.loop_triangles]); w = V[:, 0].max() - V[:, 0].min(); V = V - [V[:, 0].min(), 0, 0]; lean = {8: .42}.get(i, float(R.normal(0, .015))); drop = {8: -.42}.get(i, 0); ca, sa = np.cos(lean), np.sin(lean); vx = V[:, 0] * ca - V[:, 1] * sa; vz = V[:, 0] * sa + V[:, 1] * ca; Q = np.stack([x + vx, HY + .75 - V[:, 2], z0 + drop + vz], 1); F_ = Q[T]; N = np.cross(F_[:, 1] - F_[:, 0], F_[:, 2] - F_[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; B.add(P, F_.reshape(-1, 3), np.repeat(N, 3, 0), np.arange(len(T) * 3).reshape(-1, 3), hx('#9A2A22', .45)); x += w + gap_; bpy.data.objects.remove(o)
    return x
xe = letters('СЛАВА ТРУДУ', HX0 + 19.5, HT + 1.15, 1.75, .42); xs_ = HX0 + 19.2
for z in (HT + 1.35, HT + 2.6): B.tube(P, [(xs_, HY + .92, z), (xe, HY + .92, z)], .03, hx('#5A5E60', .7), 6)
for x in np.arange(xs_, xe + .1, 2.1): B.tube(P, [(x, HY + .92, HT + .5), (x, HY + .92, HT + 3.0)], .03, hx('#5A5E60', .7), 6); B.tube(P, [(x, HY + .92, HT + 2.6), (x, HY + 2.3, HT + .4)], .024, hx('#5A5E60', .7), 6)
MAN = [(-17.5, .8), (2.2, -2.2), (26, 1.4)]
for x, y in MAN: z = float(ground(x, y)['z']); B.lathe(P, (x, y, z - .02), [(0, .03), (.28, .032), (.285, .02), (.30, .02), (.31, .036), (.36, .034), (.37, 0)], hx('#4A4643', .55), 28); [B.box(P, (x + a, y, z + .013), (.03, .5 - abs(a) * 1.6, .008), hx('#524E4A', .5)) for a in np.arange(-.2, .21, .067)]
LAYOUT = dict(lamps=LAMPS, kiosk=[KX, 1.9, -(KY + .6)], doors=[[e, 2.5, -(HY - .5)] for e in ENT], manholes=[[x, 0.03, -y] for x, y in MAN], trees=[[x, float(ground(x, y)['z']) - .05, -y] for x, y in TREES], solids=B.solids, house=[HX0, HX1, -HY, HT], ground=[X0, X1, -Y1, -Y0], facade=[NB * BAY, 15.0])
if __name__ == '__main__':
    M = B.done(); [print(k, len(v['pos']), 'points', len(v['tri']), 'triangles') for k, v in M.items()]; print(sum(len(v['tri']) for v in M.values()))

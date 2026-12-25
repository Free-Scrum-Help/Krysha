import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from build import *; from bl import *; from PIL import Image
S = 320; OUT = '/home/claude/krysha/street/data'; W, H = 1.9, 1.5
def cloth(B, k, x0, x1, z0, z1, y, folds, amp, col, seed, gather=0):
    n, m = 90, 10; X, Z = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m)); wav = np.sin(X * folds * 6.28 + seed + .5 * np.sin(X * 9 + seed)) ; Y = y + amp * wav * (.6 + .4 * (1 - Z)); xx = x0 + (x1 - x0) * X; xx = xx + gather * (X * (1 - Z) * (x0 - x1) * .55); P = np.stack([xx, Y, z0 + (z1 - z0) * Z], -1).reshape(-1, 3); a = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)).ravel(); T = np.concatenate([np.stack([a, a + 1, a + n + 1], 1), np.stack([a, a + n + 1, a + n], 1)]); dy = np.gradient(Y, axis=1) / (np.gradient(xx, axis=1) + 1e-9); N = np.stack([dy, -np.ones_like(dy), 0 * dy], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]; B.add(k, P, N, T, hexc(col))
def ball(B, k, c, r, col, n=10): r = np.broadcast_to(r, 3); a = np.linspace(0, np.pi, 7); B.lathe(k, c, [(max(1e-3, np.sin(t)) * r[0], -np.cos(t) * r[2]) for t in a], hexc(col), n)
def plant(B, x, z, R, kind):
    B.lathe('solid', (x, .16, z), [(.05, 0), (.075, .12), (.08, .13)], hexc('#8A4B32'), 12)
    for i in range(26):
        a, h = R.uniform(0, 6.28), R.uniform(.02, .34 if kind else .2); L = R.uniform(.10, .22); d = np.array([np.cos(a), np.sin(a) * .5, 0]); p = np.array([x, .16, z + .13]); q = p + d * L * .5 + [0, 0, h]; t = q + d * L * .6 + [0, 0, h * R.uniform(-.4, .4)]; s = np.cross(d, [0, 0, 1]); s /= np.linalg.norm(s) + 1e-9; w = R.uniform(.012, .03); c = hexc(['#3F5B2E', '#4E6B36', '#35502C'][i % 3]); B.quad('leaf', p - s * .004, p + s * .004, q + s * w, q - s * w, c); B.quad('leaf', q - s * w, q + s * w, t + s * .002, t - s * .002, c)
def scene(i, night):
    R = np.random.default_rng(100 + i); s = fresh(56, S, S); B = Build(); stairs = i in (10, 11); balc = i >= 12; wall = ['#B9A77E', '#8FA08A', '#B08C86', '#A8A6B0', '#C2B48E', '#7F93A0', '#B8A08A', '#9A8F6E', '#A3B09A', '#B59A9A', '#6F8F82', '#7A98A0', '#9A958B', '#A08C70', '#8FA0A8', '#A09A86'][i]; D = .9 if balc else 3.6 if not stairs else 2.4; X = 1.55
    wc = hexc(wall); f = lambda a, b, c, d, col: B.quad('solid', a, b, c, d, col); z0, z1 = -.85, 1.8; f((-X, D, z0), (X, D, z0), (X, D, z1), (-X, D, z1), wc); f((-X, 0, z0), (-X, D, z0), (-X, D, z1), (-X, 0, z1), wc); f((X, D, z0), (X, 0, z0), (X, 0, z1), (X, D, z1), wc); f((-X, D, z1), (X, D, z1), (X, 0, z1), (-X, 0, z1), hexc('#D6D2C6')); f((-X, 0, z0), (X, 0, z0), (X, D, z0), (-X, D, z0), hexc('#6B4A32')); f((-X, 0, z0), (-X, 0, 0), (X, 0, 0), (X, 0, z0), hexc('#C8C2B2')); f((-X, 0, H), (-X, 0, z1), (X, 0, z1), (X, 0, H), wc)
    if stairs:
        f((-X, D - .01, z0), (X, D - .01, z0), (X, D - .01, .75), (-X, D - .01, .75), hexc('#3F6E66')); 
        for k in range(9): B.box('solid', (-X + .2 + k * .34, 1.5, -.7 + k * .2), (.36, 1.1, .2), hexc('#8D8A84'))
        for k in range(18): B.box('solid', (-X + .1 + k * .17, .95, -.1 + k * .1), (.015, .015, .9), hexc('#3B4A46'))
        B.box('solid', (0, .9, .9), (3.4, .05, .05), hexc('#6B3F2A'), tilt=np.array([[.86, 0, -.5], [0, 1, 0], [.5, 0, .86]]))
    elif balc:
        for k in range(7): B.box('solid', (R.uniform(-1, 1), R.uniform(.3, .75), R.uniform(-.2, .5)), (R.uniform(.2, .6), .25, R.uniform(.2, .8)), hexc(['#7A5B3E', '#8C8F92', '#A08A62', '#55606A', '#D5D2C8', '#8A3F36'][int(R.integers(6))]))
        for k in range(8): x = R.uniform(-1.1, 1.1); z = .95; B.lathe('glass', (x, .5, z), [(.07, 0), (.08, .03), (.08, .19), (.045, .23), (.045, .25)], hexc(['#5E6B2E', '#8A3A22', '#A88A3A'][k % 3]), 12)
        B.box('solid', (0, .5, .93), (2.9, .3, .03), hexc('#7D6A50'));
        if i == 13: cloth(B, 'net', -1.3, 1.3, -.1, 1.45, .12, 9, .03, '#E9E6DC', 2)
    else:
        if i % 3 == 0:   # the rug on the wall
            y = D - .02; B.box('solid', (0, y, .75), (2.3, .02, 1.35), hexc('#6E1E22')); B.box('solid', (0, y - .012, .75), (2.05, .01, 1.1), hexc('#2E2A44')); B.box('solid', (0, y - .02, .75), (1.8, .01, .85), hexc('#7E2A28'))
            for a in range(7):
                for b in range(3): B.box('solid', (-.75 + a * .25, y - .03, .5 + b * .25), (.13, .01, .13), hexc('#C2A25A' if (a + b) % 2 else '#24324E'), tilt=np.array([[.707, 0, .707], [0, 1, 0], [-.707, 0, .707]]))
        else: B.box('solid', (R.choice([-1, 1]) * .85, D - .3, .1), (1.2, .5, 1.9), hexc('#5A3420')); B.box('solid', (R.uniform(-.4, .4), D - .02, .95), (.5, .02, .38), hexc('#C9B98E'))
        if i % 4 == 1: B.box('solid', (.5, 2.2, -.1), (.6, .45, .5), hexc('#3A2A20')); B.box('tv', (.5, 1.96, -.1), (.46, .01, .36), [.5, .7, 1, 1])
        k = i % 5
        if k != 3: cloth(B, 'net', -1.25, 1.25, -.12 if k != 1 else .45, H + .05, .10, 11 + i, .022, '#F0EDE4', i)
        dr = ['#7A3B2E', '#3F5A48', '#B08A4E', '#5B4A6E', '#8C3A4A', '#C2B8A0', '#4E6A80', '#8E6A3A', '#6A2E2E', '#AFA58E'][i]
        if k != 2: w = .42 + .1 * (i % 3); cloth(B, 'drape', -1.2, -1.2 + w, -.3, H + .1, .20, 5, .035, dr, i, 0); cloth(B, 'drape', 1.2 - w, 1.2, -.3, H + .1, .20, 5, .035, dr, i + 2, 0)
        for x in ([-.55, .1, .6], [-.3], [.45, -.6], [], [0, .35])[i % 5]: plant(B, x, .02, R, i % 2)
        if i % 4 == 2: [B.lathe('glass', (x, .16, .01), [(.07, 0), (.085, .03), (.085, .2), (.05, .245), (.05, .27)], hexc(c), 14) for x, c in ((-.2, '#6B7A34'), (.02, '#9A3A24'))]
        if i == 4: ball(B, 'solid', (-.35, .15, .13), (.10, .08, .13), '#C08A4A'); ball(B, 'solid', (-.35, .12, .31), (.065, .06, .06), '#C08A4A'); [B.lathe('solid', (-.35 + a, .12, .35), [(.02, 0), (.001, .045)], hexc('#A87038'), 6) for a in (-.035, .035)]
    lamp = (0, D * .55, 1.25)
    if not balc: B.lathe('shade', lamp, [(.24, -.06), (.17, .10), (.05, .16)], [1, .62, .30, 1], 20); B.tube('solid', [(0, D * .55, 1.4), (0, D * .55, z1)], .008, hexc('#333333'), 5)
    M = dict(solid=mat('solid', vcol='Col'), leaf=mat('leaf', vcol='Col'), drape=mat('drape', vcol='Col', rough=.95), net=mat('net', (.86, .84, .78), clear=.38), glass=mat('jar', vcol='Col', rough=.1), shade=mat('shade', (.8, .55, .3), emit=(1, .55, .24, 5 if night and not stairs else 0)), tv=mat('tv', (.02, .02, .03), emit=(.35, .55, 1, 4 if night else 0)))
    for k, d in B.done().items(): obj(k, d, M[k])
    if night:
        sky(s, (.05, .08, .16), .25); warm = [(1, .72, .42), (1, .80, .55), (1, .66, .34), (1, .86, .66)][i % 4]; light('POINT', (0, D * .55, 1.12), (38 if not stairs else 30) if not balc else 5, warm if not stairs else (.92, 1, .80), .08)
    else: sky(s, (.92, .97, 1.05), 1.0)
    camera((.6 * np.sin(i), -9, -1.6), (0, .1, H / 2), fov=2 * np.degrees(np.arctan(W / 2 / 9.35))); s.render.pixel_aspect_x = 1; s.render.resolution_x = S; s.render.resolution_y = int(S * H / W); return render()
if __name__ == '__main__':
    day, nig = np.zeros((4 * S, 4 * S, 3), np.float32), np.zeros((4 * S, 4 * S, 3), np.float32)
    import cv2
    for i in range(16):
        for a, n in ((day, 0), (nig, 1)): r = cv2.resize(scene(i, n), (S, S), interpolation=cv2.INTER_CUBIC); a[(i // 4) * S:(i // 4 + 1) * S, (i % 4) * S:(i % 4 + 1) * S] = r
    np.savez('/tmp/k/st/rooms.npz', day=day, night=nig); enc = lambda a, k: (np.clip(a * k, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8); print('day', day.mean(), day.max(), 'night', nig.mean(), np.percentile(nig, 99))
    Image.fromarray(enc(day, 1.6)).save(f'{OUT}/rooms-day.webp', quality=80, method=6); Image.fromarray(enc(nig, .55)).save(f'{OUT}/rooms-night.webp', quality=80, method=6); Image.fromarray(np.hstack([enc(day, 1.6), enc(nig, .55)])).resize((1600, 800)).save('/tmp/k/st/rooms.png')

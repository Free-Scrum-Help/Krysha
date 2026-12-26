"""The van. The other cars were made by other people and are fitted in by found.py. Shapes typical of the place and time, and no badges.
x forward, y to the left, z up, metres."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from build import *; from pack import *; from car import spline, cdt, rnd_poly, smooth_normals, sm, w as WHEEL
import bpy
hx = hexc; PAINT = np.array([1, 1, 1, 0.]); GL = [.5, .55, .55, 0]; CH = hx('#C6CACD'); BK = hx('#141416'); DK = hx('#17181A'); GAP = hx('#0A0A0B')
def tri2(n, m): a = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)).ravel(); return np.concatenate([np.stack([a, a + n, a + n + 1], 1), np.stack([a, a + n + 1, a + 1], 1)])
class Auto:
    def __init__(s, **k): s.__dict__.update(dict(round=.045, slope=.34, crease=1, bow=.03, base=.20, chrome=True, trim='chrome', ends=.06, back=None, bulge=.035, drop=.16), **k); s.B = Build(); s.X = s.L / 2; s.X0 = s.back if s.back is not None else -s.X; s.top = spline(s.prof); s.plan = spline(s.wide); s.build()
    def belt(s, x): x = np.asarray(x, float); a, b = s.cab; return np.where((x > a) | (x < b), 9., s.beltz)
    def side(s, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float); w = s.plan(x); b = s.belt(x); lo = s.base; low = w * (1 - .030 * sm(lo + .22, lo, z)) + s.crease * (.010 * np.exp(-((z - s.beltz * .66) / .10) ** 2) - .012 * sm(s.beltz * .72, s.beltz * .97, z)); up = np.maximum(z - b, 0); y = low - np.where(z > b, .010 * sm(0, .03, up) + up * s.slope, 0)
        d = (s.top(x + .004) - s.top(x - .004)) / .008; q = np.clip((s.top(x) - z) / np.sqrt(1 + d * d), 0, 1); r = s.round; return y - np.where(q < r, r - np.sqrt(np.maximum(r * r - (r - q) ** 2, 0)), 0)
    def full(s, x): return float(s.side(x, s.top(x)))
    def bowz(s, x): e = min(x - s.X0, s.X - x); return s.bow * float(np.clip(e / .25, .15, 1))
    def on(s, pts, off=0.): return [[(x, g * (float(s.side(x, z)) + off), z) for x, z in pts] for g in (1, -1)]
    def arch(s, cx, r=None, n=24): r = r or s.AR; a = np.linspace(np.pi + .12, -.12, n); return [(cx + r * np.cos(t), s.WR + r * np.sin(t)) for t in a]
    def sheet(s, k, x0, x1, col, shrink=0., lift=0., ny=16, step=.045):
        n = max(3, int(abs(x1 - x0) / step) + 2); X = np.linspace(x0, x1, n); t = np.linspace(-1, 1, ny + 1); P = [np.stack([np.full(ny + 1, x), t * (s.full(x) - shrink), s.top(x) + s.bowz(x) * (1 - t ** 2) + lift], 1) for x in X]; T = tri2(ny + 1, n); s.B.add(k, np.concatenate(P), [0, 0, 1], T[:, ::-1] if 0 else T, col)
    def screen(s, x0, x1, wiper=True):   # the front or back window, its rubber, and the paint either side of it
        B = s.B; s.sheet('glass', x0 + .012, x1 - .012, GL, shrink=.05, lift=-.004, step=.03); X = np.linspace(x0, x1, 12); n = 12
        for g in (1, -1): P = []; [P.extend([(x, g * s.full(x), s.top(x)), (x, g * (s.full(x) - .055), s.top(x) + s.bowz(x) * .12)]) for x in X]; T = np.array([t for i in range(n - 1) for t in ([2*i, 2*i+2, 2*i+3], [2*i, 2*i+3, 2*i+1])]); B.add('body', P, [0, 0, 1], T[:, ::-1] if g < 0 else T, PAINT)
        e = lambda x, y: (x, y, s.top(x) + s.bowz(x) * (1 - (y / s.full(x)) ** 2) + .004); a, b = x0 + .012, x1 - .012; ring = [e(x, -(s.full(x) - .053)) for x in X] + [e(b, y) for y in np.linspace(-s.full(b) + .055, s.full(b) - .055, 14)] + [e(x, s.full(x) - .053) for x in X[::-1]] + [e(a, y) for y in np.linspace(s.full(a) - .055, -s.full(a) + .055, 14)]; B.tube('black', ring + ring[:1], .013, BK, 6)
        if wiper:
            for g in (1, -1): y = g * .30; q = lambda u, yy: (b + (a - b) * u, yy, s.top(b + (a - b) * u) + s.bowz(a) * .8 + .022); B.tube('black', [q(.02, y - .12), q(.20, y), q(.62, y + g * .26)], .006, BK, 5)
    def lines(s, pts, w=.0045):
        for P in s.on(pts, .0012): s.B.tube('gap', P, w * .8, GAP, 4)
    def band(s, k, x0, x1, z0, z1, col, off=.004, uv=False):
        n = max(2, int((x1 - x0) / .12)); X = np.linspace(x0, x1, n); Z = np.linspace(z0, z1, 4)
        for g in (1, -1):
            P = [(x, g * (float(s.side(x, z)) + off), z) for z in Z for x in X]; T = tri2(n, 4); U = [((x - x0) / (x1 - x0) if g < 0 else 1 - (x - x0) / (x1 - x0), 1 - (z - z0) / (z1 - z0)) for z in Z for x in X]; s.B.add(k, P, [0, g, 0], T if g > 0 else T[:, ::-1], col, U if uv else None)
    def skirt(s, k, x0, x1, z0, z1, col, off=.004):
        o = [(x0, z1)] + [(x0, z0)]
        for c in sorted(s.WX): o += [p for p in s.arch(c) if z0 < p[1] < z1 and x0 < p[0] < x1] if s.WR + s.AR < z1 else []
        o = [(x0, z0)]
        for c in sorted(s.WX): a = [p for p in s.arch(c, s.AR + .012, 30) if p[1] > z0]; o += [(a[0][0], z0), *a, (a[-1][0], z0)]
        o += [(x1, z0), (x1, z1)] + [(x, z1) for x in np.linspace(x1, x0, 40)[1:]]; V, F = cdt(o, [], .14)
        for g in (1, -1): s.B.add(k, np.stack([V[:, 0], g * (s.side(V[:, 0], V[:, 1]) + off), V[:, 1]], 1), [0, g, 0], F[:, ::-1] if g > 0 else F, col)
    def bumper(s, g, z, deep=.055, k='chrome', col=None, wrap=.30, over=True, out=.045):
        col = CH if col is None else col; X = s.X if g > 0 else s.X0; W = float(s.plan(X * .94)) + .02; prof = [(0, -deep), (.03, -deep * .92), (out - .003, -deep * .4), (out - .003, deep * .4), (.03, deep * .92), (0, deep)]; ys = np.linspace(-1, 1, 34); path = [(X + g * .04 - g * wrap * max(0, (abs(t) - .90) / .10) ** 1.5 - g * .02 * t * t, t * W, z) for t in ys]; P = [(x + g * a, y * (1 + a * .15), q + b) for x, y, q in path for a, b in prof]; T = tri2(6, 34); s.B.add(k, P, [g, 0, 0], T if g > 0 else T[:, ::-1], col)
        if over: s.B.tube('black', [(x + g * (out + .002), y * 1.01, q) for x, y, q in path[2:-2]], .012, DK, 6); [s.B.box('black', (X + g * .09, y, z), (.03, .05, deep * 2.7), DK) for y in (W * .52, -W * .52)]
    def face(s, g):   # the flat end of the car
        xe = s.X if g > 0 else s.X0; zt = float(s.top(xe)); n, m = 24, max(10, int(zt / .12)); P = []
        for z in np.linspace(s.base + s.drop, zt, m + 1):
            h = float(s.side(xe, min(z, zt - .02)))
            for t in np.linspace(-1, 1, n + 1): P.append((xe + g * s.bulge * (1 - abs(t) ** 6), t * h, z))
        T = tri2(n + 1, m + 1); s.B.add('body', P, [g, 0, 0], T[:, ::-1] if g > 0 else T, PAINT)
    def plates(s, zf, zr, off=.07): s.B.box('plate', (s.X + off, 0, zf), (.006, .50, .11), PAINT, faces='X', uv=[[0, 0], [1, 0], [0, 1], [1, 1]]); s.B.box('plate', (s.X0 - off, 0, zr), (.006, .50, .11), PAINT, faces='x', uv=[[1, 0], [0, 0], [1, 1], [0, 1]])
    def round_lamp(s, g, y, z, r, k='lampF', ring='chrome', x=None, col=PAINT):
        X = (s.X if g > 0 else s.X0) + g * (s.bulge * .9) if x is None else x; a = np.linspace(0, 2 * np.pi, 21); B = s.B; P = [(X + g * .030, y, z)] + [(X + g * .018, y + r * .88 * np.cos(t), z + r * .88 * np.sin(t)) for t in a[:-1]]; B.add(k, P, [g, 0, 0], [[0, 1 + i, 1 + (i + 1) % 20][::g] for i in range(20)], col); B.tube(ring, [(X + g * .014, y + r * np.cos(t), z + r * np.sin(t)) for t in a], r * .13, CH if ring == 'chrome' else BK, 7); B.add('black', [(X + g * .001, y + r * 1.02 * np.cos(t), z + r * 1.02 * np.sin(t)) for t in a[:-1]], [g, 0, 0], [[0, i, i + 1][::g] for i in range(1, 19)], BK)
    def build(s):
        B = s.B; X, X0 = s.X, s.X0; b = s.base; outline = [(x, float(s.top(x))) for x in np.linspace(X0 + .005, X - .005, int((X - X0) * 30))[::-1]]; end = b + s.drop; bot = [(X0 + .005, end), (X0 + s.L * .085, b + .05)]
        for c in sorted(s.WX): bot += [(c - s.AR - .06, b + .005), *s.arch(c), (c + s.AR + .06, b + .005)]
        bot += [(X - s.L * .085, b + .05), (X - .005, end)]; bot = [p for i, p in enumerate(bot) if i == 0 or p[0] > bot[i-1][0] - 1e-6 or True]
        DS = (0, .005, .012, .021, .032, .044, .056) if s.round < .08 else tuple(s.round * np.array([0, .06, .16, .3, .48, .7, .95, 1.15])); xr = np.linspace(X0 + .005, X - .005, int((X - X0) * 42)); sl = (s.top(xr + .012) - s.top(xr - .012)) / .024; q = np.sqrt(1 + sl ** 2); fade = np.clip(np.minimum(xr - X0 - .005, X - .005 - xr) / s.ends, 0, 1); rim = np.stack([np.stack([xr + sl / q * d * fade, s.top(xr) - d * np.where(fade < 1, 1, 1 / q)], -1) for d in DS])
        V, F = cdt([tuple(p) for p in rim[-1][::-1]] + bot, s.wins, s.mesh if hasattr(s, 'mesh') else .06); m_, n_ = rim.shape[:2]; R = tri2(n_, m_); f = lambda Q, g: np.stack([Q[:, 0], g * s.side(Q[:, 0], Q[:, 1]), Q[:, 1]], 1)
        for g in (1, -1): B.add('body', f(V, g), [0, g, 0], F[:, ::-1] if g > 0 else F, PAINT); B.add('body', f(rim.reshape(-1, 2), g), [0, g, 0], R[:, ::-1] if g > 0 else R, PAINT)
        for w in s.wins:
            v, t = cdt(w, [], .14)
            for g in (1, -1): p = f(v, g); p[:, 1] -= g * .012; B.add('glass', p, [0, g, 0], t[:, ::-1] if g > 0 else t, GL); B.tube('chrome' if s.trim == 'chrome' else 'black', [(x, g * (float(s.side(x, z)) + .002), z) for x, z in [*w, w[0]]], .008 if s.trim == 'chrome' else .010, CH if s.trim == 'chrome' else BK, 6)
        sc = sorted(s.screens); cuts = [X0 + .005, *[c for p in sc for c in p[:2]], X - .005]
        for a, c in zip(cuts[::2], cuts[1::2]):
            if c - a > .02: s.sheet('body', a, c, PAINT)
        for a, c, *w in sc: s.screen(a, c, not w)
        s.face(1); s.face(-1); W = float(s.plan(0)); fl = b + .05
        B.box('gap', ((X + X0) / 2, 0, fl), (X - X0 - .5, W * 1.6, .05), GAP); [B.box('gap', (x, 0, fl + .16), (.25, W * 1.5, .30), GAP) for x in (X - .20, X0 + .20)]
        for c in s.WX:
            for P in s.on(s.arch(c), -.004): B.tube('gap', P, .009, hx('#1A1B1C'), 6)
            for g in (1, -1): [B.quad('gap', *(lambda p, q: [(p[0], g * (W - .06), p[1]), (q[0], g * (W - .06), q[1]), (q[0], g * W * .5, q[1]), (p[0], g * W * .5, p[1])])(*pq), hx('#0B0B0C')) for pq in zip(s.arch(c), s.arch(c)[1:])]
        s.detail(s)
    def mirror(s, x, z, w=.15, h=.10, both=True, k='black'):
        for g in ((1, -1) if both else (1,)): y = float(s.side(x, z - .06)); s.B.box(k, (x, g * (y + .085), z), (.05, w, h), BK if k == 'black' else CH, turn=g * .18); s.B.box('chrome', (x - .027, g * (y + .087), z), (.004, w - .02, h - .02), [.75, .78, .8, 0], turn=g * .18); s.B.tube('black', [(x, g * (y - .01), z - .035), (x, g * (y + .05), z - .01)], .012, BK, 6)
    def handles(s, xs, z, k='chrome'):
        for x in xs:
            for g in (1, -1): y = float(s.side(x, z)); s.B.box(k, (x, g * (y + .014), z), (.13, .018, .022), CH if k == 'chrome' else BK); s.B.box('black', (x, g * (y + .003), z - .005), (.15, .006, .045), hx('#101112'))
    def seats(s, x=.10, z=.50, y=.36, col='#3A2F28', rear=-.62, W=1.22):
        B = s.B; IN = hx(col); B.box('inside', (x - .1, 0, z - .17), (2.5, W + .14, .04), DK); d = x + .70; B.box('inside', (d, 0, z + .30), (.34, W + .18, .22), DK); B.box('inside', (d - .18, y, z + .40), (.10, .34, .10), DK)
        for g in (1, -1): B.box('inside', (x, g * y, z), (.52, .50, .16), IN); B.box('inside', (x - .27, g * y, z + .30), (.13, .48, .58), IN, tilt=np.array([[.97, 0, -.24], [0, 1, 0], [.24, 0, .97]])); B.box('inside', (x - .36, g * y, z + .64), (.08, .24, .14), IN)
        if rear is not None: B.box('inside', (rear, 0, z + .02), (.50, W, .16), IN); B.box('inside', (rear - .22, 0, z + .24), (.13, W, .40), IN, tilt=np.array([[.95, 0, -.30], [0, 1, 0], [.30, 0, .95]])); B.box('inside', (rear - .33, 0, z + .405), (.16, W, .015), DK)
        s.wheel(x + .40, y, z + .43)
    def wheel(s, x, y, z, r=.185, tilt=.42): c = np.array([x, y, z]); u, v = np.array([0, 1, 0]), np.array([-tilt, 0, np.sqrt(1 - tilt ** 2)]); s.B.tube('inside', [c + r * (np.cos(t) * u + np.sin(t) * v) for t in np.linspace(0, 2 * np.pi, 28)], .013, DK, 8); [s.B.tube('inside', [c - r * (np.cos(t) * u + np.sin(t) * v), c + r * (np.cos(t) * u + np.sin(t) * v)], .010, DK, 6) for t in (.15, np.pi - .15)]
    def doors(s, xs, z0, x0, x1):   # shut lines
        for x in xs: s.lines([(x, z) for z in np.linspace(z0, s.beltz - .005, 12)])
        s.lines([(x, z0) for x in np.linspace(x0, x1, 20)])
    def shut(s, x0, x1, inset=.05): [s.B.tube('gap', [(x, g * (s.full(x) - inset), s.top(x) + s.bowz(x) * (1 - ((s.full(x) - inset) / s.full(x)) ** 2) + .0015) for x in np.linspace(x0, x1, 20)], .0035, GAP, 4) for g in (1, -1)]
    def strip(s, z, k='black', r=.011, col=None):
        a = [s.X0 + .10, *[q for c in sorted(s.WX) for q in (c - s.AR - .02, c + s.AR + .02)], s.X - .10]
        for p, q in zip(a[::2], a[1::2]): [s.B.tube(k, P, r, (BK if k == 'black' else CH) if col is None else col, 6) for P in s.on([(x, z) for x in np.linspace(p, q, 20)], .003)]
rp = rnd_poly
K = {}
def d_van(s):
    B = s.B; X = s.X + s.bulge; [s.round_lamp(1, g * .60, .93, .098, x=X - .012) for g in (1, -1)]; [s.round_lamp(1, g * .74, .745, .038, 'lampS', x=X - .035, col=hx('#D98A2E')) for g in (1, -1)]; B.box('black', (X - .004, 0, .90), (.014, .62, .19), BK); [B.box('body', (X + .004, 0, .835 + i * .043), (.014, .60, .014), PAINT) for i in range(4)]
    Y = s.X0 - s.bulge; [B.box('lampR', (Y + .004, g * .80, .78), (.03, .10, .13), [.42, .01, .01, 0]) for g in (1, -1)]; [B.box('lampS', (Y + .004, g * .80, .89), (.03, .10, .07), hx('#C96A14')) for g in (1, -1)]; [(B.quad('pane', *[(Y - .004, g * y, z) for y, z in ((.10, 1.32), (.66, 1.32), (.64, 1.74), (.10, 1.74))][::g], GL), B.tube('black', [(Y - .004, g * y, z) for y, z in ((.10, 1.32), (.66, 1.32), (.64, 1.74), (.10, 1.74), (.10, 1.32))], .013, BK, 6)) for g in (1, -1)]; B.tube('gap', [(Y - .003, 0, z) for z in np.linspace(.60, 1.90, 8)], .005, GAP, 4)
    s.bumper(1, .60, .065, 'black', hx('#8E9296'), wrap=.22, over=False); s.bumper(-1, .55, .055, 'black', hx('#8E9296'), wrap=.10, over=False); s.plates(.60, .64, .09); s.lines([(1.86, z) for z in np.linspace(.62, 1.24, 10)]); s.lines([(1.02, z) for z in np.linspace(.62, 1.24, 10)]); s.lines([(x, .62) for x in np.linspace(1.02, 1.86, 10)]); s.lines([(.62, z) for z in np.linspace(.58, 1.24, 10)] + [(.62, z) for z in (1.4, 1.6, 1.80)]); s.lines([(-.22, z) for z in np.linspace(.58, 1.80, 14)]); s.handles((1.14, .50), 1.10, 'black'); s.mirror(1.80, 1.52, .13, .20); s.band('trimc', -2.12, 1.92, 1.13, 1.175, hx('#C9C5B4'), .005)
    s.seats(x=1.12, z=.92, y=.44, rear=None, W=1.40, col='#33302B'); [(B.box('inside', (x, .42, .90), (.45, .78, .12), hx('#33302B')), B.box('inside', (x - .24, .42, 1.18), (.09, .78, .46), hx('#33302B'))) for x in (-.05, -.85, -1.65)]
K['van'] = lambda: Auto(L=4.4, H=2.05, WX=(1.20, -1.10), WR=.365, AR=.42, base=.42, beltz=1.24, cab=(9, -9), slope=.10, crease=.3, round=.17, bow=.05, bulge=.075, drop=.12, trim='black', ends=.10, prof=[(-2.2, 1.70), (-2.15, 1.86), (-2.0, 1.955), (-1.6, 1.995), (0, 2.0), (1.3, 1.985), (1.56, 1.945), (1.70, 1.865), (1.96, 1.335), (2.04, 1.245), (2.14, 1.185), (2.2, 1.08)], wide=[(-2.2, .82), (-2.05, .895), (-1.5, .918), (0, .925), (1.4, .918), (1.95, .875), (2.2, .78)], wins=[rp([(1.08, 1.31), (1.80, 1.31), (1.60, 1.76), (1.08, 1.77)], .05), rp([(-.12, 1.31), (.54, 1.31), (.54, 1.75), (-.12, 1.75)], .06), rp([(-1.02, 1.31), (-.34, 1.31), (-.34, 1.75), (-1.02, 1.75)], .06), rp([(-1.92, 1.31), (-1.16, 1.31), (-1.16, 1.75), (-1.88, 1.75)], .06)], screens=[(1.685, 1.965)], detail=d_van)
if __name__ == '__main__':
    OUT = sys.argv[1]; which = sys.argv[2:] or list(K)
    for k in which:
        a = K[k](); arr, meta = {}, dict(parts={}, kind=k, r=a.WR, wx=a.WX, half=round(float(a.plan(0 if a.back is None else 2.6)), 3)); tot = 0; D = a.B.done()
        for n, d in D.items():
            if n in ('body', 'chrome', 'trimc', 'tarp', 'door') or n == 'black': d = smooth_normals(d, .80 if n != 'tarp' else .5)
            P, N = d['pos'][:, [1, 2, 0]], d['nor'][:, [1, 2, 0]]; q, lo, sz = q16(P); c = len(P); arr[n + '.pos'] = np.column_stack([q, np.zeros(c, np.uint16)]); arr[n + '.nor'] = n8(N); arr[n + '.tri'] = d['tri'].astype(np.uint32 if c > 65535 else np.uint16); arr[n + '.col'] = np.round(np.clip(d['col'], 0, 1) ** (1/2.2) * 255).astype(np.uint8); meta['parts'][n] = dict(lo=lo, size=sz); tot += len(d['tri'])
            if n in ('plate', 'sign', 'route'): arr[n + '.uv'] = np.round(d['uv'] * 65535).astype(np.uint16); meta['parts'][n].update(ulo=[0, 0], us=[1, 1])
        print(k, tot, 'triangles', pack(f'{OUT}/a-{k}.bin', meta, arr) // 1024, 'KB', {n: len(d['tri']) for n, d in D.items()}, flush=True)
    if len(sys.argv) < 3:
        arr, meta = {}, dict(parts={})
        for n, d in WHEEL.done().items(): P, N = d['pos'][:, [1, 2, 0]], d['nor'][:, [1, 2, 0]]; q, lo, sz = q16(P); arr[n + '.pos'] = np.column_stack([q, np.zeros(len(P), np.uint16)]); arr[n + '.nor'] = n8(N); arr[n + '.tri'] = d['tri'].astype(np.uint16); arr[n + '.col'] = np.round(np.clip(d['col'], 0, 1) ** (1/2.2) * 255).astype(np.uint8); meta['parts'][n] = dict(lo=lo, size=sz)
        pack(f'{OUT}/a-wheel.bin', meta, arr)

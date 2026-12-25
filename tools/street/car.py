"""A made-up saloon of about 1985. x forward, y to the left, z up."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from build import *; from pack import *; import bpy; from mathutils.geometry import delaunay_2d_cdt; from mathutils import Vector
OUT = '/home/claude/krysha/street/data'; B = Build(); L2, W2 = 2.06, .805; WX = (1.25, -1.22); WZ, WR = .285, .285; AR = .345; hx = hexc; sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
curve = lambda pts: (lambda P: lambda x: np.interp(x, P[:, 0], P[:, 1]))(np.array(sorted(pts), float))
def spline(pts):
    P = np.array(sorted(pts), float); x, y = P.T; h = np.diff(x); d = np.diff(y) / h; m = np.r_[d[0], [0 if a * b <= 0 else 2 * a * b / (a + b) for a, b in zip(d, d[1:])], d[-1]]
    def f(q): q = np.clip(np.asarray(q, float), x[0], x[-1]); i = np.clip(np.searchsorted(x, q) - 1, 0, len(h) - 1); t = (q - x[i]) / h[i]; return (2*t**3 - 3*t**2 + 1) * y[i] + (t**3 - 2*t**2 + t) * h[i] * m[i] + (-2*t**3 + 3*t**2) * y[i+1] + (t**3 - t**2) * h[i] * m[i+1]
    return f
top = spline([(-2.06, .84), (-1.98, .895), (-1.8, .905), (-1.22, .925), (-1.02, .955), (-.62, 1.345), (-.45, 1.395), (-.05, 1.42), (.28, 1.40), (.42, 1.365), (.98, .930), (1.10, .915), (1.6, .870), (1.95, .815), (2.06, .745)]); BELT = lambda x: np.where(np.asarray(x) > .55, np.maximum(.90, top(np.asarray(x, float)) - .02), .895 + .012 * np.asarray(x)) if False else np.maximum(.895 + .012 * np.asarray(x, float), np.where((np.asarray(x, float) > .92) | (np.asarray(x, float) < -1.02), 2., 0))
plan = spline([(-2.06, .70), (-1.98, .755), (-1.7, .79), (-1.0, .803), (0, .805), (1.0, .80), (1.7, .782), (1.97, .745), (2.06, .69)])
def side(x, z):    # half width of the car at any height
    x, z = np.asarray(x, float), np.asarray(z, float); w = plan(x); b = BELT(x); low = w * (1 - .030 * sm(.42, .20, z)) + .010 * np.exp(-((z - .60) / .10) ** 2) - .012 * sm(.66, .88, z); up = np.maximum(z - b, 0); y = low - np.where(z > b, .012 * sm(0, .03, up) + up * .36, 0); dx_ = (top(x + .004) - top(x - .004)) / .008; s = np.clip((top(x) - z) / np.sqrt(1 + dx_ ** 2), 0, 1); r = .045 + .03 * sm(1.1, 1.35, z); y = y - np.where(s < r, r - np.sqrt(np.maximum(r * r - (r - s) ** 2, 0)), 0) * 1.0; return y
def arch(cx, r=AR, n=26): a = np.linspace(np.pi + .12, -.12, n); return [(cx + r * np.cos(t), WZ + r * np.sin(t)) for t in a]
def cdt(outer, holes, step, keep=None, more=()):
    pts = [tuple(p) for p in outer]; E = [(i, (i + 1) % len(outer)) for i in range(len(outer))]
    for h in holes: b = len(pts); pts += [tuple(p) for p in h]; E += [(b + i, b + (i + 1) % len(h)) for i in range(len(h))]
    A = np.array(outer); from matplotlib.path import Path as MP; po = MP(A); ph = [MP(np.array(h)) for h in holes]; lo, hi = A.min(0), A.max(0); g = np.stack(np.meshgrid(np.arange(lo[0] + step / 2, hi[0], step), np.arange(lo[1] + step / 2, hi[1], step)), -1).reshape(-1, 2); near = lambda q: np.min(np.linalg.norm(np.array(pts)[None] - q[:, None], axis=2), 1) if len(q) else np.zeros(0); g = g[po.contains_points(g)]; g = g[~np.any([p.contains_points(g) for p in ph], 0)] if ph else g; g = g[near(g) > step * .45]; more_ = np.array(more).reshape(-1, 2); g = (lambda m: np.vstack([g[np.min(np.linalg.norm(g[:, None] - m[None], axis=2), 1) > step * .42], m]) if len(m) else g)(more_[po.contains_points(more_) & (near(more_) > .006) & ~np.any([p.contains_points(more_) for p in ph], 0)] if len(more_) else more_); V, _, F, *_ = delaunay_2d_cdt([Vector(p) for p in [*pts, *map(tuple, g)]], E, [], 0, 1e-6); V = np.array([tuple(v) for v in V]); F = np.array([f for f in F if len(f) == 3]); c = V[F].mean(1); ok = po.contains_points(c)
    for p in ph: ok &= ~p.contains_points(c)
    F = F[ok]; a = V[F]; cr = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); F[cr < 0] = F[cr < 0][:, ::-1]; return V, F
def skin(k, V, F, f, col, flip=False): P = f(V); T = F[:, ::-1] if flip else F; B.add(k, P, [0, 0, 1], T, col)
PAINT = np.array([1, 1, 1, 0.])
xs = np.linspace(-2.055, 2.055, 120); outline = [(x, top(x)) for x in xs[::-1]]; bottom = [(-2.055, .36), (-1.70, .25), *[p for p in arch(WX[1])], (-.80, .205), (0, .20), (.82, .205), *arch(WX[0]), (1.72, .25), (2.055, .36)]
def rnd_poly(P, r=.035, n=5):
    P = [np.array(p, float) for p in P]; out = []
    for i, p in enumerate(P):
        a, c = P[i - 1], P[(i + 1) % len(P)]; u, v = (a - p) / np.linalg.norm(a - p), (c - p) / np.linalg.norm(c - p); s, e = p + u * r, p + v * r
        for t in np.linspace(0, 1, n): out.append(tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * p + t * t * e))
    return out
WINF = rnd_poly([(.10, .955), (.80, .965), (.375, 1.305), (.10, 1.325)]); WINR = rnd_poly([(-.80, .945), (.02, .955), (.02, 1.328), (-.48, 1.305), (-.62, 1.24)])
DS = (0, .005, .012, .021, .032, .044, .056); xr = np.linspace(-2.055, 2.055, 170); sl_ = (top(xr + .012) - top(xr - .012)) / .024; q_ = np.sqrt(1 + sl_ ** 2); fade = np.clip(np.minimum(xr + 2.055, 2.055 - xr) / .06, 0, 1); RIM = np.stack([np.stack([xr + sl_ / q_ * d * fade, top(xr) - d * np.where(fade < 1, 1, 1 / q_)], -1) for d in DS])   # a neat strip along the top edge, then the rest of the side
V, F = cdt([tuple(p) for p in RIM[-1][::-1]] + bottom, [WINF, WINR], .055)
for s in (1, -1): m_, n_ = RIM.shape[:2]; a_ = (np.arange(m_ - 1)[:, None] * n_ + np.arange(n_ - 1)).ravel(); T_ = np.concatenate([np.stack([a_, a_ + n_, a_ + n_ + 1], 1), np.stack([a_, a_ + n_ + 1, a_ + 1], 1)]); skin('body', RIM.reshape(-1, 2), T_, lambda q, s=s: np.stack([q[:, 0], s * side(q[:, 0], q[:, 1]), q[:, 1]], 1), PAINT, flip=s > 0)
for s in (1, -1): skin('body', V, F, lambda q, s=s: np.stack([q[:, 0], s * side(q[:, 0], q[:, 1]), q[:, 1]], 1), PAINT, flip=s > 0)
for w in (WINF, WINR):
    v, f = cdt(w, [], .12)
    for s in (1, -1): skin('glass', v, f, lambda q, s=s: np.stack([q[:, 0], s * (side(q[:, 0], q[:, 1]) - .012), q[:, 1]], 1), [.5, .55, .55, 0], flip=s > 0); P = np.array([[x, s * (side(x, z) + .002), z] for x, z in [*w, w[0]]]); B.tube('chrome', P, .008, hx('#C9CCCE'), 6)
# bonnet, windscreen, roof, rear window, boot
def sheet(k, x0, x1, nx, fy, col, inset=0., bow=.03, ny=14, lift=0.):
    X = np.linspace(x0, x1, nx); P = []
    for x in X: h = fy(x); t = np.linspace(-1, 1, ny + 1); P.append(np.stack([np.full(ny + 1, x), t * h, top(x) + bow * (1 - t ** 2) * 1.0 + lift], 1))
    P = np.concatenate(P); n = ny + 1; a = (np.arange(nx - 1)[:, None] * n + np.arange(ny)).ravel(); T = np.concatenate([np.stack([a, a + n + 1, a + 1], 1), np.stack([a, a + n, a + n + 1], 1)]); B.add(k, P, [0, 0, 1], T[:, ::-1], col)
edge = lambda x: side(x, top(x)); full = lambda x: float(edge(x)); BOW = spline([(-2.06, .004), (-1.8, .016), (-1.0, .02), (-.6, .03), (0, .032), (.4, .03), (.98, .024), (1.6, .02), (2.06, .004)])
def sheetv(k, x0, x1, nx, col, shrink=0., lift=0., ny=16):
    X = np.linspace(x0, x1, nx); P = []; t = np.linspace(-1, 1, ny + 1)
    for x in X: h = full(x) - shrink; P.append(np.stack([np.full(ny + 1, x), t * h, top(x) + BOW(x) * (1 - t ** 2) + lift], 1))
    P = np.concatenate(P); n = ny + 1; a = (np.arange(nx - 1)[:, None] * n + np.arange(ny)).ravel(); B.add(k, P, [0, 0, 1], np.concatenate([np.stack([a, a + n + 1, a + 1], 1), np.stack([a, a + n, a + n + 1], 1)]), col)
sheetv('body', .985, 2.055, 34, PAINT); sheetv('body', -.52, .40, 26, PAINT); sheetv('body', -2.055, -1.03, 34, PAINT)
for x0, x1 in ((.40, .985), (-1.03, -.52)):
    sheetv('glass', x0 + .02, x1 - .02, 12, [.5, .55, .55, 0], shrink=.055, lift=-.004)
    X = np.linspace(x0, x1, 12)
    for s in (1, -1): P = []; [P.extend([(x, s * full(x), top(x)), (x, s * (full(x) - .06), top(x) + BOW(x) * .12)]) for x in X]; n = len(X); T = [t for i in range(n - 1) for t in ([2*i, 2*i+2, 2*i+3], [2*i, 2*i+3, 2*i+1])]; B.add('body', P, [0, 0, 1], np.array(T)[:, ::-1] if s < 0 else T, PAINT)
    ring = [(x, -(full(x) - .058), top(x) + .006) for x in X] + [(x1 - .015, y, top(x1 - .015) + BOW(x1) * (1 - (y / full(x1)) ** 2) + .004) for y in np.linspace(-full(x1) + .06, full(x1) - .06, 14)] + [(x, full(x) - .058, top(x) + .006) for x in X[::-1]] + [(x0 + .015, y, top(x0 + .015) + BOW(x0) * (1 - (y / full(x0)) ** 2) + .004) for y in np.linspace(full(x0) - .06, -full(x0) + .06, 14)]; B.tube('black', ring + ring[:1], .013, hx('#141416'), 6)
# front and back faces
for s, xe in ((1, 2.055), (-1, -2.055)):
    zt = float(top(xe)); n, m = 24, 10; P = []
    for z in np.linspace(.34, zt, m + 1):
        h = float(side(xe, min(z, zt - .02))); 
        for t in np.linspace(-1, 1, n + 1): P.append((xe + s * .035 * (1 - abs(t) ** 6) * (1 - ((z - .55) / .4) ** 2 * .3), t * h, z))
    k = n + 1; a = (np.arange(m)[:, None] * k + np.arange(n)).ravel(); T = np.concatenate([np.stack([a, a + 1, a + k + 1], 1), np.stack([a, a + k + 1, a + k], 1)]); B.add('body', P, [s, 0, 0], T if s > 0 else T[:, ::-1], PAINT)
X = 2.092; B.box('black', (X - .004, 0, .575), (.03, 1.32, .185), hx('#0E0F10'));
for i in range(6): B.box('chrome' if i in (0, 5) else 'black', (X + .012, 0, .497 + i * .031), (.012, .72, .010), hx('#C9CCCE') if i in (0, 5) else hx('#2A2C2E'))
for y in (.505, -.505): B.box('chrome', (X + .002, y, .575), (.03, .27, .175), hx('#B9BDC0')); B.box('lampF', (X + .017, y, .575), (.012, .245, .15), [1, 1, 1, 0]); [B.box('chrome', (X + .024, y + a, .575), (.002, .002, .14), hx('#D9DCDE')) for a in np.linspace(-.1, .1, 9)]
for y in (.655, -.655): B.box('lampS', (X - .012, y, .575), (.05, .055, .15), hx('#D97A1E'))
B.lathe('chrome', (X + .012, 0, .575), [(.0, 0), (.03, 0)], hx('#A8201C'), 12)
X = -2.092
for y in (.55, -.55): B.box('lampR', (X, y, .655), (.03, .30, .15), [.42, .01, .01, 0]); B.box('lampS', (X - .004, y * 1.18, .655), (.03, .06, .145), hx('#C96A14')); B.box('chrome', (X + .004, y, .655), (.03, .33, .175), hx('#B9BDC0'))
B.box('body', (X, 0, .64), (.012, .56, .15), PAINT); B.box('plate', (X - .010, 0, .625), (.008, .50, .11), [1, 1, 1, 0], faces='x', uv=[[1, 0], [0, 0], [1, 1], [0, 1]]); B.box('plate', (2.170, 0, .40), (.006, .50, .11), [1, 1, 1, 0], faces='X', uv=[[0, 0], [1, 0], [0, 1], [1, 1]])
def bumper(xc, s):
    P, c = [], []; ys = np.linspace(-1, 1, 30); prof = [(0, -.055), (.03, -.05), (.042, -.02), (.042, .02), (.03, .05), (0, .055)]
    path = [(xc - s * .30 * max(0, (abs(t) - .90) / .10) ** 1.5 * 1.0 - s * .02 * t * t, t * .80 + 0, .44) for t in ys]
    for (x, y, z) in path: P += [(x + s * a, y * (1 + a * .15), z + b) for a, b in prof]
    n = len(prof); a = (np.arange(len(ys) - 1)[:, None] * n + np.arange(n - 1)).ravel(); T = np.concatenate([np.stack([a, a + n, a + n + 1], 1), np.stack([a, a + n + 1, a + 1], 1)]); B.add('chrome', P, [s, 0, 0], T if s > 0 else T[:, ::-1], hx('#C4C8CB')); B.tube('black', [(x + s * .046, y * 1.01, z) for x, y, z in path[2:-2]], .013, hx('#161718'), 6); [B.box('black', (xc + s * .05, y, .44), (.03, .05, .15), hx('#161718')) for y in (.42, -.42)]
bumper(2.10, 1); bumper(-2.10, -1)
gap = hx('#0A0A0B')
def line(pts, w=.0045):
    for s in (1, -1): P = [(x, s * (side(x, z) + .0012), z) for x, z in pts]; B.tube('gap', P, w * .8, gap, 4)
line([(.92, z) for z in np.linspace(.27, .92, 14)]); line([(.06, z) for z in np.linspace(.24, .93, 14)]); line([(-.83, .925), (-.83, .80), (-.82, .66), (-.86, .60), *[(WX[1] + (AR + .025) * np.cos(t), WZ + (AR + .025) * np.sin(t)) for t in np.linspace(.9, .25, 8)], (-.79, .235)]); line([(x, .235) for x in np.linspace(-.79, .92, 20)])
for x0, x1, yy in ((1.03, 1.98, .045), (-1.98, -1.10, .05)): [B.tube('gap', [(x, s * (full(x) - yy), top(x) + BOW(x) * (1 - ((full(x) - yy) / full(x)) ** 2) + .0015) for x in np.linspace(x0, x1, 20)], .0035, gap, 4) for s in (1, -1)]
B.tube('gap', [(-1.10, y, top(-1.10) + BOW(-1.1) * (1 - (y / full(-1.1)) ** 2) + .0015) for y in np.linspace(-.70, .70, 14)], .0035, gap, 4)
for s in (1, -1):
    B.tube('chrome', [(x, s * (side(x, .60) + .004), .60) for x in np.linspace(-1.95, 1.95, 60) if min(abs(x - WX[0]), abs(x - WX[1])) > AR + .02 or 1], .007, hx('#B9BDC0'), 6) if 0 else None
    for a, b in ((-1.98, WX[1] - AR - .02), (WX[1] + AR + .02, WX[0] - AR - .02), (WX[0] + AR + .02, 1.96)): B.tube('black', [(x, s * (side(x, .555) + .003), .555) for x in np.linspace(a, b, 20)], .011, hx('#17181A'), 6)
    for x in (.20, -.70): B.box('chrome', (x, s * (side(x, .82) + .014), .82), (.13, .018, .022), hx('#C4C8CB')); B.box('black', (x, s * (side(x, .82) + .003), .815), (.15, .006, .045), hx('#101112'))
    B.box('black', (.74, s * .87, .985), (.05, .15, .10), hx('#151617'), turn=s * .18); B.box('chrome', (.713, s * .872, .985), (.004, .13, .08), [.75, .78, .8, 0], turn=s * .18); B.tube('black', [(.74, s * .785, .95), (.745, s * .83, .965)], .012, hx('#151617'), 6)
    for c in WX: B.tube('gap', [(x, s * (side(x, z) - .004), z) for x, z in arch(c)], .009, hx('#1A1B1C'), 6); [B.quad('gap', *(lambda p, q: [(p[0], s * .74, p[1]), (q[0], s * .74, q[1]), (q[0], s * .40, q[1]), (p[0], s * .40, p[1])])(*pq), hx('#0B0B0C')) for pq in zip(arch(c), arch(c)[1:])]
    B.box('black', (WX[1] - .40, s * .66, .27), (.01, .22, .22), hx('#0E0E0F')); y = s * .30; B.tube('black', [(.93, y - .1, top(.93) + .035), (.80, y + s * .02, top(.80) + .045), (.62, y + s * .22, top(.62) + .035)], .006, hx('#0E0E0F'), 5)
B.box('gap', (0, 0, .25), (3.5, 1.26, .05), hx('#0B0B0C')); B.box('gap', (1.86, 0, .42), (.30, 1.24, .30), hx('#0B0B0C')); B.box('gap', (-1.86, 0, .42), (.30, 1.24, .30), hx('#0B0B0C')); B.tube('chrome', [(-1.9, -.42, .24), (-2.13, -.42, .235)], .021, hx('#5B5550'), 10); B.tube('black', [(.95, -.62, .93), (1.0, -.63, 1.72)], .003, hx('#2A2B2C'), 5)
# inside
IN = hx('#3A2F28'); DK = hx('#191919'); B.box('inside', (0, 0, .33), (2.6, 1.36, .04), DK); B.box('inside', (.80, 0, .80), (.34, 1.42, .22), DK); B.box('inside', (.62, .36, .90), (.10, .34, .10), DK)
for y in (.36, -.36): B.box('inside', (.10, y, .50), (.52, .50, .16), IN); B.box('inside', (-.17, y, .80), (.13, .48, .58), IN, tilt=np.array([[.97, 0, -.24], [0, 1, 0], [.24, 0, .97]])); B.box('inside', (-.26, y, 1.14), (.08, .24, .14), IN)
B.box('inside', (-.62, 0, .52), (.50, 1.22, .16), IN); B.box('inside', (-.84, 0, .74), (.13, 1.24, .40), IN, tilt=np.array([[.95, 0, -.30], [0, 1, 0], [.30, 0, .95]])); B.box('inside', (-.95, 0, .905), (.16, 1.20, .015), DK)
c = np.array([.50, .36, .93]); u, v = np.array([0, 1, 0]), np.array([-.42, 0, .907]); B.tube('inside', [c + .185 * (np.cos(t) * u + np.sin(t) * v) for t in np.linspace(0, 2 * np.pi, 28)], .013, DK, 8); [B.tube('inside', [c - .18 * (np.cos(t) * u + np.sin(t) * v), c + .18 * (np.cos(t) * u + np.sin(t) * v)], .010, DK, 6) for t in (.15, np.pi - .15)]; B.tube('inside', [(.25, 0, 1.30), (.27, 0, 1.24)], .006, DK, 5); B.box('inside', (.27, 0, 1.245), (.02, .18, .05), DK)
# one wheel, at the origin, its outside facing +y
w = Build(); T_ = hx('#141415'); prof = [(.17, -.075), (.21, -.085), (.262, -.082), (.281, -.066), (.285, -.04), (.285, .04), (.281, .066), (.262, .082), (.21, .085), (.17, .075)]
def spin(b, k, prof, col, n=36): P = np.array(prof); A = Build(); A.lathe('q', (0, 0, 0), [(r, h) for r, h in P], col, n); d = A.done()['q']; pos = d['pos'][:, [0, 2, 1]] * [1, 1, 1]; b.add(k, pos, d['nor'][:, [0, 2, 1]], d['tri'][:, ::-1], d['col'])
spin(w, 'tyre', prof, T_); [spin(w, 'tyre', [(.2853, a), (.2795, a + .003), (.2853, a + .006)], hx('#070707'), 36) for a in (-.045, -.018, .010, .037)]; spin(w, 'rim', [(.175, .073), (.172, .05), (.150, .035), (.135, .045), (.10, .062), (.07, .058)], hx('#8E9296')); spin(w, 'rim', [(.072, .06), (.062, .085), (.03, .094), (0, .096)], hx('#C9CCCE')); [w.box('rim', (.118 * np.cos(a), .056, .118 * np.sin(a)), (.034, .012, .022), hx('#151516')) for a in np.linspace(0, 2 * np.pi, 9)[:-1]]; spin(w, 'rim', [(.17, -.07), (0, -.07)], hx('#1A1A1B'))
def smooth_normals(d, cosmax=.80):
    P, T = d['pos'], d['tri']; fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-10; T, fn, ar = T[ok], fn[ok], ar[ok]; un = fn / ar[:, None]; key = np.round(P * 1500).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); C = T.ravel(); face = np.repeat(np.arange(len(T)), 3); vid = inv.ravel()[C]; order = np.argsort(vid, kind='stable'); nor = np.zeros((len(C), 3)); start = np.searchsorted(vid[order], np.arange(vid.max() + 2))
    for v in range(vid.max() + 1):
        q = order[start[v]:start[v + 1]]
        if len(q): fs = face[q]; U = un[fs]; W = (U @ U.T > cosmax) * ar[fs]; nor[q] = W @ U
    nor /= np.linalg.norm(nor, axis=1)[:, None] + 1e-12; k2 = np.column_stack([C, np.round(nor * 100).astype(int)]); _, first, iv = np.unique(k2, axis=0, return_index=True, return_inverse=True); return dict(pos=P[C[first]], nor=nor[first], col=d['col'][C[first]], uv=d['uv'][C[first]], lm=d['lm'][C[first]], tri=iv.reshape(-1, 3))
if __name__ == '__main__':
    arr, meta = {}, dict(parts={}, wheels=[[s * .69, WZ, x] for x in WX for s in (1, -1)]); tot = 0
    for pre, bld in (('', B), ('w.', w)):
        for k, d in bld.done().items():
            if pre == '' and k in ('body', 'chrome'): d = smooth_normals(d)
            P, N = d['pos'][:, [1, 2, 0]], d['nor'][:, [1, 2, 0]]; q, lo, sz = q16(P); n = len(P); k = pre + k; arr[k + '.pos'] = np.column_stack([q, np.zeros(n, np.uint16)]); arr[k + '.nor'] = n8(N); arr[k + '.tri'] = d['tri'].astype(np.uint16); arr[k + '.col'] = np.round(np.clip(d['col'], 0, 1) ** (1/2.2) * 255).astype(np.uint8); meta['parts'][k] = dict(lo=lo, size=sz); tot += len(d['tri'])
            if k == 'plate': arr[k + '.uv'] = np.round(d['uv'] * 65535).astype(np.uint16); meta['parts'][k].update(ulo=[0, 0], us=[1, 1])
    print('car', tot, 'triangles', pack(f'{OUT}/car.bin', meta, arr) // 1024, 'KB', {k: v['pos'].shape[0] for k, v in B.done().items()})

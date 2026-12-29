"""Our own cars, as curves. python3 tools/models/cars.py gazelle|omega|volvo850  ->  tools/models/cars/<name>.glb, then test-cars.mjs and given.py as for anybody else's.
Measured from the published sizes, a drawing or photographs of the real thing. Nobody else's model is in here. How it works is in shape.py"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from shape import *
SEAT, DARK, GREY = '#4A4C52', '#17181A', '#6E7074'
def seat(c, x, y, z, w=.50, h=.62, col=SEAT, head=True, both=True, floor=.22):   # y: the top of the cushion
    back = lambda p: p + np.c_[0 * p[:, 0], 0 * p[:, 0], np.maximum(p[:, 1] - y, -.1) * .22]   # it leans
    def f(p): q = back(p); s = smin(rbox(p, (x, y - .07, z), (w / 2, .075, .25), .05), rbox(q, (x, y + h / 2 - .04, z - .26), (w / 2 - .01, h / 2, .065), .05), .05); s = smin(s, rbox(q, (x, y + h + .055, z - .26), (.12, .085, .05), .04), .02) if head else s; return np.minimum(s, rbox(p, (x, (y + floor) / 2 - .06, z), (w / 2 - .08, (y - floor) / 2, .17), .02))
    c.block('inside', f, (x - w / 2 - .06, floor - .1, z - .60), (x + w / 2 + .06, y + h + .20, z + .32), .028, col, both)
def bench(c, W, y, z, h=.55, col=SEAT): c.block('inside', lambda p: smin(rbox(p, (0, y - .07, z), (W, .075, .25), .05), rbox(p - np.c_[0 * p[:, 0], 0 * p[:, 0], -(p[:, 1] - y) * .22], (0, y + h / 2 - .04, z - .26), (W, h / 2, .065), .05), .05), (0, y - .2, z - .5), (W + .05, y + h + .08, z + .34), .03, col)
def helm(c, x, y, z, r=.19, tilt=.42, col=DARK):   # a steering wheel, on the left
    n = unit(A([0., np.sqrt(1 - tilt ** 2), -tilt])) ; o = A([x, y, z])
    def f(p): q = p - o; h = q @ n; d = np.linalg.norm(q - h[:, None] * n, axis=1); rim = np.hypot(d - r, h) - .0135; s = q[:, 0]; sp = np.maximum(np.abs((q - h[:, None] * n) @ np.cross(n, [1., 0, 0]) + .01) - .016, np.maximum(np.abs(h + .012) - .008, d - r)); return np.minimum(np.minimum(rim, sp), np.minimum(smax(d - .055, np.abs(h + .012) - .022, .02), rod(p, o, o - n * .30, .022)))
    c.block('inside', f, (x - r - .03, y - .30, z - r - .04), (x + r + .03, y + .13, z + r + .16), .011, col, 'L', 1)
def mirror(c, x, y, z, w, h, d, arm, col='#0E0E0F', part='black'):   # the shell, its arm, and the glass in it
    f = lambda p: smin(smax(rbox(p, (x, y, z), (w / 2, h / 2, d / 2), min(d, h) * .42), -rbox(p, (x, y, z - d / 2), (w / 2 - .012, h / 2 - .012, .012), .008), .004), np.minimum.reduce([rod(p, a, b, .011) for a, b in arm]), .012); c.block(part, f, (x - w / 2 - .16, y - h / 2 - .10, z - d / 2 - .08), (x + w / 2 + .03, y + h / 2 + .05, z + d / 2 + .08), .0085, col, True, 1)
    P = Poly([(x - w / 2 + .012, y - h / 2 + .012), (x + w / 2 - .012, y - h / 2 + .012), (x + w / 2 - .012, y + h / 2 - .012), (x - w / 2 + .012, y + h / 2 - .012)], .03).p; n = len(P); c.put('chrome', M(np.r_[np.c_[P, np.full(n, z - d / 2 + .010)], [[x, y, z - d / 2 + .010]]], np.tile([0, 0, -1.], (n + 1, 1)), np.c_[(np.arange(n) + 1) % n, np.arange(n), np.full(n, n)]), '#AEB9C2')
def tyre(c, w, r, rim, wd, n=48):   # wd: how wide. Its outer face is at x = 0
    a, b = -wd, 0.; q = [(rim, a + .010), (rim + .012, a + .002), (rim + (r - rim) * .45, a - .004), (r - .030, a + .004), (r - .008, a + .016), (r, a + .036)]; mid = []
    for g in (-.26, 0, .26): x = (a + b) / 2 + g * wd; mid += [(r, x - .005), (r - .008, x - .003), (r - .008, x + .003), (r, x + .005)]
    m = lathe(q + mid + [(r, b - .036), (r - .008, b - .016), (r - .030, b - .004), (rim + (r - rim) * .45, b + .004), (rim + .012, b - .002), (rim, b - .010)], n); c.put(f'wheel/{w}/tyre', soften(m, 35), '#17181A', False)
def disc(c, w, r, face, holes=(), col='#B9BDC0', n=64, rings=26, dark='#0A0A0B', deep=.05, r0=0.):   # the wheel's face: face(radius, angle) -> how far out; holes: outlines (in y, z) you can see through
    R = np.linspace(r0, r, rings); a = np.linspace(0, 2 * np.pi, n + 1)[:-1]; G, Z = np.meshgrid(R, a, indexing='ij'); v = np.stack([face(G, Z), G * np.sin(Z), G * np.cos(Z)], -1).reshape(-1, 3); i = np.arange(rings * n).reshape(rings, n); j = np.roll(i, -1, 1); t = np.concatenate([np.stack([i[:-1], i[1:], j[1:]], -1).reshape(-1, 3), np.stack([i[:-1], j[1:], j[:-1]], -1).reshape(-1, 3)]); m = M(v, v * 0, t); m = m if np.sum(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])[:, 0]) > 0 else M(v, v * 0, t[:, ::-1]); L = np.zeros(len(m.t), bool); q0 = m
    for P in holes:
        m, ins, src = split(m, P(m.v[:, 2], m.v[:, 1]), ~L); L = L[src] | ins; q = P.p; k = len(q); s = np.r_[np.c_[np.interp(0, [0], [0]) * q[:, 0], q[:, 1], q[:, 0]]]; x = face(np.hypot(q[:, 0], q[:, 1]), np.arctan2(q[:, 1], q[:, 0])); s[:, 0] = x; e = s - [deep * .7, 0, 0]; b = np.arange(k); d = (b + 1) % k; wall = M(np.r_[s, e], np.zeros((2 * k, 3)), np.r_[np.c_[b, d, d + k], np.c_[b, d + k, b + k]]).smooth(); mid = A([0, *q.mean(0)[::-1]]); f = np.einsum('ij,ij->i', wall.face(), (mid - wall.mid()) * [0, 1, 1]) < 0; wall = wall if f.mean() < .5 else wall.back(); c.put(f'wheel/{w}/rim', soften(wall, 50), col, False)
    g = m.only(~L); c.put(f'wheel/{w}/rim', soften(thin([g.smooth()], .0006)[0], 38), col, False)
    if len(holes): c.put(f'wheel/{w}/dark', lathe([(r * .97, -deep), (.02, -deep)], 24), dark, False)
nuts = lambda c, w, x, r, n, col='#8F9396', s=.011: [c.put(f'wheel/{w}/rim', lathe([(s, x - .012), (s, x + .006), (s * .6, x + .012), (.0005, x + .012)], 6).move(A([0, r * np.sin(a), r * np.cos(a)])), col, False) for a in np.arange(n) * 2 * np.pi / n]

# ── ГАЗ-3221, the marshrutka: 1994 to 2003 ──
def gazelle():
    ZF, ZR, R = 1.72, -1.18, .343
    plan = curve([(-2.8, .955), (-2.5, .985), (-1.8, 1.005), (-.5, 1.012), (.9, 1.008), (1.6, .995), (2.1, .965), (2.5, .925), (2.8, .90)], .08)
    sec = curve([(.30, -.075), (.42, -.045), (.62, -.018), (.85, -.004), (1.05, 0), (1.22, -.010), (1.45, -.045), (1.7, -.098), (1.95, -.160), (2.1, -.20), (2.3, -.26)], .03)
    bon = curve([(1.5, 1.41), (1.7, 1.335), (1.88, 1.262), (2.1, 1.168), (2.35, 1.047), (2.52, .950), (2.66, .85)], .03); crown = curve([(0, 0), (.3, .004), (.5, .014), (.68, .034), (.8, .062), (.95, .12)], .03)
    roof = curve([(-2.75, 2.10), (-2.6, 2.135), (-2.3, 2.165), (-1.5, 2.188), (-.5, 2.196), (.2, 2.188), (.6, 2.160), (.90, 2.110), (1.15, 2.045), (1.35, 1.965), (1.5, 1.88)], .05); arc = curve([(-2.7, .17), (-1, .20), (.3, .20), (.7, .17), (1.05, .11), (1.4, .06)], .08)
    scr = curve([(.41, 2.50), (.945, 2.10), (1.265, 1.86), (1.612, 1.60), (1.955, 1.34), (2.40, 1.0)], .02); wrap = curve([(0, 0), (.3, .014), (.5, .042), (.65, .078), (.78, .126), (.88, .175), (1.05, .30)], .03)
    nose = curve([(.3, 2.50), (.5, 2.585), (.66, 2.645), (.78, 2.650), (.86, 2.635), (.94, 2.59), (1.1, 2.45)], .02); bow = curve([(0, 0), (.3, .012), (.5, .040), (.65, .080), (.78, .145), (.88, .25), (.96, .42)], .03)
    tail = curve([(.4, -2.690), (.9, -2.700), (1.3, -2.690), (1.8, -2.655), (2.0, -2.63), (2.2, -2.59)], .03); tbow = curve([(0, 0), (.5, .012), (.8, .035), (.95, .075), (1.05, .12)], .03); floor = curve([(-2.8, .50), (-1.75, .47), (-1.5, .39), (2.2, .39), (2.7, .44)], .05)
    def f0(p):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; w = plan(z) + sec(y); a = np.hypot(z - ZF, y - R); b = np.hypot(z - ZR, y - R)
        side = x - w - .0036 * rise((y - .985) / .026) - .0036 * rise((.665 - y) / .026)   # two creases along the side
        side = side - .016 * bump(np.maximum(b - .425, 0) / .020) * rise((x - .7) / .1) * (y > .2)   # the lips round the back wheels
        bn = (y - bon(z) + crown(x)) * .93; ck = smax((y - roof(z) + arc(z) * (1 - np.sqrt(np.clip(1 - (x / 1.02) ** 2, .0, 1)))) * .98, (z - scr(y) + wrap(x)) * .76, .05); top = smin(bn, ck, .025)
        f = smax(side, top, .055 + .07 * rise((z - 1.35) / .5)); f = smax(f, z - nose(y) + bow(x), .05); f = smax(f, tail(y) + tbow(x) - z, .09); return smax(f, floor(z) - y, .05)
    well = lambda p: np.minimum(smax(np.hypot(p[:, 2] - ZF, p[:, 1] - R) - .415, .52 - np.abs(p[:, 0]), .03), smax(np.hypot(p[:, 2] - ZR, p[:, 1] - R) - .400, .50 - np.abs(p[:, 0]), .03)); f = lambda p: smax(f0(p), -well(p), .012)
    c = Car('gazelle', f, (5.5, 2.075, 2.2)); c.f0 = f
    # Windows, along the side from the photographs; the sliding door on the right has the same glass as the panel opposite
    ck = lambda q: q[:, 1] > 1.2; door = Poly([(1.590, 1.285), (1.560, 1.370), (1.265, 1.800), (1.20, 1.850), (.80, 1.850), (.79, 1.285)], [.05, .04, .06, .06, .06, .05]); W = [Poly([(a, 1.285), (a - .01, 1.86), (b + .01, 1.86), (b, 1.285)], .085) for a, b in ((.10, -.60), (-.735, -1.80), (-1.93, -2.50))]
    c.window('side', door, .018, .006, where=ck); [c.window('side', w, .022, .009, where=ck) for w in W]
    c.window('front', Poly([(-.835, 1.285), (.835, 1.285), (.655, 1.955), (-.655, 1.955)], .10), .030, .008, where=lambda q: (q[:, 2] > 1.0) & (q[:, 1] > 1.2)); c.window('rear', Poly([(.055, 1.26), (.80, 1.26), (.70, 1.83), (.055, 1.83)], .07), .020, .008, where=lambda q: q[:, 2] < -2.4)
    dF = lambda p: np.hypot(p[:, 2] - ZF, p[:, 1] - R); lampP = Poly([(.435, .668), (.752, .674), (.750, .866), (.440, .872)], .016); corner = Poly([(.762, .674), (.902, .680), (.897, .858), (.760, .866)], .016); grille = Poly([(-.415, .672), (.415, .672), (.400, .868), (-.400, .868)], .03); V = lambda P: (lambda p: P(p[:, 0], p[:, 1])); fr = lambda q, n: (q[:, 2] > 2.1) & (n[:, 2] > .05) & (q[:, 1] < 1)
    P = c.shell((0, .25, -2.85), (1.12, 2.28, 2.80), [(ZF, R, .415, .52), (ZR, R, .400, .50)], [('lamp', '#FFFFFF', V(lampP), fr), ('corner', '#FFFFFF', V(corner), fr), ('grille', '#0B0B0C', V(grille), fr), ('blink', '#D9761E', lambda p: Poly([(1.875, .945), (1.965, .945), (1.965, .985), (1.875, .985)], .012)(p[:, 2], p[:, 1]), lambda q, n: (n[:, 0] > .4) & (q[:, 1] < 1.1) & (q[:, 1] > .9)), ('taill', '#8E1210', lambda p: Poly([(.835, .86), (1.1, .86), (1.1, 1.20), (.835, 1.20)], .012)(p[:, 0], p[:, 1]), lambda q, n: (q[:, 2] < -2.45) & (n[:, 2] < -.10))], under=.56)
    for name, col, m in P:
        if name == 'lamp': c.lamp(m, 'front', lampP, lambda u, v: .016 + .040 * np.clip(1 - ((u - .595) / .175) ** 2 * .8 - ((v - .770) / .115) ** 2 * .5, 0, 1), .014, finer=2); c.block('chrome', lambda p: np.linalg.norm((p - (.595, .770, 2.585)) * [1, 1, .5], axis=1) - .020, (.56, .74, 2.53), (.63, .80, 2.64), .010, '#D9D2B8')
        elif name == 'corner': c.lamp(m, 'front', corner, lambda u, v: .020 + 0 * u, .012, 'trimc', '#B9BEC2')
        elif name == 'grille': c.lamp(m, 'front', grille, lambda u, v: .045 + 0 * u, .008, 'black', '#0A0A0B', False, 0)
        elif name == 'taill':
            for k, q, a in (('lampR', '#8E1210', .975), ('trimc', '#A5A9AC', 1.06), ('trimc', '#B0561A', 1.3)): m, ins, _ = split(m, m.v[:, 1] - a); c.put(k, m.only(ins), q); m = m.only(~ins)
        elif name == 'blink': c.put('trimc', m, col)
        else: c.put(name, m, col)
    # The front: a pale frame round the grille, three rows of bars, the badge; a black bumper that runs round into the arches
    sil = '#A9ADB0'; c.line('black', 'front', Poly([(-.425, .662), (.425, .662), (.410, .880), (-.410, .880)], .035).walk(.03), [(-.014, 0), (-.012, .010), (.012, .010), (.014, 0)], sil, both=False, closed=True, raw=True)
    [c.line('black', 'front', [(-.412, y), (.412, y)], [(-.007, -.012), (-.006, .003), (.006, .003), (.007, -.012)], sil, both=False) for y in (.733, .802)]; [c.line('black', 'front', [(x, .675), (x * .985, .865)], [(-.005, -.03), (-.004, -.002), (.004, -.002), (.005, -.03)], '#151517') for x in (.075, .150, .225, .300, .365)]
    def bumper(p): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; o = smax(x - (plan(z) + .028) + .05 * rise((.47 - y) / .15), z - (2.75 - .012 * rise((y - .56) / .02) - .05 * rise((.47 - y) / .14)) + bow(x) * .92, .10); q = smax(smax(o, np.abs(y - .515) - .143, .030), 2.10 - z, .02); q = smax(q, -(o + .055), .01); return smax(q, .425 - dF(p), .02)
    c.block('black', bumper, (0, .34, 2.05), (1.0, .69, 2.80), .017, '#1A1B1D')
    def band(p): x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; d = dF(p); return smax(smax(np.abs(d - .443) - .030, np.abs(f0(p)) - .017, .012), np.maximum(.40 - y, .8 - x), .01)
    c.block('black.soft', band, (.80, .36, ZF - .52), (1.08, .86, ZF + .52), .014, '#1A1B1D')
    bf = lambda pts, prof, col, part='black': (lambda q: c.put(part, sweep(q[0][q[2]], q[1][q[2]], prof), col, False))(c.onto('front', pts, bumper)); xs = np.linspace(-.20, .20, 12)
    [bf(np.c_[xs, xs * 0 + y], [(-.008, .0015), (.008, .0015)], '#040405') for y in (.590, .565, .615)]
    c.put('plate', sweep(*(lambda q: (q[0], q[1]))(c.onto('front', [(-.23, .475), (.23, .475)], bumper)), [(-.0575, .012), (.0575, .012)]), '#E8E8E4', False)
    # The back: bumper, doors, plate, handles
    c.block('black', lambda p: smax(smax(np.abs(p[:, 1] - .555) - .055, (-2.750 + tbow(np.abs(p[:, 0])) * 1.1) - p[:, 2], .03), np.maximum(np.abs(p[:, 0]) - plan(p[:, 2]) - .012, p[:, 2] + 2.45), .03), (0, .47, -2.80), (1.05, .64, -2.42), .018, '#1A1B1D')
    c.line('gap', 'rear', [(0, .62), (0, 2.02)], [(-.004, .001), (.004, .001)], '#050506', both=False); c.gap('rear', [(.0, 2.02), (.70, 2.02), (.80, 1.90), (.90, 1.30), (.91, 1.21)]); c.gap('rear', [(.82, .86), (.82, .625), (0, .625)]); c.put('plate', (lambda q: sweep(q[0], q[1], [(-.0575, .008), (.0575, .008)]))(c.onto('rear', [(-.56, .80), (-.10, .80)])), '#E8E8E4', False); c.line('black', 'rear', [(-.09, 1.10), (-.09, 1.02)], [(-.02, 0), (-.016, .02), (.016, .02), (.02, 0)], '#121213', both=False)
    [c.line('black', 'rear', [(.86, y), (.80, y)], [(-.022, 0), (-.018, .014), (.018, .014), (.022, 0)], '#1A1B1D') for y in (.72, 1.32, 1.86)]
    # Doors: the driver's and passenger's, then the sliding one on the right with its rail
    c.gap('side', [(1.645, .85), (1.645, 1.10), *bend([(1.640, 1.22), (1.61, 1.36), (1.30, 1.835), (1.20, 1.905)]), (.72, 1.915), (.655, 1.87), (.655, .43)]); c.gap('side', [(.655, .43), (1.33, .43)]); [c.gap('side', q, 'R') for q in ([(.15, .43), (.15, 1.905), (-.67, 1.905), (-.67, .75), (-.70, .70)], [(.15, .43), (-.62, .43)])]; c.line('black', 'side', [(-.74, 1.115), (-2.36, 1.115)], [(-.011, .001), (-.008, .006), (.008, .006), (.011, .001)], '#141416', both='R')
    c.gap('front', [*bend([(.80, 1.225), (.848, 1.08), (.870, .96), (.866, .905), (.845, .889)], 6), (.42, .893), (0, .896)], step=.02)
    c.line('black', 'side', [(1.12, 1.955), (.95, 1.975), (.4, 1.99), (-2.56, 1.985)], [(-.011, 0), (-.010, .014), (.004, .018), (.011, 0)], '#141416')   # the gutter
    c.line('black', 'side', [(1.235, 1.29), (1.235, 1.815)], [(-.013, 0), (-.010, .008), (.010, .008), (.013, 0)], '#0F0F10')
    hd = [(-.016, 0), (-.014, .022), (.010, .026), (.016, 0)]; c.line('black', 'side', [(.86, 1.075), (.72, 1.075)], hd, '#121213'); c.line('black', 'side', [(.03, 1.13), (.03, 1.03)], hd, '#121213', both='R')
    mirror(c, 1.150, 1.42, 1.50, .175, .270, .075, [((1.10, 1.36, 1.52), (.965, 1.255, 1.55)), ((1.10, 1.48, 1.52), (.965, 1.265, 1.50))])
    # Wipers, the vents below the screen, a step under the sliding door, mudflaps
    for x0, x1 in ((.66, .08), (-.06, -.62)):   # two wipers, resting along the bottom of the glass
        q, n, _ = c.onto('front', np.c_[np.linspace(x0, x1, 9), np.linspace(1.345, 1.330, 9)]); c.put('black', sweep(q, n, [(-.007, .008), (-.004, .020), (.004, .020), (.007, .008)]), '#0C0C0D', False); q, n, _ = c.onto('front', np.c_[np.linspace((x0 + x1) / 2, x1 - .04, 7), np.linspace(1.340, 1.262, 7)]); c.put('black', sweep(q + n * .016, n, [(-.008, 0), (0, .008), (.008, 0)]), '#0C0C0D', False)
    [c.line('black', 'top', [(x - .14, 1.955 - x * x * .22), (x + .14, 1.94 - x * x * .22)], [(-.024, .001), (-.022, .005), (.022, .005), (.024, .001)], '#141416') for x in (.42,)]
    c.block('black', lambda p: np.minimum(rbox(p, (-.93, .345, .30), (.115, .016, .60), .014), np.minimum(rod(p, (-.86, .34, -.1), (-.80, .43, -.1), .014), rod(p, (-.86, .34, .70), (-.80, .43, .70), .014))), (-1.07, .31, -.34), (-.76, .46, .94), .014, '#3A3B3D', 'L'); [c.block('black', lambda p, z=z, h=h: rbox(p, (.86, h, z), (.12, .16, .008), .007), (.72, h - .18, z - .02), (1.0, h + .18, z + .02), .012, '#121213', True, 1) for z, h in ((ZF - .47, .33), (ZR - .46, .36))]
    c.block('gap', lambda p: rbox(p, (0, .42, -.1), (.42, .10, 2.35), .05), (0, .30, -2.5), (.48, .54, 2.3), .05, '#0A0A0B'); c.block('black', lambda p: np.hypot(p[:, 0] + .45, p[:, 1] - .36) - .03 + 9 * np.maximum(np.abs(p[:, 2] + 2.45) - .28, 0), (-.50, .31, -2.76), (-.40, .41, -2.14), .012, '#2A2725', 'L')
    # Inside: thirteen seats, a dashboard, a wheel
    c.lining(lambda p: smax(smax(.62 - p[:, 1], p[:, 2] - 1.80, .05), -2.60 - p[:, 2], .05), (0, .55, -2.75), (1.05, 2.25, 1.95), .040, .025, 1.24, '#5A5C60', '#A9A69C')
    c.block('inside', lambda p: smax(rbox(p, (0, 1.05, 1.60), (.88, .19, .24), .08), c.f0(p) + .05, .03), (0, .82, 1.30), (.95, 1.28, 1.90), .025, '#232427'); helm(c, .44, 1.27, 1.29, .205, .62); seat(c, .44, 1.00, .77, .50, .62, floor=.60)
    for z in (-.10, -.85, -1.60, -2.18): seat(c, .62, 1.02, z, .44, .58, '#54463C', False, floor=.60); seat(c, .17, 1.02, z, .42, .58, '#54463C', False, 'L', .60) if z < -1 else None
    # Wheels: steel, with a domed cap at the front; pairs at the back, dished
    rim = .213; tyre(c, 'a', R, rim, .180); tyre(c, 'b', R, rim, .180); slot = lambda k, n, r0, r1, wd: Poly([(np.cos(q) * r, np.sin(q) * r) for q, r in [(k * 2 * np.pi / n + s * wd, r) for s, r in ((-1, r0), (-1, r1), (0, r1 + .003), (1, r1), (1, r0), (0, r0 - .002))]], .010)
    front = curve([(0, .020), (.055, .020), (.066, .012), (.070, -.018), (.105, -.020), (.125, -.036), (.165, -.048), (.180, -.066), (.196, -.060), (.203, -.022), (.212, -.004), (.216, -.006)], .0015, .0005); back = curve([(0, -.040), (.060, -.040), (.070, -.050), (.074, -.112), (.115, -.115), (.150, -.105), (.180, -.095), (.196, -.075), (.203, -.022), (.212, -.004), (.216, -.006)], .0015, .0005)
    H = [slot(k, 8, .138, .162, .20) for k in range(8)]; disc(c, 'a', .216, lambda r, a: front(r), H, '#C3C5C2', 64, 40); disc(c, 'b', .216, lambda r, a: back(r), H, '#C3C5C2', 64, 40, deep=.13); nuts(c, 'a', -.016, .090, 6); nuts(c, 'b', -.108, .092, 6)
    c.hub = dict(FL=('a', .945, R, ZF), FR=('a', .945, R, ZF), RL=('b', .975, R, ZR), RR=('b', .975, R, ZR)); return c

# ── Saloons and estates: a body as wide as the drawing says at each height and place, with a cabin standing on it ──
def body(D):
    g = {k: (curve(*v) if isinstance(v, tuple) and isinstance(v[0], list) else v) for k, v in D.items()}; zf, zr, yw, ra, xin = D['wheels']
    def f0(p):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; a, b = np.hypot(z - zf, y - yw), np.hypot(z - zr, y - yw); d = np.minimum(a, b)
        side = x - g['plan'](z) - g['sec'](y) - D['lip'] * bump(np.maximum(d - ra - .012, 0) / .026) * rise((x - .6) / .1) - D['more'](x, y, z); deck = (y - g['deck'](z) + g['crown'](x) * g['cs'](z)) * .95
        low = smax(side, deck, D['k'][0]); low = smax(low, z - g['nose'](y) + g['bow'](x), D['k'][1]); low = smax(low, g['tail'](y) + g['tbow'](x) - z, D['k'][2]); low = smax(low, g['floor'](z) - y, .05)
        top = smax(x - g['cab'](y) + g['taper'](z), (y - g['roof'](z) + g['arc'](x)) * .98, D['k'][3]); top = smax(top, (z - g['scr'](y) + g['wrap'](x) * g['ws'](y)) * D['rake'][0], D['k'][4]); top = smax(top, (g['back'](y) + g['bwrap'](x) * g['bs'](y) - z) * D['rake'][1], D['k'][4]); top = smax(top, D['belt'] - y, .02)
        return smin(low, top, D['k'][5])
    well = lambda p: np.minimum(*[smax(np.hypot(p[:, 2] - z, p[:, 1] - yw) - ra, xin - np.abs(p[:, 0]), .03) for z in (zf, zr)]); return (lambda p: smax(f0(p), -well(p), .012)), f0
def alloy(c, w, R, rim, wd, n, spoke, face, col='#A9ADB1', gap=(.075, .180), nut=.055):   # spoke: half the width of a spoke, at the middle and at the rim, in metres
    tyre(c, w, R, rim, wd); H = []
    for k in range(n):
        A0, A1 = [(k + s) * 2 * np.pi / n for s in (0, 1)]; pt = lambda r, a, q: (np.cos(a + q / r) * r, np.sin(a + q / r) * r); r0, r1 = gap; outer = [(np.cos(t) * r1, np.sin(t) * r1) for t in np.linspace(A0 + spoke[1] / r1, A1 - spoke[1] / r1, 6)]; a, b = pt(r0, A0, spoke[0]), pt(r0, A1, -spoke[0]); H.append(Poly([a, *outer, b], [.008] + [.006] + [0] * 4 + [.006] + [.008], 3))
    disc(c, w, rim + .004, lambda r, a: face(r), H, col, 70, 30, deep=.09); nuts(c, w, float(face(nut)) + .004, nut, 5, '#6D7174', .009)
def handle(c, z, y, w=.19, h=.044, col='#FFFFFF', part='body'):   # a dark hollow in the door, and the grip across it
    q, n, _ = c.onto('side', [(z, y)]); q, n = q[0], n[0]; P = Poly([(z - w / 2, y - h / 2), (z + w / 2, y - h / 2), (z + w / 2, y + h / 2), (z - w / 2, y + h / 2)], h * .45); e = P.walk(.012); a, b, ok = c.onto('side', e); k = len(a); m = M(np.r_[a + b * .0025, [q + n * .0025]], np.r_[b, [n]], np.c_[np.arange(k), (np.arange(k) + 1) % k, np.full(k, k)]); f = np.einsum('ij,ij->i', m.face(), m.n[m.t].mean(1)) < 0; m.t[f] = m.t[f][:, ::-1]; c.put('gap.fine', m, '#0A0A0B')
    o = q + n * .012 + A([0, .006, 0]); c.block(part + '.fine', lambda p: smax(rbox(p, o, (.011, .013, w / 2 - .004), .009), q[0] - .004 - p[:, 0], .004), o - A([.03, .03, w / 2 + .02]), o + A([.03, .03, w / 2 + .02]), .008, col, True, 1)
def common(c, D, areas):   # the plain parts go straight in; the lamps, grille and so on come back to be finished
    zf, zr, yw, ra, xin = D['wheels']; P = c.shell(*D['box'], [(zf, yw, ra, xin), (zr, yw, ra, xin)], areas, under=.24); rest = []
    for name, col, m in P:
        if name in ('body', 'glass', 'black', 'gap'): c.put(name, m, col)
        else: rest.append((name, col, m))
    c.block('gap', lambda p: rbox(p, (0, .245, -.1), (.55, .06, 1.9), .04), (0, .17, -2.1), (.62, .33, 1.9), .05, '#0A0A0B'); return rest
def cabin(c, D, x, y, z, room, belt, dash, inside=('#3A3C41', '#A5A196'), cloth='#3C3F46', back=(.46, -.86)):   # y: top of the cushion
    zb, zd = room; c.lining(lambda p: smax(smax(.235 - p[:, 1], p[:, 2] - zd, .05), zb - p[:, 2], .05), (0, .18, zb - .1), (.95, 1.5, zd + .1), .040, .025, belt, *inside); seat(c, x, y, z, .50, .56, cloth); bench(c, .60, back[0], back[1], .54, cloth)
    c.block('inside', lambda p: smax(rbox(p, (0, dash[0], dash[1]), (.72, .13, .24), .07), c.f(p) + .045, .03), (0, dash[0] - .17, dash[1] - .3), (.78, dash[0] + .17, dash[1] + .3), .025, '#1D1E21'); c.block('inside', lambda p: rbox(p, (0, .33, .15), (.085, .10, .60), .04), (0, .2, -.5), (.12, .46, .8), .03, '#1D1E21')

# ── Opel Omega B, as sold from 1999 to 2003 ──
def omega():
    crease = curve([(-2.3, .915), (-1.5, .912), (-.5, .888), (.5, .862), (1.3, .828), (1.9, .770), (2.2, .72)], .08)
    D = dict(wheels=(1.448, -1.282, .327, .362, .56), belt=.93, lip=.012, k=(.075, .05, .07, .055, .035, .016), rake=(.80, .80), box=((0, .10, -2.55), (.98, 1.52, 2.55)),
        plan=([(-2.5, .800), (-2.1, .848), (-1.6, .880), (-.8, .888), (.8, .888), (1.5, .884), (1.9, .862), (2.2, .825), (2.5, .77)], .06), sec=([(.15, -.090), (.25, -.052), (.35, -.028), (.5, -.010), (.62, -.001), (.72, 0), (.80, -.012), (.88, -.040), (.96, -.085), (1.05, -.14)], .025),
        deck=([(-2.5, .975), (-2.35, 1.005), (-2.15, 1.035), (-1.84, 1.058), (-1.5, 1.098), (-1, 1.115), (0, 1.105), (.6, 1.090), (.95, 1.055), (1.25, .988), (1.5, .948), (1.75, .908), (2.0, .858), (2.2, .795), (2.33, .735), (2.5, .64)], .03), crown=([(0, 0), (.3, .008), (.5, .028), (.65, .062), (.75, .108), (.85, .175), (.95, .27)], .03), cs=lambda z: 1 - .15 * rise((1.2 - z) / .4) + .05 * rise((-1.6 - z) / .4),
        nose=([(.10, 2.24), (.20, 2.355), (.28, 2.420), (.38, 2.449), (.505, 2.446), (.525, 2.420), (.545, 2.366), (.60, 2.352), (.74, 2.300), (.85, 2.20)], .006), bow=([(0, 0), (.25, .010), (.40, .034), (.55, .088), (.65, .146), (.74, .235), (.80, .335), (.86, .50), (.95, .8)], .03),
        tail=([(.15, -2.24), (.25, -2.340), (.36, -2.425), (.45, -2.449), (.605, -2.447), (.622, -2.425), (.638, -2.378), (.80, -2.372), (.93, -2.345), (1.0, -2.31), (1.1, -2.22)], .006), tbow=([(0, 0), (.4, .018), (.6, .055), (.7, .100), (.78, .175), (.83, .275), (.88, .45), (.95, .7)], .03), floor=([(-2.5, .275), (-2.2, .25), (-1.7, .205), (-.9, .200), (1.1, .200), (2.0, .185), (2.4, .20)], .04),
        cab=([(.5, .80), (.90, .800), (.97, .783), (1.1, .722), (1.25, .645), (1.38, .565), (1.5, .48)], .03), taper=([(-2.0, .14), (-1.6, .075), (-1.3, .030), (-1.0, .004), (0, 0), (.7, 0), (1.0, .012), (1.3, .05)], .06), roof=([(-1.6, 1.21), (-1.3, 1.315), (-1.1, 1.383), (-1.0, 1.408), (-.75, 1.437), (-.4, 1.449), (-.1, 1.445), (.15, 1.428), (.38, 1.390), (.6, 1.32)], .04), arc=([(0, 0), (.3, .010), (.5, .032), (.6, .055), (.7, .09)], .03),
        scr=([(.5, 1.95), (.975, 1.215), (1.10, 1.010), (1.24, .755), (1.34, .510), (1.392, .370), (1.6, -.2)], .02), wrap=([(0, 0), (.25, .022), (.5, .098), (.65, .170), (.75, .240), (.9, .37)], .03), ws=lambda y: 1 - .42 * rise((y - .98) / .40), back=([(.5, -2.9), (1.055, -1.880), (1.17, -1.625), (1.27, -1.385), (1.375, -1.100), (1.6, -.5)], .02), bwrap=([(0, 0), (.3, .035), (.5, .120), (.65, .240), (.72, .320), (.85, .5)], .03), bs=lambda y: 1 - .72 * rise((y - 1.05) / .33),
        more=lambda x, y, z: .010 * rise((.530 - y) / .010) * rise((z - 1.70) / .05) + .010 * rise((.612 - y) / .010) * rise((-1.60 - z) / .05) + .0035 * bump((y - crease(z)) / .016) * rise((2.1 - z) / .2))
    f, f0 = body(D); c = Car('omega', f, (4.898, 1.776, 1.455)); c.f0 = f; zf, zr, yw, ra, _ = D['wheels']
    ck = lambda q: q[:, 1] > .90; kw = dict(rubber=.015, proud=.004, where=ck)
    c.window('side', Poly([(.900, .955), (.80, 1.045), (.62, 1.165), (.42, 1.262), (.20, 1.330), (.0, 1.352), (-.185, 1.356), (-.130, .965)], [.02, 0, 0, 0, 0, 0, .02, .02]), **kw); c.window('side', Poly([(-.258, 1.356), (-.55, 1.354), (-.74, 1.336), (-.848, 1.302), (-.858, .984), (-.222, .968)], [.02, 0, 0, .02, .02, .02]), **kw); c.window('side', Poly([(-.892, 1.286), (-1.0, 1.215), (-1.09, 1.105), (-1.145, .992), (-.900, .986)], [.01, 0, 0, .02, .01]), **kw)
    c.window('front', Poly([(-.725, .985), (-.36, 1.0), (.36, 1.0), (.725, .985), (.548, 1.352), (0, 1.372), (-.548, 1.352)], [.03, 0, 0, .03, .05, 0, .05]), rubber=.022, proud=.003, where=lambda q: (q[:, 2] > .25) & (q[:, 1] > .92)); c.window('rear', Poly([(-.655, 1.070), (0, 1.078), (.655, 1.070), (.530, 1.338), (0, 1.352), (-.530, 1.338)], [.05, 0, .05, .05, 0, .05]), rubber=.020, proud=.003, where=lambda q: (q[:, 2] < -.95) & (q[:, 1] > 1.02))
    head = lambda p: smax(smax(.552 - p[:, 1], p[:, 1] - .690 + .20 * np.maximum(p[:, 0] - .52, 0) ** 1.5, .012), smax(.392 + (p[:, 1] - .552) * .55 - p[:, 0], 1.955 + .10 * np.abs(p[:, 1] - .63) - p[:, 2], .02), .02)
    tl = lambda p: smax(smax(.732 - p[:, 1], p[:, 1] - .912, .02), smax(.332 + .22 * np.maximum(p[:, 1] - .80, 0) - p[:, 0], p[:, 2] + 2.085 + .35 * (p[:, 1] - .73), .02), .02); fr = lambda q, n: q[:, 2] > 1.9; bk = lambda q, n: q[:, 2] < -1.95; grille = Poly([(-.312, .546), (.312, .546), (.362, .672), (-.362, .672)], .012); low = Poly([(-.765, .238), (.765, .238), (.765, .318), (-.765, .318)], .015); V = lambda P: (lambda p: P(p[:, 0], p[:, 1]))
    for name, col, m in common(c, D, [('head', '#FFF', head, fr), ('grille', '#0B0B0C', V(grille), lambda q, n: (q[:, 2] > 2) & (q[:, 1] > .53)), ('low', '#0B0B0C', V(low), lambda q, n: (q[:, 2] > 2) & (n[:, 2] > .3)), ('tail', '#8E1210', tl, bk)]):
        if name == 'head':
            m, ins, _ = split(m, .772 - m.v[:, 0]); c.put('trimc', m.only(ins), '#AE8450'); m = m.only(~ins); dish = lambda u, v, x, r: np.sqrt(np.clip(1 - ((u - x) ** 2 + (v - .618) ** 2) / r ** 2, 0, 1)); c.lamp(m, 'front', head, lambda u, v: .012 + .040 * np.maximum(dish(u, v, .640, .068), dish(u, v, .500, .058)), .012, finer=2)
            for x, r in ((.640, .017), (.500, .013)): q, n, _ = c.onto('front', [(x, .618)]); e = q[0] - A([0, 0, .034]); c.block('chrome', lambda p: np.linalg.norm(p - e, axis=1) - r, e - .03, e + .03, .009, '#D9D2B8')
        elif name == 'grille': c.lamp(m, 'front', grille, lambda u, v: .030 + 0 * u, .008, 'black', '#0A0A0B', False, 0)
        elif name == 'low':
            c.lamp(m, 'front', low, lambda u, v: .040 + 0 * u, .010, 'black', '#0C0C0D', False, 0); q, n, _ = c.onto('front', [(.640, .278)]); e = q[0] - A([0, 0, .018]); c.block('chrome', lambda p: rbox(p, e, (.062, .030, .014), .010), e - .08, e + .08, .009, '#BFC4C8')
        elif name == 'tail':
            m, ins, _ = split(m, m.v[:, 1] - .826); c.put('lampR', m.only(ins), '#8E1210'); m = m.only(~ins); m, ins, _ = split(m, .60 - m.v[:, 0]); c.put('trimc', m.only(ins), '#A04A18'); c.put('trimc', m.only(~ins), '#8F8A8A')
    sil = '#AEB2B5'; c.line('chrome', 'front', Poly([(-.318, .540), (.318, .540), (.370, .678), (-.370, .678)], .016).walk(.03), [(-.008, -.002), (-.006, .008), (.006, .008), (.008, -.002)], sil, both=False, closed=True, raw=True); [c.line('chrome', 'front', [(-.31 - (y - .546) * .38, y), (.31 + (y - .546) * .38, y)], [(-.0055, -.012), (-.004, .001), (.004, .001), (.0055, -.012)], sil, both=False) for y in (.577, .608, .640)]
    c.line('body', 'side', [(1.075, .548), (-.905, .556)], [(-.036, -.002), (-.032, .007), (-.02, .0095), (.02, .0095), (.032, .007), (.036, -.002)], '#FFFFFF'); [c.line('gap', 'side', [(1.09, .548 + g), (-.92, .556 + g)], [(-.002, .001), (.002, .001)], '#050506') for g in (-.038, .038)]
    c.gap('front', bend([(0, .527), (.45, .527), (.72, .527), (.845, .527)])); c.gap('side', [(1.98, .527), (1.80, .530)]); c.gap('rear', [(0, .628), (.58, .628), (.80, .628)]); c.gap('side', [(-2.18, .628), (-1.62, .628)]); c.gap('side', [(1.79, .53), (1.795, .40)])
    c.gap('side', [*bend([(.93, .925), (.975, .80), (.985, .66), (.975, .50), (.945, .285)]), (-.185, .285), (-.905, .285)]); c.gap('side', bend([(-.190, .285), (-.172, .45), (-.165, .65), (-.172, .85), (-.188, .945)])); c.gap('side', bend([(-1.185, .965), (-1.180, .85), (-1.150, .72), (-1.118, .655)])); c.gap('side', [*bend([(.955, .94), (.72, 1.128), (.50, 1.250), (.25, 1.342), (0, 1.374)], 6), (-.55, 1.376), *bend([(-.76, 1.358), (-.92, 1.294), (-1.08, 1.160), (-1.185, .965)], 6)])
    c.gap('top', [*bend([(.605, 1.02), (.50, 1.40), (.40, 1.90), (.385, 2.18)]), (.37, 2.27)]); c.gap('top', [(0, 2.285), (.37, 2.27)]); c.gap('rear', [(.655, 1.03), (.615, .94), (.60, .80), (.575, .66), (0, .655)]); c.gap('side', Poly([(-1.44, .83), (-1.60, .83), (-1.60, .93), (-1.44, .93)], .02).walk(.02), both='R', closed=True)
    handle(c, .02, .792); handle(c, -.945, .815)
    mirror(c, .905, 1.035, .72, .175, .125, .10, [((.86, 1.0, .74), (.775, .965, .80)), ((.86, 1.02, .74), (.77, .985, .74))], '#FFFFFF', 'body')
    for x0, x1 in ((.60, .02), (-.08, -.64)): q, n, _ = c.onto('front', np.c_[np.linspace(x0, x1, 9), np.linspace(1.030, 1.022, 9)]); c.put('black.fine', sweep(q, n, [(-.006, .006), (-.004, .016), (.004, .016), (.006, .006)]), '#0C0C0D', False)
    c.line('black', 'top', bend([(0, 1.262), (.25, 1.238), (.5, 1.158), (.65, 1.085), (.73, 1.025)]), [(-.022, .0015), (-.018, .004), (.018, .004), (.022, .0015)], '#0D0D0E')
    c.put('plate', sweep(*c.onto('front', [(-.23, .420), (.23, .420)])[:2], [(-.0575, .010), (.0575, .010)]), '#E8E8E4', False); c.put('plate', sweep(*c.onto('rear', [(-.23, .430), (.23, .430)])[:2], [(-.0575, .010), (.0575, .010)]), '#E8E8E4', False); c.line('chrome', 'rear', [(-.16, .755), (.16, .755)], [(-.012, 0), (-.008, .010), (.008, .010), (.012, 0)], '#9FA4A8', both=False)
    c.block('chrome', lambda p: np.maximum(np.hypot(p[:, 0] - .34, p[:, 1] - .235) - .030, np.maximum(p[:, 2] + 2.12, -2.39 - p[:, 2])), (.29, .19, -2.42), (.39, .28, -2.08), .010, '#6E7072', 'L')
    cabin(c, D, .38, .40, .06, (-1.52, 1.02), .97, (.80, .80)); helm(c, .38, .84, .47); face = curve([(0, .000), (.030, .000), (.036, -.004), (.066, -.012), (.10, -.020), (.17, -.026), (.186, -.020), (.198, -.004), (.207, -.002)], .0015, .0005)
    alloy(c, 'a', .327, .203, .215, 7, (.026, .020), face); c.hub = {k: ('a', .858, .327, z) for k, z in (('FL', zf), ('FR', zf), ('RL', zr), ('RR', zr))}; return c

# ── Volvo 850 estate ──
def volvo850():
    zf, zr, yw, ra = 1.357, -1.308, .312, .346; mould = lambda y: rise((y - .508) / .012) * rise((.577 - y) / .012)
    D = dict(wheels=(zf, zr, yw, ra, .56), belt=.92, lip=.010, k=(.045, .035, .055, .050, .030, .014), rake=(.86, .97), box=((0, .10, -2.45), (.98, 1.50, 2.45)),
        plan=([(-2.4, .800), (-2.0, .848), (-1.6, .868), (-1.0, .880), (.7, .880), (1.35, .876), (1.9, .840), (2.2, .806), (2.4, .78)], .06), sec=([(.15, -.080), (.25, -.045), (.35, -.022), (.5, -.008), (.65, 0), (.78, -.002), (.86, -.016), (.93, -.050), (.98, -.085), (1.05, -.16)], .018),
        deck=([(-2.5, 1.075), (.3, 1.075), (.8, 1.035), (1.03, .985), (1.18, .966), (1.51, .930), (1.838, .884), (2.085, .836), (2.22, .800), (2.30, .765), (2.5, .60)], .02), crown=([(0, 0), (.3, .004), (.5, .012), (.65, .030), (.75, .062), (.82, .112), (.88, .19), (.95, .32)], .025), cs=lambda z: 1 + 0 * z,
        nose=([(.15, 2.18), (.24, 2.275), (.32, 2.325), (.44, 2.350), (.584, 2.355), (.594, 2.342), (.608, 2.266), (.70, 2.260), (.78, 2.246), (.86, 2.17)], .005), bow=([(0, 0), (.25, .005), (.4, .018), (.6, .058), (.7, .098), (.78, .165), (.84, .280), (.88, .43), (.95, .75)], .025),
        tail=([(.15, -2.10), (.27, -2.26), (.36, -2.340), (.45, -2.358), (.590, -2.355), (.608, -2.338), (.626, -2.272), (.83, -2.238), (.95, -2.214), (1.02, -2.15), (1.1, -1.9)], .005), tbow=([(0, 0), (.4, .012), (.6, .036), (.7, .068), (.78, .130), (.84, .240), (.88, .39), (.95, .7)], .025), floor=([(-2.4, .30), (-2.0, .27), (-1.65, .230), (1.7, .200), (2.2, .22)], .04),
        cab=([(.5, .795), (.92, .797), (.97, .784), (1.1, .736), (1.25, .674), (1.36, .622), (1.5, .55)], .025), taper=([(-2.3, .024), (-1.6, .008), (-1.0, 0), (.5, 0), (.85, .012), (1.2, .06)], .06), roof=([(-2.4, 1.345), (-2.12, 1.392), (-1.9, 1.412), (-1.37, 1.424), (-.753, 1.424), (-.218, 1.415), (.111, 1.397), (.276, 1.374), (.5, 1.31)], .03), arc=([(0, 0), (.4, .008), (.55, .022), (.62, .040), (.7, .08)], .03),
        scr=([(.5, 1.80), (.971, 1.030), (1.172, .695), (1.333, .368), (1.392, .235), (1.6, -.25)], .02), wrap=([(0, 0), (.25, .022), (.5, .098), (.65, .178), (.73, .240), (.9, .39)], .03), ws=lambda y: 1 - .58 * rise((y - .97) / .40), back=([(.5, -2.31), (.95, -2.214), (1.08, -2.186), (1.30, -2.132), (1.385, -2.100), (1.5, -2.03)], .02), bwrap=([(0, 0), (.4, .012), (.55, .034), (.65, .072), (.72, .125), (.80, .24)], .025), bs=lambda y: 1 + 0 * y,
        more=lambda x, y, z: .009 * mould(y) + .010 * rise((.599 - y) / .008) * (rise((z - 1.62) / .05) + rise((-1.62 - z) / .05)))
    f, f0 = body(D); c = Car('volvo850', f, (4.71, 1.76, 1.42)); c.f0 = f; kw = dict(rubber=.018, proud=.004, where=lambda q: q[:, 1] > .90)
    c.window('side', Poly([(.655, .945), (.585, .985), (.315, 1.185), (.115, 1.300), (.05, 1.318), (-.312, 1.322), (-.222, .945)], [.015, 0, 0, .04, 0, .02, .02]), **kw); c.window('side', Poly([(-.392, 1.322), (-.960, 1.322), (-1.004, .950), (-.306, .946)], .02), **kw); c.window('side', Poly([(-1.080, 1.316), (-1.940, 1.306), (-1.988, .962), (-1.140, .952)], [.03, .04, .03, .03]), **kw)
    c.window('front', Poly([(-.722, .992), (0, 1.004), (.722, .992), (.582, 1.338), (0, 1.356), (-.582, 1.338)], [.03, 0, .03, .04, 0, .04]), rubber=.022, proud=.003, where=lambda q: (q[:, 2] > .15) & (q[:, 1] > .92)); c.window('rear', Poly([(-.592, .992), (.592, .992), (.512, 1.322), (-.512, 1.322)], .035), rubber=.020, proud=.003, where=lambda q: q[:, 2] < -1.9)
    V = lambda P: (lambda p: P(p[:, 0], p[:, 1])); grille = Poly([(-.282, .612), (.282, .612), (.330, .782), (-.330, .782)], .014); low = Poly([(-.40, .345), (.40, .345), (.40, .425), (-.40, .425)], .015); fr = lambda q, n: q[:, 2] > 1.95
    head = lambda p: smax(smax(.628 - p[:, 1], p[:, 1] - .774 + .10 * np.maximum(p[:, 0] - .66, 0), .010), smax(.352 + .28 * (p[:, 1] - .628) - p[:, 0], 2.025 - p[:, 2], .015), .015)
    tl = lambda p: smax(smax(.645 - p[:, 1], p[:, 1] - 1.338, .015), smax(.668 - .062 * rise((p[:, 1] - .945) / .06) - .235 * np.maximum(p[:, 1] - .98, 0) - p[:, 0], p[:, 2] + 2.139 - (p[:, 1] - .654) * .145, .012), .012)
    band = lambda p: np.maximum(.502 - p[:, 1], p[:, 1] - .580)
    for name, col, m in common(c, D, [('head', '#FFF', head, fr), ('grille', '#0B0B0C', V(grille), lambda q, n: (q[:, 2] > 2) & (q[:, 1] > .59)), ('low', '#0B0B0C', V(low), lambda q, n: (q[:, 2] > 2) & (n[:, 2] > .3)), ('tail', '#8E1210', tl, lambda q, n: q[:, 2] < -1.95), ('band', '#1C1D1F', band, lambda q, n: np.abs(n[:, 1]) < .75)]):
        if name == 'head':
            m, ins, _ = split(m, .690 - m.v[:, 0]); c.put('trimc', m.only(ins), '#B0692A'); m = m.only(~ins); c.lamp(m, 'front', head, lambda u, v: .012 + .042 * np.clip(1 - ((u - .520) / .170) ** 2 * .75 - ((v - .700) / .085) ** 2 * .4, 0, 1), .012, finer=2); q, n, _ = c.onto('front', [(.520, .700)]); e = q[0] - A([0, 0, .034]); c.block('chrome', lambda p: np.linalg.norm(p - e, axis=1) - .017, e - .03, e + .03, .009, '#D9D2B8')
        elif name == 'grille': c.lamp(m, 'front', grille, lambda u, v: .035 + 0 * u, .008, 'black', '#0A0A0B', False, 0)
        elif name == 'low': c.lamp(m, 'front', low, lambda u, v: .030 + 0 * u, .010, 'black', '#0C0C0D', False, 0)
        elif name == 'band': c.put('black', m, col)
        elif name == 'tail':
            for k, q, a in (('lampR', '#8E1210', .742), ('trimc', '#A5A9AC', .800), ('trimc', '#A8501A', .868), ('lampR', '#8E1210', 2.)): m, ins, _ = split(m, m.v[:, 1] - a); c.put(k, m.only(ins), q); m = m.only(~ins)
    sil = '#B4B8BB'; c.line('chrome', 'front', Poly([(-.290, .604), (.290, .604), (.340, .790), (-.340, .790)], .018).walk(.03), [(-.011, -.002), (-.009, .012), (.009, .012), (.011, -.002)], sil, both=False, closed=True, raw=True); [c.line('chrome', 'front', [(x, .612), (x * 1.165, .782)], [(-.0045, -.018), (-.003, .000), (.003, .000), (.0045, -.018)], sil, both=bool(x > 0)) for x in np.arange(0, .275, .030)]; c.line('chrome', 'front', [(-.24, .620), (.27, .776)], [(-.011, -.002), (-.009, .009), (.009, .009), (.011, -.002)], sil, both=False)
    c.block('chrome', lambda p: rbox(p, (0, .698, 2.262), (.036, .030, .012), .008), (-.05, .65, 2.23), (.05, .75, 2.29), .010, '#3A4A66', False)
    c.gap('front', [(0, .608), (.5, .608), (.80, .608)]); c.gap('side', [(2.02, .605), (1.72, .605)]); c.gap('rear', [(0, .622), (.60, .622), (.80, .622)]); c.gap('side', [(-2.13, .618), (-1.67, .606)])
    c.gap('side', [*bend([(.735, .955), (.768, .88), (.772, .70), (.768, .50), (.755, .29)]), (-.24, .29), (-.95, .29)]); c.gap('side', bend([(-.255, .29), (-.245, .55), (-.240, .80), (-.262, .945)])); c.gap('side', bend([(-1.062, .95), (-1.085, .82), (-1.055, .70), (-.990, .610)])); c.gap('side', [*bend([(.735, .955), (.56, 1.040), (.30, 1.232), (.10, 1.342), (.02, 1.352)], 6), (-1.0, 1.352), *bend([(-1.0, 1.352), (-1.030, 1.300), (-1.062, .95)], 4)])
    c.gap('top', [*bend([(.735, 1.02), (.735, 1.40), (.715, 1.80), (.690, 2.10)]), (.655, 2.19)]); c.gap('front', [(0, .800), (.345, .800), (.66, .788)]); c.gap('rear', [(.640, .955), (.648, .66), (0, .652)]); c.gap('rear', [(0, 1.372), (.50, 1.360), (.545, 1.335)]); c.gap('side', Poly([(-1.42, .80), (-1.60, .80), (-1.60, .92), (-1.42, .92)], .02).walk(.02), both='R', closed=True)
    handle(c, -.12, .832, col='#141416', part='black'); handle(c, -.965, .832, col='#141416', part='black')
    mirror(c, .900, 1.030, .545, .175, .130, .10, [((.86, 1.0, .56), (.775, .965, .61)), ((.86, 1.02, .56), (.77, .985, .55))], '#141416')
    for x0, x1 in ((.62, .02), (-.08, -.64)): q, n, _ = c.onto('front', np.c_[np.linspace(x0, x1, 9), np.linspace(1.034, 1.028, 9)]); c.put('black.fine', sweep(q, n, [(-.006, .006), (-.004, .016), (.004, .016), (.006, .006)]), '#0C0C0D', False)
    c.line('black', 'top', bend([(0, 1.075), (.25, 1.052), (.5, .975), (.65, .892), (.73, .828)]), [(-.022, .0015), (-.018, .004), (.018, .004), (.022, .0015)], '#0D0D0E'); q, n, _ = c.onto('rear', np.c_[np.linspace(-.02, .40, 9), np.linspace(1.03, 1.035, 9)]); c.put('black.fine', sweep(q, n, [(-.006, .006), (-.004, .016), (.004, .016), (.006, .006)]), '#0C0C0D', False)
    def rail(p): y = D_roof(p[:, 2]) + .030; r = np.hypot(p[:, 0] - .565, p[:, 1] - y) - .013; s = np.minimum.reduce([rbox(np.c_[p[:, 0] - .565, p[:, 1] - y + .03, p[:, 2] - z], (0, 0, 0), (.011, .034, .045), .008) for z in (.02, -.95, -1.90)]); return smin(smax(r, np.maximum(p[:, 2] - .08, -1.96 - p[:, 2]), .02), s, .015)
    D_roof = curve(D['roof'][0], .03); c.block('black', rail, (.52, 1.33, -2.0), (.61, 1.49, .12), .0085, '#17181A', True, 1)
    c.put('plate', sweep(*c.onto('front', [(-.23, .465), (.23, .465)])[:2], [(-.0575, .018), (.0575, .018)]), '#E8E8E4', False); c.put('plate', sweep(*c.onto('rear', [(-.23, .800), (.23, .800)])[:2], [(-.0575, .010), (.0575, .010)]), '#E8E8E4', False); c.line('black', 'rear', [(-.25, .885), (.25, .885)], [(-.014, 0), (-.010, .014), (.010, .014), (.014, 0)], '#17181A', both=False)
    c.block('chrome', lambda p: np.maximum(np.hypot(p[:, 0] - .52, p[:, 1] - .245) - .027, np.maximum(p[:, 2] + 2.05, -2.33 - p[:, 2])), (.47, .20, -2.36), (.57, .29, -2.0), .010, '#6E7072', 'L')
    c.block('inside', lambda p: rbox(p, (0, .56, -1.62), (.70, .02, .46), .015), (0, .52, -2.12), (.74, .60, -1.10), .03, '#232427')
    cabin(c, D, .37, .41, .06, (-2.10, .86), .96, (.80, .66), back=(.47, -.84), cloth='#5A5348'); helm(c, .37, .85, .45); face = curve([(0, .002), (.034, .002), (.040, -.004), (.07, -.010), (.12, -.014), (.17, -.016), (.182, -.012), (.190, -.003), (.196, -.002)], .0015, .0005)
    alloy(c, 'a', .312, .192, .195, 5, (.030, .026), face, gap=(.070, .172)); c.hub = {k: ('a', .848, .312, z) for k, z in (('FL', zf), ('FR', zf), ('RL', zr), ('RR', zr))}; return c

ALL = dict(gazelle=gazelle, omega=omega, volvo850=volvo850)
if __name__ == '__main__':
    os.makedirs(HERE + '/cars', exist_ok=True)
    for k in sys.argv[1:] or ALL: ALL[k]().save(f'{HERE}/cars/{k}.glb')

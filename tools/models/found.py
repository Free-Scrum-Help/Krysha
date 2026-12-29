"""Cars other people modelled and gave away (models/CREDITS.md), made to fit the town: turned round, scaled, wheels off, sorted into our own
parts, thinned out and shaded. First run open.mjs on each download; then found.py <opened> <models> [names].
In here: x to the left, y up, z forward, metres."""
import sys, os, json, subprocess, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, '/tmp/k/st', os.path.join(HERE, '../street')]
import numpy as np, cv2, trimesh
from pack import *; from build import Build; from car import smooth_normals
lin = lambda c: np.where(np.asarray(c, float) <= .04045, np.asarray(c, float) / 12.92, ((np.asarray(c, float) + .055) / 1.055) ** 2.4); hx = lambda h: lin([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
WHITE = np.ones(3); BK = hx('#141416'); DK = hx('#1B1C1E'); GAP = hx('#0A0A0B'); CH = hx('#C6CACD')
def img(f, flag=cv2.IMREAD_UNCHANGED):
    a = cv2.imread(f, flag); a = cv2.cvtColor(a, cv2.COLOR_GRAY2BGR) if a.ndim == 2 else a; return cv2.cvtColor(a, cv2.COLOR_BGRA2RGBA) if a.shape[2] == 4 else cv2.cvtColor(a, cv2.COLOR_BGR2RGB)
class Mesh:   # triangles with a corner's worth of everything
    def __init__(s, pos, nor, uv, tri, col=None): s.pos, s.nor, s.uv, s.tri = np.asarray(pos, float), np.asarray(nor, float), np.asarray(uv, float), np.asarray(tri, int); s.col = np.broadcast_to(WHITE if col is None else np.asarray(col, float), (len(s.pos), 3)).copy()
    def only(s, keep): T = s.tri[keep]; u, i = np.unique(T, return_inverse=True); return Mesh(s.pos[u], s.nor[u], s.uv[u], i.reshape(-1, 3), s.col[u])
    def mid(s): return s.pos[s.tri].mean(1)
    def paint(s, c): s.col = np.broadcast_to(np.asarray(c, float), (len(s.pos), 3)).copy(); return s
def join(L): L = [m for m in L if len(m.tri)]; at = np.r_[0, np.cumsum([len(m.pos) for m in L])]; return Mesh(np.concatenate([m.pos for m in L]), np.concatenate([m.nor for m in L]), np.concatenate([m.uv for m in L]), np.concatenate([m.tri + a for m, a in zip(L, at)]), np.concatenate([m.col for m in L]))
class Found:
    size = 2048; back = None
    def __init__(s, raw, kind, turn=0, scale=1., ground=None):
        s.kind, s.dir = kind, f'{raw}/{kind}'; s.src = json.load(open(s.dir + '/m.json')); b = open(s.dir + '/m.bin', 'rb').read(); s.parts, s.imgs, s.atlas, s.extra, s.mapped = {}, {}, {}, Build(), set(); c, n = np.cos(np.radians(turn)), np.sin(np.radians(turn)); R = np.round(np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]), 9)
        for p in s.src:
            f = lambda k, w, t=np.float32: np.frombuffer(b, t, p[k][1], p[k][0]).reshape(-1, w); p['m'] = Mesh(f('pos', 3) @ R.T * np.broadcast_to(scale, 3), f('nrm', 3) @ R.T / np.broadcast_to(scale, 3) * np.mean(scale), f('uv', 2), f('idx', 3, np.uint32))
        for p in s.src: m = p['m']; V = m.pos[m.tri]; w = np.einsum('ij,ij->i', np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]), m.nor[m.tri].mean(1)) < 0; m.tri = m.tri.copy(); m.tri[w] = m.tri[w][:, ::-1]
        P = np.concatenate([p['m'].pos for p in s.src]); lo, hi = P.min(0), P.max(0); s.shift = np.array([-(lo[0] + hi[0]) / 2, -lo[1] if ground is None else -ground, -(lo[2] + hi[2]) / 2])
        for p in s.src: p['m'].pos += s.shift
    def box(s): P = np.concatenate([m.pos for k, L in s.parts.items() for m in L if not k.startswith('w')]); return P.min(0), P.max(0)
    def put(s, k, m, col=None):
        if col is not None: m.paint(col)
        if len(m.tri): s.parts.setdefault(k, []).append(m)
    def pic(s, f): return s.imgs.setdefault(f, img(f'{s.dir}/{f}'))
    def look(s, p, m=None):   # the colour, roughness and metal under the middle of each triangle
        m = m or p['m']; u = m.uv[m.tri].mean(1) % 1; out = [np.broadcast_to(np.array(p['col'][:3]), (len(u), 3)), np.full(len(u), p['rough']), np.full(len(u), p['metal'])]
        if p['map']: a = s.pic(p['map']); h, w = a.shape[:2]; q = a[np.minimum((u[:, 1] * h).astype(int), h - 1), np.minimum((u[:, 0] * w).astype(int), w - 1), :3]; out[0] = out[0] * lin(q / 255)
        if p['orm']: a = s.pic(p['orm']); h, w = a.shape[:2]; q = a[np.minimum((u[:, 1] * h).astype(int), h - 1), np.minimum((u[:, 0] * w).astype(int), w - 1), :3] / 255; out[1], out[2] = out[1] * q[:, 1], out[2] * q[:, 2]
        return out
    def flat(s, p): a = s.pic(p['map']); return lin(a[..., :3].reshape(-1, 3).mean(0) / 255) * np.array(p['col'][:3])
    def split(s, p, rule):   # rule(colour, rough, metal, middle) -> list of (part, which, colour or None to keep each triangle's own)
        m = p['m']; c, r, q = s.look(p)
        for k, w, col in rule(c, r, q, m.mid()):
            if not w.any() or k is None: continue
            if col is not None: s.put(k, m.only(w), col); continue
            t = m.tri[w].ravel(); n = len(t); s.put(k, Mesh(m.pos[t], m.nor[t], m.uv[t], np.arange(n).reshape(-1, 3), np.repeat(c[w], 3, 0)))   # each triangle by itself
    # Put a picture's worth of triangles on the shared sheet
    def skin(s, k, p, m=None):
        m = m or p['m']; x, y, w = s.atlas[p['mat']]; T = m.tri; uv = m.uv[T]; uv = uv - np.floor(uv.mean(1, keepdims=True)); bad = ((uv < -.02) | (uv > 1.02)).any((1, 2)).mean()
        if bad > .02: print('   ', p['mat'], f'{bad:.0%} of triangles hang over the edge of the picture')
        uv = np.clip(uv, .5 / w, 1 - .5 / w).reshape(-1, 2); t = T.ravel(); s.put(k, Mesh(m.pos[t], m.nor[t], np.column_stack([(x + uv[:, 0] * w) / s.size, (y + uv[:, 1] * w) / s.size]), np.arange(len(t)).reshape(-1, 3)))
    def sheet(s, out, tint=None, half=(1, 1), dull=1., even=None):   # one picture of colours, one of bumps, one of paint / roughness / metal
        Z = s.size; C, N, M = np.zeros((Z, Z, 3), np.uint8), np.full((Z, Z, 3), 128, np.uint8), np.zeros((Z, Z, 3), np.uint8); N[..., 2] = 255; done = set()
        for p in s.src:
            if p['mat'] not in s.atlas or p['mat'] in done: continue
            done.add(p['mat']); x, y, w = s.atlas[p['mat']]; fit = lambda a: cv2.resize(a[..., :3], (w, w), interpolation=cv2.INTER_AREA if a.shape[0] >= w else cv2.INTER_CUBIC); g = p['rough'], p['metal']; c = fit(s.pic(p['map'])) if p['map'] else np.full((w, w, 3), 255, np.uint8); c = np.clip((lin(c / 255) * np.array(p['col'][:3])) ** (1 / 2.2) * 255, 0, 255) if max(abs(1 - v) for v in p['col'][:3]) > .02 else c.astype(float); q = fit(s.pic(p['orm'])) if p['orm'] else np.full((w, w, 3), 255, np.uint8)
            m = np.zeros((w, w), np.uint8); r = tint(p['mat'], c) if tint else None
            if r is not None: k, c = r; m = np.clip(k * 255, 0, 255).astype(np.uint8)
            q = np.where(m[..., None] > 128, np.array([255, even * 255 / g[0] / dull, 0]), q) if even else q   # one shine all over the paint
            S_ = slice(y, y + w), slice(x, x + w); C[S_] = np.clip(c, 0, 255); M[S_] = np.dstack([m, np.clip(q[..., 1] * g[0] * dull, 0, 255), q[..., 2] * g[1]]).astype(np.uint8)
            if p['nor']: N[S_] = fit(s.pic(p['nor']))
        for n, a, h, ql in (('c', C, 1, 84), ('n', N, half[0], 84), ('m', M, half[1], 80)): a = cv2.resize(a, (Z // h, Z // h), interpolation=cv2.INTER_AREA) if h > 1 else a; from PIL import Image; Image.fromarray(a).save(f'{out}/a-{s.kind}-{n}.webp', quality=ql, method=6, use_sharp_yuv=True); print('   ', n, a.shape[0], os.path.getsize(f'{out}/a-{s.kind}-{n}.webp') // 1024, 'KB')
    # ── Things I add ──
    def solid(s, ks=('body', 'skin')): m = join([q for k in ks for q in s.parts.get(k, [])]); return trimesh.Trimesh(m.pos, m.tri, process=False)
    def side(s, zy, off=.0, ks=('body',), g=1, far=None):   # points on the side of the car, looking in from the left
        T = s.solid(ks) if far is None else far; zy = np.array(zy, float); n = len(zy); O = np.column_stack([np.full(n, 3. * g), zy[:, 1], zy[:, 0]]); D = np.tile([-1. * g, 0, 0], (n, 1)); L, r, t = T.ray.intersects_location(O, D, multiple_hits=False); X = np.full(n, np.nan); X[r] = L[:, 0]; ok = ~np.isnan(X); X = np.interp(np.arange(n), np.arange(n)[ok], X[ok]) if ok.any() else X; return np.column_stack([X + off * g, zy[:, 1], zy[:, 0]])
    def line(s, k, pts, r, col, n=5): P = np.asarray(pts); s.extra.tube(k, P[:, [2, 0, 1]], r, col, n)   # Build has x forward, y left, z up
    def both(s, k, zy, r, col, off=0., n=5, ks=('body',)):
        T = s.solid(ks); [s.line(k, s.side(zy, off, g=g, far=T), r, col, n) for g in (1, -1)]
    def bx(s, k, c, size, col, **o): s.extra.box(k, (c[2], c[0], c[1]), (size[2], size[0], size[1]), col, **o)
    def tyre(s, tag, r, rim, x0, x1, n=40):   # tag: which wheel; r, rim: outside and inside; x0, x1: from the inner side to the outer
        w = x1 - x0; pr = [(rim, x0 + .012), (rim + .02, x0 + .002), (r - .045, x0), (r - .014, x0 + .014), (r, x0 + .036), (r, x0 + w / 2 - .006), (r - .006, x0 + w / 2 - .004), (r - .006, x0 + w / 2 + .004), (r, x0 + w / 2 + .006), (r, x1 - .036), (r - .014, x1 - .014), (r - .045, x1), (rim + .02, x1 - .002), (rim, x1 - .012)]; Q = np.array(pr); a = np.linspace(0, 2 * np.pi, n + 1)[:-1]; P = np.concatenate([np.column_stack([np.full(n, x), q * np.cos(a), q * np.sin(a)]) for q, x in Q]); t = np.array([[j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n] for j in range(len(Q) - 1) for i in range(n)]).reshape(-1, 3); d = np.gradient(Q, axis=0); e = np.column_stack([-d[:, 0], d[:, 1]]); e /= np.linalg.norm(e, axis=1)[:, None]; N = np.concatenate([np.column_stack([np.full(n, ex), er * np.cos(a), er * np.sin(a)]) for ex, er in e]); s.put(tag + '.tyre', Mesh(P, N, np.zeros((len(P), 2)), t, hx('#17181A')))
    def plate(s, z, y, w=.46, h=.115, lean=0., rear=False, x=0.):
        g = -1 if rear else 1; a, b = np.sin(lean), np.cos(lean); dn, up = (z + a * h / 2 * g, y - b * h / 2), (z - a * h / 2 * g, y + b * h / 2); L, R = x + w / 2 * g, x - w / 2 * g; s.extra.quad('plate', (dn[0], R, dn[1]), (dn[0], L, dn[1]), (up[0], L, up[1]), (up[0], R, up[1]), WHITE, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); s.extra.box('black', (z - g * .008, x, y), (.012, w + .03, h + .03), BK)
    def seat(s, x, y, z, col, w=.50, back=True): s.bx('inside', (x, y, z), (w, .14, .50), col); back and (s.bx('inside', (x, y + .30, z - .26), (w - .03, .56, .12), col, tilt=np.array([[.97, 0, -.24], [0, 1, 0], [.24, 0, .97]])), None)
    def cabin(s, x, y, z, W, col, back=-.95, floor=None, dash=.62):   # x, y, z: the driver's hips
        fl = floor if floor is not None else y - .26; s.bx('inside', (0, fl - .03, (z + .85 + back - .35) / 2), (W, .04, z + 1.2 - back), DK); s.bx('inside', (0, y + .20, z + dash + .16), (W, .26, .30), DK); s.bx('inside', (x, y + .33, z + dash + .06), (.36, .10, .16), DK); s.bx('inside', (0, fl + .10, (z + back) / 2 + .2), (.16, .22, 1.3), DK)
        s.bx('gap', (0, (fl + y + .45) / 2, z + dash + .32), (W + .10, y + .45 - fl, .03), GAP)   # between the engine and your knees
        for g in (1, -1): s.seat(g * x, y - .13, z + .04, col)
        s.bx('inside', (0, y - .13, back + .06), (W - .10, .16, .48), col); s.bx('inside', (0, y + .16, back - .22), (W - .10, .48, .13), col, tilt=np.array([[.95, 0, -.30], [0, 1, 0], [.30, 0, .95]])); s.wheel(x, y + .34, z + .40)
    def wheel(s, x, y, z, r=.19, tilt=.42): c = np.array([z, x, y]); u, v = np.array([0, 1, 0]), np.array([-tilt, 0, np.sqrt(1 - tilt ** 2)]); s.extra.tube('inside', [c + r * (np.cos(t) * u + np.sin(t) * v) for t in np.linspace(0, 2 * np.pi, 24)], .013, DK, 7); [s.extra.tube('inside', [c - r * (np.cos(t) * u + np.sin(t) * v), c + r * (np.cos(t) * u + np.sin(t) * v)], .010, DK, 5) for t in (.15, np.pi - .15)]
    def band(s, k, z0, z1, y, h, off=.006, n=40, ks=('body',)):   # a painted stripe along both sides, with writing if the part has a picture
        T = s.solid(ks); Z = np.linspace(z0, z1, n)
        for g in (1, -1):
            X = np.array([np.nanmax(np.abs(s.side([(z, y + d) for z in Z], g=g, far=T)[:, 0]) * np.ones(n)[None], axis=0) if 0 else np.abs(s.side([(z, y + d) for z in Z], g=g, far=T)[:, 0]) for d in np.linspace(-h / 2, h / 2, 3)]); X = np.maximum.reduce([np.roll(X, q, 1) for q in range(-2, 3)]); X = np.maximum(X, np.median(X)); X = np.broadcast_to(X.max(0), X.shape); P = np.concatenate([np.column_stack([np.full(n, 0.) + g * (X[j] + off), np.full(n, y + (j - 1) * h / 2), Z]) for j in range(3)]); u = (Z - z0) / (z1 - z0); u = 1 - u if g > 0 else u; UV = np.concatenate([np.column_stack([u, np.full(n, 1 - j / 2)]) for j in range(3)]); t = np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, j * n + i, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(2) for i in range(n - 1)]).reshape(-1, 3); t = t[:, ::-1] if g > 0 else t; s.put(k, Mesh(P, np.tile([g, 0, 0], (len(P), 1)), UV, t))
    # Take one wheel off, and say where they all go
    def wheels(s, L, sort, tag='w0'):   # L: list of (piece, triangles that belong to this one wheel); sort(piece) -> part
        L = [(p, p['m'].only(w)) for p, w in L]   # some were modelled leaning in, or with the steering on: stand them up straight, or they wobble when they turn
        for _ in range(12):
            P = np.concatenate([m.pos for _, m in L]); c = (P.min(0) + P.max(0)) / 2; Q = P - c; R_ = np.hypot(Q[:, 1], Q[:, 2]); T_ = Q[R_ > .86 * R_.max()]; ab = []
            for side in (1, -1): cut = T_[:, 0] * side > 0; S_ = T_[cut]; ab.append(np.linalg.lstsq(np.c_[S_[:, 1], S_[:, 2], np.ones(len(S_))], S_[:, 0], rcond=None)[0][:2])
            a, b = np.mean(ab, 0); 
            if abs(a) + abs(b) < 2e-4: break
            n = np.array([1, -a, -b]); n /= np.linalg.norm(n); v = np.cross(n, [1, 0, 0]); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); Z = np.eye(3) + K + K @ K / (1 + n[0]); print('   straightening', tag, np.round(np.degrees([a, b]), 2))
            for _, m in L: m.pos = (m.pos - c) @ Z.T + c; m.nor = m.nor @ Z.T
        M = join([m for _, m in L]); lo, hi = M.pos.min(0), M.pos.max(0); hub = np.array([0, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]); hub[0] = hi[0] - .02; r = (hi[1] - lo[1]) / 2
        for p, m in L: m.pos = m.pos - hub; sort(p, m, tag + '.')
        return dict(tag=tag, x=round(float(hub[0]), 3), y=round(float(hub[1]), 3), z=round(float(hub[2]), 3), r=round(float(r), 3))
    # ── Light and shade, thinning, and out ──
    def finish(s, out, near=.0025, far=.02, smooth=(), rays=40, uvw=3., cap={}, flip=(), hull=(), drop=(), clean=(), **meta):
        for k, d in s.extra.done().items(): s.put(k, Mesh(d['pos'][:, [1, 2, 0]], d['nor'][:, [1, 2, 0]], d['uv'], d['tri'], d['col'][:, :3]))
        P = {k: join(L) for k, L in s.parts.items()}; T = join([m for k, m in P.items() if not k.startswith('w') and k not in ('glass', 'lens', 'plate', 'sign')]); T = getattr(s, 'casts', None) or T; G = trimesh.Trimesh(T.pos, T.tri, process=False); rng = np.random.default_rng(4)
        for k in flip:   # panels that were made to be seen from both sides: turn each to face the open air
            if k not in P: continue
            m = P[k]; V = m.pos[m.tri]; n = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; c = V.mean(1); open_ = []
            for g in (1, -1): d = rng.normal(size=(len(c), 32, 3)); d /= np.linalg.norm(d, axis=2)[..., None]; d += (n * g)[:, None] * 1.05; d /= np.linalg.norm(d, axis=2)[..., None]; hit = G.ray.intersects_any(np.repeat(c + n * g * .004, 32, 0), d.reshape(-1, 3)); open_.append(1 - hit.reshape(-1, 32).mean(1))
            f = open_[1] > open_[0] + .04; m.tri[f] = m.tri[f][:, ::-1]; t = m.tri.ravel(); N = m.nor[t] * np.repeat(np.where(f, -1, 1), 3)[:, None]; P[k] = Mesh(m.pos[t], N, m.uv[t], np.arange(len(t)).reshape(-1, 3), m.col[t]); print('   turned round', k, int(f.sum()), 'of', len(f))
        for k in list(P):
            if k in smooth or k.split('.')[-1] in smooth: m = P[k]; d = smooth_normals(dict(pos=m.pos, tri=m.tri, col=m.col, uv=m.uv, lm=m.uv), .72); P[k] = Mesh(d['pos'], d['nor'], d['uv'], d['tri'], d['col'])
        for k in hull:   # a plain closed body: out is away from the middle
            m = P[k]; V = m.pos[m.tri]; n = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); c = V.mean(1); o = c - np.column_stack([np.zeros(len(c)), np.full(len(c), .55), np.clip(c[:, 2], -1.7, 1.8)]); f = np.einsum('ij,ij->i', n, o) < 0; m.tri[f] = m.tri[f][:, ::-1]; d = smooth_normals(dict(pos=m.pos, tri=m.tri, col=m.col, uv=m.uv, lm=m.uv), .72); P[k] = Mesh(d['pos'], d['nor'], d['uv'], d['tri'], d['col'])
        jobs, blob, order = [], b'', []
        def add(k, m, err, cap=1e9, plain=False):
            nonlocal blob; q = np.column_stack([np.round(m.pos * 20000), np.round(m.nor * 60), np.round(m.uv * 4096), np.round(m.col * 200)]).astype(np.int64); _, f, i = np.unique(q, axis=0, return_index=True, return_inverse=True); I = i.ravel()[m.tri]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; m = Mesh(m.pos[f], m.nor[f], m.uv[f], I, m.col[f]); skin = k.rstrip('~').endswith('skin') or k in ('plate', 'sign', 'route') or k.rstrip('~') in s.mapped; A = np.column_stack([m.nor, m.uv, m.col]); w = [0] * 8 if plain else [.012, .012, .012, *([uvw * .1] * 2 if skin else [0, 0]), .01, .01, .01]
            j = dict(n=len(m.pos), wide=8, weights=w, m=len(I) * 3, error=err, cap=int(cap), far=k.endswith('~') or plain)
            for n, a, t in (('pos', m.pos, np.float32), ('att', A, np.float32), ('idx', I, np.uint32)): j[n] = len(blob); blob += a.astype(t).tobytes()
            jobs.append(j); order.append((k, m))
        body = lambda k: not k.startswith('w')
        for k, m in P.items(): add(k, m, near * (.8 if not body(k) else 1), cap.get(k, 1e9))
        for k, m in P.items():
            if k in ('plate', 'inside', 'lens', 'sign', 'route', 'beacon', *drop): continue
            add(k + '~', m, far * (.5 if not body(k) else 1), cap.get(k + '~', 400 if not body(k) else 2400 if k in ('body', 'skin') else 700))
        m = join([m for k, m in P.items() if k in ('body', 'skin', 'black', 'tarp')]); _, f, i = np.unique(np.round(m.pos * 500).astype(np.int64), axis=0, return_index=True, return_inverse=True); i = i.ravel(); N = np.zeros((len(f), 3)); np.add.at(N, i, m.nor); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-6   # what casts the shadow sits a little inside, so the car doesn't shade itself
        add('shade', Mesh(m.pos[f] - N * .04, N, np.zeros((len(f), 2)), i[m.tri]), .02, cap.get('shade', 1500), plain=True)
        with tempfile.TemporaryDirectory() as D: json.dump(jobs, open(D + '/j.json', 'w')); open(D + '/j.bin', 'wb').write(blob); subprocess.run(['node', HERE + '/thin.mjs', D + '/j'], check=True); res, rb = json.load(open(D + '/j.out.json')), open(D + '/j.out.bin', 'rb').read()
        lo, hi = s.box(); arr, head, tot = {}, dict(parts={}, kind=s.kind, L=round(float(hi[2] - lo[2]), 2), W=round(float(hi[0] - lo[0]), 2), H=round(float(hi[1]), 2), mapped=sorted(s.mapped), **meta), {}
        for (k, m), r in zip(order, res):
            I = np.frombuffer(rb, np.uint32, r['m'], r['idx']); mp = np.frombuffer(rb, np.uint32, r['len'], r['remap']); n = r['n']; q = np.zeros(n, int); u = mp != 0xffffffff; q[mp[u]] = np.nonzero(u)[0]
            if not len(I): continue
            pos, nor, uv, col = m.pos[q], m.nor[q], m.uv[q], m.col[q]; nor = nor / (np.linalg.norm(nor, axis=1)[:, None] + 1e-9)
            if k != 'shade' and not k.startswith('w') and k.rstrip('~') not in ('glass', 'lens', 'plate', 'sign', 'route', 'beacon', 'lampF', 'lampR', *clean):   # how much sky each corner can see
                d = rng.normal(size=(n, rays, 3)); d /= np.linalg.norm(d, axis=2)[..., None]; d += nor[:, None]; d /= np.linalg.norm(d, axis=2)[..., None] + 1e-9; O = np.repeat(pos + nor * .012, rays, 0); D_ = d.reshape(-1, 3); _, ri, loc = G.ray.intersects_id(O, D_, multiple_hits=False, return_locations=True); dist = np.full(len(O), 9.); dist[ri] = np.linalg.norm(loc - O[ri], axis=1); occ = np.clip(1 - dist / .9, 0, 1) ** .5; gr = (D_[:, 1] < -.05) & (dist > 5); occ[gr] = np.maximum(occ[gr], np.clip(1 - (O[gr, 1] / -D_[gr, 1]) / 1.2, 0, 1) * .55); a = 1 - occ.reshape(n, rays).mean(1); col = col * np.clip(a * 1.12, .06, 1)[:, None]
            c = len(pos); q_, l_, sz = q16(pos); arr[k + '.pos'] = np.column_stack([q_, np.zeros(c, np.uint16)]); arr[k + '.nor'] = n8(nor); arr[k + '.tri'] = I.astype(np.uint32 if c > 65535 else np.uint16); head['parts'][k] = dict(lo=l_, size=sz); tot[k] = len(I) // 3
            if k != 'shade': arr[k + '.col'] = np.round(np.clip(col, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
            if k.rstrip('~').endswith('skin') or k in ('plate', 'sign', 'route') or k.rstrip('~') in s.mapped: arr[k + '.uv'] = np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16)
        near_ = {k: v for k, v in tot.items() if not k.endswith('~')}; print(s.kind, {k: head[k] for k in ('L', 'W', 'H')}, 'near', sum(v for k, v in near_.items() if k != 'shade'), 'far', sum(v for k, v in tot.items() if k.endswith('~')), pack(f'{out}/a-{s.kind}.bin', head, arr) // 1024, 'KB', tot, flush=True)
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def bits(m, tol=1e-3):   # which loose piece each triangle belongs to
    _, i = np.unique(np.round(m.pos / tol).astype(np.int64), axis=0, return_inverse=True); T = i.ravel()[m.tri]; n = T.max() + 1; a, b = np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]]; return connected_components(coo_matrix((np.ones(len(a)), (a, b)), shape=(n, n)), directed=False)[1][T[:, 0]]
class Hubs:   # sorts out which pieces are wheels. hubs: [(y, z)], r: the tyre, x: how far in the wheel reaches
    def __init__(s, hubs, r, x, tol=1e-3): s.hubs, s.r, s.x, s.tol = hubs, r, x, tol
    def __call__(s, m):   # for each triangle: 0 not a wheel, +n the n-th on the left, -n on the right
        l = bits(m, s.tol); n = l.max() + 1; V = m.pos[m.tri]; lo, hi = np.full((n, 3), 9e9), np.full((n, 3), -9e9); np.minimum.at(lo, l, V.min(1)); np.maximum.at(hi, l, V.max(1)); out = np.zeros(n, int)
        for i, (y, z) in enumerate(s.hubs): e = s.r * 1.04; ok = (lo[:, 1] > y - e) & (hi[:, 1] < y + e) & (lo[:, 2] > z - e) & (hi[:, 2] < z + e); out[ok & (lo[:, 0] > s.x)] = i + 1; out[ok & (hi[:, 0] < -s.x)] = -i - 1
        return out[l]
hue = lambda c: cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(float)
def repaint(c, lo, hi, sat, level):   # find the paint by its colour, and take the colour out of it
    h = hue(c); on = ((h[..., 0] >= lo) | (h[..., 0] <= hi)) if lo > hi else ((h[..., 0] >= lo) & (h[..., 0] <= hi)); k = np.clip((h[..., 1] / 255 - sat) / .12, 0, 1) * on; k = cv2.GaussianBlur(k, (0, 0), .8); L = lin(c / 255) @ np.array([.4, .4, .2]); g = np.clip(L / level, 0, 1.25) / 1.25; g = (g ** (1 / 2.2) * 255)[..., None]; return k, c * (1 - k[..., None]) + g * k[..., None]
A = lambda v: np.ones(len(v), bool)
def common(f, h, i=0, tag='w0', sort=None, mats=None):   # wheel number i on the left
    L = [];
    for p in f.src:
        if mats and not any(p['mat'].startswith(x) for x in mats): continue
        w = h(p['m']) == i + 1
        if w.any(): L.append((p, w))
    return f.wheels(L, sort, tag)

# ── The seven: the car half the country drove ──
def semyorka(raw, out):
    f = Found(raw, 'semyorka', 0, .0099); f.atlas = dict(CarBody=(0, 0, 1024), Details=(1024, 0, 1024), Bottom=(0, 1024, 1024), Interior=(1024, 1024, 768)); h = Hubs([(.306, 1.44), (.306, -.95)], .31, .5)
    for p in f.src:
        m, k = p['m'], p['mat']
        if k == 'Windows': f.put('glass', m, [.5, .55, .55])
        elif k == 'Details_Transparent': f.put('lens', m, WHITE)
        elif k == 'Bottom': f.skin('skin', p, m.only(h(m) == 0))
        elif k == 'Details': f.skin('skin', p, m)
        else: f.skin('skin', p)
    w = common(f, h, sort=lambda p, m, t: f.skin(t + 'skin', p, m), mats=['Bottom'])
    # the lamps: pieces of my own just behind his glass
    for g in (1, -1): f.bx('lampF', (g * .565, .700, 1.965), (.25, .125, .03), WHITE); f.bx('lampR', (g * .50, .655, -1.985), (.33, .12, .02), hx('#8E1510')); f.bx('trimc', (g * .43, .625, -1.990), (.12, .04, .02), hx('#C9CAC6'))
    f.plate(2.075, .455); f.plate(-2.045, .66, rear=True); f.wheel(.34, .87, .52); f.bx('inside', (0, .80, .80), (1.24, .22, .26), DK); f.bx('inside', (.34, .92, .72), (.34, .09, .14), DK)
    f.sheet(out, lambda k, c: repaint(c, 172, 8, .28, .060) if k == 'CarBody' else None, half=(1, 2))
    return f, dict(axles=[[1.44, w['x'], w['y'], 0], [-.95, w['x'], w['y'], 0]], r=w['r'], wx=[1.44, -.95], wheels=['w0'], half=w['x'])

def tidy(rules, m):   # name -> (part, colour)
    for a, r in rules.items():
        if m.startswith(a): return r
# ── The Volga: taxis, directors and the men from the committee ──
def volga(raw, out):
    f = Found(raw, 'volga', -90, 1.); f.size = 1024; f.atlas = {'TexturesCom_Lights0012_M': (0, 0, 512), 'material_20': (512, 0, 256), 'material_21': (768, 0, 256), '700-00267784en_Masterfile': (512, 256, 256), 'TexturesCom_Cardboard_WavyLayer_512_albedo': (0, 512, 512), 'TexturesCom_Plastic0146_1_seamless_S': (512, 512, 512)}; h = Hubs([(.335, 1.61), (.32, -1.19)], .335, .5); f.mapped = {'lampF', 'lampR'}
    def pal(c, r, q, mid):
        g = (c[:, 1] > c[:, 0] * 1.4) & (c[:, 1] > c[:, 2] * 1.2); m = (q > .5) & ~g; w = ~g & ~m & (c.min(1) > .55); o = ~g & ~m & ~w; return [('body', g, WHITE), ('chrome', m, CH), ('trimc', w, None), ('black', o & (c.max(1) < .12), None), ('trimc', o & (c.max(1) >= .12), None)]
    for p in f.src:
        k = p['mat']; m = p['m']; b = h(m) == 0
        if k == 'PaletteMaterial001': q = dict(p, m=m.only(b)); f.split(q, pal) if b.any() else None
        elif k == 'PaletteMaterial002': f.put('glass', m, [.5, .55, .55])
        elif k == 'TexturesCom_Lights0012_M': f.skin('lampF', p)
        elif k.startswith('700-'): f.skin('lampR', p)
        elif k in f.atlas: f.skin('skin', p)
        elif k.startswith('ohMETAL'): f.put('gap', m, hx('#2A2725'))
        else:
            if b.any(): f.put('inside' if m.pos[:, 1].min() > .6 or 'Bakelite2_512_roughness.png' in k else 'black', m.only(b), f.flat(p))
    def sort(p, m, t): f.put(t + 'tyre', m, hx('#17181A')) if 'Bakelite' in p['mat'] else f.put(t + 'rim', m, hx('#C2C6C8'))
    w = common(f, h, sort=sort)
    f.plate(2.36, .43); f.plate(-2.35, .60, rear=True); f.sheet(out, half=(4, 2))
    return f, dict(axles=[[1.61, w['x'], w['r'], 0], [-1.19, w['x'], w['r'], 0]], r=w['r'], wx=[1.61, -1.19], wheels=['w0'], half=w['x'])

# ── The nine: what every young man wanted ──
def devyatka(raw, out):
    f = Found(raw, 'devyatka', 0, .86); h = Hubs([(.30, 1.33), (.30, -1.33)], .305, .45)
    R = {'material_12': ('body', WHITE), 'material_13': ('trimc', hx('#D8D8D2')), 'material_23': ('glass', [.5, .55, .55]), 'material_14': ('black', hx('#1B1C1E')), 'material_24': ('inside', hx('#2C2B2C')), 'material_22': ('lens', WHITE), 'material': ('trimc', hx('#7A1210')), 'Backlight': ('lampR', hx('#8E1510')), 'Chrome': ('chrome', CH), 'HazardGlass': ('trimc', hx('#C8661A')), 'Hazard': ('chrome', CH), 'Light': ('lampF', WHITE), 'StoplightGlass': ('lampR', hx('#A01812')), 'Stoplight': ('trimc', hx('#7A1210'))}
    for p in f.src:
        m, k = p['m'], p['mat']; b = h(m) == 0; r = tidy(R, k)
        if r and b.any(): f.put(r[0], m.only(b), r[1])
    w = common(f, h, sort=lambda p, m, t: f.put(t + ('rim' if p['mat'].startswith('White') else 'tyre'), m, hx('#B9BDC0') if p['mat'].startswith('White') else hx('#17181A')))
    # what he left out: shut lines, a rubbing strip, mirrors, wipers
    G = lambda pts: f.both('gap', pts, .0045, GAP, .0005); lo, hi = .33, .86
    G([(.72, y) for y in np.linspace(lo, .87, 14)]); G([(-.27, y) for y in np.linspace(lo, .88, 14)]); G([(-1.02 + .13 * np.sin((y - lo) * 2.2), y) for y in np.linspace(.50, .88, 12)]); G([(z, lo) for z in np.linspace(-.80, .72, 30)])
    T = f.solid(('body', 'black'))
    for g in (1, -1): f.line('gap', [(g * .62 - g * .10 * t, 0, 0) for t in (0, 1)], .001, GAP) if 0 else None; f.bx('black', (g * .845, .955, .63), (.17, .11, .055), BK, turn=g * .15); f.bx('chrome', (g * .845, .955, .600), (.145, .085, .004), [.6, .63, .66], turn=g * .15); f.bx('black', (g * .755, .925, .65), (.06, .03, .05), BK)
    for g in (1, -1): f.bx('lampF', (g * .565, .634, 1.955), (.27, .108, .03), WHITE); f.bx('gap', (g * .565, .632, 1.925), (.33, .13, .02), GAP)
    for g in (1, -1): f.bx('lampR', (g * .535, .665, -1.948), (.27, .17, .02), hx('#A01812')); f.bx('trimc', (g * .515, .615, -1.952), (.20, .045, .02), hx('#CFCFCB'))
    [f.bx('black', (0, .60 + i * .034, 1.93), (.74, .012, .03), BK) for i in range(3)]; f.bx('gap', (0, .63, 1.90), (.80, .14, .02), GAP); f.bx('gap', (0, .66, -1.93), (1.40, .24, .02), GAP); f.plate(2.085, .42); f.plate(-1.985, .635, rear=True); f.cabin(.34, .41, -.10, 1.26, hx('#33323A'), back=-.90, floor=.22)
    return f, dict(axles=[[1.33, w['x'], w['y'], 0], [-1.33, w['x'], w['y'], 0]], r=w['r'], wx=[1.33, -1.33], wheels=['w0'], half=w['x'], both=1)

# ── The kopeyka: nine years on the waiting list ──
def kopeyka(raw, out):
    f = Found(raw, 'kopeyka', 180, (.45, .45, .431)); h = Hubs([(.30, 1.44), (.30, -1.04)], .30, .45)
    R = {'.019': ('body', WHITE), '.018': ('glass', [.5, .55, .55]), '.017': ('chrome', CH), 'Lamp.003': ('lampF', WHITE), '.015': ('chrome', hx('#A9ADB0')), '.014': ('trimc', hx('#D8D8D2')), '.013': ('trimc', hx('#D8D8D2')), '.012': ('trimc', hx('#C8661A')), 'Lamp.002': ('lampR', hx('#A01812'))}
    for p in f.src:
        m, k = p['m'], p['mat']; b = h(m) == 0; r = tidy(R, k)
        if r and b.any(): f.put(r[0], m.only(b), r[1])
        elif b.any(): f.put('gap', m.only(b), GAP)
    # what was left out: shut lines, handles, chrome, mirrors, wipers, side lights, and a cabin
    T = f.solid(('body',)); G = lambda pts, r=.0045: f.both('gap', pts, r, GAP, .0005); lo, hi = .33, .90; Y = np.linspace(lo, hi, 16)
    G([(.80 - .02 * np.sin((y - lo) * 3), y) for y in Y]); G([(-.12, y) for y in Y]); G([(-.86 + .10 * max(0, .62 - y) * -1 - .22 * max(0, .60 - y), y) for y in np.linspace(.44, hi, 14)]); G([(z, lo) for z in np.linspace(-.62, .80, 26)])
    f.both('chrome', [(z, .60) for z in np.linspace(-.72, 1.12, 40)], .006, CH, .003); f.both('chrome', [(z, .285) for z in np.linspace(-.68, 1.08, 30)], .010, CH, .002)
    for z in (.02, -.68):
        for g in (1, -1): q = f.side([(z, .755)], g=g, far=T)[0]; f.bx('chrome', (q[0] + g * .016, .755, z), (.018, .020, .13), CH); f.bx('gap', (q[0] + g * .002, .752, z), (.006, .036, .15), GAP)
    for g in (1, -1): q = f.side([(.60, .93)], g=g, far=T)[0]; f.bx('chrome', (q[0] + g * .075, .975, .60), (.12, .085, .035), CH, turn=g * .2); f.line('chrome', [(q[0] - g * .01, .90, .62), (q[0] + g * .05, .95, .61)], .009, CH); f.bx('trimc', (g * .795, .56, 1.90), (.02, .035, .07), hx('#C8661A'))
    f.parts['lampF'] = [m.only(m.mid()[:, 2] > 1.90) for m in f.parts['lampF']]   # only the front of the glass
    for g in (1, -1): f.line('chrome', [(g * .628 + .112 * np.cos(a), .66 + .112 * np.sin(a), 1.945) for a in np.linspace(0, 2 * np.pi, 25)], .014, CH, 7)
    for m in f.parts['lampF']: m.pos[:, 2] = np.where(m.pos[:, 2] > 1.93, 1.93 + (m.pos[:, 2] - 1.93) * .55, m.pos[:, 2])
    f.plate(2.045, .40); f.plate(-2.03, .55, rear=True); f.cabin(.34, .47, -.12, 1.28, hx('#3A2A22'), floor=.24)
    return f, dict(r=.285, wx=[1.44, -1.04], half=.745, own='semyorka0')

# ── The six-hundred: an early-nineties Mercedes, stretched to the size of the big one and given back doors ──
def shestisoty(raw, out):
    f = Found(raw, 'shestisoty', 90, (1.315, 1.29, 1.285)); seen, L = set(), []; low = ('body', 'Color_003', 'Metal_Corrogated_Shiny', 'jean_blue')
    for p in sorted(f.src, key=lambda p: p['mat'] in low):   # each panel is in there twice, once for either side: keep the real one
        m = p['m']; keep = []
        for t in m.tri: q = tuple(sorted(tuple(np.round(v, 3)) for v in m.pos[t])); keep.append(q not in seen); seen.add(q)
        k = np.array(keep); k.any() and L.append((p, m.only(k)))
    wz = [z for z in (1.75, -1.32)]; PQ = np.concatenate([m.pos for p, m in L if p['mat'] in ('Black', 'Color_003') and m.pos[:, 1].min() < .02]); print('   tyres', PQ.min(0).round(2), PQ.max(0).round(2)); hz = sorted({round(float(m.pos[:, 2].mean()), 2) for p, m in L if len(m.tri) > 900 and len(m.tri) < 1000}); hy = max(m.pos[:, 1].max() for p, m in L if 900 < len(m.tri) < 1000) / 2; r = hy; print('   hubs', hz, 'r', round(r, 3)); front, back = np.mean([z for z in hz if z > 0]), np.mean([z for z in hz if z < 0]); h = Hubs([(hy, front), (hy, back)], r * 1.02, .5)
    R = {'material_12': ('gap', GAP), 'material_11': ('body', WHITE), 'material_10': None, 'material_2': ('trimc', hx('#C8661A')), 'material_3': ('lampR', hx('#9A1510')), 'material_4': ('lampF', WHITE), 'material_5': ('lens', WHITE), 'material_8': ('trimc', hx('#3A3D42')), 'material': ('body', WHITE), 'EF_20': ('lampR', hx('#B8B8B8')), 'Black': ('glass', [.45, .5, .5]), 'Charcoal': ('black', hx('#202226')), 'Color_004': ('chrome', CH), 'Mercedes': None, 'Metal': None, 'body': ('body', WHITE), 'Color_003': ('body', WHITE), 'jean': None}; one = []
    for p, m in L:
        w = h(m); k = p['mat'] if not (p['mat'] == 'Charcoal' and .75 < m.pos[:, 1].mean() < .98 and m.pos[:, 2].mean() > .9 and len(m.tri) < 60) else 'body'; s_ = np.ptp(m.pos, axis=0); c = m.pos.mean(0)
        if (w == 1).any(): one.append((dict(p, m=m), w == 1))
        if (w != 0).all() or (max(s_) < .14 and abs(c[0]) < .08): continue   # wheels, and the maker's star
        q = tidy(R, k)
        if k == 'Black' and c[1] < .8 and c[2] > 1.8: continue   # my own grille and lamps go here
        if k in ('Color_004', 'material_4', 'material_5') and c[2] > 1.8: continue
        if q: f.put(q[0], m.only(w == 0), q[1])
    w = f.wheels(one, lambda p, m, t: f.put(t + ('tyre' if p['mat'] == 'Black' else 'rim'), m, hx('#17181A') if p['mat'] == 'Black' else hx('#C2C6C9')))
    T = f.solid(('body', 'black', 'trimc')); GT = f.solid(('glass',)); q = lambda pts, r=.005: f.both('gap', pts, r, GAP, .0005, ks=('body', 'trimc'))
    for x0, x1 in ((.02, .02), (-.92, -1.02)): q([(x0 + (x1 - x0) * (1 - t), .30 + t * .60) for t in np.linspace(0, 1, 16)])
    for g in (1, -1): f.line('black', f.side([(.02 - .02 * t, .90 + t * .42) for t in np.linspace(0, 1, 10)], .004, g=g, far=GT), .030, BK, 6); c = f.side([(-.70, .80)], g=g, far=T)[0]; f.bx('chrome', (c[0] + g * .018, .80, -.72), (.022, .028, .17), CH); f.bx('gap', (c[0] + g * .002, .797, -.72), (.006, .045, .19), GAP)
    gz, gy, gw, gh = 2.505, .700, .58, .25; f.bx('gap', (0, gy, gz - .03), (gw + .06, gh + .04, .05), GAP); fr = [(-gw / 2, gy - gh / 2), (gw / 2, gy - gh / 2), (gw / 2 + .02, gy + gh * .30), (gw / 2 - .05, gy + gh / 2), (-gw / 2 + .05, gy + gh / 2), (-gw / 2 - .02, gy + gh * .30), (-gw / 2, gy - gh / 2)]; f.line('chrome', [(x, y, gz + .012 - (y - gy) * .18) for x, y in fr], .017, CH, 8); f.bx('chrome', (0, gy, gz + .008), (.016, gh, .02), CH)
    for i in range(6): f.bx('chrome', (0, gy - gh / 2 + (i + .7) * gh / 6.4, gz + .002 - i * .006), (gw - .02, .010, .018), hx('#8A8F93'))
    for g in (1, -1): f.bx('lampF', (g * .54, .663, 2.445), (.42, .150, .03), hx('#D8DCDE'), turn=-g * .16); f.bx('gap', (g * .54, .660, 2.428), (.50, .166, .03), GAP, turn=-g * .16); f.bx('chrome', (g * .54, .744, 2.450), (.43, .008, .03), CH, turn=-g * .16); f.bx('gap', (g * .595, .663, 2.453), (.012, .150, .012), hx('#55595C'), turn=-g * .16)
    f.put('w0.rim', Mesh([(.028 if j else .012, r * np.cos(a), r * np.sin(a)) for j, r in ((0, .062), (1, .050), (1, .0001)) for a in np.linspace(0, 2 * np.pi, 17)[:-1]], [(1, 0, 0)] * 48, [(0, 0)] * 48, [(j * 16 + i, j * 16 + (i + 1) % 16, (j + 1) * 16 + (i + 1) % 16) for j in (0, 1) for i in range(16)] + [(j * 16 + i, (j + 1) * 16 + (i + 1) % 16, (j + 1) * 16 + i) for j in (0, 1) for i in range(16)], hx('#C2C6C9')))
    f.bx('black', (0, .80, -2.475), (1.10, .24, .03), hx('#202226')); f.plate(2.62, .42); f.plate(-2.515, .80, rear=True); f.cabin(.42, .50, -.10, 1.42, hx('#4A4038'), back=-.95, floor=.26)
    return f, dict(axles=[[front, w['x'], w['y'], 0], [back, w['x'], w['y'], 0]], r=w['r'], wx=[front, back], wheels=['w0'], half=w['x'], both=1)

# ── The bumer ──
def bumer(raw, out):
    f = Found(raw, 'bumer', 180, 1.); h = Hubs([(.335, 1.545), (.335, -1.26)], .336, .5)
    R = {'body_paint': ('body', WHITE), 'body_plastic': ('black', hx('#1A1B1D')), 'body_focus': ('gap', GAP), 'material_47': None, 'win_frame': ('black', BK), 'body_chrome': ('chrome', CH), 'mirror_int._focus': ('inside', hx('#26221F')), 'mirror_int.': ('chrome', CH), 'mirror': ('chrome', CH), 'tree_rope': ('trimc', hx('#C0C0C0')), 'tree': ('trimc', hx('#2F6B3A')), 'Material.001': ('lens', WHITE), 'alum': ('chrome', CH), 'Material.013': ('lampF', WHITE), 'Material.003': ('gap', GAP), 'headlight_signal_lights': 1, 'headlight': ('lampF', WHITE), 'material': ('glass', [.45, .5, .5])}
    for p in f.src:
        m, k = p['m'], p['mat']
        if any(x in k for x in ('logo', 'print', 'number', 'brake', 'tire', 'blt', 'disk', 'bbs', 'material_35', 'material_47')) or k in ('.001', '.002'): continue
        r = tidy(R, k)
        if r == 1: f.split(p, lambda c, r, q, mid: [('lampR', (red := (c[:, 0] > c[:, 1] * 2.2)), hx('#A01812')), ('trimc', (o := ~red & (c[:, 0] > c[:, 2] * 1.6)), hx('#C8661A')), ('lens', ~red & ~o, WHITE)])
        elif r: f.put(r[0], m, r[1])
    def sort(p, m, t):
        k = p['mat']
        if k.startswith('tire'): pass   # ours is rounder
        elif k.startswith(('disk_paint', 'blt', 'material_35')): f.put(t + 'rim', m, hx('#8E9498'))
        elif k.startswith('disk') and 'brake' not in k: f.put(t + 'rim', m, hx('#C9CDD0'))
    w = common(f, h, sort=sort, mats=['tire', 'disk', 'blt', 'material_35'])
    f.plate(2.245, .37); f.plate(-2.385, .74, rear=True); f.wheel(.37, .85, .44); f.bx('inside', (0, .82, .74), (1.30, .22, .30), DK); [f.seat(g * .37, .36, .06, hx('#2B2825')) for g in (1, -1)]; f.bx('inside', (0, .36, -.80), (1.22, .16, .48), hx('#2B2825')); f.tyre('w0', .334, .235, -.225, -.005)
    return f, dict(axles=[[1.545, w['x'], w['r'], 0], [-1.26, w['x'], w['r'], 0]], r=w['r'], wx=[1.545, -1.26], wheels=['w0'], half=w['x'])

# ── The bobik: the militsiya's jeep ──
def bobik(raw, out):
    f = Found(raw, 'bobik', 0, .97); h = Hubs([(.39, 1.36), (.39, -1.05)], .39, .5); f.size = 1024; f.atlas = {'Light': (0, 0, 1024)}; f.mapped = {'lampF', 'lampR'}
    R = {'Paint_body.001': ('trimc', hx('#6E7178')), 'Paint_body_2': ('black', BK), 'Paint_body': ('body', WHITE), 'Blackback': ('black', hx('#232426')), 'Interior_2': ('trimc', hx('#8E9296')), 'Interior_3': ('inside', hx('#3A2418')), 'Interior_4': ('inside', DK), 'Interior': ('black', DK), 'Mirror': ('chrome', CH), 'Chrome': ('chrome', CH), 'Radiator': ('gap', hx('#1C1D1E')), 'Plastic': ('black', hx('#232426')), 'Roof': ('tarp', hx('#2B2A26')), 'Windows': ('glass', [.5, .55, .55]), 'material': ('chrome', hx('#8B8E90')), 'Tire': ('black', hx('#1A1B1C'))}; bold = lambda m: (lambda l: m.only(np.isin(l, [i for i in np.unique(l) if np.ptp(m.pos[m.tri[l == i]].reshape(-1, 3), axis=0).max() > .3])))(bits(m))   # without the hundreds of little knobs
    for p in f.src:
        if p['mat'] == 'Tire': p['m'] = bold(p['m'])
        m, k = p['m'], p['mat']; b = h(m) == 0
        if k == 'Number' or not b.any() or (k == 'Chrome' and m.pos[:, 2].min() > 1.6): continue
        if k == 'Pain_bump': f.split(dict(p, m=m), lambda c, r, q, mid: [('black', A(c), hx('#1E1F21'))]); continue
        if k == 'Light':
            c, _, _ = f.look(p); mid = m.mid(); red = c[:, 0] > c[:, 1] * 2.5; f.skin('lampF', p, m.only((mid[:, 2] > 1.5) & (np.abs(mid[:, 0]) < .8) & (mid[:, 1] > .85))); f.skin('lampR', p, m.only((mid[:, 2] < 0) & red)); o = ~((mid[:, 2] > 1.5) & (np.abs(mid[:, 0]) < .8) & (mid[:, 1] > .85)) & ~((mid[:, 2] < 0) & red); f.put('trimc', m.only(o), hx('#C8661A')); continue
        r = tidy(R, k)
        if r: f.put(r[0], m.only(b), r[1])
        else: print('?', k)
    w = common(f, h, sort=lambda p, m, t: f.put(t + ('tyre' if p['mat'] == 'Tire' else 'rim'), m, hx('#1A1B1C') if p['mat'] == 'Tire' else hx('#A9ADAF')), mats=['Tire', 'material', 'Blackback', 'Interior_2'])
    lug = Build()   # our own tread
    for i in range(30):
        a = i / 30 * 2 * np.pi; ca, sa = np.cos(a), np.sin(a)
        for sd in (0, 1): lug.box('t', (0, 0, 0), (.055, .085, .022), hx('#1A1B1C'))
        for sd in (0, 1):
            d = {}; B2 = Build(); B2.box('t', (0, 0, 0), (.050, .090, .026), hx('#1A1B1C'), faces='xXyYZ'); D = B2.done()['t']; X = D['pos']; aa = a + sd * np.pi / 30; ca, sa = np.cos(aa), np.sin(aa); rr = w['r'] - .004; Q = np.column_stack([X[:, 1] - .105 + (.052 if sd else -.052), (X[:, 2] + rr) * ca - X[:, 0] * sa, (X[:, 2] + rr) * sa + X[:, 0] * ca]); N = D['nor']; f.put('w0.tyre', Mesh(Q, np.column_stack([N[:, 1], N[:, 2] * ca - N[:, 0] * sa, N[:, 2] * sa + N[:, 0] * ca]), D['uv'], D['tri'][:, ::-1] if 0 else D['tri'], hx('#1C1D1E')))
    f.plate(1.90, .62); f.plate(-2.03, .60, w=.30, h=.16, rear=True); f.band('sign', -1.45, .72, 1.05, .20)
    f.extra.lathe('beacon', (.16, 0, 1.92), [(.075, 0), (.078, .05), (.066, .10), (.035, .128), (.002, .135)], hx('#3355CC'), 14); f.extra.lathe('black', (.16, 0, 1.875), [(.09, 0), (.09, .05), (.02, .052)], BK, 14)
    f.sheet(out, half=(8, 2)); return f, dict(axles=[[1.36, w['x'], w['r'], 0], [-1.05, w['x'], w['r'], 0]], r=w['r'], wx=[1.36, -1.05], wheels=['w0'], half=w['x'])

# ── The bus ──
def bus(raw, out):
    f = Found(raw, 'bus', 0, .0093); f.atlas = {'03_-_Default': (0, 0, 1024), '09_-_Default': (1024, 0, 1024), '08_-_Default': (0, 1024, 1024), '22_-_Default': (1024, 1024, 1024)}; h = Hubs([(.50, 2.36), (.50, -1.57)], .505, .4, 1e-3)
    for p in f.src:
        m, k = p['m'], p['mat']
        if k == 'Glass': f.put('glass', m, [.5, .55, .55]); continue
        b = h(m) == 0 if k.startswith('08') else np.ones(len(m.tri), bool); f.skin('skin', p, m.only(b))
    a, b = common(f, h, 0, 'w0', lambda p, m, t: f.skin(t + 'skin', p, m), ['08']), common(f, h, 1, 'w1', lambda p, m, t: f.skin(t + 'skin', p, m), ['08'])
    for g in (1, -1): f.bx('lampF', (g * .70, .845, 4.175), (.11, .11, .02), WHITE); f.bx('lampR', (g * .63, .955, -4.235), (.085, .095, .03), hx('#A01812'))
    f.bx('black', (-.44, 2.30, 4.02), (.80, .24, .03), BK); f.extra.quad('route', (4.045, -.82, 2.20), (4.045, -.06, 2.20), (4.035, -.06, 2.40), (4.035, -.82, 2.40), WHITE, uv=[(0, 1), (1, 1), (1, 0), (0, 0)]); f.plate(4.345, .52, w=.62, h=.135); f.plate(-4.375, .835, w=.64, h=.14, rear=True)
    f.sheet(out, lambda k, c: repaint(c, 170, 8, .45, .10) if k == '03_-_Default' else None, half=(2, 2))
    return f, dict(axles=[[2.36, a['x'], a['r'], 0], [-1.57, b['x'], b['r'], 1]], r=a['r'], wx=[2.36, -1.57], wheels=['w0', 'w1'], half=a['x'])

# ── The lorry ──
def truck(raw, out):
    f = Found(raw, 'truck', 180, 1., ground=0.); f.atlas = dict(KAM_Cabin=(0, 0, 1024), KAM_Back=(1024, 0, 1024), KAM_Body=(0, 1024, 1024), KAM_Cabin_Add=(1024, 1024, 512), KAM_Wheels=(1536, 1024, 512), KAM_Cabin_Inside=(1024, 1536, 512), KAM_Tire=(1536, 1536, 256), KAM_Seats=(1792, 1536, 256), KAM_Bump=(1536, 1792, 256), KAM_Wipers=(1792, 1792, 128), KAM_Cabin_Inside_Panel=(1920, 1792, 128)); W = {}
    lod = lambda p: any(x in p['node'] + p['mesh'] for x in ('LOD1', 'LOD2', 'LOD3')); lo = min(p['m'].pos[:, 1].min() for p in f.src if 'WHEEL_' in p['node'] + p['mesh'] and not lod(p) and p['mat'] == 'KAM_Tire')
    for p in f.src:
        p['m'].pos[:, 1] -= lo; m, k, n = p['m'], p['mat'], p['node'] + p['mesh']
        if lod(p): continue
        if 'WHEEL_' in n and 'STEER' not in n: W.setdefault(n[n.index('WHEEL_') + 6:][:2], []).append(p); continue
        if k == 'GLASS': f.put('glass', m, [.5, .55, .55])
        elif k == 'KAM_Cap': f.put('black', m, BK)
        elif k == 'KAM_Curtains': f.put('inside', m, hx('#1F4A46'))
        elif k == 'KAM_SWheel': f.put('inside', m, DK)
        else: f.skin('skin', p)
    ax = []; side = [k for k in W if np.concatenate([p['m'].pos for p in W[k]])[:, 0].mean() > 0]; side.sort(key=lambda k: -np.concatenate([p['m'].pos for p in W[k]])[:, 2].mean()); print('   wheels on the left:', side)
    for i, k in enumerate(side):
        w = f.wheels([(p, A(p['m'].tri)) for p in W[k]], lambda p, m, t: f.skin(t + 'skin', p, m) if i < 2 else None, f'w{min(i, 1)}'); ax.append([w['z'], w['x'], w['y'], min(i, 1)])
    for g in (1, -1): f.bx('lampF', (g * .925, 1.235, 3.445), (.10, .10, .02), WHITE); f.bx('lampR', (g * .92, .935, -3.375), (.20, .07, .03), hx('#A01812'))
    f.plate(3.64, .90, w=.52, h=.115); f.plate(-3.40, .82, w=.52, h=.115, rear=True)
    f.sheet(out, lambda k, c: repaint(c, 3, 16, .38, .16) if k == 'KAM_Cabin' else (np.zeros(c.shape[:2]), np.clip(c * 1.45 + 8, 0, 255)) if k == 'KAM_Back' else None, half=(2, 2))
    return f, dict(axles=ax, r=ax[0][2], wx=[ax[0][0], ax[-1][0]], wheels=['w0', 'w1'], half=ax[0][1])

# ── The Pajero: what you bought once the first million was safe ──
def pajero(raw, out):
    f = Found(raw, 'pajero', 0, 2.22); f.atlas = dict(Body=(0, 0, 1536), Wheels=(1536, 0, 512)); f.mapped = {'lampF', 'lampR'}; W = []
    for p in f.src:
        m = p['m']; mid = m.mid()
        if p['mat'] == 'Body':
            c, _, _ = f.look(p); q = cv2.cvtColor((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[None], cv2.COLOR_RGB2HSV)[0].astype(float); u = m.uv[m.tri].mean(1) % 1; x, y, z = np.abs(mid[:, 0]) / 2.22, mid[:, 1] / 2.22, (mid[:, 2] + .067) / 2.22
            front = (u[:, 0] < .24) & (u[:, 1] > .785); back = (u[:, 0] > .245) & (u[:, 0] < .505) & (u[:, 1] > .83); pane = ~front & ~back & (q[:, 1] < 40) & (q[:, 2] > 90) & (y > .52)
            grille = ~front & (z > .86) & (((x < .205) & (y > .385) & (y < .487)) | ((x < .235) & (y > .283) & (y < .327))); low = ~front & ~back & ~grille & (y < .335) & ((z > .80) | (z < -.80) | (y < .245)); fog = ~front & (z > .88) & (x > .30) & (x < .37) & (y > .25) & (y < .32) & (q[:, 1] < 40)
            rest = ~(front | back | pane | grille | low | fog); f.skin('skin', p, m.only(rest)); f.skin('lampF', p, m.only(front)); f.skin('lampR', p, m.only(back)); f.put('glass', m.only(pane), [.34, .38, .38]); f.put('gap', m.only(grille), hx('#101112')); f.put('trimc', m.only(low), hx('#34373A')); f.put('lens', m.only(fog), WHITE)
        else:
            n = np.abs(mid[:, 0]) > .28 * 2.22; r = np.zeros(len(mid), bool); l = bits(m, 1e-4)
            for i in np.unique(l): P = m.pos[m.tri[l == i]].reshape(-1, 3); r[l == i] = (P[:, 0].min() > .30 * 2.22) & (P[:, 1].max() < .37 * 2.22)
            left = r & (mid[:, 2] > 0); W.append((p, left)); far = np.zeros(len(mid), bool)
            for i in np.unique(l): P = m.pos[m.tri[l == i]].reshape(-1, 3); far[l == i] = (np.abs(P[:, 0]).min() > .30 * 2.22) & (P[:, 1].max() < .37 * 2.22)
            P = m.pos[m.tri]; own = np.zeros(len(mid), bool)
            for i in np.unique(l): Q = P[l == i].reshape(-1, 3); own[l == i] = (l == i).sum() == 68 and np.ptp(Q[:, 0]) > .25 and np.ptp(Q[:, 2]) < .06 or (np.abs(Q[:, 0]).max() < .15 and Q[:, 1].min() > .75 and Q[:, 2].min() > 1.8)   # his number plates and the badge
            f.skin('skin', p, m.only(~far & ~own))
    w = f.wheels(W, lambda p, m, t: f.skin(t + 'skin', p, m)); zb = -(.575 * 2.22) - .067
    f.plate(2.222, .70); f.cabin(.40, .92, -.15, 1.42, hx('#4A443E'), back=-1.05, floor=.62, dash=.55)
    x0, y0, z0 = -.50, .966, -2.078; f.extra.quad('plate', (z0, x0 + .23, y0 - .058), (z0, x0 - .23, y0 - .058), (z0, x0 - .23, y0 + .058), (z0, x0 + .23, y0 + .058), WHITE, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); f.extra.box('black', (z0 + .008, x0, y0), (.012, .49, .145), BK)   # beside the spare wheel
    def tint(k, c):
        if k == 'Wheels': L = c.mean(2, keepdims=True); return np.zeros(c.shape[:2]), np.clip(np.where(L > 88, L * 1.25, L * .8), 0, 255).repeat(3, 2)
        h = hue(c); H, Wd = c.shape[:2]; v, u = np.mgrid[0:H, 0:Wd] / H; lamp = ((u < .24) & (v > .785)) | ((u > .245) & (u < .505) & (v > .83)); L = lin(c / 255) @ np.array([.4, .4, .2]); on = ~lamp; g = np.clip(.90 + .10 * cv2.GaussianBlur(L, (0, 0), 3) / .035, 0, 1.05) / 1.25; c = np.where((u < .24)[..., None], .75 * c.mean(2, keepdims=True) + .25 * c + 14, c); return on.astype(float), np.where(on[..., None], (g ** (1 / 2.2) * 255)[..., None], np.clip(c * 1.15, 0, 255))
    f.sheet(out, tint, half=(1, 2), even=.34); return f, dict(axles=[[w['z'], w['x'], w['r'], 0], [zb, w['x'], w['r'], 0]], r=w['r'], wx=[w['z'], zb], wheels=['w0'], half=w['x'])

# ── The three: a coupe that's been to the tuning shop ──
def treshka(raw, out):
    f = Found(raw, 'treshka', 0, .1926); R = {'CarPaint': ('body', WHITE), 'Cover': ('black', BK), 'Plastic': ('black', hx('#1A1B1D')), 'Exhaust': ('chrome', CH), 'Mirror': ('chrome', CH), 'HeadLights': ('lens', WHITE), 'Light': ('lampF', WHITE), 'Windows': ('glass', [.40, .44, .44])}; W = []
    f.src = [p for p in f.src if p['mat'] != 'Scene']; lo = min(p['m'].pos[:, 1].min() for p in f.src if p['mat'] == 'Tire.001')
    for p in f.src: p['m'].pos[:, 1] -= lo
    P = np.concatenate([p['m'].pos for p in f.src]); mv = (P[:, 2].min() + P[:, 2].max()) / 2
    for p in f.src:
        m, k = p['m'], p['mat']; m.pos[:, 2] -= mv; mid = m.mid()
        if k == 'LicencePlate': continue
        if k in ('Tire.001', 'SeconadryColor.001', 'Textures.001', 'MainColor.001'): W.append((p, (mid[:, 0] > 0) & (mid[:, 2] > 0))); continue
        if k == 'RearLights': y = (mid[:, 1] - m.pos[:, 1].min()) / np.ptp(m.pos[:, 1]); x = np.abs(mid[:, 0]); f.put('trimc', m.only(y > .66), hx('#C8661A')); f.put('lampR', m.only((y <= .66) & ~((x < .52) & (y > .33))), hx('#A01812')); f.put('trimc', m.only((y <= .66) & (x < .52) & (y > .33)), hx('#CFCFCB')); continue
        l = bits(m, 1e-4); badge = np.zeros(len(mid), bool)
        for i in np.unique(l): Q = m.pos[m.tri[l == i]].reshape(-1, 3); badge[l == i] = (np.abs(Q[:, 0]).max() < .09) & (Q[:, 1].min() > .60) & (Q[:, 2].min() > 1.5)
        if badge.any(): print('   badge off', k, int(badge.sum()))
        f.put(R[k][0], m.only(~badge), R[k][1])
    def sort(p, m, t):
        k = p['mat']
        if k.startswith('Tire'): return   # ours is rounder
        m.pos[:, 1:] *= .92; f.put(t + 'rim', m, hx('#6B7074') if k.startswith('Secon') else hx('#94999D'))   # a bit more rubber than he gave it
    ty = next(p for p, _ in W if p['mat'] == 'Tire.001')['m']; T = ty.pos[(ty.pos[:, 0] > 0) & (ty.pos[:, 2] < 0)]; zb = (T[:, 2].min() + T[:, 2].max()) / 2
    w = f.wheels(W, sort); f.tyre('w0', w['r'], .245, -.225, .0)
    f.plate(2.225, .30); f.plate(-2.225, .62, rear=True); f.cabin(.36, .33, -.14, 1.18, hx('#26262A'), back=-.92, floor=.15)
    return f, dict(axles=[[w['z'], w['x'], w['r'], 0], [zb, w['x'], w['r'], 0]], r=w['r'], wx=[w['z'], zb], wheels=['w0'], half=w['x'])


ALL = dict(kopeyka=(kopeyka, dict(smooth=('body', 'chrome'))), semyorka=(semyorka, {}), volga=(volga, dict(flip=('body', 'chrome', 'trimc'), cap={'chrome': 5000, 'black': 3000, 'gap': 700})), devyatka=(devyatka, dict(smooth=('body', 'black', 'chrome', 'rim', 'tyre'), flip=('body', 'black', 'inside', 'trimc'))), bumer=(bumer, dict(cap={'w0.tyre': 1100, 'w0.rim': 3000, 'gap': 1000, 'inside': 900})), shestisoty=(shestisoty, dict(smooth=('rim', 'tyre'), hull=('body', 'black', 'trimc', 'lampR', 'chrome', 'glass'), cap={'w0.rim': 2600})), bobik=(bobik, dict(cap={'black': 9000, 'trimc': 3000, 'w0.tyre': 2200, 'w0.rim': 1200})), bus=(bus, dict(near=.004, far=.03, cap={'skin': 26000, 'skin~': 5000, 'shade': 2500})), truck=(truck, dict(near=.004, far=.03, cap={'skin': 24000, 'skin~': 6000, 'shade': 3500})), pajero=(pajero, dict(cap={'skin': 14000, 'w0.skin': 2600})), treshka=(treshka, dict(cap={'w0.rim': 4200, 'black': 5200, 'body': 9000})))
if __name__ == '__main__':
    raw, out = sys.argv[1:3]
    for k in sys.argv[3:] or list(ALL): fn, o = ALL[k]; f, meta = fn(raw, out); f.finish(out, **{**o, **meta})

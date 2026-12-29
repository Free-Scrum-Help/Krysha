"""Shapes a car out of curves, the way you'd read them off a four-view drawing, and saves it to the brief in docs/models/cars.md.

The bodywork is one formula: how far is this point from the metal? Everything else is cut out of that same skin (windows, lamps, grille, arches),
so nothing can stick out or float. Axes: x to the left, y up, z forward, metres. Only the left half is shaped; the right is its mirror.
cars.py has the cars themselves."""
import json, os, struct, subprocess, tempfile
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); A = np.asarray
unit = lambda v: v / (np.linalg.norm(v, axis=-1)[..., None] + 1e-12)

# ── Curves and formulas ──
def curve(pts, soft=.02, step=.002):   # a smooth line through these points; `soft` rounds it off a little more. Level beyond the ends
    p = A(sorted(pts), float); x = np.arange(p[0, 0] - .4, p[-1, 0] + .4, step); y = PchipInterpolator(p[:, 0], p[:, 1])(np.clip(x, p[0, 0], p[-1, 0])); y = gaussian_filter1d(y, soft / step, mode='nearest') if soft else y; return lambda t: np.interp(t, x, y)
def smax(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * k * .25   # the overlap of two shapes, its edge rounded to about k
def smin(a, b, k): return -smax(-a, -b, k)
def rise(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def bump(t): return np.exp(-t * t)
def rbox(p, c, h, r): q = np.abs(p - A(c)) - (A(h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r   # a box with round corners; h: half sizes
def rod(p, a, b, r): a, b = A(a, float), A(b, float); d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - r

def bend(pts, n=8):   # the same points, joined by a smooth line instead of straight ones
    p = A(pts, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.unique(np.concatenate([np.linspace(a, b, n + 1) for a, b in zip(l, l[1:])])); return np.column_stack([PchipInterpolator(l, p[:, i])(t) for i in range(p.shape[1])])

class Poly:   # a flat outline with rounded corners, and how far any point is from it (less than nothing inside)
    def __init__(s, pts, r=.03, n=5):
        P = A(pts, float); out = []; R = np.broadcast_to(r, len(P))
        for i in range(len(P)):
            a, b, c = P[i - 1], P[i], P[(i + 1) % len(P)]; u, v = unit(a - b), unit(c - b); w = np.arccos(np.clip(u @ v, -1, 1)); k = R[i] / np.tan(w / 2) if R[i] > 0 and w < 3.1 else 0; k = min(k, .49 * np.linalg.norm(a - b), .49 * np.linalg.norm(c - b))
            if k <= 1e-5: out.append(b); continue
            for t in np.linspace(0, 1, n + 1): out.append((1 - t) ** 2 * (b + u * k) + 2 * t * (1 - t) * (b + (u + v) * k * .10) + t * t * (b + v * k))
        s.p = A(out)
    def __call__(s, u, v):
        q = np.stack([A(u, float).ravel(), A(v, float).ravel()], 1); best = np.full(len(q), 1e9); inside = np.zeros(len(q), bool)
        for a, b in zip(s.p, np.roll(s.p, -1, 0)):
            d = b - a; w = q - a; t = np.clip(w @ d / (d @ d + 1e-15), 0, 1); best = np.minimum(best, ((w - t[:, None] * d) ** 2).sum(1)); c = ((a[1] > q[:, 1]) != (b[1] > q[:, 1])); x = a[0] + (q[:, 1] - a[1]) * d[0] / (d[1] if abs(d[1]) > 1e-12 else 1e-12); inside ^= c & (q[:, 0] < x)
        return np.where(inside, -1, 1) * np.sqrt(best)
    def walk(s, step=.02):   # points all round the edge
        q = np.r_[s.p, s.p[:1]]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.unique(np.r_[l, np.arange(0, l[-1], step)]); t = t[np.r_[True, np.diff(t) > step * .2]]; t = t[t < l[-1] - step * .1]; return np.column_stack([np.interp(t, l, q[:, i]) for i in (0, 1)])

# ── Triangles ──
class M:
    def __init__(s, v, n, t): s.v, s.n, s.t = A(v, float).reshape(-1, 3), A(n, float).reshape(-1, 3), A(t, int).reshape(-1, 3)
    def only(s, w): t = s.t[w]; u, i = np.unique(t, return_inverse=True); return M(s.v[u], s.n[u], i.reshape(-1, 3))
    def mid(s): return s.v[s.t].mean(1)
    def face(s): V = s.v[s.t]; return unit(np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]))
    def back(s): return M(s.v, -s.n, s.t[:, ::-1])   # inside out
    def move(s, d): return M(s.v + d, s.n, s.t)
    def mirror(s): k = A([-1, 1, 1]); return M(s.v * k, s.n * k, s.t[:, ::-1])
    def weld(s, tol=1e-5): _, f, i = np.unique(np.round(np.c_[s.v / tol, s.n * 200]).astype(np.int64), axis=0, return_index=True, return_inverse=True); t = i.ravel()[s.t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return M(s.v[f], s.n[f], t)
    def smooth(s, tol=1e-5):   # new normals from the shape itself
        _, i = np.unique(np.round(s.v / tol).astype(np.int64), axis=0, return_inverse=True); i = i.ravel(); V = s.v[s.t]; f = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); N = np.zeros((i.max() + 1, 3)); [np.add.at(N, i[s.t[:, k]], f) for k in range(3)]; return M(s.v, unit(N)[i], s.t)
    def finer(s): a, b, c = s.t.T; n = len(s.v); e = np.sort(np.r_[s.t[:, [0, 1]], s.t[:, [1, 2]], s.t[:, [2, 0]]], 1); u, i = np.unique(e, axis=0, return_inverse=True); i = i.ravel().reshape(3, -1) + n; return M(np.r_[s.v, s.v[u].mean(1)], np.r_[s.n, unit(s.n[u].sum(1))], np.r_[np.c_[a, i[0], i[2]], np.c_[i[0], b, i[1]], np.c_[i[2], i[1], c], np.c_[i[0], i[1], i[2]]])
def join(L): L = [m for m in L if len(m.t)]; o = np.cumsum([0] + [len(m.v) for m in L]); return M(np.concatenate([m.v for m in L]), np.concatenate([m.n for m in L]), np.concatenate([m.t + k for m, k in zip(L, o)])) if L else M(np.zeros((0, 3)), np.zeros((0, 3)), np.zeros((0, 3), int))
def split(m, g, who=None):   # cuts the triangles that cross g = 0 along that line. Gives the mesh, which triangles are inside (g < 0), and which old triangle each came from
    s = g > 0; k = s[m.t].sum(1); mix = (k > 0) & (k < 3) & (True if who is None else who); T = m.t[mix]; S = s[T]; lone = np.where(S.sum(1) == 1, S.argmax(1), (~S).argmax(1)); r = np.arange(len(T)); a, b, c = T[r, lone], T[r, (lone + 1) % 3], T[r, (lone + 2) % 3]; n = len(m.v)
    ab, ac = (g[a] / (g[a] - g[b]))[:, None], (g[a] / (g[a] - g[c]))[:, None]; v = np.r_[m.v, m.v[a] + (m.v[b] - m.v[a]) * ab, m.v[a] + (m.v[c] - m.v[a]) * ac]; N = np.r_[m.n, unit(m.n[a] + (m.n[b] - m.n[a]) * ab), unit(m.n[a] + (m.n[c] - m.n[a]) * ac)]; x, y = n + r, n + len(T) + r; out = M(v, N, np.r_[m.t[~mix], np.c_[a, x, y], np.c_[x, b, c], np.c_[x, c, y]]); G = np.r_[g, np.zeros(2 * len(T))]; G[np.abs(G) < 1e-9] = 0; i = np.arange(len(m.t)); return out, G[out.t].sum(1) < 0, np.r_[i[~mix], i[mix], i[mix], i[mix]]
def slope(f, p, e=.003): return unit(np.stack([f(p + d) - f(p - d) for d in np.eye(3) * e], -1))
def skin(f, lo, hi, step=.01, sharp=2):   # the surface where f is nought
    n = [int(np.ceil((b - a) / step)) + 1 for a, b in zip(lo, hi)]; ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]; F = np.empty(n, np.float32)
    for k in range(0, n[2], 24): X, Y, Z = np.meshgrid(ax[0], ax[1], ax[2][k:k + 24], indexing='ij'); F[:, :, k:k + 24] = f(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(X.shape)
    v, t, _, _ = marching_cubes(F, 0., spacing=(step,) * 3, allow_degenerate=False); v = v.astype(float) + A(lo, float); edge = np.abs(v[:, 0]) < 1e-6
    for _ in range(sharp): g = np.stack([f(v + d) - f(v - d) for d in np.eye(3) * .003], -1) / .006; d = f(v)[:, None] * g / (np.sum(g * g, -1)[:, None] + 1e-9); v = v - np.clip(d, -step * .5, step * .5) * np.where(edge[:, None], [0, 1, 1], 1)
    N = slope(f, v); N[edge, 0] = 0; m = M(v, unit(N), t); w = np.einsum('ij,ij->i', m.face(), m.n[m.t].mean(1)); return m if np.sum(w) > 0 else M(m.v, m.n, m.t[:, ::-1])
def sweep(P, N, prof, closed=False, cap=True):   # runs a little profile (across, out) along a line lying on a surface: rubber strips, trim, gutters
    P, N, Q = A(P, float), unit(A(N, float)), A(prof, float); T = unit((np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0)); S = unit(np.cross(T, N)); m, k = len(P), len(Q); d = np.diff(Q, axis=0); e = unit(np.c_[-d[:, 1], d[:, 0]]); e = e * np.sign(e[:, 1:2] + 1e-9 + (np.abs(e[:, 1:2]) < 1e-6) * (Q[1:, :1] + Q[:-1, :1])); v, n, t = [], [], []; o = 0
    for j in range(k - 1):
        for q in (j, j + 1): v.append(P + S * Q[q, 0] + N * Q[q, 1]); n.append(S * e[j, 0] + N * e[j, 1])
        i = np.arange(m if closed else m - 1); a, b = o + i, o + (i + 1) % m; t += [np.c_[a, b, b + m], np.c_[a, b + m, a + m]]; o += 2 * m
    r = M(np.concatenate(v), np.concatenate(n), np.concatenate(t)); f = np.einsum('ij,ij->i', r.face(), r.n[r.t].mean(1)) < 0; r.t[f] = r.t[f][:, ::-1]; return r
def lathe(prof, n=40, axis=0):   # (out from the middle, along the axis)
    Q = A(prof, float); a = np.linspace(0, 2 * np.pi, n + 1)[:-1]; d = np.diff(Q, axis=0); v, no, t = [], [], []; o = 0
    for j in range(len(Q) - 1):
        e = unit(A([d[j, 1], -d[j, 0]]))
        for q in (j, j + 1): v.append(np.c_[np.full(n, Q[q, 1]), Q[q, 0] * np.cos(a), Q[q, 0] * np.sin(a)]); no.append(np.c_[np.full(n, e[1]), e[0] * np.cos(a), e[0] * np.sin(a)])
        i = np.arange(n); k = (i + 1) % n; t += [np.c_[o + i, o + k, o + n + k], np.c_[o + i, o + n + k, o + n + i]]; o += 2 * n
    m = M(np.concatenate(v), np.concatenate(no), np.concatenate(t)); f = np.einsum('ij,ij->i', m.face(), m.n[m.t].mean(1)) < 0; m.t[f] = m.t[f][:, ::-1]; m = m.only(np.linalg.norm(np.cross(m.v[m.t][:, 1] - m.v[m.t][:, 0], m.v[m.t][:, 2] - m.v[m.t][:, 0]), axis=1) > 1e-9); return m
def soften(m, deg=40, tol=1e-5):   # smooth normals, except across real edges
    V = m.v[m.t]; f = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); fu = unit(f); _, i = np.unique(np.round(m.v / tol).astype(np.int64), axis=0, return_inverse=True); c = i.ravel()[m.t]; from scipy.sparse import coo_matrix
    F = len(m.t); inc = coo_matrix((np.ones(3 * F), (np.repeat(np.arange(F), 3), c.ravel())), shape=(F, c.max() + 1)).tocsc(); N = np.empty((F, 3, 3)); cs = np.cos(np.radians(deg)); ptr, idx = inc.indptr, inc.indices
    for q in np.unique(c):
        L = idx[ptr[q]:ptr[q + 1]]; w = (fu[L] @ fu[L].T) > cs; S = unit(w @ f[L]); 
        for a, l in enumerate(L): N[l, c[l] == q] = S[a]
    return M(V.reshape(-1, 3), N.reshape(-1, 3), np.arange(3 * F).reshape(-1, 3)).weld()

# ── A car ──
AIM = dict(side=((2, 1), 0, 1.5, -1), front=((0, 1), 2, 3.4, -1), rear=((0, 1), 2, -3.4, 1), top=((0, 2), 1, 2.8, -1))   # which two axes a drawing shows, and where you look from
class Car:
    def __init__(s, name, f, size): s.name, s.f, s.size, s.parts, s.hub = name, f, size, {}, {}; s.win = []
    def put(s, part, m, col='#FFFFFF', both=True): s.parts.setdefault((part, col), []).append(join([m, m.mirror()]) if both is True else m.mirror() if both == 'R' else m)   # both: True, 'L' or 'R'
    # Straight down onto the bodywork from one of the drawings: where you land, and which way it faces
    def onto(s, view, uv, f=None, far=None, off=0.):
        (a, b), k, o, g = AIM[view]; f = f or s.f; uv = A(uv, float).reshape(-1, 2); n, L = len(uv), far or (1.5 if view == 'side' else 3.2); t = np.arange(0, L, .02); p = np.zeros((n, len(t), 3)); p[..., a] = uv[:, :1]; p[..., b] = uv[:, 1:]; p[..., k] = o + g * t; d = f(p.reshape(-1, 3)).reshape(n, -1) - off; hit = d < 0; i = hit.argmax(1); ok = hit.any(1) & (i > 0); lo, hi = t[np.maximum(i - 1, 0)], t[i]; q = p[:, 0].copy()
        for _ in range(16): m = (lo + hi) / 2; q[:, k] = o + g * m; h = f(q) - off < 0; hi, lo = np.where(h, m, hi), np.where(h, lo, m)
        q[:, k] = o + g * hi; return q, slope(f, q), ok
    def line(s, part, view, pts, prof, col='#0B0B0C', step=.03, both=True, closed=False, f=None, raw=False):   # a strip along the bodywork
        P = A(pts, float); 
        if not raw: l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.unique(np.r_[l, np.linspace(0, l[-1], max(2, int(l[-1] / step) + 1))]); P = np.column_stack([np.interp(t, l, P[:, i]) for i in (0, 1)])
        q, n, ok = s.onto(view, P, f); s.put(part + '.fine', sweep(q[ok], n[ok], prof, closed), col, both)
    def gap(s, view, pts, both=True, w=.0025, closed=False, step=.03): s.line('gap', view, pts, [(-w, .0030), (w, .0030)], '#050506', step, both, closed)   # the line round a door
    def window(s, view, poly, rubber=.014, proud=.0, both=True, where=None, reveal='#101113'): s.win.append(dict(view=view, poly=poly, rubber=rubber, both=both, proud=proud, where=where, reveal=reveal))
    def flat(s, view, m): (a, b), k, o, g = AIM[view]; return m.v[:, a], m.v[:, b], m.n[:, k] * -g   # a mesh seen in one of the drawings, and how squarely it faces you
    # The whole skin. wells: [(z, y, radius, inner x)]; areas: [(name, colour, how far inside (points) -> less than nothing, which triangles (middles, normals) -> yes/no)], first come first served
    def shell(s, lo, hi, wells=(), areas=(), step=.01, under=.30):
        m = skin(s.f, lo, hi, step); L = np.zeros(len(m.t), int); names = ['body']; cols = ['#FFFFFF']; rub = []
        def take(g, who, name, col):
            nonlocal m, L; f = m.n[m.t].mean(1); w = (L == 0) & who(m.mid(), f); q = g(m.v); m2, ins, src = split(m, q, w); L2 = L[src].copy(); w2 = w[src] & ins; names.append(name); cols.append(col); L2[w2] = len(names) - 1; m, L = m2, L2; return len(names) - 1
        for w in s.win:   # a rubber frame, then the glass inside it
            (a, b), k, o, d = AIM[w['view']]; ok = lambda c, n, k=k, d=d, w=w: (n[:, k] * -d > .12) & (w['where'](c) if w['where'] else True); P, r = w['poly'], w['rubber']
            j = take(lambda v: P(v[:, a], v[:, b]) + r, ok, 'glass', '#0A1114'); q = take(lambda v: P(v[:, a], v[:, b]), ok, 'black', '#0C0C0D'); rub.append((q, w)); w['ok'] = ok
        for i, (z, y, r, xin) in enumerate(wells): take(lambda v: smax(np.hypot(v[:, 2] - z, v[:, 1] - y) - r, xin - v[:, 0], .001) - .003, lambda c, n: np.ones(len(c), bool), 'gap', '#060607')
        take(lambda v: v[:, 1] - under, lambda c, n: n[:, 1] < -.7, 'gap', '#08080A')
        out = {}
        for name, col, g, who in areas: out[len(names)] = (name, take(g, who, name, col))
        for q, w in rub:   # the rubber stands a little proud
            if w['proud']: (a, b), *_ = AIM[w['view']]; i = np.unique(m.t[L == q]); t = np.clip(-w['poly'](m.v[i, a], m.v[i, b]) / w['rubber'], 0, 1); m.v[i] += m.n[i] * (w['proud'] * np.sin(np.pi * t))[:, None]
        s.pieces = [(names[k], cols[k], m.only(L == k)) for k in range(len(names))]; return s.pieces
    # The inside of the same skin, `thick` further in, so you can't see out through the far wall
    def lining(s, room, lo, hi, thick=.045, step=.02, belt=.95, dark='#1B1C1F', light='#8C8A82'):
        f = lambda p: smax(s.f0(p) + thick, room(p), .02); m = skin(f, lo, hi, step); L = np.zeros(len(m.t), bool); g = None
        for w in s.win: (a, b), k, o, d = AIM[w['view']]; m, ins, src = split(m, w['poly'](m.v[:, a], m.v[:, b]) + w['rubber'], w['ok'](m.mid(), m.n[m.t].mean(1)) & ~L); L = L[src] | (ins & (w['ok'](m.mid(), m.n[m.t].mean(1))))
        m = m.only(~L); m, dn, _ = split(m, m.v[:, 1] - belt); s.put('inside', m.only(~dn).back(), light); s.put('inside', m.only(dn).back(), dark)
        for w in s.win:   # the sides of each window hole
            (a, b), k, o, d = AIM[w['view']]; q = w['poly'].walk(.03); e = .002; g = np.c_[w['poly'](q[:, 0] + e, q[:, 1]) - w['poly'](q[:, 0] - e, q[:, 1]), w['poly'](q[:, 0], q[:, 1] + e) - w['poly'](q[:, 0], q[:, 1] - e)]; q = q - unit(g) * w['rubber']; x, _, h = s.onto(w['view'], q, s.f0, off=.0); y, _, h2 = s.onto(w['view'], q, s.f0, off=-thick); ok = h & h2 & (np.linalg.norm(x - y, axis=1) < .3); n = len(q); i = np.arange(n); j = (i + 1) % n; u = ok[i] & ok[j]; i, j = i[u], j[u]
            if len(i): t = np.r_[np.c_[i, j, j + n], np.c_[i, j + n, i + n]]; r = M(np.r_[x, y], np.zeros((2 * n, 3)), t).smooth(); s.put('black', join([r, r.back()]), w['reveal'])
    # A lamp: a clear cover flush with the bodywork, and a bowl behind it. deep(u, v): how deep the bowl is there
    def lamp(s, m, view, poly, deep, wall=.010, part='lampF', col='#C9CED2', lens=True, finer=1):   # poly: an outline in that drawing; or, for one that wraps round the corner, any formula, and the bowl goes in along the normal
        for _ in range(finer): m = m.finer()
        (a, b), k, o, g = AIM[view]; flat = isinstance(poly, Poly); d = poly(m.v[:, a], m.v[:, b]) if flat else poly(m.v); e = np.zeros(3); e[k] = g; e = e if flat else -m.n; q = M(m.v + e * (deep(m.v[:, a], m.v[:, b]) * rise(-d / wall))[:, None], m.n, m.t).smooth(); s.put(part, q, col); lens and s.put('lens', m, '#DDE3E6')
    def block(s, part, f, lo, hi, step, col, both=True, sharp=2): m = skin(f, lo, hi, step, sharp); s.put(part, m, col, both); return m   # any other solid thing, from its own formula
    def save(s, path, err=.0006, caps={}):
        P = [(k, join(v).weld()) for k, v in s.parts.items()]; wheels = [(k, v) for k, v in P if k[0].startswith('wheel')]; P = [(k, v) for k, v in P if not k[0].startswith('wheel')]; big = [i for i, (k, v) in enumerate(P) if len(v.t) > 300 and not (k[0].endswith('fine') and k[0] != 'body.fine')]; T = [thin([P[i][1]], err * dict(inside=4, gap=2.5, lens=.5, lampF=.3, lampR=.5, trimc=.3).get(P[i][0][0].split('.')[0], 1), {**dict(body=26000, black=5400, gap=3500, inside=3500, glass=2500, lens=900, lampF=6000), **caps}.get(P[i][0][0].split('.')[0], 3000))[0] for i in big]
        for i, t in zip(big, T): P[i] = (P[i][0], t)
        N = {}; nodes = []
        for (part, col), m in P: a, _, b = part.partition('.'); N[a] = N.get(a, 0) + 1; nodes.append((a + (f'.{N[a]}' if N[a] > 1 else '') + (b and '.' + b), m, col, None))
        for at, tag in s.hub.items():
            x = {'L': 1, 'R': -1}[at[1]]
            for (k, col), m in wheels:
                _, w, what = k.split('/')
                if w == tag[0]: nodes.append((f'wheel.{at}|{what}', m if x > 0 else m.mirror(), col, (tag[1] * x, tag[2], tag[3])))
        n = glb(path, nodes); print(s.name, sum(len(m.t) for _, m in P), 'triangles and', sum(len(m.t) for (k, c), m in wheels if k.split('/')[1] == 'a'), 'a wheel,', n // 1024, 'KB', {k: sum(len(m.t) for (q, c), m in P if q.split('.')[0] == k) for k in sorted({k[0].split('.')[0] for k, _ in P})}); s.nodes = nodes

def thin(L, err, cap=1e9):   # fewer triangles, never further than `err` from where they were
    jobs, blob = [], b''
    for m in L:
        a = np.column_stack([m.n, np.zeros((len(m.v), 5))]); j = dict(n=len(m.v), wide=8, weights=[.016] * 3 + [0] * 5, m=m.t.size, error=err, cap=int(cap), far=False)
        for n, q, ty in (('pos', m.v, np.float32), ('att', a, np.float32), ('idx', m.t, np.uint32)): j[n] = len(blob); blob += q.astype(ty).tobytes()
        jobs.append(j)
    with tempfile.TemporaryDirectory() as D:
        json.dump(jobs, open(D + '/j.json', 'w')); open(D + '/j.bin', 'wb').write(blob); subprocess.run(['node', HERE + '/thin.mjs', D + '/j'], check=True); res, rb = json.load(open(D + '/j.out.json')), open(D + '/j.out.bin', 'rb').read()
    out = []
    for m, r in zip(L, res): I = np.frombuffer(rb, np.uint32, r['m'], r['idx']); mp = np.frombuffer(rb, np.uint32, r['len'], r['remap']); q = np.zeros(r['n'], int); u = mp != 0xffffffff; q[mp[u]] = np.nonzero(u)[0]; out.append(M(m.v[q], m.n[q], I))
    return out
def glb(path, nodes):   # nodes: (name, mesh, colour, where)
    lin = lambda h: [round((int(h[i:i + 2], 16) / 255) ** 2.2, 5) for i in (1, 3, 5)] + [1]; g = dict(asset=dict(version='2.0', generator='Krysha shape.py'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[], accessors=[], bufferViews=[], buffers=[]); b = b''; mats = {}
    def acc(a, ty, ct, tg, mm=False):
        nonlocal b; b += b'\0' * (-len(b) % 4); g['bufferViews'].append(dict(buffer=0, byteOffset=len(b), byteLength=a.nbytes, target=tg)); b += a.tobytes(); g['accessors'].append(dict(bufferView=len(g['bufferViews']) - 1, componentType=ct, count=len(a), type=ty, **(dict(min=a.min(0).tolist(), max=a.max(0).tolist()) if mm else {}))); return len(g['accessors']) - 1
    for name, m, col, at in nodes:
        k = (name.split('.')[0] if not name.startswith('wheel') else name.split('|')[1], col); up, _, mn = name.rpartition('|')
        if k not in mats: mats[k] = len(g['materials']); g['materials'].append(dict(name=k[0], pbrMetallicRoughness=dict(baseColorFactor=lin(col), metallicFactor=0, roughnessFactor=.5), doubleSided=False))
        g['meshes'].append(dict(name=mn, primitives=[dict(attributes=dict(POSITION=acc(m.v.astype(np.float32), 'VEC3', 5126, 34962, True), NORMAL=acc(m.n.astype(np.float32), 'VEC3', 5126, 34962)), indices=acc(m.t.astype(np.uint32).ravel(), 'SCALAR', 5125, 34963), material=mats[k])])); me = len(g['nodes']); g['nodes'].append(dict(name=mn, mesh=len(g['meshes']) - 1))
        if up: 
            p = next((i for i, n in enumerate(g['nodes']) if n['name'] == up), None)
            if p is None: p = len(g['nodes']); g['nodes'].append(dict(name=up, translation=[float(q) for q in at], children=[])); g['scenes'][0]['nodes'].append(p)
            g['nodes'][p]['children'].append(me)
        else: g['scenes'][0]['nodes'].append(me)
    b += b'\0' * (-len(b) % 4); g['buffers'] = [dict(byteLength=len(b))]; j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(path, 'wb').write(struct.pack('<III', 0x46546c67, 2, 28 + len(j) + len(b)) + struct.pack('<II', len(j), 0x4e4f534a) + j + struct.pack('<II', len(b), 0x004e4942) + b); return len(b)

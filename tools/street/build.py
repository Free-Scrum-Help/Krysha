"""Collects triangles by material. Blender's axes: x along the street, y north, z up. Metres."""
import numpy as np
class Build:
    def __init__(s): s.m = {}; s.solids = []; s.chart = None; s.rects = []
    def part(s, k): return s.m.setdefault(k, dict(pos=[], nor=[], col=[], uv=[], lm=[], tri=[], n=0))
    def add(s, k, pos, nor, tri, col, uv=None, lm=None):
        p = s.part(k); pos = np.asarray(pos, float); n = len(pos); p['pos'].append(pos); p['nor'].append(np.broadcast_to(np.asarray(nor, float), (n, 3)).copy()); c = np.asarray(col, float); c = np.r_[c, 0] if c.ndim == 1 and len(c) == 3 else c; p['col'].append(np.broadcast_to(c, (n, 4)).copy()); p['uv'].append(np.zeros((n, 2)) if uv is None else np.asarray(uv, float)); p['lm'].append(np.full((n, 2), -1.) if lm is None else np.asarray(lm, float)); p['tri'].append(np.asarray(tri) + p['n']); p['n'] += n
    def quad(s, k, a, b, c, d, col, uv=None, n=None, lm=None):   # anticlockwise seen from the front
        P = np.array([a, b, c, d], float); N = np.cross(P[1] - P[0], P[3] - P[0]) if n is None else np.array(n, float); N = N / (np.linalg.norm(N) + 1e-12); s.add(k, P, N, [[0, 1, 2], [0, 2, 3]], col, uv, lm)
    def box(s, k, c, size, col, turn=0, seg=(1, 1, 1), faces='xXyYzZ', tilt=None, uv=None, bevel=0):
        c = np.array(c, float); h = np.array(size, float) / 2; ca, sa = np.cos(turn), np.sin(turn); R = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]]); R = R if tilt is None else R @ tilt; ax = {'x': (0, -1), 'X': (0, 1), 'y': (1, -1), 'Y': (1, 1), 'z': (2, -1), 'Z': (2, 1)}
        for f in faces:
            i, sg = ax[f]; u, v = [(1, 2), (2, 0), (0, 1)][i]; nu, nv = seg[u], seg[v]; g = np.array([[a, b] for b in np.linspace(-1, 1, nv + 1) for a in np.linspace(-1, 1, nu + 1)]); P = np.zeros((len(g), 3)); P[:, i] = sg * h[i]; P[:, u] = g[:, 0] * h[u]; P[:, v] = g[:, 1] * h[v]; N = np.zeros(3); N[i] = sg; T = []
            for b in range(nv):
                for a in range(nu): q = b * (nu + 1) + a; t = [[q, q + 1, q + nu + 2], [q, q + nu + 2, q + nu + 1]]; T += t if sg > 0 else [x[::-1] for x in t]
            s.add(k, P @ R.T + c, R @ N, T, col, g * .5 + .5 if uv is None else uv)
    def tube(s, k, path, r, col, n=8, caps=False, vs=1.0, smooth=True):
        P = np.array(path, float); m = len(P); r = np.broadcast_to(np.asarray(r, float), (m,)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; ref = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([1., 0, 0]); U = np.cross(T[0], ref); U /= np.linalg.norm(U); V, N, uv = [], [], []; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        for i in range(m):
            U = U - T[i] * (U @ T[i]); U /= np.linalg.norm(U) + 1e-12; W = np.cross(T[i], U)
            for j in range(n + 1): a = j / n * 2 * np.pi; d = np.cos(a) * U + np.sin(a) * W; V.append(P[i] + d * r[i]); N.append(d); uv.append([j / n, L[i] * vs])
        tri = [t for i in range(m - 1) for j in range(n) for t in ([i*(n+1)+j, i*(n+1)+j+1, (i+1)*(n+1)+j+1], [i*(n+1)+j, (i+1)*(n+1)+j+1, (i+1)*(n+1)+j])]; col = np.asarray(col, float); col = np.repeat(col, n + 1, 0) if col.ndim == 2 else col; s.add(k, V, N, tri, col, uv)
        if caps:
            for i, sg in ((0, -1), (m - 1, 1)): b = i * (n + 1); ring = np.array(V[b:b+n]); s.add(k, np.vstack([ring, P[i]]), T[i] * sg, [[j, (j + 1) % n, n][::sg] for j in range(n)], col[b] if col.ndim == 2 else col)
    def lathe(s, k, c, prof, col, n=16, uv=None):   # profile: (radius, height) from the bottom up
        c = np.array(c, float); Q = np.array(prof, float); m = len(Q); d = np.gradient(Q, axis=0); V, N, U = [], [], []; H = Q[-1, 1] - Q[0, 1] or 1
        for i in range(m):
            e = np.array([d[i, 1], -d[i, 0]]); e /= np.linalg.norm(e) + 1e-12
            for j in range(n + 1): a = j / n * 2 * np.pi; V.append(c + [np.cos(a) * Q[i, 0], np.sin(a) * Q[i, 0], Q[i, 1]]); N.append([np.cos(a) * e[0], np.sin(a) * e[0], e[1]]); U.append([j / n, (Q[i, 1] - Q[0, 1]) / H])
        tri = [t for i in range(m - 1) for j in range(n) for t in ([i*(n+1)+j, i*(n+1)+j+1, (i+1)*(n+1)+j+1], [i*(n+1)+j, (i+1)*(n+1)+j+1, (i+1)*(n+1)+j])]; col = np.asarray(col, float); s.add(k, V, N, tri, np.repeat(col, n + 1, 0) if col.ndim == 2 else col, U if uv is None else np.array(uv)[0] + np.array(U) * (np.array(uv)[1] - np.array(uv)[0]))
    # A flat wall with holes in it. o: corner, U and V: unit directions, w x h, holes: (u0, v0, u1, v1). `lm` maps wall metres to baked-light metres
    def wall(s, k, o, U, V, w, h, holes, col, lm=None, step=None):
        o, U, V = (np.array(a, float) for a in (o, U, V)); xs = sorted({0, w, *[round(a, 4) for q in holes for a in (q[0], q[2])]}); ys = sorted({0, h, *[round(a, 4) for q in holes for a in (q[1], q[3])]})
        if step: xs = sorted({*xs, *np.round(np.arange(step, w, step), 4)}); ys = sorted({*ys, *np.round(np.arange(step, h, step), 4)})
        g = [[any(q[0] - 1e-3 <= a and b <= q[2] + 1e-3 and q[1] - 1e-3 <= c and d <= q[3] + 1e-3 for q in holes) for a, b in zip(xs, xs[1:])] for c, d in zip(ys, ys[1:])]; X, Y = len(xs), len(ys); P = np.array([o + U * x + V * y for y in ys for x in xs]); uv = np.array([[x, y] for y in ys for x in xs]); T = []
        for j in range(Y - 1):
            for i in range(X - 1):
                if not g[j][i]: q = j * X + i; T += [[q, q + 1, q + X + 1], [q, q + X + 1, q + X]]
        s.add(k, P, np.cross(U, V), T, col, uv, None if lm is None else uv + np.array(lm))
    def solid(s, x0, y0, x1, y1, h=3): s.solids.append([round(float(v), 3) for v in (min(x0, x1), min(-y0, -y1), max(x0, x1), max(-y0, -y1), h)])   # in the browser's axes
    def done(s):
        out = {}
        for k, p in s.m.items(): out[k] = dict(pos=np.vstack(p['pos']), nor=np.vstack(p['nor']), col=np.clip(np.vstack(p['col']), 0, 1), uv=np.vstack(p['uv']), lm=np.vstack(p['lm']), tri=np.vstack(p['tri']))
        return out
hexc = lambda h, a=0: np.array([(int(h[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [a])

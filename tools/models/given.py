"""A car somebody made for us to docs/models/cars.md, packed for the game. The parts are already named, so there's nothing to sort out.
python3 tools/models/given.py tools/models/cars/golf.glb models [most triangles in the bodywork]"""
import sys, os, subprocess, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, trimesh; from found import Found, Mesh, WHITE, bits, join
glb, out = sys.argv[1:3]; most = int(sys.argv[3]) if len(sys.argv) > 3 else 9000; name = os.path.basename(glb)[:-4]
KNOWN = {'body', 'glass', 'inside', 'black', 'chrome', 'lampF', 'lampR', 'plate', 'gap', 'trimc', 'lens'}; first = lambda s: s.replace('_', '.').split('.')[0]
def outward(m):   # closed little boxes that were made inside out
    if not len(m.tri): return m
    l = bits(m); V = m.pos[m.tri]; vol = np.bincount(l, np.einsum('ij,ij->i', V[:, 0], np.cross(V[:, 1], V[:, 2])) / 6); _, i = np.unique(np.round(m.pos * 1e4).astype(np.int64), axis=0, return_inverse=True); T = i.ravel()[m.tri]; bad = np.zeros(l.max() + 1, bool)
    for k in np.unique(l):
        t = T[l == k]; e = np.sort(np.r_[t[:, :2], t[:, 1:], t[:, ::2]], 1); bad[k] = vol[k] < 0 and (np.unique(e, axis=0, return_counts=True)[1] == 2).all()
    b = bad[l]; t = m.tri.ravel(); N = m.nor[t] * np.repeat(np.where(b, -1, 1), 3)[:, None]; T = np.arange(len(t)).reshape(-1, 3); T[b] = T[b][:, ::-1]; b.any() and print('   turned out', int(bad.sum()), 'pieces'); return Mesh(m.pos[t], N, m.uv[t], T, m.col[t])
def sheet(m, w, down=.0012, n=(24, 6)):   # throws away a bad patch and lays a clean piece in the hole, a hair lower, tucked under the edges
    c = m.pos[m.tri[w]].reshape(-1, 3); g = m.nor[m.tri[w]].reshape(-1, 3); ok = g[:, 1] > .99; A = lambda x, z: np.c_[np.ones(len(x)), x ** 2, z, z ** 2]; k = np.linalg.lstsq(A(c[ok, 0], c[ok, 2]), c[ok, 1], rcond=None)[0]; lo, hi = c.min(0) - .012, c.max(0) + .012
    X, Z = np.meshgrid(np.linspace(lo[0], hi[0], n[0]), np.linspace(lo[2], hi[2], n[1])); X, Z = X.ravel(), Z.ravel(); P = np.c_[X, A(X, Z) @ k - down, Z]; N = np.c_[-2 * k[1] * X, np.ones(len(X)), -k[2] - 2 * k[3] * Z]; N /= np.linalg.norm(N, axis=1)[:, None]; i = np.arange(len(X)).reshape(n[::-1]); a, b, d, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    return join([m.only(~w), Mesh(P, N, np.zeros((len(P), 2)), np.r_[np.c_[a, d, b], np.c_[a, e, d]])])
def golf(f):   # what was left of the three-door's handle, on the front edge of the back door; and the vent that was filled in on the bonnet, half of it facing down, with its ribs still underneath
    m = next(p['m'] for p in f.src if p['node'] == 'body'); T = trimesh.Trimesh(m.pos, m.tri, process=False)
    for p in f.src:
        m = p['m']
        if p['node'] == 'body':
            y = np.arange(.715, .8401, .001)
            for g in (1, -1):
                P = [T.ray.intersects_location(np.c_[np.full(len(y), 3. * g), y, np.full(len(y), z)], np.tile([-1. * g, 0, 0], (len(y), 1)), multiple_hits=False) for z in (-.06, -.44)]; A, B = [np.abs(q[0][np.argsort(q[1]), 0]) for q in P]
                v = m.pos; w = (v[:, 0] * g > .75) & (v[:, 1] > .722) & (v[:, 1] < .834) & (v[:, 2] < -.14) & (v[:, 2] > -.41) & (np.abs(v[:, 2] + .2347) > .0025); k = (-.06 - v[w, 2]) / .38; a, b = np.interp(v[w, 1], y, A), np.interp(v[w, 1], y, B); x = a + (b - a) * k; near = np.abs(np.abs(v[w, 0]) - x) < .02
                sl = lambda Q: np.interp(v[w, 1], y, np.convolve(np.gradient(Q, y), np.ones(9) / 9, 'same')); n = np.c_[np.full(w.sum(), 1.) * g, -(sl(A) + (sl(B) - sl(A)) * k), (b - a) / .38]; n /= np.linalg.norm(n, axis=1)[:, None]; j = np.nonzero(w)[0][near]; m.pos[j, 0] = x[near] * g; m.nor[j] = n[near]
            c = m.mid(); w = (np.abs(c[:, 0]) < .45) & (c[:, 1] > .885) & (c[:, 1] < .91) & (c[:, 2] > .82) & (c[:, 2] < 1.05); p['m'] = sheet(m, w); print('   the old vent, filled in', int(w.sum()))
        if p['node'] == 'black':
            l = bits(m); V = m.pos[m.tri]; lo, hi = np.full((l.max() + 1, 3), 9.), np.full((l.max() + 1, 3), -9.); np.minimum.at(lo, l, V.min(1)); np.maximum.at(hi, l, V.max(1)); rib = (np.abs(lo[:, 0]) < .42) & (np.abs(hi[:, 0]) < .42) & (lo[:, 1] > .82) & (hi[:, 1] < .91) & (lo[:, 2] > .8) & (hi[:, 2] < 1.05); print('   hidden ribs left out', int(rib.sum())); p['m'] = m.only(~rib[l])
    f.bx('inside', (0, .222, -.15), (1.34, .012, 2.0), [.02, .02, .022])   # a floor: without one you see the road go by
    f.bx('gap', (0, .52, -1.80), (1.46, .42, .02), [.004, .004, .004]); f.bx('gap', (0, .45, 1.74), (1.40, .34, .02), [.004, .004, .004])   # something dark behind the bumpers, or the daylight shows round them
FIX = dict(golf=golf); OURS = {'gazelle', 'omega', 'volvo850'}   # shaped by cars.py, so every piece already faces the right way
with tempfile.TemporaryDirectory() as D:
    subprocess.run(['node', HERE + '/open.mjs', glb, f'{D}/{name}'], check=True); f = Found(D, name); L = {}; FIX.get(name, lambda f: 0)(f)
    for p in f.src:
        w = next((s for s in (p['node'], p['up']) if s.lower().startswith('wheel.')), None)
        if w: L.setdefault(w[6:8].upper(), []).append(p); continue
        k = first(p['mat']) if first(p['mat']) in KNOWN else first(p['node'])
        if k == 'lens' and 'rear' in p['node']: continue   # a clear cover over a red lamp only turns it pink
        if k == 'plate': continue
        if name in OURS and k not in ('glass', 'lens') and not p['node'].endswith(('fine', 'soft')): f.casts = getattr(f, 'casts', []) + [p['m']]   # thin trim doesn't darken the paint it lies on
        f.put(k, p['m'] if k == 'body' or name in OURS else outward(p['m']), WHITE if k == 'body' else p['col'][:3])
    for p in [p for p in f.src if first(p['node']) == 'plate' or first(p['mat']) == 'plate']:   # the writing needs to know which way up they are
        m = p['m']
        for back in (0, 1):
            t = m.only((m.mid()[:, 2] < 0) == bool(back)); 
            if len(t.tri): lo, hi = t.pos.min(0), t.pos.max(0); f.plate(float(hi[2] + .004 if not back else lo[2] - .004), float((lo[1] + hi[1]) / 2), rear=bool(back), x=float((lo[0] + hi[0]) / 2))
    hub = {k: np.concatenate([p['m'].pos for p in v]) for k, v in L.items()}; mid = {k: (v.min(0) + v.max(0)) / 2 for k, v in hub.items()}
    if name in OURS: f.casts = join(f.casts)
    size = lambda k: sum(len(p['m'].tri) for p in L[k]); put = lambda p, m, t: f.put(t + ('tyre' if 'tyre' in p['mat'] + p['node'] else 'rim'), m, p['col'][:3]); own = name in OURS and 'RL' in L
    if own:   # a back wheel of its own, or a pair of them
        W = [f.wheels([(p, np.ones(len(p['m'].tri), bool)) for p in L[k]], put, t) for k, t in (('FL', 'w0'), ('RL', 'w1'))[:1 + (size('RL') != size('FL') or name == 'gazelle')]]; w = W[0]; back = len(W) - 1; axles = [[round(float(mid[k][2]), 3), round(float(hub[k][:, 0].max()) - .02, 3), W[i]['y'], i] for k, i in (('FL', 0), ('RL', back))]; axles += [[axles[1][0], round(axles[1][1] - .235, 3), *axles[1][2:]]] if name == 'gazelle' else []
    else: W = [0]; w = f.wheels([(p, np.ones(len(p['m'].tri), bool)) for p in L['FL']], put); axles = [[round(float(mid[k][2]), 3), round(float(hub[k][:, 0].max()) - .02, 3), w['y'], 0] for k in ('FL', 'RL')]
    f.finish(out, near=.0004 if own else .0005, cap={'body': most, **({'lampF': 1200} if own else {}), 'black': 6500 if own else 5200, 'gap': 3600 if own else 600, 'inside': 2600 if own else 1800, 'chrome': 900, 'trimc': 900}, clean=('trimc',), flip=() if own else ('lampR', 'lampF', 'chrome', 'trimc'), axles=axles, r=w['r'], wx=[a[0] for a in axles[:2]], wheels=[f'w{i}' for i in range(len(W))], half=w['x'])

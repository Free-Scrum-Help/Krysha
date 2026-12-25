"""The wardrobe: bodies, heads and every change of clothes for the main game."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); A_ = sys.argv; sys.argv = ['x', A_[1]]; from people import *; sys.argv = A_
AD, PR = 'Adults/', 'Professions/'; path = lambda k: {'M': AD + 'Male_Adult_', 'F': AD + 'Female_Adult_', 'BM': PR + 'Business_Male_', 'BF': PR + 'Business_Female_', 'C': PR + 'Construction_Male_', 'P': PR + 'Police_Male_', 'S': PR + 'Security_Male_', 'D': PR + 'Delivery_Male_', 'W': PR + 'Wood_Male_', 'SM': PR + 'Sports_Male_'}[k.rstrip('0123456789')] + k[-2:]
rng = np.random.default_rng(1992); lin = lambda c: np.where(np.asarray(c) <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)
class Cloth: pass
def near_(m):
    _, lab = cv2.distanceTransformWithLabels((~m).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(m); ly = np.zeros(lab.max() + 1, int); lx = ly.copy(); ly[lab[ys, xs]] = ys; lx[lab[ys, xs]] = xs; return ly[lab], lx[lab]
HEM0 = .528
def lengthen(t):
    g = t.B['body']; V = g['pos']
    low = (V[:, 1] > HEM0) & (V[:, 1] < .93) & (np.abs(V[:, 0]) < .36); hem = HEM0; u = np.clip((.93 - V[low][:, 1]) / (.93 - hem), 0, 1); P = V[low]; P[:, 1] = .93 - u * (.93 - .345); f = 1 + .13 * u ** 1.2; P[:, 0] *= f; P[:, 2] = (P[:, 2] + .01) * (f + .06 * u) - .01; V[low] = P
    B = [b['name'] for b in t.bones]; bi, bw = g['bi'][low], g['bw'][low]; kn = np.clip((.60 - P[:, 1]) / .28, 0, .45)   # the bottom follows the shins a little
    for i in range(len(P)):
        for s in 'LR':
            th = B.index(f'Bip01 {s} Thigh'); ca = B.index(f'Bip01 {s} Calf'); j = np.where(bi[i] == th)[0]
            if len(j): e = np.where((bw[i] == 0) | (bi[i] == ca))[0]; q = e[0] if len(e) else None; 
            if len(j) and q is not None: w = bw[i][j[0]] * kn[i]; bw[i][j[0]] -= w; bi[i][q] = ca; bw[i][q] += w
    g['bi'][low], g['bw'][low] = bi, bw
def body(k):
    b = path(k); t = Cloth(); t.k = k; t.bones, t.B = avatar(b); g = t.B['body']; t.P, h = where(g); t.real = h > 0; near = near_(t.real); t.P = t.P[near]; t.hit = cv2.dilate(h, np.ones((41, 41), np.uint8)) > 0; t.c, t.s, t.n = (tex(b, f'body_{x}') for x in ('color', 'specular', 'normal')); t.c = t.c[near]; t.q = hsv(t.c); t.L = lum(t.c); t.y = t.P[..., 1]; t.x = t.P[..., 0]; t.z = t.P[..., 2]; t.ax = np.abs(t.x)
    if k == 'M15': lengthen(t); t.P, h = where(g); t.P = t.P[near]; t.y = t.P[..., 1]; t.x = t.P[..., 0]; t.z = t.P[..., 2]; t.ax = np.abs(t.x)
    tone = (t.q[..., 0] < 42) & (t.q[..., 1] > .18) & (t.q[..., 1] < .75) & (t.L > .22); wr = next(b['world'][:3, 3] for b in t.bones if b['name'].endswith('L Hand')); t.fem = k.startswith(('F', 'BF')); t.hand = t.hit & (t.ax > wr[0] - .004) & (t.y < wr[1] + .045) & (t.y > .74); t.hand &= cv2.dilate((t.hand & tone).astype(np.uint8), np.ones((9, 9))) > 0; t.leg = t.hit & tone & (t.y < .62) & t.fem & (t.q[..., 1] < .6) & (t.L > .3)
    t.skin = t.hand | t.leg | (t.hit & tone & (t.y > 1.36 - .06 * t.fem) & (t.ax < (.052 if t.fem else .115)) & (t.q[..., 1] < .62)); t.shoe = t.hit & (t.y < .105); m = np.median(t.c[t.hand], 0) if t.hand.sum() > 50 else np.array([.75, .55, .45]); t.tone = lin(m); t.gloss = []; t.sat = 1.; return t
def geometry(name, bones, parts, extra=None):
    W = [b['world'] for b in bones]; arr = {}; meta = dict(name=name, bones=[dict(n=b['name'][6:], p=b['parent']) for b in bones], parts={}, **(extra or {})); loc = [np.linalg.inv(W[b['parent']]) @ b['world'] if b['parent'] >= 0 else b['world'] for b in bones]; arr['local'] = np.array([m.T.ravel() for m in loc], np.float32)
    for k, g in parts.items(): p, lo, sz = q16(g['pos']); uv = np.column_stack([g['uv'][:,0], 1 - g['uv'][:,1]]); ulo = uv.min(0); us = np.maximum(uv.max(0) - ulo, 1e-6); w8 = np.round(g['bw'] * 255); w8[:,0] += 255 - w8.sum(1); meta['parts'][k] = dict(lo=lo, size=sz, ulo=ulo.tolist(), us=us.tolist()); arr[k+'.pos'] = np.column_stack([p, np.zeros(len(p), np.uint16)]); arr[k+'.nor'] = n8(g['nor']); arr[k+'.uv'] = np.round((uv - ulo) / us * 65535).astype(np.uint16); arr[k+'.bi'] = g['bi'].astype(np.uint8); arr[k+'.bw'] = w8.astype(np.uint8); arr[k+'.tri'] = g['tri'].astype(np.uint16)
    return pack(f'{OUT}/{name}.bin', meta, arr)
def rough3(spec, gloss, skin): a = surface(spec, gloss[0], gloss[1]); a[..., 2] = skin; return a
def put_body(t, dyes, big=1024, parts=None):
    kit = {k: t.B[k] for k in t.B if 'equ' in k or 'pistol' in k}; geo = {'body': t.B['body']}; b = path(t.k)
    for k, g in kit.items():
        nm = 'kit' if 'equ' in k else 'gun'; geo[nm] = g; base = 'equipment' if nm == 'kit' else 'pistol'; save(tex(b, base + '_color'), f'b-{t.k}-{nm}', 1024, 82)
    n = geometry('b-' + t.k, t.bones, geo, dict(tone=[round(float(v), 4) for v in t.tone])); save(t.n, f'b-{t.k}-n', big, 84); save(rough3(t.s, (1, t.gloss), soft(t.skin)), f'b-{t.k}-r', 1024 if big > 1024 else 512, 80); tot = 0
    for d, f in dyes.items():
        c = f(t) if f else t.c
        if t.leg.sum() > 2000: tg = soft(t.leg, 2); c = blend(c, np.clip(c * .16 + np.array([.105, .088, .082]), 0, 1), tg * .93)
        tot += save(c, f'b-{t.k}-{d}', big, 82)
    print(t.k, 'body', len(t.B['body']['tri']), 'height', round(t.bones[5]['world'][1, 3], 3), n // 1024, 'KB', len(dyes), 'outfits', tot // 1024, 'KB', list(t.B), flush=True)
# ── Colouring in ──
C = lambda h: np.array(srgb(h), np.float32)
def paint(t, *jobs):
    c = t.c
    for m, col, keep in jobs: c = dye(c, soft(m), C(col) if isinstance(col, str) else col, keep)
    return c
def flat(c, m, col, shade=None, s=.8): m = soft(m, s); return blend(c, np.clip(np.ones_like(c) * (C(col) if isinstance(col, str) else col) * (1 if shade is None else shade[..., None]), 0, 1), m)
def folds(t, m): return np.clip(t.L / max(float(np.median(t.L[m])), 1e-3), .45, 1.5)
def disc(t, x, y, r, front=True): return t.hit & (np.hypot(t.x - x, t.y - y) < r) & ((t.z > 0) if front else (t.z < 0))
def buttons(c, t, xs, ys, r, col='#C9A24A'):
    for x in xs:
        for y in ys: d = np.hypot(t.x - x, t.y - y); m = t.hit & (d < r) & (t.z > .02); c = flat(c, t.hit & (d < r * 1.5) & (t.z > .02), '#15130F', None, 1.5) * .5 + c * .5; c = flat(c, m, C(col), 1.15 - .5 * (d / r) + .35 * np.clip((t.y - y) / r, -1, 1), .6)
    return c
def belt(c, t, y, h, col='#3E2616', buckle='#C9A24A'):
    m = t.hit & (np.abs(t.y - y) < h) & (t.ax < .32); e = np.clip(1.25 - (np.abs(t.y - y) / h) ** 6 * .5, .5, 1.3); c = flat(c, t.hit & (np.abs(t.y - y) < h * 1.45) & (t.ax < .32), '#0B0A08', None, 3) * .45 + c * .55; c = flat(c, m, C(col), e)
    d = np.maximum(np.abs(t.x) / .038, np.abs(t.y - y) / (h * 1.12)); b = t.hit & (d < 1) & (t.z > .04); c = flat(c, b, C(buckle), 1.1 - .45 * d ** 4 + .2 * np.clip((t.y - y) / h, -1, 1), .7); w = np.arctan2(t.y - y, t.x); r = np.hypot(t.x, t.y - y); star = r < .013 + .007 * np.cos(5 * (w - np.pi / 2)); return flat(c, b & star, C(buckle) * .62, None, .7)
def boards(c, t, col, edge, stars=0):   # on the shoulders
    m = t.hit & (t.ax > .085) & (t.ax < .205) & (np.abs(t.z + .018) < .030) & (t.y > 1.41); i = t.hit & (t.ax > .092) & (t.ax < .198) & (np.abs(t.z + .018) < .024) & (t.y > 1.41); c = flat(c, m, edge); c = flat(c, i, col)
    for k in range(stars): c = flat(c, i & (np.hypot(t.ax - .185 + k * .026, t.z + .018) < .008), '#E0BC55')
    return c
HEM = .33
def coat(col, legs='#23221F', shoes='#141210', keep=.75, front='single', btn='#1B1917', extra=None):
    def f(t):
        hem = t.y > HEM; top = t.hit & hem & ~t.hand & ~((t.y > 1.44) & t.skin); low = t.hit & ~hem & ~t.shoe; c = paint(t, (top, col, keep), (low, legs, .7), (t.shoe, shoes, .5)); sh = folds(t, top)
        if front: seam = t.hit & top & (np.abs(t.x + (.028 if front == 'double' else 0)) < .0035) & (t.z > 0) & (t.y < 1.40); c = flat(c, seam, C(col) * .32, None, 1.2)
        lap = t.hit & top & (t.z > .02) & (t.y > 1.17) & (t.y < 1.46) & (t.ax < .016 + (t.y - 1.17) * .30) & (t.ax > (t.y - 1.17) * .30 - .062); edge = lap & (t.ax > .010 + (t.y - 1.17) * .30); c = flat(c, lap, C(col) * 1.16, sh); c = flat(c, edge, C(col) * .5, None, 1)
        pk = t.hit & top & (t.z > 0) & (np.abs(t.y - .905) < .004) & (np.abs(t.ax - .115) < .062); c = flat(c, pk, C(col) * .35, None, 1)
        c = buttons(c, t, (-.075, .02) if front == 'double' else (0,), (1.18, 1.06, .94, .82) if front == 'double' else (1.16, 1.04, .92, .80), .0105, btn); return extra(c, t) if extra else c
    return f
def shinel(col, legs, tabs, brd, stars=0, b='#3E2616'):
    def x(c, t):
        c = belt(c, t, 1.03, .025, b); c = boards(c, t, brd, '#B3231C', stars); tab = t.hit & (t.z > .0) & (np.abs(t.y - 1.512) < .015) & (np.abs(t.ax - .046) < .015); c = flat(c, t.hit & (t.y < .42) & ~t.shoe & (t.ax < .3), '#161412', np.clip(folds(t, t.hit & (t.y < .4)), .6, 1.3)); return flat(c, tab, tabs)
    return coat(col, legs, keep=.8, front='double', btn='#C9A24A', extra=x)
def tracky(col, legs=None, stripe='#ECECE8', shoes=None):
    def f(t):
        red = (t.q[..., 1] > .42) & ((t.q[..., 0] < 18) | (t.q[..., 0] > 342)) & (t.y > .8) & t.hit & ~t.hand; low = t.hit & (t.y < .93) & ~t.shoe & (t.ax < .33) & ~red; c = paint(t, (red, col, .85), (low, legs or col, .8)); sh = folds(t, low)
        band = np.zeros_like(low); V_ = t.B['body']['pos']; ys = np.arange(.10, .94, .04); cx, cz = [], []
        for y0 in ys: r = V_[(np.abs(V_[:, 1] - y0) < .045) & (V_[:, 0] > 0) & (V_[:, 0] < .3)]; cx.append((r[:, 0].min() + r[:, 0].max()) / 2); cz.append((r[:, 2].min() + r[:, 2].max()) / 2)
        X = np.interp(t.y, ys, cx); Z = np.interp(t.y, ys, cz); band = low & (t.ax > X) & (np.abs(t.z - Z) < .0125)
        return flat(c, band, stripe, np.clip(sh, .75, 1.1), 1.4)
    return f
def topdye(col, legs=None, y=.90, keep=.8, mask=None, lk=.75, shoes=None):
    def f(t):
        top = t.hit & (t.y > y) & ~t.hand & ~t.skin; top &= mask(t) if mask else True; J = [(top, col, keep)] if col else []
        if legs: J.append((t.hit & (t.y < y) & (t.y > .105) & (t.ax < .4) & ~t.hand & ~t.skin, legs, lk))
        if shoes: J.append((t.shoe & ~t.skin, shoes, .5))
        return paint(t, *J)
    return f
def leather(tee, jk='#1E1B1A', stripes=True, legs='#23262E'):
    def f(t):
        q, y, c = t.q, t.y, t.c; hand = (t.ax > .60) & (q[..., 0] < 40) & (q[..., 1] > .25); shoe = ((y < .115) | (y < .19) & (t.L > .28)) & t.hit; lg = (y < .93) & ~shoe & t.hit & (t.ax < .3) & (t.L < .5); T = (y > .9) & (q[..., 1] > .35) & (q[..., 0] > 170) & (q[..., 0] < 345) & (t.ax < .25); T = (cv2.morphologyEx(T.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25))) > 0) & (y > .9); hood = (y > 1.2) & (t.ax < .3) & (t.L > .34) & ~T & (q[..., 1] < .3); jacket = (y > .85) & ~T & ~hood & ~hand & t.hit & ~lg
        if stripes: c = telnyashka(c, t.P, soft(T))
        else: c = flat(c, T, tee, np.clip(folds(t, T), .7, 1.15))
        t.gloss = [(soft(jacket), .40), (soft(shoe), .42), (soft(lg), .86), (soft(T), .9), (soft(hood), .92)]
        return dye(dye(dye(dye(c, soft(hood), C(jk) * 1.35, .9), soft(jacket), C(jk), .85), soft(lg), C(legs), .8), soft(shoe), C('#1B1918'), .5)
    return f
def suit(col, legs='#17181C', tie=None):
    def f(t):
        cloth = t.hit & (t.y > .83) & ~t.hand & ~t.skin & ~((t.ax < .075) & (t.y > 1.10) & (t.z > 0) & ((t.L > .35) | (t.q[..., 1] > .5))); low = t.hit & (t.y < .83) & ~t.shoe; Lm = np.median(t.L[cloth]); c = dye(t.c, soft(cloth & (t.L < .4)), C(col), .55, mean=Lm); c = dye(c, soft(low), C(legs), .6)
        if tie: m = t.hit & (t.ax < .05) & (t.y > 1.05) & (t.z > 0) & (t.q[..., 1] > .5); c = dye(c, soft(m), C(tie), .5)
        return buttons(c, t, (.0,), (1.03, .94), .0085)
    return f
def roses(base, a, b, leaf='#3E6B46', seed=1):
    def f(c, t, m):
        if not m.any(): return c
        r = np.random.default_rng(seed); sh = folds(t, m); c = flat(c, m, base, np.clip(sh, .6, 1.12), 1.5); pts = np.argwhere(m); P = t.P[pts[:, 0], pts[:, 1]]; cs = []
        for _ in range(9000):
            p = P[r.integers(len(P))]
            if all(np.linalg.norm(p - q) > .058 for q in cs): cs.append(p)
            if len(cs) > 150: break
        for i, p in enumerate(cs):
            d3 = t.P - p; d = np.linalg.norm(d3, axis=-1); near = m & (d < .034)
            if not near.any(): continue
            w = np.arctan2(d3[..., 1], d3[..., 0] + d3[..., 2]) + i; R = .017 + .004 * np.cos(5 * w); lf = near & (d > .014) & (np.abs(np.sin(w * 1.5 + 1)) > .86) & (d < .031); c = flat(c, lf, leaf, sh, .8); k = near & (d < R); c = flat(c, k, C(a if i % 3 else b), np.clip(.75 + .45 * np.sin(d * 700 + w * 2) + .2, .5, 1.3), .8)
        return c
    return f
def shawl(coatcol, scarf, legs='#2B2725'):
    def f(t):
        white = t.hit & (t.q[..., 1] < .16) & (t.L > .25) & (t.y > .95) & ~t.hand; white = cv2.morphologyEx(white.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))) > 0; white &= t.hit & ~t.hand; top = t.hit & ~white & ~t.hand & (t.y > .42) & ~t.shoe; low = t.hit & (t.y <= .42) & ~t.shoe & ~white; c = paint(t, (top, coatcol, .8), (low, legs, .7), (t.shoe, '#1C1714', .5)); c = buttons(c, t, (0,), (1.02, .92, .82, .72, .62), .011, '#2A2622'); return scarf(c, t, white)
    return f
def police(col, legs=None, boot='#151311', tabs='#8A1A1F', telny=False):
    def f(t):
        cloth = t.hit & ~t.hand & ~t.skin & ~t.shoe & (t.y > .30); bt = t.hit & (t.y <= .30); patch = t.hit & (t.ax > .27) & (t.ax < .40) & (t.y > 1.20) & (t.q[..., 1] > .45); c = cv2.inpaint((np.clip(t.c, 0, 1) * 255).astype(np.uint8), cv2.dilate(patch.astype(np.uint8), np.ones((9, 9))), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255 if patch.any() else t.c; L = lum(c); up = cloth & (t.y > .93); dn = cloth & (t.y <= .93); c = dye(c, soft(up), C(col), .85); c = dye(c, soft(dn), C(legs or col), .85); c = dye(c, soft(bt), C(boot), .6)
        if tabs: c = boards(c, t, col if telny else '#3A4250', tabs, 0 if telny else 2); tab = t.hit & (t.z > .0) & (np.abs(t.y - 1.488) < .012) & (np.abs(t.ax - .050) < .013); c = flat(c, tab, tabs)
        return belt(c, t, 1.0, .024, '#1C1512' if not telny else '#4A3018')
    return f
only = A_[2:]; want = lambda k: not only or k in only
WARDROBE = {
 'M15': dict(shinel=shinel('#6E6850', '#4F4A38', '#8A1F1C', '#5B563F'), captain=shinel('#4A525F', '#333A46', '#8A1A1F', '#3A4250', 3, '#1C1512'), black=coat('#26262A'), brown=coat('#54402F', '#2C2722'), grey=coat('#5E6065', '#26272B'), navy=coat('#2B3547', '#1F2127'), herring=coat('#6B6355', '#2A2826'), olive=coat('#4C4C3A', '#2B2A24')),
 'M10': dict(red=tracky('#8F1C1F', '#1C1D21'), blue=tracky('#1E438F'), green=tracky('#1E5C45'), black=tracky('#202126'), purple=tracky('#4A2D7C', '#1F1F26', '#3FC0B0'), grey=tracky('#3C3F45', '#262D45')),
 'M04': dict(vest=leather(None), maroon=leather('#6E1420', '#1A1919', False), dark=leather('#1C1C20', '#211F1F', False, '#17181C'), brown=leather('#C8C2B0', '#3E2A1E', False, '#2C3440')),
 'BM01': dict(crimson=suit('#7C1230', '#17181C', '#2A2438'), black=None, brown=suit('#4A3528', '#2C2320', '#7A6A3A')), 'BM03': dict(dark=None, grey=suit('#4B4E55', '#34363C', '#7A1F2A')), 'BM02': dict(navy=None), 'BM04': dict(plain=None, brown=topdye('#4B3B2D', '#2B2723', .83)),
 'M03': dict(tweed=None, brown=topdye('#5B4433', '#2A2622', .83, mask=lambda t: ~((t.q[..., 1] > .45) & (t.ax < .1)))), 'M07': dict(grey=None, navy=topdye('#2D3850', None, .86, mask=lambda t: ~((t.q[..., 1] > .4) & (t.ax < .1)))), 'M05': dict(vest=None, dark=topdye('#4D4A3C', '#33302A', .88)), 'M02': dict(cream=None, green=topdye('#3C4A3A', '#2B2A28'), blue=topdye('#3A4A66', '#26272C')),
 'M13': dict(argyle=None, brown=topdye('#6B4A36', '#2F3036', .9, .9)), 'M17': dict(blue=None, purple=lambda t: np.clip(cv2.cvtColor(np.dstack([(t.q[..., 0] + np.where((t.q[..., 1] > .4) & (t.y > .9) & ~t.hand, 62, 0)) % 360, t.q[..., 1], t.q[..., 2]]).astype(np.float32), cv2.COLOR_HSV2RGB), 0, 1)), 'M20': dict(brown=None, black=topdye('#232327', '#2B3240')),
 'C02': dict(blue=topdye('#3E4C66', '#36415A', .9, .8), khaki=topdye('#5C553C', '#3A3730', .9, .8), black=topdye('#2B2C30', '#26272B', .9, .8)), 'C05': dict(blue=topdye('#4A5B7A', '#3A465F', .9, .8), grey=topdye('#55585C', '#3A3C40', .9, .8)),
 'P01': dict(militsiya=police('#56606F', '#454E5C'), sanya=police('#626848', '#565B42', '#1B1713', None, True)),
 'F06': dict(red=shawl('#5C4232', roses('#9E2A2E', '#E9C9A8', '#E3A23B', seed=2)), blue=shawl('#30405A', roses('#D9D2C0', '#A8343A', '#3C62A0', seed=3)), green=shawl('#5A3048', roses('#2F5A46', '#D8574A', '#E8D9B0', seed=4)), black=shawl('#4D4F54', roses('#1D1B20', '#C43A3E', '#E6A8A0', seed=5)), cream=shawl('#4B5E6B', roses('#D8C9A8', '#B98A8A', '#7C8FA8', seed=6))),
 'BF02': dict(wine=lambda t: blend(t.c, np.clip(t.c * np.array([.98, .95, 1.35]), 0, 1), soft((t.q[..., 1] > .3) & (t.y > .75) & (t.L < .35) & (t.ax < .6)))),
 'BF03': dict(brown=None, blue=topdye('#44546A', '#3A4658', .95, .85), green=topdye('#48563F', '#2F3830', .95, .85)), 'F15': dict(blue=None, red=topdye('#7C2E38', None), grey=topdye('#6D6A66', '#35302E')), 'F09': dict(brown=None, plum=topdye('#5C3350', None, .76, mask=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55))), black=topdye('#2A2A2E', None, .76, mask=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55)))), 'F14': dict(beige=None, red=topdye('#8A2F33', None, .83), blue=topdye('#4A6380', None, .83)),
 'F04': dict(brown=None, black=topdye('#232126', '#2B2B30', .98, .8, lambda t: t.L < .5)), 'F07': dict(brown=None), 'F05': dict(pink=None, white=topdye('#C9C4B8', None, .92, .8, lambda t: (t.q[..., 0] < 30) | (t.q[..., 0] > 330))), 'F02': dict(cream=None, mustard=topdye('#A8843A', '#3A2E28', .90, .85, lambda t: ~((t.q[..., 0] > 180) & (t.q[..., 0] < 260) & (t.q[..., 1] > .12)))), 'F11': dict(brown=None),
}
HEADS = dict(M08={}, M16={}, M11={}, M13={}, M03={}, M14={}, M20={}, M05={}, M07={}, M02={}, M06={}, M01={}, M17={}, BM01={}, BM02={}, BM03={}, BM04={}, BM06={}, BM07={}, C02={}, C05={}, D01={}, SM04={}, P03={}, S01={}, P01={}, F06={}, BF02={}, BF03={}, BF04={}, F01={}, F02={}, F04={}, F05={}, F07={}, F08={}, F09={}, F14={}, F15={}, F11={})
def front(k, res=700, half=.13):   # the face, seen flat from the front
    b = path(k); _, B = avatar(b); P, h = where(B['head']); c = tex(b, 'head_color'); n = tex(b, 'head_normal'); ey = _[6]['world'][1, 3]; m = (h > 0) & (P[..., 2] > .02) & (np.abs(P[..., 0]) < half) & (np.abs(P[..., 1] - ey) < .16); u = ((P[..., 0][m] / half * .5 + .5) * (res - 1)).astype(int); v = ((.5 - (P[..., 1][m] - ey) / .32) * (res - 1)).astype(int); o = np.zeros((res, res, 3), np.float32); w = np.zeros((res, res), np.float32); np.add.at(o, (v, u), c[m]); np.add.at(w, (v, u), 1); K = cv2.GaussianBlur(w, (0, 0), 1.2); return cv2.GaussianBlur(o, (0, 0), 1.2) / np.maximum(K, 1e-3)[..., None], K > .02
def head(k):
    b = path(k); bones, B = avatar(b); c = tex(b, 'head_color'); s = tex(b, 'head_specular'); n = tex(b, 'head_normal'); P, h = where(B['head']); hb = bones[5]['world'][:3, 3]; ey = bones[6]['world'][:3, 3]; q = hsv(c); P0 = P; P = P.copy(); P[..., 2] += .094 - ey[2]
    if k in ('S01',):   # the militsiya's peaked cap
        o = militsiya()[1]['head']; c = o[1]
    if k == 'P03':
        Y, X = np.mgrid[0:2048, 0:2048] / 2048; cap = (P[..., 1] > ey[1] + .035) & (q[..., 1] < .35) & (lum(c) < .42) & (h > 0); c = dye(c, soft(cap), C('#3E4757'), .6)
    if k == 'P01': cap = (P[..., 1] > ey[1] + .03) & (h > 0) & (q[..., 0] > 180); c = dye(c, soft(cap), C('#4C5666'), .8)
    if k == 'F06':   # sixty-odd winters
        F, ok = front('BM07'); D = lum(F) - cv2.GaussianBlur(lum(F), (0, 0), 16); D[~ok] = 0; D = np.clip(D, -.10, .06); mo = lambda B_: next(b_['world'][:3, 3] for b_ in B_ if b_['name'].endswith('MBottomLip')); bm, _ = avatar(path('BM07')); km = (bm[6]['world'][1, 3] - mo(bm)[1]) / (ey[1] - mo(bones)[1]); kx = bm[7]['world'][0, 3] / bones[7]['world'][0, 3]; print('old face fit', round(km, 2), round(kx, 2)); u = (P[..., 0] * kx / .13 * .5 + .5) * 699; v = (.5 - (P[..., 1] - ey[1]) * km / .32) * 699; d = cv2.remap(D.astype(np.float32), u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderValue=0); skin_ = (h > 0) & (P[..., 2] > .035) & (q[..., 1] > .20) & (q[..., 0] < 45); skin_ = cv2.erode(skin_.astype(np.uint8), np.ones((9, 9))) > 0; far = np.hypot(P[..., 0] / .058, (P[..., 1] - ey[1] + .022) / .080); w = soft(skin_, 5) * np.clip(1.6 - far * 1.1, 0, 1); eyes = np.hypot((np.abs(P[..., 0]) - .032) / .024, (P[..., 1] - ey[1]) / .015); lips = np.hypot(P[..., 0] / .032, (P[..., 1] - mo(bones)[1] - .006) / .017); w = w * np.clip(eyes - .8, 0, 1) * np.clip(lips - .9, 0, 1); g = lum(c); c = c * (1 - .16 * w[..., None]) + g[..., None] * .16 * w[..., None]; c = np.clip(c + (d * w)[..., None] * np.array([1.0, .94, .88]) * 1.35, 0, 1); n = n.copy(); dw = (d * w).astype(np.float32); nx = cv2.Sobel(dw, cv2.CV_32F, 1, 0, ksize=5) * .10; ny = cv2.Sobel(dw, cv2.CV_32F, 0, 1, ksize=5) * .10; n[..., 0] = np.clip(n[..., 0] - nx, 0, 1); n[..., 1] = np.clip(n[..., 1] + ny, 0, 1); brow = (h > 0) & (P[..., 2] > .05) & (np.abs(P[..., 1] - ey[1] - .022) < .011) & (np.abs(np.abs(P[..., 0]) - .035) < .026) & (lum(c) < .42); c = blend(c, np.clip(g[..., None] * .55 + .30, 0, 1) * np.ones_like(c), soft(brow, 2) * .7)
        white = (h > 0) & (q[..., 1] < .14) & (lum(tex(b, 'head_color')) > .3) & ((np.hypot(P[..., 0] / .068, (P[..., 1] - ey[1] + .025) / .10) > .95) | (P[..., 2] < .05)); np.save('/tmp/k/st/scarf.npy', white)
    cheek = (h > 0) & (np.abs(np.abs(P[..., 0]) - .040) < .014) & (np.abs(P[..., 1] - ey[1] + .040) < .014) & (P[..., 2] > .05); tone = lin(np.median(c[cheek], 0)); parts = dict(head=B['head']); hair = next((x for x in B if x == 'opacity'), None)
    if hair: parts['hair'] = B[hair]; save(tex(b, 'opacity_color'), f'h-{k}-hair', 1024, 82)
    if any('glass' in x for x in B): g_ = next(x for x in B if 'glass' in x); parts['glasses'] = B[g_]; save(tex(b, 'glasses_opacity_color'), f'h-{k}-glasses', 512, 82)
    if k == 'BF02': Z = zina()[1]; c = Z['head'][1]; save(Z['hair'][1], f'h-{k}-hair', 1024, 82)
    V = B['head']['pos']; up = V[V[:, 1] > ey[1] + .045]; ring = V[np.abs(V[:, 1] - ey[1] - .045) < .02]; sk = dict(w=float(np.abs(ring[:, 0]).max()), f=float(ring[:, 2].max()), b=float(ring[:, 2].min()), t=float(up[:, 1].max()), e=float(ey[1])); sk = {a: round(v, 4) for a, v in sk.items()}
    big = 1024; n1 = geometry('h-' + k, bones, parts, dict(tone=[round(float(v), 4) for v in tone], skull=sk)); 
    if k == 'F06':
        t = Cloth(); t.P, t.hit, t.c, t.L, t.x, t.y, t.z = P0, h > 0, c, lum(c), P[..., 0], P[..., 1], P[..., 2]; white = np.load('/tmp/k/st/scarf.npy')
        for nm, r in dict(red=roses('#9E2A2E', '#E9C9A8', '#E3A23B', seed=2), blue=roses('#D9D2C0', '#A8343A', '#3C62A0', seed=3), green=roses('#2F5A46', '#D8574A', '#E8D9B0', seed=4), black=roses('#1D1B20', '#C43A3E', '#E6A8A0', seed=5), cream=roses('#D8C9A8', '#B98A8A', '#7C8FA8', seed=6)).items(): save(r(c, t, white), f'h-F06-{nm}', big, 84)
    save(c, f'h-{k}-c', 2048 if k in ('M08', 'M16', 'BF02', 'S01') else big, 84); save(n, f'h-{k}-n', big, 84); save(surface(s, .8), f'h-{k}-r', 512, 80); print(k, 'head', len(B['head']['tri']), 'neck', np.round(bones[4]['world'][:3, 3], 3).tolist(), 'bone', np.round(hb, 3).tolist(), sk, list(B), n1 // 1024, 'KB', flush=True)
for k, d in WARDROBE.items():
    if want(k): put_body(body(k), d, 2048 if k in ('M04', 'M10', 'M15', 'BM01') else 1024)
for k in HEADS:
    if want('h' + k) or not only: head(k)

import sys, os, json; sys.path.insert(0, os.path.dirname(__file__)); from rb import *; from pack import *; import cv2; from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/k/st/out'; os.makedirs(OUT, exist_ok=True)
def tex(path, what):
    f = [x for x in sorted(glob.glob(f'{R}Avatars/{path}/Textures/*_{what}.tga'), key=len) if 'm156' not in x]; return np.asarray(Image.open(f[0]).convert('RGBA' if what == 'opacity_color' else 'RGB')).astype(np.float32) / 255
def where(part, n=2048):
    """For every dot of a texture, where on the body it lands (metres)"""
    m = np.zeros((n, n, 3), np.float32); hit = np.zeros((n, n), np.uint8); uv = np.column_stack([part['uv'][:,0] * n, (1 - part['uv'][:,1]) * n])
    for t in part['tri']:
        a, b, c = uv[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 2; x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, n), min(y1, n)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); d = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
        if abs(d) < 1e-9: continue
        u = ((b[1]-c[1])*(X-c[0]) + (c[0]-b[0])*(Y-c[1])) / d; v = ((c[1]-a[1])*(X-c[0]) + (a[0]-c[0])*(Y-c[1])) / d; w = 1 - u - v; k = (u > -.08) & (v > -.08) & (w > -.08); P = part['pos'][t]; m[y0:y1, x0:x1][k] = (u[...,None]*P[0] + v[...,None]*P[1] + w[...,None]*P[2])[k]; hit[y0:y1, x0:x1][k] = 1
    return m, hit
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
def hsv(a): return cv2.cvtColor(a.astype(np.float32), cv2.COLOR_RGB2HSV)   # hue 0-360
soft = lambda m, s=1.2: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
def blend(a, b, m): return a * (1 - m[...,None]) + b * m[...,None]
def dye(a, m, col, keep=1.0, mean=None):
    """Repaint cloth: keep its folds and weave, change its colour"""
    L = lum(a); mu = mean or max(float(np.median(L[m > .5])), 1e-3); k = np.clip((L / mu), 0, 3) ** keep; return blend(a, np.clip(k[...,None] * np.array(col, np.float32), 0, 1), m)
srgb = lambda h: tuple(int(h[i:i+2], 16) / 255 for i in (1, 3, 5))
def save(a, name, size, q=84):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((size, size), Image.LANCZOS) if im.size[0] != size else im; im.save(f'{OUT}/{name}.webp', quality=q, method=6); return os.path.getsize(f'{OUT}/{name}.webp')
def surface(spec, gloss=1.0, over=()):
    """roughness in green, how much it shines in red"""
    s = lum(spec); r = np.clip(.92 - .62 * np.sqrt(np.clip(s, 0, 1)) * gloss, .22, 1)
    for m, v in over: r = r * (1 - m) + m * np.clip(v + (r - r.mean()) * .5, .15, 1)
    return np.stack([np.clip(.25 + s * .9, 0, 1), r, np.zeros_like(r)], -1)

def telnyashka(col, P, m):   # the striped vest
    s = .5 + .5 * np.tanh(np.sin(P[...,1] * 2 * np.pi / .021) * 6); w = np.array(srgb('#D9D8D2')); b = np.array(srgb('#24365E')); L = np.clip(lum(col) / max(np.median(lum(col)[m > .5]), 1e-3), .5, 1.25); return blend(col, (w * (1 - s[...,None]) + b * s[...,None]) * L[...,None], m)

def you():
    b = 'Adults/Male_Adult_04'; h = 'Adults/Male_Adult_08'; bones, B = avatar(b); _, H = avatar(h); P, hit = where(B['body']); c, s, n = (tex(b, f'body_{k}') for k in ('color', 'specular', 'normal')); q = hsv(c); y = P[...,1]
    arms = np.abs(P[...,0]) > .60; hand = (arms & (q[...,0] < 40) & (q[...,1] > .25)) ; shoe = ((y < .115) | (y < .19) & (lum(c) > .28)) & (hit > 0); legs = (y < .93) & ~shoe & (hit > 0) & (np.abs(P[...,0]) < .3) & (lum(c) < .5)
    tee = (y > .9) & (q[...,1] > .35) & (q[...,0] > 170) & (q[...,0] < 345) & (np.abs(P[...,0]) < .25); tee = cv2.morphologyEx(tee.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25))) > 0; tee &= (y > .9)
    hood = (y > 1.2) & (np.abs(P[...,0]) < .3) & (lum(c) > .34) & ~tee & (q[...,1] < .3); jacket = (y > .85) & ~tee & ~hood & ~hand & (hit > 0) & ~legs
    c = telnyashka(c, P, soft(tee)); c = dye(c, soft(hood), srgb('#2B2A2C'), .9); c = dye(c, soft(jacket), srgb('#1E1B1A'), .85); c = dye(c, soft(legs), srgb('#23262E'), .8); c = dye(c, soft(shoe), srgb('#1B1918'), .5)
    parts = dict(body=(B['body'], c, surface(s, 1, [(soft(jacket), .40), (soft(shoe), .42), (soft(legs), .86), (soft(tee), .9), (soft(hood), .92)]), n)); parts['head'] = (H['head'], tex(h, 'head_color'), surface(tex(h, 'head_specular'), .8), tex(h, 'head_normal')); parts['hair'] = (H['opacity'], tex(h, 'opacity_color'), None, None); return bones, parts
def lyokha():
    b = 'Adults/Male_Adult_10'; h = 'Adults/Male_Adult_16'; bones, B = avatar(b); _, H = avatar(h); P, hit = where(B['body']); c, s, n = (tex(b, f'body_{k}') for k in ('color', 'specular', 'normal')); q = hsv(c); hand = (np.abs(P[...,0]) > .60) & (q[...,0] > 12) & (q[...,0] < 50) & (lum(c) > .3); hc = np.array(srgb('#D9A78C')); m = np.median(c[hand], 0); c = blend(c, np.clip(c * (hc / m), 0, 1), soft(hand)); red = (q[...,1] > .5) & ((q[...,0] < 15) | (q[...,0] > 345)) & (P[...,1] > .8); c = blend(c, c * np.array([1.0, .82, .85]), soft(red))
    return bones, dict(body=(B['body'], c, surface(s, 1.05, [(soft(red), .62)]), n), head=(H['head'], tex(h, 'head_color'), surface(tex(h, 'head_specular'), .8), tex(h, 'head_normal')))
def zina():
    b = 'Professions/Business_Female_02'; bones, B = avatar(b); P, hit = where(B['body']); c = tex(b, 'body_color'); q = hsv(c); jk = (q[...,1] > .3) & (P[...,1] > .75) & (lum(c) < .35) & (np.abs(P[...,0]) < .6); c = blend(c, np.clip(c * np.array([.98, .95, 1.35]), 0, 1), soft(jk)); hd = tex(b, 'head_color'); HP, hh = where(B['head']); hq = hsv(hd)
    n = 2048; Y, X = np.mgrid[0:n, 0:n] / n; face = (((X - .5) / .155) ** 2 + ((Y - .315) / .20) ** 2 < 1) | (Y > .455) & (Y < .72) & (HP[...,1] < 1.60) ; ears = (np.abs(np.abs(X - .5) - .235) < .05) & (np.abs(Y - .36) < .075); mouth = (X < .33) & (Y > .60); hair = (hh > 0) & ~face & ~ears & ~mouth; hair = soft(hair, 14); henna = np.array([.92, .56, .40]); hd = blend(hd, np.clip(hd * henna * .92, 0, 1), hair); hr = tex(b, 'opacity_color'); hr[..., :3] = np.clip(hr[..., :3] * henna * .92, 0, 1)
    parts = dict(body=(B['body'], c, surface(tex(b, 'body_specular'), .8), tex(b, 'body_normal')), head=(B['head'], hd, surface(tex(b, 'head_specular'), .8), tex(b, 'head_normal')), hair=(B['opacity'], hr, None, None)); g = next((k for k in B if 'glass' in k), None)
    if g: parts['glasses'] = (B[g], tex(b, 'glasses_opacity_color'), None, None)
    print('zina parts', list(B)); return bones, parts
def militsiya():
    b = 'Professions/Police_Male_03'; h = 'Professions/Security_Male_01'; bones, B = avatar(b); _, H = avatar(h); print('officer parts', list(B), list(H)); P, hit = where(B['body']); c, s, n = (tex(b, f'body_{k}') for k in ('color', 'specular', 'normal')); q = hsv(c); L = lum(c); skin = (q[...,0] < 40) & (q[...,1] > .22) & (L > .3); y = P[...,1]
    label = (L > .16) & ~skin & (y > .8) & (y < 1.40) & (np.abs(P[...,0]) < .62); label = cv2.dilate(label.astype(np.uint8), np.ones((15, 15))) > 0; shirt = (L > .3) & ~skin & (y > 1.33) & (np.abs(P[...,0]) < .09); label &= ~shirt; c8 = (np.clip(c, 0, 1) * 255).astype(np.uint8); c = cv2.inpaint(cv2.resize(c8, (1024, 1024)), cv2.resize(label.astype(np.uint8), (1024, 1024), interpolation=0), 5, cv2.INPAINT_TELEA); c = np.where(label[..., None], cv2.resize(c, (2048, 2048)) / 255., c8 / 255.).astype(np.float32); L = lum(c)
    stripe = (L > .35) & ~skin & (y < .95) & (y > .1); shoe = (y < .10) & (hit > 0); cloth = (hit > 0) & ~skin & ~shirt & ~shoe & ~stripe; c = dye(c, soft(cloth), srgb('#4A525C'), .62); c = dye(c, soft(stripe), srgb('#8E1C20'), .3); c = dye(c, soft(shirt & (L > .3)), srgb('#8C9AA8'), .8)
    hd = tex(h, 'head_color'); HP, hh = where(H['head']); Y, X = np.mgrid[0:2048, 0:2048] / 2048; crown = (hh > 0) & (X > .65) & (Y > .585) & (Y < .935); band = (X > .355) & (Y > .950); strap = (X > .385) & (X < .735) & (Y > .912) & (Y < .948); L = lum(hd); hd = dye(hd, soft(crown), srgb('#4A525C'), .7); hd = dye(hd, soft(band, .8), srgb('#8A1A1F'), .25); hd = dye(hd, soft(strap, .8), srgb('#A5854A'), .5)
    d = np.hypot((X - .585) * 1.0, (Y - .974) * 1.0) / .0125; w = np.arctan2(Y - .974, X - .585); star = d < .34 + .22 * np.cos(5 * (w + np.pi / 2)); gold = np.array(srgb('#D3A945')) * (.75 + .35 * np.cos(w * 18)[..., None] * (d > .75)[..., None]); hd = np.where((d < 1)[..., None], gold, hd).astype(np.float32); hd = np.where(((d < .62) & star)[..., None], np.array(srgb('#B01E22')), hd).astype(np.float32)
    parts = dict(body=(B['body'], c, surface(s, 1, [(soft(cloth), .84)]), n), head=(H['head'], hd, surface(tex(h, 'head_specular'), .8), tex(h, 'head_normal')))
    for k in B:
        if 'equ' in k: parts['kit'] = (B[k], tex(b, 'equipment_color'), surface(tex(b, 'equipment_specular')), tex(b, 'equipment_normal'))
        if 'pistol' in k: parts['gun'] = (B[k], tex(b, 'pistol_color'), surface(tex(b, 'pistol_specular')), tex(b, 'pistol_normal'))
    return bones, parts
def plain(path, tint=None, hair='opacity', drop=()):
    def f():
        b = path; bones, B = avatar(b); c = tex(b, 'body_color'); c = tint(c, *where(B['body'])) if tint else c; parts = dict(body=(B['body'], c, surface(tex(b, 'body_specular'), .8), tex(b, 'body_normal')), head=(B['head'], tex(b, 'head_color'), surface(tex(b, 'head_specular'), .8), tex(b, 'head_normal')))
        if hair in B: parts['hair'] = (B[hair], tex(b, 'opacity_color'), None, None)
        if 'helmet' in B and glob.glob(f'{R}Avatars/{b}/Textures/*_helmet_color.tga'): parts['helmet'] = (B['helmet'], tex(b, 'helmet_color'), None, None)
        print(path, list(B)); return bones, parts
    return f
WHO = dict(you=you, lyokha=lyokha, zina=zina, militsiya=militsiya, oldman=plain('Adults/Male_Adult_03'), woman=plain('Adults/Female_Adult_09'), worker=plain('Professions/Construction_Male_02'))
def write(name, bones, parts, big=2048):
    W = [b['world'] for b in bones]; arr = {}; meta = dict(name=name, bones=[dict(n=b['name'][6:], p=b['parent']) for b in bones], parts={}); loc = [np.linalg.inv(W[b['parent']]) @ b['world'] if b['parent'] >= 0 else b['world'] for b in bones]; arr['bind'] = np.array([np.linalg.inv(w).T.ravel() for w in W], np.float32); arr['local'] = np.array([m.T.ravel() for m in loc], np.float32); tot = 0
    for k, (g, col, rough, nor) in parts.items():
        p, lo, sz = q16(g['pos']); uv = np.column_stack([g['uv'][:,0], 1 - g['uv'][:,1]]); ulo = uv.min(0); us = np.maximum(uv.max(0) - ulo, 1e-6); w8 = np.round(g['bw'] * 255); w8[:,0] += 255 - w8.sum(1); meta['parts'][k] = dict(lo=lo, size=sz, ulo=ulo.tolist(), us=us.tolist()); arr[k+'.pos'] = np.column_stack([p, np.zeros(len(p), np.uint16)]); arr[k+'.nor'] = n8(g['nor']); arr[k+'.uv'] = np.round((uv - ulo) / us * 65535).astype(np.uint16); arr[k+'.bi'] = g['bi'].astype(np.uint8); arr[k+'.bw'] = w8.astype(np.uint8); arr[k+'.tri'] = g['tri'].astype(np.uint16)
        sz = big if k in ('body', 'head') else 1024; sz = min(sz, col.shape[0]); tot += save(col, f'{name}-{k}-c', sz, 82)
        if rough is not None: tot += save(rough, f'{name}-{k}-r', 1024 if big > 1024 else 512, 80)
        if nor is not None: tot += save(nor, f'{name}-{k}-n', big if k in ('body',) else 1024, 84)
    n = pack(f'{OUT}/{name}.bin', meta, arr); print(name, 'shape', n // 1024, 'KB, pictures', tot // 1024, 'KB', {k: len(g['tri']) for k, (g, *_) in parts.items()})
if __name__ == '__main__':
    for w in (sys.argv[2:] or WHO): b, p = WHO[w](); write(w, b, p, 2048 if w in ('you', 'lyokha', 'zina', 'militsiya') else 1024)

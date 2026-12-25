"""What you see through the shop windows: eight more rooms, added under the sixteen flats"""
import sys, os; sys.path.insert(0, '/tmp/k/st'); from build import *; from bl import *; import rooms as Q, numpy as np, cv2; from PIL import Image
S, W, H, OUT = 320, 3.0, 2.85, sys.argv[1] if len(sys.argv) > 1 else '/home/claude/krysha/models'; h = lambda c, a=0: hexc(c, a)
def scene(i, night):
    R = np.random.default_rng(50 + i); u = lambda a, b: float(R.uniform(a, b)); pick = lambda l: l[int(R.integers(len(l)))]; s = fresh(64, S, S); B = Build(); X, D, z0, z1 = 2.1, [2.6, 2.2, 3.6, 3.4, 2.4, 2.4, 3.0, 3.2][i], -.55, 2.5; wall, floor = [('#C9D2C4', '#8A8478'), ('#D8CDB8', '#6E5A44'), ('#6E2430', '#3E2418'), ('#4A1220', '#2A1016'), ('#D4D0C0', '#7A746A'), ('#2A2438', '#3A3230'), ('#9FB0A6', '#6A5E50'), ('#C8B48C', '#7A6A54')][i]
    f = lambda a, b, c, d, col: B.quad('solid', a, b, c, d, col); f((-X, D, z0), (X, D, z0), (X, D, z1), (-X, D, z1), h(wall)); f((-X, 0, z0), (-X, D, z0), (-X, D, z1), (-X, 0, z1), h(wall)); f((X, D, z0), (X, 0, z0), (X, 0, z1), (X, D, z1), h(wall)); f((-X, D, z1), (X, D, z1), (X, 0, z1), (-X, 0, z1), h('#DDD9CC')); f((-X, 0, z0), (X, 0, z0), (X, D, z0), (-X, D, z0), h(floor)); box = lambda c, sz, col, k='solid', **o: B.box(k, c, sz, h(col), **o); G = ['#C9402C', '#E2B94A', '#2F6A8A', '#4E8A3A', '#EFE9D6', '#A3201C', '#1F4F9A', '#D98A2C', '#5E1226', '#F2F0EA']
    def person(x, y, coat, skirt, head='#D8B49A'): B.lathe('solid', (x, y, z0 + .1), [(.03, 0), (.17, .02), (.13, .55), (.17, .80), (.19, 1.05), (.08, 1.17), (.05, 1.22)], np.array([h(skirt)] * 3 + [h(coat)] * 4), 14); Q.ball(B, 'solid', (x, y, z0 + 1.44), (.09, .10, .12), head); [B.tube('solid', [(x + a * .19, y, z0 + 1.12), (x + a * .27, y - .05, z0 + .85), (x + a * .24, y - .14, z0 + .62)], .038, h(coat), 8) for a in (-1, 1)]
    if i == 0:   # groceries: more shelf than goods
        for r in range(6):
            z = -.1 + r * .42; box((0, D - .16, z), (4.0, .30, .03), '#B9B09A'); x = -1.9
            while x < 1.9:
                n, c, k = int(R.integers(2, 7)), pick(G), R.random(); w = .09 if k < .6 else .14
                for _ in range(n):
                    if x > 1.9: break
                    B.lathe('glass' if k < .35 else 'solid', (x, D - .18, z + .015), [(w * .42, 0), (w * .42, .14), (w * .2, .2), (w * .2, .24)], h(c), 10) if k < .6 else box((x, D - .18, z + .11), (w * .9, .1, .19), c); x += w
                x += u(.05, .45)
        box((0, 1.15, -.12), (3.4, .5, .85), '#E8E6DE'); box((0, 1.0, .34), (3.45, .7, .04), '#8E9496'); box((-.7, 1.05, .48), (.26, .24, .22), '#9FB4B0'); Q.ball(B, 'solid', (.35, 1.0, .42), (.11, .10, .09), '#C08A4A'); [box((.7 + j * .16, 1.0, .41), (.13, .13, .10), '#B87A3A') for j in range(4)]
    elif i == 1:   # the department store
        box((0, .8, z0 + .06), (4.1, 1.5, .12), '#B8A88E'); person(-1.35, .9, '#3E5A44', '#6A5A48', '#E6D8C8'); person(1.5, 1.0, '#8A6A3A', '#2A2A30', '#E6D8C8'); person(-.6, .7, '#6E2A34', '#2A2A30', '#E6D8C8'); person(.05, .95, '#C2B49A', '#4A4038', '#E6D8C8'); person(.85, .7, '#2F4A66', '#1E2430', '#E6D8C8'); [box((x, D - .03, .75), (.7, .02, 2.6), c) for x, c in ((-1.4, '#A8322C'), (0, '#D8D0BC'), (1.4, '#A8322C'))]; box((-.35, .5, z0 + .22), (.3, .2, .2), '#5A3A26'); box((1.35, .5, z0 + .25), (.32, .3, .26), '#D9C48A'); B.quad('solid', (-.7, .08, 1.95), (.7, .08, 1.95), (.7, .08, 2.2), (-.7, .08, 2.2), h('#E9E4D4'))
    elif i in (2, 7):   # tables laid for people who can pay, and tables for everyone else
        for k in range(5 if i == 2 else 4):
            x, y = (-1.05 + (k % 3) * 1.05, .75 + (k // 3) * 1.2 + .25 * (k % 2)); B.lathe('solid', (x, y, z0), [(.36, .10), (.38, .55), (.37, .72), (.0, .725)] if i == 2 else [(.20, 0), (.03, .03), (.03, .72), (.36, .73), (.36, .76), (0, .765)], h('#EFEBE2' if i == 2 else '#9A7B52'), 20); [B.lathe('solid', (x + a, y + b, z0), [(.16, .42), (.17, .46), (0, .47)], h('#3A2018' if i == 2 else '#7E3A30'), 12) for a, b in ((-.5, 0), (.5, .1))]
            if i == 2: B.lathe('shade', (x, y, z0 + .73), [(.10, .16), (.06, .28)], [1, .5, .3, 1], 14); B.tube('solid', [(x, y, z0 + .73), (x, y, z0 + .9)], .012, h('#C2A25A'), 6)
            else: B.lathe('glass', (x + .1, y, z0 + .765), [(.035, 0), (.035, .1)], h('#C9CDBE'), 10)
        if i == 2: [Q.cloth(B, 'drape', a, b, z0, 2.4, .16, 5, .04, '#8A1E2A', 1, 0) for a, b in ((-1.6, -1.05), (1.05, 1.6))]; box((0, D - .05, .9), (1.2, .05, .7), '#C2A25A'); box((0, D - .09, .9), (1.05, .03, .56), '#3E5A4A')
        else: box((.5, D - .4, -.05), (1.9, .5, 1.0), '#8E9496'); B.lathe('solid', (.2, D - .4, .45), [(.10, 0), (.15, .12), (.16, .3), (.08, .42), (.05, .5)], h('#C9A24A'), 16); [Q.cloth(B, 'net', a, b, .95, 2.4, .12, 8, .02, '#F0EDE4', 1) for a, b in ((-1.6, 1.6),)]
    elif i == 3:   # the casino
        [Q.cloth(B, 'drape', a, b, z0, 2.4, .18, 6, .05, '#7E0F22', 1, 0) for a, b in ((-1.7, -.85), (.85, 1.7))]; B.lathe('solid', (0, 1.5, z0), [(.12, 0), (.12, .6), (.85, .66), (.88, .74), (.8, .76), (0, .765)], h('#0F5A34'), 28); [B.lathe('shade', (x, 1.5, 1.0), [(.2, 0), (.07, .16)], [1, .5, .3, 1], 16) for x in (-.35, .35)]; [box((x, D - .3, .1), (.45, .4, 1.3), '#B08A2A') for x in (-1.2, 0, 1.2)]; [B.box('tv', (x, D - .52, .45), (.3, .02, .26), [.5, .7, 1, 1]) for x in (-1.2, 0, 1.2)]
    elif i == 4:   # changing money
        [box((x, .12, .75), (.055, .01, 2.6), '#E4E0D2', tilt=np.array([[.8, -.6, 0], [.6, .8, 0], [0, 0, 1]])) for x in np.arange(-1.6, 1.6, .115) if x < -.35 or x > .45]; box((0, 1.4, -.05), (3.6, .1, 1.0), '#7A5A3C'); box((0, 1.4, .95), (3.6, .05, .9), '#B8C4C0'); box((.1, 1.32, .75), (.7, .02, .42), '#14181A'); [box((-.1 + k * .2, 1.30, .85 - j * .14), (.14, .01, .05), '#5CFF8A', k='tv') for j in range(3) for k in range(3)]; Q.plant(B, -.9, .3, R, 1)
    elif i == 5:   # films, played on a television in the corner
        [box((-1.25 + k * .62, D - .03, .55 + .1 * (k % 2)), (.5, .02, .74), pick(['#B3261B', '#1F4F9A', '#D9A93A', '#2F6A3A', '#5E1226'])) for k in range(5)]; [box((-1.25 + k * .62, D - .05, .62 + .1 * (k % 2)), (.3, .02, .3), pick(['#EFE9D6', '#1A1A20', '#E2B94A'])) for k in range(5)]; box((.2, 1.5, .1), (.75, .5, .6), '#1A1614'); B.box('tv', (.2, 1.24, .12), (.6, .02, .44), [.5, .7, 1, 1]); [box((x, .8, -.2), (.4, .4, .06), '#7E3A30') for x in (-.9, -.35, .9)]; [box((x, 1.0, .05), (.4, .05, .5), '#7E3A30') for x in (-.9, -.35, .9)]
    else:   # an office with a portrait on the wall
        box((.3, 1.5, -.1), (1.5, .7, .06), '#7A4E30'); box((.3, 1.8, -.3), (1.4, .05, .5), '#6A4228'); box((-1.2, D - .35, .15), (.7, .5, 1.4), '#5E6A62'); box((.3, D - .02, 1.05), (.44, .03, .56), '#5A3A20'); box((.3, D - .04, 1.05), (.36, .02, .48), '#A8B0A8'); Q.ball(B, 'solid', (.3, D - .05, 1.12), (.08, .02, .10), '#D8B49A'); box((.3, D - .06, .92), (.24, .02, .14), '#2A2E38'); box((.7, 1.4, .02), (.24, .2, .10), '#A3201C'); [box((-.2, 1.45, -.05 + j * .03), (.28, .22, .025), pick(['#EFE9D6', '#C2B48A'])) for j in range(5)]; Q.plant(B, -.6, .05, R, 0); Q.cloth(B, 'net', -1.6, 1.6, .85, 2.4, .10, 13, .022, '#F0EDE4', i)
    M = dict(solid=mat('solid', vcol='Col'), leaf=mat('leaf', vcol='Col'), drape=mat('drape', vcol='Col', rough=.95), net=mat('net', (.86, .84, .78), clear=.38), glass=mat('jar', vcol='Col', rough=.1), shade=mat('shade', (.8, .5, .3), emit=(1, .50, .20, 7 if night else .6)), tv=mat('tv', (.02, .02, .03), emit=((.35, .55, 1) if i != 4 else (.2, 1, .4)) + (4 if night else 1.2,)))
    for k, d in B.done().items(): obj(k, d, M[k])
    warm = [(1, .97, .86), (1, .88, .68), (1, .62, .34), (1, .42, .30), (.94, 1, .92), (.75, .70, 1), (1, .90, .70), (1, .84, .60)][i]; p = [52, 60, 26, 26, 46, 18, 44, 40][i]
    if night: sky(s, (.05, .08, .16), .25); [light('POINT', (x, D * .5, 2.2), p * .8, warm, .15) for x in (-.7, .7)]
    else: sky(s, (.92, .97, 1.05), 1.0); light('POINT', (0, D * .5, 2.1), p * .5, warm, .15)
    camera((.5 * np.sin(i), -9, .75), (0, .1, -.55 + H / 2), fov=2 * np.degrees(np.arctan(W / 2 / 9.1))); s.render.pixel_aspect_x = 1; s.render.resolution_x = S; s.render.resolution_y = int(S * H / W); return render()
old = np.load('/tmp/k/st/rooms.npz'); out = {}
for n, night in (('day', 0), ('night', 1)):
    a = np.zeros((6 * S, 4 * S, 3), np.float32); a[:4 * S] = old[n]
    for i in range(8): a[(4 + i // 4) * S:(5 + i // 4) * S, (i % 4) * S:(i % 4 + 1) * S] = cv2.resize(scene(i, night), (S, S), interpolation=cv2.INTER_CUBIC)
    k = (.55 if night else 1.6); e = (np.clip(a * k, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8); Image.fromarray(e).save(f'{OUT}/t-{n}.webp', quality=88, method=6); out[n] = e; print(n, os.path.getsize(f'{OUT}/t-{n}.webp') // 1024, 'KB', flush=True)
Image.fromarray(np.hstack([out['day'][4 * S:], out['night'][4 * S:]])).resize((1600, 400)).save('/tmp/k/st/shops.png')

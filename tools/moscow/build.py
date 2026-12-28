"""Moscow, about 2000, for a game: the real street plan of the centre, drawn in by hand from longitude and latitude and squeezed to about a quarter of its size.
Streets keep their real shape and their real width in lanes, houses keep their real height, and everything between is closer together.
   python tools/moscow/build.py            (needs shapely, numpy, scipy and pillow)  writes moscow/map.json, moscow/ground.png and moscow/walk.png
"""
import json, math, pathlib, random, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
from shapely.geometry import LineString, Point, Polygon, MultiPolygon, box
from shapely.ops import unary_union, substring
from shapely.affinity import rotate, translate
from shapely import STRtree
R = random.Random(1147); ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = ROOT / 'moscow'; K = 0.23; LON, LAT = 37.6175, 55.7535
def at(p): return ((p[0] - LON) * 62800 * K, -(p[1] - LAT) * 111300 * K)
def L(s): return [at(tuple(float(v) for v in q.split(','))) for q in s.split()]
def smooth(P, n=2, closed=False):
    for _ in range(n):
        Q = [] if closed else [P[0]]; m = len(P)
        for i in range(m if closed else m - 1):
            a, b = P[i], P[(i + 1) % m]; Q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        if not closed: Q.append(P[-1]); Q.pop(1); Q.pop(-2)
        P = Q
    return P
# name, half width in metres, sort (a: great avenue, b: main street, c: lane, w: for walking), and where it goes
ROADS = [
 ('Садовое кольцо', 11.5, 'a', '37.5990,55.7337 37.5925,55.7355 37.5862,55.7381 37.5849,55.7421 37.5835,55.7465 37.5830,55.7491 37.5832,55.7522 37.5836,55.7567 37.5842,55.7602 37.5874,55.7633 37.5941,55.7678 37.5967,55.7695 37.6010,55.7712 37.6080,55.7725 37.6141,55.7733 37.6216,55.7741 37.6275,55.7735 37.6325,55.7726 37.6431,55.7704 37.6495,55.7687 37.6552,55.7650 37.6569,55.7607 37.6565,55.7575 37.6556,55.7522 37.6553,55.7480 37.6536,55.7424 37.6500,55.7385 37.6455,55.7345 37.6400,55.7312 37.6370,55.7304 37.6296,55.7296 37.6245,55.7294 37.6180,55.7292 37.6120,55.7297 37.6054,55.7321', True),
 ('Бульварное кольцо', 7.5, 'b', '37.6005,55.7443 37.5997,55.7469 37.6005,55.7505 37.6003,55.7523 37.5999,55.7553 37.5987,55.7576 37.6022,55.7616 37.6053,55.7648 37.6095,55.7667 37.6131,55.7681 37.6170,55.7682 37.6218,55.7673 37.6265,55.7667 37.6316,55.7666 37.6366,55.7657 37.6391,55.7645 37.6455,55.7603 37.6474,55.7571 37.6474,55.7533 37.6468,55.7508 37.6438,55.7495'),
 ('Тверская улица', 9.5, 'a', '37.6136,55.7568 37.6096,55.7615 37.6053,55.7648 37.5996,55.7680 37.5967,55.7695 37.5900,55.7737 37.5838,55.7771 37.5800,55.7800'),
 ('Моховая улица', 9, 'a', '37.6086,55.7486 37.6093,55.7500 37.6107,55.7527 37.6124,55.7551 37.6136,55.7568 37.6157,55.7576 37.6180,55.7585 37.6221,55.7592 37.6256,55.7597 37.6284,55.7577 37.6318,55.7558 37.6336,55.7538 37.6331,55.7515 37.6322,55.7494'),
 ('Новый Арбат', 10.5, 'a', '37.6100,55.7514 37.6060,55.7520 37.6003,55.7523 37.5945,55.7523 37.5893,55.7522 37.5832,55.7522 37.5775,55.7522 37.5715,55.7520 37.5650,55.7506 37.5595,55.7490'),
 ('Арбат', 4, 'w', '37.5998,55.7514 37.5965,55.7505 37.5920,55.7496 37.5875,55.7484 37.5838,55.7476'),
 ('Большая Никитская улица', 5, 'c', '37.6117,55.7541 37.6060,55.7560 37.5987,55.7576 37.5920,55.7587 37.5842,55.7602'),
 ('Волхонка', 6.5, 'b', '37.6086,55.7486 37.6050,55.7466 37.6005,55.7443 37.5950,55.7421 37.5897,55.7401 37.5862,55.7381'),
 ('Остоженка', 5, 'c', '37.6005,55.7443 37.5975,55.7415 37.5948,55.7390 37.5925,55.7355'),
 ('Большая Дмитровка', 5, 'c', '37.6157,55.7576 37.6150,55.7605 37.6123,55.7642 37.6095,55.7667'),
 ('Малая Дмитровка', 5, 'c', '37.6053,55.7648 37.6058,55.7680 37.6050,55.7718'),
 ('Петровка', 5, 'c', '37.6197,55.7588 37.6190,55.7620 37.6173,55.7655 37.6170,55.7682 37.6140,55.7705 37.6110,55.7729'),
 ('Неглинная улица', 5, 'c', '37.6218,55.7592 37.6222,55.7630 37.6218,55.7673'),
 ('Цветной бульвар', 7, 'b', '37.6218,55.7673 37.6226,55.7700 37.6216,55.7741 37.6205,55.7790'),
 ('Кузнецкий Мост', 4.5, 'c', '37.6150,55.7605 37.6190,55.7614 37.6222,55.7621 37.6275,55.7630'),
 ('Большая Лубянка', 6, 'b', '37.6265,55.7598 37.6275,55.7630 37.6316,55.7666 37.6325,55.7695 37.6325,55.7726'),
 ('Проспект Мира', 9, 'a', '37.6325,55.7726 37.6328,55.7765 37.6335,55.7805'),
 ('Мясницкая улица', 5.5, 'b', '37.6284,55.7595 37.6330,55.7632 37.6366,55.7657 37.6425,55.7673 37.6495,55.7687'),
 ('Покровка', 5, 'c', '37.6318,55.7558 37.6361,55.7577 37.6425,55.7592 37.6455,55.7603 37.6510,55.7618 37.6565,55.7632'),
 ('Солянка', 5.5, 'b', '37.6336,55.7538 37.6384,55.7525 37.6438,55.7495 37.6480,55.7465 37.6536,55.7424'),
 ('Кремлёвская набережная', 6.5, 'b', '37.6035,55.7407 37.6072,55.7450 37.6100,55.7477 37.6140,55.7487 37.6195,55.7495 37.6250,55.7499 37.6322,55.7494 37.6385,55.7484 37.6438,55.7495'),
 ('Пречистенская набережная', 5, 'c', '37.5925,55.7355 37.5990,55.7379 37.6035,55.7407'),
 ('Котельническая набережная', 5, 'c', '37.6438,55.7495 37.6466,55.7455 37.6468,55.7405 37.6482,55.7370'),
 ('Большой Каменный мост', 8.5, 'a', '37.6086,55.7486 37.6112,55.7466 37.6148,55.7443 37.6185,55.7412 37.6196,55.7362 37.6203,55.7320 37.6206,55.7293 37.6212,55.7262'),
 ('Большая Якиманка', 7, 'b', '37.6148,55.7443 37.6150,55.7395 37.6132,55.7340 37.6120,55.7297 37.6070,55.7262'),
 ('Большая Ордынка', 7, 'b', '37.6245,55.7517 37.6250,55.7499 37.6246,55.7475 37.6245,55.7440 37.6242,55.7380 37.6240,55.7294'),
 ('Пятницкая улица', 5, 'c', '37.6246,55.7472 37.6280,55.7440 37.6287,55.7410 37.6284,55.7360 37.6292,55.7296'),
 ('Новокузнецкая улица', 5, 'c', '37.6330,55.7468 37.6338,55.7420 37.6350,55.7370 37.6370,55.7304 37.6378,55.7268'),
 ('Софийская набережная', 5, 'c', '37.6112,55.7466 37.6180,55.7473 37.6246,55.7475 37.6330,55.7468 37.6392,55.7450'),
 ('Устьинский мост', 6, 'b', '37.6438,55.7495 37.6425,55.7472 37.6392,55.7450 37.6338,55.7420'),
 ('Лаврушинский переулок', 4, 'c', '37.6170,55.7424 37.6205,55.7421 37.6245,55.7418 37.6287,55.7410'),
 ('Климентовский переулок', 4, 'c', '37.6196,55.7362 37.6242,55.7365 37.6284,55.7368 37.6350,55.7370'),
 ('Крымский Вал', 5, 'c', '37.6054,55.7321 37.6095,55.7360 37.6150,55.7395'),
 ('Орликов переулок', 6, 'b', '37.6431,55.7704 37.6470,55.7728 37.6525,55.7762'),
 ('Комсомольская площадь', 11, 'a', '37.6525,55.7762 37.6560,55.7764 37.6600,55.7768 37.6640,55.7779 37.6690,55.7789 37.6755,55.7798'),
 ('Каланчёвская улица', 7, 'b', '37.6495,55.7687 37.6505,55.7722 37.6525,55.7762 37.6500,55.7800'),
 ('Краснопрудная улица', 5, 'c', '37.6690,55.7789 37.6700,55.7752 37.6715,55.7722 37.6660,55.7710 37.6600,55.7690 37.6552,55.7650'),
 ('Русаковская улица', 5, 'c', '37.6755,55.7798 37.6768,55.7758 37.6715,55.7722'),
 ('Красная Пресня', 7, 'b', '37.5842,55.7602 37.5785,55.7609 37.5725,55.7616 37.5650,55.7628'),
 ('Краснопресненская набережная', 5.5, 'b', '37.5757,55.7450 37.5757,55.7490 37.5762,55.7522 37.5760,55.7553 37.5700,55.7562 37.5625,55.7553'),
 ('Смоленская улица', 7, 'b', '37.5832,55.7470 37.5790,55.7466 37.5745,55.7462 37.5690,55.7446 37.5655,55.7442'),
 ('Дорогомиловская улица', 6, 'b', '37.5655,55.7442 37.5640,55.7470 37.5650,55.7506'),
 ('Большая Грузинская улица', 5, 'c', '37.5785,55.7609 37.5805,55.7655 37.5825,55.7705 37.5838,55.7771'),
 ('Большая Бронная улица', 4, 'c', '37.5874,55.7633 37.5935,55.7630 37.5990,55.7633 37.6040,55.7634'),
 ('Поварская улица', 4.5, 'c', '37.6003,55.7527 37.5950,55.7550 37.5890,55.7578 37.5842,55.7602'),
 ('Никольская улица', 4, 'w', '37.6192,55.7564 37.6222,55.7573 37.6260,55.7592'),
 ('Ильинка', 4.5, 'c', '37.6236,55.7543 37.6275,55.7553 37.6318,55.7558'),
 ('Варварка', 5, 'c', '37.6245,55.7517 37.6290,55.7528 37.6336,55.7538'),
 ('Газетный переулок', 4, 'c', '37.6060,55.7560 37.6085,55.7580 37.6096,55.7615'),
 ('Лесная улица', 5, 'c', '37.5838,55.7771 37.5920,55.7788 37.6000,55.7780 37.6050,55.7718'),
 ('Селезнёвская улица', 5, 'c', '37.6000,55.7780 37.6090,55.7785 37.6141,55.7733'),
 ('Самотёчная улица', 5, 'c', '37.6205,55.7790 37.6270,55.7785 37.6328,55.7765'),
]
roads = []
for name, h, sort, s, *loop in ROADS:
    P = L(s); P = smooth(P, 2, bool(loop)); roads.append(dict(name=name, h=h, sort=sort, line=LineString(P + [P[0]] if loop else P)))
# ── Water ──
RIVER = smooth(L('37.5400,55.7480 37.5530,55.7520 37.5640,55.7540 37.5715,55.7539 37.5732,55.7515 37.5728,55.7470 37.5700,55.7415 37.5650,55.7350 37.5600,55.7290 37.5480,55.7200'), 2), smooth(L('37.5840,55.7180 37.5895,55.7250 37.5955,55.7315 37.5998,55.7350 37.6050,55.7395 37.6090,55.7440 37.6115,55.7474 37.6160,55.7482 37.6250,55.7487 37.6330,55.7481 37.6395,55.7467 37.6440,55.7445 37.6443,55.7400 37.6458,55.7345 37.6500,55.7285 37.6540,55.7200'), 2)
CANAL = smooth(L('37.6068,55.7393 37.6105,55.7424 37.6150,55.7430 37.6200,55.7447 37.6260,55.7456 37.6330,55.7446 37.6400,55.7424 37.6448,55.7395'), 2)
# ── Things worth a place of their own: name, where, how wide and deep, which way it faces (degrees), and how much room round it ──
sq, sp = at((37.6182, 55.7550)), at((37.6214, 55.7525)); ax = math.atan2(sp[1] - sq[1], sp[0] - sq[0]); A = math.degrees(ax); nx, nz = math.sin(ax), -math.cos(ax); mid = ((sq[0] + sp[0]) / 2, (sq[1] + sp[1]) / 2)
def by(t, o): return (mid[0] + math.cos(ax) * t + nx * o, mid[1] + math.sin(ax) * t + nz * o)
MARK = [('gum', by(2, 50), 54, 20, A, 1), ('basil', by(58, 22), 22, 22, A, 5), ('history', by(-52, 22), 26, 18, A - 90, 1), ('tomb', by(0, 5.5), 11, 9, A + 180, 0),
 ('bolshoi', at((37.6207, 55.7604)), 24, 32, 0, 1), ('lubyanka', at((37.6296, 55.7614)), 40, 28, 35, 2), ('world', at((37.6245, 55.7607)), 26, 22, 0, 1), ('christ', at((37.6055, 55.7441)), 32, 32, 35, 6),
 ('mfa', at((37.5815, 55.7457)), 46, 20, -90, 3), ('kudrin', at((37.5812, 55.7591)), 40, 18, -90, 3), ('kotel', at((37.6452, 55.7478)), 34, 18, 60, 1), ('ukraina', at((37.5672, 55.7520)), 40, 18, 15, 3), ('hotel', at((37.6538, 55.7737)), 26, 16, 205, 2), ('gates', at((37.6472, 55.7698)), 30, 16, 20, 2),
 ('white', at((37.5742, 55.7571)), 46, 22, 0, 2), ('kazansky', at((37.6580, 55.7748)), 64, 22, 188, 2), ('leningradsky', at((37.6552, 55.7779)), 34, 18, 4, 2), ('yaroslavsky', at((37.6588, 55.7783)), 38, 20, 6, 2), ('belorussky', at((37.5812, 55.7783)), 34, 16, -30, 1), ('peter', at((37.6078, 55.7407)), 9, 9, 40, 2), ('gorky', at((37.6028, 55.7295)), 24, 12, -20, 3)]
SLAB = [('slab', at((37.5862 + i * 0.0035, 55.7509)), 9, 26, 0, 1) for i in range(4)] + [('book', at((37.5870 + i * 0.0030, 55.7539)), 17, 12, 0, 1) for i in range(4)]
KREM = Polygon([at(p) for p in [(37.6163, 55.7560), (37.6182, 55.7550), (37.6214, 55.7525), (37.6243, 55.7508), (37.6200, 55.7504), (37.6150, 55.7497), (37.6113, 55.7494), (37.6122, 55.7512), (37.6140, 55.7535)]])
SQUARE = Polygon([by(-42, 0), by(66, 0), by(66, 37), by(-42, 37)])
def rect(x, z, w, d, a): return translate(rotate(box(-w / 2, -d / 2, w / 2, d / 2), a, origin=(0, 0)), x, z)
marks = [(n, c, w, d, a, rect(*c, w, d, a), pad) for n, c, w, d, a, pad in MARK + SLAB]
PARKS = [Polygon(L(s)) for s in ('37.6145,55.7558 37.6116,55.7535 37.6101,55.7497 37.6113,55.7494 37.6122,55.7512 37.6140,55.7535 37.6163,55.7560', '37.5985,55.7310 37.5900,55.7235 37.5960,55.7220 37.6060,55.7285 37.6040,55.7312', '37.5912,55.7648 37.5930,55.7633 37.5950,55.7640 37.5932,55.7655', '37.6385,55.7650 37.6455,55.7606 37.6450,55.7601 37.6380,55.7645')]
road_area = unary_union([r['line'].buffer(r['h'], cap_style=2, join_style=1) for r in roads]); wide = unary_union([r['line'].buffer(r['h'] + 4.2, cap_style=2) for r in roads])
river = unary_union([LineString(p).buffer(17, cap_style=2) for p in RIVER]); canal = LineString(CANAL).buffer(7, cap_style=2); bridges = unary_union([r['line'].buffer(r['h'] + 3.2, cap_style=2) for r in roads])
limits = road_area.buffer(62).buffer(-24).simplify(3); limits = max(limits.geoms, key=lambda g: g.area) if isinstance(limits, MultiPolygon) else limits; limits = Polygon(limits.exterior)
water = unary_union([river, canal]).difference(bridges).simplify(.25); water = [p for p in (water.geoms if hasattr(water, 'geoms') else [water]) if p.area > 60 and p.distance(limits) < 60]; WATER = unary_union(water)
marks = [m for m in marks if m[5].intersection(WATER).area < 8 or m[0] == 'peter']
# A map that's been squeezed to a quarter doesn't leave room for everything: whatever's come out standing in a road moves over to the nearest place where it isn't
clear, wet = road_area.buffer(2.2), unary_union([river, canal]).buffer(1.5); placed = []
for m in marks:
    n, c, w, d, a, r, pad = m; best = (r, c)
    if n not in ('peter', 'tomb', 'basil'):
        for k in range(0, 1400):
            t, o = k * 2.399963, math.sqrt(k) * 2.0; q = (c[0] + math.cos(t) * o, c[1] + math.sin(t) * o); e = rect(*q, w, d, a)
            if not e.intersects(clear) and not e.intersects(wet) and not e.intersects(KREM) and not e.intersects(SQUARE.buffer(-1.5)) and not any(e.buffer(2).intersects(p[5]) for p in placed) and limits.contains(e): best = (e, q); break
        else: print('no room for', n)
    placed.append((n, best[1], w, d, a, best[0], pad)); math.hypot(best[1][0] - c[0], best[1][1] - c[1]) > 12 and print(n, 'moved', round(math.hypot(best[1][0] - c[0], best[1][1] - c[1])), 'm')
marks = placed
# ── Houses. Along every street, shoulder to shoulder, with yards behind ──
C = at((37.6190, 55.7535)); P_ = []  # what kinds of house there are
def kind(key, w, d, floors, fh, base, col, shop=0, doors=1, **o): P_.append(dict(key=key, w=w, d=d, floors=floors, fh=fh, base=base, col=col, shop=shop, doors=doors, **o)); return len(P_) - 1
PASTEL = ['#D9B45E', '#E3D3A4', '#C98F78', '#A9BFA0', '#D8C7B4', '#9FB4C4', '#E6DCC6', '#C9A26A']; GREY = ['#B9AE98', '#C7B79A', '#A89C8C', '#BFA98A', '#B8A79A']; SETS = {}
SETS['old'] = [kind('stalin', w, 11, f, 3.5, .7, PASTEL[(i * 3 + j) % 8], shop=(i + j) % 2, doors=(i + j + 1) % 2) for j, f in enumerate((2, 3, 4)) for i, w in enumerate((14, 20, 27))]
SETS['mid'] = [kind('stalin', w, 12, f, 3.4, .8, (PASTEL + GREY)[(i * 5 + j * 2) % 13], shop=1 if (i + j) % 3 else 0, doors=1) for j, f in enumerate((4, 5, 6)) for i, w in enumerate((16, 22, 30))]
SETS['tall'] = [kind('stalin', w, 13, f, 3.4, 1.0, GREY[(i + j) % 5], shop=1, doors=1) for j, f in enumerate((7, 9)) for i, w in enumerate((18, 26, 34))]
SETS['new'] = [kind('glass', w, 13, f, 3.5, .6, c, shop=1, doors=0) for w, f, c in ((18, 6, '#5E7A86'), (24, 8, '#6E8C94'), (24, 5, '#8A6A4E'))]
SETS['brick'] = [kind('brick', w, 12, f, 2.9, .9, c, shop=s, doors=max(1, w // 16)) for w, f, c, s in ((18, 5, '#C3B8A4', 0), (30, 5, '#A8674E', 0), (30, 5, '#BFB4A2', 1), (44, 5, '#C9BEA8', 0))]
SETS['panel'] = [kind(k, w, 12, 9, 2.8, .9, c, doors=n) for k, w, c, n in (('panel', 34, '#A8A092', 2), ('panel2', 50, '#9A9F9C', 3), ('panel', 50, '#B0A78F', 3))] + [kind('tower', 17, 17, 14, 2.8, .9, '#A8A8A0', doors=1)]
taken = [m[5].buffer(m[6]) for m in marks] + [KREM.buffer(7), SQUARE.buffer(1)] + PARKS; block = unary_union(taken); land = limits.difference(wide).difference(unary_union([river, canal]).buffer(3)).difference(block)
houses, yards = [], []; ESTATE = at((37.6715, 55.7765)); avenues = unary_union([r['line'] for r in roads if r['sort'] == 'a'])
def zone(p):
    d = math.hypot(p.x - C[0], p.y - C[1]); q = avenues.distance(p); e = math.hypot(p.x - ESTATE[0], p.y - ESTATE[1])
    if e < 150: return ['panel'] * 5 + ['brick'] * 3
    if q < 26 and d > 150: return ['tall'] * 6 + ['mid'] * 2 + ['new']
    if p.y > 150 and d < 560: return ['old'] * 7 + ['mid'] * 2
    if d < 300: return ['old'] * 4 + ['mid'] * 5
    if d < 520: return ['mid'] * 6 + ['old'] * 2 + ['new']
    return ['brick'] * 5 + ['mid'] * 3 + ['panel']
for poly in sorted((land.geoms if hasattr(land, 'geoms') else [land]), key=lambda g: -g.area):
    if poly.area < 130: continue
    poly = poly.simplify(1.2); done = []
    for ring in [poly.exterior, *poly.interiors]:
        pts = list(ring.coords)
        for a, b in zip(pts, pts[1:]):
            ln = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uz = (b[0] - a[0]) / max(ln, 1e-6), (b[1] - a[1]) / max(ln, 1e-6)
            if ln < 13 or Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).distance(wide) > 2: continue
            t = R.uniform(.2, 2); s = 1 if poly.contains(Point((a[0] + b[0]) / 2 - uz * 1.5, (a[1] + b[1]) / 2 + ux * 1.5)) else -1; ix, iz = -uz * s, ux * s
            while t < ln - 12:
                Z = zone(Point(a[0] + ux * (t + 8), a[1] + uz * (t + 8))); opts = SETS[R.choice(Z)][:]; R.shuffle(opts); ok = False
                for k in opts + sorted(SETS['old'], key=lambda q: P_[q]['w'])[:2]:
                    h = P_[k]; w, d = h['w'], h['d']
                    if t + w > ln + 1.5: continue
                    cx, cz = a[0] + ux * (t + w / 2) + ix * (d / 2 + .1), a[1] + uz * (t + w / 2) + iz * (d / 2 + .1); f = math.degrees(math.atan2(uz, ux)); q = rect(cx, cz, w - .1, d - .1, f)
                    if not poly.buffer(.8).contains(q) or any(q.intersects(o) for o in done): continue
                    done.append(q); face = math.atan2(-ix, -iz); houses.append([k, cx, cz, face, R.randrange(256)]); t += w + (R.choice((0, 0, 0, .1, 4.5)) if h['key'] in ('stalin', 'glass') else R.uniform(4, 10)); ok = True; break
                if not ok: t += 3
    left = poly.difference(unary_union([o.buffer(5) for o in done])) if done else poly
    for g in (left.geoms if hasattr(left, 'geoms') else [left]):
        if g.area < 60 or g.is_empty: continue
        for _ in range(min(9, int(g.area / 110))):  # trees in the yards
            x0, y0, x1, y1 = g.bounds; p = Point(R.uniform(x0, x1), R.uniform(y0, y1)); g.buffer(-1.5).contains(p) and yards.append([round(p.x, 1), round(p.y, 1), 0 if R.random() < .85 else 1])
# ── Red Square's laid out by hand (docs/models/red-square-plan.png), so the models of it fit: name, x, z, width, depth, which way it faces. Houses in the way go, and Nikolskaya stops short of the gate. It's done here, after the houses, so nothing else in the city moves ──
PLOT = {'basil': (90.3, 17.2, 32, 34, -2.516),
        'gum': (68.4, -48.4, 54, 22, -0.945),
        'history': (18.91, -62.9, 26, 28, 0.626),
        'tomb': (43.02, -13.71, 24, 15, 2.197),
        'iverskaya': (22.86, -90.19, 26, 11, 0.626),
        'kazansobor': (44.31, -79.3, 18, 20, -0.945),
        'lobnoe': (80.64, -11.67, 13, 13, -2.516),
        'minin': (75.5, 0.13, 6, 6, -2.516)}
for n, (x, z, w, d, t) in PLOT.items():
    m = (n, (x, z), w, d, -math.degrees(t), rect(x, z, w, d, -math.degrees(t)), 1); i = next((i for i, q in enumerate(marks) if q[0] == n), None); marks.append(m) if i is None else marks.__setitem__(i, m)
taken = unary_union([m[5] for m in marks if m[0] in PLOT]).buffer(1); houses = [h for h in houses if not rect(h[1], h[2], P_[h[0]]['w'], P_[h[0]]['d'], -math.degrees(h[3])).intersects(taken)]
for r in roads:
    if r['name'] == 'Никольская улица': r['line'] = substring(r['line'], r['line'].project(Point(66, -97.5)), r['line'].length)
road_area = unary_union([r['line'].buffer(r['h'], cap_style=2, join_style=1) for r in roads]); wide = unary_union([r['line'].buffer(r['h'] + 4.2, cap_style=2) for r in roads])
KREM = Polygon([(88, 62) if i == 3 else p for i, p in enumerate(list(KREM.exterior.coords)[:-1])])  # the corner by the river came out in the road
# ── Boulevards have trees down the middle of the pavement, avenues have them along the kerb; lamps go everywhere ──
trees, lamps, signs = yards, [], []; solid = unary_union([rect(x, z, P_[k]['w'], P_[k]['d'], -math.degrees(f)) for k, x, z, f, _ in houses] + [m[5] for m in marks] + [KREM])
for r in roads:
    ln = r['line']; h = r['h']; gap = {'a': 30, 'b': 28, 'c': 27, 'w': 20}[r['sort']]; s = 8; i = 0
    while s < ln.length - 6:
        p, q = ln.interpolate(s), ln.interpolate(s + .5); ux, uz = (q.x - p.x) * 2, (q.y - p.y) * 2; i += 1
        for side in ((-1, 1) if r['sort'] == 'a' else ((-1, 1)[i % 2],)):
            x, z = p.x - uz * side * (h + .7), p.y + ux * side * (h + .7)
            if road_area.distance(Point(x, z)) > .45 and WATER.distance(Point(x, z)) > .6 and all(math.hypot(x - a, z - b) > 13 for a, b, *_ in lamps): lamps.append([round(x, 1), round(z, 1), round(uz * side, 3), round(-ux * side, 3), 1 if r['sort'] in 'ab' else 0])
        if r['name'].endswith('ульварное кольцо') or 'бульвар' in r['name']:
            for side in (-1, 1):
                x, z = p.x - uz * side * (h + 2.4), p.y + ux * side * (h + 2.4)
                if road_area.distance(Point(x, z)) > 2 and WATER.distance(Point(x, z)) > 2 and solid.distance(Point(x, z)) > 1.2: trees.append([round(x + ux * 9, 1), round(z + uz * 9, 1), 0])
        s += gap
for g in PARKS:
    x0, y0, x1, y1 = g.bounds
    for _ in range(int(g.area / 45)):
        p = Point(R.uniform(x0, x1), R.uniform(y0, y1))
        if g.buffer(-2).contains(p) and wide.distance(p) > 0 and WATER.distance(p) > 3 and solid.distance(p) > 2.5: trees.append([round(p.x, 1), round(p.y, 1), 0 if R.random() < .7 else 1])
trees = [t for t in trees if road_area.distance(Point(t[0], t[1])) > 1.4 and solid.distance(Point(t[0], t[1])) > 1.3 and not SQUARE.contains(Point(t[0], t[1]))]
# ── For the traffic: corners, and the bits of street between them ──
cars = [r for r in roads if r['sort'] != 'w']; cut = {i: {0.0, r['line'].length} for i, r in enumerate(cars)}
for i, a in enumerate(cars):
    for j, b in enumerate(cars):
        if i == j: continue
        x = a['line'].intersection(b['line']); pts = [g for g in getattr(x, 'geoms', [x]) if g.geom_type == 'Point']
        for e in (Point(b['line'].coords[0]), Point(b['line'].coords[-1])):
            if a['line'].distance(e) < 6: pts.append(e)
        for p in pts: cut[i].add(a['line'].project(p))
nodes = []
def node(p):
    for i, (x, z) in enumerate(nodes):
        if math.hypot(x - p.x, z - p.y) < 13: return i
    nodes.append((p.x, p.y)); return len(nodes) - 1
edges = []
for i, r in enumerate(cars):
    S = sorted(cut[i]); keep = [S[0]]; [keep.append(v) for v in S[1:] if v - keep[-1] > 13]
    if len(keep) > 1 and S[-1] - keep[-1] > 0: keep[-1] = S[-1] if S[-1] - keep[-1] <= 13 else keep[-1]
    for u, v in zip(keep, keep[1:]):
        g = substring(r['line'], u, v).simplify(.25); a, b = node(Point(g.coords[0])), node(Point(g.coords[-1]))
        if a != b: edges.append([a, b, r['h'], i, [[round(x, 1), round(z, 1)] for x, z in g.coords]])
# ── And for people: rings of pavement round every block ──
paths = []; ped = limits.buffer(-6).difference(unary_union([r['line'].buffer(r['h'] + (2.0 if r['sort'] != 'w' else -2.5), cap_style=2) for r in roads])).difference(WATER.buffer(1.4))
for g in (ped.geoms if hasattr(ped, 'geoms') else [ped]):
    if g.area > 260: q = g.exterior.simplify(.5); paths.append([[round(x, 1), round(z, 1)] for x, z in q.coords[:-1]])
# ── Kerbs, embankments, paint on the road ──
def rings(g, tol): return [[[round(x, 2), round(z, 2)] for x, z in r.simplify(tol).coords[:-1]] for p in (g.geoms if hasattr(g, 'geoms') else [g]) for r in (p.exterior, *p.interiors)]
kerbs = [k for k in rings(road_area, .18) if len(k) > 2]; dash = []; zebra = []
juncs = unary_union([Point(p).buffer(16) for p in nodes])
for r in cars:
    ln = r['line']; h = r['h']; off = [0] + ([o * s for o in (3.6, 7.2) if o < h - 2.5 for s in (-1, 1)] if h > 6.4 else []); s = 0
    while s < ln.length - 3:
        p, q = ln.interpolate(s), ln.interpolate(s + 2.6)
        if not juncs.contains(p):
            a = math.atan2(q.x - p.x, q.y - p.y)
            for o in off: dash.append([round((p.x + q.x) / 2 + math.cos(a) * o, 1), round((p.y + q.y) / 2 - math.sin(a) * o, 1), round(a, 2), 1 if o == 0 and h > 6.4 else 0])
        s += 2.6 if h > 6.4 and False else 7
for a, b, h, i, g in edges:
    ln = LineString(g)
    if h > 4.6 and ln.length > 46:
        for s in (17.5, ln.length - 17.5): p, q = ln.interpolate(s), ln.interpolate(s + .3); zebra.append([round(p.x, 1), round(p.y, 1), round(math.atan2(q.x - p.x, q.y - p.y), 2), h])
# ── Pictures: how far it is to the kerb, what the ground's made of, and how far to the water or the end of the world ──
half = 900; N = 2048; n2 = N * 2; k = n2 / (half * 2)
def paint(g, n=n2, q=k):
    im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im)
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        d.polygon([((x + half) * q, (z + half) * q) for x, z in p.exterior.coords], fill=255); [d.polygon([((x + half) * q, (z + half) * q) for x, z in r.coords], fill=0) for r in p.interiors]
    return np.asarray(im) > 127
def sd(m, q): return ((edt(~m) - edt(m)) / q).astype(np.float32)
def small(a): return a.reshape(N, 2, N, 2).mean((1, 3))
def enc(a, s): return np.clip(np.round(a * s + 128), 0, 255).astype(np.uint8)
road = small(sd(paint(road_area), k)); wat = small(sd(paint(WATER), k)); kinds = np.full((N, N), 1, np.uint8)
for g, v in [(limits, 0)]: kinds[~paint(g)[::2, ::2]] = 9
for g in PARKS: kinds[paint(g)[::2, ::2]] = 3
kinds[paint(KREM)[::2, ::2]] = 3; kinds[paint(rect(*ESTATE, 150, 120, 0).difference(wide))[::2, ::2]] = 0; kinds[paint(SQUARE)[::2, ::2]] = 6; kinds[paint(rotate(rect(*KREM.centroid.coords[0], 74, 60, 0), 40))[::2, ::2]] = 1
OUT.mkdir(exist_ok=True); Image.fromarray(np.dstack([enc(road, 8), (kinds * 20).astype(np.uint8), enc(wat, 8)])).save(OUT / 'ground.png')
M = 900; free = small(sd(paint(unary_union([WATER.buffer(.5)])) | ~paint(limits), k)); f2 = np.asarray(Image.fromarray(free).resize((M, M), Image.BOX)); r2 = np.asarray(Image.fromarray(road).resize((M, M), Image.BOX)); Image.fromarray(np.dstack([enc(f2, 6), enc(r2, 16), np.zeros((M, M), np.uint8)])).save(OUT / 'walk.png')
r1 = lambda v: round(v, 2)
data = dict(half=half, scale=K, kinds=P_, houses=[[k_, r1(x), r1(z), round(f, 3), s] for k_, x, z, f, s in houses], marks=[[n, r1(c[0]), r1(c[1]), w, d, round(-math.radians(a), 3)] for n, c, w, d, a, *_ in marks], kremlin=[[r1(x), r1(z)] for x, z in KREM.exterior.coords[:-1]], square=[r1(mid[0]), r1(mid[1]), round(ax, 3)], trees=trees, lamps=lamps, nodes=[[r1(x), r1(z)] for x, z in nodes], edges=edges, paths=paths, kerbs=kerbs, water=rings(WATER, .4), dash=dash, zebra=zebra, limits=[[r1(x), r1(z)] for x, z in limits.simplify(2).exterior.coords[:-1]], roads=[dict(n=r['name'], h=r['h'], s=r['sort'], p=[[round(x, 1), round(z, 1)] for x, z in r['line'].simplify(.6).coords]) for r in roads], estate=[r1(v) for v in ESTATE])
(OUT / 'map.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
b = limits.bounds; print('size', [round(v) for v in b], 'streets', len(roads), round(sum(r['line'].length for r in roads) / 1000, 1), 'km  houses', len(houses), 'kinds', len(P_), 'trees', len(trees), 'lamps', len(lamps), 'corners', len(nodes), 'edges', len(edges), 'paths', len(paths), 'marks', [m[0] for m in marks]); print({f.name: f.stat().st_size // 1024 for f in OUT.iterdir()})
if '-v' in sys.argv:
    q = 1.25; W = lambda p: ((p[0] - b[0]) * q + 10, (p[1] - b[1]) * q + 10); im = Image.new('RGB', (int((b[2] - b[0]) * q) + 20, int((b[3] - b[1]) * q) + 20), '#1B1D20'); d = ImageDraw.Draw(im)
    def fill(g, c):
        for p in (g.geoms if hasattr(g, 'geoms') else [g]): d.polygon([W(v) for v in p.exterior.coords], fill=c); [d.polygon([W(v) for v in r.coords], fill='#4A4A44') for r in p.interiors]
    fill(limits, '#4A4A44'); [fill(g, '#3E5A38') for g in PARKS]; fill(unary_union([river, canal]), '#2E4A66'); [d.polygon([W(v) for v in k_], fill='#C9C2B0') for k_ in []]
    for r in roads: fill(r['line'].buffer(r['h'], cap_style=2), {'a': '#E9C46A', 'b': '#D8D2C2', 'c': '#A8A498', 'w': '#C98F78'}[r['sort']])
    for k_, x, z, f, s in houses: fill(rect(x, z, P_[k_]['w'], P_[k_]['d'], -math.degrees(f)), {'stalin': '#8A6A4A', 'glass': '#5E8A9A', 'brick': '#7A4A3A'}.get(P_[k_]['key'], '#6A7074'))
    fill(KREM, '#7A2A24'); [fill(m[5], '#C8483A') for m in marks]; im.save('/tmp/k/msk/map.png'); print(im.size)

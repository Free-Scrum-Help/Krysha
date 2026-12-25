"""Takes the kiosk, with everything on its shelves, out of the street and packs it by itself"""
import sys; sys.path.insert(0, '/tmp/k/st'); import street as S, numpy as np; from pack import *; OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/krysha/models'
M = S.B.done(); arr, meta = {}, dict(parts={}); ax = lambda p: np.column_stack([-(p[:, 0] - S.KX), p[:, 2] - .14, p[:, 1] - S.KY])   # turned round, so it faces +z like everything else in the town
for k in ('paint', 'goods', 'print', 'emit', 'clear', 'conc'):
    d = M[k]; P = d['pos']; ok = (np.abs(P[:, 0] - S.KX) < 2.75) & (P[:, 1] > S.KY - S.KD - .3) & (P[:, 1] < S.KY + .62) & (P[:, 2] > .10) & (P[:, 2] < 3.4)
    if k == 'print': ok &= ~((d['uv'][:, 1] > .88) & (P[:, 2] > 2.25))      # each one gets its own sign
    if k == 'paint': ok &= ~((np.abs(P[:, 0] - S.KX) > 2.0) & (P[:, 1] > S.KY + .4))
    T = d['tri'][ok[d['tri']].all(1)]; use = np.unique(T); re = np.full(len(P), -1); re[use] = np.arange(len(use)); T = re[T]; q, lo, sz = q16(ax(P[use])); n = len(use); arr[k + '.pos'] = np.column_stack([q, np.zeros(n, np.uint16)]); arr[k + '.nor'] = n8(np.column_stack([-d['nor'][use, 0], d['nor'][use, 2], d['nor'][use, 1]])); arr[k + '.tri'] = T.astype(np.uint16 if n < 65536 else np.uint32).reshape(-1, 3); m = dict(lo=lo, size=sz); c = d['col'][use].copy()
    red = np.abs(c[:, :3] - S.RED[:3]).max(1) < 1e-3 if k == 'paint' else np.zeros(n, bool); c[red, :3] = 1; arr[k + '.col'] = np.column_stack([np.round(np.clip(c[:, :3], 0, 1) ** (1 / 2.2) * 255), np.where(red, 255, 0)]).astype(np.uint8)
    if k in ('goods', 'print'): uv = d['uv'][use]; ulo, us = uv.min(0), np.maximum(uv.max(0) - uv.min(0), 1e-6); arr[k + '.uv'] = np.round((uv - ulo) / us * 65535).astype(np.uint16); m.update(ulo=ulo.tolist(), us=us.tolist())
    meta['parts'][k] = m; print(k, len(T), 'triangles', 'red', int(red.sum()))
print(pack(f'{OUT}/t-kiosk.bin', meta, arr) // 1024, 'KB')

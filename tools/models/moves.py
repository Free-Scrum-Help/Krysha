"""All the movements in the game, in one file: Rocketbox for everyday life (MIT), Carnegie Mellon for fights and falls (free to use)."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from rb import *; from pack import *; from bvh import read; import json
OUT = sys.argv[1]; ONLY = sys.argv[2:]
#   name: file, start, seconds kept (0 = a whole stride), frames a second
RB = dict(idle=('m_idle_neutral_01',0,9), idle2=('m_idle_breathe_01',0,8), look=('m_idle_look_around_01',0,9), shift=('m_idle_neutral_04',0,9), cold=('m_idle_shake_leg_01',0,9), wait=('m_idle_waiting_01',0,12), nervous=('m_idle_nervous_01',0,10), clasp=('m_idle_neutral_07',None,9), swig=('m_drink_drinking',0,9), sway=('m_idle_drunk_01',0,9), bag=('m_hold_bag_idle',0,6),
  walk=('m_walk_neutral_01',0,0), stroll=('m_walk_cool_01',0,0), slow=('m_walk_slow_01',0,0), hurry=('m_walk_fast_01',0,0), reel=('m_walk_drunk',0,0), limp=('m_walk_bruised',0,0), jog=('m_run_slow_01',0,0), run=('m_run_neutral_01',0,0), sprint=('m_run_fast_01',0,0),
  talk=('m_gestic_talk_neutral_01',0,9), talk2=('m_gestic_talk_neutral_02',0,9), angry=('m_gestic_talk_angry_01',0,9), cool=('m_gestic_talk_cool',0,9), relaxed=('m_gestic_talk_relaxed_01',0,9), laugh=('m_gestic_laugh_loud',0,5), shrug=('m_gestic_shrug_01',0,4), think=('m_gestic_thoughtful_01',0,8), cheer=('m_cheer_01',0,5), clap=('m_claphands_01',0,5),
  sit=('m_sit_chair_idle_neutral_01',0,6), crouch=('m_crouch_idle',0,6), wave=('m_wave_01',0,4), dance=('m_dancing_silly',0,8), dance2=('m_dancing_cool',0,8), dance3=('m_dancing_aggressive',0,8), work=('m_work_mid',0,8), papers=('m_documents_check',0,8), knock=('m_knock_door',0,4),
  fidle=('f_idle_neutral_01',0,9), fidle2=('f_idle_neutral_03',0,9), fwait=('f_idle_waiting_01',0,9), ftalk=('f_gestic_talk_neutral_01',0,9), ftalk2=('f_gestic_talk_neutral_02',0,9), fangry=('f_gestic_talk_angry_01',0,9), fwalk=('f_walk_neutral_01',0,0), fstroll=('f_walk_stroll_01',0,0), fslow=('f_walk_slow_01',0,0), frun=('f_run_neutral_01',0,0))
#   name: file, from, to, seconds it should take, the moment it lands (None: just play), loops, mirrored in time
CM = dict(guard=('14_02',4.93,5.42,None,None,1), jab=('14_02',2.02,2.62,None,2.23,0), cross=('13_18',23.98,24.62,None,24.22,0), hook=('14_03',25.10,25.72,None,25.33,0), upper=('14_01',37.12,37.80,None,37.40,0), kick=('135_04',2.74,3.90,None,3.21,0), swing=('02_07',2.75,4.35,None,3.62,0),
  fall=('90_18',.60,2.30,None,None,0), crumple=('140_01',4.35,1.0,1.15,None,0), getup=('140_08',1.05,6.2,2.3,None,0), getup2=('140_01',1.0,5.3,2.1,None,0), shake=('141_23',0,99,None,None,0),
  hop=('16_03',1.46,2.62,None,None,0), leap=('49_05',.36,1.34,None,None,0))
AIR = dict(hop=(1.54,2.08), leap=(.42,.88))   # off the ground, and back on it: how high he goes is up to the game
bones, _ = avatar('Adults/Male_Adult_08'); names = [b['name'] for b in bones]; par = [b['parent'] for b in bones]; keep = [i for i, n in enumerate(names) if not (names.index('Bip01 REye') <= i <= names.index('Bip01 MNose'))]; W0 = np.array([b['world'] for b in bones]); at = {n[6:]: i for i, n in enumerate(names)}
arr, meta = {}, dict(bones=[names[i][6:] for i in keep], clips={})
def quat(m):   # rotation matrices to x y z w
    m = np.asarray(m); t = np.stack([1 + m[...,0,0] - m[...,1,1] - m[...,2,2], 1 - m[...,0,0] + m[...,1,1] - m[...,2,2], 1 - m[...,0,0] - m[...,1,1] + m[...,2,2], 1 + m[...,0,0] + m[...,1,1] + m[...,2,2]], -1); k = t.argmax(-1); q = np.empty(m.shape[:-2] + (4,)); s = .5 / np.sqrt(np.maximum(np.take_along_axis(t, k[...,None], -1)[...,0], 1e-12))
    a, b, c = m[...,2,1] - m[...,1,2], m[...,0,2] - m[...,2,0], m[...,1,0] - m[...,0,1]; ab, ac, bc = m[...,0,1] + m[...,1,0], m[...,0,2] + m[...,2,0], m[...,1,2] + m[...,2,1]
    o = [np.stack([t[...,0], ab, ac, a], -1), np.stack([ab, t[...,1], bc, b], -1), np.stack([ac, bc, t[...,2], c], -1), np.stack([a, b, c, t[...,3]], -1)]
    for i in range(4): q[k == i] = (o[i] * s[...,None])[k == i]
    return q
def turn(u, v):   # the smallest turn that takes u to v
    u, v = u / np.linalg.norm(u), v / np.linalg.norm(v); a = np.cross(u, v); c = u @ v; K = np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3) + K + K @ K / (1 + c)
def put(k, q, p, dur, speed=0, loop=0):
    n = len(q)
    for i in range(1, n): s = (q[i] * q[i-1]).sum(-1) < 0; q[i][s] *= -1
    q = q / (np.linalg.norm(q, axis=-1, keepdims=True) + 1e-9); arr[k+'.q'] = np.round(q * 32767).astype(np.int16).reshape(n, -1); arr[k+'.p'] = np.asarray(p).astype(np.float32); meta['clips'][k] = dict(n=n, dur=round(dur, 4), speed=round(speed, 3), loop=loop)
def loopend(q, p, m, rate, secs=.8):
    e = max(2, int(rate * secs)); a = q[:m].copy(); ap = p[:m].copy(); w = np.linspace(0, 1, e)[:, None, None]; w = w * w * (3 - 2 * w); lead = np.repeat(q[:1], e, 0); s = (lead * a[-e:]).sum(-1, keepdims=True) < 0; a[-e:] = a[-e:] * (1 - w) + np.where(s, -lead, lead) * w; ap[-e:] = ap[-e:] * (1 - w[..., 0]) + p[:1] * w[..., 0]; return a, ap
import pickle; SAVED = '/tmp/k/st/moves.pkl'
if os.path.exists(SAVED) and 'again' not in ONLY: arr, meta = pickle.load(open(SAVED, 'rb')); RB = {}
for k, (f, t0, secs) in RB.items():
    fast = secs == 0; fps = 30 if fast else 15; d = clip(f, names, par, fps); q, p = d['q'][:, keep], d['p'].copy(); n = len(q); dur = d['dur']; rate = (n - 1) / dur; speed = 0
    if t0 is None:   # the stretch where the hands are together
        g = []
        for i in range(n):
            W = {}
            for j in range(len(names)):
                m = np.eye(4); x, y, z, w = d['q'][i, j]; from mathutils import Quaternion as Qn; m[:3,:3] = np.array(Qn((w, x, y, z)).to_matrix()) if abs(w) + abs(x) + abs(y) + abs(z) else np.eye(3); pr = par[j]; m[:3,3] = (np.linalg.inv(W0[pr]) @ W0[j])[:3,3] if pr >= 0 else W0[j][:3,3]; W[j] = W[pr] @ m if pr >= 0 else m
            g.append(np.linalg.norm(W[at['L Hand']][:3,3] - W[at['R Hand']][:3,3]))
        m = int(secs * rate); c = np.convolve(g, np.ones(m) / m, 'valid'); s = int(c.argmin()); print('hands together at', round(s / rate, 1), 'gap', round(float(c.min()), 2)); q, p = q[s:], p[s:]; n = len(q); dur = (n - 1) / rate
    if fast: t = np.linspace(0, 1, n)[:, None]; speed = float(np.linalg.norm((p[-1] - p[0])[[0, 2]]) / dur); p -= t * (p[-1] - p[0])
    for i in range(1, n): s = (q[i] * q[i-1]).sum(-1) < 0; q[i][s] *= -1
    m = min(n, int((secs or 99) * rate) + 1)
    if m < n and secs: q, p = loopend(q, p, m, rate); dur = (m - 1) / rate
    p[:, [0, 2]] -= p[:1, [0, 2]] * (0 if fast else 1); put(k, q, p, dur, speed, 1); print(k, f, len(q), round(dur, 2), round(speed, 2), 'hips', np.round(p[:, 1].min(), 3), np.round(p[:, 1].max(), 3))
if RB: pickle.dump((arr, meta), open(SAVED, 'wb'))
# ── Fitting somebody else's movement to these skeletons ──
MAP = {'Pelvis': 'Hips', 'Spine': 'LowerBack', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'Neck': 'Neck1', 'Head': 'Head'}
for a, b in (('L', 'Left'), ('R', 'Right')): MAP.update({f'{a} Clavicle': f'{b}Shoulder', f'{a} UpperArm': f'{b}Arm', f'{a} Forearm': f'{b}ForeArm', f'{a} Hand': f'{b}ForeArm', f'{a} Thigh': f'{b}UpLeg', f'{a} Calf': f'{b}Leg', f'{a} Foot': f'{b}Foot', f'{a} Toe0': f'{b}Foot'})
LINE = {}
for a, b in (('L', 'Left'), ('R', 'Right')): LINE.update({f'{a} UpperArm': (f'{a} Forearm', f'{b}ForeArm'), f'{a} Forearm': (f'{a} Hand', f'{b}Hand'), f'{a} Hand': (f'{a} Finger2', f'{b}Hand'), f'{a} Thigh': (f'{a} Calf', f'{b}Leg'), f'{a} Calf': (f'{a} Foot', f'{b}Foot')})
S = .056444; cache = {}
def fit(f, times, turnto=0):
    if f not in cache: cache[f] = read(f)
    d = cache[f]; N = d['names']; ix = {n: i for i, n in enumerate(N)}; R, P = d['R'], d['P'] * S; T, TP = R[0], P[0]; fr = np.clip(np.asarray(times) / d['dt'], 1, d['n'] - 1); f0 = np.floor(fr).astype(int); f1 = np.minimum(f0 + 1, d['n'] - 1); u = (fr - f0)[:, None]
    # which way he's facing at the start, so that he can be turned to face forwards
    a = P[f0[turnto], ix['LeftUpLeg']] - P[f0[turnto], ix['RightUpLeg']] + P[f0[turnto], ix['LeftArm']] - P[f0[turnto], ix['RightArm']]; fw = np.cross(a, [0, 1, 0]); yaw = np.arctan2(fw[0], fw[2]); c, s = np.cos(-yaw), np.sin(-yaw); Y = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    n = len(fr); G = np.zeros((n, len(names), 3, 3))
    for i, nm in enumerate(names):
        b = nm[6:]; src = MAP.get(b); rest = W0[i][:3, :3]
        if src:
            A = np.eye(3)
            if b in LINE: ch, sc = LINE[b]; A = turn(W0[at[ch]][:3, 3] - W0[i][:3, 3], TP[ix[sc]] - TP[ix[src]])
            D = R[f0, ix[src]] @ T[ix[src]].T; G[:, i] = Y @ D @ A @ rest
        else: p = par[i]; G[:, i] = G[:, p] @ (W0[p][:3, :3].T @ rest)
    L = np.zeros_like(G)
    for i in range(len(names)): p = par[i]; L[:, i] = G[:, i] if p < 0 else np.transpose(G[:, p], (0, 2, 1)) @ G[:, i]
    k = (W0[0][1, 3] - W0[at['L Foot']][1, 3]) / (TP[ix['Hips'], 1] - TP[ix['LeftFoot'], 1]); hp = (P[f0, ix['Hips']] * (1 - u) + P[f1, ix['Hips']] * u) * k; hp = hp @ Y.T; hp[:, [0, 2]] -= hp[turnto, [0, 2]]; q = quat(L)
    for i in range(1, n): s_ = (q[i] * q[i-1]).sum(-1) < 0; q[i][s_] *= -1
    w = np.array([1, 2, 1.]) / 4; qs = q.copy(); qs[1:-1] = q[:-2] * w[0] + q[1:-1] * w[1] + q[2:] * w[2]; return qs[:, keep], hp
for k, (f, a, b, secs, hit, loop) in CM.items():
    if f not in cache: cache[f] = read(f)
    b = min(b, cache[f]['n'] * cache[f]['dt'] - .02); dur = secs or abs(b - a); n = int(dur * 36) + 2
    if hit is None: t = np.linspace(a, b, n)
    else: u = np.linspace(0, 1, n); t = np.where(u < .5, a + (hit - a) * (np.minimum(u, .5) / .5) ** 1.15, hit + (b - hit) * (np.maximum(u - .5, 0) / .5) ** .95)   # it always lands exactly half way through
    if k == 'guard':   # find a stretch of standing with the fists up that ends the way it began
        d = cache.setdefault('14_01', read('14_01')); ix = {n: i for i, n in enumerate(d['names'])}; best = (9, None)
        for fn in ('14_01', '14_02', '14_03', '13_17', '13_18', '15_13', '17_10'):
            d = cache.setdefault(fn, read(fn)); st = 6; P_ = d['P'][::st] * S; ax = P_[:, ix['LeftUpLeg']] - P_[:, ix['RightUpLeg']] + P_[:, ix['LeftArm']] - P_[:, ix['RightArm']]; yaw = np.arctan2(-ax[:, 2], ax[:, 0]); c, s = np.cos(-yaw), np.sin(-yaw); rel = P_ - P_[:, :1] * [1, 0, 1]; X = rel[..., 0] * c[:, None] + rel[..., 2] * s[:, None]; Z = -rel[..., 0] * s[:, None] + rel[..., 2] * c[:, None]; J = [ix[j] for j in ('LeftHand', 'RightHand', 'Head', 'LeftFoot', 'RightFoot', 'Spine1')]; F = np.concatenate([X[:, J], rel[:, J, 1], Z[:, J]], 1); v = np.linalg.norm(np.gradient(F[:, [0, 1, 6, 7, 12, 13]], axis=0), axis=1) / (st * d['dt']); ok = (rel[:, ix['LeftHand'], 1] > 1.12) & (rel[:, ix['RightHand'], 1] > 1.12) & (v < 2.2) & (X[:, ix['LeftHand']] - X[:, ix['RightHand']] < .55)
            for i in range(0, len(F) - 40, 3):
                for m in (28, 34, 40, 48, 56, 66):
                    if i + m >= len(F) or not ok[i:i+m].all(): continue
                    e = np.linalg.norm(F[i] - F[i+m]) / np.sqrt(m) * 5 + v[i:i+m].mean() * .12
                    if e < best[0]: best = (e, (fn, i * st * d['dt'], (i + m) * st * d['dt']))
        print('guard from', best); f, a, b = best[1]; dur = b - a; n = int(dur * 30) + 2; t = np.linspace(a, b, n)
    q, p = fit(f, t, n - 1 if k in ('getup', 'getup2') else 0)
    if k == 'guard': q, p = loopend(q, p, n, 30, .5)
    if hit is not None or k == 'guard': p[:, [0, 2]] -= np.linspace(0, 1, n)[:, None] * (p[-1] - p[0])[[0, 2]]   # the game moves him, not the recording
    if k in ('getup', 'getup2'): p[:, [0, 2]] -= p[-1:, [0, 2]]
    if k in AIR:
        a0, a1 = [np.clip((x - a) / (b - a), 0, 1) for x in AIR[k]]; u = np.linspace(0, 1, n); up = (u >= a0) & (u <= a1); p[:, [0, 2]] -= u[:, None] * (p[-1] - p[0])[[0, 2]]; p[up, 1] = np.interp(u[up], [a0, a1], np.interp([a0, a1], u, p[:, 1]))
    put(k, q, p, dur, 0, loop); print(k, f, n, round(dur, 2), 'hips', np.round(p[:, 1].min(), 3), np.round(p[:, 1].max(), 3), 'drift', np.round(np.ptp(p[:, [0, 2]], 0), 2))
# ── Hands: a fist, and a grip on something round ──
def curl(deg, thumb):
    Q = {}
    for s in 'LR':
        W = {}; h = at[s + ' Hand']; HW = W0[h][:3, :3]; H0 = W0[h][:3, 3]; mid = W0[at[s + ' Finger2']][:3, 3] - H0; across = W0[at[s + ' Finger1']][:3, 3] - W0[at[s + ' Finger4']][:3, 3]; across /= np.linalg.norm(across); mid /= np.linalg.norm(mid); sign = 1
        for f in '01234':
            for j, g in enumerate(('', '1', '2')):
                i = at[f'{s} Finger{f}{g}']; w = W0[i][:3, :3]
                if f == '0': tip = W0[at[f'{s} Finger02']][:3, 3] - W0[at[f'{s} Finger0']][:3, 3]; ax = np.cross(tip, across * (1 if s == 'L' else 1)); ax = across * .55 * (1 if s == 'R' else -1) + mid * (.8 if s == 'L' else -.8); ang = thumb[j]
                else: ax = across; ang = deg[j] * (1 if s == 'R' else -1)
                ax = ax / np.linalg.norm(ax); ang = np.radians(ang) * (1 if s == 'L' else 1); ax = ax if s == 'L' else ax; K = np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); r = np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K; lr = w.T @ r @ w; pr = par[i]; rest = W0[pr][:3, :3].T @ w; Q[i] = rest @ lr
    return Q
base = quat(np.array([W0[i][:3, :3] if par[i] < 0 else W0[par[i]][:3, :3].T @ W0[i][:3, :3] for i in range(len(names))]))
for nm, deg, th in (('fist', (72, 88, 60), (12, 28, 38)), ('grip', (48, 58, 40), (8, 18, 22))):
    q = base.copy(); C_ = curl(deg, th)
    for i, m in C_.items(): q[i] = quat(m[None])[0]
    arr[nm + '.q'] = np.round(q[keep] * 32767).astype(np.int16)[None].reshape(1, -1)
arr['rest.q'] = np.round(base[keep] * 32767).astype(np.int16).reshape(1, -1)
for k, (a0, a1) in AIR.items(): f, a, b, *_ = CM[k]; meta['clips'][k]['air'] = [round((a0 - a) / (b - a), 3), round((a1 - a) / (b - a), 3)]
print(pack(f'{OUT}/moves.bin', meta, arr) // 1024, 'KB', len(meta['clips']), 'movements')

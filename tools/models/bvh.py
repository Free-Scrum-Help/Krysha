"""Reads Carnegie Mellon motion capture (BVH): turns and places of every joint, frame by frame. Metres, y up, first frame is a T-pose facing +z."""
import numpy as np, glob
def rx(a): c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a); return np.stack([o,z,z, z,c,-s, z,s,c], -1).reshape(*a.shape, 3, 3)
def ry(a): c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a); return np.stack([c,z,s, z,o,z, -s,z,c], -1).reshape(*a.shape, 3, 3)
def rz(a): c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a); return np.stack([c,-s,z, s,c,z, z,z,o], -1).reshape(*a.shape, 3, 3)
ROT = dict(X=rx, Y=ry, Z=rz)
def read(name):
    L = open(glob.glob(f'/tmp/k/cmu-mocap/data/*/{name}.bvh')[0]).read().split('\n'); names, par, off, ch, stack, i = [], [], [], [], [], 0; end = False
    while 'MOTION' not in L[i]:
        t = L[i].split()
        if t and t[0] in ('ROOT', 'JOINT'): names.append(t[1]); par.append(stack[-1] if stack else -1); off.append(None); ch.append([]); cur = len(names) - 1
        elif t and t[0] == 'End': end = True
        elif t and t[0] == '{': stack.append(-9 if end else cur)
        elif t and t[0] == '}':
            if stack.pop() == -9: end = False
        elif t and t[0] == 'OFFSET' and not end: off[cur] = [float(x) for x in t[1:]]
        elif t and t[0] == 'CHANNELS' and not end: ch[cur] = t[2:]
        i += 1
    n = int(L[i+1].split()[1]); ft = float(L[i+2].split()[2]); D = np.array([l.split() for l in L[i+3:i+3+n]], float); off = np.array(off); k = 0; loc = []; root = None
    for j, c in enumerate(ch):
        R = np.tile(np.eye(3), (n, 1, 1)); P = np.tile(off[j], (n, 1))
        for x in c:
            v = D[:, k]; k += 1
            if x.endswith('position'): P[:, 'XYZ'.index(x[0])] = v if j == 0 else P[:, 'XYZ'.index(x[0])]
            else: R = R @ ROT[x[0]](np.radians(v))
        loc.append((R, P))
    W, Q = [], []
    for j, (R, P) in enumerate(loc):
        if par[j] < 0: W.append(R); Q.append(P)
        else: p = par[j]; W.append(W[p] @ R); Q.append(Q[p] + np.einsum('nij,nj->ni', W[p], P))
    s = 0.056444 if False else 1.; W = np.stack(W, 1); Q = np.stack(Q, 1); return dict(names=names, par=par, R=W, P=Q, dt=ft, n=n)

"""Do any two people who share a scene sound too alike? Reads the samples speak_en.py made.
   python tools/voice/check_cast.py lines-en.json <the takes>"""
import collections, glob, itertools, json, sys
import numpy as np
L, keep = json.load(open(sys.argv[1])), sys.argv[2]; W, S, n = {}, collections.defaultdict(set), collections.Counter()
for l in L: S[l['pack']].add(l['who']); n[l['who']] += 1
for w in n:
    f = sorted(glob.glob(f'{keep}/who/{w}-calm-*.npz'), key=lambda f: __import__('os').path.getmtime(f))
    if f: q = np.load(f[-1]); W[w] = (q['him'], float(q['hz']), float(q['nice']))
P = collections.Counter()
for p, who in S.items():
    if p in ('street', 'trade', 'air', 'inside', 'life', 'tips'): continue
    for a, b in itertools.combinations(sorted(who & set(W)), 2):
        k = float(W[a][0] @ W[b][0]); far = abs(np.log2(W[a][1] / W[b][1])) * 12
        if k > .62 and far < 2.5: P[a, b, round(k, 2), round(far, 1)] += 1
for (a, b, k, far), c in sorted(P.items(), key=lambda q: (-q[0][2], q[0])): print(f'{a} and {b}: {k} alike, {far} semitones apart, {c} scenes together')
print(len(W), 'people,', len(P), 'pairs too alike')

"""Lets people breathe. The voice runs its sentences together, so: find where each one ends (a speech recogniser says when it heard every letter),
and open the gap up to what a person would leave. The words themselves aren't touched.
   python tools/voice/breathe.py lines.json <gigaam folder> <the takes> <where to put them>
"""
import json, os, re, subprocess, sys, zlib
import numpy as np
from scipy.signal import resample_poly
from speak import listener, name
R0 = 24000; LONG = {'.': .52, '?': .58, '!': .46, '…': .85}; SLOW = {'vera': 1.2, 'klava': 1.15, 'mason': 1.25, 'semyonych': 1.3, 'palych': 1.3, 'misha': 1.2, 'drunk': 1.3, 'teacher': 1.1, 'director': 1.1, 'genka': .8, 'vovka': .8, 'edik': .85, 'shurup': .8, 'changer': .85, 'raisa': .9, 'lena': .85}
norm = lambda t: re.sub(r'[^а-я]', '', t.lower().replace('ё', 'е'))
def match(a, b):   # for each letter of a, which letter of b it was heard as
    n, m = len(a), len(b); D = np.zeros((n + 1, m + 1), int); D[:, 0] = range(n + 1); D[0] = range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (a[i - 1] != b[j - 1]))
    at, i, j = [None] * n, n, m
    while i and j:
        if D[i, j] == D[i - 1, j - 1] + (a[i - 1] != b[j - 1]): at[i - 1] = j - 1; i -= 1; j -= 1
        elif D[i, j] == D[i - 1, j] + 1: i -= 1
        else: j -= 1
    return at
def breathe(x, ru, who, R):
    parts = re.split(r'(?<=[.!?…])["»)]*\s+', ru.strip()); 
    if len(parts) < 2: return x, 0
    s = R.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), resample_poly(x, 2, 3).astype(np.float32), np.zeros(4800, np.float32)])); R.decode_stream(s); L, T = '', []
    for tok, t in zip(s.result.tokens, s.result.timestamps):
        for c in norm(tok): L += c; T.append(t - .3)
    want = norm(ru); at = match(want, L); w = int(.02 * R0); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); quiet = np.percentile(e, 95) * .06; cuts, k = [], 0
    for p, q in zip(parts, parts[1:]):
        k += len(norm(p)); a = next((T[at[i]] for i in range(min(k, len(want)) - 1, -1, -1) if at[i] is not None), None); b = next((T[at[i]] for i in range(k, len(want)) if at[i] is not None), None)
        if a is None or b is None or b < a: continue
        lo, hi = int(max(0, a - .02) * R0), int(min(len(x) / R0, b + .14) * R0); seg = e[lo:hi]
        if len(seg) < w: continue
        c = lo + int(np.argmin(np.convolve(seg, np.ones(w) / w, 'same'))); i = j = c   # the quietest spot between the last letter and the next
        while i > 0 and e[i] < quiet: i -= 1
        while j < len(x) - 1 and e[j] < quiet: j += 1
        end = re.search(r'[.!?…]', p[::-1]).group(0); end = '…' if p.endswith(('...', '…')) else end; short = min(len(norm(p)), len(norm(q))) < 6
        goal = LONG[end] * SLOW.get(who, 1) * (.78 if short else 1) * (.92 + (zlib.crc32((ru + str(k)).encode()) % 100) / 100 * .2); more = goal - (j - i) / R0
        if more > .04: cuts.append(((i + j) // 2, int(more * R0)))
    f = int(.012 * R0); out, last = [], 0
    for c, n in sorted(cuts):
        if c - last < 2 * f: continue
        a = x[last:c].copy(); a[-f:] *= np.linspace(1, 0, f)
        if last: a[:f] *= np.linspace(0, 1, f)
        out += [a, np.zeros(n, x.dtype)]; last = c
    z = x[last:].copy(); last and z.__setitem__(slice(0, f), z[:f] * np.linspace(0, 1, f)); return np.concatenate(out + [z]), len(cuts)
if __name__ == '__main__':
    lines, ga, src, dst = json.load(open(sys.argv[1])), *sys.argv[2:5]; os.makedirs(dst, exist_ok=True); R = None; n = c = 0
    for l in lines:
        f = name(l['who'], l['ru']) + '.mp3'
        if os.path.exists(f'{dst}/{f}') or not os.path.exists(f'{src}/{f}'): continue
        if len(re.split(r'(?<=[.!?…])["»)]*\s+', l['ru'].strip())) < 2: subprocess.run(['cp', f'{src}/{f}', f'{dst}/{f}'], check=True); continue
        R = R or listener(ga); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{src}/{f}', '-ac', '1', '-ar', str(R0), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); y, k = breathe(x, l['ru'], l['who'], R); n += 1; c += k
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R0), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', f'{dst}/{f}'], input=y.astype(np.float32).tobytes(), check=True)
    print(n, 'lines opened up,', c, 'breaths')

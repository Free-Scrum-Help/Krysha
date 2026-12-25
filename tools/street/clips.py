import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from rb import *; from pack import *
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/k/st/out'
#        name in the game: file, longest seconds, loops
L = dict(idle=('m_idle_neutral_01', 9), idle2=('m_idle_breathe_01', 8), look=('m_idle_look_around_01', 9), shift=('m_idle_neutral_04', 9), cough=('m_idle_cough_01', 9), cold=('m_idle_shake_leg_01', 9), swig=('m_drink_drinking', 9), sway=('m_idle_drunk_01', 9), walk=('m_walk_neutral_01', 0), stroll=('m_walk_cool_01', 0), reel=('m_walk_drunk', 0), run=('m_run_neutral_01', 0), jog=('m_run_slow_01', 0),
  talk=('m_gestic_talk_neutral_01', 9), talk2=('m_gestic_talk_neutral_02', 9), angry=('m_gestic_talk_angry_01', 9), cool=('m_gestic_talk_cool', 9), relaxed=('m_gestic_talk_relaxed_01', 9), sit=('m_sit_chair_idle_neutral_01', 6), wave=('m_wave_01', 0), fidle=('f_idle_neutral_01', 9), fidle2=('f_idle_neutral_03', 9), ftalk=('f_gestic_talk_neutral_01', 9), ftalk2=('f_gestic_talk_neutral_02', 9), fangry=('f_gestic_talk_angry_01', 9), fwalk=('f_walk_neutral_01', 0))
FPS = 15; bones, _ = avatar('Adults/Male_Adult_08'); names = [b['name'] for b in bones]; par = [b['parent'] for b in bones]; keep = [i for i, n in enumerate(names) if not (names.index('Bip01 REye') <= i <= names.index('Bip01 MNose'))]
arr, meta = {}, dict(fps=FPS, bones=[names[i][6:] for i in keep], clips={})
for k, (f, longest) in L.items():
    fast = longest == 0 and k != 'wave'; d = clip(f, names, par, 30 if fast else FPS); q, p = d['q'][:, keep], d['p'].copy(); n = len(q); dur = d['dur']; rate = (n - 1) / dur; speed = 0
    if fast: t = np.linspace(0, 1, n)[:, None]; speed = float(np.linalg.norm((p[-1] - p[0])[[0, 2]]) / dur); p -= t * (p[-1] - p[0])
    m = min(n, int((longest or 99) * rate) + 1)
    for i in range(1, n): s = (q[i] * q[i-1]).sum(-1) < 0; q[i][s] *= -1
    if m < n and longest:   # cut it short and ease the end back into the beginning
        e = int(rate * .8); a = q[:m].copy(); ap = p[:m].copy(); w = np.linspace(0, 1, e)[:, None, None]; w = w * w * (3 - 2 * w); lead = np.repeat(q[:1], e, 0); s = (lead * a[-e:]).sum(-1, keepdims=True) < 0; a[-e:] = a[-e:] * (1 - w) + np.where(s, -lead, lead) * w; ap[-e:] = ap[-e:] * (1 - w[..., 0]) + p[:1] * w[..., 0]; q, p, n, dur = a, ap, m, (m - 1) / rate
    q = q / (np.linalg.norm(q, axis=-1, keepdims=True) + 1e-9); arr[k+'.q'] = np.round(q * 32767).astype(np.int16).reshape(n, -1); arr[k+'.p'] = p.astype(np.float32); meta['clips'][k] = dict(n=n, dur=round(dur, 4), speed=round(speed, 3)); print(k, f, n, round(dur, 2), round(speed, 2), 'hips', np.round(p[:, 1].min(), 3), np.round(p[:, 1].max(), 3))
print(pack(f'{OUT}/moves.bin', meta, arr) // 1024, 'KB')

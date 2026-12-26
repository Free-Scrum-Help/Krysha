"""Car engines, cut from recordings other people made and gave away (sound/CREDITS.md): a Mercedes 190E 2.3-16V on a rolling road, a Mack lorry and a bus.
Makes a few loops at known revs, all as loud as each other; src/sound.js plays the nearest two at once, bent to the revs you're doing.
    python3 tools/sounds/build.py <folder with the recordings, named as below> sound"""
import sys, subprocess, numpy as np
A, OUT = sys.argv[1:3]; R = 24000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{A}/{f}', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def save(name, x):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-sample_fmt', 's16', '-compression_level', '12', f'{OUT}/{name}.flac'], input=x.astype(np.float32).tobytes(), check=True); print(name, round(len(x) / R, 2), 's  peak', round(float(np.abs(x).max()), 2))
def tidy(x):   # no rumble under it, no hiss over it, and an even level from end to end
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); F *= 1 / np.sqrt(1 + (28 / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / 5200) ** 4); x = np.fft.irfft(F, len(x)); n = int(.35 * R); e = np.sqrt(np.convolve(np.pad(x ** 2, n, 'reflect'), np.ones(n) / n, 'same')[n:-n]); return x * (e.mean() / np.maximum(e, e.mean() * .3)) ** .8
def loop(x, period, fade=.09):   # end where it sounds most like the beginning, and cross over there
    n = int(fade * R); best = None; head = x[:n]
    for e in range(int(len(x) * .72), len(x) - n):
        s = x[e:e + n]; c = float(head @ s) / (np.sqrt(float(head @ head) * float(s @ s)) + 1e-9)
        if best is None or c > best[0]: best = (c, e)
    c, e = best; t = np.linspace(0, 1, n); y = x[:e].copy(); k = max(0., min(1., c)); a, b = (1 - t), t; g = 1 / np.sqrt(a * a + b * b + 2 * a * b * k); y[:n] = (x[:n] * b + x[e:e + n] * a) * g; print('   the join matches', round(c, 2), 'after', round(e / period / R, 1), 'turns'); return y
def even(x, rms=.13): x = x * rms / np.sqrt((x ** 2).mean()); m = np.abs(x).max(); return np.tanh(x * 1.0 / .9) * .9 if m > .9 else x
p = load('inline4.flac'); cut = lambda x, a, n: x[int(a * R):int((a + n) * R)]
for name, x, rpm in (('idle', load('inline4_idle.flac')[int(.3 * R):int(6.8 * R)], 1000), ('pull', cut(p, 11.56, 4.36), 2500), ('coast', cut(p, 17.36, 3.56), 2500), ('high', cut(p, 15.96, 1.37), 6500), ('lorry', cut(load('diesel_idle.flac'), .3, 7), 700)):
    save(name, even(loop(tidy(x), 120 / rpm)))
save('haul', even(loop(tidy(load('bus.ogg')), 120 / 1200)))   # a lorry or a bus pulling
road = load('road.flac'); save('road', even(loop(road[:int(5 * R)], 1, .5))); save('squeal', even(loop(load('squeal.flac'), 1, .3), .1))
# One-offs: start at the start, die away at the end
for name, n, rms in (('start', 2.3, .10), ('crash', 3, .13), ('bump1', 1.5, .11), ('glass1', 1.8, .1), ('glass2', 1.7, .1), ('shot1', 1.4, .14), ('shot2', 1.4, .14)):
    x = load(name + '.flac'); e = np.abs(x); x = x[max(0, int(np.argmax(e > e.max() * .06)) - 60):][:int(n * R)]; k = int(len(x) * .3); x[-k:] *= np.linspace(1, 0, k) ** 2; m = np.abs(x).max(); save(name, x * min(.92 / m, rms / np.sqrt((x[:int(.5 * R)] ** 2).mean())))

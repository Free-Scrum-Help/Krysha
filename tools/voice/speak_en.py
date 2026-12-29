"""Records the English voices, for the same people as the Russian ones.
Each person starts as their own mixture of Supertonic's invented voices (the table in speak.py), saying a few sentences calmly, angrily and quietly.
Pocket TTS listens to that, and then acts every line as that person. Each take's played to a speech recogniser, and measured for how much it still sounds
like them and how natural it is, and it's done again if it isn't good enough.
   node tools/voice/lines.mjs lines-en.json en
   python tools/voice/speak_en.py lines-en.json <supertonic folder> <pocket folder> <english recogniser> <speaker model>.onnx <the takes> [accent] [who,who] [pack,pack]
Needs what speak.py needs, and onnxruntime and num2words. If utmos.py's somewhere on the path, it's used to choose between takes."""
import functools, hashlib, json, os, re, subprocess, sys, time
from unicodedata import normalize
import numpy as np, onnxruntime as ort, parselmouth, sherpa_onnx as so, soundfile as sf
from scipy.signal import resample_poly
from num2words import num2words
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import speak; from speak import V, parts, bell
from same import person
RATE = 24000
# How to say the names. English readers get these wrong if they're left as they are.
SAY = [(r'\bLyokha', 'Lyoha'), (r'\bKrysha\b', 'Kreesha'), (r'\bkrysha\b', 'kreesha'), (r'\bShchit\b', 'Shcheet'), (r'\bBumer', 'Boomer'), (r'\bGUM\b', 'Goom'), (r'\bGia\b', 'Ghia'), (r'\bGenka\b', 'Ghenka'), (r'\bGennady\b', 'Ghennady'), (r'\bPalych\b', 'Pahlich'), (r'\bShurup\b', 'Shoo-roop'),
       (r'\bGrachyov\b', 'Grachoff'), (r'\bDyomin', 'Dyomin'), (r'\bLebedev\b', 'Lebedeff'), (r'\bOrlov\b', 'Orloff'), (r'\bPetrov\b', 'Petroff'), (r'\bRyabov\b', 'Ryaboff'), (r'\bStroev\b', 'Stroyeff'), (r'\bVitya\b', 'Veetya'), (r'\bMisha\b', 'Meesha'), (r'\bSklif\b', 'Skleef'), (r'\bKopeyka\b', 'Kopayka'), (r'\bShestisoty\b', 'Shesti-soty'),
       (r'\bGrisha\b', 'Greesha'), (r'\b([Mm])ilitsiya\b', r'\1ilitsia'), (r'\bSeryozha\b', 'Seryozha'), (r'\bRyzhy\b', 'Reezhy'), (r'\bNyura\b', 'Nyoora'), (r'\bLida\b', 'Leeda'), (r'\bPyotr\b', 'Pyotr'), (r'\bIlyich\b', 'Ilyeech'), (r'\bTyumen\b', 'Tyoomen'), (r'\bTula\b', 'Toola'), (r'\bFyodor\b', 'Fyodor'), (r'\bGusev\b', 'Goosseff'),
       (r'\bN\. Dyomin', 'N Dyomin'), (r'“?Dyomin, K\. N\.', 'Dyomin, K N.'), (r'Dyomin, N\.', 'Dyomin, N.'), (r'\bA\.K\.', 'A K.'), (r'\b([Rr])oom 412', r'\1oom four twelve'), (r'23:56', 'Twenty-three fifty-six'), (r'Diskoteka 128', 'Diskoteka one two eight'), (r'six-P-three-S', 'six P three S'), (r'\bBMW\b', 'B M W'), (r'\bX-ray\b', 'X-ray'),
       (r'\bHOT\b', 'hot'), (r'\bHIS\b', 'his'), (r'\bEr\b', 'Er'), (r'\bSh\b\.?', 'Shh'), (r'\bMr\b', 'Mister')]
def spoken(t):
    for a, b in SAY: t = re.sub(a, b, t)
    t = t.replace('…', '...').translate(str.maketrans({'’': "'", '‘': "'", '“': '', '”': '', '—': ',', '–': ','})); return re.sub(r'\s+', ' ', t).strip()
# What they say so that Pocket can hear who they are
WHOAMI = dict(calm="Look, I don't know who told you that. I was at home. I had my dinner, I fed the cat, and I went to bed. What would I want with a bus?",
              loud="No! I told you, no! Get away from the door! Do you hear me? I'm not asking you, I'm telling you! Get out, all of you! Now!",
              soft="I don't know. I sat there for a while. It was very quiet. I thought about ringing you, and then I thought, no. Let him sleep.")
def pitch(x, r=16000):
    f = parselmouth.Sound(x.astype(np.float64), r).to_pitch_ac(time_step=.01, pitch_floor=60, pitch_ceiling=480).selected_array['frequency'] if len(x) > r * .06 else np.zeros(1); f = f[f > 0]; return float(np.median(f)) if len(f) > 4 else 0.0
def mood(t): n = max(1, len(re.findall(r'[.!?…]+', t))); return 'loud' if t.count('!') / n >= .5 else 'soft' if '…' in t else 'calm'
class Super:   # Supertonic, run directly, so that it can be told which accent to have
    def __init__(s, d):
        o = ort.SessionOptions(); o.intra_op_num_threads = 2; s.N = {k: ort.InferenceSession(f'{d}/{k}.int8.onnx', o, providers=['CPUExecutionProvider']) for k in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder')}
        s.ix = np.fromfile(f'{d}/unicode_indexer.bin', np.int32); c = json.load(open(f'{d}/tts.json')); s.rate = c['ae']['sample_rate']; k = c['ttl']['chunk_compress_factor']; s.hop, s.dim = c['ae']['base_chunk_size'] * k, c['ttl']['latent_dim'] * k
        b = open(f'{d}/voice.bin', 'rb').read(); n = np.frombuffer(b[:48], np.int64); k = int(n[:3].prod()); x = np.frombuffer(b[48:], np.float32); s.A, s.B = x[:k].reshape(n[:3]), x[k:].reshape(n[3:])
    def say(s, t, mix, speed, accent, seed=0, steps=20):
        t = f'<{accent}>{normalize("NFKD", t)}</{accent}>'; ids = np.array([[s.ix[ord(c)] for c in t]], np.int64); m = np.ones((1, 1, ids.shape[1]), np.float32); a, b = (sum(w * X[i] for i, w in mix.items())[None].astype(np.float32) for X in (s.A, s.B))
        d = float(s.N['duration_predictor'].run(None, {'text_ids': ids, 'style_dp': b, 'text_mask': m})[0].max()) / speed; e = s.N['text_encoder'].run(None, {'text_ids': ids, 'style_ttl': a, 'text_mask': m})[0]
        L = int(np.ceil(d * s.rate / s.hop)); x = np.random.default_rng(seed).standard_normal((1, s.dim, L)).astype(np.float32); lm = np.ones((1, 1, L), np.float32)
        for i in range(steps): x = s.N['vector_estimator'].run(None, {'noisy_latent': x, 'text_emb': e, 'style_ttl': a, 'text_mask': m, 'latent_mask': lm, 'current_step': np.array([i], np.float32), 'total_step': np.array([steps], np.float32)})[0]
        return s.N['vocoder'].run(None, {'latent': x})[0].reshape(-1)[:int(d * s.rate)].astype(np.float32)
def pocket(d):
    f = lambda n: next(p for p in (f'{d}/{n}.onnx', f'{d}/{n}.int8.onnx') if os.path.exists(p))
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(pocket=so.OfflineTtsPocketModelConfig(lm_flow=f('lm_flow'), lm_main=f('lm_main'), encoder=f('encoder'), decoder=f('decoder'), text_conditioner=f('text_conditioner'), vocab_json=f'{d}/vocab.json', token_scores_json=f'{d}/token_scores.json'), num_threads=2)))
def listener(d): f = lambda n: next(f'{d}/{q}' for q in sorted(os.listdir(d)) if q.startswith(n) and q.endswith(('.onnx', '.txt'))); return so.OfflineRecognizer.from_transducer(encoder=f('encoder'), decoder=f('decoder'), joiner=f('joiner'), tokens=f('tokens'), num_threads=2, model_type='nemo_transducer')
LATER = ('radio', 'mic', 'drunk')   # what's done to the sound afterwards, not part of the person
class Cast:
    def __init__(s, st, po, asr, spk, keep, accent):
        s.S, s.P, s.R, s.M, s.keep, s.accent = Super(st), pocket(po), listener(asr), so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=spk, num_threads=2)), keep, accent; os.makedirs(f'{keep}/who', exist_ok=True); s.known = {}
        try: import utmos; s.nice = utmos.score
        except ImportError: s.nice = None
    def who(s, w, m):   # one of their three samples, made the first time it's wanted
        if (w, m) in s.known: return s.known[w, m]
        v = V[w]; mix = v['mix'] if isinstance(v, dict) else {v[0]: 1}; big = v['big'] if isinstance(v, dict) else v[1]; fast = v['fast'] if isinstance(v, dict) else v[2]; tag = hashlib.sha1(f'{v}{WHOAMI[m]}{s.accent}'.encode()).hexdigest()[:10]; f = f'{s.keep}/who/{w}-{m}-{tag}.wav'
        if not os.path.exists(f):
            x = s.S.say(WHOAMI[m], mix, fast * {'calm': 1, 'loud': 1.06, 'soft': .94}[m] / big, s.accent); q = {k: a for k, a in v.items() if k not in LATER} if isinstance(v, dict) else v; old = V[w]; V[w] = q; speak.SEAT.setdefault(w, 0)
            try: x = speak.finish(x, s.S.rate, w, {'calm': 'a.', 'loud': 'a!', 'soft': 'a…'}[m])
            finally: V[w] = old
            sf.write(f, resample_poly(x, RATE, s.S.rate).astype(np.float32), RATE)
        x = sf.read(f, dtype='float32')[0]; g = f[:-4] + '.npz'
        if not os.path.exists(g):   # Pocket's idea of somebody isn't quite the sample's, but it's always the same one, so that's what every take's measured against
            Z = [resample_poly(edges(s.act(WHOAMI[m], x, 100 + n, .5)), 2, 3).astype(np.float32) for n in range(3)]; e = np.sum([person(z, s.M) for z in Z], 0); np.savez(g, him=e / np.linalg.norm(e), hz=np.median([pitch(z) for z in Z]))
        q = np.load(g); s.known[w, m] = (x, q['him'], float(q['hz'])); return s.known[w, m]
    def act(s, t, x, seed, temp):
        g = so.GenerationConfig(); g.reference_audio = x; g.reference_sample_rate = RATE; g.num_steps = 2; g.extra = {'temperature': str(temp), 'seed': str(seed), 'max_reference_audio_len': '14'}; a = s.P.generate(t, g); return np.array(a.samples, np.float32)
    def hear(s, x):   # what it says, and when each bit of it starts
        y = resample_poly(x, 2, 3).astype(np.float32); q = s.R.create_stream(); q.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), y, np.zeros(8000, np.float32)])); s.R.decode_stream(q); r = q.result; return r.text.strip(), [(a, b - .3) for a, b in zip(r.tokens, r.timestamps)]
# ── Were those the words? ── Names are let through however they're heard, and so are two ways of writing the same sound.
SAME = [('tonnes', 'tons'), ('tonne', 'ton'), ('ok', 'okay'), ('mister', 'mr'), ('goodbye', 'bye'), ('metres', 'meters'), ('kilometres', 'kilometers'), ('centre', 'center'), ('colour', 'color'), ('grey', 'gray'), ('storeys', 'stories'), ('storey', 'story'), ('pyjamas', 'pajamas'), ('shh', 'sh'), ('theatre', 'theater'), ('programme', 'program'), ('cheque', 'check'), ('kerb', 'curb'), ('tyre', 'tire'), ('tyres', 'tires'), ('neighbour', 'neighbor'), ('neighbours', 'neighbors'), ('licence', 'license'), ('grandad', 'granddad'), ('goalie', 'goaly'), ('alright', 'all right')]
FLAT = {b: a for a, b in SAME if ' ' not in b}
def words(t, heard=False):
    t = t.lower().replace('’', "'").replace('all right', 'alright').replace('-', ' ').replace('per cent', '%').replace('percent', '%').replace('%', ' percent ').replace('$', ' dollars '); t = re.sub(r'(\d),(\d)', r'\1\2', t); return [FLAT.get(w, w) for w in re.findall(r"[a-z0-9']+", t)]
def number(w):   # every way of saying it
    n = int(re.sub(r'\D', '', w) or 0); o = {num2words(n), num2words(n).replace(' and ', ' '), num2words(n, to='ordinal')}
    if 1100 <= n < 2100: o.add(num2words(n, to='year'))
    if 100 <= n < 1000: o |= {f'{num2words(n // 100)} {num2words(n % 100)}', ' '.join(num2words(int(c)) for c in str(n))}
    return [re.findall(r'[a-z]+', q.replace('-', ' ')) for q in o]
def close(a, b): import difflib; return a == b or (len(a) > 3 and len(b) > 3 and difflib.SequenceMatcher(None, a, b).ratio() > .8 and ("n't" in a) == ("n't" in b))
def names(t):   # the words that are somebody or somewhere, so nobody can say how they're spelt
    o = set()
    for s in re.split(r'(?<=[.!?…:])\s+', t):
        for i, w in enumerate(re.findall(r"[A-Za-z']+", s.replace('’', "'"))):
            if w[0].isupper() and (i or w.lower() not in PLAIN) and not re.match(r"I('|$)", w): o.add(re.sub(r"'s$", '', w.lower()))
    return o - ORDINARY
ORDINARY = set('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december dad mum gran grandad uncle aunt god christ father mother president minister prime general colonel captain judge doctor number five four three red square street bridge park station stations bank ring road roof common gates garden saviour german germany english french italian italy american americans america europe european russian union soviet party committee control people chamber centre bull butcher major student brothers silence'.split())
PLAIN = set()
def missed(want, got, free):   # how many words are wrong, missing or extra
    a, b = words(want), words(got); w = []
    for q in b: w.append(q)
    n, m = len(a), len(w); D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(m + 1):
            if not i: D[i][j] = j; continue
            f = a[i - 1] in free or re.sub(r"'s$", '', a[i - 1]) in free; c = [D[i - 1][j] + (1 if not f else .9)]
            if j:
                c += [D[i][j - 1] + 1, D[i - 1][j - 1] + (0 if f or close(a[i - 1], w[j - 1]) else .3 if {a[i - 1], w[j - 1]} == {'a', 'the'} else 1)]
                if f:
                    for k in range(2, 5):
                        if j >= k: c.append(D[i - 1][j - k])
                if f and i > 1 and (a[i - 2] in free): c.append(D[i - 2][j - 1])
                if re.search(r'\d', w[j - 1]):
                    for q in number(w[j - 1]):
                        for r in (q, [z for z in q if z != 'and']):
                            if i >= len(r) and [z for z in a[i - len(r):i]] == r: c.append(D[i - len(r)][j - 1])
                if a[i - 1] and i > 1 and a[i - 2] + a[i - 1] == w[j - 1]: c.append(D[i - 2][j - 1])
                if j > 1 and w[j - 2] + w[j - 1] == a[i - 1]: c.append(D[i - 1][j - 2])
            D[i][j] = min(c)
    return D[n][m]
def edges(x, r=RATE, lead=.03, tail=.1):
    w = int(r * .02); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same')); on = np.where(e > max(e.max() * .025, 1.5e-3))[0]
    return x[max(0, on[0] - int(r * lead)): on[-1] + int(r * tail)] if len(on) else x
def cut(x, marks, words_before):   # the quiet place just before the word that starts here
    k, seen = None, 0
    for t, at in marks:
        if t.startswith((' ', '▁')) or t[:1] == ' ':
            seen += 1
            if seen == words_before + 1: k = at; break
    if k is None: return None
    a, b = int(max(0, k - .55) * RATE), int((k + .06) * RATE); w = int(.03 * RATE); e = np.convolve(x * x, np.ones(w) / w, 'same')[a:b]
    if not len(e) or np.sqrt(e.min()) > .02: return None
    return x[a + int(np.argmin(e)):]
def finish(x, who, m):   # levels, and whatever they're talking through
    v = V[who]; fx = v if isinstance(v, dict) else {}; x = edges(x); t = np.arange(len(x)) / RATE
    from scipy.signal import butter, sosfilt
    if 'drunk' in fx: d = RATE * .005 * np.sin(2 * np.pi * .55 * t) * np.sin(2 * np.pi * .23 * t + 1); x = np.interp(np.arange(len(x)) + d, np.arange(len(x)), x)
    if 'mic' in fx: x = bell(bell(x, RATE, 160, .8, 3), RATE, 3000, .9, 4)
    if 'radio' in fx: x = sosfilt(butter(4, [420, 3200], 'band', fs=RATE, output='sos'), x)
    x = sosfilt(butter(2, 65, 'high', fs=RATE, output='sos'), x); e = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); x = x * (.13 * {'calm': 1, 'loud': 1.32, 'soft': .8}[m] / np.sqrt((e[e > e.max() * .15] ** 2).mean()))
    a = np.abs(x); x = np.where(a > .7, np.sign(x) * (.7 + .27 * np.tanh((a - .7) / .27)), x); n = int(RATE * .01); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x.astype(np.float32)
# The very beginning's what goes wrong most, and a word or two by itself comes out badly, so they say something else first, and that's cut off
BEFORE = dict(calm="Well, now you know. ", loud="Stop right there! ", soft="I don't know. ")
def record(C, who, en, tries=7):
    t, m = spoken(en), mood(en); x, me, note = C.who(who, m); _, him, _ = C.who(who, 'calm'); free = names(t); short = len(t.split()) < 5; best = None
    for n in range(tries):
        pre = BEFORE[m] if (n < tries - 2 if short else n % 2) else ''; y = C.act(pre + t, x, 11 * n + len(t), (.5, .5, .35, .6, .5, .7, .4)[n % 7])
        if pre:
            _, marks = C.hear(y); y = cut(y, marks, len(pre.split()))
            if y is None or len(y) < .15 * RATE: continue
        y = edges(y); got, _ = C.hear(y); off = missed(t, got, free); z = resample_poly(y, 2, 3).astype(np.float32); secs = len(y) / RATE; h = pitch(z) or note
        like = max(float(me @ person(z, C.M)), float(him @ person(z, C.M))) if secs > .5 else .5; pace = len(re.sub(r'\W', '', t)) / max(.2, secs); nice = C.nice(z) if C.nice and secs > .4 else 3.8
        far = max(0, abs(np.log2(h / note)) - (.5 if m == 'loud' else .33)); need = .5 if secs > 2.5 else .4 if secs > 1.2 else .25
        bad = off * 2 + max(0, need - like) * 6 + far * 3 + max(0, 3.7 - nice) * 1.2 + max(0, pace - 21) * .3 + max(0, 5 - pace) * .4; q = dict(off=off, like=round(like, 2), hz=round(h), nice=round(nice, 2), pace=round(pace, 1), secs=round(secs, 2), heard=got, tries=n + 1)
        if best is None or bad < best[0]: best = (bad, y, q)
        if bad < .12: break
    if best is None: y = edges(C.act(t, x, 5, .7)); best = (9, y, dict(off=9, heard=C.hear(y)[0], tries=tries))
    return finish(best[1], who, m), dict(best[2], bad=round(best[0], 2))
name = lambda who, en, accent: hashlib.sha1(f'{who}|{spoken(en)}|{V[who]}|{accent}|1'.encode()).hexdigest()[:16]
def save(x, f): sf.write(f + '.wav', x, RATE); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', f + '.mp3'], check=True); os.remove(f + '.wav')
def learn(lines):   # words that aren't names just because they start a sentence
    for l in lines: PLAIN.update(w.lower() for w in re.findall(r"(?<=[a-z,] )[a-z']+", spoken(l['en'])))
if __name__ == '__main__':
    lines, (st, po, asr, spk, keep) = json.load(open(sys.argv[1])), sys.argv[2:7]; accent = sys.argv[7] if len(sys.argv) > 7 else 'ru'; learn(lines); os.makedirs(keep, exist_ok=True)
    only, packs = (set(filter(None, (sys.argv[i] if len(sys.argv) > i else '').split(','))) for i in (8, 9)); todo = [l for l in lines if (not only or l['who'] in only) and (not packs or l['pack'] in packs) and not os.path.exists(f"{keep}/{name(l['who'], l['en'], accent)}.mp3")]
    todo.sort(key=lambda l: l['who']); print(len(todo), 'to record', flush=True); C = Cast(st, po, asr, spk, keep, accent) if todo else None; log = open(f'{keep}/log.txt', 'a'); t0 = time.time(); poor = done = 0
    for i, l in enumerate(todo):
        x, q = record(C, l['who'], l['en']); save(x, f"{keep}/{name(l['who'], l['en'], accent)}"); poor += q['bad'] > .6; done += q.get('secs', 0); log.write(json.dumps({'who': l['who'], 'pack': l['pack'], 'en': l['en'], 'file': name(l['who'], l['en'], accent), **q}, ensure_ascii=False) + '\n'); log.flush()
        if i % 25 == 24: print(i + 1, f'{time.time() - t0:.0f}s for {done:.0f}s', poor, 'poor', flush=True)
    print('done', len(todo), f'{time.time() - t0:.0f}s for {done:.0f}s', poor, 'poor', flush=True)

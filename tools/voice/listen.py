"""Listens to recordings before they go in: are the words right, is each person one person all the way through, and do they talk at a normal speed?
   node tools/voice/lines.mjs lines.json
   python tools/voice/listen.py lines.json <voice folder> <gigaam folder> <speaker model>.onnx [the start of a pack's name, such as m-] [only this character]
It can't hear acting, or a word stressed in the wrong place. Somebody who speaks Russian has to do that. The speaker model is 3dspeaker_speech_campplus_sv_en_voxceleb_16k.onnx,
under speaker-recongition-models (it's spelt like that) in the sherpa-onnx releases."""
import itertools, json, os, re, struct, subprocess, sys
import numpy as np, sherpa_onnx as so
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LIKE, SLOW, TWINS = 0.55, 8.5, 0.86   # how alike one person's lines must be, letters a second, and how alike two people may be
def key(who, ru):
    h, d, s = 2166136261, '0123456789abcdefghijklmnopqrstuvwxyz', ''
    for b in f'{who}|{ru}'.encode(): h = ((h ^ b) * 16777619) & 0xffffffff
    while h: s = d[h % 36] + s; h //= 36
    return s or '0'
def pack(f): b = open(f, 'rb').read(); n = struct.unpack_from('<I', b)[0]; return {k: b[4 + n + a:4 + n + a + z] for k, (a, z) in json.loads(b[4:4 + n]).items()}
def sound(mp3): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], input=mp3, capture_output=True, check=True).stdout, np.float32)
def listener(d):
    d = d.rstrip('/') + '/'
    if os.path.exists(d + 'model.int8.onnx'): return so.OfflineRecognizer.from_nemo_ctc(model=d + 'model.int8.onnx', tokens=d + 'tokens.txt', num_threads=2)
    return so.OfflineRecognizer.from_transducer(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.onnx', joiner=d + 'joiner.onnx', tokens=d + 'tokens.txt', num_threads=2, model_type='nemo_transducer', feature_dim=64)
# ё goes missing in one of the two recognisers, so it doesn't count
plain = lambda t: re.sub(r'[^а-я]', '', t.lower().replace('ё', '').replace('е', ''))
def wrong(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1] / max(1, len(a))
if __name__ == '__main__':
    lines, folder, ears, who_model = json.load(open(sys.argv[1])), sys.argv[2], listener(sys.argv[3]), so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=sys.argv[4], num_threads=2))
    start, only = (sys.argv + ['', ''])[5], (sys.argv + ['', ''])[6]; packs, people, words, bad = {}, {}, 0, 0
    def face(x): s = who_model.create_stream(); s.accept_waveform(16000, x); s.input_finished(); e = np.array(who_model.compute(s)); return e / np.linalg.norm(e)
    def one(v): v = np.sum(v, 0); return v / np.linalg.norm(v)
    for l in lines:
        if not l['pack'].startswith(start) or (only and l['who'] != only): continue
        p = packs.setdefault(l['pack'], None) or packs.__setitem__(l['pack'], pack(f"{folder}/{l['pack']}.bin")) or packs[l['pack']]; b = p.get(key(l['who'], l['ru']))
        if b is None: print('Nothing recorded:', l['pack'], l['who'], l['ru']); bad += 1; continue
        x = sound(b); s = ears.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), x, np.zeros(4800, np.float32)])); ears.decode_stream(s); t, w = s.result.text, 0
        w = wrong(plain(l['ru']), plain(t)); people.setdefault(l['who'], []).append((l, x, face(x))); words += 1
        if w > 0.12: print(f"Words, {l['pack']}, {l['who']}: {l['ru']}\n    heard: {t}"); bad += 1
    print()
    for who, L in sorted(people.items(), key=lambda i: -len(i[1])):
        long = [(l, x, f) for l, x, f in L if len(x) >= 32000]; pace = sum(len(l['ru']) for l, _, _ in L) / sum(len(x) / 16000 for _, x, _ in L); note = '   slow' if pace < SLOW else ''; odd = []
        if len(long) > 2:
            for i, (l, x, f) in enumerate(long):
                a = float(f @ one([g for j, (_, _, g) in enumerate(long) if j != i]))
                if a < LIKE: odd.append((a, l))
            alike = np.mean([a @ b for (_, _, a), (_, _, b) in itertools.combinations(long, 2)]); print(f"{who}: {len(L)} lines, {pace:.1f} letters a second, {alike:.2f} like themselves{note}{', NOT ONE PERSON' if alike < LIKE else ''}")
        else: print(f"{who}: {len(L)} lines, {pace:.1f} letters a second{note}")
        for a, l in sorted(odd, key=lambda o: o[0])[:12]: print(f"    {a:.2f}, somebody else? {l['pack']}: {l['ru']}"); bad += 1
    whole = {w: one([f for _, _, f in L]) for w, L in people.items() if len(L) > 2}
    for a, b in itertools.combinations(whole, 2):
        if whole[a] @ whole[b] > TWINS: print(f"{a} and {b} sound like the same person ({whole[a] @ whole[b]:.2f})")
    print(f"\n{words} lines, {bad} to listen to again.")

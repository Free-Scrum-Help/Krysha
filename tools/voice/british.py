"""Who sounds like what in English. They're British. Most of them start as a speaker from the VCTK corpus, which was recorded so that voices could be made from it
(`p256+p226` is halfway between two of them), and a few as one of Kokoro's British voices. Then they're made bigger or smaller, older or rougher.
Not everything that's called British stays British once Pocket acts it, so these were picked by measuring: no American r's, clear, and nobody like anybody they share a scene with.
`big`: smaller than 1 is a bigger, deeper person. Kostya was chosen by ear, so leave him alone, and don't give his voice to anybody else."""
import functools, json, os, tempfile
import numpy as np
from fractions import Fraction
from scipy.signal import resample_poly
def P(voice, big=1, fast=1, **more): return dict(voice=voice, big=big, fast=fast, **more)
KOKORO = dict(alice=20, emma=21, isabella=22, lily=23, daniel=24, fable=25, george=26, lewis=27)
V = {
    'me': P('lewis'),
    # The first town
    'lyokha': P('p243', 0.92, fast=1.06), 'mum': P('emma', 1.0, f=1), 'zina': P('p268', 0.85, f=1), 'tolik': P('p256', 0.85), 'sanya': P('p258', 1.0), 'shurup': P('daniel', 1.042, fast=1.1),
    'dima': P('p273', 1.035), 'sveta': P('p233', 1.07, f=1), 'palych': P('p256+p226', 1.0, rough=0.07), 'kastet': P('p226', 1.08, fast=1.05, rough=0.13), 'director': P('p259', 0.92), 'captain': P('p243+p259', 0.9),
    'foreman': P('p274', 0.952, rough=0.08), 'mason': P('p274+p259', 0.9, fast=0.95, old=1, rough=0.07), 'teacher': P('p259', 1.0), 'changer': P('p273+p258', 1.0, fast=1.1),
    'lena': P('isabella', 1.07, f=1, fast=1.08), 'vera': P('isabella', 0.85, f=1, fast=0.95, old=1), 'klava': P('alice', 0.85, f=1, fast=0.95, old=1), 'nina': P('p231', 1.0, f=1),
    'genka': P('daniel', 1.08, fast=1.15, nose=1), 'gia': P('p226+p274', 0.9), 'slava': P('p274', 0.92, fast=1.05), 'rimma': P('p250', 0.85, f=1), 'raisa': P('emma', 0.85, f=1, fast=1.06),
    'semyonych': P('p258+p278', 0.9, fast=0.95, old=1), 'edik': P('p273+p258', 1.035, fast=1.12), 'lyuda': P('alice', 0.92, f=1, fast=1.06), 'doctor': P('p244', 1.0, f=1, fast=1.06),
    'vovka': P('george', 1.18, fast=1.08), 'pasha': P('p258', 0.92), 'misha': P('p258', 0.952, fast=0.95), 'tyoma': P('p226', 1.118, fast=1.05), 'ryzhy': P('p273', 1.0, fast=1.1), 'marat': P('p243', 0.952),
    'inga': P('isabella', 1.0, f=1), 'valentin': P('p243+p259', 0.965), 'katya': P('p268', 0.92, f=1, near=1), 'tamara': P('p231+p257', 1.0, f=1), 'boris': P('p256+p278', 0.931, rough=0.07),
    'zhora': P('p256', 0.88, rough=0.1), 'diktor': P('p226+p274', 1.035, mic=1), 'vova': P('p226+p274', 0.931, fast=1.04, rough=0.08, mic=1), 'kristina': P('alice', 1.0, f=1, fast=1.12, mic=1),
    'gosha': P('p259', 1.035, fast=1.06, mic=1),
    # People in the street, in either town
    'clerk': P('p243', 1.08), 'man': P('p226+p274', 1.0, fast=1.05), 'woman': P('p231', 1.07, f=1, fast=1.05), 'lad': P('p273', 0.92, fast=1.1), 'worker': P('p256', 1.08, fast=1.04, rough=0.07),
    'rival': P('p274', 1.08, fast=1.05, rough=0.1), 'babushka': P('emma', 0.92, f=1, fast=0.95, old=1), 'girl': P('alice', 1.07, f=1, fast=1.06), 'guard': P('p256+p278', 0.9),
    'drunk': P('p258', 1.035, fast=0.9, rough=0.08, drunk=1), 'militsiya': P('p226', 1.035, fast=1.05), 'radio': P('p268', 1.0, f=1, fast=1.04, radio=1),
    # Moscow
    'lavrova': P('p231', 0.92, f=1, fast=0.96), 'arsen': P('p226', 1.0, fast=1.08), 'grachyov': P('p274', 1.0, fast=0.95), 'zhenya': P('lily', 1.07, f=1, fast=1.08), 'tanya': P('p250', 1.0, f=1, fast=1.08),
    'lebedev': P('p274+p259', 1.0), 'judge': P('p244', 0.85, f=1, fast=0.98), 'rudakov': P('p256', 1.118, rough=0.08), 'nyura': P('p231+p257', 0.9, f=1, fast=1.02, old=1), 'rosa': P('emma', 1.07, f=1, old=1),
    'belova': P('isabella', 0.92, f=1, fast=1.08), 'pilyugin': P('p273', 0.952, fast=1.06, old=1), 'senka': P('daniel', 1.118, fast=1.1), 'orlov': P('p243+p259', 1.0, fast=1.05), 'karelin': P('p259', 0.952),
    'five': P('p259', 0.952, radio=1), 'masha': P('p257', 1.07, f=1, young=1.16), 'potapov': P('p274', 1.035, nose=1), 'engineer': P('p274+p259', 1.035, old=1), 'keeper': P('p243+p259', 0.931),
    'stroev': P('p243', 1.118, fast=1.06), 'host': P('p276', 1.07, f=1), 'double': P('p243+p259', 1.035, fast=1.06), 'yegorych': P('p258+p278', 0.931, fast=0.95, old=1, rough=0.08),
    'inspector': P('p273+p258', 0.931), 'alina': P('p233+p257', 1.0, f=1), 'operator': P('p231', 0.85, f=1, fast=0.96, old=1), 'typist': P('p244', 1.07, f=1), 'porter': P('p256+p226', 1.035, old=1),
    'lyova': P('p273+p258', 0.9), 'rinat': P('p274+p259', 0.931, fast=0.96), 'elvira': P('p233+p231', 1.0, f=1), 'zhanna': P('p257', 1.0, f=1, fast=1.08), 'sanych': P('p274', 1.118, fast=0.95, old=1),
    'lydia': P('p231', 1.035, f=1, fast=0.94, old=1), 'galya': P('emma', 1.035, f=1), 'grisha': P('p256+p226', 0.931), 'valya': P('isabella', 0.952, f=1, fast=1.06), 'valet': P('p274+p259', 0.965, fast=1.14),
    'ferrari': P('p273', 0.888, fast=1.12), 'kuzmich': P('p256+p226', 0.9, fast=0.96, old=1, rough=0.08),
}
class British:
    """The voices as they come, before anybody acts. `d` is the Kokoro folder and the VCTK one (vits-piper-en_GB-vctk-medium), with a comma between them"""
    rate = 24000
    def __init__(s, d): s.kok, s.vctk = d.split(',')
    @functools.cached_property
    def K(s):
        import sherpa_onnx as so; k = s.kok; return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=f'{k}/model.onnx', voices=f'{k}/voices.bin', tokens=f'{k}/tokens.txt', data_dir=f'{k}/espeak-ng-data', dict_dir=f'{k}/dict', lexicon=f'{k}/lexicon-gb-en.txt', lang='en-gb'), num_threads=2)))
    @functools.cached_property
    def T(s):   # the speakers, and then the ones that are halfway between two
        import onnx; from onnx import numpy_helper; from piper import PiperVoice
        f = f'{s.vctk}/en_GB-vctk-medium.onnx'; s.seat = json.load(open(f + '.json'))['speaker_id_map']; g = onnx.load(f); t = next(i for i in g.graph.initializer if list(i.dims)[:1] == [109]); e = numpy_helper.to_array(t); more = sorted({v['voice'] for v in V.values() if '+' in v['voice']})
        for i, p in enumerate(more): a, b = p.split('+'); e = np.concatenate([e, (e[s.seat[a]] + e[s.seat[b]])[None] / 2]); s.seat[p] = 109 + i
        t.CopyFrom(numpy_helper.from_array(e.astype(np.float32), t.name)); q = tempfile.mktemp(suffix='.onnx'); onnx.save(g, q); v = PiperVoice.load(q, f + '.json'); os.remove(q); return v
    def say(s, t, who, pace):
        v = V[who]; big = v['big']; pace = pace * v['fast'] / big
        if v['voice'] in KOKORO: x = np.array(s.K.generate(t, sid=KOKORO[v['voice']], speed=pace).samples, np.float32)
        else: from piper import SynthesisConfig; T = s.T; x = np.concatenate([q.audio_float_array for q in T.synthesize(t, SynthesisConfig(speaker_id=s.seat[v['voice']], length_scale=1 / pace, noise_scale=.6, noise_w_scale=.7))]); x = resample_poly(x, 160, 147)
        if big != 1: f = Fraction(1 / big).limit_denominator(60); x = resample_poly(x, f.numerator, f.denominator)
        return x.astype(np.float32)

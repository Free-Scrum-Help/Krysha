"""Records the Russian voices. Every line is made by Supertonic 3, played to a speech recogniser to check the words
came out right, and done again if they didn't. Only lines that are new or have changed get recorded.
   node tools/voice/lines.mjs lines.json
   python tools/voice/speak.py lines.json <supertonic folder> <gigaam folder> <somewhere to keep the takes>
   python tools/voice/breathe.py lines.json <gigaam folder> <the takes> <the takes, with pauses>
   python tools/voice/pack.py  lines.json <the takes, with pauses>
"""
import hashlib, json, os, re, subprocess, sys, time
import numpy as np, sherpa_onnx as so, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from fractions import Fraction
# Who sounds like what: which of the ten voices (0-4 women, 5-9 men), how much bigger or smaller than it, how fast they talk, and what else
V = {
    'me': (8, 0.97, 1.03), 'lyokha': (5, 1.0, 1.1), 'tolik': (6, 0.93, 0.9), 'sanya': (9, 1.11, 1.0), 'shurup': (5, 1.13, 1.16), 'palych': (9, 0.94, 0.9), 'kastet': (6, 1.06, 1.06),
    'captain': (7, 0.98, 1.0), 'director': (7, 1.07, 1.04), 'foreman': (6, 1.0, 0.94), 'teacher': (8, 0.9, 0.93), 'mason': (9, 0.98, 0.88), 'gia': (5, 0.88, 0.97), 'genka': (8, 1.1, 1.17),
    'misha': (9, 1.05, 0.84), 'vovka': (8, 1.17, 1.12), 'slava': (6, 0.97, 1.02), 'pasha': (7, 0.92, 0.95), 'tyoma': (5, 0.94, 1.06), 'dima': (8, 1.05, 1.05), 'changer': (7, 1.03, 1.1),
    'mum': (4, 0.97, 0.94), 'zina': (3, 0.9, 1.06), 'sveta': (1, 0.98, 1.03), 'lena': (2, 1.05, 1.1), 'doctor': (2, 0.94, 1.04), 'lyuda': (0, 1.03, 1.05), 'vera': (0, 0.9, 0.84, 'old'), 'klava': (3, 0.84, 0.92, 'old'),
    'babushka': (4, 0.88, 0.87, 'old'), 'woman': (0, 0.98, 1.05), 'girl': (1, 1.05, 1.08), 'man': (7, 0.95, 1.04), 'worker': (6, 0.98, 1.0), 'clerk': (8, 0.94, 1.05), 'lad': (5, 1.05, 1.1), 'rival': (6, 1.02, 1.02),
    'nina': (2, 0.9, 0.97), 'rimma': (1, 0.9, 0.97), 'raisa': (0, 0.9, 1.06), 'semyonych': (9, 0.89, 0.84), 'edik': (8, 1.0, 1.12),
    'tamara': (0, 0.95, 0.98), 'boris': (7, 0.89, 0.88), 'zhora': (6, 0.87, 0.95), 'ryzhy': (5, 1.03, 1.14), 'marat': (9, 1.03, 0.95), 'inga': (2, 0.99, 1.0), 'katya': (3, 1.07, 0.98), 'valentin': (5, 0.93, 0.96), 'guard': (7, 0.92, 1.0),
    'drunk': (9, 1.0, 0.8), 'militsiya': (7, 1.0, 1.08), 'radio': (2, 1.0, 1.0, 'radio'),
}
# Words the voice might stress the wrong way, with the stress put in. The marks are only for the recording, never for the subtitles.
STRESS = [(r'\b([Пп])лачу\b', r'\1лачу́'), (r'\bзамок\b', 'замо́к'), (r'ничего не стоит', 'ничего не сто́ит'), (r'того стоит', 'того сто́ит'), (r'денег стоят', 'денег сто́ят'), (r'\bстоит\b', 'стои́т'), (r'\bстоят\b', 'стоя́т'),
          (r'\b([Дд])орогой\b', r'\1орого́й'), (r'южные дома\b', 'южные дома́'), (r'([Пп])оезда встречал', r'\1оезда́ встречал'), (r'\bписать\b', 'писа́ть'), (r'три руки', 'три руки́'), (r'\bзвоните\b', 'звони́те'), (r'\b([Пп])озвоню\b', r'\1озвоню́'),
          (r'\bузнаю\b', 'узна́ю'), (r'\bтела\b', 'те́ла'), (r'\bокна побьют', 'о́кна побьют'), (r'\bряду\b', 'ряду́'), (r'\bвырезала\b', 'вы́резала'), (r'\bпроклятое\b', 'про́клятое'), (r'\bводы\b', 'воды́'), (r'разные стороны', 'разные сто́роны'), (r'хорошей стороны', 'хорошей стороны́'), (r'\bмоет\b', 'мо́ет'),
          (r'\bДёмина\b', 'Дёмина'), (r'\bбумер', 'бу́мер'), (r'\bобщак', 'обща́к'), (r'\bКутаиси\b', 'Кутаи́си'), (r'\bТюмени\b', 'Тюме́ни'), (r'\bТагильские\b', 'Таги́льские'), (r'\bВахтанг', 'Вахта́нг'),
          (r'\bперила\b', 'пери́ла'), (r'\bмутит\b', 'мути́т'), (r'\bзеро\b', 'зеро́'), (r'\bзвонят\b', 'звоня́т'), (r'\bстволы\b', 'стволы́'), (r'\bСтволы\b', 'Стволы́'), (r'\bДюма\b', 'Дюма́'), (r'\bграмоты\b', 'гра́моты'), (r'\bталоны\b', 'тало́ны'), (r'\bобеим\b', 'обе́им'), (r'\bмангал\b', 'манга́л'), (r'\bмангала\b', 'манга́ла'), (r'\bсолярий\b', 'соля́рий'), (r'\bсолярия\b', 'соля́рия'), (r'\bпортфель\b', 'портфе́ль'), (r'\bрядам\b', 'ряда́м'), (r'\bпарил\b', 'па́рил'), (r'\bпопарю\b', 'попа́рю'), (r'\bкочерга\b', 'кочерга́'), (r'\bсъехала\b', 'съе́хала'), (r'\bснял\b', 'сня́л'), (r'\bворот\b', 'воро́т'), (r'\bкотельную\b', 'коте́льную')]
def spoken(ru):
    for a, b in STRESS: ru = re.sub(a, b, ru)
    return ru
def engine(d):
    d = d.rstrip('/') + '/'; c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=d + 'duration_predictor.int8.onnx', text_encoder=d + 'text_encoder.int8.onnx', vector_estimator=d + 'vector_estimator.int8.onnx', vocoder=d + 'vocoder.int8.onnx', tts_json=d + 'tts.json', unicode_indexer=d + 'unicode_indexer.bin', voice_style=d + 'voice.bin'), num_threads=2)); return so.OfflineTts(c)
def listener(d): d = d.rstrip('/') + '/'; return so.OfflineRecognizer.from_transducer(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.onnx', joiner=d + 'joiner.onnx', tokens=d + 'tokens.txt', num_threads=2, model_type='nemo_transducer', feature_dim=64)
plain = lambda t: re.sub(r'\s+', ' ', re.sub(r'[^а-я ]', ' ', t.lower().replace('ё', 'е').replace('ë', 'е').replace('\u0301', ''))).strip()
def wrong(a, b):
    a, b = a.replace(' ', ''), b.replace(' ', ''); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1] / max(1, len(a))
def heard(R, x, r): s = R.create_stream(); y = resample_poly(x, 16000, r).astype(np.float32); s.accept_waveform(16000, np.concatenate([np.zeros(4800, np.float32), y, np.zeros(4800, np.float32)])); R.decode_stream(s); return s.result.text
def take(T, who, text, steps=16):
    sid, big, fast, *fx = V[who]; g = so.GenerationConfig(); g.sid = sid; g.speed = fast / big; g.num_steps = steps; g.extra = {'lang': 'ru'}; a = T.generate(re.sub('[«»]', '', text), g); return np.array(a.samples, np.float32), a.sample_rate
def finish(x, r, who):
    sid, big, fast, *fx = V[who]; f = Fraction(1 / big).limit_denominator(60); x = resample_poly(x, f.numerator, f.denominator).astype(np.float32); t = np.arange(len(x)) / r
    if 'old' in fx: x = x * (1 + 0.16 * np.sin(2 * np.pi * 5.6 * t + 0.6 * np.sin(2 * np.pi * 0.7 * t))); d = 0.0004 * r * np.sin(2 * np.pi * 5.1 * t); x = np.interp(np.arange(len(x)) + d, np.arange(len(x)), x)
    if 'radio' in fx: x = sosfilt(butter(4, [420, 3200], 'band', fs=r, output='sos'), x); x = np.tanh(x * 3) * 0.4
    x = sosfilt(butter(2, 70, 'high', fs=r, output='sos'), x); w = int(r * 0.02); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); on = np.where(e > max(e.max() * 0.02, 1e-4))[0]
    if len(on): x = x[max(0, on[0] - int(r * 0.03)): on[-1] + int(r * 0.09)]; e = e[on]; loud = np.sqrt((e[e > e.max() * 0.15] ** 2).mean()); x = x * (0.13 / loud)
    p = np.abs(x).max(); x = np.where(np.abs(x) > 0.7, np.sign(x) * (0.7 + 0.27 * np.tanh((np.abs(x) - 0.7) / 0.27)), x) if p > 0.7 else x; n = int(r * 0.012); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x.astype(np.float32)
name = lambda who, ru: hashlib.sha1(f'{who}|{spoken(ru)}|{V[who]}'.encode()).hexdigest()[:16]
if __name__ == '__main__':
    lines, st, ga, keep = json.load(open(sys.argv[1])), *sys.argv[2:5]; os.makedirs(keep, exist_ok=True); todo = [l for l in lines if not os.path.exists(f"{keep}/{name(l['who'], l['ru'])}.mp3")]; print(len(todo), 'to record of', len(lines), flush=True)
    if todo: T, R = engine(st), listener(ga)
    log = open(f'{keep}/log.txt', 'a'); t0 = time.time(); poor = 0
    for i, l in enumerate(todo):
        want, best = plain(l['ru']), None
        for n in range(6):
            ru = spoken(l['ru']); ru = ru if n < 3 else re.sub(r'[.!?] (?=.)', ', ', ru) if n < 5 else ru.replace('. ', '... '); x, r = take(T, l['who'], ru, 16 if n < 2 else 24); y = finish(x, r, l['who']); got = plain(heard(R, y, r)); e = wrong(want, got)
            if best is None or e < best[0]: best = (e, y, r, got)
            if e <= (0.08 if len(want) > 18 else 0.0 if n < 2 else 0.2): break
        e, y, r, got = best; f = f"{keep}/{name(l['who'], l['ru'])}"; sf.write(f + '.wav', y, r); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', f + '.mp3'], check=True); os.remove(f + '.wav'); poor += e > 0.15; log.write(json.dumps({'who': l['who'], 'pack': l['pack'], 'ru': l['ru'], 'heard': got, 'wrong': round(e, 3), 'secs': round(len(y) / r, 2)}, ensure_ascii=False) + '\n'); log.flush()
        if i % 50 == 49: print(i + 1, f'{time.time() - t0:.0f}s', poor, 'poor', flush=True)

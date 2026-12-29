"""Records the Russian voices. Every line is made by Supertonic 3, played to a speech recogniser to check the words
came out right, and done again if they didn't. Only lines that are new or have changed get recorded.
   node tools/voice/lines.mjs lines.json
   python tools/voice/speak.py lines.json <supertonic folder> <gigaam folder> <somewhere to keep the takes>
   python tools/voice/breathe.py lines.json <gigaam folder> <the takes> <the takes, with pauses>
   python tools/voice/pack.py  lines.json <the takes, with pauses>
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time, zlib
import numpy as np, parselmouth, sherpa_onnx as so, soundfile as sf
from parselmouth.praat import call
from scipy.signal import resample_poly, butter, sosfilt, lfilter
from fractions import Fraction
# Who sounds like what. The model has ten voices of its own, 0-4 women and 5-9 men. Almost everybody here is a mixture of two or three of them, so that nobody
# has to share: what goes into them, how big they are (smaller than 1 is a bigger, deeper person), how fast they talk, how much the tune of it goes up and down, and what else.
def P(mix, big, fast, tune=1.0, **fx): return dict(mix=mix, big=big, fast=fast, tune=tune, **fx)
V = {
    'zina': (3, 0.9, 1.06), 'klava': (3, 0.84, 0.92, 'old'),   # these two were right the first time
    'me': P({8: .65, 9: .35}, .95, 1.1, .85), 'lyokha': P({5: .7, 8: .3}, .98, 1.16, .8), 'tolik': P({6: .8, 9: .2}, .88, 1.02, 1.15, rough=.15), 'sanya': P({9: .7, 7: .3}, 1.05, 1.02, .9), 'shurup': P({5: .6, 7: .4}, 1.14, 1.24, .9),
    'palych': P({9: .7, 6: .3}, .9, 1.0, .95, rough=.22), 'kastet': P({6: .6, 5: .4}, 1.04, 1.12, 1.0, rough=.3), 'captain': P({7: .7, 6: .3}, .93, 1.1, 1.2, rough=.1), 'director': P({7: .6, 8: .4}, .98, 1.06, 1.1), 'foreman': P({6: .6, 9: .4}, .93, 1.02, 1.1, rough=.25),
    'teacher': P({8: .5, 9: .3, 7: .2}, .9, .98, 1.05), 'mason': P({9: .8, 6: .2}, .9, .95, .95, old=1, rough=.2), 'gia': P({5: .5, 9: .5}, .86, 1.04, .95), 'genka': P({8: .6, 5: .4}, 1.1, 1.26, .9, nose=1), 'misha': P({9: .5, 5: .5}, 1.02, .96, .8), 'vovka': P({8: .5, 5: .5}, 1.2, 1.2, .9),
    'slava': P({6: .5, 8: .5}, .93, 1.1, 1.1, rough=.1), 'pasha': P({7: .6, 5: .4}, .9, 1.06), 'tyoma': P({5: .8, 6: .2}, .96, 1.14, .8), 'dima': P({8: .7, 7: .3}, 1.08, 1.12, .95), 'changer': P({7: .7, 5: .3}, 1.03, 1.22, 1.1), 'semyonych': P({9: .6, 8: .4}, .88, .96, .95, old=1, rough=.15),
    'edik': P({8: .5, 7: .5}, 1.02, 1.22, 1.15), 'boris': P({7: .5, 9: .5}, .86, 1.0, 1.1, rough=.2), 'zhora': P({6: .9, 5: .1}, .85, 1.02, 1.2, rough=.35), 'ryzhy': P({5: .6, 8: .4}, 1.05, 1.22, .85), 'marat': P({9: .5, 6: .5}, 1.0, 1.04), 'valentin': P({5: .4, 7: .6}, .93, 1.02),
    'guard': P({7: .5, 6: .5}, .9, 1.06, 1.1), 'drunk': P({9: .6, 5: .4}, .98, .86, 1.1, drunk=1, rough=.3), 'militsiya': P({7: .6, 6: .4}, .96, 1.12, 1.2), 'man': P({7: .5, 8: .5}, .94, 1.1, 1.05), 'worker': P({6: .5, 5: .2, 9: .3}, .95, 1.1, 1.1, rough=.15), 'clerk': P({8: .6, 7: .2, 9: .2}, .93, 1.1, .9),
    'lad': P({5: .6, 6: .4}, 1.06, 1.18, .75, rough=.1), 'rival': P({6: .7, 8: .3}, 1.0, 1.1, 1.1, rough=.25),
    'mum': P({4: .7, 1: .3}, .95, 1.04, .9), 'sveta': P({1: .6, 3: .4}, .98, 1.1, .85), 'lena': P({2: .5, 1: .5}, 1.03, 1.18, .8), 'doctor': P({2: .6, 4: .4}, .93, 1.14, .8), 'lyuda': P({0: .6, 3: .4}, .98, 1.14), 'vera': P({0: .6, 4: .4}, .88, .96, .95, old=1), 'babushka': P({4: .7, 3: .3}, .88, .98, 1.0, old=1),
    'woman': P({0: .5, 4: .3, 2: .2}, .97, 1.12, .95), 'girl': P({1: .7, 0: .3}, 1.06, 1.14, .85), 'nina': P({2: .4, 3: .6}, .88, 1.04, .9), 'rimma': P({1: .4, 4: .6}, .9, 1.04, .9), 'raisa': P({0: .5, 3: .5}, .88, 1.16, 1.05, rough=.12), 'tamara': P({0: .4, 2: .6}, .93, 1.06, .85), 'inga': P({2: .7, 3: .3}, .97, 1.06, .75),
    'katya': P({3: .75, 2: .25}, .97, 1.04, .95, near=1), 'radio': P({2: .5, 0: .5}, 1.0, 1.06, 1.0, radio=1),
    # Moscow
    'arsen': P({5: .4, 9: .6}, .96, 1.16, 1.15), 'rosa': P({3: .5, 1: .2, 4: .3}, .94, 1.02, 1.2, old=1), 'nyura': P({4: .5, 0: .5}, .9, 1.06, 1.05, old=1), 'porter': P({9: .5, 8: .5}, .92, .98, .95, old=1), 'lavrova': P({2: .3, 3: .3, 4: .4}, .92, .98, .85), 'zhenya': P({2: .5, 1: .5}, 1.0, 1.2, .95), 'orlov': P({7: .5, 5: .5}, 1.0, 1.16, 1.1), 'grachyov': P({9: .6, 8: .4}, .92, .96, .75),
    'lebedev': P({8: .7, 5: .3}, 1.0, 1.12, .9), 'pilyugin': P({5: .3, 8: .7}, 1.1, 1.2, 1.2, old=1), 'karelin': P({7: .7, 9: .3}, .96, 1.02, .8), 'belova': P({4: .5, 2: .5}, .96, 1.16, .9), 'host': P({1: .4, 2: .6}, .98, 1.1, .8), 'engineer': P({9: .4, 5: .6}, .98, 1.04, 1.0, old=1),
    'judge': P({3: .6, 4: .4}, .9, 1.0, .85), 'rudakov': P({7: .4, 9: .6}, .9, 1.04, .95, rough=.25), 'stroev': P({5: .7, 7: .3}, 1.0, 1.14, 1.1), 'senka': P({5: .6, 6: .4}, 1.06, 1.18, .75, rough=.1), 'tanya': P({1: .8, 2: .2}, 1.05, 1.2, 1.0), 'potapov': P({6: .5, 9: .5}, .9, 1.02, 1.2, nose=1),
    'five': P({7: .7, 9: .3}, .96, 1.02, .8, radio=1), 'masha': P({1: 1.0}, 1.24, 1.05, 1.1), 'yegorych': P({9: .7, 8: .3}, .9, .94, 1.0, old=1, rough=.25), 'typist': P({0: .5, 1: .5}, .98, 1.1, .9), 'operator': P({4: .6, 3: .4}, .9, .98, .95, old=1), 'alina': P({2: .4, 1: .6}, 1.02, 1.06, .85), 'keeper': P({6: .7, 7: .3}, .92, 1.0, 1.05), 'double': P({8: .7, 9: .3}, .97, 1.16, 1.25), 'inspector': P({8: .6, 7: .4}, .98, 1.1, .95),
    # Moscow, between missions
    'galya': P({0: .6, 2: .4}, .92, 1.0, .95, rough=.1), 'grisha': P({6: .8, 5: .2}, .86, 1.0, 1.15, rough=.3), 'valet': P({5: .7, 8: .3}, 1.08, 1.24, .9), 'kuzmich': P({9: .6, 6: .4}, .9, .96, 1.05, old=1, rough=.3), 'valya': P({0: .7, 3: .3}, .98, 1.16, 1.2), 'ferrari': P({8: .4, 5: .6}, 1.04, 1.26, 1.0),
    'lyova': P({8: .5, 9: .5}, .96, 1.04, .95), 'rinat': P({7: .4, 9: .6}, .93, .98, .9), 'elvira': P({2: .5, 3: .5}, .97, 1.06, .95), 'lydia': P({4: .6, 3: .4}, .92, .94, .8, old=1), 'zhanna': P({1: .5, 2: .5}, 1.02, 1.2, 1.05), 'sanych': P({9: .8, 8: .2}, .9, .96, .95, old=1),
    # On the air
    'vova': P({9: .5, 6: .5}, .84, 1.06, 1.1, rough=.3, mic=1), 'kristina': P({1: .6, 2: .4}, 1.06, 1.24, 1.0, mic=1), 'gosha': P({8: .6, 5: .4}, 1.0, 1.18, .9, mic=1), 'diktor': P({9: .4, 8: .3, 7: .3}, .9, 1.0, .95, mic=1),
}
# Words the voice might stress the wrong way, with the stress put in. The marks are only for the recording, never for the subtitles.
STRESS = [
          # The same spelling, two different words: these go first
          (r'\b412\b', 'четыреста двенадцать'),
          (r'денег стоит', 'денег сто́ит'), (r'стоит денег', 'сто́ит денег'), (r'кабель стоит столько, сколько стоит кабель', 'кабель сто́ит столько, сколько сто́ит кабель'), (r'сколько он стоит', 'сколько он сто́ит'), (r'«за» стоит', '«за» сто́ит'), (r'ящиков стоит', 'ящиков сто́ит'),
          (r'Отвернись, я плачу', 'Отвернись, я пла́чу'), (r'ещё с потом', 'ещё с по́том'), (r'Заплачу, сколько', 'Заплачу́, сколько'), (r'сейчас заплачу', 'сейчас запла́чу'), (r'Адреса у меня', 'А́дреса у меня'), (r'его берегу', 'его берегу́'), (r'что большие', 'что больши́е'), (r'голоса считать', 'голоса́ считать'),
          (r'все голоса', 'все голоса́'), (r'Голоса нет', 'Го́лоса нет'), (r'моего города', 'моего го́рода'), (r'из города', 'из го́рода'), (r'в горы', 'в го́ры'), (r'у горы сын', 'у горы́ сын'), (r'его дела пропал', 'его де́ла пропал'), (r'Дела так себе', 'Дела́ так себе'), (r'какие дома', 'какие дома́'),
          (r'никогда не жила', 'никогда не жила́'), (r'с земли', 'с земли́'), (r'С зимы', 'С зимы́'), (r'засыпаю', 'засыпа́ю'), (r'ним знаком', 'ним знако́м'), (r'свои края', 'свои края́'), (r'вас лица', 'вас лица́'), (r'без лица', 'без лица́'), (r'странице места', 'странице ме́ста'), (r'у моря', 'у мо́ря'),
          (r'до моря', 'до мо́ря'), (r'Мочи его', 'Мочи́ его'), (r'с мукой', 'с муко́й'), (r'про муку', 'про муку́'), (r'я начала думать', 'я начала́ думать'), (r'Для начала', 'Для нача́ла'), (r'эти номера', 'эти номера́'), (r'своего окна', 'своего окна́'), (r'у окна', 'у окна́'), (r'из окна', 'из окна́'),
          (r'наши окна', 'наши о́кна'), (r'Мои окна', 'Мои о́кна'), (r'Окна в городе', 'О́кна в городе'), (r'С поезда', 'С по́езда'), (r'московского поезда', 'московского по́езда'), (r'нет поезда', 'нет по́езда'), (r'три поезда', 'три по́езда'), (r'телевидение, поезда', 'телевидение, поезда́'),
          (r'поезда считал', 'поезда́ считал'), (r'На поезда', 'На поезда́'), (r'с полки', 'с по́лки'), (r'от руки', 'от руки́'), (r'у реки', 'у реки́'), (r'знаете слова', 'знаете слова́'), (r'со стороны', 'со стороны́'), (r'твоей стороны', 'твоей стороны́'), (r'этой стороны', 'этой стороны́'), (r'самого конца', 'са́мого конца'),
          (r'самого низа', 'са́мого низа'), (r'меня самого', 'меня самого́'), (r'неё самой', 'неё само́й'), (r'Мне самому', 'Мне самому́'), (r'чтоб самому', 'чтоб самому́'), (r'два сторожа', 'два сто́рожа'), (r'У сторожа', 'У сто́рожа'), (r'Целую коробку', 'Це́лую коробку'), (r'восемь вечера', 'восемь ве́чера'),
          (r'Одиннадцать вечера', 'Одиннадцать ве́чера'),
          (r'\b([Гг])лаза\b', r'\1лаза́'), (r'\bзанял\b', r'за́нял'), (r'\bотрезали\b', r'отре́зали'), (r'\b([Нн])оги\b', r'\1о́ги'), (r'\b([Пп])исьма\b', r'\1и́сьма'), (r'\bправа\b', r'права́'), (r'(?<!три )\b([Рр])уки\b(?!́)', r'\1у́ки'), (r'\b([Сс])чета\b', r'\1чета́'), (r'\bтормоза\b', r'тормоза́'),
          (r'\bузнает\b', r'узна́ет'), (r'\bузнаете\b', r'узна́ете'), (r'\b([Цц])ены\b', r'\1е́ны'), (r'\bутра\b', r'утра́'), (r'\b(взял|брал|ждал|дал|продал|снял|собрал|умерл|принял|понял|звал)а\b', r'\1а́'), (r'\b([Уу])мер\b', r'\1́мер'), (r'\b([Зз])вонит\b', r'\1вони́т'), (r'\bцемент\b', r'цеме́нт'),
          (r'\bдотуда\b', r'доту́да'), (r'\bпуловере\b', r'пуло́вере'),
          (r'\b([Пп])лачу\b(?!́)', r'\1лачу́'), (r'\bзамок\b', 'замо́к'), (r'ничего не стоит', 'ничего не сто́ит'), (r'того стоит', 'того сто́ит'), (r'денег стоят', 'денег сто́ят'), (r'\bстоит\b', 'стои́т'), (r'\bстоят\b', 'стоя́т'),
          (r'\b([Дд])орогой\b', r'\1орого́й'), (r'южные дома\b', 'южные дома́'), (r'([Пп])оезда встречал', r'\1оезда́ встречал'), (r'\bписать\b', 'писа́ть'), (r'три руки', 'три руки́'), (r'\bзвоните\b', 'звони́те'), (r'\b([Пп])озвоню\b', r'\1озвоню́'),
          (r'\bузнаю\b', 'узна́ю'), (r'\bтела\b', 'те́ла'), (r'\bокна побьют', 'о́кна побьют'), (r'\bряду\b', 'ряду́'), (r'\bвырезала\b', 'вы́резала'), (r'\bпроклятое\b', 'про́клятое'), (r'\bводы\b', 'воды́'), (r'разные стороны', 'разные сто́роны'), (r'хорошей стороны', 'хорошей стороны́'), (r'\bмоет\b', 'мо́ет'),
          (r'\bДёмина\b', 'Дёмина'), (r'\bбумер', 'бу́мер'), (r'\bобщак', 'обща́к'), (r'\bКутаиси\b', 'Кутаи́си'), (r'\bТюмени\b', 'Тюме́ни'), (r'\bТагильские\b', 'Таги́льские'), (r'\bВахтанг', 'Вахта́нг'),
          (r'\bперила\b', 'пери́ла'), (r'\bмутит\b', 'мути́т'), (r'\bзеро\b', 'зеро́'), (r'\bзвонят\b', 'звоня́т'), (r'\bстволы\b', 'стволы́'), (r'\bСтволы\b', 'Стволы́'), (r'\bДюма\b', 'Дюма́'), (r'\bграмоты\b', 'гра́моты'), (r'\bталоны\b', 'тало́ны'), (r'\bобеим\b', 'обе́им'), (r'\bмангал\b', 'манга́л'), (r'\bмангала\b', 'манга́ла'), (r'\bсолярий\b', 'соля́рий'), (r'\bсолярия\b', 'соля́рия'), (r'\bпортфель\b', 'портфе́ль'), (r'\bрядам\b', 'ряда́м'), (r'\bпарил\b', 'па́рил'), (r'\bпопарю\b', 'попа́рю'), (r'\bкочерга\b', 'кочерга́'), (r'\bсъехала\b', 'съе́хала'), (r'\bснял\b', 'сня́л'), (r'дорог как память', 'до́рог как память'), (r'\bОвны\b', 'О́вны'), (r'\bовен\b', 'о́вен'), (r'\bУчтено\b', 'Учтено́'), (r'\bПекари\b', 'Пе́кари'), (r'\bворот\b', 'воро́т'), (r'\bкотельную\b', 'коте́льную')]
def spoken(ru):
    for a, b in STRESS: ru = re.sub(a, b, ru)
    return ru
def engine(d):   # the ten voices, and after them everybody's mixture
    d = os.path.abspath(d); b = open(f'{d}/voice.bin', 'rb').read(); n = np.frombuffer(b[:48], np.int64); k = int(n[:3].prod()); x = np.frombuffer(b[48:], np.float32); A, B = x[:k].reshape(n[:3]), x[k:].reshape(n[3:]); q = tempfile.mkdtemp()
    for f in os.listdir(d):
        if f != 'voice.bin': os.symlink(f'{d}/{f}', f'{q}/{f}')
    mixed = [w for w in V if isinstance(V[w], dict)]; A, B = (np.concatenate([a, np.stack([sum(k * a[i] for i, k in V[w]['mix'].items()) for w in mixed])]) for a in (A, B)); SEAT.update({w: 10 + i for i, w in enumerate(mixed)})
    open(f'{q}/voice.bin', 'wb').write(np.array([*A.shape, *B.shape], np.int64).tobytes() + A.astype(np.float32).tobytes() + B.astype(np.float32).tobytes()); d = q + '/'
    c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=d + 'duration_predictor.int8.onnx', text_encoder=d + 'text_encoder.int8.onnx', vector_estimator=d + 'vector_estimator.int8.onnx', vocoder=d + 'vocoder.int8.onnx', tts_json=d + 'tts.json', unicode_indexer=d + 'unicode_indexer.bin', voice_style=d + 'voice.bin'), num_threads=2)); return so.OfflineTts(c)
SEAT = {}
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
def mood(who, text):   # how it's said: louder and quicker if they're shouting, softer and slower if they trail off
    if not isinstance(V[who], dict): return dict(fast=1, up=0, gain=1, tune=1)
    n = max(1, len(re.findall(r'[.!?…]+', text))); loud, soft = text.count('!') / n, len(re.findall(r'…|\.\.\.', text)) / n; ask = text.rstrip('») ').endswith('?'); w = (zlib.crc32(f'{who}{text}'.encode()) % 1000) / 1000 - .5
    return dict(fast=1 + .05 * loud - .07 * soft + .05 * w, up=.9 * loud - .5 * soft, gain=10 ** ((2.6 * loud - 2.2 * soft) / 20), tune=1 + .14 * loud + (.1 if ask else 0))
def parts(who): v = V[who]; return (SEAT[who], v['big'], v['fast'], v) if isinstance(v, dict) else (v[0], v[1], v[2], {k: 1 for k in v[3:]})
def take(T, who, text, steps=16):
    sid, big, fast, fx = parts(who); g = so.GenerationConfig(); g.sid = sid; g.speed = fast * mood(who, text)['fast'] / big; g.num_steps = steps; g.extra = {'lang': 'ru'}; a = T.generate(re.sub('[«»]', '', text), g); return np.array(a.samples, np.float32), a.sample_rate
def sing(x, r, k, up):   # the tune of it: `k` stretches the ups and downs round the middle, `up` lifts all of it by so many semitones
    if abs(k - 1) < .03 and abs(up) < .1: return x
    s = parselmouth.Sound(x.astype(np.float64), r); f = s.to_pitch_ac(time_step=.01, pitch_floor=55, pitch_ceiling=480).selected_array['frequency']; f = f[f > 0]
    if len(f) < 12: return x
    m = float(np.median(f)); M = call(s, 'To Manipulation', .01, 55, 480); p = call(M, 'Extract pitch tier'); call(p, 'Formula', f'{m} * (self / {m}) ^ {k} * 2 ^ ({up} / 12)'); call([p, M], 'Replace pitch tier'); return call(M, 'Get resynthesis (overlap-add)').values[0].astype(np.float32)
def bell(x, r, f, q, db):   # one knob of an equaliser
    A, w = 10 ** (db / 40), 2 * np.pi * f / r; al = np.sin(w) / (2 * q); return lfilter([1 + al * A, -2 * np.cos(w), 1 - al * A], [1 + al / A, -2 * np.cos(w), 1 - al / A], x)
def finish(x, r, who, text=''):
    sid, big, fast, fx = parts(who); mo = mood(who, text); x = sing(x, r, fx.get('tune', 1) * mo['tune'], mo['up']); f = Fraction(1 / big).limit_denominator(60); x = resample_poly(x, f.numerator, f.denominator).astype(np.float32); t = np.arange(len(x)) / r
    if 'old' in fx: x = x * (1 + 0.16 * np.sin(2 * np.pi * 5.6 * t + 0.6 * np.sin(2 * np.pi * 0.7 * t))); d = 0.0004 * r * np.sin(2 * np.pi * 5.1 * t); x = np.interp(np.arange(len(x)) + d, np.arange(len(x)), x)
    if 'drunk' in fx: d = r * .006 * np.sin(2 * np.pi * .55 * t) * np.sin(2 * np.pi * .23 * t + 1); x = np.interp(np.arange(len(x)) + d, np.arange(len(x)), x)
    if fx.get('rough'): g = np.random.default_rng(len(x)).standard_normal(len(x)); g = sosfilt(butter(2, [22, 75], 'band', fs=r, output='sos'), g); x = x * (1 + fx['rough'] * g / (g.std() + 1e-9)); e = np.abs(x).max() + 1e-9; x = np.tanh(x / e * 2.2) / np.tanh(2.2) * e   # a lifetime of Belomor
    if 'nose' in fx: x = bell(bell(x, r, 1150, 1.6, 8), r, 520, 1.2, -6)
    if 'near' in fx: x = bell(bell(x, r, 190, .8, 3.5), r, 6500, .8, -3)
    if 'mic' in fx: x = bell(bell(x, r, 160, .8, 3), r, 3000, .9, 4); e = np.abs(x).max() + 1e-9; x = np.tanh(x / e * 3) * e / 1.6
    if 'radio' in fx: x = sosfilt(butter(4, [420, 3200], 'band', fs=r, output='sos'), x); x = np.tanh(x * 3) * 0.4
    x = sosfilt(butter(2, 70, 'high', fs=r, output='sos'), x); w = int(r * 0.02); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); on = np.where(e > max(e.max() * 0.02, 1e-4))[0]
    if len(on): x = x[max(0, on[0] - int(r * 0.03)): on[-1] + int(r * 0.09)]; e = e[on]; loud = np.sqrt((e[e > e.max() * 0.15] ** 2).mean()); x = x * (0.13 * mo['gain'] / loud)
    p = np.abs(x).max(); x = np.where(np.abs(x) > 0.7, np.sign(x) * (0.7 + 0.27 * np.tanh((np.abs(x) - 0.7) / 0.27)), x) if p > 0.7 else x; n = int(r * 0.012); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x.astype(np.float32)
name = lambda who, ru: hashlib.sha1(f'{who}|{spoken(ru)}|{V[who]}'.encode()).hexdigest()[:16]
if __name__ == '__main__':
    lines, st, ga, keep = json.load(open(sys.argv[1])), *sys.argv[2:5]; os.makedirs(keep, exist_ok=True); todo = [l for l in lines if not os.path.exists(f"{keep}/{name(l['who'], l['ru'])}.mp3")]; print(len(todo), 'to record of', len(lines), flush=True)
    if todo: T, R = engine(st), listener(ga)
    log = open(f'{keep}/log.txt', 'a'); t0 = time.time(); poor = 0
    for i, l in enumerate(todo):
        want, best = plain(l['ru']), None
        for n in range(6):
            ru = spoken(l['ru']); ru = ru if n < 3 else re.sub(r'[.!?] (?=.)', ', ', ru) if n < 5 else ru.replace('. ', '... '); x, r = take(T, l['who'], ru, 16 if n < 2 else 24); y = finish(x, r, l['who'], l['ru']); got = plain(heard(R, y, r)); e = wrong(want, got)
            if best is None or e < best[0]: best = (e, y, r, got)
            if e <= (0.08 if len(want) > 18 else 0.0 if n < 2 else 0.2): break
        e, y, r, got = best; f = f"{keep}/{name(l['who'], l['ru'])}"; sf.write(f + '.wav', y, r); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', f + '.mp3'], check=True); os.remove(f + '.wav'); poor += e > 0.15; log.write(json.dumps({'who': l['who'], 'pack': l['pack'], 'ru': l['ru'], 'heard': got, 'wrong': round(e, 3), 'secs': round(len(y) / r, 2)}, ensure_ascii=False) + '\n'); log.flush()
        if i % 50 == 49: print(i + 1, f'{time.time() - t0:.0f}s', poor, 'poor', flush=True)

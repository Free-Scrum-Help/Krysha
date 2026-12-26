"""The radio: real records that people gave away (music/CREDITS.md), all made as loud as each other, and what's said between them.
    python3 tools/radio/build.py <folder of tracks> <supertonic folder> <gigaam folder> music"""
import sys, os, json, subprocess, re, tempfile, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'voice'))
from speak import V, engine, listener, take, finish, spoken, plain, wrong, heard
SRC, ST, GA, OUT = sys.argv[1:5]; HERE = os.path.dirname(os.path.abspath(__file__))
# station: [(file it came in, title, who by)]
LIST = {
    'shanson': [('John_Bartmann_-_Balkan_Gypsy_Party.mp3', 'Balkan Gypsy Party', 'John Bartmann'), ('John_Bartmann_-_Another_Grappa,_Monsieur.mp3', 'Another Grappa, Monsieur?', 'John Bartmann'), ('John_Bartmann_-_Bouncy_Gypsy_Beats.mp3', 'Bouncy Gypsy Beats', 'John Bartmann'), ('Baltic_Levity.mp3', 'Baltic Levity', 'Kevin MacLeod'), ('John_Bartmann_-_Nova_Serenade.mp3', 'Nova Serenade', 'John Bartmann'), ('Night_in_Venice.mp3', 'Night in Venice', 'Kevin MacLeod'), ('John_Bartmann_-_Gypsy_Doo_Wop.mp3', 'Gypsy Doo Wop', 'John Bartmann'), ('John_Bartmann_-_Picnic_On_The_Seine.mp3', 'Picnic on the Seine', 'John Bartmann')],
    'disco': [('trance_city_bpm130.mp3', 'Trance City', 'MintoDog'), ('HoliznaCC0_-_Back_In_The_80s.mp3', 'Back in the 80s', 'HoliznaCC0'), ('technomania101_0.ogg', 'Technomania 101', 'Fupi'), ('Loyalty_Freak_Music_-_Cant_Stop_My_Feet_.mp3', 'Can’t Stop My Feet!', 'Loyalty Freak Music'), ('trance_adventure_bpm140.mp3', 'Trance Adventure', 'MintoDog'), ('HoliznaCC0_-_Happy_Dance.mp3', 'Happy Dance', 'HoliznaCC0'), ('trance_battle_bpm140.mp3', 'Trance Battle', 'MintoDog'), ('Of_Far_Different_Nature_-_Funky_House_(CC0)_0.mp3', 'Funky House', 'Of Far Different Nature')],
    'rock': [('Loyalty_Freak_Music_-_MAXI_METAL.mp3', 'Maxi Metal', 'Loyalty Freak Music'), ('John_Bartmann_-_Secret_Agent_Rock.mp3', 'Secret Agent Rock', 'John Bartmann'), ('Loyalty_Freak_Music_-_EXTRA_METAL.mp3', 'Extra Metal', 'Loyalty Freak Music'), ('09_-_chick_with_weapon.ogg', 'Chick with Weapon', 'Ragnar Random'), ('Loyalty_Freak_Music_-_MEGA_METAL.mp3', 'Mega Metal', 'Loyalty Freak Music'), ('Loyalty_Freak_Music_-_Snowboard_Rock.mp3', 'Snowboard Rock', 'Loyalty Freak Music'), ('07_-_downtown_destruction.ogg', 'Downtown Destruction', 'Ragnar Random'), ('Loyalty_Freak_Music_-_ULTRA_METAL.mp3', 'Ultra Metal', 'Loyalty Freak Music'), ('Loyalty_Freak_Music_-_SUPER_METAL.mp3', 'Super Metal', 'Loyalty Freak Music')],
}
run = lambda *a: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True); secs = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
index = {}; words = json.load(open(f'{HERE}/idents.json')); T = R = None
for st, L in LIST.items():
    os.makedirs(f'{OUT}/{st}', exist_ok=True); songs, talk = [], []
    for f, title, by in L:
        name = re.sub(r'[^a-z0-9]+', '-', title.lower().replace('’', '')).strip('-') + '.mp3'; o = f'{OUT}/{st}/{name}'
        if not os.path.exists(o):
            with tempfile.TemporaryDirectory() as d:
                run('-i', f'{SRC}/{f}', '-map', '0:a', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '44100', '-ac', '2', f'{d}/a.wav'); n = secs(f'{d}/a.wav')
                run('-i', f'{d}/a.wav', '-af', f'afade=t=in:d=0.05,afade=t=out:st={max(0, n - 2.2):.2f}:d=2.2', '-ar', '32000', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', o)
        songs.append(dict(f=f'{st}/{name}', t=title, a=by, s=round(secs(o), 2)))
    for i, (who, en, ru) in enumerate(words[st]):
        o = f'{OUT}/{st}/talk{i + 1}.mp3'
        if not os.path.exists(o):
            if T is None: T, R = engine(ST), listener(GA)
            best = None
            for n in range(6):
                x, r = take(T, who, spoken(ru), 20); y = finish(x, r, who); e = wrong(plain(ru), plain(heard(R, y, r)))
                if best is None or e < best[0]: best = (e, y, r)
                if e < .04: break
            print(st, i + 1, round(best[0], 2)); y, r = best[1], best[2]; y = np.concatenate([np.zeros(int(.25 * r)), y, np.zeros(int(.35 * r))]); d = int(.11 * r); w = y.copy(); w[d:] += y[:-d] * .22; w[2 * d:] += y[:-2 * d] * .08   # a small room with a carpet on the wall
            with tempfile.TemporaryDirectory() as q: sf.write(f'{q}/a.wav', w, r); run('-i', f'{q}/a.wav', '-af', 'highpass=f=140,equalizer=f=2600:t=q:w=1:g=4,loudnorm=I=-15:TP=-1.5', '-ar', '32000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '56k', o)
        talk.append(dict(f=f'{st}/talk{i + 1}.mp3', t=en, s=round(secs(o), 2), talk=1))
    out = []   # somebody says something every second or third record
    for i, s in enumerate(songs):
        if i % 3 == 0 and talk: out.append(talk.pop(0))
        out.append(s)
    index[st] = out + talk; print(st, round(sum(s['s'] for s in out) / 60, 1), 'minutes')
json.dump(index, open(f'{OUT}/index.json', 'w'), ensure_ascii=False, indent=1)

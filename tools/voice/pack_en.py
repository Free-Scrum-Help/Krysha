"""Puts the English recordings into voice/en, the way pack.py does for the Russian ones. Lines that aren't recorded yet are left out, and the game says those in Russian.
   python tools/voice/pack_en.py lines-en.json <the takes> [accent]"""
import hashlib, json, os, pathlib, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from speak_en import name
OUT = pathlib.Path(__file__).resolve().parent.parent.parent / 'voice' / 'en'; OUT.mkdir(exist_ok=True); lines, keep, accent = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'uk'
def key(who, t):
    h, d, s = 2166136261, '0123456789abcdefghijklmnopqrstuvwxyz', ''
    for b in f'{who}|{t}'.encode(): h = ((h ^ b) * 16777619) & 0xffffffff
    while h: s = d[h % 36] + s; h //= 36
    return '_' + (s or '0')
RATE = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]; packs, seen, total, gone = {}, {}, 0, 0
for l in lines:
    f = f"{keep}/{name(l['who'], l['en'], accent)}.mp3"
    if not os.path.exists(f): gone += 1; continue
    k = key(l['who'], l['en']); assert seen.setdefault(k, l['who'] + l['en']) == l['who'] + l['en'], 'two lines with one name'; b = open(f, 'rb').read(); secs = len(b) * 8 / (RATE[b[2] >> 4] * 1000); packs.setdefault(l['pack'], []).append((k, b, secs)); total += secs
for f in OUT.glob('*.bin'): f.unlink()
index = {'packs': []}
for p, L in packs.items():
    at, data = {}, b''
    for k, b, _ in L: at[k] = [len(data), len(b)]; data += b
    head = json.dumps(at, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4); body = struct.pack('<I', len(head)) + head + data; (OUT / f'{p}.bin').write_bytes(body); index['packs'].append({'name': p, 'v': hashlib.sha1(body).hexdigest()[:8], 'lines': {k: round(s * 100) for k, _, s in L}})
(OUT / 'index.json').write_text(json.dumps(index, separators=(',', ':'))); print(len(seen), 'lines,', gone, 'not recorded,', len(packs), 'files,', f'{total / 60:.1f} minutes,', f"{sum(f.stat().st_size for f in OUT.glob('*')) / 1e6:.1f} MB")

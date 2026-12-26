"""Puts each scene's recordings into one file, and writes the list the game looks them up in."""
import hashlib, json, os, pathlib, struct, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from speak import name
OUT = pathlib.Path(__file__).resolve().parent.parent.parent / 'voice'; lines, keep = json.load(open(sys.argv[1])), sys.argv[2]
def key(who, ru):
    h, d = 2166136261, '0123456789abcdefghijklmnopqrstuvwxyz'
    for b in f'{who}|{ru}'.encode(): h = ((h ^ b) * 16777619) & 0xffffffff
    s = ''
    while h: s = d[h % 36] + s; h //= 36
    return s or '0'
RATE = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]; packs, seen, total = {}, {}, 0
for l in lines:
    f = f"{keep}/{name(l['who'], l['ru'])}.mp3"
    if not os.path.exists(f): print('Not recorded:', l['who'], l['ru']); continue
    k = key(l['who'], l['ru']); assert seen.setdefault(k, l['who'] + l['ru']) == l['who'] + l['ru'], 'two lines with one name'; b = open(f, 'rb').read(); secs = len(b) * 8 / (RATE[b[2] >> 4] * 1000); packs.setdefault(l['pack'], []).append((k, b, secs)); total += secs
for f in OUT.glob('*.bin'): f.unlink()
index = {'packs': []}
for p, L in packs.items():
    at, data = {}, b''
    for k, b, _ in L: at[k] = [len(data), len(b)]; data += b
    head = json.dumps(at, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4); body = struct.pack('<I', len(head)) + head + data; (OUT / f'{p}.bin').write_bytes(body); index['packs'].append({'name': p, 'v': hashlib.sha1(body).hexdigest()[:8], 'lines': {k: round(s * 100) for k, _, s in L}})
(OUT / 'index.json').write_text(json.dumps(index, separators=(',', ':'))); print(len(seen), 'lines,', len(packs), 'files,', f'{total / 60:.1f} minutes,', f"{sum(f.stat().st_size for f in OUT.glob('*')) / 1e6:.1f} MB")

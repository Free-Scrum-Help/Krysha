"""Replace selected approved voice takes without re-recording or deleting other packs.

Manifest: [{"who": "me", "ru": "Текст.", "file": "takes/line.mp3"}].
Each file must be mono MP3, 24 kHz. Paths are relative to the manifest.
This preserves existing who|ru keys and all untouched recording bytes. It refuses
unknown/duplicate lines and verifies every target pack before writing anything.
Requires Python 3 and ffprobe (the same FFmpeg suite as pack.py).
"""
import argparse
import hashlib
import json
import pathlib
import struct
import subprocess
import tempfile

def key(who, ru):
    h = 2166136261
    for b in f'{who}|{ru}'.encode('utf-8'):
        h = ((h ^ b) * 16777619) & 0xffffffff
    chars = '0123456789abcdefghijklmnopqrstuvwxyz'
    result = ''
    while h:
        result = chars[h % 36] + result
        h //= 36
    return result or '0'

def digest(data):
    return hashlib.sha1(data).hexdigest()[:8]

def unpack(data):
    if len(data) < 4:
        raise ValueError('truncated pack')
    n = struct.unpack_from('<I', data)[0]
    if n <= 0 or n > len(data) - 4:
        raise ValueError('invalid pack header')
    at = json.loads(data[4:4+n])
    payload = data[4+n:]
    result = {}
    end = 0
    # Data must be contiguous, and no entries may overlap or extend beyond EOF.
    for k, (start, size) in sorted(at.items(), key=lambda i: i[1][0]):
        if start != end or size <= 0 or start + size > len(payload):
            raise ValueError(f'invalid range for {k}')
        result[k] = payload[start:start+size]
        end = start + size
    if end != len(payload):
        raise ValueError('unindexed bytes in pack')
    return result

def pack(entries):
    at, chunks, pos = {}, [], 0
    for k, data in entries.items():
        at[k] = [pos, len(data)]
        pos += len(data)
        chunks.append(data)
    header = json.dumps(at, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    return struct.pack('<I', len(header)) + header + b''.join(chunks)

def duration(file):
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_name,sample_rate,channels:format=duration',
        '-of', 'json', str(file)
    ]))
    streams = info.get('streams', [])
    if len(streams) != 1 or streams[0].get('codec_name') != 'mp3' or streams[0].get('channels') != 1 or streams[0].get('sample_rate') != '24000':
        raise ValueError(f'{file}: expected mono 24 kHz MP3')
    s = float(info['format']['duration'])
    if not 0.2 <= s <= 120:
        raise ValueError(f'{file}: unreasonable duration {s}')
    # Decode the whole file, not just its header.
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(file), '-f', 'null', '-'], check=True)
    return round(s * 100)

def replace(manifest, src, out):
    manifest = pathlib.Path(manifest)
    src, out = pathlib.Path(src), pathlib.Path(out)
    if src.resolve() == out.resolve():
        raise ValueError('use a separate staging output directory')
    index = json.loads((src / 'index.json').read_text())
    where = {}
    for p in index['packs']:
        for k in p['lines']:
            if k in where:
                raise ValueError(f'duplicate existing voice key {k}')
            where[k] = p
    replacements = {}
    seen = set()
    for l in json.loads(manifest.read_text()):
        k = key(l['who'], l['ru'])
        if k in seen or k not in where:
            raise ValueError(f'duplicate or unknown voice: {l["who"]} | {l["ru"]}')
        seen.add(k)
        path = manifest.parent / l['file']
        replacements.setdefault(where[k]['name'], {})[k] = (path.read_bytes(), duration(path))
    if not replacements:
        raise ValueError('empty manifest')
    outputs = {}
    for p in index['packs']:
        changes = replacements.get(p['name'])
        if not changes:
            continue
        original = (src / (p['name'] + '.bin')).read_bytes()
        if digest(original) != p['v']:
            raise ValueError(f'pack hash mismatch: {p["name"]}')
        entries = unpack(original)
        if set(entries) != set(p['lines']):
            raise ValueError(f'pack/index keys differ: {p["name"]}')
        for k, (data, cents) in changes.items():
            entries[k] = data
            p['lines'][k] = cents
        body = pack(entries)
        if unpack(body) != entries:
            raise ValueError('round-trip check failed')
        p['v'] = digest(body)
        outputs[p['name'] + '.bin'] = body
    outputs['index.json'] = json.dumps(index, separators=(',', ':')).encode()
    out.mkdir(parents=True, exist_ok=True)
    # Stage all bytes before replacing each destination; source is never changed.
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        for filename, data in outputs.items():
            (pathlib.Path(tmp) / filename).write_bytes(data)
        for filename in outputs:
            (pathlib.Path(tmp) / filename).replace(out / filename)
    print(f'{len(seen)} voices replaced in {len(replacements)} packs. Other packs and keys preserved.')

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('manifest', type=pathlib.Path)
    p.add_argument('--voice-dir', type=pathlib.Path, default=pathlib.Path('voice'))
    p.add_argument('--out', type=pathlib.Path, required=True)
    a = p.parse_args()
    replace(a.manifest, a.voice_dir, a.out)

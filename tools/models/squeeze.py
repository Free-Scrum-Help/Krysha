"""Makes the copies people download, from what's in models/: every shape squeezed to about two fifths, with nothing lost,
and every picture at half size for phones. Run it again whenever something in models/ changes:  python tools/models/squeeze.py
   models/z/name.z          name.bin with each column of numbers written as steps from the one before, a byte at a time, then deflated
   models/small/name.webp   name.webp, half as wide and half as high (or just a copy, if it was small already)
src/assets.js puts them back together. tools/test-squeezed.mjs checks that it gets back exactly what went in."""
import io, json, pathlib, struct, sys, zlib
import numpy as np
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent.parent.parent / 'models'; SIZE = dict(uint8=1, int8=1, uint16=2, int16=2, float32=4, uint32=4); U = {1: np.uint8, 2: np.uint16, 4: np.uint32}
def squeeze(d):
    n = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + n]); body = d[4 + n:]; out = [d[:4 + n], struct.pack('<I', len(body))]; end = 0
    for t, at, count, wide in sorted(h['arrays'].values(), key=lambda a: a[1]):
        assert not any(body[end:at]), 'something between the arrays'; b = SIZE[t]; end = at + count * b; w = wide if wide and count % wide == 0 else 1; v = np.frombuffer(body[at:end], U[b]).reshape(-1, w)
        if t != 'float32' and len(v): v = np.concatenate([v[:1], v[1:] - v[:-1]])
        out.append(np.frombuffer(v.T.tobytes(), np.uint8).reshape(-1, b).T.tobytes())
    assert not any(body[end:]); return zlib.compress(b''.join(out), 9)
if __name__ == '__main__':
    a = b = c = e = 0
    for k in ('z', 'small'): (HERE / k).mkdir(exist_ok=True); [f.unlink() for f in (HERE / k).iterdir()]
    for f in sorted(HERE.glob('*.bin')): d = f.read_bytes(); z = squeeze(d); (HERE / 'z' / (f.stem + '.z')).write_bytes(z); a += len(d); b += len(z)
    for f in sorted(HERE.glob('*.webp')):
        d = f.read_bytes(); im = Image.open(io.BytesIO(d)); c += len(d)
        if im.width > 256: o = io.BytesIO(); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(o, 'webp', quality=88, method=6, exact=True); d = o.getvalue()
        (HERE / 'small' / f.name).write_bytes(d); e += len(d)
    print(f'shapes {a / 1e6:.1f} to {b / 1e6:.1f} MB, pictures {c / 1e6:.1f} to {e / 1e6:.1f} MB')

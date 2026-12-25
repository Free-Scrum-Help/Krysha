import json, struct, numpy as np
def pack(path, head, arrays):
    """One file: length, JSON header, then the numbers. arrays: name -> ndarray"""
    blob = b''; idx = {}
    for k, a in arrays.items():
        a = np.ascontiguousarray(a); blob += b'\0' * (-len(blob) % 4); idx[k] = [str(a.dtype), len(blob), int(a.size), int(a.shape[1]) if a.ndim > 1 else 1]; blob += a.tobytes()
    j = json.dumps({**head, 'arrays': idx}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(path, 'wb').write(struct.pack('<I', len(j)) + j + blob); return len(blob) + len(j)
def q16(p):
    lo, hi = p.min(0), p.max(0); s = np.maximum(hi - lo, 1e-6); return np.round((p - lo) / s * 65535).astype(np.uint16), lo.tolist(), s.tolist()
def n8(n):
    n = n / (np.linalg.norm(n, axis=1)[:,None] + 1e-9); return np.column_stack([np.round(n * 127), np.zeros(len(n))]).astype(np.int8)

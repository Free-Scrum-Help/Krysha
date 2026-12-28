"""Is this the same person? Compares a new recording with one that's already been chosen, however many lines are in either.
   python tools/voice/same.py <the chosen one>.mp3 <the new one>.mp3 [another.mp3 ...] <speaker model>.onnx
Give it at least twenty seconds of talking on each side: a line or two isn't enough to tell.
   What we've measured: halves of one recording, 0.70 to 0.86. Separate recordings from one saved voice, 0.67 to 0.78. Separate takes made from a description, 0.56 to 0.66, and those are different men.
   So with a saved voice 0.70 will do, as long as the pitch is within 15% of the chosen one's. Pitch is what people notice first.
Needs numpy, sherpa-onnx and ffmpeg. The speaker model's the one listen.py uses."""
import subprocess, sys
import numpy as np, sherpa_onnx as so
RATE, PIECE = 16000, 4
def talk(f):
    """Only the talking, with the gaps taken out"""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(RATE), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = len(x) // 320; e = np.sqrt((x[:n * 320].reshape(n, 320) ** 2).mean(1)); loud = e > max(0.004, np.percentile(e, 90) * 0.05); keep = np.convolve(loud, np.ones(9), 'same') > 0; return x[:n * 320].reshape(n, 320)[keep].ravel()
def person(x, model):
    v = []
    for i in range(0, max(1, len(x) - RATE * PIECE // 2), RATE * PIECE):
        s = model.create_stream(); s.accept_waveform(RATE, x[i:i + RATE * PIECE]); s.input_finished(); e = np.array(model.compute(s)); v.append(e / np.linalg.norm(e))
    v = np.sum(v, 0); return v / np.linalg.norm(v)
def pitch(x):
    """How high he talks, in Hz: the middle one of all the moments you can hear a note in"""
    p, w = [], np.hanning(1024); lo, hi = RATE // 260, RATE // 60
    for i in range(0, len(x) - 1024, 512):
        c = np.correlate(x[i:i + 1024] * w, x[i:i + 1024] * w, 'full')[1023:]; k = int(np.argmax(c[lo:hi])) + lo
        if c[k] > 0.45 * c[0] > 0: p.append(RATE / k)
    return float(np.median(p)) if p else 0.0
if __name__ == '__main__':
    *files, m = sys.argv[1:]; model = so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=m, num_threads=2)); x = talk(files[0]); one, note = person(x, model), pitch(x); print(f"      {note:3.0f} Hz  {files[0]}  the chosen one")
    for f in files[1:]:
        x = talk(f); a, h = float(one @ person(x, model)), pitch(x); print(f"{a:.2f}  {h:3.0f} Hz  {f}  {'do it again: not him' if a < 0.7 else 'do it again: too high' if h > note * 1.15 else 'do it again: too low' if h < note * 0.85 else 'fine'}")

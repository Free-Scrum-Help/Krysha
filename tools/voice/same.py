"""Is this the same person? Compares a new recording with one that's already been chosen, however many lines are in either.
   python tools/voice/same.py <the chosen one>.mp3 <the new one>.mp3 [another.mp3 ...] <speaker model>.onnx
Give it at least twenty seconds of talking on each side: a line or two isn't enough to tell.
   What we've measured: one voice against itself, 0.83 to 0.97. Separate takes made from the same description, 0.56 to 0.66, and those are different men.
   Between 0.72 and 0.8 he's drifting, so listen to it.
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
if __name__ == '__main__':
    *files, m = sys.argv[1:]; model = so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=m, num_threads=2)); one = person(talk(files[0]), model)
    for f in files[1:]: a = float(one @ person(talk(f), model)); print(f"{a:.2f}  {f}  {'the same person' if a >= 0.8 else 'not sure: listen to it' if a >= 0.72 else 'SOMEBODY ELSE'}")

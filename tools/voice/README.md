# Recording the voices

You need Node, Python, ffmpeg, `pip install sherpa-onnx soundfile scipy numpy`, and two models from the [sherpa-onnx releases](https://github.com/k2-fsa/sherpa-onnx/releases): Supertonic 3 (under `tts-models`) and GigaAM v2 for Russian (under `asr-models`, the transducer one).

```
node tools/voice/lines.mjs lines.json
python tools/voice/speak.py lines.json <supertonic folder> <gigaam folder> <a folder for the takes>
python tools/voice/breathe.py lines.json <gigaam folder> <the takes> <another folder>
python tools/voice/pack.py lines.json <that folder>
```

- `lines.mjs` finds every line in the code.
- `speak.py` records the ones that are new or have changed, listens to each one, and does it again if the words came out wrong. All of them takes about an hour. `log.txt` in the takes folder says what it heard. The table at the top says who sounds like what.
- `breathe.py` finds where each sentence ends and leaves a proper pause there, because the voice runs them together.
- `pack.py` puts each chapter's lines into one file in `voice/`, and writes `voice/index.json`.
- `listen.py` checks recordings that came from anywhere: the words, whether each person sounds like one person all the way through, how fast they talk, and whether two people sound the same. Run it on every batch of new voices. [What we're recording next](../../docs/voice/recording.md).
- `same.py` says whether a new recording is the same person as one that's already been chosen, and talks at the same height. Kostya's is `docs/voice/kostya-reference.mp3`.

## The English voices

They're British, and everybody has one of their own: `british.py` says who sounds like what. [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) listens to somebody say a few sentences and then acts their lines, so what matters most is who it starts from.

You also need `pip install onnxruntime num2words praat-parselmouth onnx piper-tts`. From the sherpa-onnx releases: Kokoro multi-lang v1.0, vits-piper-en_GB-vctk-medium, Pocket TTS, Parakeet TDT 0.6B v2 to listen back, and a WeSpeaker English speaker model.

```
node tools/voice/lines.mjs lines-en.json en
python tools/voice/speak_en.py lines-en.json <kokoro>,<vctk> <pocket> <parakeet> <speaker model>.onnx <a folder for the takes>
python tools/voice/check_cast.py lines-en.json <that folder>
python tools/voice/pack_en.py lines-en.json <that folder>
```

- It only records what's new or changed. All of it takes about five hours. `log.txt` says what it heard.
- Every take's checked four ways: the right words, the same person, how natural it is, and whether it's still British. That last one matters: a voice that's called British can come out American, and it's the r's that give it away.
- Some lines won't come out right however often you ask, usually because a first word gets swallowed. Take those recordings away and run it again with `PIECES=1 AGAIN=1` in front: it records them a sentence at a time and puts them together. A different number after `AGAIN` gives different takes.
- It takes more and more memory as it goes. `ROOM=3500` makes it stop when it's had that many megabytes, so run it again until it says `all done`.
- Names are spelt out near the top of `speak_en.py`. If one's said wrong, change it there.
- `AGAIN=1` has a different go at whatever isn't there, for lines that came out badly and were deleted.
- The recordings go in `voice/en`. The choice only shows in Settings once there are some, and a line that isn't recorded is said in Russian.

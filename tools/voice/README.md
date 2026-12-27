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

## Replacing individual takes without regenerating the cast

For a reviewed external recording, export each line to mono MP3 at 24 kHz.
Create a JSON manifest using the exact `who` and Russian text from `lines.mjs`:
```json
[{"who":"me","ru":"Сам донесу.","file":"takes/me-line.mp3"}]
```
File paths are relative to the manifest. Run:
```sh
python tools/voice/replace.py approved.json --voice-dir voice --out staging-voice
```
This checks and decodes each replacement, validates the original pack hash, preserves
all existing dialogue keys and stages just the changed packs and index. Review
those files, then copy them over the corresponding files in `voice/`. Keep the
approved replacements separately: a full Supertonic regeneration and pack.py
run can overwrite them. The original generation workflow is not modified.

See [the Russian voice pilot](../../docs/voice/README.md) for casting and review.

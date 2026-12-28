# Kostya: saved-profile identity audition

Reference: [approved first five lines](kostya-reference.mp3) (dev). Four new fictional saved Sound profiles were created with Igor's approval and independently used via their saved IDs. Each test is the same three lines, in the same order and timed script; these are **review-only, not gameplay replacements**.

| Candidate | Similarity to approved recording | Detected voiced/near-voiced seconds | Decision |
| --- | ---: | ---: | --- |
| [1](kostya-saved-1.mp3) | 0.62 | 17.50 | Reject |
| [2](kostya-saved-2.mp3) | 0.70 | 16.60 | Reject |
| [3](kostya-saved-3.mp3) | 0.70 | 20.46 | Reject |
| [4](kostya-saved-4.mp3) | 0.68 | 17.44 | Reject |

`same.py` control (reference against itself): **1.00**. The reference contains 18.34 seconds after the tool's speech gate; three candidates are below the recommended 20 seconds too. Thus the scores are indicative, not definitive long-sample measurements, but none reaches either the listening band (0.72–0.80) or the acceptance threshold (0.80). I could not validate Russian pronunciation by ear.

The lines:
1. Десять лет назад отец купил билет до этого вокзала. В четверг он погиб. А поезд был в понедельник.
2. Он купил билет сюда. А дошёл я. Через двадцать один год.
3. Из его дела пропал один лист. На той неделе мне подсунули его под дверь. Ни записки, ни имени.

Reproduce:
```sh
python tools/voice/same.py docs/voice/kostya-reference.mp3 docs/voice/kostya-saved-{1,2,3,4}.mp3 <speaker-model>.onnx
```

## Why recording stops here

The selected five lines were assembled from longer source takes (lines 1–4 from a long recording, line 5 from a corrective recording). Signed continuations exist for those long recordings, not for the edited five. Continuing them uses their last 30 seconds, not the selected five; the tool does not support importing the edited reference or creating a saved profile directly from audio. Reusing prior B's saved ID did not reliably maintain identity. The four new profiles likewise did not pass.

No more description-only takes, no new 36-line batch and no runtime replacement. The previous approved reference remains unchanged. The IDs remain private to Igor's Sound workspace; none has been selected as Kostya. Next step is either Igor selecting an alternative as a *new* reference (then verify three independent recordings against that reference before rollout), or using a workflow that can explicitly condition on the approved recording.

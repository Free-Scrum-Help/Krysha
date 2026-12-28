# Candidate 1: selected Kostya, pronunciation and consistency checks

Igor selected [Candidate 1](kostya-saved-1.mp3) as the desired voice. Its saved profile has been confirmed; all three independent recordings used that identical saved `voice_id` and the established 36-line script. **Review only; no runtime change.** The old reference remains intact.

| Recording | Lines | Similarity to selected audition | Speech after gate |
| --- | --- | ---: | ---: |
| [Take 1](kostya-c1-take1.mp3) | 1–12 | 0.78 | 42.26 s |
| [Take 2](kostya-c1-take2.mp3) | 13–24 | 0.68 | 28.78 s |
| [Take 3](kostya-c1-take3.mp3) | 25–36 | 0.74 | 21.78 s |

Selected audition has 17.50 s after the speech gate (below the recommended 20 s), so comparison with it is indicative. Pairwise scores between the three longer takes are 0.76 (1–2), 0.78 (1–3) and 0.67 (2–3); none reaches 0.80. The full batch therefore fails the identity gate even when measured without the short reference.

```sh
python tools/voice/same.py docs/voice/kostya-saved-1.mp3 docs/voice/kostya-c1-take{1,2,3}.mp3 <speaker-model>.onnx
```

The selected audition has a matching signed continuation. One targeted continuation from it was attempted, but Sound blocked the clip. No retry or substitution was made.

## Russian pronunciation/word recognition

Russian GigaAM v2 recognised all 36 lines individually after selecting the silences between them. 28/36 matched the project's normalised character comparison exactly. Two exceeded its 0.12 error threshold (lines 5 and 29); the other six non-zero mismatches are also marked for a human check. Some might be recognition mistakes rather than speech mistakes, especially initials and inflections. Full line-level expected and recognised text is in [the audit](kostya-c1-words.json). The three audio files retain original timing and pauses.

| Line | Expected / stress target | Recogniser heard |
| --- | --- | --- |
| 2 | А дошёл я | подошёл я |
| 5 | С по́езда | с пояса |
| 6 | Дёмин эн, с завода | демин н завода |
| 8 | четыреста двена́дцать | четыреста двенадцати |
| 11 | Дёмин; на четырна́дцатое ма́я | дмин; на четнадцатого мая |
| 15 | бума́ги | ба муги |
| 29 | переда́ч | пиродяч |
| 32 | из вдов | ездов |

The original selected audition also transcribed «в четверг» as «в човерк»; the new take 1 recognises «в четверг» correctly in both occurrences. The script includes the game's STRESS cues for «де́ла», «по́езда» and «утра́»; the date, initial, family names and numbers are further listening priorities. Confirm the intended stress of the fictional surname «Лаврова» with Igor if in doubt.

I could not listen to the audio in this environment, so the recogniser cannot certify actual accent, vowel stress, naturalness or pronunciation. These are **possible** pronunciation defects, not an independent Russian native-speaker verdict. No production replacement until the identity and listening checks pass. Preserve the selected saved profile, the reference and the original dialogue.

## Review update

[19 replacement lines](review-19.mp3) from two new Candidate 1 sessions are indexed in the manifest. The remaining 453 entries are unchanged. The combined replacements score 0.80 at 96 Hz against the 100 Hz reference with same.py. Short individual lines vary. Please listen to «С поезда.» and «Мимо „Щита“.» in context, especially the proper name that automatic transcription spells phonetically. The two quieter sessions are unchanged. This is still a review asset.


# Kostya — complete Part 2 review handover

**472/472 distinct script lines represented in recorded review assets.** The last 31 unrecorded lines are now present in three short, whole-chapter recordings (33 lines including two neighbouring lines for chapter completeness). Same saved Candidate 1 voice, current dev script and reference `cc74768`. All 3 recordings pass the revised voice/pitch test.

| Recording | Chapters | Lines | Similarity | Pitch | Exact normalised words | Ending |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| [Take 1](take-01.mp3) | rudakov, granit, news | 13 | 0.779 | 101 Hz | 12/13 | recognised |
| [Take 2](take-02.mp3) | vesta, roof | 10 | 0.763 | 119 Hz | 9/10 | recognised |
| [Take 3](take-03.mp3) | six, towns | 10 | 0.732 | 108 Hz | 10/10 | recognised |

No significant ASR flags in the last 33 lines; two minor word differences. [Raw same.py output](same-check.txt) and [take 1 audit](audit-01.json), [take 2 audit](audit-02.json), [take 3 audit](audit-03.json). No direct native listening was available; ASR cannot certify accent, stress or naturalness.

## Full source handover

[Review source manifest](review-source-manifest.json) contains one exact key for every one of Kostya's 472 unique Part 2 lines, 96 chapters, 27 selected raw recordings, original audio paths, line intervals and review flags. The preferred complete-chapter corrections supersede the incomplete earlier rest take 2; keep the original pilot fares chapter for review because its replacement is considerably higher pitched. The selected «С поезда» correction is marked for pitch review. Earlier variants remain unchanged as alternatives.

[Export script](export-review.py) assembles the supplied recordings into individual mono 24 kHz MP3s, trimming only exterior silence, preserving interior pauses and applying one gain per source take. It writes a review-only replace.py manifest and a per-line review report. No automatic installation.

From the PR branch checkout:
```sh
python docs/voice/kostya-c1-final/export-review.py --repo-root . --out /tmp/kostya-review
```

Tested locally: **472 individual MP3s exported successfully**, one per exact script key. 118 clips retain one or more review flags (67 speaker/pitch, 36 word, 26 edge boundary, six significant word flags, one alternate-original indication; counts overlap). 354 have no listed flags, which is not equivalent to a native listening sign-off. All 472 are review-only. Human review is still required for the four earlier recording groups and any flagged wording/boundaries. Do not run the replacement workflow against live assets or merge dialogue into dev until the entire Part 2 cast is accepted, as agreed in the recording brief.

No game packs, index or runtime source changed in this checkpoint. Candidate 1 remains Kostya.

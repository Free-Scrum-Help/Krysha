# Kostya Candidate 1 — additional dialogue checkpoint

Igor approved the selected voice and asked for the rest of Kostya’s Part 2 lines. The latest dev script contains 472 distinct Kostya lines. The previous review included 36; **150 additional lines were recorded in five independent takes** from the same saved Candidate 1 ID. Batch 6 returned a generation failure, so no further batches were submitted. 286 lines remain. This is a review checkpoint, not a gameplay audio replacement.

| Take | New line IDs | Identity similarity | Exact normalised text | Significant word flags |
| --- | --- | ---: | ---: | ---: |
| [Take 1](take-01.mp3) | 1–30 | 0.600 | 26/30 | 0 |
| [Take 2](take-02.mp3) | 31–60 | 0.586 | 17/30 | 11 |
| [Take 3](take-03.mp3) | 61–90 | 0.664 | 30/30 | 0 |
| [Take 4](take-04.mp3) | 91–120 | 0.704 | 30/30 | 0 |
| [Take 5](take-05.mp3) | 121–150 | 0.669 | 27/30 | 0 |

Across 150 new lines: **130 exact normalised matches**, 9 small discrepancies, 11 above the repository’s 0.12 character-error threshold. All five takes fail the 0.80 identity gate. The original selected audition has 17.5 seconds after the speech gate, below the recommended 20 seconds, so scores are indicative.

The Russian ASR is GigaAM v2, using the game’s normalisation and error calculation. The audit JSON contains exact script keys, spoken text (including the game stress rules), recognised text, line boundaries, possible edge-silence trims, and word differences. No interior silence removed, no pitch processing, no edits to the game assets. The timings are review candidates, not verified cut points for deployment. No direct listening was available; accent and stress require a native listener.

## Files

- [Take 1 audit](audit-01.json).
- [Take 2 audit](audit-02.json).
- [Take 3 audit](audit-03.json).
- [Take 4 audit](audit-04.json).
- [Take 5 audit](audit-05.json).
- [Remaining exact-script lines](remaining.json) (286, not recorded).

## Next step

Retain Candidate 1 as Igor’s selection. Do not replace the runtime packs until the developers accept the voice consistency and Russian pronunciation. The prior 36-line pilot and the existing runtime voice assets are unchanged. The remaining exact-text list records the unfinished scope.

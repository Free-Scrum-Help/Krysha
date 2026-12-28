# Krysha 2 voice review (draft)

See [the developer recording brief](recording.md). The expanded Part 2 has 1,277
lines in 96 chapters. The PR is not ready to merge until each role's entire
part is reviewed. All Part 1 voice data is restored from dev; original Part 1
pilot takes are preserved in [the first PR commit](https://github.com/Free-Scrum-Help/Krysha/tree/15ee3ab4b53951fe3f3d2af4708fcd3dbb4387fd/docs/voice)
for later work in a separate PR.

The original Moscow arrival pilot remains 20 of the original 25 dialogue clips in the
`m-station` pack. The updated dev index was used as the source for replacement;
only that pack's index entry changes. No other part of the game is changed.

- [Original Moscow opening](moscow-before.mp3)
- [Pilot Moscow opening](moscow-after.mp3)
- [Pilot line metrics](pilot-review.json)
- [Part 2 casting coverage](cast-coverage.json)
- [Original casting notes](cast.md)

## Next review gate

The developers requested 14 lines of Kostya in one steady voice before proceeding.
No further character recording should begin until Igor approves the new audition.

### Kostya audition — ready for Igor

[Listen to all fourteen lines](kostya.mp3) (1:06; eight station lines, then the
six specified emotional tests in the brief's order). One continuous 79.3-second
take, cut on verified silent gaps, with excessive quiet gaps shortened. No pitch
shifting or voice effects. Speech levels matched to the pilot; the whisper is
quieter. One second of silence between clips for listening. MP3 mono 24 kHz.

The actual isolated clips were checked with the unmodified developer
`listen.py` using GigaAM v2 and the requested speaker embedding model:

- 14 lines, 0 flagged for another listen
- 0.77 average speaker similarity (target 0.65)
- 13.7 letters per second (target 11–14)
- «Сам донесу» now recognised as «сам донесу».

[Checker output](kostya-check.txt) and [per-line metrics](kostya-lines.json).
An approximate independent median-F0 measurement ranges 116.5–187.5 Hz,
so some lines remain higher than the old Kostya's 91–128 Hz; these estimates
are not a substitute for listening. The audio could not be auditioned by ear
in this chat; the test cannot confirm natural accent, word stress or acting.
Please review those and the voice identity across emotions. Nothing from this
audition has been installed in the game. Stop here until Igor approves.

Full repository validation on the updated PR branch: `tools/test-voices.mjs`
with all 253 actual voice packs present reports **All 3727 lines have a voice.**

## Revised older Kostya auditions — 28 December (approval on hold)

The first audition is superseded. [A/B review](kostya-options.md) includes both
new 14-line performances and the latest measurements. The former 136-line
work-in-progress is not approved, not installed and not part of this delivery.
Do not start the full cast recording until Igor selects an audition.

## Final script sync — 28 December

Baseline: dev c404372e1e3ea0c924550732739c7312bb00ff0c. All dev speech packs and index were retained, then the 20 exact-text matching station pilot recordings reapplied with replace.py. Five changed lines retain the latest dev recordings. The older Moscow opening MP3s and pilot metrics are historical comparisons, not recordings of the final script. The cast-coverage report has been refreshed for the final script. B is Igor’s preferred Kostya profile, with A as delivery reference only. The nine accepted B lines remain unchanged in the historical B audition. The next audition must be approved before the full 1,277-line rollout.


## 36-line Kostya B audition — review only, quality gate not met

[Listen to the new audition](kostya-next.mp3) (2:37).
[Exact line order and spoken stress annotations](kostya-next-lines.json) ·
[Unmodified listen.py result](kostya-next-check.txt) ·
[Per-line measurements and reference comparisons](kostya-next-metrics.json).

This follows recording.md: the two rewritten lines, the three alternate deliveries,
then 9 + 4 + 6 + 12 lines from the four chapters. Same saved B voice, no pitch shift,
no inner cuts, one gain per take, only a 2.8 dB exception on line 17 because it
was more than 8 dB quieter than the median of its take. The initial 158-second
take drifted higher. The review MP3 retains its first four lines and uses two
shorter continuous corrective takes for lines 5–18 and 19–36. One second of
silence between lines. Mono MP3, 24 kHz. The nine earlier approved B lines have
not been regenerated or modified.

| Metric | Initial pass | Review pass | Target |
| --- | ---: | ---: | ---: |
| Middle F0 within 95–120 Hz | 6/36 | 22/36 | around 95–120 Hz |
| Speaker similarity (listen.py) | 0.52 | 0.50 | ≥0.65 |
| Pace, letters/second | 11.0 | 10.4 | 11–14 |
| Flagged lines | 4 | 2 | 0 |

The review pass was chosen for its lower pitch and fewer flagged words, not
because it passed the speaker test. The recogniser flags the registry line
(initial and number expansion) and the speaker checker flags «С поезда.».
Mean cosine to the three previous reference lines is 0.42 (diagnostic only).
The pronunciation and naturalness have not been validated by a human listener.
No claim that the generated voice is ready for production. No new audition
takes were installed in any game pack. The full rollout remains blocked by
Igor's approval and the speaker-consistency finding. There is no further
script change in this PR.

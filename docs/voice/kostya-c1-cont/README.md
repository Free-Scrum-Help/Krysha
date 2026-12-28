# Kostya Candidate 1 — continuation checkpoint

Latest dev `cc74768` merged before recording. Fresh extraction: 3,727 total lines, 472 Kostya Part 2; no script change from the previous checkpoint. The new dev reference is initial pilot take 1 (100 Hz), similarity target 0.70 and pitch within 20%.

**17 takes, 306 scripted lines including 255 newly represented unique lines.** Total represented in the accumulated review recordings: 441/472. 31 still unrecorded. These are review assets only, not production-ready.

The two corrections of prior rest take 2 use complete chapters, including seven previously recorded neighbouring lines. Pilot correction combines the requested «С поезда» with the 12 lines of prior pilot take 3. All new chapters are kept whole and in script order, and checked for their ending. The previously failed generation (old batch 6) was left untouched; all chapters it intersects were held aside, rather than resubmitting the failed render.

| Take | Chapters | Lines | Similarity | Pitch Hz | Ending recognised | Significant word flags | Gate |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| [Take 1](take-01.mp3) | oldnames, square, sunday, third, witness | 21 | 0.704 | 108.8 | yes | 1 | pass |
| [Take 2](take-02.mp3) | archive, arsen, convoy | 16 | 0.761 | 116.8 | yes | 0 | pass |
| [Take 3](take-03.mp3) | station, fares | 13 | 0.570 | 172.0 | yes | 0 | review |
| [Take 4](take-04.mp3) | letters, fourth, done, lodgers | 18 | 0.741 | 94.1 | yes | 0 | pass |
| [Take 5](take-05.mp3) | cellar, wedding, tenth, typist, ribbon | 16 | 0.847 | 99.4 | yes | 0 | pass |
| [Take 6](take-06.mp3) | copies, safe, money, carriage, tender, dock | 22 | 0.734 | 113.5 | yes | 0 | pass |
| [Take 7](take-07.mp3) | morning, tea, thirtytwo, notice | 19 | 0.821 | 132.2 | yes | 2 | review |
| [Take 8](take-08.mp3) | dozers, potapov, names, water, keeper, kiosk | 21 | 0.811 | 141.6 | yes | 1 | review |
| [Take 9](take-09.mp3) | polling, slides, view, yards, cold, stations | 19 | 0.580 | 164.9 | yes | 0 | review |
| [Take 10](take-10.mp3) | nineteen, buttons, prices, judgeback, nobody | 20 | 0.848 | 100.6 | yes | 0 | pass |
| [Take 11](take-11.mp3) | daughter, operator, motorcade | 16 | 0.639 | 113.5 | yes | 0 | review |
| [Take 12](take-12.mp3) | half, hour, doors | 19 | 0.743 | 110.3 | yes | 0 | pass |
| [Take 13](take-13.mp3) | bus, double, tell, taxis, pencils | 20 | 0.632 | 100.6 | yes | 0 | review |
| [Take 14](take-14.mp3) | count, dawn | 16 | 0.747 | 111.9 | yes | 0 | pass |
| [Take 15](take-15.mp3) | first, customs, wires | 15 | 0.761 | 126.5 | yes | 0 | review |
| [Take 16](take-16.mp3) | wing, ours, bread | 17 | 0.841 | 115.1 | yes | 0 | pass |
| [Take 17](take-17.mp3) | loses, pipes, lastnight | 18 | 0.762 | 110.3 | yes | 0 | pass |

Across 306 scripted lines: 280 exact normalised matches, 22 minor discrepancies, 4 significant flags. 10/17 recordings pass the revised speaker and pitch checks; 17/17 end lines recognised within tolerance. No pitch shifting, internal pause trimming or gameplay replacement. Russian speech recognition is not a human pronunciation or stress check.

Take 03 (the prior pilot correction) recognises «С поезда» correctly and «передач» more closely, but its pitch is 172 Hz; it remains review-only. Both replacements for prior rest take 2 pass the new gate. Further rerecording of new takes that did not meet the gate is still outstanding.

## Files

- [Take 1 line audit](audit-01.json).
- [Take 2 line audit](audit-02.json).
- [Take 3 line audit](audit-03.json).
- [Take 4 line audit](audit-04.json).
- [Take 5 line audit](audit-05.json).
- [Take 6 line audit](audit-06.json).
- [Take 7 line audit](audit-07.json).
- [Take 8 line audit](audit-08.json).
- [Take 9 line audit](audit-09.json).
- [Take 10 line audit](audit-10.json).
- [Take 11 line audit](audit-11.json).
- [Take 12 line audit](audit-12.json).
- [Take 13 line audit](audit-13.json).
- [Take 14 line audit](audit-14.json).
- [Take 15 line audit](audit-15.json).
- [Take 16 line audit](audit-16.json).
- [Take 17 line audit](audit-17.json).
- [Unrecorded exact-script list](unrecorded.json).
- [Raw same.py output](same-check.txt).

Every audit lists the exact script keys, expected/recognised words, original take boundaries, and suggested edge trims; original interior pauses are intact. All clips are mono 24 kHz MP3 review copies. No existing runtime voice pack or index changed.

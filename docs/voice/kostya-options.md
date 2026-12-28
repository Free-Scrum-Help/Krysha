# Kostya — revised Part 2 casting choices

Two distinct fictional native Russian voice profiles, both rendered as one
continuous 88.5-second take per candidate, with the same fourteen exact lines.
These are the focused replacement takes after the first two failed the checker.
OpenAI Sound synthetic speech, no real person impersonated. The younger Part 1
profile remains in [cast.md](cast.md); neither new candidate is approved yet.

| | A — warmer, low baritone | B — darker, dry grain |
| --- | --- | --- |
| Listen | [kostya-a.mp3](kostya-a.mp3) (1:21) | [kostya-b.mp3](kostya-b.mp3) (1:24) |
| Speaker similarity (target ≥0.65) | **0.75** | 0.50 — below target |
| Lines flagged by listen.py | **0/14** | 2/14 (identity, not words) |
| Letters per second, including pauses | 10.6 | 10.2 |
| Median voiced F0, middle half of each line | 82.6–116.3 Hz | 82.0–142.8 Hz |
| Middle-half F0 in 95–120 Hz band | 8/14 | 11/14 |
| Active line RMS range | -26.2 to -20.3 dBFS | -33.5 to -18.1 dBFS |
| One gain applied to full take | +2.6 dB | -2.6 dB |
| Samples cut inside lines | 0 | 0 |

Both final recordings are mono 24 kHz MP3 and decode without errors. Each
line was cut only at verified outer quiet gaps; no time stretch, pitch shift,
inner-pause removal or individual line normalisation. One-second separations
are for the listening comparison only. Breath and natural delivery variations
within each line are retained. A few very quiet edge breaths may be affected
by the edge gate. The voiced pitch estimates use Praat autocorrelation;
whispers and short utterances have fewer reliable voiced frames. Do not
interpret F0 as a measurement of acting quality. The pace includes pauses,
as in the developer checker; it is not a between-pause speech-rate measurement.

GigaAM v2 explicitly recognised both «Сам донесу» and «С поезда» correctly
for both candidates. A passes the developer's speaker/word checker but falls
below 95 Hz on several lines (none exceeds 120 Hz in the middle-half median);
B fails speaker consistency and the angry line is above 120 Hz. B's flagged
lines are «С поезда» and «Сколько до Пятницкой?». B also shows high voiced
full-line medians on short replies despite lower middle-half estimates.
Neither is a perfect pass against the full brief. Recommend A for listening
review, not production acceptance. The assistant's audio playback is
unavailable, so human naturalness, stress, humour, emotional delivery,
and the intended whisper are not independently verified by ear.

- A: [checker log](kostya-a-check.txt), [per-line metrics](kostya-a-metrics.json)
- B: [checker log](kostya-b-check.txt), [per-line metrics](kostya-b-metrics.json)

The initial 96.9-second takes had stray or misrecognised words (A: 5 flagged,
0.52 similarity; B: 8 flagged, 0.64). No more takes were generated after the
one focused replacement each. No changes to game voice packs, including
the existing Moscow pilot, are made by this audition update. The full
1,228-line Part 2 rollout remains on hold until Igor approves a voice.

# Russian dialogue pilot — review before merge

Goal: native-sounding conversational Russian, consistent individual characters,
and a grounded dramatic performance rather than sped-up or pitch-shifted speech.
No script changes, new dialogue, game logic, vehicle changes, or map changes.

## Listen to the actual game recordings

| Scene | Existing dev recordings | Proposed recordings |
| --- | --- | --- |
| Part 1 — homecoming (18 lines) | [Before MP3](intro-before.mp3) (1:07) | [After MP3](intro-after.mp3) (1:31) |
| Part 2 — Moscow arrival (25 lines) | [Before MP3](moscow-before.mp3) (1:56) | [After MP3](moscow-after.mp3) (2:18) |

The previews contain the actual packed line audio in script order with equal
0.45-second separating gaps, not gameplay captures. No music, sound effects or
extra dialogue was intentionally added. [Exact script and per-line audio metrics](pilot-review.json).

## Casting direction

| Speaker key | Character | Intended performance |
| --- | --- | --- |
| me | Kostya | Young adult male, understated, direct, restrained; same profile across both parts |
| lyokha | Lyokha | Young adult male, lively, familiar, informal |
| mum | Mum | Older female, warm, weary, matter-of-fact |
| lad | Young hustler | Distinct young male, quick and cheeky |
| arsen | Arsen | Mature male, conversational, dry humour, warmer and more confident |
| nyura | Nyura | Older female, decisive, dry and unimpressed |

Separate fictional Russian voice profiles were created for each of these six
speaker keys. Reuse the same profile for every subsequent line for each character;
do not switch profiles between chapters. Cast the remaining 65 speaker keys
individually (71 speaker keys in the current extraction; generic roles may represent
multiple NPCs and should be split if developers want individual NPC identities).
The [cast coverage list](cast-coverage.json) is derived from the existing script.
The pilot is 43 of 2,769 extracted lines. Outside the two packs these characters
still have their original recordings. Roll out complete character bundles after
the voice casting is approved, not isolated takes in a production release.

## Technical checks

- Actual dev MP3s replaced by new mono 24 kHz MP3s, with dialogue keys preserved.
- Source pack hashes checked, pack offsets validated and round-tripped.
- All 43 new clips decoded by FFmpeg and durations recorded in the index.
- Existing script extraction checked against the new index using the game's
  own key function; all 180 pack paths checked against the dev repository tree.
- Only the two intended packs and their corresponding index entries changed.
- Timed recording boundaries and long silent gaps were inspected numerically.
  Excessive gaps were shortened; levels were matched to the existing clips.
- The full local test-voices checker was not run because the other 178 binary
  packs were not downloaded. Run it on a complete checkout as below.

## Review gate

This is a draft recording pilot, not an approved cast. The assistant could not
audition the speech or run Russian ASR in this environment. A Russian-speaking
reviewer must compare the exact transcript, natural stress, pronunciation,
expression, clipping/line boundaries, speaker identity, absence of extraneous
audio, and relative volume. Some new lines and both complete scenes are longer;
check subtitle duration, driving scene timing, interrupted speech and pacing in-game.
Please also listen in normal gameplay with spatial audio and the original ambience.
Confirm use of the new synthetic recordings before production integration.

On a complete checkout:
```sh
node tools/voice/lines.mjs /tmp/krysha-lines.json
node tools/test-voices.mjs /tmp/krysha-lines.json
```
The engine and its lip-sync code are unchanged. If the cast is approved, complete
each recurring character throughout both parts, then move through other named
roles and individual ambient speakers. Preserve the exact same voice identity
per character and repeat the listening and integration checks before merge.

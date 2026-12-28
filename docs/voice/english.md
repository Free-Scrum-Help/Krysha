# Krysha 2 English voice preview

In Moscow, open Settings and select English (preview) under Dialogue. Subtitles use a separate setting. Russian is the default. A cue missing from the English index uses the existing Russian lookup, which can fall back to subtitles if Russian audio is unavailable.

## Coverage

1268 distinct clips cover 1271 of 1293 scripted cue occurrences in 96 chapters. Counts include alternative answers and retries. A repeated line within a chapter can share a clip. This release covers Part 2 story dialogue only.

English packs live under `voice/en`. The lookup hashes the chapter, speaker, English text and Russian text. The same Russian question can mean “Who had the pen?” in one chapter and “Who from?” in another. A subtitle edit changes the lookup key. Run `node tools/voice/check-english.mjs` from the project root after edits to spot obsolete audio.

[English cast and reusable profiles](english-cast.md)

## Listening checks

Automated English transcription flagged possible word and timing issues. It cannot certify pronunciation, accent, voice consistency or acting. Listen in game before merging.

- At the station, check the bag chase, Arsen’s directions and Nyura’s rent. Compare the station lad with Senka when he recognises Kostya.
- At the decree quiz, try the wrong answers and the correct answer. Check both the retry and the stamp reveal.
- Compare the voice on line five with Karelin. The telephone effect uses the same voice with reduced bandwidth. Check whether the younger delivery is convincing.
- In the taxis, dawn and last-night scenes, check the beginnings and endings of Rudakov’s lines. The pauses between takes were short.
- Check Russian names, money, dates and street names against the subtitles. Listen to the changes in delivery around the last conversation with Lavrova.
- Switch between Russian and English, reload the save, then test in Part 1. Part 1 should keep its existing recordings.

## Cues awaiting English audio

The list uses chapter and source occurrence, including alternative branches. Masha’s recordings are outstanding. The linked takes are for listening review only. Check names, the word “roofs”, and the two spoken numbers against the script. These takes are excluded from playback until reviewed.

| Cue | Speaker | English |
| --- | --- | --- |
| [m-station-9](english-review/m-station-9.mp3) | me | How much to Pyatnitskaya? |
| [m-square-12](english-review/m-square-12.mp3) | me | Nikolai. |
| m-rudakov-13 | masha | Mum’s in the shop. She’s only been two hours. |
| m-six-12 | masha | You’re fifteen minutes late. I’ve written it down. |
| m-six-14 | masha | Does he like soup? |
| [m-letters-3](english-review/m-letters-3.mp3) | babushka | Not yet. This is my forty-first. |
| [m-convoy-7](english-review/m-convoy-7.mp3) | me | Roofs. |
| [m-print-10](english-review/m-print-10.mp3) | me | Lavrova’ll want it framed. |
| [m-comrade-9](english-review/m-comrade-9.mp3) | me | Don’t talk, Seryozha. |
| m-thirtytwo-7 | masha | He said six o’clock. |
| m-thirtytwo-9 | masha | It is six o’clock. |
| m-thirtytwo-10 | masha | I made the soup. I made too much. |
| [m-polling-4](english-review/m-polling-4.mp3) | tanya | Four thousand and nine for the goalkeeper. |
| m-slides-5 | masha | Dad said these were a kind of fairy tale. |
| m-slides-7 | masha | You’re the councillor. You go first. |
| [m-yards-7](english-review/m-yards-7.mp3) | me | Roofs. |
| [m-ballots-4](english-review/m-ballots-4.mp3) | me | Karelin, Karelin, Karelin. And under those… Dyomin. A whole box of me. |
| [m-dawn-4](english-review/m-dawn-4.mp3) | me | Whose? |
| m-wing-1 | masha | I don’t live here. I only read to them. It’s that one, behind the trees. It’s very nice. It’s got a stork on it. |
| m-wing-3 | masha | That’s what they’d like to know. |
| m-wing-10 | masha | Is there going to be a door? |
| m-wing-12 | masha | Can they keep the stork? |

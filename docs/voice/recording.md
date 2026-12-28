# Recording the new voices

Igor's listened to the pilot in #28 and he likes the new voices. So everybody's getting one.

There are 3,727 lines, and nobody can change voice halfway through a story, so we'll do it a whole game at a time.

| | What | Lines | When it goes live |
| --- | --- | --- | --- |
| 1 | Kostya: a saved voice, as close as you can get to `kostya-reference.mp3`, and 36 lines in it | 36 | Nothing yet. Igor listens first |
| 2 | **All of Krysha 2. The new script's finished and in the game, all 96 chapters of it, so this isn't on hold any more.** Start once Igor's said yes to Kostya | 1,277 | When every one's in |
| 3 | Krysha 1: the main story and Katya's | 1,049 | With step 4 |
| 4 | Krysha 1: favours, the street, shops and radio | 1,401 | When every one's in |

Krysha 2 first because it's one story from beginning to end, and it's half the size of the other one. Its packs all start with `m-`, and none of them are used in Krysha 1.

## 1. First, Kostya

He's the one you hear most: 861 lines, 472 of them in Krysha 2. In the pilot he isn't one person yet. His voice goes from about 105 Hz to 229 Hz from line to line, where the old one stays between 91 and 128. Some of his lines sound like a boy, some like a man of fifty. He's also slow: 9 letters a second, where 11 to 14 is normal talk.

**The test was fourteen of his Krysha 2 lines, and it's done**: the eight in `m-station`, numbered 1 to 8, and these six from the new chapters, 9 to 14, so we'd hear him in every mood:

| Pack | How | Line |
| --- | --- | --- |
| `m-dawn` | Angry, so quieter | Вы убили человека и не спросили, кому это надо. |
| `m-motorcade` | Nearly whispering, with a gun in his pocket | Десять метров. Он ко мне спиной. Отсчитывает мелочь за свечку. |
| `m-tell` | Owning up to something, on live television | Я ударил человека по имени Геннадий, потому что он не заплатил. Ему был сорок один. Я к нему потом ездил. Он мне чаю налил. |
| `m-pipes` | It's just dawned on him, and it's his own fault | Указ номер пять. Его никто не отменил. Пятая линия три года звонит в моей приёмной, а я ни разу не спросил зачем. |
| `m-lastnight` | Tired out, twenty-one years later | Он купил билет сюда. А дошёл я. Через двадцать один год. |
| `m-bus` | Joking, with a straight face | Тогда в нём был бы медведь. |

He's twenty when Krysha 1 starts and about thirty in Krysha 2. Low, dry, quiet, never in a hurry but never slow. He doesn't act. When he's angry he gets quieter.

**Igor's picked, 28 December: Kostya is the man in [`kostya-reference.mp3`](kostya-reference.mp3).** That's the first five lines of the 36-line recording. The other 31 came from a second take, and they're somebody else, and so is the B he liked before. Three takes from one description gave us three men.

**So don't make him from a description again. Save him once, and use the saved voice for every line.** Part 2 says how. Then record these 36 again, all of them, in the saved voice:

- Lines 1, 13, 2, 3 and 7 of the test, in that order: the five in the reference. Say them the way they're said there.
- All of his lines in `m-room`, `m-note`, `m-meter` and `m-fares`: 9, 4, 6 and 12.

Do them in **three separate recordings** on purpose, so we can see that he's the same man in all three. Check each one: `python tools/voice/same.py docs/voice/kostya-reference.mp3 <take>.mp3 <speaker model>.onnx`. It should say 0.8 or more, and so should the three against each other. Put them in `docs/voice/kostya-next.mp3`, and wait for a yes before going on. The nine B lines he liked before (4, 5, 6, 8 to 12 and 14) get recorded again with the rest of his part.

What still goes for him and everybody else:

- **Around 95 to 120 Hz for Kostya.** Never shift the pitch.
- **Leave the pauses alone, and the breaths.** Don't trim silence inside a line.
- **Don't level the lines one by one.** Set the loudness once for a take. The only exception: lift a line that's more than 8 dB quieter than the rest, or the street noise in the game will drown it.
- **Every mood should sound different.** He's talking to one person across a table, not reading.

Arsen's how it should be. He's the same man in all eleven lines, and he still sounds alive.

**The words changed on 28 December.** Every line's been read again by eye for its Russian: about 260 were reworded, and Kostya now says his choices out loud, so there are 68 more lines than there were. Run `node tools/voice/lines.mjs lines.json` again before you record anything, and don't work from an old list.

## 2. How to keep somebody the same person

The sound tool makes a new voice every time you describe one, even if the description's word for word the same. So:

- **Save each person's voice once, and use it by its ID.** Other people who've used the Codex Sound plugin say it can create a voice, list the saved ones, and take a `voice_id` when it speaks (`sound.create_voice`, `sound.list_voices`, `sound.get_voice`). We haven't tried it ourselves, so look at what your tool really offers. Write the ID in `docs/voice/cast.md` next to the description. If it asks for permission to save a voice in the account, ask Igor.
- **Or carry on from a take you've got.** The tool also saves a `.dat` file next to each recording, so it can be continued. If you've still got the one for a take Igor's picked, that's the best way of all: it's him. Try it, and check with `same.py`.
- **If you can't do either, stop and say so in the pull request.** Don't send another take made from a description.
- **Check every take with `same.py`** against the first one Igor said yes to.
- **Record one character at a time, in long takes.** Give it as many of their lines as fit in one recording, one after another, with a second of silence between them. Then cut it up at the silences.
- **Keep everybody's description and voice ID in one file**, `docs/voice/cast.md`, so step 3 can use them too.
- **Check the take before you cut it.** A voice can change partway through. If it has, do the whole take again.
- Any line that comes out wrong: do it again along with a few of their other lines, not by itself.

## 3. Who's in Krysha 2

| | Lines | Who they are and how they talk |
| --- | --- | --- |
| `me` | 472 | Kostya. See above. He starts as nobody and ends as President, and he never learns to talk like one |
| `lavrova` | 111 | Kept his father's file for ten years. Older, educated, exact, kind underneath. She used to run an office, and you can hear it |
| `grachyov` | 66 | The colonel. Polite, friendly, unhurried. He never raises his voice, and that's what's frightening |
| `arsen` | 36 | A taxi driver. Eleven are done, and they're right. Same voice for the rest |
| `zhenya` | 36 | A reporter, about thirty. Quick, sharp, tired, funny |
| `tanya` | 34 | A student who runs his first campaign from a kitchen. Fast, clever, sure she's right. In her last chapter she isn't |
| `lebedev` | 33 | Shares an office with Kostya. Young, light, ironic, likes him |
| `judge` | 30 | Sotnikova, the one judge who never took an envelope. Fifties, dry as paper. She's the funniest person in it, and never lets on |
| `rudakov` | 30 | A militsiya major with four men and one car. Slow, deep, stubborn, a bit sad |
| `rosa` | 29 | Rosa Karlovna, a bookkeeper, seventy or so. Precise, sing-song, delighted by other people's sums |
| `belova` | 29 | Runs election campaigns. Brisk, amused, always thinking of the next thing |
| `nyura` | 26 | His landlady, past eighty. Loud, bossy, sings. Three are done, and they're right. Same voice for the rest |
| `pilyugin` | 25 | A small, nervous man who counts everything. High, fast, frightened, proud of his sums |
| `senka` | 20 | He's a street lad of sixteen or so at first, and in a suit by the end. Cheeky, out of breath |
| `orlov` | 19 | One of the richest men in the country. Bored, soft, used to being listened to |
| `karelin` | 17 | A politician. Smooth, empty, a good voice he's proud of |
| `mum` | 14 | Ten years older than in Krysha 1. Warm and dry |
| `foreman` | 13 | Stepanych, from the factory at home. Old, hoarse, slow to anger |
| `masha` | 12 | A little girl. She's six the first time and about thirteen the last. Serious, bossy, not cute |
| `potapov` | 12 | A crooked councillor. Fat, jolly, sweating. Something happens to him near the end that he can't explain |
| `engineer` | 11 | Polite, precise, gone a bit mad from being right |
| `keeper` | 11 | A retired goalkeeper who's got into parliament. Huge, slow, kind, not clever, and he knows it |
| `stroev` | 10 | Builder, and Karelin's son-in-law. About thirty, pleased with himself |
| `host` | 9 | A television presenter |
| `double` | 7 | An actor who's paid to be Kostya. Big, trained, terrified, loves it once he's started |
| `yegorych`, `inspector` | 6 each | A stoker, very old, slow, warm. A telephone inspector, thin and frightened |
| `operator`, `alina` | 5 each | She worked the Kremlin switchboard for twenty years: soft, close, perfect diction. Karelin's daughter: young, tired, polite |
| `porter`, `typist` | 3 each | A very old doorman who's seen everybody come and go. A typist, about sixty, whispering |
| `five` | 2 | The voice on the telephone. **It has to be `karelin`, twenty years younger, down a bad line.** People work out who it is from the voice |
| `guard`, `worker`, `lad`, `clerk`, `rival`, `babushka`, `man`, `woman`, `drunk`, `klava`, `militsiya` | 135 | All sorts of people with a few lines each. A new voice for each scene, and nobody the same |

Read the whole scene before you record any of it. `node tools/voice/lines.mjs lines.json` gives you every line in order, with the English next to it, so you can see what each one's an answer to.

## 4. The rules

- **Say exactly what's written**, nothing before it and nothing after. Numbers are written as numbers: «Кабинет 412» is said «четыреста двенадцать».
- **Get the stress right.** We can't check it with a program, and one wrong stress turns a good sentence into nonsense: «кабель сто́ит» is what it costs, «кабель стои́т» is a cable standing up. Every word that can go two ways has its right stress written down under `STRESS` in [`tools/voice/speak.py`](../../tools/voice/speak.py). Go by that list. If you aren't sure about a word that isn't on it, say so in the pull request and Igor will listen to it.
- 11 to 14 letters a second for ordinary talk, not counting the pauses. Slower where the scene asks for it. Never cut a pause to get there.
- Trim the silence before and after a line, never inside it. Set the loudness once for a person's whole take, not line by line.
- Voice only: no music, no room, no street. The game adds those.
- Mono MP3, 24 kHz, as loud as the pilot. No more than a tenth of a second of silence at the start, and two tenths at the end.
- Nobody real. Don't describe a voice by naming an actor or a politician.
- Leave any marks the tool puts in the sound to show it's computer-made, and keep `voice/CREDITS.md` up to date.

## 5. Before you send it

```
node tools/voice/lines.mjs lines.json
node tools/test-voices.mjs lines.json
python tools/voice/listen.py lines.json voice <gigaam folder> <speaker model>.onnx m-
```

`listen.py` is new. It checks the words, that each person's one person all the way through, how fast they talk, and that no two people sound the same. The top of the file says where to get what it needs. On the recordings in the game now it finds eleven lines to look at out of 1,228. On the pilot it finds Kostya.

**Everybody has to come out at 0.55 or more, and the first six people in the table in part 3 at 0.65 or more.** A shout or a whisper can come out lower and still be right. If you've listened and it's right, say which ones in the pull request.

## 6. How to hand it over

- **Carry on in #28.** Bring `dev` into it first: `voice/index.json` and `tools/voice/README.md` have both changed since, so they'll clash. For the index, take the one on `dev` and put your lines back in with `replace.py`.
- Make it Krysha 2 and nothing else: put `voice/home.bin` back as it is on `dev`, along with its part of `voice/index.json`, and keep those takes for step 3. One of Kostya's lines in it has changed since: it's «Какой снег? Май был.» now.
- Finish one person, check them, push them, then start the next. That way nothing gets lost.
- Tell us when all 1,277 are in. We'll check it, play the whole of Krysha 2 with it, and send Igor every scene to listen to.
- Then the same again for Krysha 1, in a new pull request.

# Krysha (Крыша)

An open-city game set in Zavodogorsk, a made-up Russian factory town, after the Soviet Union ended.

You're twenty and you've just come home from the army. The country you served has gone, your mum's savings will buy a pair of boots, and the factory pays its workers in saucepans. But every kiosk in town needs a *krysha*: a roof, somebody to keep the others off.

It runs in a browser, on a computer or a phone. There's nothing to install, no account and no server. Your game is saved in the browser you play it in.

**It's for adults.** There's fighting, guns, crime and a lot of vodka.

## What you can do

- Walk, run, jump and drive round a 3D city of 36 blocks, with traffic, passers-by, weather, day and night, and all four seasons.
- Become the roof for twelve businesses, from Zina's kiosk to the casino. Offer a fair fifth, or lean on people for a third and be hated for it.
- Defend them when somebody turns up, and find out why they have: a rival's bill, a thief with the till, men with petrol, or a man with a clipboard. Or arrange a *strelka* and take a place off the Centre.
- Or put your own money in. A colour television for the video salon, a stove for the bathhouse, a roof over the market. It pays better than frightening people, and you can see it in the street.
- Pick up a crew of four, and choose which three come with you. Each of them’s good at something: one gets people to pay, one stands in front of you, one shoots straight, and one can open anything. Whoever stays behind minds your places. Train in a basement gym, and give people lifts.
- Spend it. Twelve outfits, hats and gold at the department store, tried on before you pay. Six cars at the showroom, in twelve colours. Engines, tyres and plating at Uncle Slava’s. Three homes to move into, from one room on the Estate to a brick cottage with a tower. Every one of them makes you tougher, quicker or better paid.
- Find your own car waiting outside whenever you’ve finished a job, or have it brought round from the menu.
- Take other people’s cars. Pick the lock quietly, break the window loudly, or stop somebody and pull him out. It stays yours to get back into, and Uncle Slava will put new plates on it so it’s yours for good, buy it for parts, or send you out for one he’s already got a buyer for.
- Turn the radio on. Four stations play real records, and each has somebody who talks over them: a man who’s been inside, a girl with headphones, a lad in a garage, and on Radio Volna an announcer who reads the news, which is mostly about you. After nine at night it’s Katya. Or put your own music in, or find a real station off the internet from the menu.
- Fight people you can see. A yellow **!** over somebody’s head means he’s about to swing: block, dodge, or block just as it lands and he’s wide open.
- Get it wrong and have another go. The hard part of a job starts again from that part, not from the beginning.
- Get mended with a pie, a bowl of soup, a steam, a bandage or a night’s sleep. The heart on the map in the menu takes you to the nearest.
- Go inside. There’s a vodka bar at the end of your building, with a regular who’s been to sea, a man who’ll arm wrestle you for money, and a barmaid who’s heard everything. You can queue at the bank, walk round the department store, play roulette, twenty-one and the fruit machines at the casino, and sit in at a radio station at night.
- Listen to what people say in the bar. Five of the rumours are true, and they pay.
- Drink. It dulls the pain, then the steering, and then you wake up in a fountain.
- Follow a story of 51 chapters, to one of six endings. There’s no calendar, only a time of day: as soon as one chapter’s done, the next is ready, and more people in town want a favour. Your father fell off the factory roof while he was clearing the snow, they say. It was May. Every place you look after knows a piece of what really happened.
- Two more threads run through it. Five friends from school once swore they’d open a café by the sea, and there’s a department store, a bank and a casino between them and it. And there’s a voice on the radio at two in the morning, with a roof that leaks. Both of them change how yours ends.
- Then play **Krysha 2**: Moscow, in October 2000. It’s on the title screen, or take the train at the end of the first one, whatever the ending, and bring what’s in your pockets. You get the rings, the radial streets and the river where they really are, at about a quarter of the size, with Red Square, the seven Stalin towers, three stations and ten metro stops. Ninety-six chapters in eight acts, from October 2000 to January 2012. You go to find out who had your father killed, and the order turns out to have come from the very top. So you start with one house, and work your way up until you’re the one who can put it right, if you can do it without turning into them. Six endings, depending on what you chose on the way. You can go back to any chapter from the menu.
- Between missions, Moscow’s yours. The next one’s a yellow flag on the map: choose it when you’re ready, and there’s a line to it. Until then it waits.
  - **Walk in.** Nearly nine hundred shop doors open: grocers, cafés, chemists, bookshops, hairdressers, internet cafés, slot halls, banks, bars, GUM, the casino, Arsen’s lock-up, a cellar where they fight, and the metro, with trains in it.
  - **Earn some money.** Give lifts, drive a minibus round route 47, find cars to order, race after nine by Gorky Park, or work your way through eight men in the cellar. Buy a shawarma window, and then a sushi bar: the tills fill up while you’re out, and now and then somebody comes for them.
  - **Spend it.** Three flats, a dozen cars, clothes, and a telephone the size of a brick that has your car brought round.
  - **Take five shots.** There’s a football pitch in the yard behind Kostya’s place, and a goalkeeper who’ll bet you $300 that he saves three of them.
  - **Help somebody.** Twenty favours for a painter, a yard-sweeper, a zoo vet, a singer and a man who used to drive the metro. One of them’s about a penguin.
- Do a hundred favours for fifteen people who live there: races, chases, tailing, sneaking, deliveries, fights, and a cat. Look for the **!**.
- Hear everybody speak Russian or English, each in their own voice, with subtitles in English, Russian or both. You choose on the first screen, or in Settings.

## What's real

The town and everybody in it are invented. How it worked isn't:

- The price of a roof (20 to 30 per cent of what a business made), the first question anybody asked ("who do you work with?"), the *strelka* and what happened if it went wrong, and the 1992 law that turned gangs into security firms: Vadim Volkov, [*Who is strong when the state is weak*](https://web.stanford.edu/group/Russia20/volumepdf/Volkov.pdf).
- Lifters and boxers who lost their state funding and became muscle, and what became of them: [RFE/RL, *Blood Sport*](https://www.rferl.org/a/blood-sports-rise-of-russia-gangster-athletes/27722386.html).
- The dollar rate from October 1992: the OECD series kept by [FRED](https://fred.stlouisfed.org/data/CCUSSP02RUM650N). Earlier months are approximate.
- The three-metre granite gravestones with car keys: [RFE/RL, *Russia's 'Gangster Graveyards'*](https://www.rferl.org/a/gaudy-gravestones-in-siberia/28126602.html).

## Running it

Any web server will do, because browsers won't load the files straight off a disk:

```
python3 -m http.server
```

Then open http://localhost:8000. To put it on GitHub Pages, serve the `main` branch from the root. There's no build step.

## Where things are

| File | What's in it |
| --- | --- |
| `src/chapters1.js` to `chapters3.js` | The story, and everything people say in it, in English and Russian |
| `src/places1.js`, `src/places2.js` | The chapters that belong to the places you look after |
| `src/clues.js` | What you find out about your father, for the notebook in the pause menu |
| `src/raids.js` | Why somebody's attacking one of your places this time |
| `src/fitout.js` | What a place looks like once you've put money into it |
| `src/sides1.js`, `src/sides2.js` | The hundred favours |
| `src/story.js`, `src/sides.js` | What starts and finishes a chapter or a favour, who's waiting for you, and the endings |
| `src/stage.js` | What scenes are built from: talking, chasing, racing, tailing, carrying, sneaking, passengers |
| `src/barks.js`, `src/who.js` | What people say in passing, and who everybody is |
| `src/voice.js`, `voice/` | Playing the voices and moving the mouths, and the recordings |
| `src/friends.js`, `src/katya.js`, `src/sagas.js` | The old friends and Katya: their chapters, and where they come in the story |
| `src/front.js`, `src/windows.js`, `src/frontpaint.js` | Outside the department store: the windows, the way in, the mosaic, and who’s there |
| `src/venues.js`, `src/furnish.js` | The bar, the bank, the department store, the casino and the radio station: what’s in them |
| `src/moscow.js`, `src/landmarks.js` | Moscow: the city, and the buildings you’d know it by |
| `src/krysha2.js` | The running order of Krysha 2: every chapter, and the month it happens in |
| `src/life.js` | Moscow between missions: which doors open, who’s behind them, where you live, the metro, and what’s buried where |
| `src/work.js`, `src/business.js` | Ways to earn money there, and places that earn it for you |
| `src/yard.js` | The yard behind Kostya’s place: the pitch, the goalkeeper’s bets, the sandpit and the fence, which came from [Dvor](https://github.com/Free-Scrum-Help/Dvor) |
| `src/sides3.js` | The twenty Moscow favours |
| `src/rooms-moscow.js`, `src/boards-moscow.js` | Moscow’s insides, and everything with writing on it in them |
| `src/moscow1.js` to `moscow3.js`, `src/act2.js` to `act8.js` | The chapters themselves. `moscow1` is act one, `moscow2` and `moscow3` have the oldest chapters of the later acts, and the endings |
| `src/kit.js`, `src/puzzles.js` | What those chapters are built from: driving somebody, following on foot, standing your ground, convoys, signatures, counting lorries, reading a typewriter ribbon |
| `tools/moscow/build.py` | Draws `moscow/map.json` and two pictures from longitudes and latitudes |
| `src/halls.js`, `src/inside.js` | Going in and out of them, and what everybody inside will do for you |
| `src/parlour.js`, `src/tips.js` | Arm wrestling, cards, cups, fruit machines and safes; and the rumours |
| `src/air.js` | Everybody on the radio: the presenters, the town news, and Katya at night |
| `src/road.js` | Trouble on the road: cars that come after you, road-blocks, and boxes that break |
| `src/trade.js` | Businesses, shops, raids, giving lifts |
| `src/goods.js` | Everything you can buy, what it costs, and what it does for you |
| `src/shop.js` | The shops you can see into: clothes, cars, what Slava does to them, and homes |
| `src/steal.js` | Other people’s cars: locks, who’s looking for them, new plates, and cars to order |
| `src/menu.js` | The menu: map, you, property, story, radio, settings |
| `src/state.js` | What's saved, and all the sums: money, mornings, and how far the story’s got |
| `src/city.js` | The town, block by block |
| `src/house.js` | How a building's put together: walls with holes in them, windows, balconies, front doors, roofs |
| `src/street.js`, `src/plants.js` | Lamps, kiosks, stalls, garages, fences; birches, spruces and grass |
| `src/ground.js` | Roads, pavements and yards: tarmac, slush, puddles, snow, mud, grass |
| `src/surface.js` | What everything's made of, and how it wears, rusts, gets wet and gets snowed on |
| `src/light.js` | The light everything shares: haze, street lamps, and how much sky each spot can see |
| `src/rooms.js`, `src/homes.js` | The gym, the table with food on it, the four homes and the fitting room |
| `src/cast.js` | Who everybody is: a body, an outfit, a head and a hat |
| `src/people.js`, `src/crowd.js` | How people move, fight, fall over and run away |
| `src/hats.js`, `src/props.js` | Ushankas, fur, caps, and what people hold |
| `src/autos.js`, `models/` | Bodywork, wheels, dirt, rust and number plates; the modelled people and cars, and the scanned surfaces |
| `src/assets.js`, `models/z/`, `models/small/` | Fetching all of that. People download the squeezed shapes and half-size pictures first, a new game starts with whoever's in its first scene, and the rest arrive while you play. Change anything in `models/` and run `python tools/models/squeeze.py`, or nobody will see it |
| `src/drivers.js`, `src/faces.js` | The people in everybody else’s cars, and the photographs of your lads |
| `src/drive.js` | How your car behaves: tyres, gears and springs |
| `src/cars.js`, `src/law.js` | Cars and traffic, and the militsiya |
| `src/player.js`, `src/input.js` | You, the camera, and the controls |
| `src/games.js` | The pressure gauge, the lock, the bench press, the toasts |
| `src/look.js` | Sky, weather, seasons, reflections and the film look |
| `src/paint.js`, `src/mesher.js` | Shop signs and graffiti, which are painted in code; and the shape collector |
| `src/pace.js` | How finely the picture is drawn: coarser if the computer is struggling, and back again when it isn't |
| `src/sound.js`, `src/motor.js`, `sound/` | Noises, some made in code and some recorded; and engines, which are real ones |
| `src/radio.js`, `music/` | The car radio, and what it plays |
| `src/hud.js`, `style.css` | Money, health, the round map and the way there, speech, choices |

## Changing what people say

Each line is written once, in both languages: `zina: Don’t go, Kostya. | Не ходи, Костя.` Change either and that language has to be recorded again. `tools/voice/README.md` says how. A line that isn't recorded in English is said in Russian, and one that isn't recorded in Russian is silent.

## The realistic street

`street/` is a trial of how real the game could look: one street with its own people, models and light. It's a separate page, so nothing in the game depends on it. Open `street/index.html` to walk round it. `street/CREDITS.md` says what it's made from, and `tools/street/` has the scripts that made it.

## Testing

```
node tools/test-rules.mjs          # the sums
python tools/test-phone.py                    # plays with real touches on four sizes of phone
node tools/test-squeezed.mjs                  # what people download is the same as what's in models/
node tools/test-models.mjs src/lib-street.js   # checks library models against docs/models/README.md
python tools/test-game.py 0        # a bot lives the whole story, liking the first choice best (needs Playwright and Chrome)
python tools/test-game.py sides 0  # a bot does all hundred favours
python tools/test-steal.py         # picks locks, gets plates, and does a dozen cars to order
python tools/test-shops.py         # goes shopping, moves house, saves, comes back, and jumps over a bench
python tools/test-inside.py        # goes into every building, tries everything, follows the rumours, and lives both of the other threads
python tools/test-moscow.py        # what went wrong in Moscow once, and mustn’t again
python tools/test-free.py          # Moscow between missions: the flag waits, every sort of door opens, and everybody in every room does what they say
python tools/test-yard.py          # takes the shots at the goalkeeper, at every stake, with the keyboard and with a thumb
python tools/test-work.py          # a bot does every sort of work, sees off every sort of trouble, and does the twenty favours
python tools/test-aim.py           # does the pistol hit what the dot’s on, and nothing else
python tools/test-lads.py          # do your lads keep up, get in and stay out of the way, and does the militsiya go home
```

Work happens on `dev`, and `main` is what people play.

Made with [three.js](https://threejs.org) (MIT). The people and their movements come from Microsoft Rocketbox and Carnegie Mellon. The cars, the bus and the lorry were modelled by Houdou, Arkady Gribachev, Broniev, maxdragonn, Myedsu, timmiethizz, zhe_kan, Alt and romunql (CC BY 4.0), and changed to fit. See `models/CREDITS.md`. The engines are in `sound/CREDITS.md` and the records in `music/CREDITS.md`, all public domain. Fonts: Oswald, Neucha and Pixelify Sans (SIL Open Font Licence). Licences are in `vendor/` and `fonts/`.

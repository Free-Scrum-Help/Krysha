// What money can buy: clothes, homes, cars and what can be done to them. Only lists and sums in here, so it can be tested on its own.
//   tough: how many per cent of a blow it takes. smart: how seriously people take you. run: how much quicker you are, in per cent.

export const CLOTHES = {
  coat: { name: 'Army greatcoat', cost: 0, tough: 5, smart: 0, run: 0, text: 'They let you keep it. They were short of coat hangers.' },
  track: { name: 'Blue tracksuit', cost: 15, tough: 0, smart: 0, run: 6, text: 'Two stripes. It isn’t the real one, but nobody’s going to say so.' },
  trackb: { name: 'Black tracksuit', cost: 28, tough: 0, smart: 1, run: 7, text: 'For weddings, funerals and the gym.', look: 'M10:black M08' },
  jumper: { name: 'Argyle jumper', cost: 20, tough: 0, smart: 1, run: 2, text: 'Mum says you look like a boy with a job.', look: 'M13:argyle M08' },
  tweed: { name: 'Tweed jacket', cost: 45, tough: 2, smart: 2, run: 0, text: 'It belonged to a professor. He needed the money more than the elbows.', look: 'M03:tweed M08' },
  blazer: { name: 'Blue jacket and jeans', cost: 60, tough: 2, smart: 2, run: 3, text: 'Real jeans. The label’s on the outside, so people know.', look: 'M07:navy M08' },
  leather: { name: 'Black leather jacket', cost: 140, tough: 12, smart: 2, run: 0, text: 'Takes the edge off a punch.' },
  brown: { name: 'Brown leather jacket', cost: 190, tough: 14, smart: 3, run: 0, text: 'From Turkey, in a bag the size of a cow.', look: 'M04:brown M08' },
  crimson: { name: 'Crimson jacket', cost: 300, tough: 3, smart: 4, run: 0, text: 'The only thing to be seen in this year.' },
  long: { name: 'Long black coat', cost: 460, tough: 11, smart: 5, run: 0, text: 'People cross the road. Some of them cross it twice.', look: 'M15:black M08 collar:#2B2420' },
  suit: { name: 'Navy suit', cost: 700, tough: 3, smart: 6, run: 0, text: 'A tailor measured you for it, with his eyes shut.', look: 'BM02:navy M08' },
  italian: { name: 'Black Italian suit', cost: 1600, tough: 4, smart: 8, run: 0, text: 'It really is from Italy. You’ve got the receipt framed.', look: 'BM03:dark M08' },
};
export const HATS = {
  none: { name: 'Nothing on your head', cost: 0, text: 'Mum’s got an opinion about that.' },
  army: { name: 'Army ushanka', cost: 0, tough: 2, text: 'With the star still on. You keep meaning to take it off.', look: 'ushanka:#77756E:star' },
  knit: { name: 'Knitted hat', cost: 4, tough: 1, text: 'Itches.', look: 'knit:#2E3238' },
  kepka: { name: 'Flat cap', cost: 9, smart: 1, text: 'Your dad had one like it.', look: 'kepka:#55524B' },
  ushanka: { name: 'Ushanka', cost: 30, tough: 3, text: 'Rabbit, with the ears tied up. Tying them down is for children and minus thirty.', look: 'ushanka:#4E3B2B' },
  fur: { name: 'Mink hat', cost: 220, tough: 3, smart: 2, text: 'Hold on to it on the tram.', look: 'fur:#1F1B19' },
};
export const GOLD = {
  none: { name: 'No gold', cost: 0, text: 'Modest.' },
  thin: { name: 'Gold chain', cost: 260, smart: 1, text: 'Thin, but it’s there.', look: 'chain:0.0035' },
  thick: { name: 'Thick gold chain', cost: 1100, smart: 3, text: 'You could tow a Zhiguli with it. Somebody has.', look: 'chain:0.0075' },
};
// Where you can live. `hp` is how much more of a beating you can take when you sleep in a decent bed
export const HOMES = {
  mum: { name: 'Mum’s flat', where: 'home', cost: 0, hp: 0, text: 'The sofa folds out. There’s always soup.' },
  estate: { name: 'One room on the Estate', where: 'flat', cost: 2400, hp: 15, text: 'Fourth floor, a steel door, and it’s yours. The neighbour’s learning the accordion.' },
  centre: { name: 'Three rooms on Bank Street', where: 'rooms', cost: 9500, hp: 30, text: 'High ceilings, oak floors, and a general’s widow who’s moving to her sister’s.' },
  cottage: { name: 'The brick cottage', where: 'cottage', cost: 38000, hp: 50, text: 'Three floors, a tower and a fence. Nobody knows what the tower’s for. The lads mend here for nothing.' },
};
export const CARS = { van: 1100, semyorka: 1600, volga: 2600, devyatka: 4200, golf: 5400, gazelle: 6800, omega: 8900, volvo850: 9800, treshka: 11500, bumer: 14000, pajero: 23000, shestisoty: 48000 };
export const ABOUT = { kopeyka: 'Older than you, and it starts more often.', semyorka: 'A Zhiguli with chrome on. Practically a limousine.', van: 'Room for everybody, and their cousins, and a fridge.', volga: 'What the director used to drive.', devyatka: 'Quick, light, and every lad in town wants one.', golf: 'Ten years old, from Germany, and nothing rattles.', gazelle: 'Thirteen seats, one door, and somebody always wants to get off right here.', omega: 'Big, quiet and German. Nobody looks at it twice, which some people pay extra for.', volvo850: 'You could move house in it. The Swedes do.', treshka: 'Two doors, wide wheels and no room for the lads. That’s rather the point.', bumer: 'From Germany. Don’t ask how.', pajero: 'Goes through snow, mud and other people’s fences.', shestisoty: 'When you get out of it, people stand up.' };
// What Uncle Slava can do to one. The price goes by what the car's worth.
export const TUNE = {
  engine: { name: 'Engine', icon: 'speed', steps: ['Clean the carburettor', 'Bigger carburettor', 'An engine from something else'], text: 'Goes harder, and goes on going.' },
  tyres: { name: 'Tyres and springs', icon: 'wheel', steps: ['Proper tyres', 'Stiffer springs', 'Everything off a rally car'], text: 'Holds the road, even when there isn’t one.' },
  body: { name: 'Plating', icon: 'shield', steps: ['A bumper made of rail', 'Plates in the doors', 'Glass as thick as your thumb'], text: 'Takes more knocks before it catches fire.' },
};
export const PAINTS = [['#101114', 'Black'], ['#D9D8D0', 'White'], ['#8E2A22', 'Red'], ['#5E1220', 'Cherry'], ['#46678A', 'Blue'], ['#16324F', 'Midnight blue'], ['#2F4A3A', 'Green'], ['#C2A66E', 'Sand'], ['#8E9296', 'Silver'], ['#C9A23A', 'Yellow'], ['#5B3A7A', 'Violet'], ['#B0562A', 'Orange']];

export const value = (kind) => CARS[kind] || 700;
export const tuned = (s, kind) => ({ engine: 0, tyres: 0, body: 0, col: null, ...(s.tune?.[kind] || {}) });
export const tuneCost = (s, kind, what) => { const n = tuned(s, kind)[what]; return n >= 3 ? 0 : Math.round((90 + value(kind) * 0.05) * [1, 2, 3.5][n] / 5) * 5; };
export const sprayCost = (kind) => Math.round((40 + value(kind) * 0.012) / 5) * 5;
// The same car, after he's been at it
export const better = (k, t) => (t ? { ...k, max: k.max * (1 + 0.05 * t.engine), power: k.power * (1 + 0.13 * t.engine), hp: Math.round(k.hp * (1 + 0.35 * t.body)), mass: k.mass * (1 + 0.03 * t.body), grip: 1 + 0.07 * t.tyres } : k);

// Everything you've got on, added up
export const dressed = (s) => { const L = [CLOTHES[s.jacket] || CLOTHES.coat, HATS[s.hat] || HATS.none, GOLD[s.gold] || GOLD.none], sum = (k) => L.reduce((n, q) => n + (q[k] || 0), 0); return { tough: sum('tough'), smart: sum('smart'), run: sum('run') }; };
export const cap = (s) => 100 + Math.max(0, ...(s.homes || ['mum']).map((h) => HOMES[h]?.hp || 0));

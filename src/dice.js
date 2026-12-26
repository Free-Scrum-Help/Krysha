// Dice that always fall the same way, so the town is the same town every time you come back to it.
let s = 1992; export const again = (n = 1992) => (s = n); export const now = () => s;
export const rnd = (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
export const pick = (l) => l[Math.floor(rnd() * l.length) % l.length];

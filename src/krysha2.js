// Krysha 2 from beginning to end: every chapter there is, in the order they come, with the month each one happens in (counted from January 1992). Leave one out of the files and it's left out of the story.
import { MOSCOW1 } from './moscow1.js';
import { MOSCOW2 } from './moscow2.js';
import { MOSCOW3 } from './moscow3.js';
import { ACT2 } from './act2.js';
import { ACT3 } from './act3.js';
import { ACT4 } from './act4.js';
import { ACT5 } from './act5.js';
import { ACT6 } from './act6.js';
import { ACT7 } from './act7.js';
import { ACT8 } from './act8.js';
const ORDER = {
  105: 'station room note meter fares', 106: 'press darkroom shield marks oldnames square sunday', // 1. The page
  107: 'third judge witness lorries', 108: 'rudakov arsen granit', 109: 'news vesta roof', 110: 'six archive', // 2. The third floor
  111: 'towns letters convoy', 115: 'fourth done lodgers', 121: 'cellar wedding', 128: 'tenth typist', 134: 'ribbon copies', // 3. Two sets of books
  149: 'heir safe', 150: 'wages money carriage', 151: 'tender dock', 152: 'print morning', 153: 'tea comrade thirtytwo', // 4. Mercury
  160: 'notice dozers potapov', 162: 'names water keeper', 164: 'kiosk polling', 166: 'slides view', 167: 'yards', 168: 'cold', // 5. One house
  173: 'stations nineteen', 176: 'buttons prices judgeback', 179: 'nobody daughter', 182: 'operator motorcade', 185: 'half hour doors', // 6. The Chamber
  190: 'poster bus double', 191: 'debate', 192: 'mum tell taxis', 193: 'rally pencils', 194: 'ballots count dawn', // 7. The campaign
  196: 'first customs', 200: 'wires', 209: 'wing ours', 218: 'bread', 230: 'loses', 239: 'phone pipes', 240: 'book', 241: 'lastnight monday', // 8. The top floor
};
const ALL = new Map([...MOSCOW1, ...MOSCOW2, ...MOSCOW3, ...ACT2, ...ACT3, ...ACT4, ...ACT5, ...ACT6, ...ACT7, ...ACT8].map((j) => [j.id, j]));
export const KRYSHA2 = Object.entries(ORDER).flatMap(([at, ids]) => ids.split(' ').map((id) => ALL.get(`m-${id}`)).filter(Boolean).map((j) => Object.assign(j, { at: +at })));

// Single import point for the shared procedural asset library.
// The game does not auto-load this registry; the integration layer chooses placements.
import { metroPavilions } from './lib-metro.js';
import { streetAssets } from './lib-street.js';
import { zavodogorskAssets } from './lib-zavodogorsk.js';

export { metroPavilions, streetAssets, zavodogorskAssets };

export const MODEL_LIBRARY = [
  ...metroPavilions,
  ...streetAssets,
  ...zavodogorskAssets,
];

export const MODEL_LIBRARY_BY_TOWN = {
  1: MODEL_LIBRARY.filter((asset) => asset.towns.includes(1)),
  2: MODEL_LIBRARY.filter((asset) => asset.towns.includes(2)),
};

export default MODEL_LIBRARY;

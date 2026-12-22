/**
 * domain/editKit/ready/founding.js: THE FOUNDING'S READY TEXTS (QUILLS 2, pool 3). Its own writer (narrativeGenerator.js ::
 * genArrivalDetail) is asked again, line by line. An origin and a founder must agree: a founder is offered where it agrees with the
 * origin that stands, an origin that refuses the founder that stands brings one of its own.
 */
import { genArrivalDetail } from '../../../generators/narrativeGenerator.js';
import { founderAgrees } from '../../../generators/narrative/foundingRowAdmits.js';
import { pastOf } from './past.js';
import { asWords, onReadyStream, saidOver } from './six.js';

const LINES = Object.freeze(['reason', 'foundedBy', 'initialChallenge', 'overcoming', 'stressNote']);

/** @param {import('./index.js').Asked} asked @returns {import('./six.js').Ready[]} */
export function ready({ settlement, houses, address, field }) {
  const founding = settlement.history?.founding;
  const line = String(field[0]);
  if (!founding || !LINES.includes(line)) return [];
  const { worldLaw, context, config } = pastOf(settlement, houses, 'events');
  const key = `${config._seed}::ready::${address}`;
  // the note of a crisis is chosen by the seed the config carries, every other line by the stream
  const again = (/** @type {string} */ seed) => /** @type {any} */ (genArrivalDetail(/** @type {any} */ ({ ...config, _seed: seed }), /** @type {any} */ (context), /** @type {any} */ (worldLaw)));
  if (line !== 'reason') {
    return asWords(field, saidOver(key, 90, (seed) => {
      const f = again(seed);
      return line === 'foundedBy' && !founderAgrees(founding.reason, f.foundedBy) ? null : f[line];
    }));
  }
  /** @type {Map<string, import('./six.js').Ready>} */
  const pairs = new Map();
  for (let i = 0; i < 90; i += 1) {
    const { reason, foundedBy } = onReadyStream(`${key}::${i}`, () => again(`${key}::${i}`));
    if (!reason) continue;
    if (founderAgrees(reason, founding.foundedBy)) pairs.set(reason, { lay: [{ field, words: reason }], words: reason });
    else if (!pairs.has(reason)) pairs.set(reason, { lay: [{ field, words: reason }, { field: ['foundedBy'], words: foundedBy, stands: true }], words: `${reason}. Founded by ${foundedBy}` });
  }
  return [...pairs.values()];
}

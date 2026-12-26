/**
 * domain/facts/hadHere.js: WHETHER A GOOD IS HAD FROM THE PLACE ITSELF. A line that says "local ore feeds the smithy" or "does not depend on the trade route" is
 * true only where the good comes from here: no import brings it or what it is made of, and no institution is marked short of it, stopped for it or as buying it.
 *
 *   hadHere(record, wares)      of wares any of which serves, one is had from the place itself and nobody is marked for any of them
 *   lackedHere(record, wares)   an institution is short of one of them, or stopped for it
 *
 * Reads the account's marks through their one reader (accountMarks.js) and the list of imports through supply/broughtIn.js. A settlement saved before the account
 * keeps no marks: there the imports alone answer. Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { wareNameOf } from '../display/wareNames.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { goodsMarked } from './accountMarks.js';

/** @param {unknown} record @param {ReadonlyArray<string>} wares @param {ReadonlyArray<'stopped' | 'short' | 'bought'>} states */
const marked = (record, wares, states) => { const nouns = goodsMarked(record, states) || []; return wares.some((ware) => nouns.includes(String(wareNameOf(ware)))); };

/** @param {unknown} record the settlement @param {ReadonlyArray<string>} wares @returns {boolean} */
export const hadHere = (record, wares) => !marked(record, wares, ['stopped', 'short', 'bought']) && wares.some((ware) => !wareBroughtIn(record, ware));

/** @param {unknown} record the settlement @param {ReadonlyArray<string>} wares @returns {boolean} */
export const lackedHere = (record, wares) => marked(record, wares, ['stopped', 'short']);

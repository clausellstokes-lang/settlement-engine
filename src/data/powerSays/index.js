/**
 * data/powerSays/index.js: THE LINES THE POWERS SAY, one file a speaker (`domain/display/powerSays.js` chooses among them).
 * A speaker's file: `{ pairs: { <power spoken of>: { '<seat>.<weight>.<tie>': [line, ...] } }, rest: { '<cell>': [line, ...] } }`.
 * Read by `lib/powerSaysRead.js` alone, which nothing of the first paint reaches, and built into a chunk of its own.
 * @enforced-by tests/domain/display/powerSaysLines.test.js
 */
import artisans from './artisans.js';
import crime from './crime.js';
import elders from './elders.js';
import general from './general.js';
import mages from './mages.js';
import merchants from './merchants.js';
import military from './military.js';
import nobility from './nobility.js';
import officials from './officials.js';
import religion from './religion.js';

/** The speaker -> its lines. @type {import('../../domain/display/powerSays.js').PowerLines} */
export const POWER_LINES = Object.freeze({ artisans, crime, elders, general, mages, merchants, military, nobility, officials, religion });

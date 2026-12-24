/**
 * power/churchCourtLine.js: A HERESY TRIED OR PREACHED NEEDS A CHURCH THAT RULES OR HOLDS WEIGHT, ON THE FINAL POWERS.
 *
 * The power step asks for one before it writes such a line (`governanceNarrative.js :: theocraticSeat`), but the roster is brought to the
 * size of the place after it: in a small place the church's power may not stay. There the line gives way to the devout households'
 * (`data/powerSiblings.js`), which asks for no church. No roll.
 */
import { BASELINE_CONFLICT_SIBLINGS } from '../../data/powerSiblings.js';
import { inferFactionCategory } from './factionCategories.js';

const HERESY_LINE = /^(?:The commander-prelate has declared a heresy investigation|The local priest has declared a neighbouring settlement heretical|A hedge wizard was dragged before the ecclesiastical court|The priest has summoned someone before the church court|The priest has been asking questions about a local family)/;
const WEIGHT = 25;

/** The households' line, off the table that holds it. */
const DEVOUT_LINE = String(Object.values(BASELINE_CONFLICT_SIBLINGS).flat().find((row) => 'twinOf' in row && /devout households/.test(row.text))?.text);

/** @param {unknown} name */
const namesFaith = (name) => inferFactionCategory(String(name || '')) === 'religious';

/**
 * The conflict's line as the final powers bear it.
 * @param {string} line @param {{ governingName?: unknown, factions?: any[] }} power the record's power structure @returns {string}
 */
export function conflictAtFinalPowers(line, power) {
  if (!HERESY_LINE.test(line)) return line;
  const holds = namesFaith(power.governingName) || (Array.isArray(power.factions) ? power.factions : [])
    .some((f) => (f?.category === 'religious' || namesFaith(f?.faction)) && (f?.isGoverning === true || Number(f?.power) >= WEIGHT));
  return holds ? line : DEVOUT_LINE;
}

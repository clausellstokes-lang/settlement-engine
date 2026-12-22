/**
 * domain/editKit/ready/power.js: A POWER'S DESCRIPTION (QUILLS 2, pool 6): the six lines of its kind (data/powerDescriptionLines.js).
 * A pick stands in place of the description's own first sentences and keeps the sentences on the power's place among the powers that
 * are true today (power/rosterText.js :: standingToday). The Occupiers, rebels and a power of no kind have no ready text.
 */
import { bornNameOf } from '../../../data/basePowerNames.js';
import { POWER_DESCRIPTION_LINES } from '../../../data/powerDescriptionLines.js';
import { standingToday } from '../../../generators/power/rosterText.js';
import { powerKindOf } from '../../facts/powerKind.js';
import { cardAt } from './past.js';
import { asWords } from './six.js';

/** The kinds a power's category names outright. @type {Readonly<Record<string, keyof typeof POWER_DESCRIPTION_LINES>>} */
const BY_CATEGORY = Object.freeze({ magic: 'Arcane', crafts: 'Artisans', religious: 'Religion', military: 'Military', noble: 'Nobility', criminal: 'Organized Crime' });

/** The kind of a power, of the nine; null for an occupier, a rising or a power of no kind. @param {any} power */
export function kindOfPower(power) {
  const name = String(bornNameOf(power?.faction) || power?.faction || '');
  if (powerKindOf(power)?.occupier || /occupi|occupation|rebel|resistance|insurg/i.test(`${power?.faction} ${name}`)) return null;
  if (power?.category === 'economy') return /craft|artisan/i.test(name) ? 'Artisans' : 'Merchants';
  if (power?.category === 'government') return /\belder|headman|reeve|folk/i.test(name) ? 'Elders' : 'Officials';
  return BY_CATEGORY[String(power?.category)] ?? null;
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  const power = cardAt(settlement.powerStructure?.factions, 'faction', address);
  const kind = power && field[0] === 'desc' ? kindOfPower(power) : null;
  if (!kind) return [];
  const place = standingToday(settlement.powerStructure, settlement.institutions).get(String(power.faction)) || '';
  return asWords(field, POWER_DESCRIPTION_LINES[kind].map((line) => (place ? `${line} ${place}` : line)));
}

/**
 * domain/editKit/ready/power.js: A POWER'S DESCRIPTION (QUILLS 2, pool 6): the six lines of its kind (data/powerDescriptionLines.js).
 * A pick stands in place of the description's own first sentences and keeps the sentences on the power's place among the powers that
 * are true today (power/rosterText.js :: standingToday). The Occupiers, rebels and a power of no kind have no ready text.
 */
import { POWER_DESCRIPTION_LINES } from '../../../data/powerDescriptionLines.js';
import { standingToday } from '../../../generators/power/rosterText.js';
import { kindFromName, powerKindOf } from '../../facts/powerKind.js';
import { cardAt } from './past.js';
import { asWords } from './handful.js';

/** The kinds a power's category names outright. @type {Readonly<Record<string, keyof typeof POWER_DESCRIPTION_LINES>>} */
const BY_CATEGORY = Object.freeze({ magic: 'Arcane', crafts: 'Artisans', religious: 'Religion', military: 'Military', noble: 'Nobility', criminal: 'Organized Crime' });

/**
 * The kind of a power, of the nine; null for an occupier, a rising or a power of no kind. A power the maker renamed keeps the kind
 * it was born with (facts/powerKind.js); a small place's plain rulers are its elders, a larger one's its officials.
 * @param {{ faction?: unknown, category?: unknown, kind?: unknown } | null | undefined} power @param {string} tier
 */
export function kindOfPower(power, tier) {
  const { occupier, craftPower } = powerKindOf(power) ?? kindFromName(String(power?.faction ?? ''), { governing: false, label: '', body: null, face: [] });
  if (occupier) return null;
  if (power?.category === 'economy') return craftPower ? 'Artisans' : 'Merchants';
  if (power?.category === 'government') return ['thorp', 'hamlet', 'village'].includes(tier) ? 'Elders' : 'Officials';
  return BY_CATEGORY[String(power?.category)] ?? null;
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, field }) {
  const power = cardAt(settlement.powerStructure?.factions, 'faction', address);
  const kind = power && field[0] === 'desc' ? kindOfPower(power, settlement.tier) : null;
  if (!kind) return [];
  const place = standingToday(settlement.powerStructure, houses, power.faction);
  return asWords(field, POWER_DESCRIPTION_LINES[kind].map((line) => (place ? `${line} ${place}` : line)));
}

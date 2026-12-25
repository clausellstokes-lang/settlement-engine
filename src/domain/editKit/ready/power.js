/**
 * domain/editKit/ready/power.js: A POWER'S DESCRIPTION (QUILLS 2, pool 6): the six lines of its kind (data/powerDescriptionLines.js);
 * for the Occupiers, a power a crisis raised and any other of no kind, theirs (data/readyLines/powerOthers.js). A pick stands in
 * place of the description's own first sentences and keeps the sentences on the power's place among the powers that are true today
 * (power/rosterText.js :: standingToday). A power nobody knows of has none: every line tells how people take it.
 */
import { POWER_DESCRIPTION_LINES } from '../../../data/powerDescriptionLines.js';
import { OTHER_POWER_LINES } from '../../../data/readyLines/powerOthers.js';
import { standingToday } from '../../../generators/power/rosterText.js';
import { bornNameOf } from '../../../data/basePowerNames.js';
import { kindFromName, powerKindOf } from '../../facts/powerKind.js';
import { cardAt } from './past.js';
import { asWords, linesHere } from './handful.js';

/** The kinds a power's category names outright. @type {Readonly<Record<string, keyof typeof POWER_DESCRIPTION_LINES>>} */
const BY_CATEGORY = Object.freeze({ magic: 'Arcane', crafts: 'Artisans', religious: 'Religion', military: 'Military', noble: 'Nobility', criminal: 'Organized Crime' });

/** The powers a crisis raises that are none of the nine, by the name each was born with. @type {Readonly<Record<string, import('../../../data/readyLines/powerOthers.js').OtherPower>>} */
const OF_A_CRISIS = Object.freeze({
  'Grain Holders': 'grain', "Creditor's Representative": 'creditors', 'New Faith Community': 'newFaith', 'Reform Congregation': 'breakaway',
  'Underground Old Faith': 'oldFaith', "Newcomers' Settlement": 'newcomers',
});
/** Which of them a power is, one the maker renamed too; null for every other. @param {any} power */
const ofACrisis = (power) => [power.faction, ...(Array.isArray(power.formerNames) ? power.formerNames : [])]
  .map((name) => OF_A_CRISIS[String(bornNameOf(name))]).find(Boolean) ?? null;

/** What a power's stored kind says of it, else its name. @param {any} power */
const verdictsOf = (power) => powerKindOf(power) ?? kindFromName(String(power?.faction ?? ''), { governing: false, label: '', body: null, face: [] });

/**
 * The kind of a power, of the nine; null for an occupier, a rising or a power of no kind. A power the maker renamed keeps the kind
 * it was born with (facts/powerKind.js); a small place's plain rulers are its elders, a larger one's its officials.
 * @param {{ faction?: unknown, category?: unknown, kind?: unknown } | null | undefined} power @param {string} tier
 */
export function kindOfPower(power, tier) {
  const { occupier, craftPower } = verdictsOf(power);
  if (occupier) return null;
  if (power?.category === 'economy') return craftPower ? 'Artisans' : 'Merchants';
  if (power?.category === 'government') return ['thorp', 'hamlet', 'village'].includes(tier) ? 'Elders' : 'Officials';
  return BY_CATEGORY[String(power?.category)] ?? null;
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, address, field }) {
  const power = cardAt(settlement.powerStructure?.factions, 'faction', address);
  if (!power || field[0] !== 'desc') return [];
  const raised = ofACrisis(power);
  const kind = raised ? null : kindOfPower(power, settlement.tier);
  const other = raised ?? (verdictsOf(power).occupier ? 'occupiers' : 'others');
  const lines = kind ? POWER_DESCRIPTION_LINES[kind] : power.hidden === true ? [] : linesHere(settlement, OTHER_POWER_LINES[other], `power:${other}`);
  const place = standingToday(settlement.powerStructure, houses, power.faction, settlement.npcs);
  return asWords(field, lines.map((line) => (place ? `${line} ${place}` : line)));
}

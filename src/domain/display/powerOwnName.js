/**
 * domain/display/powerOwnName.js: THE OWN NAME OF A POWER, OR OF A GOVERNMENT, THAT ITS MAKER RENAMED (R82, f; the owner's word of 2026-12-22:
 * "renaming the powers is only really about renaming their face ... [whatever you renamed religion to] followed by (religion)"). A place that
 * lists powers prints it behind the new name, "The Dawn Choir (Religion)", in place of the word for its kind; never a sentence.
 *
 * ON THE MAKER'S OWN PAGES a power was renamed where its earlier names hold a base power's name, today's or an older one: the own name is
 * today's. A place that keeps an older stored name was not renamed, and a power renamed back has none.
 * ON A READER'S PAGE the row carries no earlier name: the own name is the word of the kind that page may show, for a power whose name is
 * none the forge writes; and a power the veil classes as veiled answers null there, whatever its name.
 * A bloc and a movement lean on a power and answer null everywhere.
 *
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/display/powerOwnName.test.js
 */
import { BASE_POWER_NEW_NAMES, basePowerNameAtBirth } from '../../data/basePowerNames.js';
import { CRISIS_GOVERNMENTS, GOVERNMENT_BOXES, boxOfOldName, printedGovernmentName } from '../../data/governmentGrid.js';
import { factionArchetype } from '../factionArchetypes.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { blocLeansOn } from '../seat/blocRows.js';
import { governmentNameOf } from '../seat/governmentRecord.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ reader?: boolean }} At `reader`: a page of another reader, or the maker's preview of one */

const BASE_NAMES = new Set([...BASE_POWER_NEW_NAMES, 'Elders', 'Officials', 'The Occupiers']);
/** Today's base name for a name the forge writes or wrote; null for any other. @param {unknown} name @returns {string | null} */
export function baseNameOf(name) {
  const now = basePowerNameAtBirth(String(name ?? '').trim());
  return BASE_NAMES.has(now) ? now : null;
}

/** @param {Rec} row @returns {string} */
const nameOf = (row) => String(row?.faction || row?.name || '').trim();
/** @param {Rec} s @returns {Rec[]} */
const rowsOf = (s) => (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions.filter(Boolean) : []);

/** The word of a kind a reader's page may show. @param {Rec} s @param {Rec} row @returns {string | null} */
function baseNameOfKind(s, row) {
  switch (factionArchetype(row)) {
    case 'religious': return 'Religion';
    case 'military': return 'Military';
    case 'arcane': return 'Arcane';
    case 'noble': return s.tier === 'town' ? 'Gentry' : ['thorp', 'hamlet', 'village'].includes(String(s.tier)) ? 'Manor' : 'Nobility';
    case 'craft': return 'Artisans';
    // one category holds the Merchants and the Artisans: the verdict stored at a rename tells them apart, and nothing is said without it
    case 'merchant': return !row.kind ? null : row.kind.craftPower === true ? 'Artisans' : 'Merchants';
    default: return null;
  }
}

/** @param {Rec} settlement @param {Rec | null | undefined} row a power's row @param {At} [at] @returns {string | null} */
export function ownNameOfPower(settlement, row, { reader = false } = {}) {
  if (!row || !nameOf(row) || blocLeansOn(row)) return null;
  const now = baseNameOf(nameOf(row));
  if (reader) {
    if (now || isVeiledPower(row) || boxOfOldName(nameOf(row)) || stressPowerRowOf(settlement, row)) return null;
    return baseNameOfKind(settlement, row);
  }
  const own = (Array.isArray(row.formerNames) ? row.formerNames : []).map(baseNameOf).find(Boolean) ?? null;
  return own === now ? null : own;
}

/** The own name of the power that goes by this name. @param {Rec} settlement @param {string} name @param {At} [at] @returns {string | null} */
export const ownNameOf = (settlement, name, at) => ownNameOfPower(settlement, rowsOf(settlement).find((row) => nameOf(row) === name), at);

/** A name with its own name behind it, where it has one. @param {string} name @param {string | null | undefined} own @returns {string} */
export const withOwnName = (name, own) => (own ? `${name} (${own})` : name);

/** A power's name as a list of powers prints it. @param {Rec} settlement @param {string} name @param {At} [at] @returns {string} */
export const powerNameListed = (settlement, name, at) => withOwnName(name, ownNameOf(settlement, name, at));

/**
 * The fixed label of a power's line on the page of names: its own name, whatever stands on the line; a power or a bloc the forge gives no base
 * name goes by the name it has. @param {Rec} settlement @param {string} stored the name it goes by @returns {string}
 */
export const ownNameLabel = (settlement, stored) => ownNameOf(settlement, stored) ?? baseNameOf(stored) ?? stored;

/** The same for the government that rules. @param {Rec} settlement @returns {string} */
export const governmentOwnLabel = (settlement) => governmentOwnName(settlement) ?? String(printedGovernmentName(governmentNameOf(settlement)) || '');

/**
 * The own name of the government that rules, the box's in the ruler's form, or a crisis's; null where it has that name, or an older one the
 * forge wrote. @param {Rec} settlement @param {string} [name] another name than the stored one: what stands on its line @returns {string | null}
 */
export function governmentOwnName(settlement, name = governmentNameOf(settlement)) {
  const seat = settlement?.powerStructure?.seat;
  const shown = String(printedGovernmentName(name) || '').trim();
  if (!seat || !shown) return null;
  if (seat.crisis) {
    const own = CRISIS_GOVERNMENTS.find((c) => c.kind === seat.crisis.kind)?.name ?? null;
    return own && own !== shown ? own : null;
  }
  const boxes = GOVERNMENT_BOXES.filter((b) => b.key === seat.box);
  if (boxes.some((b) => b.name === shown || b.femaleName === shown) || (seat.from === 'folded' && boxOfOldName(name))) return null;
  const box = boxes.find((b) => String(seat.desc ?? '').startsWith(b.line)) ?? boxes[0];
  return box ? (seat.sex === 'female' && box.femaleName) || box.name : null;
}

/**
 * domain/townEdit/governmentRename.js: RENAMING THE TOWN'S GOVERNMENT (GOVERNMENT ONE 8; the owner's word of 2026-12-22: "The power should be
 * different than the government"). ONE STEP, `rename-government`, `{ kind, to }`: the name the page prints for the government takes the name
 * typed. The site's one cascade runs (`factionRename.js :: applyFactionRenameToSettlement`), so the sentences that name it follow; the power
 * in the seat, its share, the way it rules and the reasons why stay as they were, and no card moves, for a government has none.
 *
 * REFUSALS, the record untouched: `bad_change`; `not_an_option` (no seat on the record, nothing left, or the name it has); a typed name's
 * own (`powerRename.js :: typedName`); the rename guard's, `name_held_<kind>` (`powerNameHeld.js`): a power's or a person's name is theirs.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { powerNameHeldBy } from '../powerNameHeld.js';
import { governmentNameOf } from '../seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { typedName } from './powerRename.js';

export const RENAME_GOVERNMENT = 'rename-government';

/**
 * @param {Record<string, any>} settlement the door's copy @param {Record<string, any>} change
 * @returns {{ ok: true, settlement: Record<string, any>, delta: import('./delta.js').DeltaLine[] } | { ok: false, code: string, detail?: number }}
 */
function apply(settlement, change) {
  if (typeof change.to !== 'string') return { ok: false, code: 'bad_change' };
  const from = settlement.powerStructure?.seat ? governmentNameOf(settlement) : '';
  if (!from) return { ok: false, code: 'not_an_option' };
  const typed = typedName(change.to, String(printedGovernmentName(from)));
  if ('code' in typed) return { ok: false, ...typed };
  const refused = powerNameHeldBy(settlement, from, typed.name, null);
  if (refused) return { ok: false, code: `name_held_${String(refused.kind || 'text')}` };
  const before = structuredClone(settlement);
  applyFactionRenameToSettlement(settlement, from, typed.name);
  /** @type {import('./delta.js').DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'government', cause: 'power_renamed' }];
  for (const key of Object.keys(settlement)) {
    if (key !== 'powerStructure' && !sameJson(before[key], settlement[key])) delta.push({ op: 'change', thing: { kind: 'part', name: key }, cause: 'name_followed' });
  }
  return { ok: true, settlement, delta };
}

export default { kind: RENAME_GOVERNMENT, apply };

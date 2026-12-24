/**
 * domain/townEdit/crimeRule.js: AN OLD TOWN MOVES AT ITS FIRST EDIT (CRIME 5, step (vii); the design of AB-5 point 4 (b)).
 * A town stored before the crime lane takes the new criminal power, the new crime reading and the defence that reads it
 * at its first edit that remakes what the town derives: a step whose kind works the town over by the simulator's own
 * functions (`houseWorking.js :: workTown`: a house added or taken out, a crisis, a good, the place). The door lays the rule on the
 * record the kind returns, before the step's end (`backsFeed.js :: stepEnd`), as the making lays it after the weigher
 * (`weightPass.js :: layCriminalPower`, then `layDefenceAndRungs`); a town already at the rule is handed back as it came.
 * Never on opening; never on a reader's page; a step that works nothing over leaves the stored figures as they stand.
 * PURE: the record handed in is never changed.
 */
import { layCriminalPower, layDefenceAndRungs } from '../../generators/weightPass.js';

/** @typedef {Record<string, any>} Rec */

/** The kinds that work the town over (their modules call `workTown`): the steps that remake what the town derives. */
export const WORKING_KINDS = Object.freeze(new Set(['add-institution', 'remove-institution', 'add-crisis', 'remove-crisis',
  'add-export', 'remove-export', 'add-import', 'remove-import', 'change-place', 'change-resource', 'choose-ruler', 'choose-government']));

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The record brought to the crime lane's rule; the same object where nothing moves.
 * @template {Rec} T @param {T} record @returns {T}
 */
export function crimeRuleAt(record) {
  if (!record || typeof record !== 'object' || !record.powerStructure) return record;
  const c = structuredClone(record);
  layCriminalPower(c);
  layDefenceAndRungs(c, false);
  return same(c, record) ? record : c;
}

/**
 * THE RECEIPT (the town editor's R1: every difference a step makes is listed): what `crimeRuleAt` changed, as delta lines:
 * each power's row by the field that moved, the powers' record and the defence profile by the field that moved.
 * @param {Rec} kindMade the record the kind returned @param {Rec} ruled the record `crimeRuleAt` returned
 * @returns {Array<{ op: 'change', thing: { kind: string, name: string }, field: string, cause: string }>}
 */
export function crimeRuleLines(kindMade, ruled) {
  if (kindMade === ruled) return [];
  /** @type {Array<{ op: 'change', thing: { kind: string, name: string }, field: string, cause: string }>} */
  const out = [];
  const cause = 'crime_rule';
  // the rule keeps the roster and its order (it moves shares and rungs, never a row), so the rows pair by place
  const was = /** @type {Rec[]} */ (kindMade?.powerStructure?.factions || []);
  for (const [i, f] of (/** @type {Rec[]} */ (ruled?.powerStructure?.factions || [])).entries()) {
    const g = was[i];
    if (!g) continue;
    for (const field of new Set([...Object.keys(f), ...Object.keys(g)])) {
      if (!same(f[field], g[field])) out.push({ op: 'change', thing: { kind: 'power', name: String(f.faction) }, field, cause });
    }
  }
  for (const part of ['powerStructure', 'defenseProfile']) {
    const a = kindMade?.[part] || {};
    const b = ruled?.[part] || {};
    for (const field of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (part === 'powerStructure' && field === 'factions') continue;
      if (!same(a[field], b[field])) out.push({ op: 'change', thing: { kind: 'part', name: part }, field, cause });
    }
  }
  return out;
}

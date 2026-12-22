/**
 * domain/facts/crisisBody.js — THE CRISIS-BODY HOME (BIRTH-1 D7; the tenth chair's ruling G18 of 2026-11-25: "ONE row
 * `crisis body: <kind>`, presence, home the leaf `domain/facts/crisisBody.js`"; vetoable by the owner). ONE atom, the
 * record's fact: the settled roster holds a power of the crisis's OWN, the body that crisis pushes on the roster
 * (`power/stressFactions.js :: applyStressEventFactions`), not the governing one. A crisis line that names such a body
 * ("the creditor's agent", "two priests, two congregations") presumes one; the indebted line named the creditor's agent
 * where no creditor stood on the roster (C 24, V 27 births at 0ec96f13d; `gen/birth-1/d7/`).
 *
 *   crisisBodyOf(record, kind)  THE ONE READER: true where a power that is not the governing one (`isGoverning !== true`)
 *                               is the kind's own: its row in the stress-power table, read with that one crisis alone
 *                               (`people/stressPowerFaces.js :: stressPowerRowOf`, the page's own reading), or one of the
 *                               kind's powers with no face row (`NO_FACE`, by name); false where the record holds powers
 *                               and none such; `undefined` where it holds no power list or names no kind (fail-closed)
 *
 * ⛔ TRUE OF THE SETTLED RECORD ONLY (as `rivalPower.js`, the chair's ruling K10): a line rendered before the roster settles
 * must not be keyed by it; the power step's sentence is resolved after the roster settles (`assembleSettlement.js`).
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/crisisNamesWhatItHolds.test.js
 */
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { powerKindOf } from './powerKind.js';
import { decisionOf } from '../seat/governmentRecord.js'; // R81, R123: a birth under the grid's law
import { bornNameOf } from '../../data/basePowerNames.js'; // the governments, ONE 13: a bloc's new name reads as its old name

/** The crisis powers with no face row, by name (`power/stressFactions.js`, at the base). */
export const NO_FACE = Object.freeze({
  indebted: Object.freeze(["Creditor's Representative"]),
  recently_betrayed: Object.freeze(['The Inquiry']),
  insurgency: Object.freeze(["Journeymen's League", 'Reform Movement']),
  mass_migration: Object.freeze(["Newcomers' Settlement", 'Departure Committee']),
  wartime: Object.freeze(['Peace Movement']),
  slave_revolt: Object.freeze(['Revolt Leadership', 'Abolitionist Network']),
});

/**
 * Under the grid's law (`data/governmentGrid.js :: CRISIS_ROWS`) the first three add no row to the list of powers (R81): their body is
 * the person they brought. The other four raise a power of their own (R123), and it is their body; where none is listed, that person is.
 */
const WITHOUT_A_ROW = Object.freeze(['succession_void', 'recently_betrayed', 'politically_fractured']);
const RAISES_A_ROW = Object.freeze(['indebted', 'religious_conversion', 'famine', 'mass_migration']);

/**
 * The person a crisis brought (`generators/people/crisisPeople.js`): true where one stands, and before the crisis's cast is laid
 * (the assembly's own lines), when each is about to be made. @param {any} record @param {string} kind @returns {boolean}
 */
function broughtByCrisis(record, kind) {
  const entries = Array.isArray(record.stress) ? record.stress : [record.stress];
  const entry = entries.find((/** @type {any} */ e) => e?.type === kind);
  if (!entry) return false;
  return entry.cast ? (Array.isArray(record.npcs) && record.npcs.some((/** @type {any} */ n) => Array.isArray(n?.crisisIds) && n.crisisIds.includes(kind))) : true;
}

/**
 * THE ONE READER of `crisis body: <kind>`.
 * @param {{ powerStructure?: { factions?: unknown } | null } | null | undefined} record
 * @param {string | null | undefined} kind a crisis kind (`data/stressTypes.js :: STRESS_TYPE_MAP`'s keys)
 * @returns {boolean | undefined}
 */
export function crisisBodyOf(record, kind) {
  const factions = record?.powerStructure?.factions;
  if (!Array.isArray(factions) || !kind) return undefined;
  const born = decisionOf(/** @type {any} */ (record).powerStructure)?.from === 'born';
  if (born && WITHOUT_A_ROW.includes(kind)) return broughtByCrisis(record, kind);
  const alone = { stress: [{ type: kind }] };
  const named = /** @type {Readonly<Record<string, ReadonlyArray<string>>>} */ (NO_FACE)[kind] || [];
  // K8-17 (the chair's ruling of 12:19 UTC on 2026-11-30): the debt crisis's own power by its STORED verdict first (kind.dmCreditor,
  // the old name's answer, `facts/powerKind.js`), its name only where no kind is stored (a born power, a record before the kind)
  const creditor = (/** @type {unknown} */ f) => { const k = kind === 'indebted' ? powerKindOf(f) : null; return k && typeof k.dmCreditor === 'boolean' ? k.dmCreditor : null; };
  return factions.some((/** @type {{ isGoverning?: unknown, faction?: unknown } | null | undefined} */ f) =>
    !!f && f.isGoverning !== true && (!!stressPowerRowOf(alone, f) || (creditor(f) ?? named.includes(String(bornNameOf(f.faction ?? ''))))))
    || (born && RAISES_A_ROW.includes(kind) && broughtByCrisis(record, kind));
}

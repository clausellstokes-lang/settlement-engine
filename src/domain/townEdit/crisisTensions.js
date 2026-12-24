/**
 * domain/townEdit/crisisTensions.js: THE TENSIONS OF TODAY WHEN A CRISIS COMES OR GOES. The tension a crisis brings comes with it and
 * leaves with it (`historyPolicyData.js :: STRESS_TO_TENSION`), and so does a tension worded by a want of the place that only stands
 * under it. The past stays, and so does every other tension, one the maker has written on included. Where the last tension leaves, the
 * place takes the one the working gives it. No draw: the tensions are the ones the two workings of the town give (houseCrisis.js).
 */
import { CARD_KINDS } from '../display/cardKinds.js';
import { isEdited } from '../userEdits.js';
import { STRESS_TO_TENSION } from '../../generators/history/historyPolicyData.js';
import { tensionHeldByTimeline } from '../../data/historyData.js';
import { tensionRemoval } from './removeEntry.js';

/** @typedef {Record<string, any>} Rec */
const TENSION_OF = /** @type {Readonly<Record<string, string | undefined>>} */ (STRESS_TO_TENSION);
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** @param {Rec} town @returns {Rec[]} */
const tensionsOf = (town) => list(rec(town.history).currentTensions);
/** The tension each crisis that stands brings. @param {unknown} stress one entry or a list @returns {Array<string | undefined>} */
const broughtBy = (stress) => [stress].flat().map((crisis) => TENSION_OF[String(rec(crisis).type)]);
/** What the place wants for, as its own page says it. @param {Rec} town @returns {Set<string>} */
const wantsOf = (town) => new Set(list(rec(town.economicViability).issues).map((issue) => issue.message ?? issue.description ?? ''));

/**
 * @param {Rec} settlement the town as it is being changed (its history is written) @param {Rec} first the town worked as it was
 * @param {Rec} second the town worked with the change @param {string} type the crisis @param {boolean} add whether it comes
 * @returns {{ lines: DeltaLine[], left: LeftLine[] }}
 */
export function tensionsOfToday(settlement, first, second, type, add) {
  /** @type {DeltaLine[]} */
  const lines = [];
  /** @type {LeftLine[]} */
  const left = [];
  const own = TENSION_OF[type];
  const past = list(rec(settlement.history).historicalEvents);
  const enter = (/** @type {Rec} */ tension) => {
    settlement.history = { ...settlement.history, currentTensions: [structuredClone(tension), ...tensionsOf(settlement)] };
    lines.push(
      { op: 'add', thing: { kind: 'tension', id: CARD_KINDS.tension.idOf(tension) }, cause: 'crisis_added' },
      { op: 'change', thing: { kind: 'part', name: 'history' }, field: 'currentTensions', cause: 'crisis_worked' },
    );
  };
  if (add) {
    const held = new Set(tensionsOf(settlement).map((t) => t.type));
    const before = wantsOf(first);
    const comes = tensionsOf(second).filter((t) => !held.has(t.type) && tensionHeldByTimeline(t, past)
      && (t.type === own || (t.specificIssue && !before.has(t.specificIssue))));
    for (const tension of comes.reverse()) enter(tension);
    return { lines, left };
  }
  const wants = wantsOf(second);
  const broughtByAnother = broughtBy(settlement.stress).includes(own) || tensionsOf(second).some((t) => t.type === own && !t.specificIssue);
  for (const tension of tensionsOf(settlement)) {
    const goes = tension.specificIssue ? !wants.has(tension.specificIssue) : tension.type === own && !broughtByAnother;
    if (!goes || isEdited(tension, 'description')) continue;
    const removed = tensionRemoval.apply(settlement, { kind: 'remove-tension', id: CARD_KINDS.tension.idOf(tension) });
    if (removed.ok === false) continue;
    settlement.history = removed.settlement.history;
    lines.push(...removed.delta.map((line) => ({ ...line, cause: 'crisis_removed' })));
    left.push(...removed.left);
  }
  if (lines.length && !tensionsOf(settlement).length) {
    const next = tensionsOf(second).find((t) => tensionHeldByTimeline(t, past));
    if (next) enter(next);
  }
  return { lines, left };
}

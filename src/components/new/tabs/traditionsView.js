/**
 * tabs/traditionsView.js: THE TRADITIONS TAB'S VIEW (LOOK WORLD A 2, 2026-12-15). What a tradition's row prints, read
 * through the same helpers the row called before it was set in the kit's devices (TraditionsTab.jsx :: TraditionRow). It
 * computes nothing new: every value is a record field, a helper's answer, or one of the row's own inline derivations moved
 * here UNCHANGED (the pattern of proving/servicesView.js). The motif's glyph is not carried: the look draws no icon.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { calendarLineOf, motifChipOf, mutationCausePrinted } from '../../../domain/traditions/shownTraditions.js';
import { epithetShown } from '../../../domain/traditions/epithetShown.js';

export const OUTCOME_LABEL = {
  triumph: 'a triumph', good: 'well kept', modest: 'modestly kept',
  troubled: 'a troubled year', failure: 'a failure', cancelled: 'set aside',
};

/**
 * A tradition row's words: its owner and last outcome (engine mode only), its provenance line, its motif chip and its
 * calendar line, as the row derived them.
 * @param {any} rec @param {boolean} preview @param {string|null} sameWindowAs @param {string|null} calendarLine
 * @param {(id: string) => unknown} [nameOf] a settlement's name by its id
 */
export function traditionRowOf(rec, preview, sameWindowAs = null, calendarLine = null, nameOf = undefined) {
  const owner = rec.ownerLabel || rec.ownerKey || '–';
  const outcome = OUTCOME_LABEL[rec.lastOutcome] || rec.lastOutcome || '–';
  const log = Array.isArray(rec.mutationLog) ? rec.mutationLog : [];
  // The mutationLog as a provenance line (design §10): a count, then the most recent
  // changes as their own readable causes (the tradition's history, most recent last).
  const recentCauses = log.map((e) => mutationCausePrinted(e, nameOf)).filter(Boolean).slice(-3);
  // The epithet stands in for an empty log on a lit mirror, and in the preview only for a
  // DM-authored custom tradition (R7): the six generated preview epithets were decoration
  // restating "founding" (chair ruling 2026-10-30).
  const provenance = log.length > 0
    ? `${log.length} ${log.length === 1 ? 'change' : 'changes'} recorded: ${recentCauses.join('; ')}`
    : ((preview && !rec.custom) ? null : epithetShown(rec));
  // The motif chip names the ELEMENT; the act is printed only when the name does not
  // already end in it (every generated name does; an authored one may not).
  // A shared-page row (CTR9) carries its chip as the owner's save drew it.
  const motifChip = typeof rec.chip === 'string' ? rec.chip : motifChipOf(rec);
  const when = calendarLine ?? calendarLineOf(rec, sameWindowAs);
  return { owner, outcome, provenance, motifChip, when };
}

/**
 * A town's traditions by the week each prints, the first weeks of the year first; those of the same weeks A to Z; one with no
 * week (a maker's own rite) last, A to Z (LISTS 2, Part 16).
 * @template T
 * @param {readonly T[]} recs @returns {T[]}
 */
export function traditionsInOrder(recs) {
  const weekOf = (/** @type {any} */ rec) => (rec?.window == null ? Infinity : Number(rec.window.startWeekOfYear) || 1);
  const lengthOf = (/** @type {any} */ rec) => Number(rec?.window?.weeks) || 1;
  return orderByName(recs, (/** @type {any} */ rec) => rec?.name)
    .sort((a, b) => (weekOf(a) === weekOf(b) ? lengthOf(a) - lengthOf(b) : weekOf(a) - weekOf(b)));
}

/**
 * tabs/viabilityView.js: THE OUTLOOK'S VIEW (LOOK SYSTEMS 1, the twentieth chair's new look, 2026-12-14). What the Outlook
 * tab (ViabilityTab.jsx, beside it) prints, read through the same helpers the tab called before its rebuild, moved here
 * UNCHANGED (LOOK-ALL-COMMON point B, the pattern of `proving/servicesView.js`), so that the tab reads what it read, field
 * by field, and draws it with the kit. It computes nothing new: every value is a record field, an exported helper's answer,
 * or one of the tab's own inline derivations, each named by the symbol it carried in the tab:
 *   1. `summaryClean` (the verdict's body, the seeded read behind canonicalViewModel): summaryOf;
 *   2. `stressConsequences`, `staffRows`, `byDesignIssues`, `criticalIssues` with `firstNoteAt`, `filteredWarnings`,
 *      `otherIssues` and `verdict`: outlookOf;
 *   3. an issue's printed text, an active stress effect's printed text, a warning's object form: issueTextOf,
 *      stressTextOf, warningOf.
 * The hooks (the store's elevated read, the memoised general desk) stay in the tab, above its early return.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { viabilityVerdict } from '../../../domain/display/viabilityVerdict.js';
import { flag } from '../../../lib/flags.js';
import { isViabilityItem, trimViabilitySummary } from '../../../domain/display/viabilityFilter.js';
import { byDesignItemsOf, criticalIssuesOf, stressEffectsOf, viabilityIssueText, staffValidationRows } from '../../../domain/display/validationOnPage.js';
import { houseLabelsInTextShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { stressEffectsShown } from '../../../domain/display/impairedListShown.js';
import { choiceShown, outlookItemShown } from '../../../domain/display/outlookShown.js';
import { viabilityVerdictRead } from '../viabilityDeskRead.js';

// ── 1 · the verdict's body (ViabilityTab :: vmViability, summaryClean) ──
/**
 * Strip the verdict prefix from the summary. Behind canonicalViewModel, the reconciled verdict from the display model
 * (its body only, since the tab supplies its own verdict word). The variant is SEEDED: a shared page prints the summary
 * the owner's view drew, shipped at the save, and an unstamped record is silent.
 * @param {any} s @param {any} v @param {boolean} publicDossier
 */
export function summaryOf(s, v, publicDossier) {
  const vmViability = flag('canonicalViewModel') ? viabilityVerdictRead(s, { publicDossier }) : null;
  return trimViabilitySummary(vmViability
    ? vmViability.summary.replace(/^[^:]+:\s*/, '').trim()
    : (v.summary||'').replace(/^[✗✓]\s*(NOT VIABLE:|VIABLE:)\s*/i, '').trim());
}

// ── 2 · the page's lists, in the tab's order ──
/**
 * @param {any} s the settlement @param {any} v its `economicViability` @param {boolean} showStaffChecks
 */
export function outlookOf(s, v, showStaffChecks) {
  // A CRITICAL stress consequence is in the Critical Issues list; only the non-critical ones are listed apart.
  const stressConsequences = orderByName(stressEffectsShown(stressEffectsOf(v), s).map((i) => outlookItemShown(i, stressTextOf(i, s))), (e) => e.title);
  // The generator's checks print only on the staff panel (READER-R1 ruling 1).
  const staffRows = showStaffChecks ? staffValidationRows(s) : [];
  const byDesignIssues = orderByName(byDesignItemsOf(v, s).map(choiceShown), (e) => e.institution);
  // ONE COUNT, ONE HOME: the record's critical issues.
  const criticalIssues = orderByName(criticalIssuesOf(v), (e) => e.title);
  // Two critical stress rows can share one priority note; the note prints once, under the first (X-50).
  const firstNoteAt = new Map();
  // The ONE shared adjudicator (isViabilityItem), so the tab and the PDF's viabilitySlice cannot drift (pdf-6).
  const filteredWarnings = orderByName((v.warnings||[]).filter(isViabilityItem), (w) => warningOf(w).title);
  const otherIssues    = orderByName((v.issues||[]).filter(i =>
    i.severity!=='critical' && i.severity!=='by_design' &&
    i.type !== 'stress_consequence' &&
    isViabilityItem(i)
  ), (e) => e.title);
  // Sheet 10, rows 1139 to 1153: every row is said through the one reader of the stored lines, after the sort.
  const critical = criticalIssues.map((i) => outlookItemShown(i, issueTextOf(i, s)));
  critical.forEach((issue, i) => { if (issue.priorityNote && !firstNoteAt.has(issue.priorityNote)) firstNoteAt.set(issue.priorityNote, i); });
  const others = otherIssues.map((i) => outlookItemShown(i, issueTextOf(i, s)));
  const warnings = filteredWarnings.map((w) => outlookItemShown(warningOf(w), warningOf(w).description ? warningTextOf(warningOf(w), s) : ''));
  // ONE VERDICT, BOTH SURFACES: the shared leaf owns the word, the tone and the glyph.
  const verdict = viabilityVerdict(v);
  return { stressConsequences, staffRows, byDesignIssues, criticalIssues: critical, firstNoteAt, filteredWarnings: warnings, otherIssues: others, verdict };
}

// ── 3 · a row's printed words ──
/** An issue's text read against the route, its houses through the door (NAMES BUILD 6). @param {any} issue @param {any} s */
export const issueTextOf = (issue, s) => thorpePrinted(houseLabelsInTextShownIn(viabilityIssueText(issue, s), s?.institutions, s));
/** An active stress effect's text. @param {any} item @param {any} s */
export const stressTextOf = (item, s) => thorpePrinted(houseLabelsInTextShownIn(typeof item.description==='object'?item.description.short||item.description.text||'':item.description||item.message||'', s?.institutions, s));
/** A warning in its object form. @param {any} w */
export const warningOf = (w) => (typeof w==='object' ? w : {description:w});
/** A warning's description, its houses through the door. @param {any} wobj @param {any} s */
export const warningTextOf = (wobj, s) => thorpePrinted(houseLabelsInTextShownIn(wobj.description, s?.institutions, s));
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed

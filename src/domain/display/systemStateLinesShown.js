/**
 * domain/display/systemStateLinesShown.js — the settlement state's drivers and risks AS THE PAGE PRINTS THEM.
 *
 * AR-2 (the chair's ruling of 2026-12-04 on the release's acceptance read; vetoable by the owner): the PDF's "03 Current
 * State" printed the Resilience risk "Single-export dependency" beside its own "07 Economics & Trade" Exports "None
 * significant" (a thorp whose only recorded export is transit trade, which the page does not print as an export). The
 * state model (`state/deriveSystemState.js`, eager: the store and the event pipeline read it) counts the record's export
 * list; the page prints `tradeListDisplay.js :: exportsAsPrinted`. This reader, the one both print sites use (the
 * owner's page `components/settlement/SystemStateBar.jsx` and the PDF `pdf/sections/SystemStateSnapshot.jsx`), rewrites
 * ONLY the resilience dimension's export lines by the count of exports the page prints: the single-export risk stands
 * where the page prints exactly one export (in the model's own slot, before the impaired-institutions line), and the
 * diversified driver stands where it prints five or more, with that count. The isolation risk is the model's (a record
 * with no export prints none). No other line is touched, and no new risk is written in a dropped one's place.
 * NOT CURED HERE (named): the dimension's value and band still count the record's list (the model's -5 / +5).
 * Display only: the stored state is untouched.
 */
import { exportsAsPrinted } from './tradeListDisplay.js';
import { deriveExportPosture } from './exportPosture.js';
import { SINGLE_EXPORT_RISK, diversifiedExportsLine } from '../state/deriveSystemState.js';

const DIVERSIFIED = /^Diversified exports \(\d+\)$/;

/**
 * @param {string} key the dimension's key (`resilience`, `volatility`, …)
 * @param {{ drivers?: unknown, risks?: unknown } | null | undefined} dim the dimension as the state holds it
 * @param {unknown} settlement the record the state was derived from (absent: the lines as held)
 * @returns {{ drivers: string[], risks: string[] }}
 */
export function dimensionLinesShown(key, dim, settlement) {
  const drivers = (Array.isArray(dim?.drivers) ? dim.drivers : []).map(String);
  const risks = (Array.isArray(dim?.risks) ? dim.risks : []).map(String);
  if (key !== 'resilience' || !settlement || typeof settlement !== 'object') return { drivers, risks };
  const s = /** @type {Parameters<typeof exportsAsPrinted>[0]} */ (settlement);
  if (deriveExportPosture(/** @type {Parameters<typeof deriveExportPosture>[0]} */ (settlement)).count === 0) return { drivers, risks };
  const shown = exportsAsPrinted(s).length;
  const outDrivers = drivers.flatMap((d) => (DIVERSIFIED.test(d) ? (shown >= 5 ? [diversifiedExportsLine(shown)] : []) : [d]));
  const outRisks = risks.filter((r) => r !== SINGLE_EXPORT_RISK);
  if (shown === 1) {
    const slot = outRisks.findIndex((r) => /^\d+ impaired institutions?$/.test(r));
    outRisks.splice(slot < 0 ? outRisks.length : slot, 0, SINGLE_EXPORT_RISK);
  }
  return { drivers: outDrivers, risks: outRisks };
}

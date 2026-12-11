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
// THE STATE MODEL'S OWN WORDS (state/deriveSystemState.js writes these three lines). They are spelled here, not imported
// from that module: it is EAGER (first paint), and an export added there costs first-paint bytes over the owner's signed
// figure (measured at AR-2: +89 B raw). tests/domain/systemStateExportLinesShown.test.js and
// tests/domain/systemStateCrimeDriverShown.test.js hold them equal to what the model writes on real births.
const SINGLE_EXPORT_RISK = 'Single-export dependency';
/** @param {number} n @returns {string} */
const diversifiedExportsLine = (n) => `Diversified exports (${n})`;
const CRIME_SUPPRESSED_DRIVER = 'Crime well-suppressed';
import { seatLensOf } from '../spatial/cohesionWeave.js';
import { deriveCausalState } from '../causalState.js';
import { foundationBandShown } from './foundationBandShown.js';

/** The Criminal-opportunity bands the Foundations print as Elevated or worse (Elevated, Acute, Rampant). */
const CRIME_ELEVATED = new Set(['strained', 'critical', 'collapsed']);

/**
 * AR-9 (the chair's ruling of 2026-12-04; vetoable by the owner): "Crime well-suppressed" prints only where the town's
 * own criminal reads agree. It is WITHHELD (absent, not reworded) where the governing power is of the criminal kind, as
 * the power desk reads the seat (`spatial/cohesionWeave.js :: seatLensOf`, DS-POW-5's ruling-power input), and where the
 * Foundations print the Criminal-opportunity grade Elevated or worse (`causalState.js :: deriveCausalState` through
 * `foundationBandShown.js`, the PDF's and the page's one reading). No second derivation, no new threshold.
 * @param {object} settlement @returns {boolean}
 */
function crimeReadsContrary(settlement) {
  const s = /** @type {Parameters<typeof seatLensOf>[0]} */ (settlement);
  if (seatLensOf(s)?.rulingPower === 'criminal') return true;
  const causal = deriveCausalState(/** @type {Parameters<typeof deriveCausalState>[0]} */ (settlement));
  const band = causal?.variables?.criminal_opportunity?.band || 'adequate';
  return CRIME_ELEVATED.has(foundationBandShown(/** @type {Parameters<typeof foundationBandShown>[0]} */ (settlement), 'criminal_opportunity', band));
}

const DIVERSIFIED = /^Diversified exports \(\d+\)$/;

/**
 * PDF-CURE AR-27 (the fifteenth chair's ruling (b), 2026-12-05; the chair's words, VETOABLE by the owner): ONE WORD FOR TWO
 * MEASURES. The Resource Pressure risk "N vulnerable supply chains" (`state/deriveSystemState.js`, held at fixed bytes)
 * counts the chains with a depleted resource or a substitute in use, while the chain cards mark "Vulnerable" by the chain's
 * own state (290 of the 426 towns of 600 that print the line printed a count other than the cards'). The count is kept and
 * said for what it counts: "N supply chains short of a resource". Matched by the line's exact form, as DIVERSIFIED is;
 * tests/pdf/pdfCureShortChainsShown.test.jsx holds the model's written line to this pattern, so a change of its words reds.
 */
export const SHORT_CHAINS_RISK = /^(\d+) vulnerable supply chains?$/;
/** @param {string} risk @returns {string} */
const shortChainsShown = (risk) => {
  const m = SHORT_CHAINS_RISK.exec(risk);
  if (!m) return risk;
  const n = Number(m[1]);
  return `${n} supply chain${n === 1 ? '' : 's'} short of a resource`;
};

/**
 * @param {string} key the dimension's key (`resilience`, `volatility`, …)
 * @param {{ drivers?: unknown, risks?: unknown } | null | undefined} dim the dimension as the state holds it
 * @param {unknown} settlement the record the state was derived from (absent: the lines as held)
 * @returns {{ drivers: string[], risks: string[] }}
 */
export function dimensionLinesShown(key, dim, settlement) {
  const drivers = (Array.isArray(dim?.drivers) ? dim.drivers : []).map(String);
  const risks = (Array.isArray(dim?.risks) ? dim.risks : []).map(String);
  if (key === 'resourcePressure') return { drivers, risks: risks.map(shortChainsShown) }; // AR-27: needs no record
  if (!settlement || typeof settlement !== 'object') return { drivers, risks };
  if (key === 'externalThreat') return { drivers, risks: risks.map((r) => threatRiskShown(r, /** @type {{ stressors?: unknown, stress?: unknown }} */ (settlement))) };
  if (key === 'volatility') {
    return drivers.includes(CRIME_SUPPRESSED_DRIVER) && crimeReadsContrary(settlement)
      ? { drivers: drivers.filter((d) => d !== CRIME_SUPPRESSED_DRIVER), risks } : { drivers, risks };
  }
  if (key !== 'resilience') return { drivers, risks };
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

/**
 * THE THREAT LINE NAMES A CRISIS BY ITS LABEL (PDF-CURE AR-25b, lifted here at the join as AR-25c so the owner's page and
 * the PDF read ONE rule; the fifteenth chair's ruling, 2026-12-04). The risk "Active threat: <names>" is composed by
 * `domain/state/deriveSystemState.js` from `t.name || t.type`; a stored stressor carries its reader's word as `label`, so
 * the line printed the raw key ("under_siege", "plague_onset"). Each name that is exactly a stressor's type prints as the
 * page's stress line prints it (`OverviewTab.jsx`: `v.label || v.type`); any other risk, and any name no stressor of the
 * record holds, prints as it stands.
 * @param {string} risk @param {{ stressors?: unknown, stress?: unknown }} settlement @returns {string}
 */
function threatRiskShown(risk, settlement) {
  const m = /^Active threat: (.+)$/.exec(risk);
  if (!m) return risk;
  /** @type {Array<{ type?: unknown, label?: unknown }>} */
  const stressors = [settlement?.stressors ?? settlement?.stress ?? []].flat().filter((x) => x && typeof x === 'object');
  const byType = new Map(stressors.map((st) => [String(st.type || ''), st]));
  return `Active threat: ${m[1].split(', ').map((name) => { const st = byType.get(name); return st ? String(st.label || st.type) : name; }).join(', ')}`;
}

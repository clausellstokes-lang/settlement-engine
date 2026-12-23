/**
 * THE PROJECTION (TOWN SECOND 6, unit 5; the owner's words of 13:13 UTC on 2026-12-20: "There should also be a projection that says
 * if anything is changed at all amongst the power situation because of this."; the chair's ruling of 16:27 UTC, point 7).
 *
 * Pure: the lines say what Save would change and no more. EACH LINE IS A DIFFERENCE OF THE POWER PAGE'S OWN READINGS of the two
 * records (`derivePowerStrata`, `rulerRiskOf`, `powersAboveRulerOf`, `powerStructure.publicLegitimacy`): no second reckoning of power
 * is written here, so the projection can never disagree with the page. It names only the powers the page lists (`listedPowersOf`).
 * Where nothing changes, one line says so.
 */
import { derivePowerStrata, powersAboveRulerOf } from '../../domain/dossier/powerStrata.js';
import { listedPowersOf } from '../../domain/dossier/powerSupport.js';
import { rulerRiskOf } from '../new/tabs/power/PowerStrata.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import {
  PROJECTION_WORDS, influenceLine, mostInfluenceLine, contendLine, seatRiskLine, outranksLine, legitimacyLine,
} from '../../copy/townPages.js';

/**
 * The page's readings of one record, over the listed powers.
 * @param {any} settlement
 */
function readingsOf(settlement) {
  const listed = new Set(listedPowersOf(settlement));
  const { roster } = derivePowerStrata(settlement);
  /** @type {Map<string, { power: number, word: string, stand: 'contends' | 'could' | 'none' }>} */
  const rows = new Map();
  for (const r of roster) {
    if (!r.name || !listed.has(r.name) || rows.has(r.name)) continue;
    const stand = r.powerRole === 'contender' ? (r.powerBound ? 'could' : 'contends') : 'none';
    rows.set(r.name, { power: r.power, word: r.powerLabel || '', stand });
  }
  // the most influence: the one listed power whose share stands above every other; none on a tie
  let most = null; let top = -Infinity; let tied = false;
  for (const [name, row] of rows) {
    if (row.power > top) { top = row.power; most = name; tied = false; } else if (row.power === top) tied = true;
  }
  const risk = rulerRiskOf(settlement);
  // the listed powers standing above the ruling house (its floor read as `outrankingRivalOf` reads it)
  const above = new Set(powersAboveRulerOf(settlement).filter((n) => listed.has(n)));
  const leg = settlement?.powerStructure?.publicLegitimacy;
  return {
    rows,
    most: tied ? null : most,
    risk: risk ? risk.label : null,
    above,
    legitimacy: leg && typeof leg.score === 'number' ? { score: leg.score, word: String(leg.label || '') } : null,
  };
}

/**
 * What Save would change among the town's powers: `before` is the record as it stands, `after` the record as the step would leave it.
 * @param {any} before @param {any} after @returns {string[]}
 */
export function backsProjection(before, after) {
  const a = readingsOf(before);
  const b = readingsOf(after);
  /** @type {string[]} */
  const lines = [];
  // the kinds of line keep their order; inside a kind the powers stand A to Z (LISTS 1, row 19)
  const powers = orderByName([...b.rows], ([name]) => name);
  for (const [name, now] of powers) {
    const was = a.rows.get(name) || { power: 0, word: '', stand: 'none' }; // a power the sliders raise comes from nought
    if (was.power !== now.power) lines.push(influenceLine(name, was.power, now.power, was.word !== now.word && now.word ? now.word : null));
  }
  for (const [name, was] of orderByName([...a.rows].filter(([n]) => !b.rows.has(n)), ([n]) => n)) lines.push(influenceLine(name, was.power, 0, null)); // and one they let go falls to it
  if (b.most && b.most !== a.most) lines.push(mostInfluenceLine(b.most));
  for (const [name, now] of powers) {
    const was = a.rows.get(name);
    if (was && was.stand !== now.stand) lines.push(contendLine(name, now.stand));
  }
  if (a.risk && b.risk && a.risk !== b.risk) lines.push(seatRiskLine(b.risk));
  // a line for each listed power that NEWLY outranks the ruler; one that already stood above it gets none
  for (const [name] of powers) if (b.above.has(name) && !a.above.has(name)) lines.push(outranksLine(name));
  if (a.legitimacy && b.legitimacy && a.legitimacy.score !== b.legitimacy.score) {
    lines.push(legitimacyLine(b.legitimacy.score > a.legitimacy.score, a.legitimacy.word !== b.legitimacy.word && b.legitimacy.word ? b.legitimacy.word : null));
  }
  return lines.length ? lines : [PROJECTION_WORDS.nothing];
}

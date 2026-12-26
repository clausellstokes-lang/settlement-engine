/**
 * domain/townEdit/importFit.js: WHETHER A GOOD FITS A TOWN AS AN IMPORT (TOWN FIT 2, unit F7 (d), as the chair ordered at
 * 22:27 UTC and 22:55 UTC on 2026-12-18).
 *
 * It asks the simulator's own import writers again on the saved record, each of them draw-free:
 * `computeActiveChains.js :: deriveImportsFromChains` (a chain's missing resource, the necessities as the record holds
 * them, a missing feeder line, the size's lines), the spent land (`resourceShortageImport`), a house's demand
 * (`finishedGoodsDemand.js`) and the powers' wants (`demandProfile.js :: computeDemandImports`). ONE WRITER TAKES A
 * CHANCE: the inputs a house brings in (`resourceGenerator.js :: importsBroughtAtBirth`) are, where a ground of the
 * material is spent, the seed's pick (`boughtAtBirth`). A CHANCE IS NOT A REASON: a good that writer may bring fits, with
 * the fact `by-chance`. THE FOLDING IS A FACT, NOT A REASON (the chair's point 3); the import list has no firm cap. Draws nothing and changes
 * nothing.
 */
import { deriveImportsFromChains } from '../../generators/computeActiveChains.js';
import { computeFinishedGoodsDemand } from '../../generators/economy/finishedGoodsDemand.js';
import { computeDemandImports } from '../../generators/demandProfile.js';
import { hasTeleportationInfra } from '../../generators/priorityHelpers.js';
import { resourceShortageImport } from '../resourceSemantics.js';
import { exactGoodId } from '../region/goodsCatalog.js';
import { IMPORT_WORD } from '../facts/houseKinds.js';
import { exportWriterInputs } from './goodFit.js';
import { withoutUnity } from '../../generators/people/unity.js'; import { weighedRecord } from '../seat/governmentRecord.js'; // GOVERNMENT ONE 3: a saved place is weighed as it was born

/**
 * @typedef {{ code: string } & Record<string, unknown>} ImportReason
 * @typedef {{ label: string, fits: boolean, reasons: ImportReason[], facts: ImportReason[] }} ImportFit
 */

/** The reason codes of an import's fit, in the order a fit lists them. */
export const IMPORT_REASON_CODES = Object.freeze(['already-held', 'no-trade', 'theme', 'not-asked']);
/** The codes of the facts an import's fit names, which never stop an add. */
// NO CAP IS NAMED: the import list has no firm ceiling. `deriveImportsFromChains` cuts its own list at ten and the powers'
// wants cut the list at ten when they append, but the spent land and a house's demand join after, so a forged list
// reaches fourteen (measured on the fourteen towns of AMEND 1's scripts).
export const IMPORT_FACT_CODES = Object.freeze(['folded', 'by-chance']);

const bare = (/** @type {unknown} */ s) => String(s ?? '').replace(/\s*\([^)]*\)$/, '');
const fold = (/** @type {unknown} */ s) => String(s ?? '').toLowerCase().trim();
/** @param {string} a @param {string} b the same good, by its words or by its catalogue good */
function same(a, b) {
  if (fold(a) === fold(b)) return true;
  const id = exactGoodId(bare(a));
  return !!id && id === exactGoodId(bare(b));
}

/**
 * Could the simulator bring this good into this town by its rules? Draws nothing.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @param {string} label the good, in the import list's words
 * @param {{ rng?: unknown }} [_options] a source of chance is accepted and never asked
 * @returns {ImportFit}
 */
export function importFit(town, label, _options = {}) {
  const key = String(label ?? '');
  const w = exportWriterInputs(town);
  const eco = (town && typeof town.economicState === 'object' && town.economicState) || {};
  const imports = /** @type {string[]} */ (Array.isArray(eco.primaryImports) ? eco.primaryImports.map(String) : []);
  /** @type {ImportReason[]} */
  const reasons = [];
  /** @type {ImportReason[]} */
  const facts = [];
  if (imports.some((i) => fold(i) === fold(key))) reasons.push({ code: 'already-held' });

  const magicTrade = hasTeleportationInfra(w.institutions, w.config);
  const asked = deriveImportsFromChains(w.activeChains, w.nearbyResources, w.tier, w.tradeRoute, Array.isArray(eco.necessityImports) ? eco.necessityImports : [], magicTrade);
  const small = ['thorp', 'hamlet', 'village'].includes(w.tier);
  const noTrade = !magicTrade && (w.tradeRoute === 'none' || (w.tradeRoute === 'isolated' && small));
  if (noTrade) reasons.push({ code: 'no-trade', townSize: w.tier });
  if (!w.worldLaw.allowsGeneratedContent(key)) reasons.push({ code: 'theme' });

  const others = imports.filter((i) => fold(i) !== fold(key));
  const askedBy = [
    ...asked,
    ...(['town', 'city', 'metropolis'].includes(w.tier) ? w.depletedResources.map((r) => resourceShortageImport(r)).filter(Boolean) : []),
    ...computeFinishedGoodsDemand(w.tier, w.tradeRoute, w.institutions, w.nearbyResources, [], []).nativeImportsAdded,
    ...computeDemandImports(weighedRecord(withoutUnity(town))?.powerStructure?.factions || [], w.config.culture, w.activeChains, w.tier, others, w.config, eco.prosperity),
  ].map(String);
  const isAsked = askedBy.some((a) => same(a, key));
  // The seed's pick of a house's input: its plain words, or the shortage words of the land spent here.
  const byChance = !isAsked && [...Object.values(IMPORT_WORD), ...w.depletedResources.map((r) => resourceShortageImport(r)).filter(Boolean)]
    .some((word) => same(String(word), key));
  if (byChance) facts.push({ code: 'by-chance' });
  if (!isAsked && !byChance && !noTrade) reasons.push({ code: 'not-asked' });

  const under = imports.find((i) => fold(i) !== fold(key) && same(i, key));
  if (under) facts.push({ code: 'folded', under });

  const order = (/** @type {ImportReason} */ r) => IMPORT_REASON_CODES.indexOf(r.code);
  reasons.sort((a, b) => order(a) - order(b));
  return { label: key, fits: reasons.length === 0, reasons, facts };
}

/**
 * economy/primaryTradeLists.js — the pre-chain trade lists: the necessity imports a stress adds, the stress-shaped
 * primary exports and imports, and the caller's goods toggles applied to them.
 *
 * Extracted VERBATIM from economy/economicState.js :: generateEconomicState (LANDING-3, the economicStructure
 * cohesion ceiling's own cure: one cohesive piece moved out, no behaviour change; the generator golden master is
 * byte-identical over its 525 rows). The arrays are returned, not frozen: the Stage-5 military/slave-trade writers
 * and the Stage-7 chain override in generateEconomicState go on mutating them in place, as before.
 *
 * ⚠ It mutates `tradeStreams.localProduction` in place for a forced or disallowed toggle, exactly as the inline
 * block did; the caller's later reads of that array depend on it.
 */

import { excludedHere } from './forcedExports.js';
import { rankRendezvous } from '../../kernel/proseHash.js';

/**
 * @param {object} args
 * @param {string[]} args.stressTypes the config's stress types.
 * @param {{ necessityImports?: string[], exports: string[], imports: string[], transit?: string[],
 *   localProduction?: string[] }} args.tradeStreams the trade income streams (mutated: localProduction).
 * @param {string} args.tradeRoute the resolved trade route.
 * @param {() => boolean} args.supportsMaritime the world law's maritime question, asked only under siege (as before).
 * @param {Record<string, {force?: boolean, allow?: boolean}>} [args.goodsToggles]
 * @param {string} [args.tier] the size being forged: a good excluded there takes no force left at another size
 * @returns {{ necessityImports: string[], primaryExports: string[], primaryImports: string[] }}
 */
export function buildPrimaryTradeLists({ stressTypes, tradeStreams, tradeRoute, supportsMaritime, goodsToggles, tier }) {
  let necessityImports = [...(tradeStreams.necessityImports || [])];
  if (stressTypes.includes('under_siege') || stressTypes.includes('famine')) {
    if (!necessityImports.includes('Grain')) necessityImports.push('Grain');
    if (!necessityImports.includes('Salt')) necessityImports.push('Salt');
  }
  if (stressTypes.includes('under_siege') && !necessityImports.includes('Iron')) {
    necessityImports.push('Iron (weapons)');
  }
  if (stressTypes.includes('plague_onset') && !necessityImports.includes('Medicinal herbs')) {
    necessityImports.push('Medicinal herbs');
  }
  const primaryExports = stressTypes.includes('under_siege')
      ? supportsMaritime()
        ? tradeStreams.exports.slice(0, 3).map((exp) => `${exp} (naval route only)`)
        : []
      : stressTypes.includes('occupied')
        ? tradeStreams.exports.slice(0, 5).map((exp) => `${exp} (taxed by occupation)`)
        : [
            ...(['crossroads', 'port', 'river'].includes(tradeRoute)
              ? (tradeStreams.transit || []).map((item) => `${item} (transit)`)
              : []),
          ],
    topImports = tradeStreams.imports.slice(0, 8),
    primaryImports = [
      ...necessityImports
        .map((imp) => imp)
        .filter((imp) => !topImports.some((existing) => existing.toLowerCase().includes(imp.toLowerCase()))),
      ...topImports,
    ].slice(0, 10);
  if (goodsToggles && Object.keys(goodsToggles).length > 0) {
    const goodTogglePattern = /_good_(.+)$/;
    Object.entries(goodsToggles).forEach(function (entry) {
      const key = entry[0],
        toggle = entry[1],
        match = key.match(goodTogglePattern);
      if (!match) return;
      const goodName = match[1];
      if (toggle.force && excludedHere(goodsToggles, tier, goodName)) return;
      if (toggle.force) {
        if (!primaryExports.some((item) => item.toLowerCase().includes(goodName.toLowerCase()))) {
          primaryExports.push(goodName);
        }
        if (
          tradeStreams.localProduction &&
          !tradeStreams.localProduction.some((item) => item.toLowerCase().includes(goodName.toLowerCase()))
        ) {
          tradeStreams.localProduction.push(goodName);
        }
      } else if (toggle.allow === false) {
        for (let i = primaryExports.length - 1; i >= 0; i--) {
          if (primaryExports[i].toLowerCase().includes(goodName.toLowerCase())) primaryExports.splice(i, 1);
        }
        if (tradeStreams.localProduction) {
          for (let i = tradeStreams.localProduction.length - 1; i >= 0; i--) {
            if (tradeStreams.localProduction[i].toLowerCase().includes(goodName.toLowerCase())) {
              tradeStreams.localProduction.splice(i, 1);
            }
          }
        }
      }
    });
  }
  return { necessityImports, primaryExports, primaryImports };
}

/** A compound good that names grain beside another food ("Grain and salted pork", "Salted beef and grain"). */
const GRAIN_COMPOUND = /^(?:grain and (.+)|(.+) and grain)$/i;

/** The words that say how little grain a town that feeds itself brings in. */
export const GRAIN_TOP_UP = 'Grain (a little, beside its own harvest)';

/**
 * COHERENCE-AGREE (the chair's charter of 2026-11-11, §2): the import list and the food record tell
 * one story. A town that grows 90% or more of its need does not list grain as a primary import
 * without saying how little: a bare grain entry ("Grain", "Bulk grain", "Bulk grain and foodstuffs")
 * becomes GRAIN_TOP_UP. COHERENCE-AGREE-3 (REVIEW-AGREE F8, the text half): the rule covers every grain
 * import — a shortage entry whose bracket blames the town's spent land ("Bulk grain (local fields
 * depleted)", "Grain and produce (local floodplain unproductive)") becomes GRAIN_TOP_UP too, since a town
 * that feeds itself does not buy its grain for want of fields; a compound good a people's demand names keeps
 * its other food and says how little grain ("Salted pork and a little grain"). The demand pass
 * (steps/economyReconcilePass.js) appends those after this list, so it runs this rule again on what it
 * appends (the chair's ruling on STOP 1, 2026-11-12). Mutates the list in place, as its neighbours here do.
 * @param {string[]} primaryImports @param {{ grownPct?: unknown } | null | undefined} foodRecord
 */
export function sayHowLittleGrain(primaryImports, foodRecord) {
  if (!(Number(foodRecord?.grownPct) >= 90)) return;
  primaryImports.forEach((label, index) => {
    const head = label.replace(/\s*\([^)]*\)\s*$/, '');
    if (/^(?:bulk )?grain(?: and (?:foodstuffs|produce))?$/i.test(head)) primaryImports[index] = GRAIN_TOP_UP;
    else if (GRAIN_COMPOUND.test(head)) {
      const [, after, before] = /** @type {RegExpExecArray} */ (GRAIN_COMPOUND.exec(head));
      const other = String(after || before);
      primaryImports[index] = `${other.charAt(0).toUpperCase()}${other.slice(1)} and a little grain`;
    }
  });
  const growsAll = Number(foodRecord?.grownPct) >= 100; // a town that grows all it eats buys none: the top-up is for the one that comes a little short
  const seen = new Set();
  for (let index = primaryImports.length - 1; index >= 0; index -= 1) {
    if (primaryImports[index] !== GRAIN_TOP_UP) continue;
    if (growsAll || seen.size) primaryImports.splice(index, 1); else seen.add(index);
  }
}

/**
 * A PLACE IS KNOWN ABROAD FOR THREE OF ITS SERVICES AT MOST. Every city has its courts and every metropolis its great
 * library, so without this rule every one of them sells the same. The rest stand and serve the place itself: they stay on
 * the record, marked as not sold abroad. Which three is the place's own (ranked by its seed, no draw), so the three hold
 * while the houses do; a house added later can take the place of one of them. A caller that hands no seed keeps every
 * service, as before.
 * @template {{ label: string, exportable?: boolean, exportLabel?: string | null }} S
 * @param {S[]} services @param {string | null | undefined} seed
 * @returns {S[]}
 */
export function keepServicesKnownAbroad(services, seed) {
  if (!seed) return services;
  const sold = services.filter((service) => service.exportable && service.exportLabel);
  const home = new Set(rankRendezvous(sold, `${seed}::servicesKnownAbroad`, (service) => service.label).slice(3));
  return services.map((service) => (home.has(service) ? { ...service, exportable: false } : service));
}

/**
 * SILK GOES WHERE THE MONEY IS: the luxuries a city's size alone brings in (`computeActiveChains.js ::
 * deriveImportsFromChains`, step 4) are not bought by a place whose own label is Poor or below. What a house of the town
 * works, or a power of the town wants, is not asked here. Mutates the list in place, as its neighbours do.
 * @param {string[]} primaryImports @param {string} prosperity @param {string} tier
 */
export function dropLuxuryWhereNoCoin(primaryImports, prosperity, tier) {
  if (!['city', 'metropolis'].includes(tier) || !['Subsistence', 'Struggling', 'Poor'].includes(prosperity)) return;
  const index = primaryImports.indexOf('Luxury textiles and exotic goods');
  if (index >= 0) primaryImports.splice(index, 1);
}

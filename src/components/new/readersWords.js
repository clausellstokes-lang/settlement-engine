/**
 * components/new/readersWords.js: THE WORDS A READER'S PAGE PRINTS, DRAWN AT THE SAVE (the owner's order of 2026-12-26). A reader is not sent what only
 * the GM sees (domain/display/gmOnly.js :: KEPT); where a page chose words by such a value and the words stay, they are chosen here, on the maker's
 * record, by the page's own function, and shipped as text. Reached late, with the composer (publicProseCompose.js), at a save alone.
 */
import { deriveDailyLife } from '../../domain/dailyLife.js';
import { arrivalSceneShown } from '../../domain/display/arrivalSceneShown.js';
import { commoditiesListed } from '../../domain/display/commoditiesShown.js';
import { LINES_SITE, POWERS_SITE, SCENE_SITE, goodForReader, readerHas } from '../../domain/display/gmOnly.js';
import { withHistoryShown } from '../../domain/display/historyShown.js';
import { knownPowerText } from '../../domain/display/knownPowerText.js';
import { pricesShownOf } from '../../domain/display/priceShown.js';
import { prosperityInCrisisLine } from '../../domain/display/prosperityInCrisis.js';
import { resourcesByState } from '../../domain/display/resourcesSaid.js';
import { serviceLinePrinted } from '../../domain/display/serviceLinePrinted.js';
import { dailyFoodOf } from '../../domain/display/stapleSaid.js';
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js';
import { servicesShownOf } from '../../domain/display/townOffers.js';
import { tradeListsAsPrinted } from '../../domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { withPeopleShown } from '../../domain/people/linesThatFit.js';
import { FACET_ORDER, facetValueOf, facetsShownOf, magicOf } from './tabs/magicView.js';

/** The rungs of the shared desks a reader's page prints, by site; every other rung weighs, rates, ties or foretells. @type {Readonly<Record<string, readonly string[]>>} */
const DESK_RUNGS = Object.freeze({
  'general:overview': ['siteLines'], 'general:history': ['foundedLine'], 'overview:identity': ['scope', 'governs'], 'economy:economics': ['prosperityHeader'],
  'economy:daily_life': ['prosperityRung', 'foodOnProsperity'],
});

/**
 * @param {any} record the reader's face of the maker's record @param {Record<string, any>} blocks the desks drawn for the shared page, before repeated rungs are aliased
 * @param {any} served the record the shared page is built from @returns {Record<string, unknown>}
 */
export function readersWordsOf(record, blocks, served) {
  const town = withPeopleShown(withHistoryShown(record)); // the record as a page is handed it
  /** @type {Record<string, unknown>} */ const out = {};
  const lay = (/** @type {string} */ site, /** @type {() => unknown} */ draw) => { try { const drawn = draw(); if (drawn !== null && drawn !== undefined) out[site] = drawn; } catch { /* the page is silent there */ } };
  for (const [site, rungs] of Object.entries(DESK_RUNGS)) lay(site, () => (blocks[site] ? Object.fromEntries(rungs.flatMap((key) => (blocks[site][key] == null ? [] : [[key, blocks[site][key]]]))) : null));
  if (typeof (/** @type {any} */ (out['overview:identity'])?.governs) === 'string') { const identity = /** @type {any} */ (out['overview:identity']); identity.governs = identity.governs.split(' · ')[0]; }
  for (const site of ['traditions', 'town:rumors']) lay(site, () => blocks[site]);
  lay(LINES_SITE, () => {
    const lines = Object.values(town?.availableServices || {}).flatMap((rows) => (Array.isArray(rows) ? rows : [])).filter((row) => typeof row?.desc === 'string')
      .map((row) => ({ was: row.desc, now: serviceLinePrinted(row.desc, town), plainly: serviceLinePrinted(row.desc, /** @type {never} */ ({ tier: town.tier })) }))
      .concat((town?.history?.currentTensions || []).filter((/** @type {any} */ t) => typeof t?.description === 'string').map((/** @type {any} */ t) => ({ was: t.description, now: tensionDescriptionShown(town, t), plainly: t.description })));
    const moved = new Map(lines.filter((line) => line.now !== line.plainly && typeof line.now === 'string').map((line) => [line.was, line.now]));
    return moved.size ? [...moved].map(([was, now]) => ({ was, now })) : null;
  });
  lay(SCENE_SITE, () => (typeof town?.arrivalScene === 'string' ? arrivalSceneShown(town.arrivalScene, town) : null));
  lay('reader:daily_food', () => dailyFoodOf(town));
  lay('reader:before', () => prosperityInCrisisLine(town));
  lay('reader:trade', () => {
    const trade = tradeListsAsPrinted(served, { audience: 'player' });
    const words = (/** @type {readonly unknown[]} */ list, /** @type {'exports' | 'imports' | null} */ kind) => [...new Set(list.map((good) => String(goodForReader(kind ? tradePillWord(good, kind) : good))))];
    return { exports: words(trade.exports, 'exports'), imports: words(trade.arriving, 'imports'), local: words(trade.local, null) };
  });
  lay('reader:grounds', () => { const { abundant, available } = resourcesByState(town); return { around: [...abundant, ...available], goods: commoditiesListed(town).map((good) => good.label) }; });
  lay('reader:offers', () => Object.entries(/** @type {Record<string, any[]>} */ (servicesShownOf(served, { audience: 'player' }) || {}))
    .flatMap(([category, rows]) => (Array.isArray(rows) ? rows : []).filter((row) => row?.derived === true).map((row) => ({ category, name: row.storedName ?? row.name, desc: row.storedDesc ?? row.desc, institution: row.institution }))));
  lay('reader:prices', () => {
    const stepOf = pricesShownOf(town);
    return stepOf && Object.values(/** @type {Record<string, any[]>} */ (servicesShownOf(town, { audience: 'player' }) || {})).flatMap((rows) => (Array.isArray(rows) ? rows : []).flatMap((row) => { const step = stepOf(row); return step ? [{ name: row.storedName ?? row.name, institution: row.institution, step }] : []; }));
  });
  lay('reader:daily_life', () => Object.fromEntries(Object.entries(deriveDailyLife(town).slots).map(([key, slot]) => [key, slot.text])));
  lay('reader:magic', () => {
    const { posture, magicCoupling = [] } = /** @type {any} */ (magicOf(town, { publicDossier: false, playerView: true }));
    const facets = !posture.available || !posture.magicExists ? {} : Object.fromEntries(facetsShownOf(town, FACET_ORDER).filter((key) => readerHas(key === 'risk' ? 'magic.risk' : 'magic.standing', { playerView: true })).map((key) => [key, facetValueOf(town, posture, key)]));
    return { available: posture.available === true, exists: posture.magicExists === true, display: posture.magicExists ? '' : String(posture.display ?? ''), facets, coupling: magicCoupling };
  });
  const powers = served?.powerStructure?.factions;
  lay(POWERS_SITE, () => (Array.isArray(powers) ? powers.map((row) => ({ faction: row?.faction, desc: knownPowerText(town, row) })).filter((row) => typeof row.faction === 'string' && row.desc) : null));
  return out;
}

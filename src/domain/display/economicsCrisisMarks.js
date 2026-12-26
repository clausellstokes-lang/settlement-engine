/**
 * domain/display/economicsCrisisMarks.js — THE ECONOMICS TAB'S ROWS A CRISIS STOPS, MARKED BY THE ONE LEAF
 * (TAIL-DISPLAY-ECON-4, batch 4; the chair's ruling X25.1, 2026-11-15; vetoable by the owner).
 *
 * The Foundry journal marks an income share and a supply chain that live on what a siege, an outbreak or a famine stops
 * (`crisisStoppedRow.js :: rowStoppedBy`, keyed by the share's `source` and the chain's `chainId`); the Economics tab did
 * not ("Gate Tolls" under a siege, unmarked, beside a journal that marks it). ONE VOICE: the tab's income rows and chain
 * cards read the same leaf and print its mark in the Services tab's form (the mark, then the description of ordinary
 * times), and the tab says once at its head that its descriptions are of ordinary times (`ordinaryTimesLine`).
 *
 * Batch 2's own silence of "Contributes to X - N% of income" (a card the crisis left impaired, by
 * `chainStateShown.js :: chainCrisisStateShown`) gives way to the leaf: a card leaves the line out where the leaf marks
 * the share it names (`incomeStopped`).
 *
 * The Economics tab calls this leaf, and the Resources tab its `fullCardWordUnderSiege` (BAR3-LABELS-3 L3b). Pure: no
 * randomness, no clock, no write.
 */
import { CHAIN_INCOMES } from '../../data/chainIncomes.js';
import { incomeLineHad } from './incomeLinesHad.js';
import { isMakersWords } from './makersWords.js'; import { incomeLineOfPlace } from './incomeLineOfPlace.js';
import { soldAwayLineIn } from './incomeSoldAway.js'; // ROUND 2, wealth
import { stoppingCrisesOf, rowStoppedBy, crisisMarkText, markedDescription, ordinaryTimesLine, STOPPED_WORD, crisisNounOf } from './crisisStoppedRow.js';
import { chainCardUnderCrisis, folded, kindsOfNamed, mildestKind } from './chainUnderCrisis.js';
import { ONE_WORDS, SUPPLY_WORDS, chainLineShown, housesSay, rowMarkText, supplyOfHouse, supplyOfRow, yieldLabelOf } from './supplyShown.js';
import { incomeDisplayName, isCriminalLine, criminalLineWords } from './incomeDisplayName.js'; import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js'; // CRIME 7: the criminal line carries no house's mark or words
import { liveHouseOf } from '../facts/presence.js'; // BAR3-LABELS-2 L3: the roster house a chain's catalogue house answers to
import { serviceRowsOf } from '../dossier/entityLinks.js'; // BAR5-CHAINS CC1: the service rows as the Services and Institutions tabs read them

/**
 * THE SERVICE ECONOMY'S CARD SAYS WHAT ITS INSTITUTIONS SAY (BAR6-ECON, LAW 8's rules 8d.export and 8e.svcOutput; the owner's order 124).
 * One of them at work in full: the card runs. Else the mildest of what they lack; where a crisis marks every one of them, the mildest of its
 * marks, alone. An output that names a service a crisis marks takes that mark. The EXPORT: where trade is stopped
 * (`chainStateShown.js :: tradeStoppedHere`) an exportable service's export is stopped, and its tag says so.
 * @param {object | null | undefined} town the settlement
 * @param {{ label?: unknown, exportable?: unknown, output?: unknown, institutions?: unknown } | null | undefined} svc one service card's record
 * @returns {{ state: string, word: string, mark: string | null, exportStopped: boolean }} `state` is the one a head counts
 */
export function serviceCardShown(town, svc) {
  const exportStopped = svc?.exportable === true && tradeStoppedHere(town);
  const crises = stoppingCrisesOf(town);
  /** @param {string} kind */
  const marked = (kind) => ({ state: STOPPED_WORD[kind] ?? 'active', word: '', mark: crisisMarkText(town, kind), exportStopped });
  const output = typeof svc?.output === 'string' ? [svc.output] : [];
  const named = mildestKind(crises.flatMap((crisis) => kindsOfNamed(town, crisis, output)));
  if (named) return marked(named);
  const names = new Set(serviceHousesOnCard(svc, town).map((n) => n.toLowerCase()));
  const houses = /** @type {Array<Record<string, unknown>>} */ (liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)))
    .filter((h) => typeof h?.name === 'string' && names.has(h.name.toLowerCase()));
  const say = housesSay(town, houses);
  if (say?.kind) return marked(say.kind);
  if (say?.lack) return { state: say.lack.oneWord ?? ONE_WORDS.bought, word: say.lack.words, mark: null, exportStopped };
  return { state: 'active', word: SUPPLY_WORDS.running, mark: null, exportStopped };
}

/** The export tag of a service card whose export the siege stops (the leaf's own word for the siege's stop). VETOABLE. */
export const EXPORT_STOPPED_TAG = `Export ${STOPPED_WORD.under_siege}`;

/**
 * AN INCOME SHARE TITLED BY A CHAIN READS THAT CHAIN'S STATE (BAR6-ECON, LAW 8's rule 8d.income of BRIEF-BAR6; the wide
 * read's C25863; vetoable by the owner). Under a siege, the share "Iron & Metalwork" printed its description of ordinary
 * times bare, while the chain card of the same name, two sections down, prints "Impaired" (its ore worked out, and the
 * siege bringing none in) and the shares beside it carry their marks. The share's mark is the leaf's (`rowStoppedBy`,
 * kind 'income'); where the leaf gives none and trade is stopped (`tradeStoppedHere`), a share whose title is a chain's
 * printed name (`chainPrintName`, the one leaf of a chain's name) takes the siege's partial mark, "Curtailed by the siege.", where
 * that chain's card prints "impaired" by the siege (`impairedBySiege`: `chainCardUnderCrisis` over `chainAsShown`, the card's
 * own reading, of a chain the record holds at work or on a worked-out ground): the trade works what it holds and nothing
 * comes in to mend it. Outside a siege the share reads the leaf alone.
 * @param {object | null | undefined} town @param {Record<string, unknown> | null | undefined} src `economicState.incomeSources[]`
 * @param {string[]} [crises] the stopping crises in force (read from the town when absent)
 * @returns {string | null} the mark's kind, else null
 */
export function incomeKindShown(town, src, crises = stoppingCrisesOf(town)) {
  if (isCriminalLine(src)) return null; // CRIME 7: the "Underground Economy" is no one house's, so no house's mark
  const kind = rowStoppedBy(town, 'income', src, crises);
  if (kind !== null || !src || !tradeStoppedHere(town)) return kind;
  if (supplyOfRow(town, 'income', src, crises)?.state === 'stopped') return null; // every institution of the trade stands still for want of a good: its own mark says so (ROUND 2, trade 1)
  const title = folded(src.source);
  if (!title) return null;
  const chains = /** @type {{ economicState?: { activeChains?: unknown } } | null | undefined} */ (town)?.economicState?.activeChains;
  const all = (Array.isArray(chains) ? /** @type {Record<string, unknown>[]} */ (chains) : []).filter((c) => c && typeof c === 'object');
  const incomes = /** @type {{ economicState?: { incomeSources?: unknown } } | null | undefined} */ (town)?.economicState?.incomeSources;
  const titled = all
    .filter((c) => folded(chainPrintName(/** @type {Parameters<typeof chainPrintName>[0]} */ (c), town)?.label) === title // the chain's printed name, the leaf's (chainPrintSites F1)
      // BAR7-ECON item 1 (8f.chain, C4828): or the chain whose card says it feeds this share ("Contributes to Timber Trade"),
      // the card's own reading (`incomeShareOfChain`): "Timber & Lumber · Impaired" feeds "Timber Trade", whose row printed
      // "managed felling and sawmilling keep production consistent" bare under the siege
      || String(incomeShareOfChain(c, Array.isArray(incomes) ? /** @type {Array<{ source?: unknown }>} */ (incomes) : [])?.source ?? '\u0000') === String(src.source));
  return titled.some((c) => impairedBySiege(town, c)) ? SIEGE_CURTAILED : null;
}

/**
 * THE INCOME SHARE A CHAIN CARD SAYS IT FEEDS ("Contributes to <share> - N% of income"; the Economics tab's own reading, moved
 * here by BAR7-ECON so the card's line and the share's mark read one rule): the first income of the chain's own row that the settlement
 * has (`data/chainIncomes.js`), else null. It was the first word of the chain's name until 2026-12-25.
 * @template {{ source?: unknown }} S
 * @param {{ chainId?: unknown } | null | undefined} chain @param {ReadonlyArray<S>} incomes `economicState.incomeSources`
 * @returns {S | null}
 */
export function incomeShareOfChain(chain, incomes) {
  const feeds = CHAIN_INCOMES[String(chain?.chainId ?? '')];
  if (!feeds) return null;
  for (const title of feeds) { const share = incomes.find((inc) => inc?.source === title); if (share) return share; }
  return null;
}

/**
 * Is this chain's card impaired by the siege: its card prints "impaired" where the record's own state is a working one (the
 * siege's reading of the card did it), or the record's impairment is a ground worked out (`resourceDepleted`) that no import
 * can now mend? A chain the record holds impaired for a cause of its own (a spellcasting trade short of its casters) is not
 * the siege's, and its share keeps no siege mark.
 * @param {object | null | undefined} town @param {Record<string, unknown>} c `economicState.activeChains[]`
 * @returns {boolean}
 */
function impairedBySiege(town, c) {
  if (String(chainCardUnderCrisis(town, c, chainAsShown(c, town))?.status ?? '') !== 'impaired') return false;
  return WORKING_CHAIN_STATUSES.includes(String(c.status ?? '')) || c.status === 'operational'  || String(c.status ?? '') === 'vulnerable' || c.resourceDepleted === true;
}

/** The siege's partial kind, the leaf's own key (`crisisStoppedRow.js :: MARK_LINES`, "Curtailed by the siege."). */
const SIEGE_CURTAILED = 'under_siege:curtailed';

/**
 * An income share's description as the tab prints it: the leaf's mark, then the description of ordinary times.
 * @param {object | null | undefined} town @param {{ source?: unknown, desc?: unknown }} src `economicState.incomeSources[]`
 * @param {((desc: unknown, town: { institutions?: unknown } | null | undefined, reading?: { forgeIdle: boolean }) => string | null) | null} [ordinaryOf] the trade's ordinary line in place of a stored short twin, or null
 * @returns {string}
 */
export function incomeDescShown(town, src, ordinaryOf = null) {
  if (isMakersWords(town, src?.desc)) return /** @type {string} */ (src.desc); // QUILLS 1: the maker's own words as written
  const mark = incomeMarkShown(town, /** @type {Record<string, unknown>} */ (src));
  // BAR7-ECON after the second reader (the chair's point (1)): a stored short twin prints only under a mark; an unmarked share
  // prints its trade's ordinary line, given by the caller (`economy/incomeLineSiblings.js :: ordinaryIncomeLineOf`: the texts
  // live in the generator, which this layer does not import, `tests/build/domainGeneratorsBoundary.test.js`)
  // LEFT-CHAIN L7: the caller is told whether the share's working houses stand idle beside a mine at work (`forgeIdleHere`)
  const ordinary = mark === null && ordinaryOf ? ordinaryOf(src?.desc, town, { forgeIdle: forgeIdleHere(town, src) }) : null;
  return churchLineShown(markedDescription(mark, isCriminalLine(src) ? criminalLineWords(src?.desc) : incomeLineOfPlace(town, bySize(incomeLineHad(harvestLineShown(town, soldAwayLineIn(ordinary ?? src?.desc, town), /** @type {{ percentage?: unknown }} */ (src)?.percentage), town), town, /** @type {{ percentage?: unknown }} */ (src)))), /** @type {never} */ (town)); // SOUTH ASIAN BUILD 1, U1: the culture's words
}

/**
 * THE NAME OF AN INCOME'S ROW AS THIS PLACE PRINTS IT (round 3 of 2026-12-26, lands.md class 9): a row that a house brings by itself carries that
 * house's name on every page, never the catalogue's key with its count; any other row its own label.
 * @param {unknown} town @param {{ source?: unknown, institution?: unknown } | null | undefined} src @returns {string}
 */
export function incomeNameShown(town, src) {
  const house = src?.institution;
  if (typeof house === 'string' && house && house === src?.source) return institutionHouseLabelShownIn(house, /** @type {never} */ (town));
  return String(churchLineShown(incomeDisplayName(src), /** @type {never} */ (town)));
}

/** The claim of an income's line that only a large share bears out, and how far down the list it still holds. */
const LARGEST_CLAIM = ', one of the largest sources of public money', LARGEST_AMONG = 3;
/** An income is called one of the largest by its share, not by its name: below the first three the claim leaves the line. @param {unknown} desc @param {unknown} town @param {{ percentage?: unknown } | null | undefined} src @returns {unknown} */
function bySize(desc, town, src) {
  if (typeof desc !== 'string' || !desc.includes(LARGEST_CLAIM)) return desc;
  const all = /** @type {{ economicState?: { incomeSources?: unknown } } | null | undefined} */ (town)?.economicState?.incomeSources;
  const larger = (Array.isArray(all) ? all : []).filter((row) => Number(row?.percentage) > Number(src?.percentage)).length;
  return larger < LARGEST_AMONG ? desc : desc.replace(LARGEST_CLAIM, '');
}

/** The metal share's title (`crisisDependence.js :: INCOME_TRADE_HOUSES`). */
const METAL_SHARE = 'Iron & Metalwork';

/**
 * THE METAL SHARE'S FORGE STANDS IDLE BESIDE A MINE AT WORK (LEFT-CHAIN L7; the chair's BRIEF-LEFT, 2026-11-17; vetoable by
 * the owner). "Iron & Metalwork · Metal is smelted or worked here." printed bare where every smelting or working house of the
 * trade is marked short and the share kept no mark only because a mine of the trade, at work, is unmarked (r2r-metropolis-24,
 * r2s-monster_pressure-metropolis-2: the blacksmiths, the metalworkers and the smelter short of iron, the mine digging coal).
 * The share's houses are its trade's live catalogue houses (`INCOME_TRADE_HOUSES`, read only); a mine is told from a working
 * house by the houses' kinds (`houseKinds.js :: isSourceHouse`, read only): true where at least one working house stands,
 * EVERY working house lacks what it works (`supplyShown.js :: supplyOfHouse`, short or stopped, as its card says) and a
 * source house of the trade carries no mark. No mark is invented and the mine is not marked. Display only.
 * @param {object | null | undefined} town @param {{ source?: unknown } | null | undefined} src `economicState.incomeSources[]`
 * @returns {boolean}
 */
export function forgeIdleHere(town, src) {
  if (!town || typeof town !== 'object' || String(src?.source ?? '').trim() !== METAL_SHARE) return false;
  const ids = new Set(INCOME_TRADE_HOUSES[METAL_SHARE] || []);
  // the houses of the trade BY CATALOGUE ID (`supplyStory.js :: idOfHouse`: the stored id, else the catalogue's own id for the
  // name), never by a name test (`tests/joins/labelJoins.test.js`)
  const houses = /** @type {Array<Record<string, unknown>>} */ (liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)))
    .filter(isCatalogueHouse)
    .filter((h) => ids.has(idOfHouse(h)));
  const workers = houses.filter((h) => !isSourceHouse(idOfHouse(h)));
  const sources = houses.filter((h) => isSourceHouse(idOfHouse(h)));
  if (!workers.length || !sources.length) return false;
  if (!workers.every((i) => supplyOfHouse(town, i.name)?.oneWord)) return false;
  return sources.some((i) => rowMarkText(town, 'house', i) === null);
}
/** A live roster row of the catalogue (named, not a custom house). @param {unknown} h @returns {h is Record<string, unknown>} */
const isCatalogueHouse = (h) => !!h && typeof h === 'object' && typeof (/** @type {{ name?: unknown }} */ (h)).name === 'string'
  && !!(/** @type {{ name?: unknown }} */ (h)).name && !(/** @type {{ custom?: unknown }} */ (h)).custom;
import { INCOME_TRADE_HOUSES } from '../../data/crisisDependence.js';
import { isSourceHouse } from '../facts/houseKinds.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/**
 * The one mark an income share prints: its crisis's (`incomeKindShown`) alone, else what its institutions lack; null where it takes none.
 * @param {object | null | undefined} town @param {Record<string, unknown> | null | undefined} src `economicState.incomeSources[]`
 * @param {string[]} [crises]
 * @returns {string | null}
 */
export function incomeMarkShown(town, src, crises = stoppingCrisesOf(town)) {
  return crisisMarkText(town, incomeKindShown(town, src, crises)) ?? rowMarkText(town, 'income', src, crises);
}

/**
 * The tab's one head line, where the leaf marks an income share or a supply chain; else null.
 * @param {object | null | undefined} town
 * @param {{ incomeSources?: ReadonlyArray<Record<string, unknown>>, activeChains?: ReadonlyArray<Record<string, unknown>> } | null | undefined} eco
 * @returns {string | null}
 */
export function econOrdinaryTimesLine(town, eco) {
  const crises = stoppingCrisesOf(town);
  // BAR7-ECON item 1: a share marked short says, as the Services tab's head does, what a row marked short is (SUPPLIED_LINE)
  const shortMarked = (eco?.incomeSources || []).some((src) => incomeKindShown(town, src, crises) === null && !!supplyOfRow(town, 'income', src, crises)?.mark);
  if (crises.length === 0) return ordinaryTimesLine([], shortMarked);
  const income = (eco?.incomeSources || []).map((src) => incomeKindShown(town, src, crises));
  const chains = (eco?.activeChains || []).map((c) => rowStoppedBy(town, 'chain', c, crises));
  return ordinaryTimesLine(/** @type {string[]} */ ([...income, ...chains].filter(Boolean)), shortMarked);
}

/**
 * THE WORD A FULL EXPLOITATION CARD PRINTS UNDER A SIEGE THAT STOPS THE FIELD WORK (BAR3-LABELS-3, RULING L3b of the
 * chair, 2026-11-15 21:20 UTC; the wide read's C7371 C7595; vetoable by the owner). The Resources tab's card printed
 * "✓ Fully exploited" for a ground whose every chain card on the Economics tab prints "Impaired" under the siege (14 Full
 * cards in 10 of the census's 720 at d38c247af stand under a siege that stops trade; in 7 of them every chain card on the
 * ground prints a word that is not working). NO NEW WORD: the card takes the chain cards' own words for the same
 * ground (the chains that work it, `facts/chainWorking.js :: chainsWorking`, through `validationOnPage.js ::
 * resourceWorkReading`'s keys, each as its card prints it: `supplyShown.js :: chainLineShown`). Where
 * any chain card of the ground still prints a working word (fish under an open sea, `seaOpenTo`: the sea chain works) or
 * no chain card speaks of the ground, the card's grade stands: the function returns null.
 * @param {object | null | undefined} town the settlement
 * @param {{ rawResource?: unknown } | null | undefined} card the exploitation card (filed Full)
 * @returns {string | null} the chain card's own words, without a full stop ("Curtailed by the siege"), else null
 */
export function fullCardWordUnderSiege(town, card) {
  if (!town || !card || !tradeStoppedHere(town)) return null;
  const reading = resourceWorkReading(/** @type {import('./validationOnPage.js').PageRecord} */ (town), card.rawResource);
  const chains = chainsWorking(town, reading.keys, reading.good).map((c) => /** @type {Record<string, unknown>} */ (c));
  // BAR7-ECON item 3 (LAW 8's 8i.resource, C20287; vetoable by the owner): a card whose every live Via house the leaf
  // marks is no working card here, whatever its word: it says what the first of those institutions says
  const cards = chains.map((c) => { const line = chainLineShown(town, c); return (line.mark ?? (line.state === 'active' ? everyHouseMarked(town, c) : line.word) ?? '').replace(/\.$/, ''); });
  if (cards.length === 0 || cards.some((w) => w === '')) return null;
  return cards[0];
}

/**
 * The mark of the first live house on this chain's Via where the leaf marks every one of them (`rowMarkText`, kind house); null where one
 * works unmarked, or none stands here.
 * @param {object | null | undefined} town @param {Record<string, unknown>} c `economicState.activeChains[]`
 * @returns {string | null}
 */
function everyHouseMarked(town, c) {
  const houses = (Array.isArray(c?.processingInstitutions) ? /** @type {unknown[]} */ (c.processingInstitutions) : [])
    .map((h) => liveHouseOf(town, h)).filter(Boolean);
  const marks = houses.map((h) => rowMarkText(town, 'house', /** @type {Record<string, unknown>} */ (h)));
  return marks.length > 0 && marks.every((m) => m !== null) ? marks[0] : null;
}

import { tradeStoppedHere, chainAsShown } from './chainStateShown.js';
import { chainPrintName } from './chainPrintName.js';
import { resourceWorkReading } from './validationOnPage.js';
import { chainsWorking, WORKING_CHAIN_STATUSES } from '../facts/chainWorking.js';

/**
 * A STOPPED CHAIN'S "Normally yields" LINE NAMES NO SERVICE WHOSE OWN ROW THE PAGE KEEPS ON OFFER (BAR7-ECON item 4; THE CHAIR'S
 * RULING CY1, 2026-11-17; LAW 8's 8i.chainStopped, C7539; vetoable by the owner). "Harbour and Maritime ... Normally yields Ship
 * construction · Vessel maintenance / Stopped by the siege." beside a shipyard whose card and Services row offer "Ship
 * construction" bare: the dependence table's ruling stands (the yard builds from its own timber, `SERVICE_DEPENDENCE`), and a
 * temple's "Religious services" under a stopped pilgrimage chain is true; the chain card's line is the fault. Where the card
 * refuses its yield (`chainYield.js :: chainYieldRefused`, the card's own header), an output that names, by the reading the
 * cards share (`outputNamesService`), a service row of the town's that the leaf leaves unmarked (`rowMarkText`, kind
 * service) leaves the line; the chips stay. Otherwise the card's outputs are `tradeListDisplay.js :: chainOutputsShown`'s.
 * Read here and not in `chainOutputsShown`: that file sits below the mark's leaf (`crisisStoppedRow.js` imports it through
 * `validationOnPage.js`, the shrink-only cycle guard), so the leaf is read one layer up. Display only.
 * @param {Parameters<typeof chainOutputsShown>[0] & { status?: unknown }} chain the chain as its card prints it
 * @param {object | null | undefined} town
 * @param {{ audience?: 'owner' | 'player' }} [options] MS-1: the surface's audience for the magic rule (default 'player')
 * @returns {string[]}
 */
export function chainOutputsOnCard(chain, town, options = {}) {
  const made = (/** @type {string[]} */ outs) => outs.filter((o) => o !== 'Transit trade profit'); // row 615: a profit is nothing a house makes
  const card = made(cardLineOf(chain, town, chainOutputsShown(chain, /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town), options)));
  if (!town) return card;
  // a service is named as the Services page names it in this place ("Armed combat" where nobody fights as a gladiator)
  if (card.length > 0) return card.map((o) => churchLineShown(o, /** @type {never} */ (town)));
  // E3: a card that named only services the settlement does not sell names what its own institutions do sell, or nothing
  const before = made(chainOutputsShown(chain, /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town), { ...options, magicRule: false }));
  if (before.length === 0) return [];
  // a card that says "Normally yields" names nothing that is still on offer; a card at work names what it still yields, on used-up ground too
  const stands = yieldLabelOf(chainLineShown(town, chain)) !== 'Outputs';
  const kept = made(chainOutputsShown(chain, /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town), options));
  if (kept.length > 0) return stands ? [] : kept.map((o) => churchLineShown(o, /** @type {never} */ (town)));
  return soldByInstitutions(/** @type {{ processingInstitutions?: unknown }} */ (chain)?.processingInstitutions, town, options, stands);
}

/**
 * The card's line from the outputs it is handed: on a refused yield, less an output naming a service on offer.
 * @param {Parameters<typeof chainOutputsShown>[0] & { status?: unknown }} chain @param {object | null | undefined} town
 * @param {string[]} outs
 * @returns {string[]}
 */
function cardLineOf(chain, town, outs) {
  if (!town || !chainYieldRefused(chain)) return outs;
  const onOffer = serviceRowsOf(/** @type {{ availableServices?: unknown } | null | undefined} */ (town)?.availableServices).map(({ svc }) => svc)
    .filter((row) => rowMarkText(town, 'service', row) === null);
  if (onOffer.length === 0) return outs;
  return outs.filter((o) => !onOffer.some((row) => outputNamesService(o, row)));
}

/**
 * Does this output name this service row (its name, six letters or more, as whole words inside the output's, folded)? The
 * reading `outputNamesMarkedService` makes.
 * @param {unknown} output @param {Record<string, unknown>} row
 * @returns {boolean}
 */
function outputNamesService(output, row) {
  const name = folded(row.name);
  return name.length >= 6 && ` ${folded(output)} `.includes(` ${name} `);
}
import { chainOutputsShown } from './tradeListDisplay.js';
import { chainYieldRefused } from '../chainYield.js'; import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1

/** The empty export column's line of ordinary times. VETOABLE. */
export const NO_EXPORTS_LINE = 'No significant exports.';

/**
 * THE EMPTY EXPORT COLUMN UNDER A CRISIS SAYS THE CRISIS (BAR7-ECON item 6, LAW 9's 9h.no-exports and 9h.no-exports-record;
 * C20830, the wide read's C211337 C217617; vetoable by the owner). The Exports column printed a bare "No significant
 * exports." where the printed list (`tradeListDisplay.js :: tradeListsAsPrinted`) is empty, on a tab whose head says its rows
 * are of ordinary times, beside "… had several trades selling outward before the siege, and none of them can reach a buyer
 * now." (a besieged hamlet whose record exports salted fish), and under a famine whose village's record exports raw wool and
 * livestock. Where the record holds an export of its own (transit alone is none on this page) and a crisis that marks rows is
 * in force (`stoppingCrisesOf`, the first in the leaf's order), the column says what is true now, in the crisis's own noun:
 * "Nothing is sold outward while the siege lasts."; any other empty column keeps the line of ordinary times. Display only.
 * @param {object | null | undefined} town
 * @returns {string}
 */
export function exportsEmptyLineShown(town) {
  const recorded = /** @type {{ economicState?: { primaryExports?: unknown } } | null | undefined} */ (town)?.economicState?.primaryExports;
  const own = (Array.isArray(recorded) ? recorded : []).filter((x) => typeof x === 'string' && x.trim() && !/^transit trade$/i.test(x.trim()));
  const noun = own.length > 0 ? stoppingCrisesOf(town).map(crisisNounOf).find(Boolean) : null;
  return noun ? `Nothing is sold outward while ${noun} lasts.` : NO_EXPORTS_LINE;
}

/**
 * WHAT THESE INSTITUTIONS SELL, AS THE SERVICES PAGE NAMES IT (E3): the rows the settlement's Services page lists for this page's
 * readers under the live institutions a chain or a service card works through, each name once. A card at work names no row a
 * crisis has stopped; a card that says what it normally yields names only what is stopped.
 * @param {unknown} patterns the institutions, as the card's record files them @param {unknown} town the settlement
 * @param {{ audience?: 'owner' | 'player' }} options the page's readers @param {boolean} [stands] whether the card stands still
 * @returns {string[]}
 */
export function soldByInstitutions(patterns, town, options, stands = false) {
  const names = new Set(liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town))
    .filter((inst) => !/^access to/i.test(String(inst?.name ?? '')) && (Array.isArray(patterns) ? patterns : []).some((p) => institutionMatchesProcessor(inst, p) || String(inst?.name ?? '').toLowerCase() === String(p).toLowerCase()))
    .map((inst) => String(inst?.name ?? '')));
  const rows = serviceRowsOf(/** @type {Parameters<typeof serviceRowsOf>[0]} */ (servicesShownOf(town, { audience: options.audience === 'owner' ? 'owner' : 'player' }))).map(({ svc }) => svc)
    .filter((row) => names.has(String(row.institution ?? '')) && (rowMarkText(town, 'service', row) !== null) === stands);
  return [...new Set(rows.map((row) => String(row.name ?? '')).filter(Boolean))];
}

/**
 * THE LINE OF A SERVICE CARD (E2, E3): the service it names where the settlement's Services page sells it, else what its own
 * institutions sell there; empty where they sell nothing.
 * @param {{ label?: unknown, output?: unknown, institutions?: unknown } | null | undefined} svc a row of `economicState.institutionalServices`
 * @param {unknown} town @param {{ audience?: 'owner' | 'player' }} [options] @returns {string[]}
 */
export function serviceOutputsOnCard(svc, town, options = {}) {
  if (typeof svc?.output !== 'string' || !svc.output) return [];
  if (!town || magicalGoodOfferedHere(svc.output, town, options)) return [svc.output];
  return soldByInstitutions(serviceHousesOnCard(svc, town), town, options);
}
/** Who keeps the law and holds the walls: neither is for hire. */
const NOT_FOR_HIRE = /watch|garrison/i;
/** Who hires out swords (`computeActiveChains.js`, the row of the same label: the card stands only beside one of them). A hireling hall hires out torchbearers and porters (ROUND 2, force, 7). */
const FOR_HIRE = /mercenary quarter|free company hall|hired blades/i;
/**
 * The institutions a service card names under `Via`: swords are hired from those who hire them out, though the record may file only the watch or the
 * garrison. @param {{ label?: unknown, institutions?: unknown } | null | undefined} svc @param {unknown} town @returns {string[]}
 */
export function serviceHousesOnCard(svc, town) {
  const all = (Array.isArray(svc?.institutions) ? svc.institutions : []).map(String);
  if (svc?.label !== 'Military Contracts') return all;
  const kept = all.filter((name) => !NOT_FOR_HIRE.test(name));
  const standing = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).map((h) => String(h?.name ?? '')).filter((name) => FOR_HIRE.test(name) && !kept.some((k) => k.toLowerCase() === name.toLowerCase()));
  const hired = [...kept, ...standing];
  return hired.length > 0 ? hired : all;
}
import { magicalGoodOfferedHere } from './tradeListDisplay.js';
import { servicesShownOf } from './townOffers.js';
import { institutionMatchesProcessor } from '../institutions/processorMatch.js';

/**
 * ROUND 2, force (7): the cards of the service economy as the place bears them. "Military Contracts" stands only beside a house that hires out
 * swords; a settlement saved before may hold the card for a hireling hall beside the watch. The record keeps its row.
 * @template T @param {ReadonlyArray<T>} services @param {unknown} town @returns {T[]}
 */
export function servicesStanding(services, town) {
  const forHire = () => liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).some((h) => FOR_HIRE.test(String(h?.name ?? '')));
  return services.filter((svc) => /** @type {{ label?: unknown } | null | undefined} */ (svc)?.label !== 'Military Contracts' || !town || forHire());
}

/** The harvest row's second sentence (`economy/incomeLineSiblings.js :: OWN_HARVEST_LINE`). */
const LIVED_BY = ' Most people here live by it.';
/** The share of the income under which nobody can say that most people live by the harvest: a third (round 3 of 2026-12-26, lands.md class 10). */
const LIVED_BY_FROM = 100 / 3;
/**
 * The harvest's line where a famine took the food most people lived by (ROUND 1, wealth), or where the harvest is a small part of what comes in: what the
 * households grow, and no word on who lives by it.
 * @param {unknown} town @param {unknown} desc @param {unknown} [share] the row's own share @returns {unknown}
 */
function harvestLineShown(town, desc, share) {
  if (typeof desc === 'string' && typeof share === 'number' && share < LIVED_BY_FROM && desc.endsWith(LIVED_BY)) return desc.slice(0, -LIVED_BY.length);
  const failed = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: { failedSource?: unknown } | null } | null } | null } | null | undefined} */ (town)?.economicState?.foodSecurity?.foodRecord?.failedSource;
  return typeof desc === 'string' && failed && stoppingCrisesOf(/** @type {object} */ (town)).includes('famine') && desc.endsWith(LIVED_BY) ? desc.slice(0, -LIVED_BY.length) : desc;
}

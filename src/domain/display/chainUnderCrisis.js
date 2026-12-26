/**
 * domain/display/chainUnderCrisis.js: A SUPPLY CHAIN'S CARD UNDER A CRISIS. Whether a crisis in force stops the work of the chain as its card
 * prints it (`chainCardUnderCrisis`), and which mark of that crisis the card then carries (`chainCrisisKind`). Taken out of
 * `economicsCrisisMarks.js`, so that `supplyShown.js`, which asks it first, stands above it and below the pages.
 *
 * Pure: no draw, no clock, no write.
 */
import { chainCarrierOf } from '../facts/chainCarrier.js';
import { liveHouseOf } from '../facts/presence.js';
import { serviceRowsOf } from '../dossier/entityLinks.js';
import { institutionMatchesProcessor } from '../institutions/processorMatch.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { chainCrisisStateShown, failedGroundsOf } from './chainStateShown.js';
import { chainOutputsShown } from './tradeListDisplay.js';
import { crisisOfMarkKind, rowStoppedBy, STOPPED_WORD, stoppingCrisesOf } from './crisisStoppedRow.js';

/** The states a flow card prints as working (`chainStateShown.js`'s own set). */
const CARD_WORKING = new Set(['running', 'operational', 'entrepot']);

/** @typedef {{ availableServices?: unknown } | null | undefined} Rowed */
/** The rows of the Services page. @param {object | null | undefined} town */
const rowsOf = (town) => serviceRowsOf(/** @type {Rowed} */ (town)?.availableServices).map(({ svc }) => svc);
/** The institutions of a chain that stand here. @param {object | null | undefined} town @param {Record<string, unknown>} record */
const housesOf = (town, record) => (Array.isArray(record?.processingInstitutions) ? /** @type {unknown[]} */ (record.processingInstitutions) : [])
  .map((h) => liveHouseOf(town, h)).filter(Boolean);
/** @param {unknown} x @returns {string} lower case, words only, single spaces (a service's name inside an output's) */
export const folded = (x) => String(x ?? '').toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** The kind of one crisis's mark on a service, else null. @param {object | null | undefined} town @param {string} crisis @param {Record<string, unknown>} row */
function serviceKind(town, crisis, row) {
  const kind = rowStoppedBy(town, 'service', row, [crisis]);
  return kind !== null && crisisOfMarkKind(kind) === crisis ? kind : null;
}

/** The rows of the Services page that the outputs name: a service's name of six letters or more, whole, inside an output's. @param {object | null | undefined} town @param {ReadonlyArray<unknown>} named */
function rowsNamed(town, named) {
  if (named.length === 0) return [];
  const outputs = named.map(folded);
  return rowsOf(town).filter((row) => { const name = folded(row.name); return name.length >= 6 && outputs.some((o) => ` ${o} `.includes(` ${name} `)); });
}

/** The kinds of a crisis's marks on the services that the outputs name. @param {object | null | undefined} town @param {string} crisis @param {ReadonlyArray<unknown>} named @returns {string[]} */
export const kindsOfNamed = (town, crisis, named) => rowsNamed(town, named).map((row) => serviceKind(town, crisis, row)).filter((kind) => kind !== null);

/** The word of a crisis on a service: "stopped" before a milder one; null where it goes on. @param {object | null | undefined} town @param {ReadonlyArray<string>} crises @param {Record<string, unknown>} row @returns {string | null} */
function wordOnService(town, crises, row) {
  const words = crises.map((crisis) => serviceKind(town, crisis, row)).filter((kind) => kind !== null).map((kind) => STOPPED_WORD[/** @type {string} */ (kind)] ?? null);
  return words.includes('stopped') ? 'stopped' : words[0] ?? null;
}

/**
 * A crisis's mark as a chain's card may carry it, whatever the chain yields: the page takes the word from the rows of the services that the card names. Where all of them go
 * on, there is no mark; "stopped" stands only where every one of them is stopped, and else the work is curtailed. A card that names no service of the page keeps the mark.
 * @param {object | null | undefined} town @param {string | null} kind @param {{ processingInstitutions?: unknown, outputs?: unknown } | null | undefined} card @returns {string | null}
 */
export function kindAsNamed(town, kind, card) {
  return kind === null || !card ? kind : kindAsRows(town, kind, servicesOnCard(town, card));
}

/** The same, of the rows that these outputs name. @param {object | null | undefined} town @param {string | null} kind @param {ReadonlyArray<unknown>} named @returns {string | null} */
export const kindOfOutputs = (town, kind, named) => (kind === null ? null : kindAsRows(town, kind, rowsNamed(town, named)));

/** @param {object | null | undefined} town @param {string} kind @param {Record<string, unknown>[]} rows @returns {string | null} */
function kindAsRows(town, kind, rows) {
  const crises = stoppingCrisesOf(town), words = rows.map((row) => wordOnService(town, crises, row));
  if (words.length === 0) return kind;
  if (words.every((word) => word === null)) return null;
  const milder = `${crisisOfMarkKind(kind)}:curtailed`;
  return STOPPED_WORD[kind] === 'stopped' && words.some((word) => word !== 'stopped') && Object.hasOwn(STOPPED_WORD, milder) ? milder : kind;
}

/** The institutions that stand here for the names of a chain's row, as the card finds them ("Parish church" is "Parish churches" too). @param {unknown} patterns @param {unknown} town @returns {string[]} */
export const namesOnCard = (patterns, town) => liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).map((inst) => ({ inst, name: String(inst?.name ?? '') }))
  .filter(({ inst, name }) => !/^access to/i.test(name) && (Array.isArray(patterns) ? patterns : []).some((p) => institutionMatchesProcessor(inst, p) || name.toLowerCase() === String(p).toLowerCase())).map(({ name }) => name);

/**
 * The rows of the Services page that a chain's card names: by its outputs; or, where the magic of the place takes every one of those off the card, what its institutions sell
 * (`economicsCrisisMarks.js :: chainOutputsOnCard`). @param {object | null | undefined} town @param {{ processingInstitutions?: unknown, outputs?: unknown }} card
 */
function servicesOnCard(town, card) {
  const shown = (/** @type {boolean} */ magicRule) => chainOutputsShown(card, /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town), { magicRule, audience: 'owner' });
  const named = shown(true);
  if (named.length > 0 || shown(false).length === 0) return rowsNamed(town, named);
  const names = new Set(namesOnCard(card.processingInstitutions, town));
  const sold = rowsOf(town).filter((row) => names.has(String(row.institution ?? ''))), crises = stoppingCrisesOf(town);
  const on = sold.filter((row) => wordOnService(town, crises, row) === null); // a card at work names what is still sold, and nothing else
  return on.length > 0 ? on : sold;
}

/** Every service that a chain's card names goes on, and it names one. @param {object | null | undefined} town @param {ReadonlyArray<string>} crises @param {unknown} card @returns {boolean} */
function runsOn(town, crises, card) {
  const rows = servicesOnCard(town, /** @type {{ outputs?: unknown }} */ (card ?? {}));
  return rows.length > 0 && rows.every((row) => wordOnService(town, crises, row) === null);
}

/** @param {object | null | undefined} town @param {ReadonlyArray<string>} crises @param {ReadonlyArray<unknown>} named @returns {boolean} */
export const outputNamesMarkedService = (town, crises, named) => crises.some((crisis) => kindsOfNamed(town, crisis, named).length > 0);

/** The mildest kind: a partial one before a stopping one. @param {ReadonlyArray<string>} kinds @returns {string | null} */
export const mildestKind = (kinds) => kinds.find((k) => k !== crisisOfMarkKind(k)) ?? kinds[0] ?? null;

/**
 * The kind of a crisis's mark on every institution of a chain, where it marks them all: its own mark, or that of its services where every one
 * is marked. Null where one of them works on, or none stands here.
 * @param {object | null | undefined} town @param {string} crisis @param {Record<string, unknown>} record @returns {string | null}
 */
function kindOfHouses(town, crisis, record) {
  const kinds = housesOf(town, record).map((h) => {
    const kind = rowStoppedBy(town, 'house', /** @type {Record<string, unknown>} */ (h), [crisis]);
    if (kind !== null && crisisOfMarkKind(kind) === crisis) return kind;
    const name = String(/** @type {{ name?: unknown }} */ (h)?.name ?? '');
    const own = rowsOf(town).filter((row) => row.institution === name).map((row) => serviceKind(town, crisis, row));
    return own.length > 0 && own.every((k) => k !== null) ? mildestKind(/** @type {string[]} */ (own)) : null;
  });
  return kinds.length > 0 && kinds.every((k) => k !== null) ? mildestKind(/** @type {string[]} */ (kinds)) : null;
}

/**
 * THE GENERAL FORM (the rulings L3, SW1, SW1b and CC1, vetoable by the owner). Under each crisis in force that marks rows
 * (`crisisStoppedRow.js :: stoppingCrisesOf`), a card printing a working word takes "impaired" where the siege marks the chain itself,
 * where an output it names is a service a crisis marks, or where one crisis marks every live institution of the chain. A card with one
 * institution the crisis leaves unmarked keeps its word; any other card is the one it was given. A chain keeps running while the Services page
 * offers every service it names unmarked, whatever took its supply: its institutions' own marks say what they lack.
 * @template {{ status?: unknown }} C
 * @param {object | null | undefined} town the settlement
 * @param {Record<string, unknown>} record the chain as the record holds it (`economicState.activeChains[]`)
 * @param {C} shown the same chain as its card prints it (`chainAsShown`)
 * @returns {C}
 */
export function chainCardUnderCrisis(town, record, shown) {
  const crises = stoppingCrisesOf(town);
  if (crises.length > 0 && shown?.status === 'impaired' && CARD_WORKING.has(String(record?.status ?? '')) && runsOn(town, crises, shown)) return { ...shown, status: record.status };
  if (!CARD_WORKING.has(String(shown?.status ?? '')) || crises.length === 0) return shown;
  if (!runsOn(town, crises, shown) && crises.includes('under_siege') && rowStoppedBy(town, 'chain', record, ['under_siege']) === 'under_siege') return { ...shown, status: 'impaired' };
  const named = /** @type {{ outputs?: unknown } | null | undefined} */ (/** @type {unknown} */ (shown))?.outputs;
  if (runsOn(town, crises, shown)) return shown;
  if (outputNamesMarkedService(town, crises, Array.isArray(named) ? named : [])) return { ...shown, status: 'impaired' };
  return crises.some((crisis) => kindOfHouses(town, crisis, record) !== null) ? { ...shown, status: 'impaired' } : shown;
}

/**
 * The kind of the crisis's mark a chain's card carries (a key of `crisisStoppedRow.js :: STOPPED_WORD`), or null where no crisis stops it:
 * the chain's own mark; else, where a crisis is why the card no longer works, the mildest mark of its institutions or of the services it
 * names, and for a chain whose ground or trade the crisis took, that crisis's. It says "stopped" only where every service it names is: where some go on it is curtailed.
 * @param {object | null | undefined} town @param {Record<string, unknown>} record the chain as the record holds it
 * @param {{ status?: unknown, outputs?: unknown } | null | undefined} shown the same chain as its card draws it @returns {string | null}
 */
export function chainCrisisKind(town, record, shown) {
  const crises = stoppingCrisesOf(town);
  if (crises.length === 0 || String(shown?.status ?? '') === '') return null;
  return kindAsNamed(town, kindOfCard(town, record, shown, crises), shown);
}

/** The crisis's own mark on the card, before what goes on is asked. @param {object | null | undefined} town @param {Record<string, unknown>} record @param {{ status?: unknown, outputs?: unknown } | null | undefined} shown @param {string[]} crises @returns {string | null} */
function kindOfCard(town, record, shown, crises) {
  const own = rowStoppedBy(town, 'chain', record, crises);
  if (own) return own;
  if (shown?.status !== 'impaired' || record?.status === 'impaired') return null;
  for (const crisis of crises) { const kind = kindOfHouses(town, crisis, record); if (kind) return kind; }
  const taken = record?.status === shown.status ? null : takenBy(town, record, crises);
  if (taken) return taken;
  for (const crisis of crises) { const kind = mildestKind(kindsOfNamed(town, crisis, Array.isArray(shown.outputs) ? shown.outputs : [])); if (kind) return kind; }
  return null; // never a crisis for which nothing of the chain bears a mark
}

/** The crisis that took a chain's ground or its trade (`facts/tradeAtWork.js :: chainCrisisStateShown`). @param {object | null | undefined} town @param {Record<string, unknown>} record @param {string[]} crises */
function takenBy(town, record, crises) {
  if (chainCrisisStateShown(record, town) !== 'impaired') return null;
  if (crises.includes('famine') && chainCarrierOf(record, town).kind === 'own' && failedGroundsOf(town).includes(String(record.resourceInputKey))) return 'famine';
  return crises.includes('under_siege') ? 'under_siege' : null;
}

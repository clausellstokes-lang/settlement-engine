/**
 * domain/display/townOffers.js — WHAT THIS TOWN OFFERS: THE ONE READER (BH, ruled by the chair 2026-12-05).
 *
 * `townOffersOf(record)` lists the rows a town offers, each with its house and the families
 * (`data/townOffers.js :: OFFER_FAMILIES`) it sells. `townOffersFamily(record, family)` answers "does this
 * town offer that family". Both read ONLY the record they are handed: the owner's page hands the owner's
 * record, the players' page the record it already shows, so the answer never reaches past what that page
 * prints.
 *
 * Every reader of "what the town offers" (the Services rows, the chain cards, the Exports list) asks here,
 * so a good is named for sale or for export only where the same table finds a seller.
 *
 * PURE HEADLESS LEAF: no React, no store, no seed, no clock. A missing or malformed record offers nothing
 * and never throws.
 *
 * @enforced-by tests/domain/display/townOffers.test.js
 */
import { OFFER_FAMILIES, OFFER_FAMILY_KEYS, DERIVED_OFFERS } from '../../data/townOffers.js';
import { magicOf } from '../facts/magic.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { isCriminalInstitution } from '../people/cardVeil.js';
import { ventureHouseOf } from '../facts/houseInputAtHand.js';
import { filterDeclared } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { seatVacantOf, seatCircumstancesOf } from '../seat/seatCircumstances.js';
import { siegeMotionOf } from '../facts/siegeMotion.js';
import { stressTypesOf } from '../people/stressPowerFaces.js'; import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1

/**
 * @typedef {{ name: string, desc: string, institution: string, category: string,
 *   families: ReadonlyArray<string>, derived: boolean }} TownOffer
 */

/** @param {Record<string, ReadonlyArray<string>>} index @param {string} key @param {string} family */
function addTo(index, key, family) {
  const k = key.trim().toLowerCase();
  const had = index[k] || [];
  if (!had.includes(family)) index[k] = [...had, family];
}

/** Menu row name (lower case) → families, in the table's family order. */
const SERVICE_INDEX = (() => {
  /** @type {Record<string, ReadonlyArray<string>>} */
  const index = {};
  for (const family of OFFER_FAMILY_KEYS) for (const name of OFFER_FAMILIES[family].services) addTo(index, name, family);
  for (const def of DERIVED_OFFERS) for (const name of [def.name, ...(def.soldAs || [])]) addTo(index, name, def.family);
  return Object.freeze(index);
})();

/** An institution and its row (lower case, "institution: row") → families, for a row that sells more at that institution than its name says. */
const HOUSE_ROW_INDEX = (() => {
  /** @type {Record<string, ReadonlyArray<string>>} */
  const index = {};
  for (const family of OFFER_FAMILY_KEYS) for (const [house, names] of Object.entries(OFFER_FAMILIES[family].at ?? {})) for (const name of names) addTo(index, `${house}: ${name}`, family);
  return Object.freeze(index);
})();

/** Chain output / trade good / export label (lower case) → families, in the table's family order. */
const LABEL_INDEX = (() => {
  /** @type {Record<string, ReadonlyArray<string>>} */
  const index = {};
  for (const family of OFFER_FAMILY_KEYS) for (const label of OFFER_FAMILIES[family].labels) addTo(index, label, family);
  return Object.freeze(index);
})();

/** @type {ReadonlyArray<never>} */
const NONE = Object.freeze(/** @type {never[]} */ ([]));

/**
 * The families a Services-menu row sells, by its name, and by the institution that sells it where the table says more of it there.
 * @param {unknown} name @param {unknown} [institution] the row's institution, by its catalogue name
 * @returns {ReadonlyArray<string>}
 */
export function offerFamiliesOfService(name, institution) {
  if (typeof name !== 'string') return NONE;
  const row = name.trim().toLowerCase(), own = SERVICE_INDEX[row] || NONE;
  const there = typeof institution === 'string' ? HOUSE_ROW_INDEX[`${institution.trim().toLowerCase()}: ${row}`] || NONE : NONE;
  return there.length > 0 ? [...own, ...there] : own;
}

/**
 * The families a chain output, trade good or export label names.
 * @param {unknown} label
 * @returns {ReadonlyArray<string>}
 */
export function offerFamiliesOfLabel(label) {
  return typeof label === 'string' ? LABEL_INDEX[label.trim().toLowerCase()] || NONE : NONE;
}

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

/**
 * The rows the record STORES, in the record's order (category by category, row by row). A row stored
 * as a bare string is read as a row of that name with no house.
 * @param {unknown} services the record's `availableServices`
 * @returns {TownOffer[]}
 */
function storedOffersOf(services) {
  if (!services || typeof services !== 'object') return [];
  const lists = Array.isArray(services) ? [['', services]] : Object.entries(services);
  /** @type {TownOffer[]} */
  const out = [];
  for (const [category, list] of lists) {
    if (!Array.isArray(list)) continue;
    for (const row of list) {
      const r = row && typeof row === 'object' ? /** @type {Record<string, unknown>} */ (row) : {};
      const name = typeof row === 'string' ? row : str(r.name);
      if (!name) continue;
      out.push(Object.freeze({
        name,
        desc: str(r.desc),
        institution: str(r.institution),
        category: str(category),
        families: offerFamiliesOfService(name, r.institution),
        derived: false,
      }));
    }
  }
  return out;
}

/** @param {unknown} record @returns {unknown} */
const servicesOfRecord = (record) => (record && typeof record === 'object'
  ? /** @type {{ availableServices?: unknown }} */ (record).availableServices
  : null);

/**
 * The LIVE houses the record holds, by name, in its order: a ruined or inactive house sells nothing
 * (`institutions/institutionRoster.js :: liveInstitutions`).
 * @param {unknown} record @returns {Map<string, Record<string, unknown>>}
 */
function housesOf(record) {
  /** @type {Map<string, Record<string, unknown>>} */
  const out = new Map();
  if (!record || typeof record !== 'object') return out;
  for (const inst of liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record))) {
    const name = str(/** @type {Record<string, unknown>} */ (inst).name);
    if (name && !out.has(name)) out.set(name, /** @type {Record<string, unknown>} */ (inst));
  }
  return out;
}

/** @param {unknown} record @returns {string} the venture house's name, or '' */
function ventureNameOf(record) {
  try {
    const venture = ventureHouseOf(/** @type {Parameters<typeof ventureHouseOf>[0]} */ (record));
    return venture && typeof venture.name === 'string' ? venture.name : '';
  } catch {
    return '';
  }
}

/**
 * The town's conditions that hold a row back (`data/townOffers.js :: OfferHold`), each by its existing reader. A reader
 * that throws holds nothing back.
 * @param {unknown} record @returns {Set<string>}
 */
function holdsOf(record) {
  const out = new Set();
  /** @param {string} name @param {() => unknown} read */
  const check = (name, read) => { try { if (read()) out.add(name); } catch { /* a reader that cannot read holds nothing */ } };
  check('seatVacant', () => seatVacantOf(/** @type {Parameters<typeof seatVacantOf>[0]} */ (record)));
  check('occupied', () => seatCircumstancesOf(/** @type {Parameters<typeof seatCircumstancesOf>[0]} */ (record)).includes('occupation'));
  check('underSiege', () => siegeMotionOf(/** @type {Parameters<typeof siegeMotionOf>[0]} */ (record)));
  check('faithContested', () => stressTypesOf(record).has('religious_conversion'));
  return out;
}

/** @param {unknown} record @returns {boolean} */
function magicWorks(record) {
  try {
    return magicOf(/** @type {Parameters<typeof magicOf>[0]} */ (record)).functions !== false;
  } catch {
    return false;
  }
}

/**
 * WHO MAY BEAR A DERIVED ROW, BY PAGE.
 *   A SHARED OR PLAYERS' PAGE ('player'): a house gives a derived row only where the record the page is handed prints a
 *   row of its own under it, and a criminal row only beside a criminal row of its own. So a row is derived from what the
 *   page itself shows: where a shared page withholds a house, its services or a category of them, nothing is derived.
 *   THE OWNER'S PAGE AND THE PDF ('owner'), where nothing is withheld: any live house of the table gives its row; a
 *   criminal row still needs a house the page prints as criminal (a criminal row of its own, or a criminal house).
 * The two pages can differ in one place only: a house that prints no row of its own shows its derived row to the game
 * master and not to the players.
 * @param {'owner' | 'player'} audience @param {ReadonlyArray<TownOffer>} stored
 * @param {string} house @param {Record<string, unknown> | undefined} inst @param {string} category
 * @returns {boolean}
 */
function mayBear(audience, stored, house, inst, category) {
  const own = stored.filter((r) => r.institution === house);
  const criminalOwn = own.some((r) => r.category === 'criminal');
  if (audience === 'owner') return category !== 'criminal' || criminalOwn || (!!inst && isCriminalInstitution(/** @type {Parameters<typeof isCriminalInstitution>[0]} */ (inst)));
  return own.length > 0 && (category !== 'criminal' || criminalOwn);
}

/** The sizes a land row may fall back in (BH-7): a thorp, a hamlet, a village. */
const RURAL = new Set(['thorp', 'hamlet', 'village']);

/**
 * THE HOUSES THAT GOVERN LAND: every bearer of a land row from a governing house (tenancy and claims). Where any of them
 * stands live, the place's land is spoken for by it, and no row falls back to a land house (BH-7).
 */
const LAND_GOVERNORS = Object.freeze(DERIVED_OFFERS.filter((d) => d.key === 'land_tenancy' || d.key === 'land_claims').flatMap((d) => d.bearers));

/**
 * The rows DERIVED at print (`data/townOffers.js :: DERIVED_OFFERS`). A row never comes from a ruined house or from
 * the house the page names a failed or failing venture. Three rules hold for every row:
 *   (a) it never prints under a house whose own stored rows already sell its family;
 *   (b) it never prints where a stored row of the town already carries its name;
 *   (c) it prints at most once in a town, under the first bearer (in the table's order) it may print under.
 * @param {unknown} record
 * @param {ReadonlyArray<TownOffer>} stored
 * @param {'owner' | 'player'} audience the page (`mayBear`)
 * @returns {TownOffer[]}
 */
function derivedOffersOf(record, stored, audience) {
  const drawn = drawnForReader(record, 'reader:offers'); if (drawn !== undefined) return drawnOffersOf(record, drawn);
  const houses = housesOf(record);
  if (houses.size === 0) return [];
  const names = new Set(stored.map((r) => r.name.trim().toLowerCase()));
  const magic = magicWorks(record);
  // A house the page names a failed or failing venture (`facts/houseInputAtHand.js :: ventureHouseOf`) sells no new row.
  const venture = ventureNameOf(record);
  /** @type {TownOffer[]} */
  const out = [];
  // A row whose line names a fact (the priest's church) prints only where the town's own facts hold it.
  const admitted = new Set(filterDeclared(DERIVED_OFFERS, {
    facts: () => factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (record)), poolId: 'townOffers:derived', surface: 'services', drawKind: 'A',
  }));
  const holds = holdsOf(record);
  const rural = RURAL.has(str(/** @type {{ tier?: unknown }} */ (record).tier));
  /** @type {Set<string>} */
  const printed = new Set();
  for (const def of DERIVED_OFFERS) {
    if (!admitted.has(def)) continue;
    if (def.needsMagic && !magic) continue;
    if ((def.notWhere || []).some((h) => holds.has(h))) continue;
    if (def.yieldsTo && printed.has(def.yieldsTo)) continue;
    if (names.has(def.name.toLowerCase())) continue;
    /** @param {string} b */
    const may = (b) => houses.has(b) && b !== venture && mayBear(audience, stored, b, houses.get(b), def.category)
      && !stored.some((r) => r.institution === b && r.families.includes(def.family));
    const bearer = def.bearers.find(may)
      ?? (def.fallback && rural && !LAND_GOVERNORS.some((g) => houses.has(g)) ? def.fallback.find(may) : undefined);
    if (!bearer) continue;
    names.add(def.name.toLowerCase());
    printed.add(def.key);
    out.push(Object.freeze({
      name: def.name,
      desc: def.descAt?.[bearer] ?? def.desc,
      institution: bearer,
      category: def.category,
      families: offerFamiliesOfService(def.name),
      derived: true,
    }));
  }
  return out;
}

/**
 * The rows this record offers: what it stores, then the rows derived from the houses it holds, for the page named
 * (`mayBear`). A call that names no page is answered as a shared page is: the stricter reading.
 * @param {unknown} record
 * @param {{ audience?: 'owner' | 'player' }} [options]
 * @returns {ReadonlyArray<TownOffer>}
 */
export function townOffersOf(record, { audience = 'player' } = {}) {
  const stored = storedOffersOf(servicesOfRecord(record));
  return Object.freeze([...stored, ...derivedOffersOf(record, stored, audience === 'owner' ? 'owner' : 'player')]);
}

/** Every family a row can sell: the table's, and any a derived row names of its own. */
const FAMILIES = new Set([...OFFER_FAMILY_KEYS, ...DERIVED_OFFERS.map((d) => d.family)]);

/**
 * Does this record offer the family? True only where a row the record holds or derives sells it.
 * @param {unknown} record
 * @param {string} family a key of `OFFER_FAMILIES`, or a derived row's family
 * @param {{ audience?: 'owner' | 'player' }} [options] the page asking (as `townOffersOf`)
 * @returns {boolean}
 */
export function townOffersFamily(record, family, { audience = 'player' } = {}) {
  if (!FAMILIES.has(family)) return false;
  return townOffersOf(record, { audience }).some((row) => row.families.includes(family));
}

/**
 * THE SERVICES A PAGE PRINTS: the record's own `availableServices` (category → rows), with the
 * derived rows added under their categories after the stored rows. The record is never written.
 * Every page derives from the record it is handed and from nothing else: the owner's page and the
 * PDF from the owner's record ('owner'), a shared or players' page from the record the share serves
 * ('player', and any call that names no page). `stored` is the stored map a caller already holds for this record
 * (the Services tab's own prop); it stands in for the record's `availableServices`.
 * @param {unknown} record
 * @param {{ audience?: 'owner' | 'player', stored?: unknown }} [options]
 * @returns {unknown} the category map, or what the record holds where nothing is derived
 */
export function servicesShownOf(record, { audience = 'player', stored } = {}) {
  const services = stored === undefined ? servicesOfRecord(record) : stored;
  return cultureWordsOfServices(servicesWithDerived(record, services, audience), record);
}

/**
 * SOUTH ASIAN BUILD 1, U1 (E-150): every row a page prints, its name and its description, in the town's culture's words
 * (`churchLinesElsewhere.js :: churchLineShown`): the six and a record with no culture as stored. A row whose words do not
 * move is handed on as it is; a map with no moved row is handed on whole. The record is never written.
 * @param {unknown} services the category map (or the bare list) a page prints @param {unknown} record @returns {unknown}
 */
function cultureWordsOfServices(services, record) {
  /** @param {unknown} list */
  const rowsOf = (list) => {
    if (!Array.isArray(list)) return list;
    let moved = false;
    const out = list.map((row) => {
      if (!row || typeof row !== 'object') return row;
      const r = /** @type {{ name?: unknown, desc?: unknown, custom?: unknown, source?: unknown }} */ (row);
      if (r.custom === true || r.source === 'custom') return row; // a service of the maker's own making is printed as its maker wrote it
      const name = churchLineShown(r.name, /** @type {never} */ (record)); const desc = churchLineShown(r.desc, /** @type {never} */ (record));
      if (name === r.name && desc === r.desc) return row;
      moved = true;
      // the chair, 09:34 UTC on 2026-12-14: the stored name and line stay beside the printed ones, for the row's crisis mark
      return { ...row, name, desc, storedName: r.name, storedDesc: r.desc };
    });
    return moved ? out : list;
  };
  if (Array.isArray(services)) return rowsOf(services);
  if (!services || typeof services !== 'object') return services;
  /** @type {Record<string, unknown>} */ const out = {};
  let moved = false;
  for (const [category, list] of Object.entries(services)) { out[category] = rowsOf(list); if (out[category] !== list) moved = true; }
  return moved ? out : services;
}

/** The stored map with the derived rows added (the page's rows before their words are read). @param {unknown} record
 * @param {unknown} services @param {'owner' | 'player' | string} audience @returns {unknown} */
function servicesWithDerived(record, services, audience) {
  const derived = derivedOffersOf(record, storedOffersOf(services), audience === 'owner' ? 'owner' : 'player');
  if (derived.length === 0) return services;
  /** @type {Record<string, unknown[]>} */
  const out = {};
  if (Array.isArray(services)) out[''] = [...services];
  else if (services && typeof services === 'object') {
    for (const [category, list] of Object.entries(services)) out[category] = Array.isArray(list) ? [...list] : list;
  }
  for (const row of derived) {
    const list = Array.isArray(out[row.category]) ? out[row.category] : (out[row.category] = []);
    list.push({ name: row.name, desc: row.desc, institution: row.institution, derived: true });
  }
  return out;
}
import { drawnForReader } from './readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
/** The derived rows drawn for a reader, each of a house that stands on the page. @param {any} record @param {any} drawn @returns {any[]} */
function drawnOffersOf(record, drawn) {
  const names = new Set((Array.isArray(record?.institutions) ? record.institutions : []).map((/** @type {any} */ i) => i?.name).filter((/** @type {unknown} */ n) => typeof n === 'string'));
  return (Array.isArray(drawn) ? drawn : []).filter((row) => row && typeof row.name === 'string' && typeof row.category === 'string' && names.has(row.institution)).map((row) => ({ ...row, desc: String(row.desc ?? '') }));
}

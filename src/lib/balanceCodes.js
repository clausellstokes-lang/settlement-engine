/**
 * balanceCodes.js - how a settlement stands, by codes from closed lists alone (BALANCE_VALUES in forgedValues.js): what its goods cost, what
 * works in it, and who holds it. Each field is read from the one function its own page prints it from. `settlement_measured` is sent once for
 * each forge, and once at each Save of a change page that changed something. No name, no number of people, no seed and no exact share is in it.
 * Nothing here throws, and nothing waits for it.
 * @enforced-by tests/lib/balanceCodes.test.jsx
 */
import { hasGoodsAccount } from '../domain/fortune/fortuneLaw.js';
import { prosperityLabelOf } from '../domain/prosperityRank.js';
import { nameOf } from '../domain/rulingPower.js';
import { healthOf } from '../domain/state/healthWord.js';
import { foodWordShown } from '../domain/display/foodWordShown.js';
import { powersStrongestFirst } from '../domain/display/powersStrongestFirst.js';
import { pricesShownOf } from '../domain/display/priceShown.js';
import { priceRankOf } from '../domain/display/priceWords.js';
import { safetyShownOf } from '../domain/display/safetyShown.js';
import { stoppingCrisesOf } from '../domain/display/crisisStoppedRow.js';
import { ONE_WORDS, rowWordOf, supplyOfHouse } from '../domain/display/supplyShown.js';
import { servicesShownOf } from '../domain/display/townOffers.js';
import { derivePowerStrata } from '../domain/dossier/powerStrata.js';
import { kindOnPageOf } from '../domain/dossier/powerSupport.js';
import { BALANCE_VALUES } from './forgedValues.js';
import { asCode, placeOf } from './suggestionTally.js';
import { track, EVENTS } from './analytics.js';

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);

/** A share of some rows as a band. @param {number} part @param {number} all */
const shareBand = (part, all) => {
  const of = (100 * part) / all;
  return part === 0 ? 'none' : of < 10 ? 'under_10' : of < 25 ? '10_to_24' : of < 50 ? '25_to_49' : '50_or_more';
};
/** A count as a band. @param {number} n */
const countBand = (n) => (n === 0 ? 'none' : n < 3 ? String(n) : n < 6 ? '3_to_5' : '6_or_more');
/** The points between the first power and the second, in whole points, as a band. @param {number} points */
const leadBand = (points) => { const n = Math.round(points); return n < 2 ? 'level' : n < 6 ? 'slight' : n < 15 ? 'clear' : 'far'; };

/** The prices of Services on the maker's page. @param {any} settlement */
function pricesOf(settlement) {
  const priceOf = pricesShownOf(settlement);
  const offers = servicesShownOf(settlement, { audience: 'owner' });
  const rows = offers && typeof offers === 'object' ? Object.values(offers).flatMap(list) : [];
  const ranks = priceOf ? rows.map(priceOf).filter((step) => step !== null).map(priceRankOf) : [];
  if (!ranks.length) return {};
  const usual = priceRankOf('usual');
  const top = Math.max(...ranks);
  return {
    dearer: shareBand(ranks.filter((r) => r > usual).length, ranks.length),
    cheaper: shareBand(ranks.filter((r) => r < usual).length, ranks.length),
    top_price: top < usual ? 'less' : BALANCE_VALUES.top_price[top - usual + 1] ?? 'other',
  };
}

/** The marks of the Institutions page. @param {any} settlement */
function marksOf(settlement) {
  if (!Array.isArray(settlement.institutions)) return {};
  const crises = stoppingCrisesOf(settlement);
  const houses = settlement.institutions.filter(Boolean);
  const words = houses.map((/** @type {any} */ house) => rowWordOf(settlement, 'house', house, crises));
  const marked = (/** @type {string} */ word) => countBand(words.filter((/** @type {unknown} */ w) => w === word).length);
  return {
    stopped: marked(ONE_WORDS.stopped),
    short: marked(ONE_WORDS.short),
    bought: countBand(houses.filter((/** @type {any} */ house) => supplyOfHouse(settlement, house.name)?.state === 'bought').length),
  };
}

/** The first power of the Power page. @param {any} settlement */
function powersOf(settlement) {
  const [first, second] = powersStrongestFirst(settlement.powerStructure?.factions);
  if (!first) return {};
  const name = nameOf(first);
  const kind = derivePowerStrata(settlement, { audience: 'owner' }).roster.find((r) => r.faction === first)?.archetype;
  const by = Number(list(settlement.townPlaces?.unity).find((row) => row?.power === name)?.by) || 0;
  return {
    strongest: kind && kindOnPageOf(String(name ?? ''), kind, first),
    lead: second ? leadBand((Number(first.power) || 0) - (Number(second.power) || 0)) : 'alone',
    unity: by > 0 ? 'gains' : by < 0 ? 'loses' : 'even',
  };
}

/**
 * How a settlement stands: one code for each field it holds. A field it does not hold is left out, and a value outside its list is 'other'.
 * Null for a settlement of an older law, which states no price.
 * @param {any} settlement @returns {Record<string, string> | null}
 */
export function balanceOf(settlement) {
  if (!settlement || typeof settlement !== 'object' || !hasGoodsAccount(settlement)) return null;
  /** @type {Record<string, unknown>} */
  const said = {
    ...pricesOf(settlement),
    ...marksOf(settlement),
    prosperity: prosperityLabelOf(settlement.economicState?.prosperity),
    health: healthOf(settlement)?.word,
    food: foodWordShown(settlement)?.label,
    safety: safetyShownOf(settlement, 'reader').band,
    defence: settlement.defenseProfile?.readiness?.label,
    legitimacy: settlement.powerStructure?.publicLegitimacy?.label,
    ...powersOf(settlement),
    conflicts: Array.isArray(settlement.conflicts) ? countBand(settlement.conflicts.length) : undefined,
  };
  /** @type {Record<string, string>} */
  const codes = {};
  for (const [field, known] of Object.entries(BALANCE_VALUES)) {
    const code = asCode(said[field]);
    if (code) codes[field] = known.includes(code) ? code : 'other';
  }
  return codes;
}

/** Sends how a settlement stands. Never throws. @param {'forged'|'changed'} moment @param {any} settlement */
export function measured(moment, settlement) {
  try {
    const codes = balanceOf(settlement);
    if (codes) track(EVENTS.SETTLEMENT_MEASURED, { moment, ...placeOf(settlement), ...codes });
  } catch { /* counting never stands in a page's way */ }
}

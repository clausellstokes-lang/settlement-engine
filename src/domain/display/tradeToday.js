/**
 * domain/display/tradeToday.js: WHAT A CRISIS OR A WANT DOES TO THE TRADE LISTS, SAID BESIDE THE GOOD (ROUND 2, trade 3 and 17). The lists say what is sold
 * and brought in as a rule. One word after a name says what is so today, as the Institutions page says it of a service ("Armed escort (stopped)"):
 *
 *   exportToday(town, raw)    'stopped' where a siege shuts the trade in (but for what still leaves by sea), and for a service that leaves the place where
 *                             every such service its institutions sell here bears a crisis's mark: that mark's own word ('stopped', 'curtailed').
 *                             A good that only passes through is stopped where its maker took that very good off the imports
 *   importsTooFew(town, list) the imports of which too little comes: a ware that an institution here is marked short of, or stopped for
 *
 * No list is changed, and no figure. Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round2TradeGoods.test.js
 */
import { OFFER_FAMILIES } from '../../data/townOffers.js';
import { serviceRowsOf } from '../dossier/entityLinks.js';
import { goodsMarked } from '../facts/accountMarks.js';
import { namesTakenOff, waresBroughtBy } from '../supply/goodsTownInputs.js';
import { mildestKind } from './chainUnderCrisis.js';
import { tradeStoppedHere } from './chainStateShown.js';
import { rowStoppedBy, STOPPED_WORD, stoppingCrisesOf } from './crisisStoppedRow.js';
import { tradeMarkOf } from './tradeListDisplay.js';
import { wareNameOf } from './wareNames.js';

/** @typedef {Record<string, any>} Rec */
const rec = (/** @type {unknown} */ v) => /** @type {Rec} */ (v && typeof v === 'object' ? v : {});
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v : []);
const fold = (/** @type {unknown} */ v) => String(v ?? '').trim().toLowerCase();

/** The services each line of a trade list stands for, by the line's words. @type {ReadonlyMap<string, ReadonlySet<string>>} */
const SERVICES_OF = (() => {
  /** @type {Map<string, Set<string>>} */ const out = new Map();
  for (const { labels = [], services = [] } of /** @type {ReadonlyArray<{ labels?: ReadonlyArray<string>, services?: ReadonlyArray<string> }>} */ (Object.values(OFFER_FAMILIES))) {
    for (const label of labels) out.set(fold(label), new Set([...(out.get(fold(label)) ?? []), ...services.map(fold)]));
  }
  return out;
})();

/**
 * The word an export bears today, or null. @param {unknown} town @param {unknown} raw the export as the list holds it @returns {string | null}
 */
export function exportToday(town, raw) {
  if (!town || typeof town !== 'object') return null;
  const { label, kinds } = tradeMarkOf(raw);
  if (tradeStoppedHere(town) && !kinds.includes('naval')) return STOPPED_WORD.under_siege;
  if (kinds.includes('transit') && namesTakenOff(label, rec(town).config, rec(rec(town).economicState).primaryImports)) return STOPPED_WORD.under_siege;
  const services = SERVICES_OF.get(fold(label)), crises = services ? stoppingCrisesOf(town) : [];
  if (!services || !crises.length) return null;
  const rows = serviceRowsOf(/** @type {any} */ (rec(town).availableServices)).map(({ svc }) => /** @type {Rec} */ (svc)).filter((row) => services.has(fold(row.name)));
  const marks = rows.map((row) => rowStoppedBy(town, 'service', row, crises));
  const kind = marks.length && marks.every((mark) => mark !== null) ? mildestKind(/** @type {string[]} */ (marks)) : null;
  return kind ? STOPPED_WORD[kind] ?? null : null;
}

/** The end of an export's name that says so: " (stopped)", or nothing. @param {unknown} town @param {unknown} raw @returns {string} */
export const exportTail = (town, raw) => { const word = exportToday(town, raw); return word ? ` (${word})` : ''; };

/** What the key of the page says of an import that comes in too small a part, as it says of the land: "The land gives too little of it". */
export const TOO_FEW_COMES = 'Too little of it comes';
/** The same after a name, where a surface has no key. */
export const TOO_FEW_TAIL = ' (too little comes)';

/** A line that names a class of fine things, not the ware an institution works. */
const A_CLASS = /\b(?:luxury|exotic)\b/i;
/**
 * The imports of which an institution here says that it has too little, or none. @param {unknown} town @param {ReadonlyArray<string>} imports @returns {string[]}
 */
export function importsTooFew(town, imports) {
  const lacking = new Set(goodsMarked(town, ['short', 'stopped']) ?? []); // by the one reader of the marks: a good that the place plainly has is lacked by nobody
  return lacking.size ? imports.filter((label) => !A_CLASS.test(label) && waresBroughtBy(tradeMarkOf(label).label).some((ware) => lacking.has(String(wareNameOf(ware))))) : [];
}

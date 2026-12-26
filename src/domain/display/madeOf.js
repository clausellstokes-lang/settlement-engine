/**
 * domain/display/madeOf.js: WHAT A LACK OF AN INSTITUTION IS TO ONE OF THE THINGS IT DOES. A guild of many crafts short of glass sand still makes its bows, and a printer who
 * buys in the paper sells a book that hangs on the road. The account stores what the institution lacks (`economicState.supplyMarks`); this leaf says which of it goes
 * into a ware, so that a chain's card names only what its own goods want (`supplyShown.js`) and a service takes the mark that is its own (`crisisStoppedRow.js`).
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { SERVICE_KINDS, serviceKindOf } from '../../data/serviceKinds.js';
import { waresOfLabel } from '../supply/goodsTownInputs.js';
import { waresSold } from '../supply/waresSold.js';
import { said, storedLackSaid } from './supplyLack.js';

/** The wares themselves and what goes straight into them. @param {ReadonlyArray<string>} wares @returns {Set<string>} */
const intoWares = (wares) => new Set(wares.flatMap((ware) => [ware, ...(Object.hasOwn(GOODS_TABLE, ware) ? GOODS_TABLE[ware].of || [] : []).flatMap(({ any }) => any)]));

/** @typedef {{ economicState?: { supplyMarks?: unknown } | null }} Town */
/** @typedef {{ house?: unknown, state?: unknown, wares?: unknown }} Mark */

/** The stored row of an institution. @param {Town} s @param {string} house @returns {Mark | undefined} */
const markOf = (s, house) => { const marks = s.economicState?.supplyMarks; return (Array.isArray(marks) ? /** @type {Mark[]} */ (marks) : []).find((m) => m?.house === house); };

/** @param {Town} s @param {string} house @param {(ware: string, state: unknown) => boolean} counts @returns {import('./supplyLack.js').Supply | null} what of its stored lack counts, in the page's words */
function lackThatCounts(s, house, counts) {
  const mark = markOf(s, house);
  const wares = (Array.isArray(mark?.wares) ? mark.wares : []).filter((ware) => counts(ware, mark?.state));
  return wares.length > 0 ? said(storedLackSaid(s, { state: mark?.state, wares })) : null;
}

/**
 * What an institution that is short, or buys in, lacks for these goods. @param {Town} s @param {string} house @param {ReadonlyArray<string>} goods names as a card prints them
 * @returns {import('./supplyLack.js').Supply | null | undefined} null where it lacks nothing that goes into them; undefined where the tables do not say of all of them what goes into them
 */
export function lackForGoods(s, house, goods) {
  const known = goods.map((good) => waresOfLabel(good)), wares = known.flat();
  if (known.length === 0 || known.some((own) => !own.some((ware) => Object.hasOwn(GOODS_TABLE, ware) && GOODS_TABLE[ware].of)) || !markOf(s, house)) return undefined;
  const into = intoWares(wares);
  return lackThatCounts(s, house, (ware) => into.has(ware));
}

/**
 * Whether an institution lacks something for one of its services: the ware that the service sells or what that is made of; else, where it is short, what the service uses; and
 * the paper of whoever writes and prints, bought in or short.
 * @param {Town} s @param {string} house @param {unknown} name the service's @returns {boolean} the service then carries its institution's mark, whole
 */
export function lacksForService(s, house, name) {
  const row = serviceKindOf(name, house);
  if (!row) return false;
  const { uses } = row.entry, sold = waresSold(row.entry);
  if (sold.length > 0) { const into = intoWares(sold); return lackThatCounts(s, house, (w) => into.has(w)) !== null; }
  const used = new Set(uses ?? SERVICE_KINDS[row.kind].uses);
  return lackThatCounts(s, house, (w, state) => used.has(w) && (state !== 'bought' || w === 'paper')) !== null;
}

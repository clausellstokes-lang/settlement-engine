/**
 * lib/enhanceEvents.js: WHAT IS COUNTED OF THE ENHANCEMENT AND OF ITS CREDITS (the owner, 2026-12-26: "make sure all of this is hooked up to
 * telemetry"), one helper for each event of lib/analyticsEvents.js. Never a word of the field, of a text or of a name: a key, a band, a price in
 * credits, yes or no. `track` keeps the reader's consent and never throws. What the checkout itself says is sent from lib/stripe.js.
 */
import { track, EVENTS } from './analytics.js';

/** The band of a number: the first bound it does not pass names it. @param {ReadonlyArray<[number, string]>} bounds @param {string} over */
const bands = (bounds, over) => (/** @type {number} */ n) => bounds.find(([most]) => n <= most)?.[1] ?? over;
const DAY_MS = 24 * 60 * 60 * 1000;

const letters = bands([[0, 'none'], [200, 'short'], [1000, 'middle']], 'long');
const waited = bands([[1000, 'under_1s'], [3000, 'under_3s'], [10000, 'under_10s']], 'over_10s');
const texts = bands([[0, 'none'], [5, 'few'], [20, 'some']], 'many');
const credits = bands([[0, 'none'], [10, 'to_10'], [25, 'to_25'], [60, 'to_60']], 'over_60');
const age = bands([[DAY_MS, 'day'], [7 * DAY_MS, 'week'], [30 * DAY_MS, 'month']], 'older');

/** How long the words of the field are. @param {unknown} words */
export const fieldBand = (words) => letters(String(words ?? '').trim().length);
/** How old an enhancement is. @param {string | null | undefined} madeAt */
export const ageBand = (madeAt, now = Date.now()) => { const at = Date.parse(String(madeAt)); return Number.isFinite(at) ? age(Math.max(0, now - at)) : 'unknown'; };
/** @param {number | null | undefined} balance @param {boolean} [unlimited] */
export const balanceBand = (balance, unlimited = false) => (unlimited ? 'unlimited' : balance == null ? 'unknown' : credits(balance));

/** @typedef {'bookmark' | 'page' | 'head' | 'checkout'} Arrival */
/** @typedef {'page' | 'order' | 'pricing'} CreditsPlace */

export const sawPage = (/** @type {Arrival} */ from, /** @type {'open' | 'closed' | 'unsaved'} */ state, /** @type {boolean} */ enhanced) => track(EVENTS.ENHANCEMENT_PAGE_VIEWED, { from, state, enhanced });
/** @param {boolean} ok @param {string | undefined} tier the settlement's size @param {number} ms */
export const quoted = (ok, tier, ms) => track(EVENTS.ENHANCEMENT_QUOTED, { outcome: ok ? 'ok' : 'failed', size_band: tier || 'unknown', wait_band: waited(ms) });
export const choseScribe = (/** @type {string} */ choice) => track(EVENTS.ENHANCEMENT_CHOICE_CHANGED, { choice });
/** @param {{ choice: string, credits: number, enough: boolean, words: string }} order */
export const sawOrder = ({ choice, credits: price, enough, words }) => track(EVENTS.ENHANCEMENT_ORDER_SHOWN, { choice, credits: price, enough, field_band: fieldBand(words) });
export const leftOrder = (/** @type {string} */ choice, /** @type {boolean} */ enough) => track(EVENTS.ENHANCEMENT_ORDER_CLOSED, { choice, enough });
/** @param {{ choice: string, credits: number, again: boolean, words: unknown, own: number }} order `own`: how many texts are the maker's own */
export const ordered = ({ choice, credits: price, again, words, own }) => track(EVENTS.ENHANCEMENT_ORDERED, { choice, credits: price, again, field_band: fieldBand(words), own_words_band: texts(own) });
export const priceMoved = (/** @type {string} */ choice, /** @type {number} */ price) => track(EVENTS.ENHANCEMENT_PRICE_CHANGED, { choice, credits: price });
export const madePdf = (/** @type {'full' | 'players'} */ kind, /** @type {boolean} */ made, /** @type {string} */ madeAt) => track(EVENTS.ENHANCEMENT_PDF, { kind, outcome: made ? 'made' : 'failed', age_band: ageBand(madeAt) });
/** @param {string | undefined} kind the kind of the part (domain/editKit/partFields.js :: PART_KINDS) */
export const wroteOver = (kind) => track(EVENTS.ENHANCEMENT_TEXT_EDITED, { kind: kind ?? 'other' });
export const removed = (/** @type {string | null | undefined} */ madeAt) => track(EVENTS.ENHANCEMENT_REMOVED, { age_band: ageBand(madeAt) });
export const sawCredits = (/** @type {CreditsPlace} */ from, /** @type {string} */ band) => track(EVENTS.CREDITS_WINDOW_SHOWN, { from, balance_band: band });
export const chosePack = (/** @type {string} */ pack) => track(EVENTS.CREDITS_PACK_CHOSEN, { pack });

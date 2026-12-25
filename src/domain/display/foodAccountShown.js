/**
 * domain/display/foodAccountShown.js: THE FOOD ACCOUNT, ON THE PAGE AND IN THE PRINT (row 1515).
 *
 * The rows, the unit and the sentence under "Food security", moved whole and unchanged from the Economics page's view
 * (`components/new/tabs/economicsView.js`, which hands them on), so the printed dossier reads the same account. What is
 * brought in stands in it, and the lines add up.
 *
 * Pure: no randomness, no clock, no write.
 */
import { formatCount } from '../formatNumber.js';
import { deriveFoodBalance } from './dossierViewModel.js';
import { foodBarSegments } from './foodBalanceBar.js';
import { carriersOf } from './foodCarrier.js';
import { foodRowShown, foodBalanceShown } from './foodRowShown.js';
import { foodCarriersShown } from './tradeListDisplay.js';
import { tradeStoppedHere } from './chainStateShown.js';
import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 2, U1b (3): the druid's channel word by culture
import { upperFirst } from './labelCase.js';
import { famineOf } from '../facts/famine.js';
import { storesMonthsOf } from '../facts/storesMonths.js'; import { theftForWantOf } from '../facts/theftForWant.js';

/** F2 SHOWN A3: the food account's unit, printed once in its head (as Income sources prints "%"). */
export const FOOD_UNIT = 'lbs/day';

// ── the sentence and its bands (EconomicsTab :: foodSentence) ──
/** @param {number} x @param {ReadonlyArray<readonly [number, string]>} bands @param {string} top @returns {string} */
const shareWords = (x, bands, top) => (bands.find(([under]) => x < under) || [0, top])[1];
/** @type {ReadonlyArray<readonly [number, string]>} */
const GROWN_BANDS = Object.freeze([[0.15, 'less than a fifth'], [0.225, 'about a fifth'], [0.29, 'about a quarter'], [0.375, 'about a third'], [0.45, 'about two parts in five'], [0.55, 'about half'], [0.625, 'about three parts in five'], [0.7, 'about two parts in three'], [0.775, 'about three parts in four'], [0.85, 'about four parts in five'], [0.94, 'about nine parts in ten']]);
/** Magic's share: the lowest band says how small it can be (row 585). @type {ReadonlyArray<readonly [number, string]>} */
const MAGIC_BANDS = Object.freeze([[GROWN_BANDS[0][0], 'a very small part'], ...GROWN_BANDS.slice(1)]);
/** How far above its need a place grows: a little, more, else far more. */
const OVER_BOUNDS = Object.freeze({ little: 0.1, more: 0.3 });
/** @type {ReadonlyArray<readonly [number, string]>} */
const BROUGHT_BANDS = GROWN_BANDS.map(([under, w]) => [under, w === 'about half' ? 'about half the rest' : `${w} of the rest`]);
/** @param {number} pct @param {boolean} [famine] @param {unknown} [band] @param {boolean} [thieves] the crime page tells of theft of food for want @returns {string} */
const shortWords = (pct, famine = false, band = null, thieves = false) => (pct <= 0 ? (thieves ? 'Between them, nearly every household is fed.' : 'Between them, nobody goes short.') : band === 'secure' ? (famine ? 'Between them, nearly every household is fed for now.' : 'Between them, nearly every household is fed, and a bad season would leave some of them short.')
  : pct <= 5 ? (famine ? 'A few households still go short and are hungry.' : 'A few households still go short, and a bad season would leave more of them hungry.')
  : pct <= 15 ? (famine ? 'Some households still go short, and hunger is already here.' : 'Some households still go short, and a bad season would leave more of them hungry.')
  : pct <= 35 ? (famine ? 'Many households go short, and hunger is already here.' : 'Many households go short, and a bad season would bring real hunger.')
  : 'Most households go short, and people are hungry.');
/** @param {unknown} s @returns {boolean} */
function storesHeld(s) { const m = storesMonthsOf(s); return typeof m === 'number' && m >= 3; }
/**
 * EconomicsTab :: foodSentence, unchanged.
 * @param {any} s @param {any} eco @param {any} fb @param {{ deficitPct: number }} fbal @param {any} foodBar
 * @param {boolean} foodDeficit @param {boolean} foodSurplus @returns {string}
 */
export function foodSentenceOf(s, eco, fb, fbal, foodBar, foodDeficit, foodSurplus) {
  const name = s?.name || 'This place';
  const carriers = foodCarriersShown(carriersOf(s, eco), s?.economicViability?.metrics?.foodBalance?.importChannel);
  const channel = String(churchLineShown(foodBar.magicChannel, s)); const magic = fb.magicFoodOffset > 0 ? ` ${channel.charAt(0).toUpperCase()}${channel.slice(1)} provision makes up ${shareWords(fb.magicFoodOffset / Math.max(1, fb.dailyNeed), MAGIC_BANDS, 'nearly all')} of what it needs.` : '';
  if (!foodDeficit) {
    // the ladder sets a place of few kinds of food lower though nobody goes short: the sentence says why its label is not "Secure"
    const record = eco?.foodSecurity?.foodRecord, few = Number(record?.staple?.short) > 0 && !['secure', 'surplus'].includes(String(record?.band)), kept = Math.round(Number(record?.storageMonths)) >= 3;
    if (!foodSurplus) return `What is grown here${fb.importCoverage > 0 && carriers ? ' and brought in' : ''} covers each day's food${few ? ', though it is of few kinds' : ''}${kept ? '.' : few ? ' and little is put by against a bad year.' : ', with little put by against a bad year.'}`;
    const over = fb.surplus / Math.max(1, fb.dailyNeed);
    return `${name} grows ${over < OVER_BOUNDS.little ? 'a little more than it eats' : over < OVER_BOUNDS.more ? 'more than it eats' : 'far more than it eats'}${storesHeld(s) ? ', with some to put by against a bad year.' : ', though little of it is kept for a bad year.'}`;
  }
  const short = shortWords(fbal.deficitPct, famineOf(s).famine || tradeStoppedHere(s), eco?.foodSecurity?.foodRecord?.band, theftForWantOf(s) === true); // ROUND 2, wealth: not "nobody" beside theft of food for want of it
  if (!(fb.importCoverage > 0) || !carriers) return `No food comes into ${name} by trade.${magic} ${short}`;
  const grown = shareWords(fb.dailyProduction / Math.max(1, fb.dailyNeed), GROWN_BANDS, 'nearly all');
  const brought = shareWords(fb.importCoverage / (fb.rawDeficit || fb.importCoverage), BROUGHT_BANDS, 'nearly all the rest');
  return `${name} grows ${grown} of what it needs, and ${carriers} in ${brought}.${magic} ${short}`;
}

/**
 * The food account of one record: its rows (label and figure) and its sentence, with the balance they are read from.
 * @param {any} s the settlement record @param {any} eco the economic state the page reads
 * @returns {{ fb: any, food: { rows: Array<{ name: string, figure: string, need?: boolean }>, sentence: string } | null }}
 */
export function foodAccountOf(s, eco) {
  const fbRow = foodRowShown(s, !!carriersOf(s, eco)); const fb = /** @type {any} */ (foodBalanceShown(fbRow, s?.economicViability));
  if (!fb) return { fb, food: null };
  const fbal = fbRow ? { deficitPct: fbRow.deficitPct } : deriveFoodBalance(s);
  const foodBar = foodBarSegments(fb, fbal.deficitPct);
  const rows = [
    // F2 SHOWN A3 (L7, the chair's ruling of 2026-12-06, the owner may veto): each label in sentence case with no colon,
    // the unit once in the account's head ("lbs/day", FOOD_UNIT), bare figures, no "+"; the same labels, figures and order.
    { name: 'Production', figure: formatCount(fb.dailyProduction) },
    ...(fb.importCoverage > 0 ? [{ figure: formatCount(fb.importCoverage), name: 'Imported' }] : []),
    ...(fb.magicFoodOffset > 0 ? [{ figure: formatCount(fb.magicFoodOffset), name: upperFirst(`by ${churchLineShown(foodBar.magicChannel, s)} provision`) }] : []),
    { name: 'Need', figure: formatCount(fb.dailyNeed), need: true },
    ...(fb.deficit > 0 ? [{ name: 'Short', figure: formatCount(fb.deficit) }] : []),
  ];
  return { fb, food: { rows, sentence: foodSentenceOf(s, eco, fb, /** @type {any} */ (fbal), foodBar, fb.deficit > 0, fb.surplus > 0) } };
}

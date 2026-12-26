/**
 * tabs/dailyLifeView.js: THE DAILY LIFE TAB'S VIEW (LOOK WORLD A 2, 2026-12-15). What the Daily Life tab prints, read
 * through the same helpers it called before it was set in the kit's devices (DailyLifeTab.jsx). It computes nothing new:
 * every value is a record field, a helper's answer, or one of the tab's own inline derivations moved here UNCHANGED (the
 * pattern of proving/servicesView.js). The reads of the store, of the desks and of the food record stay in the tab, where
 * the censuses that classify it read them. The kit draws no colour of its own, so the facts' accents are not carried:
 * the page reads the words alone.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { foodWordPrinted } from '../../../domain/display/townText.js';
import { EMPTY_VALUE } from '../../theme.js';
import { STRESS_TYPE_META } from '../../../data/stressTypesMeta.js'; import { crisisNamePrinted } from '../../../domain/display/crisisNamePrinted.js';
import { statusCase, tokenCase } from '../../../domain/display/labelCase.js';
import { DAILY_LIFE_EMPTY_SLOT_TEXT } from '../../../domain/dailyLife.js';

/** A crisis by its one name (data/stressTypesMeta.js), as the Crisis page and the page that adds one print it. @param {string} type */
export const crisisNameOf = (type) => (Object.hasOwn(STRESS_TYPE_META, type) ? crisisNamePrinted(STRESS_TYPE_META[type].label) : tokenCase(type));

/** @param {unknown} text @returns {string} a slot's sentence, '' where it is empty or the empty marker */
export const printable = (text) => {
  const sentence = typeof text === 'string' ? text.trim() : '';
  return sentence && sentence !== DAILY_LIFE_EMPTY_SLOT_TEXT ? sentence : '';
};

/** A token's words, each capitalised, as the Culture fact prints them. @param {string} token */
const titleWords = (token) => token.replace(/_/g,' ').split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');

/**
 * The Food security fact's word: the one the Overview prints (`foodWordShown`: the band's own mark, or the label an old record
 * keeps), in the same case (NEW WORDS 6, rows 496 and 504).
 * @param {{ label: string } | null | undefined} shown
 */
export function foodLabelOf(shown) {
  return shown ? String(statusCase(foodWordPrinted(shown.label))) : '';
}

/**
 * THE FOUR FACTS THAT FRAME DAILY LIFE (chair ruling D1, 2026-10-30), A to Z by the label printed (LISTS 2, Part 15): Food security always;
 * the trade route, in the Forge's words, where the context has one; Culture where it has one that is not "random"; the
 * crises that stand, where any does. An empty value prints the empty marker, as the tile did.
 * @param {any} ctx the settlement's context with `hasSurplus` @param {string} foodLabel
 * @returns {Array<{ label: string, value: string }>}
 */
export function anchorFactsOf(ctx, foodLabel, food = true) {
  const rows = food ? [{ label: 'Food security', value: foodLabel }] : [];
  if (ctx.tradeRoute) rows.push({ label: 'Trade route', value: String(tokenCase(ctx.tradeRoute)) });
  if (ctx.culture && ctx.culture !== 'random') rows.push({ label: 'Culture', value: titleWords(ctx.culture) });
  if (ctx.stressTypes.length > 0) rows.push({ label: ctx.stressTypes.length > 1 ? 'Active crises' : 'Active crisis', value: orderByName(ctx.stressTypes.map(crisisNameOf), (w) => w).join(', ') });
  return orderByName(rows, (row) => row.label).map(({ label, value }) => ({ label, value: value || EMPTY_VALUE }));
}

/** Format the structured daily life result from the edge function into prose. */
export function formatDailyLifeResult(result) {
  if (typeof result === 'string') return result;
  if (!result) return null;
  const parts = [result.dawn, result.morning, result.midday, result.evening, result.night].filter(Boolean);
  return parts.join('\n\n');
}

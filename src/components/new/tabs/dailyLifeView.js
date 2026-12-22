/**
 * tabs/dailyLifeView.js: THE DAILY LIFE TAB'S VIEW (LOOK WORLD A 2, 2026-12-15). What the Daily Life tab prints, read
 * through the same helpers it called before it was set in the kit's devices (DailyLifeTab.jsx). It computes nothing new:
 * every value is a record field, a helper's answer, or one of the tab's own inline derivations moved here UNCHANGED (the
 * pattern of proving/servicesView.js). The reads of the store, of the desks and of the food record stay in the tab, where
 * the censuses that classify it read them. The kit draws no colour of its own, so the facts' accents are not carried:
 * the page reads the words alone.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { EMPTY_VALUE } from '../../theme.js';
import { DAILY_LIFE_EMPTY_SLOT_TEXT } from '../../../domain/dailyLife.js';

export const STRESS_LABELS = {
  under_siege:'Under Siege', famine:'Famine', occupied:'Occupied',
  politically_fractured:'Fractured', indebted:'Indebted',
  recently_betrayed:'Betrayed', infiltrated:'Infiltrated',
  plague_onset:'Disease', succession_void:'Succession Void',
  monster_pressure:'Monster Threat', insurgency:'Insurgency',
  religious_conversion:'Religious Crisis', slave_revolt:'Slave Revolt',
  wartime:'Wartime', mass_migration:'Mass Migration',
};

/** @param {unknown} text @returns {string} a slot's sentence, '' where it is empty or the empty marker */
export const printable = (text) => {
  const sentence = typeof text === 'string' ? text.trim() : '';
  return sentence && sentence !== DAILY_LIFE_EMPTY_SLOT_TEXT ? sentence : '';
};

/** A token's words, each capitalised, as the Access and Culture facts printed them. @param {string} token */
const titleWords = (token) => token.replace(/_/g,' ').split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');

/**
 * The Food fact's word: the food label's ONE home (tonightSheet.js :: foodBandOf) where the record has a band, else the
 * tab's own percent ladder (ROUND THREE item 2b).
 * @param {{ label: string } | null | undefined} foodBand @param {{ foodDeficit: number, hasSurplus: boolean }} ctx
 */
export function foodLabelOf(foodBand, ctx) {
  return foodBand ? foodBand.label :
    ctx.foodDeficit > 35 ? 'Severe' :
    ctx.foodDeficit > 20 ? 'Serious' :
    ctx.foodDeficit > 10 ? 'Strained' :
    ctx.foodDeficit > 0  ? 'Tightening' :
    ctx.hasSurplus ? 'Surplus' : 'Adequate';
}

/**
 * THE FOUR FACTS THAT FRAME DAILY LIFE (chair ruling D1, 2026-10-30), A to Z by the label printed (LISTS 2, Part 15): Food always;
 * Access where the context has a trade route; Culture where it has one that is not "random"; Active stress where any
 * stress stands. An empty value prints the empty marker, as the tile did.
 * @param {any} ctx the settlement's context with `hasSurplus` @param {string} foodLabel
 * @returns {Array<{ label: string, value: string }>}
 */
export function anchorFactsOf(ctx, foodLabel) {
  const rows = [{ label: 'Food', value: foodLabel }];
  if (ctx.tradeRoute) rows.push({ label: 'Access', value: titleWords(ctx.tradeRoute) });
  if (ctx.culture && ctx.culture !== 'random') rows.push({ label: 'Culture', value: titleWords(ctx.culture) });
  if (ctx.stressTypes.length > 0) rows.push({ label: 'Active stress', value: orderByName(ctx.stressTypes.map(t => STRESS_LABELS[t] || t), (w) => w).join(', ') });
  return orderByName(rows, (row) => row.label).map(({ label, value }) => ({ label, value: value || EMPTY_VALUE }));
}

/** Format the structured daily life result from the edge function into prose. */
export function formatDailyLifeResult(result) {
  if (typeof result === 'string') return result;
  if (!result) return null;
  const parts = [result.dawn, result.morning, result.midday, result.evening, result.night].filter(Boolean);
  return parts.join('\n\n');
}

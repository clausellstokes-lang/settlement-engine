/**
 * lib/enhanceServer.js: WHAT THE ENHANCEMENT PAGE ASKS OF THE SERVER, besides the run itself (lib/ai.js): the price of each choice for one
 * settlement, the list of the enhancements that settlement has had, and the kept copy of one of them for its two PDFs. Asking charges nothing.
 * Loaded with the page's own code and by nothing the first paint draws.
 */
import { supabase, isConfigured } from './supabase.js';
import { withoutAges } from '../domain/people/ageStaysHere.js';
import { enhanceChoiceOf } from '../config/enhanceChoices.js';

/** @typedef {{ choices: Record<string, number>, free: string | null }} Quote */
/** @typedef {{ id: string, madeAt: string, choice: string, credits: number }} KeptRow */

/**
 * The credits each choice costs for this settlement, as it would be sent, and the choice that is free for this account, if one is. An answer
 * that is not whole is no answer: a price is never guessed.
 * @param {object} settlement @returns {Promise<Quote>}
 */
export async function quoteEnhancement(settlement) {
  if (!isConfigured) throw new Error('No price without a server.');
  const { data, error } = await supabase.functions.invoke('generate-narrative', { body: { type: 'quote', settlement: withoutAges(settlement) } });
  if (error) throw error;
  /** @type {Record<string, number>} */
  const choices = {};
  for (const c of Array.isArray(data?.choices) ? data.choices : []) {
    if (enhanceChoiceOf(c?.key) && Number.isInteger(c.credits) && c.credits >= 0) choices[c.key] = c.credits;
  }
  if (data?.ok !== true || !Object.keys(choices).length) throw new Error('The price did not arrive whole.');
  return { choices, free: enhanceChoiceOf(data.free) ? data.free : null };
}

/** The database's answers that say the table does not stand yet: no rows then, and no error. */
const NO_TABLE = new Set(['42P01', 'PGRST205', 'PGRST204']);

/** @param {any} row @returns {KeptRow} */
export const keptRowOf = (row) => ({ id: String(row.id), madeAt: String(row.made_at), choice: String(row.choice ?? ''), credits: Number(row.credits) || 0 });

/**
 * The enhancements of one settlement, the newest first, without their copies. @param {string | number} saveId @returns {Promise<KeptRow[]>}
 */
export async function listEnhancements(saveId) {
  if (!isConfigured) return [];
  const { data, error } = await supabase.from('settlement_enhancements').select('id, made_at, choice, credits')
    .eq('settlement_id', String(saveId)).order('made_at', { ascending: false });
  if (error) {
    if (NO_TABLE.has(error.code)) return [];
    throw error;
  }
  return (data || []).filter((row) => row?.id != null && row.made_at).map(keptRowOf);
}

/**
 * The settlement as it was sent and as it came back. @param {string} id
 * @returns {Promise<{ name: string, tier: string, data: any, dossier_edits: any, narration: any }>}
 */
export async function readEnhancementCopy(id) {
  const { data, error } = await supabase.from('settlement_enhancements').select('copy').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data?.copy?.data) throw new Error('This enhancement has no copy.');
  return data.copy;
}

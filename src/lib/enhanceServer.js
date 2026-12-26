/**
 * lib/enhanceServer.js: WHAT THE ENHANCEMENT PAGE AND THE PAGE "EXPORTS" ASK OF THE SERVER, besides the run itself (lib/ai.js): the price of each
 * choice for one settlement, the list of the enhancements that settlement has had, and what each of an enhancement's two PDFs is made of. Asking
 * charges nothing. Loaded with those pages' own code and by nothing the first paint draws.
 */
import { supabase, isConfigured } from './supabase.js';
import { withoutAges } from '../domain/people/ageStaysHere.js';
import { enhanceChoiceOf } from '../config/enhanceChoices.js';

/** @typedef {{ choices: Record<string, number>, open: boolean }} Quote `open`: this account may buy and enhance although the site's switch is closed */
/** @typedef {{ id: string, madeAt: string, choice: string, credits: number, laid?: boolean }} KeptRow `laid`: it was laid on its settlement, by whichever page */

/** The enhancement a run was to go on from is gone. */
export const CONTINUES_UNKNOWN = 'continues_unknown';

/** What a function answered with its refusal, or null. @param {any} error @returns {Promise<any>} */
const answerIn = async (error) => { try { return await error?.context?.clone?.().json(); } catch { return null; } };

/**
 * The credits each choice costs for this settlement, as it would be sent. An answer that is not whole is no answer: a price is never guessed.
 * @param {string} saveId the server works from the maker's own words of that row too @param {object} settlement
 * @param {string | null} [continuesFrom] the enhancement it goes on from @returns {Promise<Quote>}
 */
export async function quoteEnhancement(saveId, settlement, continuesFrom = null) {
  if (!isConfigured) throw new Error('No price without a server.');
  const { data, error } = await supabase.functions.invoke('generate-narrative', { body: { type: 'quote', settlementId: saveId, settlement: withoutAges(settlement), ...(continuesFrom ? { continuesFrom } : {}) } });
  if (error) throw Object.assign(error, { code: (await answerIn(error))?.code });
  /** @type {Record<string, number>} */
  const choices = {};
  for (const c of Array.isArray(data?.choices) ? data.choices : []) {
    if (enhanceChoiceOf(c?.key) && Number.isInteger(c.credits) && c.credits > 0) choices[c.key] = c.credits;
  }
  if (data?.ok !== true || !Object.keys(choices).length) throw Object.assign(new Error('The price did not arrive whole.'), { code: data?.code });
  return { choices, open: data.open === true };
}

/** The database's answers that say the table does not stand yet: no rows then, and no error. */
const NO_TABLE = new Set(['42P01', 'PGRST205', 'PGRST204']);

/** @param {any} row @returns {KeptRow} */
export const keptRowOf = (row) => ({ id: String(row.id), madeAt: String(row.made_at), choice: String(row.choice ?? ''), credits: Number(row.credits) || 0, laid: row.laid !== false });

/**
 * The enhancements of one settlement, the newest first, without their copies. @param {string | number} saveId @returns {Promise<KeptRow[]>}
 */
export async function listEnhancements(saveId) {
  if (!isConfigured) return [];
  const { data, error } = await supabase.from('settlement_enhancements').select('id, made_at, choice, credits, laid')
    .eq('settlement_id', String(saveId)).order('made_at', { ascending: false });
  if (error) {
    if (NO_TABLE.has(error.code)) return [];
    throw error;
  }
  return (data || []).filter((row) => row?.id != null && row.made_at).map(keptRowOf);
}

/**
 * The settlement as it was sent and as it came back, for the full PDF. @param {string} id
 * @returns {Promise<{ name: string, tier: string, data: any, dossier_edits: any, narration: any }>}
 */
export async function readEnhancementCopy(id) {
  const { data, error } = await supabase.from('settlement_enhancements').select('copy').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!data?.copy?.data) throw new Error('This enhancement has no copy.');
  return data.copy;
}

/**
 * The same as a reader may see it, everything secret or hidden taken out by the server itself, for the players' PDF. No answer is an error: that PDF
 * is never made of the maker's own copy. @param {string} id @returns {Promise<any>}
 */
export async function readPlayersCopy(id) {
  const { data, error } = await supabase.rpc('enhancement_players_copy', { p_enhancement: id });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('No copy for the players came.');
  return row;
}

/** The server's word on a settlement's newest run. @param {string} saveId @returns {Promise<{ state: 'working' | 'finished' | 'given_back' | 'unknown', enhancement: any, creditsBack: number }>} */
export async function askRun(saveId) {
  if (!isConfigured) return { state: 'unknown', enhancement: null, creditsBack: 0 };
  const { data, error } = await supabase.functions.invoke('generate-narrative', { body: { type: 'run', settlementId: saveId } });
  if (error) throw error;
  return { state: data?.state ?? 'unknown', enhancement: data?.enhancement ?? null, creditsBack: Number.isInteger(data?.creditsBack) && data.creditsBack > 0 ? data.creditsBack : 0 };
}

/** An enhancement that stands on its settlement is not laid again by itself. @param {string} id */
export async function markLaid(id) {
  if (!isConfigured) return;
  const { error } = await supabase.rpc('mark_enhancement_laid', { p_enhancement: id });
  if (error) throw error;
}

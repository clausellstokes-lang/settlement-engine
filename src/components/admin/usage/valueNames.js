/** valueNames.js - plain names for the values, tasks and jobs that come from the database as codes. */
import { SIZE_LABEL } from '../../../config/tierFacts.js';

const SHARES = Object.freeze({ none: 'None', under_10: 'Under 10%', '10_to_24': '10 to 24%', '25_to_49': '25 to 49%', '50_or_more': 'Half or more' });
const COUNTS = Object.freeze({ '3_to_5': '3 to 5', '6_or_more': '6 or more' });

/** @type {Readonly<Record<string, Readonly<Record<string, string>>>>} */
const VALUES = Object.freeze({
  size: SIZE_LABEL,
  population: { hamlet_lt100: 'Under 100', village_100_500: '100 to 499', small_town_500_2k: '500 to 1,999', town_2k_10k: '2,000 to 9,999', city_gt_10k: '10,000 or more' },
  crisis: { occupied: 'Under occupation', indebted: 'Indebted to outside power', plague_onset: 'Disease outbreak', monster_pressure: 'Beast and raider threat' },
  monsters: { heartland: 'Safe heartland', frontier: 'Active frontier', plagued: 'Embattled region' },
  culture: { east_asian: 'East Asian', south_asian: 'South Asian', west_african: 'West African', east_african: 'East African' },
  age: { new: 'Newly founded', under_50: 'Under 50 years', '50_to_199': '50 to 199 years', '200_to_499': '200 to 499 years', '500_or_more': '500 years or more' },
  resources: { left: 'Left to the forge' },
  // how a settlement stands (forgedValues.js :: BALANCE_VALUES); a word without a row here is printed as the site prints it
  dearer: SHARES, cheaper: SHARES, stopped: COUNTS, short: COUNTS, bought: COUNTS, conflicts: COUNTS,
  top_price: { less: 'Less than usual', quarter_more: 'A quarter more', half_more: 'One and a half times' },
  food: { deficit_active_famine: 'Active famine', import_dependent: 'Import-dependent' },
  defence: { well_defended: 'Well-defended' }, strongest: { labor: 'Labour' },
  lead: { far: 'Far ahead', alone: 'The only one' },
  unity: { gains: 'Gains by it', loses: 'Loses by it' },
  // the page and the field as they stand on the page (domain/editKit/partFields.js; copy/townPages.js)
  suggestion: {
    founding_reason: 'Founding: origin', founding_founded_by: 'Founding: founded by', founding_initial_challenge: 'Founding: early trial', founding_overcoming: 'Founding: how it survived', founding_stress_note: 'Founding: note on the crisis',
    event_name: 'Past event: name', event_description: 'Past event: what happened', event_lasting_effects: 'Past event: lasting effects', event_plot_hooks: 'Past event: hook',
    tension_description: 'Tension', tension_plot_hooks: 'Tension: hook', person_active_constraint: 'NPC: constraint, when editing', tie_description: 'NPC relationship', tie_tension: 'NPC relationship: tension',
    quarrel_issue: 'Conflict: issue', quarrel_stakes: 'Conflict: at stake', quarrel_plot_hooks: 'Conflict: hook', recent_conflict_recent_conflict: 'Recent conflict',
    arrival_arrival_scene: 'Arrival scene', origin_settlement_reason: 'Settlement origin', pressure_pressure_sentence: 'Pressure', character_historical_character: 'Character',
    power_desc: 'Power', power_tie_narrative: 'Ties between the powers', guard_guard_effectiveness_desc: 'Guard assessment', order_safety_desc: 'Public order', crime_pattern_desc: 'Crime pattern',
    income_desc: 'Income source', outlook_hook_hook: 'Plot hook', defense_hook_line: 'Plot hook: defence', rumour_words: 'Rumour',
    npc_role: 'NPC: role', npc_temperament: 'NPC: temperament', npc_flaw: 'NPC: flaw', npc_goal_short: 'NPC: wants now', npc_goal_long: 'NPC: wants in life',
    npc_secret: 'NPC: secret', npc_presentation: 'NPC: how they deal', npc_hook: 'NPC: hook', npc_constraint: 'NPC: constraint',
  },
});
/** The tables of "Balance", in their order. @type {Readonly<Record<string, string>>} */
export const BALANCE_NAMES = Object.freeze({
  dearer: 'Share of prices above the usual', cheaper: 'Share of prices below the usual', top_price: 'Highest price', stopped: 'Institutions stopped', short: 'Institutions short of something',
  bought: 'Trade dependent institutions', prosperity: 'Prosperity', health: 'Health', food: 'Food security', safety: 'Safety', defence: 'Defence', legitimacy: 'Legitimacy',
  strongest: 'Strongest power', lead: 'Its lead over the second', unity: 'Its people’s unity', conflicts: 'Conflicts between powers',
});
/** @type {Readonly<Record<string, string>>} */
const TASKS = Object.freeze({ narrative: 'Enhancement', dailyLife: 'Daily life', progression: 'Account of progress' });
/** @type {Readonly<Record<string, string>>} */
const JOBS = Object.freeze({
  'account-deletions-daily': 'Accounts due for deletion', 'account-deletion-cleanup-hourly': 'What is left of deleted accounts', 'analytics-prune-monthly': 'Old usage records deleted (monthly)',
  'analytics-rollup-daily': 'Usage cohorts of the day', 'usage-totals-daily': 'Usage totals of the day', 'client-error-events-prune-daily': 'Old crash reports deleted', 'credit-balance-reconcile-daily': 'Credit balances checked',
  'founder-transfer-due': 'Founders’ chairs due to pass on', 'operator-message-delivery-five-minute': 'Messages delivered', 'payment-refund-recovery-five-minute': 'Refunds recovered',
  'cleanup-ai-generate-rate-limits': 'Old AI limits cleared', 'cleanup-ai-spend-reservations': 'Old AI spending holds cleared', 'cleanup-dossier-verify-rate-limits': 'Old purchase check limits cleared',
  'cleanup-email-rate-limits': 'Old email limits cleared', 'cleanup-recovery-rate-limits': 'Old account recovery limits cleared', 'cleanup-token-buckets': 'Old request limits cleared',
  'cleanup-user-action-rate-limits': 'Old limits on actions cleared', 'purge-dossier-purchases': 'Old settlement purchases deleted', 'purge-expired-plan-assets': 'Old frozen settlements and campaigns deleted',
  'settlement-versions-daily': 'Versions of the day kept', 'pricing-resync-nightly': 'AI prices read again', 'retention-warning-nightly': 'Warnings before saved settlements are deleted',
});

/** @param {Readonly<Record<string, string>>|undefined} map @param {string} code */
const own = (map, code) => (map && Object.hasOwn(map, code) ? map[code] : undefined);
/** A code without a name of its own, written as words. @param {string} code */
const words = (code) => { const t = code.replace(/[_-]+/g, ' ').trim(); return t ? t[0].toUpperCase() + t.slice(1) : '–'; };

/** @param {string} field @param {unknown} value */
export const valueName = (field, value) => own(own(/** @type {any} */ (VALUES), field), String(value ?? '')) || words(String(value ?? ''));
/** @param {unknown} code */
export const taskName = (code) => own(TASKS, String(code ?? '')) || (code === 'few' ? 'Fewer than three people' : words(String(code ?? '')));
/** @param {unknown} code */
export const hasJobName = (code) => own(JOBS, String(code ?? '')) !== undefined;
/** @param {unknown} code */
export const jobName = (code) => own(JOBS, String(code ?? '')) || words(String(code ?? ''));

/** valueNames.js - plain names for the values, tasks and jobs that come from the database as codes. */
import { SIZE_LABEL } from '../../../config/tierFacts.js';

/** @type {Readonly<Record<string, Readonly<Record<string, string>>>>} */
const VALUES = Object.freeze({
  size: SIZE_LABEL,
  population: { hamlet_lt100: 'Under 100', village_100_500: '100 to 499', small_town_500_2k: '500 to 1,999', town_2k_10k: '2,000 to 9,999', city_gt_10k: '10,000 or more' },
  crisis: { occupied: 'Under occupation', indebted: 'Indebted to an outside power', plague_onset: 'Disease outbreak', monster_pressure: 'Beasts and raiders' },
  monsters: { heartland: 'Safe heartland', frontier: 'Active frontier', plagued: 'Embattled region' },
  culture: { east_asian: 'East Asian', south_asian: 'South Asian', west_african: 'West African', east_african: 'East African' },
  age: { new: 'Newly founded', under_50: 'Under 50 years', '50_to_199': '50 to 199 years', '200_to_499': '200 to 499 years', '500_or_more': '500 years or more' },
  resources: { left: 'Left to the forge' },
});
/** @type {Readonly<Record<string, string>>} */
const TASKS = Object.freeze({ narrative: 'Narration', dailyLife: 'Daily life', progression: 'Account of progress' });
/** @type {Readonly<Record<string, string>>} */
const JOBS = Object.freeze({
  'account-deletions-daily': 'Accounts due for deletion', 'account-deletion-cleanup-hourly': 'Rests of deleted accounts', 'analytics-prune-monthly': 'Old usage records deleted (monthly)',
  'analytics-rollup-daily': 'Usage cohorts of the day', 'usage-totals-daily': 'Usage totals of the day', 'client-error-events-prune-daily': 'Old crash reports deleted', 'credit-balance-reconcile-daily': 'Credit balances checked',
  'founder-transfer-due': 'Founder seats due to pass on', 'operator-message-delivery-five-minute': 'Messages delivered', 'payment-refund-recovery-five-minute': 'Refunds recovered',
  'pricing-resync-nightly': 'AI prices read again', 'retention-warning-nightly': 'Warnings before saves are deleted',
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
export const jobName = (code) => own(JOBS, String(code ?? '')) || words(String(code ?? ''));

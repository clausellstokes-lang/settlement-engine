/**
 * usageReports.js - the developer page's reads, all through the admin-actions function.
 * In a development build the answers come from window.__USAGE_FIXTURE__ when that is set.
 */
import { supabase } from './supabase.js';

/**
 * @typedef {{ days: number|null, from: string, to: string, account: string[], device: string[],
 *   version: string|null, staff: boolean, compare: boolean, fields?: string[], way?: 'out'|'chosen', field?: string,
 *   size?: string|null, culture?: string|null, crisis?: string|null, moment?: string|null }} UsageChoice  from and to are days, both included; the last seven are asked by the
 *   tables of what people choose and of how settlements stand alone
 * @typedef {Record<string, any>} UsageRow
 * @typedef {{ rows: UsageRow[], before: UsageRow[]|null, refreshedAt: string|null }} UsageAnswer
 */

/** @returns {Record<string, any>|null} */
function fixture() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  return /** @type {any} */ (window).__USAGE_FIXTURE__ || null;
}

/** @param {Record<string, any>} set @param {Record<string, any>} body */
function answerFrom(set, body) {
  if (body.action !== 'get_usage_report') return set.admin?.[body.dashboard || body.action] || { rows: [] };
  const held = set[body.report] || { rows: [] };
  return { rows: held.rows, before: body.compare ? held.before || null : null, refreshedAt: set.refreshedAt || null };
}

/**
 * One admin action. Throws with the server's own sentence when it is refused.
 * @param {Record<string, any>} body
 * @returns {Promise<any>}
 */
export async function callAdmin(body) {
  const set = fixture();
  if (set) return answerFrom(set, body);
  if (!supabase) throw new Error('The server is not set up in this build');
  const { data, error } = await supabase.functions.invoke('admin-actions', { body });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

/** The first moment of a day, or of the day after it, in UTC. @param {string} day @param {number} [add] */
export function dayStart(day, add = 0) {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + add * 864e5).toISOString();
}

/**
 * One usage report. The span sent ends at the first moment of the day after the last one chosen.
 * @param {string} report
 * @param {UsageChoice} choice
 * @returns {Promise<UsageAnswer>}
 */
export async function readUsageReport(report, choice) {
  const data = await callAdmin({
    action: 'get_usage_report',
    report,
    from: dayStart(choice.from),
    to: dayStart(choice.to, 1),
    filter: {
      account: choice.account.length ? choice.account : null,
      device: choice.device.length ? choice.device : null,
      version: choice.version || null,
      staff: choice.staff,
      ...(choice.fields ? { fields: choice.fields } : {}), ...(choice.way ? { way: choice.way } : {}), ...(choice.field ? { field: choice.field } : {}),
      ...(choice.size ? { size: choice.size } : {}), ...(choice.culture ? { culture: choice.culture } : {}),
      ...(choice.crisis ? { crisis: choice.crisis } : {}), ...(choice.moment ? { moment: choice.moment } : {}),
    },
    compare: choice.compare,
  });
  return {
    rows: Array.isArray(data?.rows) ? data.rows : [],
    before: Array.isArray(data?.before) ? data.before : null,
    refreshedAt: data?.refreshedAt || null,
  };
}

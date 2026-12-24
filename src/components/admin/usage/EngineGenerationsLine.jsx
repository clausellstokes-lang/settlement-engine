/**
 * EngineGenerationsLine.jsx - ONE LINE: the engine service's generations today and this month,
 * by op and outcome (report_engine_generations, migration 205). It has its own two spans and
 * does not follow the filter bar.
 */
import { callAdmin } from '../../../lib/usageReports.js';
import { FS, SECOND, SP, sans } from '../../theme.js';
import { useAsked } from './UsageData.jsx';
import { fmtInt, num } from './usageMath.js';

/** @typedef {{ op: string, outcome: string, generations_today: number|string, generations_month: number|string }} EngineGenerationRow */

/** @returns {Promise<EngineGenerationRow[]>} */
async function readEngineGenerations() {
  const data = await callAdmin({ action: 'get_analytics_dashboard', dashboard: 'engine_generations' });
  return Array.isArray(data?.rows) ? data.rows : [];
}

/** @param {{ read?: () => Promise<EngineGenerationRow[]> }} [props] `read` is a seam for tests */
export default function EngineGenerationsLine({ read = readEngineGenerations } = {}) {
  const { error, data: rows } = useAsked('engine_generations', read);
  const style = { margin: `0 0 ${SP.sm}px`, fontSize: FS.sm, color: SECOND, fontFamily: sans };
  if (error) return <p data-testid="engine-generations-line" style={style}>Forging on the server: the count did not load. Reload the page.</p>;
  if (!rows) return <p data-testid="engine-generations-line" style={style}>Reading this count…</p>;
  const today = rows.reduce((sum, r) => sum + num(r.generations_today), 0);
  const month = rows.reduce((sum, r) => sum + num(r.generations_month), 0);
  const missed = rows.filter((r) => r.outcome !== 'ok'); // refused or failed: every outcome but one
  const missedToday = missed.reduce((sum, r) => sum + num(r.generations_today), 0);
  const missedMonth = missed.reduce((sum, r) => sum + num(r.generations_month), 0);
  return (
    <p data-testid="engine-generations-line" style={style}>
      Forging on the server: {fmtInt(today)} calls today, {fmtInt(month)} this month. Failed or refused: {fmtInt(missedToday)} today, {fmtInt(missedMonth)} this month.
    </p>
  );
}

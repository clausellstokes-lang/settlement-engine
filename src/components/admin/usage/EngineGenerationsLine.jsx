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
  if (error) return <p data-testid="engine-generations-line" style={style}>Engine generations: couldn’t load ({error}). (Needs migration 205 deployed.)</p>;
  if (!rows) return <p data-testid="engine-generations-line" style={style}>Engine generations: loading…</p>;
  const today = rows.reduce((sum, r) => sum + num(r.generations_today), 0);
  const month = rows.reduce((sum, r) => sum + num(r.generations_month), 0);
  const parts = rows.map((r) => `${r.op} ${r.outcome} ${fmtInt(r.generations_today)} / ${fmtInt(r.generations_month)}`);
  return (
    <p data-testid="engine-generations-line" style={style}>
      Engine generations (today / this month): {fmtInt(today)} / {fmtInt(month)}{parts.length ? `; ${parts.join(' · ')}` : ''}
    </p>
  );
}

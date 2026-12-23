/** OlderTable.jsx - one of the older reports, which follow the dates of the filter bar and nothing else of it. */
import { callAdmin } from '../../../lib/usageReports.js';
import { useAsked, useUsage } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import { span } from './notes.js';

/** @param {string} key */
const headOf = (key) => { const t = key === 'n' ? 'times' : key.replace(/_/g, ' '); return t[0].toUpperCase() + t.slice(1); };

/** @param {{ action: string, heading: string, columns: string[], numbers: string[], what: string, heads?: Record<string, string> }} props heads: a plainer name for a column */
export default function OlderTable({ action, heading, columns, numbers, what, heads = {} }) {
  const { choice, stamp } = useUsage();
  const { from, to } = choice;
  const { loading, error, data } = useAsked(JSON.stringify([stamp, action, from, to]), () => callAdmin({ action, from, to }));
  return (
    <UsageTable id={action} heading={heading} loading={loading} error={error} rows={Array.isArray(data?.rows) ? data.rows : []}
      columns={columns.map((key) => ({ key, head: heads[key] || headOf(key), num: numbers.includes(key), ...(typeof data?.rows?.[0]?.[key] === 'boolean' ? { show: (/** @type {any} */ r) => (r[key] ? 'yes' : 'no') } : null) }))}
      note={`${what} Only the dates above reach this table. ${span(choice)}`} />
  );
}

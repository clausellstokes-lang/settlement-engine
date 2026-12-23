/** OtherTabs.jsx - "Forged", "Money and AI" and the jobs of "Server". */
import { useState } from 'react';
import { CHOSEN_FIELDS } from '../../../lib/forgedValues.js';
import { purchasesOpen } from '../../../lib/launchGate.js';
import { useReport, useUsage } from './UsageData.jsx';
import UsageTable, { StateLine } from './UsageTable.jsx';
import EngineGenerationsLine from './EngineGenerationsLine.jsx';
import OlderTable from './OlderTable.jsx';
import Combinations from './Combinations.jsx';
import { FEW_NAME, FIELD_NAMES, FIRST_TOGETHER, isFew, fmtInt, fmtShare, fmtWhen, num, plain, share } from './usageMath.js';
import { span } from './notes.js';
import { jobName, taskName, valueName } from './valueNames.js';

const FIRST = ['size', 'culture', 'crisis', 'trade_route'];
/** @param {string} f */
const place = (f) => (FIRST.includes(f) ? FIRST.indexOf(f) : FIRST.length);

export function ForgedTab() {
  const { choice } = useUsage();
  const [together, setTogether] = useState(FIRST_TOGETHER);
  const combos = useReport('combos', { compare: false, device: [], version: null, ...together });
  const chosen = useReport('chosen', { compare: false });
  const forged = useReport('forged');
  // Where nobody chose a value it says nought, unless a row was folded away or the read failed: then nothing is known.
  const none = chosen.loading || chosen.error || chosen.rows.some((r) => isFew(r.field)) ? null : 0;
  const byHand = (/** @type {string} */ field, /** @type {any} */ r) => chosen.rows.find((c) => c.field === field && c.value === r.value)?.n ?? none;
  const fields = [...new Set(forged.rows.filter((r) => !isFew(r.field)).map((r) => String(r.field)))].sort((a, b) => place(a) - place(b) || (a < b ? -1 : 1));
  const under = forged.rows.some((r) => isFew(r.field)) ? ` Answers with ${FEW_NAME.toLowerCase()} behind them are left out of these tables.` : '';
  if (!fields.length) return <><StateLine loading={forged.loading} error={forged.error} empty />{under && <p>{under}</p>}</>;
  return (
    <><Combinations combos={combos} together={together} onChange={setTogether} />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', columnGap: 24 }}>
      {fields.map((field) => {
        const rows = forged.rows.filter((r) => r.field === field);
        const all = rows.reduce((sum, r) => sum + num(r.n), 0);
        return (
          <UsageTable key={field} id={`forged-${field}`} heading={plain(FIELD_NAMES, field)} rows={rows} sort={{ key: 'n', down: true }} rowKey={(r) => String(r.value)}
            note={`${field === 'crisis' ? 'Settlements forged, by crisis: one with two crises counts under each, and the share is of all these counts.' : `Settlements forged, each counted under its own ${plain(FIELD_NAMES, field).toLowerCase()}.`}${under} ${span(choice)}`}
            columns={[
              { key: 'value', head: plain(FIELD_NAMES, field), wide: true, value: (r) => valueName(field, r.value), show: (r) => valueName(field, r.value) }, { key: 'n', head: 'Forged', num: true },
              { key: 'share', head: 'Share', num: true, value: (r) => share(r.n, all), show: (r) => fmtShare(share(r.n, all)) },
              ...(CHOSEN_FIELDS.includes(field) ? [{ key: 'chosen', head: 'Chosen by hand', num: true, value: (/** @type {any} */ r) => byHand(field, r), show: (/** @type {any} */ r) => fmtInt(byHand(field, r)) }] : []),
            ]} />
        );
      })}
    </div></>
  );
}

export function MoneyTab() {
  const { choice } = useUsage();
  const ai = useReport('ai');
  const usd = (/** @type {any} */ v) => (v == null ? '–' : `$${num(v).toFixed(2)}`);
  return (
    <div>
      <EngineGenerationsLine />
      <UsageTable id="ai" heading="AI" {...ai} sort={{ key: 'cost_usd', down: true }} rowKey={(r) => String(r.task)}
        note={`Calls to the AI by task, those that failed, the credits spent and what the calls cost. A call names no device and no version, so under those two filters nothing stands here. ${span(choice)}`}
        columns={[
          { key: 'task', head: 'Task', value: (r) => taskName(r.task), show: (r) => taskName(r.task) }, { key: 'calls', head: 'Calls', num: true }, { key: 'failed', head: 'Failed', num: true },
          { key: 'share', head: 'Share failed', num: true, value: (r) => share(r.failed, r.calls), show: (r) => fmtShare(share(r.failed, r.calls)) },
          { key: 'credits', head: 'Credits', num: true }, { key: 'cost_usd', head: 'Cost', num: true, show: (r) => usd(r.cost_usd) },
        ]} />
      {purchasesOpen() && <Purchases />}
      <OlderTable action="get_referral_funnel" heading="Referrals" columns={['bucket', 'intents_recorded', 'referrals_granted', 'referrals_clawed_back']}
        numbers={['intents_recorded', 'referrals_granted', 'referrals_clawed_back']}
        heads={{ bucket: 'Day', intents_recorded: 'Begun', referrals_granted: 'Granted', referrals_clawed_back: 'Taken back' }} what="Referrals begun, granted and taken back, from the referral tables." />
    </div>
  );
}

function Purchases() {
  const { choice } = useUsage();
  const actions = useReport('actions');
  return (
    <UsageTable id="purchases" heading="Purchases" {...actions} rows={actions.rows.filter((r) => r.action === 'checkout')} rowKey={(r) => String(r.action)}
      note={`Checkouts begun, by how they ended. ${span(choice)}`}
      columns={[{ key: 'tries', head: 'Begun', num: true }, { key: 'done', head: 'Done', num: true }, { key: 'refused', head: 'Refused', num: true }, { key: 'failed', head: 'Failed', num: true }, { key: 'stopped', head: 'Stopped', num: true }]} />
  );
}

export function JobsTable() {
  const { choice } = useUsage();
  const jobs = useReport('jobs');
  return (
    <UsageTable id="jobs" heading="Nightly and other jobs" {...jobs} sort={{ key: 'failures', down: true }} rowKey={(r) => String(r.job)}
      note={`The jobs the database runs by itself: the last run, the last that went well (both in UTC), and the runs that failed. Only the dates of the filters reach this table. ${span(choice)}`}
      columns={[
        { key: 'job', head: 'Job', value: (r) => jobName(r.job), show: (r) => jobName(r.job) }, { key: 'last_run', head: 'Last run', show: (r) => fmtWhen(r.last_run) }, { key: 'last_ok', head: 'Last that went well', show: (r) => fmtWhen(r.last_ok) }, { key: 'failures', head: 'Failed', num: true },
      ]} />
  );
}

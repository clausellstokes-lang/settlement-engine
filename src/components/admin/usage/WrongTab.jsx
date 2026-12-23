/** WrongTab.jsx - errors, failed and refused actions, speed, events lost. */
import { useState } from 'react';
import Button from '../../primitives/Button.jsx';
import { BORDER, FS, INK, SP, sans } from '../../theme.js';
import { useReport, useUsage } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import ErrorAlert from './ErrorAlert.jsx';
import { FEW_NAME, isFew, actionName, badShare, fmtMs, fmtShare, fmtWhen, list, pageName, reasonName, share, speedName, fmtInt } from './usageMath.js';
import { BY_VISITS, span } from './notes.js';

/** @param {{ text: string }} props */
function CopyButton({ text }) {
  const [said, setSaid] = useState('Copy');
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setSaid('Copied'); } catch { setSaid('Copying failed'); }
  };
  return <Button variant="secondary" size="sm" onClick={copy}>{said}</Button>;
}

/** @param {{ row: Record<string, any> }} props */
function ErrorDetail({ row }) {
  const parts = [
    ['Seeds', list(row.seeds)], ['Versions', list(row.versions)], ['Pages', list(row.pages).map(pageName)], ['Browsers', list(row.browsers)],
  ];
  return (
    <div style={{ fontFamily: sans, fontSize: FS.sm, whiteSpace: 'normal' }}>
      {parts.map(([name, values]) => <div key={String(name)}><strong>{name}:</strong> {list(values).length ? list(values).join(', ') : 'none recorded'}</div>)}
      <div><strong>Signature:</strong> {row.signature}</div>
      {row.stack ? (
        <>
          <pre style={{ margin: `${SP.xs}px 0`, padding: SP.sm, border: `1px solid ${BORDER}`, color: INK, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: 320, overflowY: 'auto' }}>{row.stack}</pre>
          <CopyButton text={String(row.stack)} />
        </>
      ) : <div><strong>Stack:</strong> none recorded</div>}
    </div>
  );
}

export default function WrongTab() {
  const { choice } = useUsage();
  const errors = useReport('errors');
  const actions = useReport('actions');
  const speed = useReport('speed');
  const lost = useReport('lost');
  const reasons = actions.rows.flatMap((r) => list(r.reasons).map((x) => ({ action: r.action, reason: x.reason, n: x.n, tries: r.tries })));
  return (
    <div>
      <ErrorAlert />
      <UsageTable id="errors" heading="Errors" {...errors} sort={{ key: 'n', down: true }} rowKey={(r) => String(r.signature)} detail={(r) => <ErrorDetail row={r} />}
        note={`Crash reports of the site, grouped by signature. Press a message for its stack, seeds, versions, pages and browsers. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'message', head: 'Message', wide: true, show: (r) => (isFew(r.signature) ? FEW_NAME : r.message || r.signature) }, { key: 'place', head: 'Place', wide: true }, { key: 'n', head: 'Times', num: true },
          { key: 'visits', head: 'Visits', num: true }, { key: 'first_seen', head: 'First in this time', wide: true, show: (r) => fmtWhen(r.first_seen) }, { key: 'last_seen', head: 'Last in this time', wide: true, show: (r) => fmtWhen(r.last_seen) },
          { key: 'versions', head: 'Versions', wide: true, value: (r) => list(r.versions).join(' '), show: (r) => list(r.versions).join(', ') || '–' },
        ]} />
      <UsageTable id="actions" heading="Actions that failed or were refused" {...actions} sort={{ key: 'bad', down: true }} rowKey={(r) => String(r.action)}
        note={`Every try of an action by how it ended. The share is failed and refused together, out of all tries; the times are of the tries that were done. ${span(choice)}`}
        columns={[
          { key: 'action', head: 'Action', value: (r) => actionName(r.action), show: (r) => actionName(r.action) }, { key: 'tries', head: 'Tries', num: true }, { key: 'done', head: 'Done', num: true },
          { key: 'refused', head: 'Refused', num: true }, { key: 'failed', head: 'Failed', num: true }, { key: 'stopped', head: 'Stopped', num: true },
          { key: 'bad', head: 'Failed or refused', num: true, value: badShare, show: (r) => fmtShare(badShare(r)) },
          { key: 'p50_ms', head: 'Median', num: true, show: (r) => fmtMs(r.p50_ms) }, { key: 'p95_ms', head: '95 in 100 under', num: true, show: (r) => fmtMs(r.p95_ms) },
        ]} />
      <UsageTable id="reasons" heading="Reasons and kinds" loading={actions.loading} error={actions.error} rows={reasons} sort={{ key: 'n', down: true }} rowKey={(r) => `${r.action}/${r.reason}`}
        note={`What was noted beside the end of an action: why it was refused, failed or was stopped, and for exports and imports the kind, done or not. The share is of all tries of that action. ${span(choice)}`}
        columns={[
          { key: 'action', head: 'Action', value: (r) => actionName(r.action), show: (r) => actionName(r.action) },
          { key: 'reason', head: 'Reason or kind', wide: true, value: (r) => reasonName(r.action, r.reason), show: (r) => reasonName(r.action, r.reason) }, { key: 'n', head: 'Times', num: true },
          { key: 'share', head: 'Share of tries', num: true, value: (r) => share(r.n, r.tries), show: (r) => fmtShare(share(r.n, r.tries)) },
        ]} />
      <UsageTable id="speed" heading="Speed" {...speed} sort={{ key: 'p95_ms', down: true }} rowKey={(r) => String(r.what)}
        note={`How long each step took: the median, and the time that 95 in 100 stay under. ${span(choice)}`}
        columns={[
          { key: 'what', head: 'Step', value: (r) => speedName(r.what), show: (r) => speedName(r.what) }, { key: 'n', head: 'Times', num: true },
          { key: 'p50_ms', head: 'Median', num: true, show: (r) => fmtMs(r.p50_ms) }, { key: 'p95_ms', head: '95 in 100 under', num: true, show: (r) => fmtMs(r.p95_ms) },
        ]} />
      <UsageTable id="lost" heading="Events lost" {...lost} sort={{ key: 'day', down: true }} rowKey={(r) => String(r.day)}
        note={`Usage events by day: stored, refused by the server, and dropped by the browser before sending. Only the dates of the filters reach this table. ${span(choice)}`}
        columns={[
          { key: 'day', head: 'Day', show: (r) => String(r.day).slice(0, 10) }, { key: 'stored', head: 'Stored', num: true }, { key: 'refused', head: 'Refused', num: true }, { key: 'dropped', head: 'Dropped', num: true },
          { key: 'share', head: 'Share lost', num: true, value: (r) => lostShare(r), show: (r) => fmtShare(lostShare(r)) },
        ]} />
      {errors.refreshedAt && <p style={{ fontFamily: sans, fontSize: FS.sm }}>Read at {fmtWhen(errors.refreshedAt)} UTC; {fmtInt(errors.rows.length)} kinds of error.</p>}
    </div>
  );
}

/** @param {Record<string, any>} r */
function lostShare(r) {
  const gone = (Number(r.refused) || 0) + (Number(r.dropped) || 0);
  return share(gone, gone + (Number(r.stored) || 0));
}

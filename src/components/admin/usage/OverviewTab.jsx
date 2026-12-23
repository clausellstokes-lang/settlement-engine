/** OverviewTab.jsx - the headline figures, what stands out, and a line for each day. */
import Button from '../../primitives/Button.jsx';
import { BORDER, FS, INK, MUTED, SECOND, SP, sans } from '../../theme.js';
import { useReport, useUsage } from './UsageData.jsx';
import UsageTable, { StateLine } from './UsageTable.jsx';
import { FEW_NAME, changeOf, fmtInt, fmtShare, isFew, num, share, standsOut } from './usageMath.js';
import { BY_VISITS, span } from './notes.js';

const FIGURES = [
  ['visits', 'Visits'], ['people', 'People'], ['returning', 'People who came back'], ['forged', 'Settlements forged'], ['saved', 'Saved'],
  ['shared', 'Shared'], ['narrated', 'Narrated'], ['errors', 'Errors'], ['error_visits', 'Visits with an error'],
];
const LINES = [['visits', 'Visits'], ['forged', 'Forged'], ['failures', 'Failures'], ['errors', 'Errors']];
const small = { fontFamily: sans, fontSize: FS.sm, color: MUTED };

/** @param {{ name: string, figure: string, change: string, was: string }} props */
function Figure({ name, figure, change, was }) {
  return (
    <div data-testid={`figure-${name}`} style={{ borderTop: `1px solid ${BORDER}`, padding: `${SP.xs}px 0` }}>
      <div style={small}>{name}</div>
      <div style={{ fontFamily: sans, fontSize: FS.xl, fontWeight: 700, color: INK }}>{figure}</div>
      {change && <div style={{ ...small, color: SECOND }}>{change} ({was} before)</div>}
    </div>
  );
}

/** One measure over the days, drawn from nought to its highest day. @param {{ name: string, points: { day: string, n: number }[] }} props */
function DayLine({ name, points }) {
  const top = Math.max(1, ...points.map((p) => p.n));
  const x = (/** @type {number} */ i) => (points.length > 1 ? (i / (points.length - 1)) * 296 + 2 : 150);
  const y = (/** @type {number} */ n) => 46 - (n / top) * 42;
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={small}>{name}, most in a day: {fmtInt(Math.max(0, ...points.map((p) => p.n)))}</figcaption>
      <svg viewBox="0 0 300 48" role="img" aria-label={`${name} by day`} style={{ width: '100%', height: 60, display: 'block', borderBottom: `1px solid ${BORDER}` }} preserveAspectRatio="none">
        <polyline fill="none" stroke={INK} strokeWidth="1.5" vectorEffect="non-scaling-stroke" points={points.map((p, i) => `${x(i)},${y(p.n)}`).join(' ')} />
      </svg>
    </figure>
  );
}

/** @param {{ onOpen: (tab: string, table: string) => void }} props */
export default function OverviewTab({ onOpen }) {
  const { choice } = useUsage();
  const headline = useReport('headline');
  const days = useReport('days');
  const errors = useReport('errors');
  const actions = useReport('actions');
  const speed = useReport('speed');
  const tools = useReport('tools');
  const pages = useReport('pages');
  const reports = { headline, days, errors, actions, speed, tools, pages };
  const waiting = Object.values(reports).some((r) => r.loading);
  const unread = Object.entries(reports).filter(([, r]) => r.error).map(([k]) => k);
  const now = headline.rows[0];
  const before = headline.before?.[0];
  const said = waiting ? [] : standsOut(reports);
  const byDay = days.rows.filter((d) => !isFew(d.day)).sort((a, b) => (String(a.day) < String(b.day) ? -1 : 1));

  return (
    <div>
      <section id="usage-headline" tabIndex={-1} aria-label="Headline figures" style={{ marginBottom: SP.lg }}>
        <StateLine loading={headline.loading} error={headline.error} empty={!now} />
        {isFew(now?.code) && <p style={small}>{FEW_NAME} are behind these figures, so they are not shown.</p>}
        {now && !isFew(now.code) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: SP.md }}>
            {FIGURES.map(([key, name]) => (
              <Figure key={key} name={name} figure={fmtInt(now[key])} change={before ? changeOf(now[key], before[key]) : ''} was={fmtInt(before?.[key])} />
            ))}
            <Figure name="Tries that failed" figure={`${fmtInt(now.failures)} of ${fmtInt(now.tries)} (${fmtShare(share(now.failures, now.tries))})`}
              change={before ? changeOf(now.failures, before.failures) : ''} was={`${fmtInt(before?.failures)} of ${fmtInt(before?.tries)}`} />
          </div>
        )}
        <p style={small}>{span(choice)} {BY_VISITS}</p>
      </section>

      <section aria-label="What stands out" style={{ marginBottom: SP.lg }}>
        <h3 style={{ margin: 0, fontFamily: sans, fontSize: FS.md, fontWeight: 700, color: INK }}>What stands out</h3>
        {waiting && <StateLine loading />}
        {!waiting && unread.length > 0 && <p style={small}>Without these reports, which could not be loaded: {unread.join(', ')}.</p>}
        {!waiting && said.length === 0 && <p style={small}>Nothing stands out in this time.</p>}
        <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {said.map((s) => (
            <li key={s.text}><Button variant="ghost" size="sm" onClick={() => onOpen(s.tab, s.table)} style={{ whiteSpace: 'normal', textAlign: 'left' }}>{s.text}</Button></li>
          ))}
        </ul>
      </section>

      {byDay.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: SP.md, marginBottom: SP.md }}>
          {LINES.map(([key, name]) => <DayLine key={key} name={name} points={byDay.map((d) => ({ day: d.day, n: num(d[key]) }))} />)}
        </div>
      )}
      <UsageTable id="days" heading="Day by day" {...days} sort={{ key: 'day', down: true }} rowKey={(r) => String(r.day)}
        note={`Each day's visits, settlements forged, saved and shared, tries that failed, and errors. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'day', head: 'Day', show: (r) => (isFew(r.day) ? FEW_NAME : String(r.day).slice(0, 10)) }, { key: 'visits', head: 'Visits', num: true }, { key: 'forged', head: 'Forged', num: true },
          { key: 'saved', head: 'Saved', num: true }, { key: 'shared', head: 'Shared', num: true }, { key: 'failures', head: 'Failures', num: true }, { key: 'errors', head: 'Errors', num: true },
        ]} />
    </div>
  );
}

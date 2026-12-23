/** PeopleTab.jsx - the road, the tools with those nobody used, the pages, and who comes back. */
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js';
import { useReport, useUsage } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import WorldTables from './WorldTables.jsx';
import { STEP_NAMES, actName, fmtInt, fmtSeconds, fmtShare, neverUsed, num, isFew, partName, weekRows, pageName, plain, roadRows, share, toolName } from './usageMath.js';
import { BY_VISITS, span } from './notes.js';

/** @param {string} key @param {string} head */
const back = (key, head) => ({
  key, head, num: true, value: (/** @type {any} */ r) => share(r[key], r[`${key}_of`]),
  show: (/** @type {any} */ r) => (r[key] == null ? '–' : `${fmtInt(r[key])} (${fmtShare(share(r[key], r[`${key}_of`]))})`),
});

/** The tools with each tool's own total, the most used tool first. @param {Record<string, any>[]} rows */
function grouped(rows) {
  const all = new Map();
  for (const r of rows) if (r.n != null) all.set(r.tool, (all.get(r.tool) || 0) + num(r.n));
  return rows.map((r) => ({ ...r, all: all.get(r.tool) }))
    .sort((a, b) => num(b.all) - num(a.all) || (a.tool === b.tool ? num(b.n) - num(a.n) : (a.tool < b.tool ? -1 : 1)));
}

export default function PeopleTab() {
  const { choice } = useUsage();
  const road = useReport('road');
  const tools = useReport('tools');
  const pages = useReport('pages');
  const returns = useReport('returns');
  const weeks = weekRows(returns.rows);
  // A later day that is over for nobody would be an empty column.
  const later = [back('day1', 'After a day'), back('day7', 'After 7 days'), back('day30', 'After 30 days')].filter((c) => weeks.some((w) => w[c.key] != null));
  return (
    <div>
      <UsageTable id="road" heading="From a visit to coming back" {...road} rows={roadRows(road.rows)} sort={{ key: 'step', down: false }} rowKey={(r) => String(r.step)}
        note={`Visits that reached each step. “Go on” is the share of the step before, “of all” the share of all visits; “came back” are the visits of people first seen on an earlier day. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'step', head: 'Step', value: (r) => r.order, show: (r) => plain(STEP_NAMES, r.step) }, { key: 'visits', head: 'Visits', num: true },
          { key: 'goesOn', head: 'Go on', num: true, show: (r) => fmtShare(r.goesOn) }, { key: 'ofAll', head: 'Of all', num: true, show: (r) => fmtShare(r.ofAll) },
        ]} />
      <UsageTable id="tools" heading="Tools" {...tools} rows={grouped(tools.rows)} rowKey={(r) => `${r.tool}/${r.act}/${r.part ?? ''}`}
        note={`Each use of a tool, grouped by tool, the most used first. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'tool', head: 'Tool', value: (r) => toolName(r.tool), show: (r) => toolName(r.tool) }, { key: 'act', head: 'What was done', value: (r) => actName(r.tool, r.act), show: (r) => actName(r.tool, r.act) },
          { key: 'part', head: 'Part', value: (r) => (r.part == null ? null : partName(r.tool, r.part)), show: (r) => partName(r.tool, r.part) }, { key: 'n', head: 'Times', num: true }, { key: 'visits', head: 'Visits', num: true }, { key: 'all', head: 'The tool in all', num: true },
        ]} />
      <UsageTable id="never" heading="Never used in this time" loading={tools.loading} error={tools.error} rows={neverUsed(tools.rows)} sort={{ key: 'tool', down: false }} rowKey={(r) => `${r.tool}/${r.act}`}
        note={`Everything in the list of tools without one use under the filters above. Tools that are closed are left out.${tools.rows.some((r) => isFew(r.tool)) ? ' What fewer than three people used under these filters stands here too.' : ''} ${span(choice)}`}
        columns={[
          { key: 'tool', head: 'Tool', value: (r) => toolName(r.tool), show: (r) => toolName(r.tool) }, { key: 'act', head: 'What was never done', value: (r) => actName(r.tool, r.act), show: (r) => actName(r.tool, r.act) },
        ]} />
      <UsageTable id="pages" heading="Pages" {...pages} sort={{ key: 'views', down: true }} rowKey={(r) => String(r.page)}
        note={`Openings of each page, the median time it was in sight, the visits whose last page it was, and their share of the visits that saw it. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'page', head: 'Page', value: (r) => pageName(r.page), show: (r) => pageName(r.page) }, { key: 'views', head: 'Views', num: true }, { key: 'visits', head: 'Visits', num: true },
          { key: 'p50_s', head: 'Median time', num: true, show: (r) => fmtSeconds(r.p50_s) }, { key: 'ended_here', head: 'Visits that ended here', num: true },
          { key: 'ends', head: 'Share that ended', num: true, value: (r) => share(r.ended_here, r.visits), show: (r) => fmtShare(share(r.ended_here, r.visits)) },
        ]} />
      <UsageTable id="returns" heading="Who comes back, by week" {...returns} rows={weeks} sort={{ key: 'cohort', down: true }} rowKey={(r) => String(r.cohort)}
        note={`People by the week (from Monday) of their first visit, and how many were seen again exactly 1, 7 and 30 days after it. Each share is of the people for whom that day is over; a day that is over for nobody yet has no column. The last 90 days alone. ${span(choice)} ${BY_VISITS}`}
        columns={[
          { key: 'cohort', head: 'Week of the first visit' }, { key: 'people', head: 'People', num: true },
          ...later,
        ]} />
      {!doorClosed(DOOR.REALM) && <WorldTables />}
    </div>
  );
}

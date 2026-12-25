/**
 * howto/RoadmapPage.jsx — /roadmap. The public roadmap.
 *
 * Renders EXACTLY the committed ledger (src/data/roadmapLedger.js), under one line on how to read it and over one on what it costs.
 * There is no hand-typed roadmap item in this file: the page maps over the ledger, so it
 * can never show a direction the ledger does not carry (the claims-parity law). Statuses
 * are honest and no date is ever promised.
 *
 * THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08; the roadmap's
 * 4.I4): a reading page on the wash, composed as the legal frame is: the root `.sg`, the
 * reading sheet, the grammar's head, then the states in the ledger's order, each a
 * section under the grammar's rule (no heading of its own: the state's word stands beside
 * each item's title, in italics), and its line in the reading prose. The product's gold Button is the page's one
 * action, in the grammar's action row. It ceased to use primitives/Page and PageHeader.
 *
 * ZERO EAGER. Lazy route (AppViews registers it via lazy()); the ledger is a pure data
 * import. Nothing here touches the first-paint graph.
 *
 * @param {{ onNavigate?: (view: string, opts?: object) => void }} props
 */
import { Fragment } from 'react';
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-roadmap.css';
import Button from '../primitives/Button.jsx';
import useAboutHashScroll from '../about/useAboutHashScroll.js';
import { orderedRoadmap, ROADMAP_STATUS_LABELS } from '../../data/roadmapLedger.js';

/** An entry's state, said in plain italic words in the page's ink, as the marks of About and the Guide stand: no tint, no box,
 *  no colour of its own (the chair, 2026-12-22). */
function StatusMark({ status }) {
  return (
    <span data-roadmap-state="" style={{ fontStyle: 'italic', whiteSpace: 'nowrap' }}>
      {ROADMAP_STATUS_LABELS[status] || status}
    </span>
  );
}

function RoadmapRow({ entry }) {
  return (
    <div className="sg-block">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
        <h2 id={entry.id}>{entry.title}</h2>
        <StatusMark status={entry.status} />
      </div>
      <p>{entry.summary}</p>
    </div>
  );
}

/** The ledger's entries, already in state order, split into one run per state. */
function byState(list) {
  const groups = [];
  for (const entry of list) {
    const last = groups[groups.length - 1];
    if (last && last.status === entry.status) last.entries.push(entry);
    else groups.push({ status: entry.status, entries: [entry] });
  }
  return groups;
}

export default function RoadmapPage({ onNavigate }) {
  // A link to an entry (/roadmap#world-map) lands on it; its id is the ledger's own.
  useAboutHashScroll();
  const groups = byState(orderedRoadmap());

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <h1>Roadmap</h1>
          <p className="sg-deck">What is here today, what opens at launch with purchases, what is being built and, marked “Exploring”, what is only a thought. What is still to come has no date.</p>
        </div>

        {groups.map(({ status, entries }) => (
          <Fragment key={status}>
            <hr className="sg-rule" />
            <section className="sg-prose">
              {entries.map((entry) => <RoadmapRow key={entry.id} entry={entry} />)}
            </section>
          </Fragment>
        ))}

        <hr className="sg-rule" />
        <div className="sg-prose">
          <p>What is under development comes with Cartographer, the paid plan. <a href="/pricing">Pricing</a> says what the rest costs.</p>
        </div>
        <div className="sg-actions">
          <Button variant="primary" size="lg" onClick={() => onNavigate && onNavigate('generate')}>
            Forge a settlement
          </Button>
        </div>
      </div>
    </div>
  );
}

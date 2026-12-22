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
 * section under the grammar's rule (no heading of its own: the state's word stands on each
 * item's chip, as before). Each item is its title with its chip beside it, drawn as it
 * was, and its line in the reading prose. The product's gold Button is the page's one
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
import { orderedRoadmap, ROADMAP_STATUS_LABELS } from '../../data/roadmapLedger.js';
import {
  GOLD_BG, BORDER, sans, FS, swatch,
} from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE FLOORS (FIXES 1, rows i-45 and i-25; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the
// words in the house's #6B5340, which reaches 4.5 to 1 on each ground; ink only. No word is in green (the owner, 2026-12-21).
const STATUS_STYLE = {
  available: { color: swatch['#6B5340'], bg: GOLD_BG },
  launch: { color: swatch['#6B5340'], bg: GOLD_BG },
  building: { color: swatch['#6B5340'], bg: GOLD_BG },
  exploring: { color: swatch['#6B5340'], bg: 'transparent' },
};

function StatusPill({ status }) {
  const mobile = useIsMobile();
  const s = STATUS_STYLE[status] || STATUS_STYLE.exploring;
  return (
    <span style={{
      fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, letterSpacing: '0.08em',
      textTransform: 'uppercase', color: s.color, background: s.bg,
      border: status === 'exploring' ? `1px solid ${BORDER}` : 'none',
      padding: '3px 9px', borderRadius: 2, whiteSpace: 'nowrap',
    }}>
      {ROADMAP_STATUS_LABELS[status] || status}
    </span>
  );
}

function RoadmapRow({ entry }) {
  return (
    <div className="sg-block">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
        <h2>{entry.title}</h2>
        <StatusPill status={entry.status} />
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

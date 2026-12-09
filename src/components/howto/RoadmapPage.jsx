/**
 * howto/RoadmapPage.jsx — /roadmap. The public roadmap.
 *
 * Renders EXACTLY the committed ledger (src/data/roadmapLedger.js) and nothing else.
 * There is no hand-typed roadmap item in this file: the page maps over the ledger, so it
 * can never show a direction the ledger does not carry (the claims-parity law). Statuses
 * are honest and no date is ever promised.
 *
 * THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08; the roadmap's
 * 4.I4): a reading page on the wash, composed as the legal frame is: the root `.sg`, the
 * reading sheet, the grammar's head, then the three states in the ledger's order, each a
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
  GOLD_DEEP, GOLD_BG, GREEN_DEEP, GREEN_BG, sans, FS,
} from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const STATUS_STYLE = {
  available: { color: GREEN_DEEP, bg: GREEN_BG },
  building: { color: GOLD_DEEP, bg: GOLD_BG },
  // "Exploring" (PAPER TONE 1, the chair's ruling of 2026-12-09): the house's quiet ink, legible on the washed
  // paper (#EADDBA, 5.30), and an edge in the hairline's own token, so it follows the paper.
  exploring: { color: 'var(--oc-ink-secondary)', bg: 'transparent' },
};

function StatusPill({ status }) {
  const mobile = useIsMobile();
  const s = STATUS_STYLE[status] || STATUS_STYLE.exploring;
  return (
    <span style={{
      fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, letterSpacing: '0.08em',
      textTransform: 'uppercase', color: s.color, background: s.bg,
      border: status === 'exploring' ? '1px solid var(--oc-ink-hairline)' : 'none',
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
          <div className="sg-kicker">Roadmap</div>
          <h1>Where the world is going</h1>
          <p className="sg-deck">What is here now, what we are building, and what we are still weighing.</p>
        </div>

        <div className="sg-prose">
          <p>What ships, ships when it is ready.</p>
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
        <div className="sg-actions">
          <Button variant="primary" size="lg" onClick={() => onNavigate && onNavigate('generate')}>
            Forge a settlement
          </Button>
          <span>The best way to see where this is going is to forge one.</span>
        </div>
      </div>
    </div>
  );
}

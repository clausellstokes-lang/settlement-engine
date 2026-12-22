/**
 * DMCompassTab — Consolidated DM-facing meta-guidance from the narrative layer.
 *
 * Four fields produced by the AI narrative pipeline live here:
 *   • dmCompass       — 3 hooks, 2 red flags, 1 twist. Ready-to-run guidance.
 *   • identityMarkers — 4-6 concrete sensory/physical details.
 *   • frictionPoints  — 3-5 small-scale interpersonal grievances with named parties.
 *   • connectionsMap  — 4-8 named NPC↔faction↔institution edges.
 *
 * The tab is only registered in OutputContainer when at least one of these
 * fields is present on `aiSettlement`. Individual sections render only if
 * their field has content, so a partial narrative (e.g. a pass skipped
 * because the settlement has no factions) degrades gracefully.
 *
 * GUIDANCE IN THE NEW LOOK (LOOK SUMMARY 3, 2026-12-15; the owner's order "get rid of the old look now in favor for the
 * new look on all surfaces", T-21 point 3). Rebuilt IN PLACE in the kit's devices (organic/Devices.jsx, its sheet
 * organicDevices.css, and this tab's own organicGuidance.css), in the forms the rebuilt tabs already have (no mock, T-32
 * point 4 (c)): the page is the kit's page; each panel is a block whose title is a section head the floating list reads
 * (an `h2.lk-sechead__text` with an address, T-34 point 3 (e)), spelled as the live page spells it; the compass's three
 * groups stand under group labels; each line is a line of the page; a friction point is an entry (who, then what); an
 * edge of the map is one line of its parts. The accent dashes and the panels' colours leave (no icon, no new colour).
 * Its faces (the chair's ruling of 03:09 UTC on 2026-12-15): the maker's page, and the shared page whose owner opted to
 * show the maker's content; on both it reads the same four fields of the record as handed and prints the same words.
 */

import { orderByName } from '../../../design/organic/lookOrder.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicGuidance.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, GroupLabel, Entry } from '../../organic/Devices.jsx';

// ── Small helpers ────────────────────────────────────────────────────────────

const has = (x) => x != null && (Array.isArray(x) ? x.length > 0 : typeof x === 'object' ? Object.keys(x).length > 0 : String(x).length > 0);

/** A panel: a block of the kit's page, its title a section head with its address, spelled as the live page spells it. */
function Panel({ id, title, children }) {
  return (
    <section className="lk-block lk-guidance-panel">
      <SectionHead id={id} headCase="today">{title}</SectionHead>
      {children}
    </section>
  );
}

/** A compass or marker row: one line of the page (the old row's accent dash was a mark with no word, and leaves). */
function Line({ children }) {
  return <p className="lk-guidance-line">{children}</p>;
}

// ── Sub-panels ───────────────────────────────────────────────────────────────

function CompassPanel({ compass }) {
  const hooks    = Array.isArray(compass?.hooks)    ? compass.hooks    : [];
  const redFlags = Array.isArray(compass?.redFlags) ? compass.redFlags : [];
  const twist    = typeof  compass?.twist === 'string' ? compass.twist : '';
  if (!hooks.length && !redFlags.length && !twist) return null;

  return (
    // The section takes the tab's own label (chair ruling, RULINGS-T1 DM Compass; R6): one name.
    <Panel id="guidance-compass" title="Guidance">
      {/* the three groups A to Z by their labels (LISTS 2, Part 18) */}
      {hooks.length > 0 && (
        <div className="lk-guidance-group">
          <GroupLabel>Adventure hooks</GroupLabel>
          {hooks.map((h, i) => (
            <Line key={i}>{h}</Line>
          ))}
        </div>
      )}

      {twist && (
        <div className="lk-guidance-group">
          <GroupLabel>If the session is dragging</GroupLabel>
          <Line>{twist}</Line>
        </div>
      )}

      {redFlags.length > 0 && (
        <div className="lk-guidance-group">
          <GroupLabel>Red flags</GroupLabel>
          {redFlags.map((r, i) => (
            <Line key={i}>{r}</Line>
          ))}
        </div>
      )}
    </Panel>
  );
}

function IdentityMarkersPanel({ markers }) {
  if (!Array.isArray(markers) || !markers.length) return null;
  return (
    <Panel id="guidance-identity-markers" title="Identity markers">
      {markers.map((m, i) => (
        <Line key={i}>{m}</Line>
      ))}
    </Panel>
  );
}

function FrictionPointsPanel({ points }) {
  if (!Array.isArray(points) || !points.length) return null;
  return (
    <Panel id="guidance-friction-points" title="Friction points">
      {orderByName(points, (p) => p.who).map((p, i) => (
        <Entry key={i} name={p.who}><p>{p.what}</p></Entry>
      ))}
    </Panel>
  );
}

function ConnectionsMapPanel({ edges }) {
  if (!Array.isArray(edges) || !edges.length) return null;
  return (
    <Panel id="guidance-connections-map" title="Connections map">
      {orderByName(orderByName(edges, (e) => e.to), (e) => e.from).map((e, i) => (
        <p key={i} className="lk-guidance-edge">
          <span className="lk-strong">{e.from}</span>
          <span className="lk-i">{e.nature}</span>
          {e.via && (
            <>
              <span className="lk-secondary">via</span>
              <span>{e.via}</span>
            </>
          )}
          <span className="lk-secondary">&rarr;</span>
          <span className="lk-strong">{e.to}</span>
        </p>
      ))}
    </Panel>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────

export default function DMCompassTab({ settlement: s }) {
  if (!s) return null;

  const compass  = s.dmCompass;
  const markers  = s.identityMarkers;
  const points   = s.frictionPoints;
  const edges    = s.connectionsMap;

  const anyContent = has(compass) || has(markers) || has(points) || has(edges);
  if (!anyContent) {
    // Defensive — OutputContainer already gates visibility, but render a
    // gentle empty state just in case.
    return (
      <Surface as="article" className="lk-page lk-guidance-page" data-testid="dm-compass-tab">
        <p className="lk-guidance-none">No guidance yet.</p>
      </Surface>
    );
  }

  return (
    <Surface as="article" className="lk-page lk-guidance-page" data-testid="dm-compass-tab">
      <CompassPanel           compass={compass} />
      <IdentityMarkersPanel   markers={markers} />
      <FrictionPointsPanel    points={points} />
      <ConnectionsMapPanel    edges={edges} />
    </Surface>
  );
}

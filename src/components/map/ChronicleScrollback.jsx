/**
 * ChronicleScrollback — the Realm Inspector's Chronicle section, scrubbable across
 * the FULL history (UX Phase 5, plan §4.5).
 *
 * REPLACES the chronicles[0]-only view: it merges chronicles[] + pulseHistory[]
 * into a tick-indexed timeline (chronicleTimeline) the DM can scrub. For the
 * selected tick it shows:
 *   - the prose chronicle authored that tick (if any)
 *   - the pulse record's headline outcomes ("what changed & why")
 *   - the per-variable compareCausalState diff WHEN before/after causal snapshots
 *     are captured for the tick (via tickCausalDiff)
 *   - clicking an entry highlights the affected map node(s) (setSelectedSettlementId)
 *
 * SELF-GATES TO EMPTY. A fresh campaign (no chronicles, no pulse history) renders
 * the empty state — byte-identical off-state. Pure read-models + one store write
 * (the node-highlight selection, which is UI state, not worldState).
 */

import { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, MapPin, ScrollText, Sparkles } from 'lucide-react';

import { useStore } from '../../store/index.js';
import {
  chronicleTimeline, hasTimeline, tickCausalDiff, } from '../../domain/display/chronicleTimeline.js';
import { causalBandWord } from '../../domain/causalState.js';
import { buildChronicleGrounding } from '../../domain/worldPulse/chronicle.js';
import { tickCalendarDetailLabel } from '../../domain/display/humanizeEngineTokens.js';
import { BODY, BORDER, BORDER2, CARD, CARD_ALT, FS, GOLD, GOLD_BG, INK, MUTED, RED, SECOND, SP, sans, STAYS } from '../theme.js';
import Button from '../primitives/Button.jsx';

// Advance-scaling Stage 4: interval → its real one-week tick count, so the
// end-of-advance chronicle summary can gather the whole interval's beats (not just
// the final tick). Mirrors the domain's weeksPerInterval.
import { weeksPerInterval as INTERVAL_WEEKS } from '../../domain/worldPulse/advanceInterval.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const INTERVAL_LABEL = { one_week: 'week', one_month: 'month', one_season: 'season', one_year: 'year' };

/**
 * Advance-scaling Stage 4: a calm end-of-advance summary — "what unfolded over the
 * {interval}". Reuses the deterministic wizardNews/chronicle beats via
 * buildChronicleGrounding over the interval's tick window, then lists the major
 * headlines. Self-gates to null when the latest advance was a single tick or
 * surfaced no major beats, so a quiet advance adds nothing.
 */
function IntervalChronicleSummary({ campaign, nameFor }) {
  const mobile = useIsMobile();
  const summary = useMemo(() => {
    const ws = campaign?.worldState;
    const history = Array.isArray(ws?.pulseHistory) ? ws.pulseHistory : [];
    const latest = history[history.length - 1] || null;
    if (!latest) return null;
    const interval = latest.interval || 'one_month';
    const weeks = INTERVAL_WEEKS[interval] || 1;
    // Only worth a summary when the advance spanned more than one tick.
    if (weeks <= 1) return null;
    const grounding = buildChronicleGrounding({
      wizardNews: campaign?.wizardNews,
      worldState: ws,
      snapshot: { settlements: (campaign?.settlementIds || []).map(id => ({ id, name: nameFor(id) })) },
      regionalGraph: campaign?.regionalGraph || null,
      lookback: weeks,
    });
    const majors = Array.isArray(grounding?.majorHeadlines) ? grounding.majorHeadlines : [];
    if (majors.length === 0) return null;
    return { label: INTERVAL_LABEL[interval] || 'interval', majors };
  }, [campaign, nameFor]);

  if (!summary) return null;
  return (
    <article
      data-testid="interval-chronicle-summary"
      style={{
        border: `1px solid ${GOLD}`, borderLeft: `3px solid ${GOLD}`,
        background: GOLD_BG, padding: '10px 12px', display: 'grid', gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: GOLD, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900 }}>
        <ScrollText size={13} /> What unfolded over the {summary.label}
      </div>
      <ul style={{ margin: 0, paddingLeft: 16, color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.5 }}>
        {summary.majors.slice(0, 6).map((headline, i) => (
          <li key={i} style={{ marginBottom: 3 }}>{headline}</li>
        ))}
      </ul>
    </article>
  );
}

function human(v) {
  return String(v || '').replace(/_/g, ' ');
}

/**
 * One pulse headline. When it names affected settlements it is a button (click /
 * Enter / Space highlights the first one on the map); otherwise a plain card.
 */
function HeadlineCard({ headline: h, resolveName, onHighlight }) {
  const mobile = useIsMobile();
  const names = h.settlementIds.map(resolveName).filter(Boolean);
  const canHighlight = h.settlementIds.length > 0;
  const body = (
    <>
      <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850, lineHeight: 1.3 }}>
        {h.headline}
      </div>
      {h.summary && (
        <p style={{ margin: '4px 0 0', color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile), lineHeight: 1.4 }}>
          {h.summary}
        </p>
      )}
      {names.length > 0 && (
        <div style={{ marginTop: 5, display: 'flex', alignItems: 'center', gap: 4, color: SECOND, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800 }}>
          <MapPin size={10} color={GOLD} /> {names.slice(0, 3).join(', ')}{names.length > 3 ? ` +${names.length - 3}` : ''}
        </div>
      )}
    </>
  );
  const cardStyle = {
    border: `1px solid ${BORDER2}`, background: CARD,
    padding: '8px 10px',
  };
  if (!canHighlight) {
    return <div data-testid="chronicle-headline" style={cardStyle}>{body}</div>;
  }
  const highlight = () => onHighlight(h.settlementIds[0]);
  return (
    <div
      data-testid="chronicle-headline"
      role="button"
      tabIndex={0}
      aria-label={`Highlight ${names[0] || 'affected settlement'} on the map`}
      onClick={highlight}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); highlight(); } }}
      style={{ ...cardStyle, cursor: 'pointer' }}
    >
      {body}
    </div>
  );
}

/** A single per-variable causal-diff row. */
function DiffRow({ diff }) {
  const mobile = useIsMobile();
  const up = diff.change > 0;
  // Polarity: a positive change on a negative-polarity var (e.g. corruption) is bad.
  const good = diff.polarity === 'negative' ? !up : up;
  const color = good ? INK : RED;
  return (
    <li style={{ fontSize: proseFontSize(FS.xxs, mobile), color: BODY, marginBottom: 3, lineHeight: 1.4, listStyle: 'none' }}>
      <span style={{ color, fontWeight: 900 }}>{up ? '▲' : '▼'}</span>{' '}
      <strong style={{ color: INK }}>{human(diff.variable)}</strong>{' '}
      {/* Polarity-correct words, not the raw model bands: a lower-is-better
          variable bands off the inverted score, so the raw pair prints backwards
          (crime at its worst reads "collapsed"). causalBandWord is the single
          re-phrasing source; the other fifteen variables are unchanged. */}
      <span style={{ color: MUTED }}>
        {causalBandWord(diff.variable, diff.bandBefore).toLowerCase()} → {causalBandWord(diff.variable, diff.bandAfter).toLowerCase()}
      </span>
      {diff.explanation && <span style={{ color: SECOND }}> ({diff.explanation})</span>}
    </li>
  );
}

/**
 * @param {Object} props
 * @param {any} props.campaign
 * @param {(id: any) => string} [props.nameFor]
 * @param {Map<number, { before?: any, after?: any }>} [props.causalByTick]  optional
 *   per-tick before/after causal snapshots (drives the compareCausalState diff).
 */
export default function ChronicleScrollback({ campaign, nameFor, causalByTick }) {
  const mobile = useIsMobile();
  const setSelectedSettlementId = useStore(s => s.setSelectedSettlementId);

  const timeline = useMemo(() => chronicleTimeline({
    chronicles: campaign?.chronicles,
    pulseHistory: campaign?.worldState?.pulseHistory,
  }), [campaign?.chronicles, campaign?.worldState?.pulseHistory]);

  const populated = hasTimeline({
    chronicles: campaign?.chronicles,
    pulseHistory: campaign?.worldState?.pulseHistory,
  });

  // The scrubber ANCHORS TO A TICK, not a position: the timeline is newest-first
  // and GROWS AT THE FRONT on each advance, so a stored index would silently
  // re-point to a neighbouring tick when a new frame prepends under the DM.
  // null ⇒ follow the newest (the default, and what "Newer" past the top means);
  // a vanished tick falls back to the newest.
  const [selectedTick, setSelectedTick] = useState(null);
  const safeIndex = useMemo(() => {
    if (selectedTick == null) return 0;
    const i = timeline.findIndex((t) => t.tick === selectedTick);
    return i >= 0 ? i : 0;
  }, [timeline, selectedTick]);
  const selected = timeline[safeIndex] || null;
  const gotoIndex = (i) => {
    const clamped = Math.max(0, Math.min(timeline.length - 1, i));
    const frame = timeline[clamped];
    if (frame) setSelectedTick(clamped === 0 ? null : frame.tick);
  };

  const resolveName = nameFor || ((id) => String(id));

  const causalDiff = useMemo(() => {
    if (!selected) return [];
    const snap = causalByTick instanceof Map ? causalByTick.get(selected.tick) : null;
    if (!snap?.before || !snap?.after) return [];
    return tickCausalDiff(snap.before, snap.after);
  }, [selected, causalByTick]);

  if (!campaign) return null;

  if (!populated) {
    return (
      <div data-testid="chronicle-scrollback-empty" style={{
        padding: SP.md, border: `1px dashed ${BORDER2}`,
        color: BODY, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 750, lineHeight: 1.5,
      }}>
        No chronicle yet. Advance the realm to record its history; the timeline will
        fill entry by entry.
      </div>
    );
  }

  return (
    <div data-testid="chronicle-scrollback" style={{ display: 'grid', gap: SP.sm }}>
      {/* Advance-scaling Stage 4: end-of-advance summary of the whole interval,
          above the per-tick scrubber. Self-gating (single-tick or quiet advances
          render nothing). Multi-tick advance is the promoted default here, so it
          renders unconditionally rather than behind the source's soak killswitch. */}
      <IntervalChronicleSummary campaign={campaign} nameFor={resolveName} />

      {/* ── Tick scrubber ─────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: SP.sm,
        padding: `6px ${SP.sm}px`, border: `1px solid ${BORDER}`,
        background: CARD_ALT,
      }}>
        <Button
          variant="ghost" size="sm"
          aria-label="Newer chronicle entry"
          disabled={safeIndex <= 0}
          onClick={() => gotoIndex(safeIndex - 1)}
          style={{ minHeight: undefined, padding: 2 }}
        >
          <ChevronLeft size={15} />
        </Button>
        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <div style={{ color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 900 }}>
            {tickCalendarDetailLabel(selected.tick)}
          </div>
          <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.micro, mobile) }}>
            {safeIndex + 1} of {timeline.length}
          </div>
        </div>
        <Button
          variant="ghost" size="sm"
          aria-label="Older chronicle entry"
          disabled={safeIndex >= timeline.length - 1}
          onClick={() => gotoIndex(safeIndex + 1)}
          style={{ minHeight: undefined, padding: 2 }}
        >
          <ChevronRight size={15} />
        </Button>
      </div>

      {/* A compact tick rail so a DM can jump across the whole history. */}
      {timeline.length > 1 && (
        <div role="group" aria-label="Chronicle timeline" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {timeline.map((t, i) => (
            <Button
              key={t.tick}
              variant="ghost"
              size="sm"
              aria-pressed={i === safeIndex}
              aria-label={tickCalendarDetailLabel(t.tick)}
              onClick={() => gotoIndex(i)}
              style={{
                minWidth: 24, minHeight: undefined, padding: '2px 6px',
                border: `1px solid ${i === safeIndex ? GOLD : BORDER2}`,
                background: i === safeIndex ? GOLD : CARD,
                color: i === safeIndex ? STAYS.INK : SECOND,
                fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 850,
              }}
            >
              {tickCalendarDetailLabel(t.tick)}
            </Button>
          ))}
        </div>
      )}

      {/* ── Prose chronicle(s) at this tick ───────────────────────────────── */}
      {selected.chronicles.map((c, i) => (
        <article key={c.id || i} style={{
          border: `1px solid ${BORDER2}`, borderLeft: `3px solid ${GOLD}`,
          background: CARD_ALT, padding: '10px 12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: GOLD, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900 }}>
            <BookOpen size={13} /> Chronicle, {tickCalendarDetailLabel(c.tick)}
          </div>
          <p style={{ margin: '6px 0 0', color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.55 }}>
            {c.prose}
          </p>
        </article>
      ))}

      {/* ── What changed & why (pulse headlines) ──────────────────────────── */}
      {selected.headlines.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={12} color={GOLD} /> What changed &amp; why
          </div>
          {selected.headlines.map((h, i) => (
            <HeadlineCard
              key={h.id || i}
              headline={h}
              resolveName={resolveName}
              onHighlight={setSelectedSettlementId}
            />
          ))}
        </div>
      )}

      {/* ── Per-tick causal diff (compareCausalState) ─────────────────────── */}
      {causalDiff.length > 0 && (
        <div data-testid="chronicle-causal-diff" style={{
          border: `1px solid ${BORDER2}`, background: CARD_ALT, padding: '8px 10px',
        }}>
          <div style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, marginBottom: 5 }}>
            How things stand now, against before
          </div>
          <ul style={{ margin: 0, padding: 0 }}>
            {causalDiff.slice(0, 8).map((d, i) => <DiffRow key={d.variable || i} diff={d} />)}
          </ul>
        </div>
      )}

      {selected.headlines.length === 0 && selected.chronicles.length === 0 && (
        <div style={{ color: BODY, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, padding: SP.sm }}>
          A quiet entry. No material changes were recorded.
        </div>
      )}
    </div>
  );
}

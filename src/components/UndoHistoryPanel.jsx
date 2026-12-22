/**
 * UndoHistoryPanel — the visible face of the campaign's session undo history.
 *
 * The engine keeps TWO byte-exact, session-scoped snapshot stores: the
 * pre-advance stack (store `pulseUndoStack`; the toolbar's "Undo Advance" chip
 * pops the top) and, since R-1, the pre-apply proposal ring (store
 * `proposalUndoStack`, popped by `undoLastProposalApply`). This panel SURFACES
 * both as ONE readable, newest-first list and lets the DM walk back to any
 * point through the EXISTING undo paths — it builds NO new undo machinery.
 * Each row names WHICH act it reverts (an advance vs a proposal apply); a
 * proposal apply does not move the calendar, so its row leads with the act,
 * never with a date that would read as a new calendar step. "Return here" on
 * the k-th row calls the matching undo verb once per row above it, newest
 * first — the documented multi-step walk-back, now across both stores.
 *
 * ORDERING: the two stores share no clock, so rows interleave on the
 * structural happens-before the ring records — each proposal entry stamps the
 * campaign's advance-stack depth at push (`advanceDepth`), placing it after
 * the advance that depth counts and before the next one. Ties inside one
 * store keep push order.
 *
 * SECRETS-SAFE: each snapshot deep-clones the full pre-pulse worldState, which
 * carries covert marks (conspiracies, foreign assets, corruption). The rows
 * therefore read ONLY the non-covert scalars — the calendar date an advance
 * returns to, the interval one undo reverts, the capture time, and a proposal's
 * public desk headline — and NEVER summarize what changed from the snapshot
 * body. No covert field is read here.
 *
 * Session-scoped + in-memory: a reload clears both stores, so an empty panel
 * after a reload is correct (the empty copy says so), not a lost history. ONE
 * exception since R-5b: an advance still PAUSED for the DM's verdicts parks its
 * pre-interval return point on the campaign record, which does survive a reload,
 * so a reloaded paused campaign shows that single row and the copy says why.
 */
/*
 * §69.3 PROSE-LEAK ALLOWANCE — DM-TOOL TIER, recorded in-file as the ruling requires.
 * The point label falls back to the raw tick when a snapshot predates the
 * calendar it would otherwise name.
 *
 * §69.3 splits the tiers: a raw engine tick counter is ALLOWED on a DM-facing
 * instrument, where the number is the control the DM operates, and FORBIDDEN on
 * player, public and PDF surfaces, which cure to the calendar phrase
 * (src/domain/display/humanizeEngineTokens.js).
 *
 * This record is LOAD-BEARING, not decorative: tests/copy/proseLeak.test.js parses
 * the line below, exempts exactly that many hits of that class in this file, and
 * reds both ways — if the file grows one more, and if the allowance outlives the
 * sites it was granted for.
 * prose-leak-allowance: week 1
 */

import { useState } from 'react';
import { useStore } from '../store/index.js';
import { parkedIntervalUndoSnapshot } from '../store/campaignSliceShared.js';
import Button from './primitives/Button.jsx';
import EmptyState from './primitives/EmptyState.jsx';
import { INK, BODY, sans, serif_, FS, SP } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { proseFontSize } from '../design/proseScale.js';

// The human name of what a single undo reverts. Mirrors the toolbar's chip copy
// so the two affordances agree; an absent/single-tick interval reads generically.
const INTERVAL_LABEL = Object.freeze({
  one_week: 'a week', one_month: 'a month', one_season: 'a season', one_year: 'a year',
});

// A calm, session-relative capture time. Wall-clock display only (never engine
// state), so it is deliberately outside determinism's scope.
function ago(iso) {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return '';
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (secs < 45) return 'moments ago';
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
}

// The non-covert return-point label: the calendar date the snapshot returns to,
// falling back to the raw tick. Reads calendar scalars only — never the body.
function pointLabel(entry) {
  const cal = entry?.worldState?.calendar;
  const year = cal?.year;
  if (year != null) {
    const season = typeof cal?.season === 'string' ? cal.season : null;
    return season ? `Year ${year}, ${season}` : `Year ${year}`;
  }
  return `Week ${entry?.tick ?? 0}`;
}

// Catch-up delegates through the one-week interval API even when it advances up
// to 26 weeks. The snapshot therefore carries interval:'one_week', which is not
// enough to name what its undo restores. Tick movement is the honest source:
// the next advance snapshot begins where this one ended, and the newest snapshot
// ends at the campaign's current tick. Named manual intervals retain their
// familiar month/season/year copy.
function advanceSpanLabel(entry, weeksAdvanced) {
  if (entry?.interval === 'one_week'
      && Number.isInteger(weeksAdvanced)
      && weeksAdvanced > 1) {
    return `${weeksAdvanced} weeks`;
  }
  return INTERVAL_LABEL[entry?.interval] || 'one advance';
}

/** Merge one campaign's advance + proposal snapshots into a single newest-first
 *  row list. Total order key: advance i (stack order) → (i+1, 0); a proposal
 *  stamped advanceDepth k sits after advance k and before advance k+1 → (k, 1),
 *  push order breaking ties within the ring.
 *
 *  R-5b: `parkedAdvance` is the pre-INTERVAL snapshot a PAUSED advance parked on
 *  its cursor. It is used ONLY when the session advance stack holds nothing for
 *  this campaign — the reload-into-paused case, where undoLastPulse restores from
 *  the cursor. Listing it keeps this panel and the toolbar chip telling the same
 *  story; an empty panel beside an enabled "Undo Advance" chip would be the worse
 *  lie. In-session it is a duplicate of the stack's newest entry, so it is
 *  deliberately NOT appended then.
 *
 *  `currentTick` closes the newest advance's span. Earlier advance spans close
 *  at the next snapshot's pre-advance tick. */
function mergedRows(advStack, propStack, campaignId, parkedAdvance, currentTick) {
  const mine = (stack) => (stack || [])
    .filter((e) => e && String(e.campaignId) === String(campaignId));
  const advances = mine(advStack);
  const rowsFromAdvances = advances.length === 0 && parkedAdvance
    ? [parkedAdvance]
    : advances;
  const items = [
    ...rowsFromAdvances.map((entry, i) => {
      const startTick = Number(entry?.tick);
      const endTick = Number(rowsFromAdvances[i + 1]?.tick ?? currentTick);
      const weeksAdvanced = Number.isFinite(startTick)
        && Number.isFinite(endTick)
        && endTick > startTick
        ? endTick - startTick
        : null;
      return { entry, kind: 'advance', weeksAdvanced, key: [i + 1, 0, i] };
    }),
    ...mine(propStack).map((entry, j) => ({ entry, kind: 'proposal', key: [entry.advanceDepth ?? 0, 1, j] })),
  ];
  items.sort((a, b) => (b.key[0] - a.key[0]) || (b.key[1] - a.key[1]) || (b.key[2] - a.key[2]));
  return items;
}

export default function UndoHistoryPanel({ campaignId, onClose }) {
  const mobile = useIsMobile();
  const advStack = useStore((s) => s.pulseUndoStack);
  const propStack = useStore((s) => s.proposalUndoStack);
  // Subscribe to the stored campaign object itself, not a freshly derived wrapper.
  // Its parked snapshot supplies reload-safe undo while its live tick closes the
  // newest row's actual span.
  const campaign = useStore((s) =>
    (s.campaigns || []).find((c) => c && String(c.id) === String(campaignId)));
  const parkedAdvance = parkedIntervalUndoSnapshot(campaign);
  const undoLastPulse = useStore((s) => s.undoLastPulse);
  const undoLastProposalApply = useStore((s) => s.undoLastProposalApply);
  const [busy, setBusy] = useState(false);

  // Both stores merged, most recent first. Row index k therefore needs one
  // matching-verb pop per row 0..k to return to it.
  const rows = mergedRows(
    advStack,
    propStack,
    campaignId,
    parkedAdvance,
    campaign?.worldState?.tick,
  );
  // True only on the reload-into-paused path (a parked snapshot standing in for an
  // empty session stack), which is the one case where a return point outlives the
  // session and the copy below must say so instead of "this session only".
  const parkedRowShown = Boolean(parkedAdvance)
    && !(advStack || []).some((e) => e && String(e.campaignId) === String(campaignId));

  const restoreTo = async (k) => {
    if (busy) return;
    setBusy(true);
    try {
      for (let i = 0; i <= k; i += 1) {
        // The EXISTING mechanisms, chosen per row: each pops ONE snapshot from
        // its own store and restores that world. Both refuse mid-advance
        // (returning false) — stop the walk-back if either does.
        const ok = rows[i].kind === 'proposal'
          ? await undoLastProposalApply(campaignId)
          : await undoLastPulse(campaignId);
        if (!ok) break;
      }
    } finally {
      setBusy(false);
      onClose?.();
    }
  };

  return (
    // IN THE PAGE'S FLOW (the second pass, row 1076): a row of its own under the bar whose "History" opened it, on the bar's own
    // paper; no layer, scrim, band or trap. The sign-in is the one pop-up the site keeps.
    <section aria-labelledby="undo-history-title" data-realm-history="" style={{ flex: '1 0 100%', minWidth: 0, order: 1, borderTop: '1px solid var(--oc-ink-hairline)', padding: `${SP.md}px 0 0` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: SP.sm }}>
        <h2 id="undo-history-title" style={{ margin: 0, color: INK, fontSize: FS.lg, fontFamily: serif_, fontWeight: 600 }}>
          History
        </h2>
        <Button variant="ghost" size="sm" aria-label="Close history" onClick={onClose} style={{ minHeight: 44 }}>Close</Button>
      </div>

      <div>
          {rows.length === 0 ? (
            <EmptyState
              heading="Nothing to undo yet."
              body="Your last advances and the changes you allowed are kept here until the page reloads. An advance that is paused for you stays after a reload too."
            />
          ) : (
            <>
              <p style={{ margin: `0 0 ${SP.sm}px`, color: 'var(--oc-ink-body)', fontFamily: sans, fontSize: FS['14'], lineHeight: 1.5 }}>
                Choose a point to return to. Everything after it is undone.
                {' '}
                {parkedRowShown
                  ? 'The advance is paused for you, so it is still here after the reload.'
                  : 'The list is lost when the page reloads.'}
              </p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
                {rows.map(({ entry, kind, weeksAdvanced }, k) => (
                  <li
                    key={`${kind}-${entry.tick}-${entry.now}-${k}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: SP.sm,
                      padding: `${SP.sm}px 0`,
                      borderTop: k === 0 ? 'none' : '1px solid var(--oc-ink-hairline)',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 800 }}>
                        {/* A proposal apply does not move the calendar, so its
                            row leads with the ACT — never a date that would
                            read as a new calendar step. */}
                        {kind === 'proposal' ? 'Change allowed' : pointLabel(entry)}
                      </div>
                      <div style={{ color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.5 }}>
                        {kind === 'proposal' ? (
                          <>
                            {entry.headline ? `${entry.headline} · ` : ''}
                            Undoes one change
                            {entry.now ? ` · ${ago(entry.now)}` : ''}
                          </>
                        ) : (
                          <>
                            Undoes {advanceSpanLabel(entry, weeksAdvanced)}
                            {entry.now ? ` · ${ago(entry.now)}` : ''}
                          </>
                        )}
                      </div>
                    </div>
                    <Button variant="gold" size="sm" disabled={busy} onClick={() => restoreTo(k)}>
                      Return here
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
      </div>
    </section>
  );
}

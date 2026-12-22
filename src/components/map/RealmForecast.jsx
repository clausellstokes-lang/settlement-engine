/**
 * RealmForecast — THE FORECAST pane (Composer V2 §10): the realm's pending
 * future, click-driven (two clone-runs are ~interval-sized compute — never
 * dial-live). Renders the joint outcome of the ENTIRE docket + the organic
 * world over the chosen interval, grouped per settlement (the story of the
 * unattended interval), with queue-mouth refusals and pause markers surfaced.
 *
 * REALM-WIDE STALENESS: the pane is keyed to forecastFingerprint(campaign,
 * interval); ANY queue mutation, advance, or proposal decision voids it
 * visibly. THE HONEST LABEL is printed verbatim. NO-COMMIT: the run happens on
 * clones inside the domain module; this component holds only local state.
 */
import { useMemo, useState } from 'react';
import { Telescope } from 'lucide-react';
import { useStore } from '../../store/index.js';
import { forecastFingerprint } from '../../domain/worldPulse/forecastFingerprint.js';
import { MUTED, INK, BORDER, CARD, sans, FS, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { settlementSizeLabel } from '../../domain/display/humanizeEngineTokens.js';
import { actionLabel } from '../../domain/events/actionLabel.js';
import { vetoSentence } from '../../domain/events/affordanceManifest.js';
import { formatCount } from '../../domain/formatNumber.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const INTERVALS = Object.freeze([
  ['one_week', 'Week'], ['one_month', 'Month'], ['one_season', 'Season'], ['one_year', 'Year'],
]);

/** @param {string} interval @returns {string} */
function intervalLabel(interval) {
  return INTERVALS.find(([key]) => key === interval)?.[1] || 'Selected interval';
}

export default function RealmForecast({ campaign }) {
  const mobile = useIsMobile();
  const saves = useStore(s => s.savedSettlements);
  const [interval, setSpan] = useState('one_month');
  const [running, setRunning] = useState(false);
  const [view, setView] = useState(null); // { digest, refusals, interval }
  const [fp, setFp] = useState('');

  const memberSaves = useMemo(() => {
    const memberIds = new Set((campaign?.settlementIds || []).map(String));
    return (saves || []).filter(save => memberIds.has(String(save.id)));
  }, [campaign?.settlementIds, saves]);
  const settlementNameById = useMemo(
    () => new Map(memberSaves.map(save => [
      String(save.id),
      String(save?.settlement?.name || save?.name || 'A campaign settlement'),
    ])),
    [memberSaves],
  );

  // composer-realm-verbs-3 — CANDIDATE LANE DEFERRAL (deliberate, recorded — not
  // a gap to re-find): the marginal with-vs-without view (runRealmForecast's
  // `candidate` arm + forecastDigest's marginal isolation) is DELIBERATELY not
  // wired here. The domain lane (runRealmForecast candidate) is built + pinned
  // (forecastRun.test.js), but its UI is owner-gated product scope, recorded in
  // memory/w-composer-2-realm-lift.md ("candidate-run forecast UI (marginal view
  // in the composer pane) not wired"). This pane renders the BASELINE pending
  // future (§10's headline) + the realm-scope beats; a staged order already
  // appears inside that baseline.
  async function run() {
    setRunning(true);
    try {
      const { simulatePendingFuture, forecastDigest, workerBackedRunner } =
        await import('../../domain/worldPulse/forecastRun.js');
      // THE FORECAST LEAVES THE MAIN THREAD. Both modules are dynamic-imported inside this
      // handler, so neither joins the first-paint closure. The domain module never imports the
      // transport — this pane owns both halves and hands them to each other.
      const { runAdvanceInterval } = await import('../../lib/advanceWorkerClient.js');
      const now = new Date().toISOString();
      const runOut = await simulatePendingFuture({
        campaign, saves: memberSaves, interval, now,
        runInterval: workerBackedRunner(runAdvanceInterval),
      });
      setView({
        digest: forecastDigest(runOut, memberSaves),
        refusals: runOut.refusals,
        interval,
      });
      setFp(forecastFingerprint(campaign, interval, memberSaves));
    } finally {
      setRunning(false);
    }
  }

  // Staleness: recompute the live fingerprint cheaply on render (string build).
  const liveFp = useMemo(
    () => view ? forecastFingerprint(campaign, interval, memberSaves) : '',
    [view, campaign, interval, memberSaves],
  );
  const stale = view && liveFp !== fp;

  return (
    <div style={{ marginTop: SP.sm, borderTop: `1px solid ${BORDER}`, paddingTop: SP.sm }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, fontFamily: sans, color: MUTED,
          letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          <Telescope size={12} /> Forecast the pending future
        </span>
        <span style={{ display: 'inline-flex', gap: 4 }}>
          {INTERVALS.map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={interval === key ? 'primary' : 'ghost'}
              aria-pressed={interval === key}
              onClick={() => setSpan(key)}
            >
              {label}
            </Button>
          ))}
        </span>
        <Button size="sm" variant="primary" disabled={running} onClick={run}>
          {running ? 'Running the future…' : 'Run forecast'}
        </Button>
      </div>

      {view && (
        <div style={{ marginTop: SP.sm }}>
          <div
            data-testid="realm-forecast-boundary"
            style={{
              marginBottom: SP.sm,
              color: INK,
              fontFamily: sans,
              fontSize: chromeFontSize(FS.xs, mobile),
              fontWeight: 800,
            }}
          >
            Projected interval: {intervalLabel(view.interval)}
          </div>
          {stale && (
            <div style={{
              padding: SP.sm, marginBottom: SP.sm, border: `1px dashed ${BORDER}`,
              fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: MUTED,
            }}>
              The world or the docket changed underneath this forecast. It no longer speaks for the pending future. Run it again.
            </div>
          )}
          {(view.refusals || []).length > 0 && (
            <section
              aria-labelledby="realm-forecast-refusals"
              style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: MUTED, marginBottom: SP.sm }}
            >
              <div id="realm-forecast-refusals" style={{ color: INK, fontWeight: 850 }}>
                Orders currently expected to be refused
              </div>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                {view.refusals.map(refusal => (
                  <li key={refusal.queueId || `${refusal.saveId}:${refusal.eventType}`}>
                    {settlementNameById.get(String(refusal.saveId)) || 'A campaign settlement'}:{' '}
                    {actionLabel(refusal.eventType) || 'order'}. {vetoSentence(refusal.code, refusal.detail)}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
            {view.digest.members.map(m => (
              <div key={m.saveId} style={{ padding: SP.sm, border: `1px solid ${BORDER}`, background: CARD }}>
                <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontFamily: sans, color: INK, fontWeight: 700 }}>
                  {m.name}
                  <span style={{ color: MUTED, fontWeight: 400, marginLeft: 8 }}>
                    {formatCount(m.populationBefore)} → {formatCount(m.populationAfter)}
                    {m.tierBefore !== m.tierAfter ? ` · ${settlementSizeLabel(m.tierBefore)} → ${settlementSizeLabel(m.tierAfter)}` : ''}
                  </span>
                </div>
                {m.beats.slice(0, 5).map((b, i) => (
                  <div key={i} style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: MUTED, marginTop: 2 }}>
                    {Number.isFinite(b.tick) ? `Week ${b.tick}: ` : ''}{b.headline}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {/* composer-realm-verbs-3: the realm-scope beats — the digest's
              "readable in both directions" law (§10). These are the news beats
              that belong to NO single member (realm-wide events: treaties,
              coalitions, foreign intervention), rendered as a realm band. */}
          {(view.digest.realm || []).length > 0 && (
            <div style={{ marginTop: SP.sm, padding: SP.sm, border: `1px solid ${BORDER}`, background: CARD }}>
              <div style={{
                fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, fontFamily: sans, color: MUTED,
                letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 2,
              }}>
                Across the realm
              </div>
              {view.digest.realm.slice(0, 6).map((b, i) => (
                <div key={i} style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: MUTED, marginTop: 2 }}>
                  {Number.isFinite(b.tick) ? `Week ${b.tick}: ` : ''}{b.headline}
                </div>
              ))}
            </div>
          )}
          {view.digest.pauseMarkers.length > 0 && (
            <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: MUTED, marginTop: SP.xs }}>
              {view.digest.pauseMarkers.length} moment{view.digest.pauseMarkers.length === 1 ? '' : 's'} where the world would await your word (auto-resolved with defaults here).
            </div>
          )}
          <p style={{ fontSize: proseFontSize(FS.xxs, mobile), color: MUTED, margin: '8px 0 0', fontStyle: 'italic', lineHeight: 1.5 }}>
            This forecast runs the realm forward from where it stands now, over the interval you chose. It counts
            the orders on the docket and the realm&apos;s own changes, assumes you make no further edits and the party
            does nothing, and takes the default wherever the world would wait for your word. It leaves out the wider
            ripples of a queued party action, so treat it as guidance, not a promise.
          </p>
        </div>
      )}
    </div>
  );
}

/** Compatibility export for focused UI tests and external callers. */
export function liveFingerprint(campaign, interval, saves = []) {
  return forecastFingerprint(campaign, interval, saves);
}

/*
 * §69.3 PROSE-LEAK ALLOWANCE — DM-TOOL TIER, recorded in-file as the ruling requires.
 * The forecast digest stamps each beat with the week it falls in, inside a
 * THROWAWAY run of the coming season. The number is how the DM lines a
 * glimpsed beat up against the real realm, and there is no real calendar to
 * name because none of it has happened.
 *
 * §69.3 splits the tiers: a raw engine week counter is ALLOWED on a DM-facing
 * instrument, where the number is the control the DM operates, and FORBIDDEN on
 * player, public and PDF surfaces, which cure to the calendar phrase
 * (src/domain/display/humanizeEngineTokens.js).
 *
 * This record is LOAD-BEARING, not decorative: tests/copy/proseLeak.test.js parses
 * the line below, exempts exactly that many hits of that class in this file, and
 * reds both ways — if the file grows one more, and if the allowance outlives the
 * sites it was granted for.
 *
 * It sits at the FOOT of the file on purpose: tests/lint/.prose-numerics-baseline.json
 * addresses its rows by path AND LINE, so a block inserted at the head would rot
 * every row beneath it in a census this member has no business moving.
 * prose-leak-allowance: week 2
 */

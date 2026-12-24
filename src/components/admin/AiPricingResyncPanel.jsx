/**
 * AiPricingResyncPanel.jsx — Admin surface for the AI pricing resync.
 *
 * The resync recalibrates per-model credit costs from real usage cost: it
 * refetches provider list prices, merges them under guards, aggregates the
 * usage window, and recomputes each profile×feature credit cost toward a target
 * margin (bounded to one step per run). The heavy lifting is server-side in the
 * `ai_pricing_resync` admin-actions edge action — this panel is the operator's
 * cockpit: it shows when the schedule last changed, runs the action (DRY-RUN by
 * default so a preview never writes), and renders the returned report.
 *
 * Dry-run is CHECKED by default on purpose: applying rewrites the live pricing
 * config, so the safe default is "show me what would change" and the operator
 * unchecks to commit. Requires developer/admin (the edge action gates isHighest;
 * this UI mounts only inside AdminPanel, itself elevated-only) — the real
 * authority is server-side.
 *
 * Style mirrors AdminUsersPanel/SupportQueuePanel: renders flat (the parent
 * <Section> supplies the card frame + heading), inline strings (admin surfaces
 * are operator tooling, not user-facing copy), the house invoke-error pattern
 * (throw on transport error OR data.error), a busy flag, and the semantic
 * theme tokens.
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import useLivePricing from '../../hooks/useLivePricing.js';
import Button from '../primitives/Button.jsx';
import {
  INK, MUTED, BODY, BORDER2, CARD_HDR, RED, GOLD_TXT, sans, SP, FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js'; import { accountDate } from '../../lib/accountDates.js';

/** Format an ISO timestamp for the "last updated" line, resilient to junk. */
function formatUpdatedAt(iso) {
  if (!iso) return 'never';
  return accountDate(iso) || String(iso);
}

/**
 * Infer the provider label for a candidate row from its model id. The report's
 * `candidates` are ParsedPrice rows ({modelId, inputPerMtok, outputPerMtok}) —
 * the merge layer does NOT stamp a `provider` field on them, so derive it from
 * the id prefix rather than reading a key that isn't there.
 */
function candidateProvider(modelId) {
  const id = String(modelId || '').toLowerCase();
  if (id.startsWith('claude')) return 'anthropic';
  if (id.startsWith('gpt')) return 'openai';
  return 'provider';
}

/** Small labelled block wrapping a table/list; hidden when empty. */
function ReportBlock({ title, count, children }) {
  const mobile = useIsMobile();
  return (
    <div style={{ marginTop: SP.md }}>
      <div style={{
        fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: MUTED, fontFamily: sans,
        textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: SP.xs,
      }}>
        {title}{count != null ? ` (${count})` : ''}
      </div>
      {children}
    </div>
  );
}

/** Shared header-row style for the mini report tables. */
const headRow = (mobile) => ({
  display: 'flex', gap: SP.sm, padding: `${SP.xs}px ${SP.md}px`,
  background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
  fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, textTransform: 'uppercase',
  letterSpacing: '0.06em', fontFamily: sans,
});
const bodyRow = {
  display: 'flex', gap: SP.sm, padding: `${SP.sm}px ${SP.md}px`,
  borderBottom: `1px solid ${BORDER2}`, fontSize: FS.sm, fontFamily: sans, color: INK,
};
const tableWrap = { border: `1px solid ${BORDER2}`, overflow: 'hidden' };

export default function AiPricingResyncPanel() {
  // This panel is lazy, so the live read never enters the first-paint graph.
  const mobile = useIsMobile();
  const aiPricing = useLivePricing();

  const [dryRun, setDryRun] = useState(true);   // safe default: preview, don't write
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);

  // Nightly auto-resync (migration 115): status + toggle. Fetched on mount.
  const [cron, setCron] = useState(null);
  const [cronBusy, setCronBusy] = useState(false);
  const [cronError, setCronError] = useState(null);

  const fetchCronStatus = useCallback(async () => {
    setCronError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-actions', {
        body: { action: 'ai_pricing_cron_status' },
      });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      setCron(data || null);
    } catch (e) {
      setCronError(e?.message || 'The nightly run did not load. Reload the page.');
    }
  }, []);

  // Status-load effect: fetchCronStatus() clears the error + sets cron on mount.
  // Intentional (the load effect of a mount).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchCronStatus(); }, [fetchCronStatus]);

  const toggleCron = useCallback(async () => {
    if (!cron) return;
    setCronBusy(true); setCronError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-actions', {
        body: { action: 'ai_pricing_cron_set', enabled: !cron.enabled },
      });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      await fetchCronStatus();
    } catch (e) {
      setCronError(e?.message || 'The nightly run was not changed. Try again.');
    } finally {
      setCronBusy(false);
    }
  }, [cron, fetchCronStatus]);

  const runResync = useCallback(async () => {
    setBusy(true); setError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-actions', {
        body: { action: 'ai_pricing_resync', dryRun },
      });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      setReport(data || null);
    } catch (e) {
      setError(e?.message || 'The run did not finish. Reload the page before you try again.');
    } finally {
      setBusy(false);
    }
  }, [dryRun]);

  return (
    // Flat by design: the parent <Section> already frames this as a card with a
    // heading + body padding, so a self-framed card here would double the box.
    <section aria-label="AI prices">
      {/* Nightly auto-resync (migration 115): status + kill-switch toggle. The
          real schedule is a pg_cron job; this block reflects + toggles it. */}
      <div aria-label="Every night" style={{
        padding: SP.md, marginBottom: SP.md,
        background: CARD_HDR, border: `1px solid ${BORDER2}`,
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.md }}>
          <span style={{
            fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: MUTED, fontFamily: sans,
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            Every night
          </span>
          {cron && (
            <span style={{
              fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, fontFamily: sans,
              textTransform: 'uppercase', letterSpacing: '0.06em',
              padding: `2px ${SP.xs}px`,
              color: cron.enabled ? INK : MUTED,
              border: `1px solid ${cron.enabled ? 'transparent' : BORDER2}`,
            }}>
              {cron.enabled ? 'On' : 'Off'}
            </span>
          )}
          {cron && (
            <Button variant="ghost" size="sm" onClick={toggleCron} disabled={cronBusy} busy={cronBusy}>
              {cron.enabled ? 'Turn off' : 'Turn on'}
            </Button>
          )}
        </div>

        {cronError && (
          <p role="alert" style={{ fontSize: FS.sm, color: RED, fontFamily: sans, marginTop: SP.xs }}>{cronError}</p>
        )}

        {cron && (
          <div style={{ marginTop: SP.sm, fontSize: FS.sm, color: BODY, fontFamily: sans, lineHeight: 1.7 }}>
            {cron.configured ? cron.enabled && (
              <div>
                Runs at midnight, {cron.timezone}.{' '}
                {cron.applyCreditCosts ? 'It also changes what the tasks cost in credits.' : 'It leaves the costs in credits as they are.'}
              </div>
            ) : (
              <div style={{ color: MUTED }}>
                Not set up yet, so nothing runs at night. Its address and its secret are set once in the database (migration 115).
              </div>
            )}
            <div style={{ color: MUTED }}>
              Last started: <strong style={{ color: INK }}>{cron.lastDispatchedOn || 'never'}</strong>
            </div>
            {cron.lastRun ? (
              <div style={{ color: cron.lastRun.ok ? BODY : RED }}>
                Last run: {cron.lastRun.ok ? 'went well' : 'failed'}, {formatUpdatedAt(cron.lastRun.at)}
                {cron.lastRun.ok && cron.lastRun.summary ? (
                  <>. {cron.lastRun.summary.priceChanges ?? 0} prices{cron.applyCreditCosts ? ` and ${cron.lastRun.summary.creditChanges ?? 0} costs in credits` : ''} changed, {cron.lastRun.summary.staleModels ?? 0} prices not updated</>
                ) : null}
                {!cron.lastRun.ok && cron.lastRun.error ? <>: {cron.lastRun.error}</> : null}
              </div>
            ) : (
              <div style={{ color: MUTED }}>Last run: never</div>
            )}
            {cron.lastRun?.ok && cron.lastRun.summary?.warnings?.length > 0 && (
              <ul style={{ margin: `${SP.xs}px 0 0`, paddingLeft: SP.lg, fontSize: chromeFontSize(FS.xs, mobile), color: RED, fontFamily: sans }}>
                {cron.lastRun.summary.warnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Last-updated + controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.md, marginBottom: SP.md }}>
        {aiPricing?.updatedAt && (
        <span style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
          Costs in credits last set:{' '}
          <strong style={{ color: INK }}>{formatUpdatedAt(aiPricing.updatedAt)}</strong>
        </span>)}
        <label htmlFor="ai-pricing-dry-run" style={{ display: 'inline-flex', alignItems: 'center', gap: SP.xs, fontSize: FS.sm, color: BODY, fontFamily: sans, cursor: 'pointer' }}>
          <input
            id="ai-pricing-dry-run"
            type="checkbox"
            checked={dryRun}
            onChange={(e) => setDryRun(e.target.checked)}
            aria-label="Only show what would change"
          />
          Only show what would change
        </label>
        <Button variant="gold" size="sm" onClick={runResync} disabled={busy} busy={busy}>
          {busy ? 'Reading the prices…' : dryRun ? 'Read the prices' : 'Update the prices'}
        </Button>
      </div>

      {error && (
        <p role="alert" style={{ fontSize: FS.sm, color: RED, fontFamily: sans }}>{error}</p>
      )}

      {report && (
        <div aria-label="What the reading found">
          {/* Run banner: dry-run vs applied, plus the usage window covered. */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.md,
            padding: SP.md, marginBottom: SP.sm,
            background: CARD_HDR, border: `1px solid ${BORDER2}`,
          }}>
            <span style={{
              fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, fontFamily: sans,
              textTransform: 'uppercase', letterSpacing: '0.06em',
              color: report.dryRun ? GOLD_TXT : INK,
            }}>
              {report.dryRun ? 'Preview: nothing was changed' : 'Saved'}
            </span>
            {report.usage && (
              <span style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
                From the last {report.usage.windowDays} days: {report.usage.totalRuns} runs, {report.usage.profilesCovered} models
              </span>
            )}
          </div>

          {/* Credit changes — the headline: old → new per profile/feature. */}
          {report.creditChanges?.length > 0 && (
            <ReportBlock title="Credit changes" count={report.creditChanges.length}>
              <div style={tableWrap} role="table" aria-label="Credit changes">
                <div style={headRow(mobile)} role="row">
                  <span role="columnheader" style={{ flex: 2 }}>Model</span>
                  <span role="columnheader" style={{ flex: 1 }}>Task</span>
                  <span role="columnheader" style={{ flex: 1, textAlign: 'right' }}>Old to new</span>
                  <span role="columnheader" style={{ flex: 1, textAlign: 'right' }}>Recommended</span>
                  <span role="columnheader" style={{ flex: 1, textAlign: 'right' }}>Runs</span>
                </div>
                {report.creditChanges.map((c, i) => (
                  <div key={`${c.profile}-${c.feature}-${i}`} style={bodyRow} role="row">
                    <span role="cell" style={{ flex: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.profile}</span>
                    <span role="cell" style={{ flex: 1, color: MUTED }}>{c.feature}</span>
                    <span role="cell" style={{ flex: 1, textAlign: 'right', fontWeight: 600 }}>
                      {c.old} to <span style={{ color: c.new > c.old ? RED : BODY }}>{c.new}</span>
                    </span>
                    <span role="cell" style={{ flex: 1, textAlign: 'right', color: MUTED }}>{c.recommended ?? '–'}</span>
                    <span role="cell" style={{ flex: 1, textAlign: 'right', color: MUTED }}>{c.runs ?? '–'}</span>
                  </div>
                ))}
              </div>
            </ReportBlock>
          )}

          {/* Price changes — provider list-price movements per profile/field. */}
          {report.priceChanges?.length > 0 && (
            <ReportBlock title="Price changes" count={report.priceChanges.length}>
              <div style={tableWrap} role="table" aria-label="Price changes">
                <div style={headRow(mobile)} role="row">
                  <span role="columnheader" style={{ flex: 2 }}>Model</span>
                  <span role="columnheader" style={{ flex: 1 }}>Field</span>
                  <span role="columnheader" style={{ flex: 1, textAlign: 'right' }}>Old to new</span>
                </div>
                {report.priceChanges.map((c, i) => (
                  <div key={`${c.profile}-${c.field}-${i}`} style={bodyRow} role="row">
                    <span role="cell" style={{ flex: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.profile}</span>
                    <span role="cell" style={{ flex: 1, color: MUTED }}>{c.field}</span>
                    <span role="cell" style={{ flex: 1, textAlign: 'right' }}>
                      {String(c.old)} to {String(c.new)}
                    </span>
                  </div>
                ))}
              </div>
            </ReportBlock>
          )}

          {/* Low-data profile×feature groups (kept at current cost). */}
          {report.lowData?.length > 0 && (
            <ReportBlock title="Too few runs, left as they were" count={report.lowData.length}>
              <div style={{ fontSize: FS.sm, color: BODY, fontFamily: sans, lineHeight: 1.6 }}>
                {report.lowData.map((d, i) => (
                  <span key={`${d.profile}-${d.feature}-${i}`} style={{ display: 'inline-block', marginRight: SP.md }}>
                    {d.profile}, {d.feature}: {d.runs} {Number(d.runs) === 1 ? 'run' : 'runs'}
                  </span>
                ))}
              </div>
            </ReportBlock>
          )}

          {/* Stale models — a provider fetch that didn't refresh the price. */}
          {report.staleModels?.length > 0 && (
            <ReportBlock title="Prices not updated" count={report.staleModels.length}>
              <div style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
                {report.staleModels.join(', ')}
              </div>
            </ReportBlock>
          )}

          {/* Candidate models parsed from a provider but outside the 8 profiles. */}
          {report.candidates?.length > 0 && (
            <ReportBlock title="Other models on the price pages" count={report.candidates.length}>
              <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, lineHeight: 1.6 }}>
                {report.candidates.map((c, i) => (
                  <span key={`${c.modelId}-${i}`} style={{ display: 'inline-block', marginRight: SP.md }}>
                    {candidateProvider(c.modelId)}/{c.modelId}
                  </span>
                ))}
              </div>
            </ReportBlock>
          )}

          {/* Profile models a successful provider fetch didn't return. */}
          {report.missingFromProvider?.length > 0 && (
            <ReportBlock title="Not found on the price pages" count={report.missingFromProvider.length}>
              <div style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
                {report.missingFromProvider.join(', ')}
              </div>
            </ReportBlock>
          )}

          {/* Merge / fetch warnings surfaced by the guard layer. */}
          {report.warnings?.length > 0 && (
            <ReportBlock title="Warnings" count={report.warnings.length}>
              <ul style={{ margin: 0, paddingLeft: SP.lg, fontSize: FS.sm, color: RED, fontFamily: sans, lineHeight: 1.6 }}>
                {report.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </ReportBlock>
          )}

          {/* Nothing moved — an honest empty-state so a clean run doesn't read
              as a failed one. */}
          {!report.creditChanges?.length && !report.priceChanges?.length && (
            <p style={{ fontSize: FS.sm, color: BODY, fontFamily: sans, marginTop: SP.md }}>
              Nothing changes.
            </p>
          )}
        </div>
      )}

      {!report && !error && (
        <p style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
          With the box off, the new costs in credits hold for everyone at once.
        </p>
      )}
    </section>
  );
}

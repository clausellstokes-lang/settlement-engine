/*
 * §69.3 PROSE-LEAK ALLOWANCE — DM-TOOL TIER, recorded in-file as the ruling requires.
 * "matures in N tick(s)" is an instruction to the DM about how many advances the
 * queued impact still needs; the count is the action, not decoration.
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
 * prose-leak-allowance: tick 2
 */

import { useMemo } from 'react';

import { ensureRegionalGraph, isRegionalImpactAvailable } from '../../domain/region/index.js';
import { useStore } from '../../store/index.js';
import IconButton from '../primitives/IconButton.jsx';
import { BORDER, BODY, CARD, FS, GOLD, GOLD_BG, INK, MUTED, SECOND, sans, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';

function kindLabel(kind) {
  return String(kind || 'regional impact').replace(/_/g, ' ');
}

function goodsLabel(impact) {
  if (!impact?.goods?.length) return 'trade access';
  return impact.goods.map(g => g.label || g.id).slice(0, 3).join(', ');
}

function statusColor(status) {
  if (status === 'applied') return swatch.success;
  if (status === 'resolved') return SECOND;
  if (status === 'ignored') return MUTED;
  return GOLD;
}

function statusLabel(status) {
  if (status === 'applied') return 'applied';
  if (status === 'resolved') return 'resolved';
  if (status === 'ignored') return 'ignored';
  return 'queued';
}

export default function RegionalImpactInbox({ saveId, onApplied }) {
  const mobile = useIsMobile();
  const campaigns = useStore(s => s.campaigns);
  const applyQueuedRegionalImpact = useStore(s => s.applyQueuedRegionalImpact);
  const ignoreQueuedRegionalImpact = useStore(s => s.ignoreQueuedRegionalImpact);
  const resolveRegionalImpact = useStore(s => s.resolveRegionalImpact);

  const context = useMemo(() => {
    if (!saveId) return null;
    const campaign = (campaigns || []).find(c =>
      (c.settlementIds || []).map(String).includes(String(saveId))
    );
    if (!campaign) return null;
    // Render path: the campaign's own stamp, never a clock (see RegionalGraphSummary).
    const graph = ensureRegionalGraph(campaign.regionalGraph, { now: campaign.updatedAt || campaign.createdAt });
    const nodeNames = new Map(graph.nodes.map(node => [String(node.id), node.name]));
    const incoming = graph.queuedImpacts
      .filter(impact => String(impact.targetSettlementId) === String(saveId))
      .filter(impact => impact.status === 'queued' || impact.status === 'applied' || impact.status === 'resolved')
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'queued' ? -1 : 1;
        return (b.severity || 0) - (a.severity || 0);
      });
    const outgoingEvents = graph.eventLog
      .filter(event => String(event.sourceSettlementId) === String(saveId))
      .slice()
      .reverse()
      .slice(0, 3);
    return { campaign, graph, nodeNames, incoming, outgoingEvents };
  }, [campaigns, saveId]);

  if (!context || (!context.incoming.length && !context.outgoingEvents.length)) return null;

  const handleApply = async (impactId) => {
    // applyQueuedRegionalImpact is async now (it awaits the settlement save before
    // marking the campaign applied — F2). The store updates the live settlement
    // optimistically in phase 1; onApplied refreshes this detail's local copy
    // once the durable write confirms.
    const result = await applyQueuedRegionalImpact(context.campaign.id, impactId);
    if (result && String(result.saveId) === String(saveId)) onApplied?.(result);
  };

  const handleIgnore = (impactId) => {
    ignoreQueuedRegionalImpact(context.campaign.id, impactId);
  };

  const handleResolve = async (impactId) => {
    // resolveRegionalImpact is async now (it awaits the condition-removed settlement
    // save before marking the campaign 'resolved' — F2). Phase 1 updates the live
    // settlement optimistically; onApplied refreshes this detail once the durable
    // write confirms.
    const result = await resolveRegionalImpact(context.campaign.id, impactId);
    if (result && String(result.saveId) === String(saveId)) onApplied?.(result);
  };

  return (
    <section style={{
      background: CARD,
      border: `1px solid ${BORDER}`,
      padding: '12px 14px',
      marginTop: 12,
      marginBottom: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 9 }}>
        <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: INK, fontFamily: sans, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Regional Causality
        </div>
        <span style={{ marginLeft: 'auto', fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, fontFamily: sans }}>
          {realmNameOf(context.campaign)}
        </span>
      </div>

      {context.incoming.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {context.incoming.slice(0, 4).map(impact => {
            const sourceName = context.nodeNames.get(String(impact.sourceSettlementId)) || impact.sourceSettlementName || impact.sourceSettlementId;
            const color = statusColor(impact.status);
            const available = isRegionalImpactAvailable(impact);
            const delayTicks = Math.max(0, impact.delayTicks || 0);
            return (
              <div
                key={impact.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 8px',
                  border: `1px solid ${BORDER}`,
                  background: impact.status === 'applied' ? swatch.successBg : GOLD_BG,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                  <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color, fontFamily: sans, textTransform: 'lowercase' }}>
                    {statusLabel(impact.status)}
                  </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: chromeFontSize(FS.xs, mobile), color: BODY, fontWeight: 800, fontFamily: sans }}>
                    {kindLabel(impact.kind)}
                  </div>
                  <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: BODY, fontFamily: sans, lineHeight: 1.35 }}>
                    {sourceName} · {goodsLabel(impact)} · {Math.round((impact.severity || 0) * 100)}%
                    {impact.status === 'queued' && !available && delayTicks > 0 && (
                      <span style={{ color: SECOND, fontWeight: 700 }}> · matures in {delayTicks} tick{delayTicks === 1 ? '' : 's'} (advance the realm to apply)</span>
                    )}
                  </div>
                </div>
                {impact.status === 'queued' && (
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <IconButton
                      glyph="✓"
                      word={available ? undefined : 'Delayed'}
                      label={available
                        ? 'Apply regional impact'
                        : delayTicks > 0
                          ? `Delayed: matures in ${delayTicks} tick${delayTicks === 1 ? '' : 's'}; advance the realm to apply`
                          : 'Impact is delayed'}
                      tone="primary"
                      disabled={!available}
                      onClick={() => handleApply(impact.id)}
                    />
                    <IconButton
                      glyph="⊘"
                      label="Ignore regional impact"
                      onClick={() => handleIgnore(impact.id)}
                    />
                  </div>
                )}
                {impact.status === 'applied' && (
                  <div style={{ flexShrink: 0 }}>
                    <IconButton
                      glyph="↶"
                      label="Resolve regional impact"
                      onClick={() => handleResolve(impact.id)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {context.outgoingEvents.length > 0 && (
        <div style={{ marginTop: context.incoming.length ? 10 : 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {context.outgoingEvents.map(event => (
            <div key={event.id} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: chromeFontSize(FS.xxs, mobile), color: SECOND, fontFamily: sans }}>
              <span style={{ color: INK, fontWeight: 700 }}>{event.sourceEvent?.type || 'Regional event'}</span>
              <span>sent {event.impactIds?.length || 0} impact{(event.impactIds?.length || 0) === 1 ? '' : 's'}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

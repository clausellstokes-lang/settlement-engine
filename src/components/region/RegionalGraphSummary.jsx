/*
 * THE REGIONAL SYSTEM'S WORDS (STRICT K 1, 2026-12-16): a link between two settlements, a change it carries, a week of
 * the campaign's own time. A delayed change is ready after a number of WEEKS (a tick is one week,
 * src/domain/display/humanizeEngineTokens.js `tickCalendarLabel`); the Realm's advance that matures it is behind its
 * shut door, so no line here sends the reader there. The two counters it once printed as ticks are cured, and their
 * prose-leak allowance is struck with them (tests/copy/proseLeak.test.js).
 */

import { useState } from 'react';

import { ensureRegionalGraph, isRegionalImpactAvailable } from '../../domain/region/index.js';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import { BODY, CARD, FS, GOLD_BG, INK, SECOND, SP, sans, swatch } from '../theme.js';
import RegionalCausalChainViewer from './RegionalCausalChainViewer.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

function labelForType(type) {
  return String(type || 'channel').replace(/_/g, ' ');
}

function goodsLabel(channel) {
  if (!channel?.goods?.length) return '';
  return ` · ${channel.goods.map(g => g.label || g.id).slice(0, 3).join(', ')}`;
}

function impactGoodsLabel(impact) {
  if (!impact?.goods?.length) return 'trade access';
  return impact.goods.map(g => g.label || g.id).slice(0, 3).join(', ');
}

/** "1 week", "2 weeks": a delay in the campaign's weeks (a tick is one week). */
function weeksPhrase(count) {
  return `${count} ${count === 1 ? 'week' : 'weeks'}`;
}

export default function RegionalGraphSummary({
  campaign,
  settlementCount = 0,
  onDiscover,
  onConfirmChannel,
  onApplyImpact,
  onIgnoreImpact,
  onResolveImpact,
  onApplyAllImpacts,
  onIgnoreAllImpacts,
}) {
  // Discover is a TRUE TOGGLE (owner order 2026-07-22): the discovered-
  // suggestions section opens on the first press and closes on the next.
  // Default-open when the persisted graph already carries suggested channels so
  // a reload never hides candidates the DM discovered in an earlier session.
  // The lazy initializer reads the graph once and tolerates a null campaign —
  // the guard below has not run yet, so this hook stays unconditional (Rules of
  // Hooks): it must sit ABOVE the early return.
  const mobile = useIsMobile();
  const [suggestionsOpen, setSuggestionsOpen] = useState(
    // The lazy initializer must not read a clock — it would stamp a throwaway graph at
    // mount time. The campaign's own stamp is the deterministic in-band answer.
    () => ensureRegionalGraph(campaign?.regionalGraph, { now: campaign?.updatedAt || campaign?.createdAt })
      .channels.some(c => c.status === 'suggested'),
  );

  if (!campaign || settlementCount < 2) return null;

  const graph = ensureRegionalGraph(campaign.regionalGraph, { now: campaign.updatedAt || campaign.createdAt });
  const suggested = graph.channels.filter(c => c.status === 'suggested');
  const confirmed = graph.channels.filter(c => c.status === 'confirmed');
  const queuedImpacts = graph.queuedImpacts.filter(i => i.status === 'queued');
  const availableImpacts = queuedImpacts.filter(isRegionalImpactAvailable);
  const appliedImpacts = graph.queuedImpacts.filter(i => i.status === 'applied');
  const resolvedImpacts = graph.queuedImpacts.filter(i => i.status === 'resolved');
  const nodeNames = new Map(graph.nodes.map(node => [String(node.id), node.name]));
  const topSuggestions = suggested
    .slice()
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
    .slice(0, 3);
  const topImpacts = queuedImpacts
    .slice()
    .sort((a, b) => (b.severity || 0) - (a.severity || 0))
    .slice(0, 3);
  const recentEvents = graph.eventLog.slice().reverse().slice(0, 3);

  return (
    // No leading borderTop false-floor (P5): the folder interior is one grouped
    // region, so a full-width hairline above the cards read as a page-end and
    // chopped the folder into stacked panels. Vertical spacing (marginTop) + the
    // cream background now mark the boundary between the strip above and this band.
    <div style={{
      marginTop: SP.sm,
      padding: '9px 12px',
      background: CARD,
    }}>
      {/* Glance sentence — one plain truth, composed from the SAME channel /
          impact counts below (legibility wave, 2026-07-22). "Regional graph" was a
          builder term with no user definition; the door is now "Between Your
          Towns" and the raw five-count stat is demoted to the secondary line. */}
      <div style={{ fontSize: chromeFontSize(FS.xs, mobile), color: INK, fontWeight: 700, fontFamily: sans, marginBottom: 4 }}>
        {confirmed.length === 0
          ? 'No confirmed links between your settlements.'
          : `${confirmed.length} confirmed link${confirmed.length === 1 ? '' : 's'} between your settlements.`}
        {availableImpacts.length > 0 && ` ${availableImpacts.length} change${availableImpacts.length === 1 ? '' : 's'} ready to apply.`}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: INK, fontWeight: 800, fontFamily: sans }}>
          Between your settlements
        </span>
        <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: BODY, fontFamily: sans }}>
          {suggested.length} suggested · {queuedImpacts.length - availableImpacts.length} waiting · {appliedImpacts.length} applied · {resolvedImpacts.length} resolved
        </span>
        {availableImpacts.length > 1 && (
          <>
            <IconButton
              glyph="✓✓"
              word="Apply all"
              label="Apply all ready changes"
              onClick={() => onApplyAllImpacts?.(campaign.id)}
              tone="primary"
              size="md"
              style={{ marginLeft: 'auto' }}
            />
            <IconButton
              glyph="⊘"
              word="Ignore all"
              label="Ignore all waiting and ready changes"
              onClick={() => onIgnoreAllImpacts?.(campaign.id)}
              tone="default"
              size="md"
            />
          </>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            // True toggle: an open suggestions section closes on the next press;
            // a closed one runs discovery and opens (owner order 2026-07-22).
            if (suggestionsOpen) {
              setSuggestionsOpen(false);
            } else {
              onDiscover?.(campaign.id);
              setSuggestionsOpen(true);
            }
          }}
          aria-expanded={suggestionsOpen}
          style={{ marginLeft: availableImpacts.length > 1 ? 0 : 'auto' }}
        >
          {suggestionsOpen ? 'Hide suggestions' : 'Suggest links'}
        </Button>
      </div>

      {suggestionsOpen && topSuggestions.length > 0 && (
        // Flattened to tint-only rows (no per-row border) so the folder keeps two
        // earned elevations — the folder border + the settlement-card borders —
        // not three nested ones (P5 anti-box-soup). The tint + the SP.sm column
        // gap carry the row-from-row grouping the borders used to do.
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: 8 }}>
          {topSuggestions.map(channel => (
            <div
              key={channel.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 7px',
                background: swatch['#F8F4EE'],
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: BODY, fontWeight: 700, fontFamily: sans }}>
                  {nodeNames.get(String(channel.from)) || channel.from} → {nodeNames.get(String(channel.to)) || channel.to} · {labelForType(channel.type)}{goodsLabel(channel)}
                </div>
                <div style={{ fontSize: chromeFontSize(FS.micro, mobile), color: BODY, fontFamily: sans }}>
                  {Math.round((channel.confidence || 0) * 100)}% likely · {Math.round((channel.strength || 0) * 100)}% strong
                </div>
              </div>
              <IconButton
                glyph="✓"
                label="Confirm link"
                onClick={() => onConfirmChannel?.(campaign.id, channel.id)}
                tone="primary"
                size="md"
              />
            </div>
          ))}
        </div>
      )}

      {topImpacts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: 8 }}>
          {topImpacts.map(impact => {
            const available = isRegionalImpactAvailable(impact);
            // A queued impact isn't acceptable until it matures (delayTicks ticks
            // down to 0). Show WHY the Accept is disabled — the bare disabled
            // checkmark read as a dead button. It matures as the Realm advances.
            const delayTicks = Math.max(0, impact.delayTicks || 0);
            return (
            <div
              key={impact.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 7px',
                background: GOLD_BG,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: BODY, fontWeight: 700, fontFamily: sans }}>
                  {nodeNames.get(String(impact.targetSettlementId)) || impact.targetSettlementId} · {labelForType(impact.kind)}
                </div>
                <div style={{ fontSize: chromeFontSize(FS.micro, mobile), color: BODY, fontFamily: sans }}>
                  {impactGoodsLabel(impact)} · severity {Math.round((impact.severity || 0) * 100)}%
                  {!available && delayTicks > 0 && (
                    <span style={{ color: SECOND, fontWeight: 700 }}> · ready in {weeksPhrase(delayTicks)}</span>
                  )}
                </div>
              </div>
              <IconButton
                glyph="✓"
                word={available ? undefined : 'Delayed'}
                label={available
                  ? 'Apply change'
                  : delayTicks > 0
                    ? `Delayed: ready in ${weeksPhrase(delayTicks)}`
                    : 'Delayed'}
                disabled={!available}
                onClick={() => onApplyImpact?.(campaign.id, impact.id)}
                tone="primary"
                size="md"
              />
              <IconButton
                glyph="⊘"
                label="Ignore change"
                onClick={() => onIgnoreImpact?.(campaign.id, impact.id)}
                tone="default"
                size="md"
              />
            </div>
            );
          })}
        </div>
      )}

      <RegionalCausalChainViewer
        campaign={campaign}
        onApplyImpact={onApplyImpact}
        onIgnoreImpact={onIgnoreImpact}
        onResolveImpact={onResolveImpact}
      />

      {recentEvents.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
          {recentEvents.map(event => (
            <div
              key={event.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: chromeFontSize(FS.micro, mobile),
                color: SECOND,
                fontFamily: sans,
              }}
            >
              <span style={{ color: BODY, fontWeight: 700 }}>
                {nodeNames.get(String(event.sourceSettlementId)) || event.sourceSettlementName || event.sourceSettlementId}
              </span>
              <span>{event.sourceEvent?.type ? actionLabel(event.sourceEvent.type) : 'Event'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
import { actionLabel } from '../../domain/events/actionLabel.js'; // row 1692; at the end of the file, so no cited line moves

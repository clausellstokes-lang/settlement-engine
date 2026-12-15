/**
 * PendingIntentions — Campaign-clock (Phase C3).
 *
 * When a settlement is bound to a canonized campaign world, events authored on
 * it don't resolve immediately — they queue and resolve simultaneously with
 * every other member at the next World Pulse. This panel surfaces THIS
 * settlement's queued intentions with a per-item cancel, so the DM can retract
 * an intention before the tick resolves it.
 *
 * Renders nothing when the settlement isn't clock-bound or has no queue.
 */

import { useMemo } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { useStore } from '../../store/index.js';
import { lapseOf, campaignPeerCountFor } from '../../domain/display/docketLapse.js';
import { eventToComposerIntent } from './eventComposer/editSeed.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, ClerksWord } from '../organic/Devices.jsx';
import EditVerb from './EditVerb.jsx';

const TYPE_LABELS = {
  APPLY_STRESSOR: 'Apply stressor',
  RESOLVE_STRESSOR: 'Resolve stressor',
  ADD_INSTITUTION: 'Add institution',
  REMOVE_INSTITUTION: 'Remove institution',
  ADD_RESOURCE: 'Add resource',
  REMOVE_RESOURCE: 'Remove resource',
  ADD_TRADE_GOOD: 'Add trade good',
  REMOVE_TRADE_GOOD: 'Remove trade good',
  DEPLETE_RESOURCE: 'Deplete resource',
  RECOVERED_RESOURCE: 'Recover resource',
  CUT_TRADE_ROUTE: 'Cut trade route',
  PLAGUE: 'Plague',
  DESTROY_SETTLEMENT: 'Destroy settlement',
};

function labelFor(event) {
  const base = TYPE_LABELS[event?.type]
    || (event?.type ? String(event.type).replace(/_/g, ' ').toLowerCase() : 'change');
  const target = event?.payload?.label || event?.targetId;
  return target ? `${base}: ${target}` : base;
}

export default function PendingIntentions() {
  const activeSaveId = useStore(s => s.activeSaveId);
  const campaigns = useStore(s => s.campaigns);
  const cancelQueuedEvent = useStore(s => s.cancelQueuedEvent);
  const stageComposerIntent = useStore(s => s.stageComposerIntent);
  const settlement = useStore(s => s.settlement);
  const canUseCustom = useStore(s => (typeof s.canUseCustomContent === 'function' ? s.canUseCustomContent() : false));

  // Resolve the clock-bound campaign + this settlement's queue from the raw
  // campaigns array (stable ref until it changes) to avoid selector churn.
  const { campaignId, campaign, queued } = useMemo(() => {
    if (activeSaveId == null) return { campaignId: null, campaign: null, queued: [] };
    const sid = String(activeSaveId);
    const c = (campaigns || []).find(x =>
      (x?.accessState || 'active') === 'active'
      && (x.settlementIds || []).map(String).includes(sid)
      && x.worldState?.canonizedAt);
    if (!c) return { campaignId: null, campaign: null, queued: [] };
    return {
      campaignId: c.id,
      campaign: c,
      queued: (c.worldState.pendingEvents || []).filter(e => String(e.saveId) === sid),
    };
  }, [campaigns, activeSaveId]);

  // experience-product-fit-3: the composer's real ctx. campaignPeerCount excludes
  // this settlement's OWN save (activeSaveId), so a lone-member campaign reports
  // zero peers and a legitimate LAPSED is never suppressed.
  const peerCount = campaignPeerCountFor(campaign, activeSaveId);

  if (!campaignId || queued.length === 0) return null;

  // THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): a page of the kit, no box and no icon. Its
  // section head as the page spells it (the World Pulse is a name) with the count beside it; each queued order a ruled
  // line, a lapse the clerk's word with its sentence under it; Edit and Cancel are the kit's verbs in words, each keeping
  // its spoken name; the closing sentence as before. Pinned in tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface className="lk-page lk-edit-panel">
      <div className="lk-edit-headline">
        <SectionHead headCase="today">Queued for next World Pulse</SectionHead>
        <span className="lk-edit-count">{queued.length} pending</span>
      </div>

      <ul className="lk-edit-rows">
        {queued.map(item => {
          const lapsed = lapseOf(item.event, settlement, { canUseCustom, campaignPeerCount: peerCount });
          return (
            <li key={item.queueId} className="lk-edit-row lk-edit-order">
              <span className="lk-edit-order__what">
                {labelFor(item.event)}
                {lapsed && (
                  <>
                    {' '}<ClerksWord>LAPSED: needs your attention</ClerksWord>
                    <span className="lk-edit-order__lapse">
                      {lapsed}
                    </span>
                  </>
                )}
              </span>
              <EditVerb
                label="Reopen this queued order in the composer. Applying replaces it in place"
                onAction={() => {
                  stageComposerIntent(eventToComposerIntent(item.event, { campaignId, queueId: item.queueId }));
                  const anchor = document.querySelector('[data-anchor="event-composer"]');
                  if (anchor?.scrollIntoView) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                Edit
              </EditVerb>
              <EditVerb
                label="Cancel this queued intention before the next World Pulse"
                onAction={() => cancelQueuedEvent(campaignId, item.queueId)}
              >
                Cancel
              </EditVerb>
            </li>
          );
        })}
      </ul>

      <p className="lk-edit-line lk-i lk-secondary">
        These resolve simultaneously with every settlement when the world map advances time.
      </p>
    </Surface>
  );
}

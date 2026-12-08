/**
 * PlaceInRegionCard — the premium "Place in Region" close-out for the Create
 * flow. A worldbuilder's birth-time intent:
 * assign the settlement-to-be to a campaign/region and (optionally) name a patron
 * deity at birth.
 *
 * Premium-gated: non-premium sees a labeled teaser, never an interactive control
 * (the read surface is the free→premium signpost; the assign is the premium act).
 *
 * BYTE-IDENTICAL SAFETY: this writes only `config.targetCampaignId` +
 * `config.primaryDeityRef` — pure intent fields the static generator never keys a
 * golden fixture on (the golden CFGs set neither). It does NOT change any
 * config→generator mapping or default, so a given config still produces the
 * identical settlement. Mounted PRE-generation, the chosen intent bakes into
 * `settlement._config` (generateSettlement spreads store config into fullConfig),
 * so SaveToLibraryButton persists it (`config: settlement._config`); the actual
 * move-to-campaign + deity assignment is performed after save (library / editor),
 * where a settlement record exists to attach to. This card captures the intent.
 */

import { useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { buildRegistry } from '../../lib/customRegistry.js';
import { INK, SECOND, BODY, BORDER, BORDER2, CARD, GOLD, sans, serif_, FS, SP, PROSE_MAX } from '../theme.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

export default function PlaceInRegionCard() {
  const config = useStore(s => s.config);
  const updateConfig = useStore(s => s.updateConfig);
  const campaigns = useStore(s => s.campaigns || []);
  const customContent = useStore(s => s.customContent);
  const canManage = useStore(s => (typeof s.canUseCustomContent === 'function' ? s.canUseCustomContent() : false));
  const setPurchaseModalOpen = useStore(s => s.setPurchaseModalOpen);
  // Purchases stay closed until launch (lib/launchGate.js): the Upgrade CTA is
  // disabled and wears the Available at launch pill.
  const purchasesAreOpen = purchasesOpen();

  const deities = useMemo(() => {
    try {
      return buildRegistry(customContent || {}).listCustom('deities');
    } catch {
      return [];
    }
  }, [customContent]);

  const wrap = {
    border: `1px solid ${BORDER}`, borderLeft: `3px solid ${GOLD}`,
    padding: `${SP.md}px ${SP.lg}px`, background: CARD,
  };
  const heading = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <span style={{ fontFamily: serif_, fontSize: FS.xl, fontWeight: 700, color: INK }}>Place in Region</span>
      {/* Subordinate qualifier pushed to the far right so the title is the
          unambiguous single focal point of the header. */}
      <span style={{ marginLeft: 'auto', fontSize: FS.xs, color: BODY }}>premium</span>
    </div>
  );

  // ── Premium gate: read teaser, never an interactive control ────────────────
  // The teaser and its Upgrade sell the Realm and custom content, so they are
  // withheld while either page is closed (src/lib/underDevelopment.js).
  if (!canManage && (doorClosed(DOOR.REALM) || doorClosed(DOOR.CUSTOM_CONTENT))) return null;
  if (!canManage) {
    return (
      <div data-testid="place-in-region-card" style={wrap}>
        {heading}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: FS.sm, color: SECOND, lineHeight: 1.5 }}>
          <span style={{ flex: 1 }}>
            Assign this settlement to a campaign and a patron deity at birth, then advance the region for years.
          </span>
          <Button variant="gold" size="sm" disabled={!purchasesAreOpen} onClick={() => setPurchaseModalOpen?.(true)} style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}>
            Upgrade
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
      </div>
    );
  }

  const targetId = config.targetCampaignId || '';
  // While the custom content page is closed the deity picker is withheld and a stored
  // patron is not given to a new town (store/settlementGenerateAction.js), so the card
  // does not name it; the stored value is left as it is.
  const deityOffered = !doorClosed(DOOR.CUSTOM_CONTENT);
  const deityRef = deityOffered ? config.primaryDeityRef || '' : '';

  return (
    <div data-testid="place-in-region-card" style={wrap}>
      {heading}
      <p style={{ fontSize: FS.xs, color: SECOND, margin: `0 0 ${SP.sm}px`, lineHeight: 1.4, maxWidth: PROSE_MAX }}>
        Optional. Choose where this settlement is born and who its people pray to. You can change both later.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: SP.md }}>
        <label htmlFor="place-campaign" style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: FS.xs, fontWeight: 700, color: SECOND, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Campaign / region</span>
          <select
            id="place-campaign"
            value={targetId}
            onChange={e => updateConfig({ targetCampaignId: e.target.value || null })}
            style={{ width: '100%', padding: '6px 10px', border: `1px solid ${BORDER2}`, fontSize: FS.sm, fontFamily: sans, color: INK, background: CARD, cursor: 'pointer' }}
          >
            <option value="">Unassigned (keep it standalone)</option>
            {campaigns.map(c => <option key={c.id} value={c.id}>{realmNameOf(c)}</option>)}
          </select>
          {campaigns.length === 0 && (
            <span style={{ fontSize: FS.xs, color: BODY }}>No campaigns yet. Create one in the Library, then return here.</span>
          )}
        </label>

        {deityOffered && <label htmlFor="place-deity" style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: FS.xs, fontWeight: 700, color: SECOND, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Patron deity at birth</span>
          <select
            id="place-deity"
            value={deityRef}
            onChange={e => updateConfig({ primaryDeityRef: e.target.value || null })}
            style={{ width: '100%', padding: '6px 10px', border: `1px solid ${BORDER2}`, fontSize: FS.sm, fontFamily: sans, color: INK, background: CARD, cursor: 'pointer' }}
          >
            <option value="">No primary deity (dormant)</option>
            {deities.map(d => <option key={d.refId} value={d.refId}>{d.name}</option>)}
          </select>
          {deities.length === 0 && (
            <span style={{ fontSize: FS.xs, color: BODY }}>Author a deity in the Compendium to assign one at birth.</span>
          )}
        </label>}
      </div>

      {/* Footer summary of the chosen-state outcome — the card's highest-signal
          content once an assignment is made. Flattened to a single top rule (no
          nested border-box) and raised above the field labels so the "what will
          happen" fact is not the quietest element on screen. */}
      {(targetId || deityRef) && (
        <div style={{ marginTop: SP.md, paddingTop: SP.sm, borderTop: `1px solid ${BORDER}`, fontSize: FS.sm, color: BODY, lineHeight: 1.4, maxWidth: PROSE_MAX }}>
          On save, this settlement will be offered to{' '}
          {targetId ? <strong>{campaigns.find(c => c.id === targetId)?.name || 'the chosen campaign'}</strong> : 'no campaign'}
          {deityRef ? <> with <strong>{deities.find(d => d.refId === deityRef)?.name || 'its patron deity'}</strong> as its patron.</> : '.'}
        </div>
      )}
    </div>
  );
}

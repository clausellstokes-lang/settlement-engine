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
 * so SaveToLibraryButton persists it (`config: settlement._config`); at the first save
 * the settlement joins the campaign (store/joinChosenCampaign.js, MEND 1 (E)). This card
 * captures the intent.
 */

import { useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { buildRegistry } from '../../lib/customRegistry.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';

export default function PlaceInRegionCard() {
  const config = useStore(s => s.config);
  const updateConfig = useStore(s => s.updateConfig);
  const campaigns = useStore(s => s.campaigns || []);
  const customContent = useStore(s => s.customContent);
  const canManage = useStore(s => (typeof s.canUseCustomContent === 'function' ? s.canUseCustomContent() : false));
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

  // ON THE SHEET (SITE-PAGE CREATE V, section (f)): a section of Create's working sheet, as the constraints' section
  // is: the grammar's h2, its help line, the fields the grammar's (`.sg-field`, its label over a select the grammar
  // draws) in the page's grid. The card's edge, gold stripe and ground are gone; nothing here is under 14 px. The
  // qualifier "premium" stands at the heading's right, as a fold's hint stands at its head's right.
  // @enforced-by tests/components/createFormFrame.test.jsx
  const heading = (
    <h2 id="cr-place" className="cr-h2-hint">
      Place in a campaign
      <span className="cr-h2-note">Cartographer</span>
    </h2>
  );

  // ── Premium gate: read teaser, never an interactive control ────────────────
  // The teaser and its Upgrade sell the Realm and custom content, so they are
  // withheld while either page is closed (src/lib/underDevelopment.js).
  if (!canManage && (doorClosed(DOOR.REALM) || doorClosed(DOOR.CUSTOM_CONTENT))) return null;
  if (!canManage) {
    return (
      <section data-testid="place-in-region-card" className="cr-section" aria-labelledby="cr-place">
        {heading}
        {/* THE LOCKED PURCHASE CONTROL keeps its act, its words and its gold exactly: a selling control. */}
        <div className="cr-line-tools">
          <span className="sg-help-line">
            Place this settlement in a campaign with a patron deity, then advance the region by years.
          </span>
          <Button variant="gold" size="sm" disabled={!purchasesAreOpen} onClick={() => navigate('pricing')} style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}>
            Upgrade
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
      </section>
    );
  }

  const targetId = config.targetCampaignId || '';
  // While the custom content page is closed the deity picker is withheld and a stored
  // patron is not given to a new town (store/settlementGenerateAction.js), so the card
  // does not name it; the stored value is left as it is.
  const deityOffered = !doorClosed(DOOR.CUSTOM_CONTENT);
  const deityRef = deityOffered ? config.primaryDeityRef || '' : '';
  // While the Library's "New campaign" is hidden (config/bookmarkLines.js) an account with no campaign has nothing to choose
  // here and no link to make one, so without the patron's field the section is not drawn.
  if (!NEW_CAMPAIGN_SHOWN && !deityOffered && !targetId && campaigns.length === 0) return null;

  return (
    <section data-testid="place-in-region-card" className="cr-section" aria-labelledby="cr-place">
      {heading}
      {deityOffered && <p className="sg-help-line">Choose where this settlement is born and who its people pray to. Both can change later.</p>}

      <div className="cr-grid">
        <label htmlFor="place-campaign" className="sg-field">
          <span className="sg-field-label">Campaign</span>
          <select
            id="place-campaign"
            value={targetId}
            onChange={e => updateConfig({ targetCampaignId: e.target.value || null })}
          >
            <option value="">None</option>
            {orderByName(campaigns, realmNameOf).map(c => <option key={c.id} value={c.id}>{realmNameOf(c)}</option>)}
          </select>
          {campaigns.length === 0 && (
            <span className="sg-help-line">{NEW_CAMPAIGN_SHOWN ? 'No campaigns yet. Create one in the Library.' : 'No campaigns yet.'}</span>
          )}
        </label>

        {deityOffered && <label htmlFor="place-deity" className="sg-field">
          <span className="sg-field-label">Patron deity</span>
          <select
            id="place-deity"
            value={deityRef}
            onChange={e => updateConfig({ primaryDeityRef: e.target.value || null })}
          >
            <option value="">None</option>
            {orderByName(deities, d => d.name).map(d => <option key={d.refId} value={d.refId}>{d.name}</option>)}
          </select>
          {deities.length === 0 && (
            <span className="sg-help-line">No deities yet. Create one in the Compendium.</span>
          )}
        </label>}
      </div>

      {/* What will happen once an assignment is made: the section's last line, in the body's ink at 14 px. */}
      {(targetId || deityRef) && (
        <div className="cr-place-outcome">
          {targetId
            ? <>Once saved, this settlement joins <strong>{campaigns.find(c => c.id === targetId)?.name || 'the chosen campaign'}</strong></>
            : 'On save, this settlement will be offered to no campaign'}
          {deityRef ? <> with <strong>{deities.find(d => d.refId === deityRef)?.name || 'its patron deity'}</strong> as its patron.</> : '.'}
        </div>
      )}
    </section>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 184; at the end of the file, so no cited line moves

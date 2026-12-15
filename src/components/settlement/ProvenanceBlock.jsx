/**
 * ProvenanceBlock — timestamps + campaign link.
 *
 * Lives in the right rail. Audit's framing:
 * "the right rail matters" — provenance is the bottom-of-rail context
 * that makes claims like "this is canon" feel concrete. DMs need to
 * know:
 *   (The seed is engineering and is shown to no one: point 129, 2026-12-01.)
 *   - when it was generated, last edited, canonized, last exported
 *   - which campaign it belongs to
 *
 * All values are read-only here; mutation happens elsewhere.
 */

import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { useStore } from '../../store/index.js';
import { EMPTY_VALUE } from '../theme.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, FieldList } from '../organic/Devices.jsx';

/**
 * @param {Object} props
 * @param {Object} [props.save]                  saved-settlement record
 */
export default function ProvenanceBlock({ save }) {
  const generatedAt  = useStore(s => s.generatedAt);
  const editedAt     = useStore(s => s.editedAt);
  const canonizedAt  = useStore(s => s.canonizedAt);
  const lastExportAt = useStore(s => s.lastExportAt);
  // Campaign membership runs from the CAMPAIGN to the settlement
  // (campaign.settlementIds), never the other way: no `campaignId` column was
  // ever created on a save (migration 104) and no writer has ever put one on a
  // save record. Reading `save.campaignId` therefore made this row an em-dash
  // for EVERY settlement, including genuine campaign members — it did not fail
  // to inform, it actively misinformed. `getCampaignForSettlement` is the
  // store's one spelling of that membership scan (String-normalized, active-
  // campaign only); OutputContainer and useTownScenePaneBridge already consume
  // it, so this is the third consumer of one derivation, not a third
  // derivation.
  const campaignName = useStore((s) => {
    const saveId = save?.id;
    if (saveId == null || typeof s.getCampaignForSettlement !== 'function') return null;
    return realmNameOf(s.getCampaignForSettlement(saveId)) || null;
  });

  // THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): a page of the kit, no card; its section head,
  // then the kit's field list (each label in rubric capitals ending in the owner's colon, its value beside it), the five
  // rows in their order. Pinned in tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface className="lk-page lk-edit-panel">
      <SectionHead>Provenance</SectionHead>
      <FieldList rows={[
        { label: 'Generated', value: fmt(generatedAt || save?.savedAt) },
        { label: 'Last edited', value: fmt(editedAt) || EMPTY_VALUE },
        { label: 'Canonized', value: fmt(canonizedAt) || 'Draft' },
        { label: 'Last export', value: fmt(lastExportAt) || EMPTY_VALUE },
        { label: 'Campaign', value: campaignName || EMPTY_VALUE },
      ]} />
    </Surface>
  );
}

function fmt(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}


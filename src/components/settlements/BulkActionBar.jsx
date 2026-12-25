/**
 * BulkActionBar: the Library's Select bar (UX overhaul Phase 3, plan §4.2). It stands while "Select" is on, says how many
 * settlements are chosen and offers what can be done with them: Add to campaign, Canonize, Export, Delete. It also owns its
 * own delete question and the line of an act on several that failed.
 *
 * ON THE PAPER: no ground and no frame. "Add to campaign" unfolds the campaigns as a row beneath the bar, in the page's flow
 * (hooks/useUnfold.js); "Delete" unfolds its question there, as on a settlement's line. One wrapping row at every width, the
 * two that end it ("Delete", "Done") at its right end.
 *
 * Drives directly off the useLibraryBulkSelect hook the parent owns. Add-to-campaign and Canonize are premium campaign acts,
 * so they hide themselves when `canManageCampaigns` is false. It asks only whether a chosen settlement's PDF was bought; no rng.
 */

import { useId, useRef } from 'react';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { RED, FS, sans } from '../theme.js';
import DeleteConfirmation from '../DeleteConfirmation';
import DeletePress from './DeletePress.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import useUnfold from '../../hooks/useUnfold.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { CANONIZE_LINE_SHOWN, NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';
import { deleteDetails } from './deleteQuestion.js';
import { useBoughtAnswers } from './useBoughtAnswers.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { usedTool } from '../../lib/usage.js';

/**
 * @param {{
 *   bulk: ReturnType<typeof import('../../hooks/useLibraryBulkSelect.js').useLibraryBulkSelect>,
 *   campaigns: Array<{ id: string, name: string }>,
 *   canManageCampaigns: boolean,
 *   error?: string | null,
 * }} props
 */
export default function BulkActionBar({ bulk, campaigns = [], canManageCampaigns, error = null }) {
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) no town is moved or canonized
  const selectedCount = bulk.selectedIds.size;
  const disabled = selectedCount === 0;
  const asked = bulk.deleteConfirm && !disabled;
  // What the chosen ones lose turns on whether a PDF was bought, asked when the question opens (row 780).
  const chosenSaves = bulk.selectedSaves || [];
  const bought = useBoughtAnswers(asked ? chosenSaves.map(save => save.id) : []);
  const deleteBlocked = !!bulk.getDeleteBlock?.();
  const choice = useUnfold();
  const questionId = useId();
  const deleteRef = useRef(null);
  // "Add to campaign" stands where there is one to add to. While the Library's "New campaign" is hidden (config/bookmarkLines.js)
  // an account with none has no press here and no line that names the hidden link.
  const addable = canManageCampaigns && !phone && (campaigns.length > 0 || NEW_CAMPAIGN_SHOWN);
  const choosing = choice.open && !disabled;
  // The press asks, and a second one, like "Keep", folds the question again; counted as on a settlement's line.
  const askOrKeep = () => { usedTool('library', asked ? 'delete_kept' : 'delete'); bulk.setDeleteConfirm(!asked); };

  return (
    <div data-testid="bulk-action-bar" className="lib-bulk">
      <div className="lib-bulk__row">
        <span role="status" aria-live="polite" aria-atomic="true" className="lib-bulk__count">{selectedCount} selected</span>

        {addable && (
          <Button variant="primary" size="sm" disabled={disabled} {...choice.press} aria-expanded={choosing}>
            Add to campaign <span aria-hidden="true">{choosing ? '▾' : '▴'}</span>
          </Button>
        )}

        {/* Behind the same closed switch as its two sisters (config/bookmarkLines.js; MEND 2 (H)): what is drawn alone. */}
        {CANONIZE_LINE_SHOWN && canManageCampaigns && !phone && (
          <Button variant="secondary" size="sm" disabled={disabled} onClick={bulk.canonizeBulk}>
            Canonize
          </Button>
        )}

        {/* Before launch, the launch teaser for every non-staff account (X-53). */}
        <LaunchGatedExport>
          <Button variant="secondary" size="sm" disabled={disabled} onClick={bulk.exportBulk}>
            Export settlements (JSON)
          </Button>
        </LaunchGatedExport>

        <span className="lib-bulk__end">
          <DeletePress ref={deleteRef} asked={asked} question={questionId} disabled={disabled || deleteBlocked}
            onClick={askOrKeep} />
          <Button variant="secondary" size="sm" onClick={bulk.clear}>Done</Button>
        </span>
      </div>

      {addable && choosing && (
        <div {...choice.row} role="group" aria-label="Campaigns" className="lib-unfold">
          {campaigns.length === 0 && <p className="lib-unfold__line">No campaigns yet. Create one with “New campaign”.</p>}
          {orderByName(campaigns, realmNameOf).map(c => (
            <Button key={c.id} variant="secondary" size="sm" disabled={!!bulk.getAddToCampaignBlock?.(c.id)}
              onClick={() => { bulk.addToCampaignBulk(c.id); choice.fold(true); }}>
              {realmNameOf(c)}
            </Button>
          ))}
        </div>
      )}

      {/* A failed bulk export is not silent (P10); the choice is kept (the hook does not clear it on failure), so it can be tried again. */}
      {bulk.exportError && <div role="alert" style={{ fontSize: FS['14'], color: RED, fontFamily: sans }}>{bulk.exportError}</div>}

      {/* A deletion of several that failed is told here, beside the press, and not under one of their lines. */}
      {error && <div role="alert" style={{ fontSize: FS['14'], color: RED, fontFamily: sans }}>{error}</div>}

      {asked && (
        <div id={questionId}>
          <DeleteConfirmation
            entityName={`${selectedCount} settlement${selectedCount === 1 ? '' : 's'}`}
            details={deleteDetails(chosenSaves, chosenSaves.map(save => bought(save.id)))}
            quoted={false} confirmLabel="Delete" cancelLabel="Keep"
            onConfirm={bulk.confirmDelete}
            onCancel={() => { askOrKeep(); deleteRef.current?.focus(); }}
          />
        </div>
      )}
    </div>
  );
}

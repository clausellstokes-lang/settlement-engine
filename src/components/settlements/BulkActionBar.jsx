/**
 * BulkActionBar — the Library multi-select action bar (UX overhaul Phase 3, plan
 * §4.2). Appears when the Select toggle is on; reflects the current selection and
 * offers the bulk actions: Add to campaign · Canonize · Export · Delete. It also
 * owns its own delete-confirmation + export-error surfaces.
 *
 * Drives directly off the useLibraryBulkSelect hook the parent owns. Add-to-campaign
 * / Canonize are premium-campaign actions, so they self-hide when
 * `canManageCampaigns` is false. It asks only whether a chosen settlement's PDF was bought; no rng.
 */

import { useState } from 'react';
import { FolderOpen, BookMarked, Download, Trash2, X } from 'lucide-react';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { GOLD, INK, BODY, BORDER_STRONG, CARD, RED, FS, SP, sans, swatch } from '../theme.js';
import DeleteConfirmation from '../DeleteConfirmation';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { CANONIZE_LINE_SHOWN } from '../../config/bookmarkLines.js';
import { deleteDetails } from './deleteQuestion.js';
import { useBoughtAnswers } from './useBoughtAnswers.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * Layout wrapper that is a no-op on desktop and a wrapping flex row on mobile.
 *
 * On desktop it renders a bare Fragment so the action buttons stay DIRECT
 * children of the bar's single flexWrap row (the desktop DOM is unchanged). On
 * mobile it wraps its children in a flex row so the column-stacked bar groups
 * its actions cleanly; `mobileTrailing` right-aligns the group (used for the
 * Delete + Done pair so Delete keeps its right-anchor within its own row).
 *
 * @param {{ isMobile: boolean, mobileTrailing?: boolean, children: React.ReactNode }} props
 */
function ActionGroup({ isMobile, mobileTrailing = false, children }) {
  if (!isMobile) return <>{children}</>;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap',
      justifyContent: mobileTrailing ? 'flex-end' : 'flex-start',
    }}>
      {children}
    </div>
  );
}

/**
 * @param {{
 *   bulk: ReturnType<typeof import('../../hooks/useLibraryBulkSelect.js').useLibraryBulkSelect>,
 *   campaigns: Array<{ id: string, name: string }>,
 *   canManageCampaigns: boolean,
 * }} props
 */
export default function BulkActionBar({ bulk, campaigns = [], canManageCampaigns }) {
  const mobile = useIsMobile();
  const [moveOpen, setMoveOpen] = useState(false);
  const isMobile = useIsMobile();
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) no town is moved or canonized
  const selectedCount = bulk.selectedIds.size;
  // What the chosen ones lose turns on whether a PDF was bought, asked when the question opens (row 780).
  const chosenSaves = bulk.selectedSaves || [];
  const bought = useBoughtAnswers(bulk.deleteConfirm ? chosenSaves.map(save => save.id) : []);
  const disabled = selectedCount === 0;
  const isCampaignTargetBlocked = campaignId =>
    !!bulk.getAddToCampaignBlock?.(campaignId);
  const deleteBlocked = !!bulk.getDeleteBlock?.();

  // On mobile the single flexWrap row collapses into a ragged stack and the
  // `marginLeft:auto` right-anchor on Delete breaks once it wraps to its own
  // line. Stack the bar as a column there: the selection count leads, the
  // constructive actions wrap as a group, and the destructive Delete + Done
  // sit together on a trailing row (Delete still pushed away from the
  // constructive cluster, just within its own row rather than across a wrap).
  const containerStyle = isMobile
    ? {
        display: 'flex', flexDirection: 'column', gap: SP.sm,
        padding: '8px 12px', background: swatch['#F5EDE0'],
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
      }
    : {
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        padding: '8px 12px', background: swatch['#F5EDE0'],
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
      };

  return (
    <>
      <div
        data-testid="bulk-action-bar"
        style={containerStyle}
      >
        <span
          role="status"
          aria-live="polite"
          aria-atomic="true"
          style={{ fontWeight: 700, fontSize: FS.sm, color: INK, minWidth: 90 }}>
          {selectedCount} selected
        </span>

        {/* Constructive actions — Add to campaign / Canonize / Export. On mobile
            they share one wrapping row inside the column; on desktop they are
            direct children of the bar (byte-identical via the Fragment). */}
        <ActionGroup isMobile={isMobile}>
          {canManageCampaigns && !phone && (
            <div style={{ position: 'relative' }}>
              <Button variant="primary" size="sm" disabled={disabled} icon={<FolderOpen size={12} />}
                aria-haspopup="menu" aria-expanded={moveOpen}
                onClick={() => setMoveOpen(o => !o)}>
                Add to campaign
              </Button>
              {/* Floating chrome separates by its STRONG RULE, not a lift — the
                  MoreMenu popover's ruled treatment (WorldMapToolbar, C5-a·iii).
                  Print has no z-axis; the drop shadow and its rgba went with it. */}
              {moveOpen && !disabled && (
                <div role="menu" style={{ position: 'absolute', left: 0, top: '100%', marginTop: 4, zIndex: 20, background: CARD, border: `1px solid ${BORDER_STRONG}`, minWidth: 160, padding: 4 }}>
                  {campaigns.length === 0 && <div style={{ padding: '5px 8px', fontSize: chromeFontSize(FS.xs, mobile), color: BODY }}>No campaigns yet. Create one with “New campaign”.</div>}
                  {orderByName(campaigns, realmNameOf).map(c => (
                    // No minHeight override: menu items inherit Button's sm floor so
                    // these (the only path to bulk add-to-campaign) aren't the
                    // smallest targets on the surface (P7).
                    <Button
                      key={c.id}
                      variant="ghost"
                      fullWidth
                      role="menuitem"
                      icon={<FolderOpen size={10} color={GOLD} />}
                      disabled={isCampaignTargetBlocked(c.id)}
                      onClick={() => {
                        bulk.addToCampaignBulk(c.id);
                        setMoveOpen(false);
                      }}
                      style={{
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        padding: '6px 8px',
                        gap: 4,
                        fontSize: chromeFontSize(FS.xs, mobile),
                        color: INK,
                        fontWeight: 400,
                      }}
                    >
                      {realmNameOf(c)}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Behind the same closed switch as its two sisters (config/bookmarkLines.js; MEND 2 (H)): what is drawn alone. */}
          {CANONIZE_LINE_SHOWN && canManageCampaigns && !phone && (
            <Button variant="secondary" size="sm" disabled={disabled} icon={<BookMarked size={12} />} onClick={bulk.canonizeBulk}>
              Canonize
            </Button>
          )}

          {/* Before launch, the launch teaser for every non-staff account (X-53). */}
          <LaunchGatedExport>
            <Button variant="secondary" size="sm" disabled={disabled} icon={<Download size={12} />} onClick={bulk.exportBulk}>
              Export settlements (JSON)
            </Button>
          </LaunchGatedExport>
        </ActionGroup>

        {/* Destructive + dismiss. On desktop Delete carries marginLeft:auto to
            push it (and Done) to the right of the single row. On mobile the
            margin is dropped and the pair sits on its own trailing row, with
            Delete pushed to the right within that row instead. */}
        <ActionGroup isMobile={isMobile} mobileTrailing>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled || deleteBlocked}
            icon={<Trash2 size={12} />}
            onClick={() => bulk.setDeleteConfirm(true)}
            style={{ marginLeft: 'auto' }}
          >
            Delete
          </Button>

          <Button variant="ghost" size="sm" icon={<X size={12} />} onClick={bulk.clear}>
            Done
          </Button>
        </ActionGroup>
      </div>

      {/* Export-error — a failed bulk export is no longer silent (P10); the
          selection is preserved (hook does not clear on failure) so retry works. */}
      {bulk.exportError && (
        <div role="alert" style={{ padding: '6px 12px', fontSize: chromeFontSize(FS.xs, mobile), color: RED, fontFamily: sans }}>
          {bulk.exportError}
        </div>
      )}

      {bulk.deleteConfirm && (
        <DeleteConfirmation
          entityName={`${selectedCount} settlement${selectedCount === 1 ? '' : 's'}`}
          details={deleteDetails(chosenSaves, chosenSaves.map(save => bought(save.id)))}
          quoted={false} confirmLabel="Delete" cancelLabel="Keep"
          onConfirm={bulk.confirmDelete}
          onCancel={() => bulk.setDeleteConfirm(false)}
        />
      )}
    </>
  );
}

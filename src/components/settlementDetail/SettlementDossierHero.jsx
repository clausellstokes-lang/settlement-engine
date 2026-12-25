/**
 * SettlementDossierHero: the library settlement view's dossier body. Since the frame's switch (LOOK FRAME 8, the
 * nineteenth chair, 2026-12-14) the actions stand in the dossier's own rail at its left (organic/DossierRail.jsx, which
 * OutputContainer mounts round the tab's page); this hero hands that rail the save, the handlers, the realm's clock and the
 * edit mode, and keeps the confirms the handlers open. Edit mode keeps its single centred column.
 *
 * Extracted from SettlementDetail (behavior-preserving) to keep that surface
 * under the component-size ratchet. Every rail handler maps to an action
 * SettlementDetail already performs; the co-located useNextActionRailHandlers
 * hook routes canonize through ONE confirm gate + the first_canonize pricing
 * moment and the event/AI rungs through enter-edit + scroll-focus.
 */

import { Suspense, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import FeatureErrorBoundary from '../FeatureErrorBoundary.jsx';
import { useNextActionRailHandlers } from './useNextActionRailHandlers.js';
import { paidReturnLine, usePaidReturn } from '../../lib/paidReturn.js';
import ExportUnlockDialog from '../dossier/ExportUnlockDialog.jsx';
import { useStore } from '../../store/index.js';
import { swatch, FS } from '../theme'; import { DOSSIER_MAX } from '../dossier/dossierMax.js';
import { makerCommunityPages } from '../gallery/MakerCommunity.jsx';
import { writtenSampleOf } from '../dossier/useSampleWords.js';
import { askForWords } from '../../lib/sampleWordsLoad.js';

// Lazy exactly as in SettlementDetail: the PDF-dragging OutputContainer loads only
// when its surface renders, never on first paint (tests/build/vendorPdfLazy.test.js).
import { OutputContainer } from '../dossier/outputContainerLazy.js';

export default function SettlementDossierHero({
  detail,
  settlement = detail?.settlement,
  editMode, canEdit, saveId, authTier, phase, narrated, chip = null, updated = null, created = null,
  canAuthorNpc = false,
  toggleEditMode, openExportSheet, onRenameSettlement,
  // Owner order (2026-07-22) — the header verbs relocate into the Actions rail:
  openSessionMode, exportImage, openShare, galleryPublished = false, exportAllowed = false, editVerbs = null, onRemoveNarration = null,
  // (55): the live saved row, whose listing gives the maker's own Community tab
  listing = null,
  // EDIT PAGE 1 (U2): a made draft's "Share" opens the Community tab's Sharing once (settlementDetail/shareOnArrival.js)
  arriveAt = null,
  // the page it opens on after a version's preview (settlementDetail/useVersionPage.js); it needs no Community tab
  opensOn = null,
}) {
  // NextActionRail inputs — reuse existing selectors; no new store fields.
  const canonize = useStore(s => s.canonize);
  const isSettlementClockBound = useStore(s => s.isSettlementClockBound);
  // STRIP-1 (owner ruling, ODQ §725): the IT-3 season-portrait / IT3-b siege seams fed the
  // removed town-map pane only, so their selectors leave with it.
  // `simulated` = this settlement's realm is clock-bound (already in the Realm),
  // driving the rail's gold "Send it to the Realm" vs "Open the Realm" rung.
  const simulated = !!(saveId && typeof isSettlementClockBound === 'function' && isSettlementClockBound(saveId));
  // Narration is a PAID, edit-mode-free action → any SIGNED-IN owner of a saved
  // settlement, decoupled from the premium canEdit gate that governs manual
  // editing / canonize (pinned in nextActionRailNarrateGate.test.jsx).
  const canNarrate = !!saveId && authTier != null && authTier !== 'anon';
  const auth = useStore(s => s.auth);
  const [confirmCanonizeOpen, setConfirmCanonizeOpen] = useState(false);
  // The free-tier export-unlock popup (owner order 2026-07-22) — the rail's Export
  // rung opens it for a non-entitled owner; entitled owners open the variant sheet.
  const [exportUnlockOpen, setExportUnlockOpen] = useState(false);

  const paid = usePaidReturn(exportAllowed ? null : saveId); // its PDF is paid for, the right on its way (MEND 1 (O))

  const { railHandlers, confirmCanonize } = useNextActionRailHandlers({
    saveId, phase, canEdit, canNarrate, editMode, narrated,
    toggleEditMode, canonize, setConfirmCanonizeOpen, openExportSheet,
    exportAllowed,
    openExportUnlock: () => setExportUnlockOpen(true),
    exportWords: paid ? paidReturnLine(paid) : undefined,
    openSessionMode, exportImage, openShare,
  });

  // SAMPLE WORDS: what is written for a sample settlement is asked for as its page opens, beside the dossier's own code and not after it
  const written = useMemo(() => writtenSampleOf(settlement), [settlement]);
  useEffect(() => { if (written) void askForWords(written); }, [written]);

  if (!settlement) return null;
  const community = editMode ? null : makerCommunityPages({ save: listing, saveId, auth, settlement });

  // THE FRAME'S SWITCH (LOOK FRAME 8, the nineteenth chair, 2026-12-14): the dossier's own rail (organic/DossierRail.jsx,
  // mounted by OutputContainer round the tab's page) carries the actions in read mode and edit mode's two paid verbs in
  // edit mode, by the handlers this hero hands it; no panel stands beside the dossier.
  const rail = saveId ? {
    save: detail.saveData || detail, handlers: railHandlers, simulated, canEdit, galleryPublished, editMode,
    onRemoveNarration: canNarrate ? onRemoveNarration : null, // row 463
    editVerbs: editMode ? editVerbs : null, // the head strip's verbs in edit mode (organic/editModeVerbs.jsx)
    // (55, GALLERY VISITOR 1): a listed settlement's own Community tab, Description and Comments (gallery/MakerCommunity.jsx)
    ...(community ? { visit: { community, ...(arriveAt ? { arrive: arriveAt } : null) } } : null),
    ...(opensOn ? { arrive: opensOn } : null),
  } : null;
  const body = (
    <div>
      {/* THE DOSSIER AS A WHOLE: a throw outside the page's own boundary (OutputContainer.jsx) leaves this line in its place. */}
      <FeatureErrorBoundary label="SettlementDetail" kind="dossier.body" seed={settlement._seed ?? null}
        fallback={<div style={{ padding: 12, color: swatch.danger, fontSize: FS.sm }}>The settlement did not open. Reload the page.</div>}>
        <Suspense fallback={<div style={{ padding: 20, textAlign: 'center', color: swatch['#6B5340'] }}>Opening the settlement…</div>}>
          <OutputContainer
            settlement={settlement} readOnly saveId={saveId}
            canAuthorNpc={canAuthorNpc}
            suppressNarrativeCta={!editMode} onRenameSettlement={onRenameSettlement}
            mapCanEdit={canEdit} rail={rail} narrated={narrated} chip={chip} barUpdated={updated} barCreated={created}
          />
        </Suspense>
      </FeatureErrorBoundary>
    </div>
  );

  return (
    <>
      {/* One dossier is one sheet wherever it is opened (the twentieth chair's ruling on the ground): the saved page's
          card takes the made page's own cap, centred, in read mode as in edit mode. */}
      <div style={{ maxWidth: DOSSIER_MAX, margin: '0 auto', width: '100%' }}>
        {body}
      </div>

      {/* Shared canonize confirm — opened by the rail's Canonize rung;
          confirmCanonize() runs canonize() + the first_canonize pricing moment. */}
      <ConfirmDialog
        open={confirmCanonizeOpen}
        tone="warning"
        title="Mark settlement as canon?"
        body="Future changes will be logged as in-world events with timeline entries."
        confirmLabel="Canonize"
        onConfirm={confirmCanonize}
        onCancel={() => setConfirmCanonizeOpen(false)}
      />

      {/* Export-unlock popup — opened by the Actions rail's Export rung for a
          free/unentitled owner (owner order 2026-07-22). Entitled owners never
          open it (their Export rung goes straight to the variant sheet). */}
      <ExportUnlockDialog open={exportUnlockOpen} saveId={saveId} onClose={() => setExportUnlockOpen(false)} />
    </>
  );
}

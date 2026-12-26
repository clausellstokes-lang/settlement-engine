import React, { useState, useEffect, Suspense } from 'react'; import { lazyAgain as lazy } from '../lib/lazyAgain.js'; import { tellBroken } from '../lib/brokenDossier.js'; import { endedAction } from '../lib/usage.js';
// Drama (the theatre masks) is already in the first-paint icon set via the
// Plot Hooks tab — reusing it for Session Mode adds no vendor-icons bytes.
// Settlement PDF export drags in @react-pdf/renderer (~1MB) plus all PDF
// section components. Import lazily on user click so opening a settlement
// detail view doesn't pay for export machinery up front.
const generateSettlementPDF = (...args) =>
  import('../utils/generateSettlementPDF.js').then(m => m.generateSettlementPDF(...args));
// W-Session: Foundry VTT module export (zip of journal JSON + manifest).
// Same lazy doctrine — the builder chunk (view model + zip writer) loads on
// the user's export click, never up front (tests/build/foundryLazy.test.js).
const generateFoundryModule = (settlement, options = {}) =>
  // SURVEY S-A-2: the module is handed the record gated on this thread (it may not reach the tables)
  Promise.all([import('../foundry/generateFoundryModule.js'), import('../domain/display/printRecord.js')])
    .then(([m, g]) => m.generateFoundryModule(g.printRecordOf(settlement, { audience: 'owner' }), options.aiSettlement
      ? { ...options, aiSettlement: g.printRecordOf(options.aiSettlement, { audience: 'owner' }) } : options)); // the narrated copy goes through the same step (row 1454)
import { validateDossier } from '../domain/validation/consistency.js';
import { setViewStateTitle } from '../lib/seo.js';
import { flag } from '../lib/flags.js'; import { SESSION_VIEW_SHOWN } from '../config/sessionView.js';
// The shared export seam (campaign assembly + faith premium gate) — one
// resolver for BOTH export formats so PDF and Foundry can never drift.
import { resolveExportSeam } from './settlementDetail/resolveExportSeam.js'; import { shareAskedOnArrival, forgetShareAsk } from './settlementDetail/shareOnArrival.js'; import { usePreviewPage } from './settlementDetail/usePreviewPage.js'; import ReaderPreview from './gallery/ReaderPreview.jsx'; import { useVersionPage } from './settlementDetail/useVersionPage.js'; import { waitingOrder } from '../lib/enhanceReturn.js'; import { VERSIONS } from '../copy/versions.js';
import { viewerCanAuthor } from '../lib/viewerAuthority.js';
import { useStore } from '../store/index.js'; import { marksHiddenOf } from '../store/displayPrefsSlice.js'; import { shownCustomTraditions } from '../lib/customContentDraw.js';

// W-Session — the distraction-free run-of-play takeover. Lazy like TableView:
// the chunk loads only when the DM actually opens it (zero first-paint bytes).
const VersionPreview = lazy(() => import('./settlement/VersionPreview.jsx')); // VERSIONS: the whole dossier once more, loaded with the press
const SessionMode = lazy(() => import('./session/SessionMode.jsx'));
// The dossier body + phase-aware NextActionRail two-column dossier hero
// (RESTORED @ S2r-a) is extracted to its own component to keep this surface
// under the component-size ratchet. It owns the lazy OutputContainer chunk
// (still absent from the entry static closure — tests/build/vendorPdfLazy.test.js).
import SettlementDossierHero from './settlementDetail/SettlementDossierHero.jsx';
import { renameDetailSettlement, npcRenameRefusalLine } from './settlements/helpers.js';
// (THE WORLD LOCKS — the "What a new roll keeps" box that sat under the regenerate verb
// in edit mode — were removed by owner order 2026-09-17, with their lazy import.)
// Campaign-state engine UI — phase, locks, system state, events,
// timeline, coherence checks. Each is hidden when not relevant
// (Timeline only shows in canon, CoherencePanel only in draft).
import PhaseBadge       from './settlement/PhaseBadge.jsx';
// Wave 2 audit components: contextual AI, action rail, provenance,
// export sheet picker. Each is small and additive — they replace
// scattered chrome with consistent surfaces in the right rail.
import ExportSheet      from './settlement/ExportSheet.jsx';
// PDF-export access seam (owner ruling 2026-07-13: free = per-dossier $2.99,
// premium = unlimited). resolveExportAccess is the same decision BuyThisDossier
// uses; the saved-view Export button gates on it and hands non-entitled tiers the
// purchase rung instead of a free export.
import { resolveExportAccess } from './BuyThisDossier.jsx';
import { downloadShareCard, settlementToShareSummary } from '../lib/shareImage.js';
import { t } from '../copy/index.js';
import '../styles/organicDevices.css';
import '../styles/organicEditStack.css';
import { Surface } from './organic/Manuscript.jsx';
import { track, EVENTS } from '../lib/analytics.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { formatDate } from './gallery/galleryUtils.js'; // the Gallery's day form, for the bar's "Created on" and "Last updated" (FIXES 6, (BB))
// EDIT MODE ON THE MAKER'S OWN PAGE (EDIT KIT 1, unit K1): its one state, provided here and on no other page.
import { EditKitContext } from './editKit/EditKitContext.jsx';
import { HookNamesContext } from './dossier/HookNamesContext.jsx';
import { hookNamesOf } from '../domain/dossier/hookNames.js'; import { handHookNames } from './changeLog/pagesReader.js';
import { asOneChange, rememberChange, writeLine } from '../store/lastChange.js'; import { noteStood } from '../store/stoodBefore.js'; import { gatherAfter } from '../store/lineAfter.js';
import { editsOverEnhanced } from '../domain/enhancement/enhancedRecord.js'; import { removed as enhancementRemoved } from '../lib/enhanceEvents.js';
import { useEditKitState, editKitOwnerOf, sharingWayOf, secretsSwitchOf } from './editKit/editKitState.js';

// §67.2: the copy that stood here carried the canonical VALUES but was missing
// `vassal` and `criminal_network` entirely, so those two live edge types fell to
// the neutral fallback on this surface. relationshipColors.js is the one source.

// MG-3f (leak L8): a zero-caller copy of the saved-config migration lived here and had
// already rotted into dead code. The rule has ONE home now —
// src/lib/settlementConfigMigration.js — and the dead-code guard keeps this one buried.

// ── NPC pairing categories by relationship type ───────────────────────────────
const NPC_PAIR_CATS = {
  trade_partner:['economy'],
  allied:       ['economy','military'],
  patron:       ['military','economy'],
  client:       ['economy'],
  rival:        ['economy','military'],
  cold_war:     ['military','criminal'],
  hostile:      ['military'],
  neutral:      ['economy'],
};

const CONTACT_DESC = {
  trade_partner:(a,ar,b,br,bs)=>`${a} (${ar}) maintains trade connections with ${b} (${br}) in ${bs}.`,
  allied:       (a,ar,b,br,bs)=>`${a} (${ar}) coordinates with ${b} (${br}) of ${bs} on matters of mutual defence and policy.`,
  patron:       (a,ar,b,br,bs)=>`${a} (${ar}) reports to ${b} (${br}) of ${bs}, who exercises oversight authority.`,
  client:       (a,ar,b,br,bs)=>`${a} (${ar}) supplies goods and services to ${b} (${br}) in ${bs}.`,
  rival:        (a,ar,b,br,bs)=>`${a} (${ar}) and ${b} (${br}) of ${bs} are known adversaries competing for the same interests.`,
  cold_war:     (a,ar,b,br,bs)=>`${a} (${ar}) runs quiet intelligence operations against ${b} (${br}) of ${bs}, officially unacknowledged.`,
  hostile:      (a,ar,b,br,bs)=>`${a} (${ar}) and ${b} (${br}) of ${bs} are active enemies.`,
  neutral:      (a,ar,b,br,bs)=>`${a} (${ar}) has occasional dealings with ${b} (${br}) in ${bs}.`,
};

// Build paired inter-settlement NPC relationships between two settlements
function _buildInterSettlementNPCs(settlementA, settlementB, relType, linkId) {
  const cats = NPC_PAIR_CATS[relType] || ['economy'];
  const descFn = CONTACT_DESC[relType] || CONTACT_DESC.neutral;
  let npcsA = (settlementA.npcs||[]).filter(n => cats.includes((n.category||'').toLowerCase()));
  let npcsB = (settlementB.npcs||[]).filter(n => cats.includes((n.category||'').toLowerCase()));

  // Fallback: if preferred categories yield nothing, use any available NPC
  if (!npcsA.length) npcsA = (settlementA.npcs||[]).slice(0, 3);
  if (!npcsB.length) npcsB = (settlementB.npcs||[]).slice(0, 3);
  if (!npcsA.length || !npcsB.length) return { forA:[], forB:[] };

  const pairs = [];
  const maxPairs = Math.min(npcsA.length, npcsB.length, 2);
  const usedB = new Set();
  for (let i = 0; i < maxPairs; i++) {
    const a = npcsA[i];
    const b = npcsB.find(n => !usedB.has(n.id) && n.category === a.category)
           || npcsB.find(n => !usedB.has(n.id));
    if (!b) break;
    usedB.add(b.id);
    pairs.push({ a, b });
  }

  const forA = pairs.map(({a,b}) => ({
    linkId,
    npcId:        a.id,
    npcName:      a.name,
    npcRole:      a.role,
    partnerName:  b.name,
    partnerRole:  b.role,
    partnerSettlement: settlementB.name,
    relType,
    description: descFn(a.name, a.role, b.name, b.role, settlementB.name),
  }));
  const forB = pairs.map(({a,b}) => ({
    linkId,
    npcId:        b.id,
    npcName:      b.name,
    npcRole:      b.role,
    partnerName:  a.name,
    partnerRole:  a.role,
    partnerSettlement: settlementA.name,
    relType,
    description: descFn(b.name, b.role, a.name, a.role, settlementA.name),
  }));

  return { forA, forB };
}

// Find a save entry by settlement name
function _findSaveByName(saves, name) {
  return saves.find(s => s.name === name || s.settlement?.name === name) || null;
}

// Find a save entry by id
function _findSaveById(saves, id) {
  return saves.find(s => s.id === id) || null;
}

export default function SettlementDetail({
  detail, setDetail,
  saves, _setSaves,
  linking, setLinking,
  editNamesOpen, setEditNamesOpen,
  handleLink, removeNeighbour, applyRename,
}) {
  const mobile = useIsMobile();
  const phone = useIsMobile(601); // PHONE VIEW 1 (AA-9 point 2): at a phone's width, `(max-width: 600px)` as the sheets turn, a town is read and not changed; what is drawn, never what is allowed
  const [editingName, setEditingName] = useState(null);  // {type,id,oldName}
  const [editDraft,   setEditDraft]   = useState('');
  const [renameRefusal, setRenameRefusal] = useState(null); // CUT-3: {id, line} — a person's rename the guard refused
  const [_saved,       _setSaved]      = useState(false);
  const [exporting,   setExporting]   = useState(false); // PDF export spinner
  const [exportSheetOpen, setExportSheetOpen] = useState(false); // variant picker modal
  const [sessionOpen, setSessionOpen] = useState(false); // W-Session run-of-play takeover
  const sessionModeShown = SESSION_VIEW_SHOWN && flag('sessionMode'); // CURES AFTER 1 (A): held off while config/sessionView.js is false
  const [shareOnArrival] = useState(shareAskedOnArrival); // asked by the address (a made draft's "Share"): the Community tab's Sharing opens once (EDIT PAGE 1, U2): settlementDetail/shareOnArrival.js
  const [orderWaits] = useState(() => !!waitingOrder(detail?.saveData?.id)); // back from the checkout: the page Enhancement opens, and its order with it
  useEffect(() => { if (shareOnArrival) forgetShareAsk(); }, [shareOnArrival]); // the ask leaves the address once the page stands (L40, EDIT PAGE 2)
  const [pdfError, setPdfError] = useState(null);
  const [imageExporting, setImageExporting] = useState(false); // share-image (PNG) export spinner

  // AI-1: pull the saved settlement's persisted ai_data into the aiSlice
  // when this detail view opens (or when switching between saves). Without
  // this, the OutputContainer's narrative chrome would show "Generate"
  // for a save that already has a narrative on disk.
  const saveId = detail?.saveData?.id || null;
  const versionPage = useVersionPage(saveId); // VERSIONS: a version's preview stands where the page stood
  const previewPage = usePreviewPage(saveId); // EDIT PAGE 6, (V): the maker's preview stands where the page stood
  const hydrateAiFromSave = useStore(s => s.hydrateAiFromSave);
  const revertCurrentToRaw = useStore(s => s.revertCurrentToRaw);
  const clearAiSettlement = useStore(s => s.clearAiSettlement);
  const aiSettlement = useStore(s => s.aiSettlement);
  const aiDailyLife  = useStore(s => s.aiDailyLife);
  const narrated = !!(aiSettlement || aiDailyLife);

  // Campaign-clock identity lock: NPC + faction names freeze once the settlement
  // is canonized. The store hydrates `phase` from the opened save, so the live
  // store value tracks this detail view. Renames are a draft-only affordance.
  const phase = useStore(s => s.phase);
  const isCanonLocked = phase === 'canon';

  // Tier 5.4 — premium-gated manual editing. The edit toggle lives on
  // the store so per-tab EditableText components can read it without
  // prop threading. Non-premium users see a greyed-out button that
  // opens the pricing modal on click.
  // THE OLD PAID EDITOR LEFT THE SITE (EDITOR OUT 1): the page reads no flag; a stale store bit draws nothing of it here.
  const editMode             = false;
  const toggleEditMode       = useStore(s => s.toggleEditMode);
  // The single town-rename writer (renameSettlementImpl): renames the SAVED
  // settlement by id and persists it (name column + blob). Wired to the dossier
  // header's inline rename for the saved-dossier editor (C3 / C4 Panel A handoff).
  const renameSettlement     = useStore(s => s.renameSettlement);
  const authTier             = useStore(s => s.auth?.tier);
  // R-4 premium-gate single source: the authoring authority (premium / founder /
  // elevated, fail-closed) is spelled ONCE, in src/lib/viewerAuthority.js, and
  // shared with the Create-flow Workbench mount. Behaviour-identical extraction.
  const canEdit              = useStore(viewerCanAuthor);

  // ── PDF-export access seam ─────────────────────────────────────────────────
  // Owner ruling (2026-07-13): only premium exports freely; free pays $2.99 per
  // dossier via the durable single-dossier ladder. The saved-view "Export
  // Dossier" button was UNGATED (any signed-in tier exported free) — so flipping
  // TIER_GATE.free.export alone would not have gated it. Route through the same
  // resolveExportAccess decision BuyThisDossier uses: an export-capable tier
  // (elevated / premium / founder) or a held durable right → export; a free tier
  // without a right → the purchase rung. Anon never reaches this saved view.
  const canExportFreely = useStore(s => (typeof s.isElevated === 'function' && s.isElevated())
    || (typeof s.canExport === 'function' && s.canExport()));
  const cachedEntitlement = useStore(s => (saveId ? s.dossierEntitlements?.[saveId] : undefined));
  const refreshDossierEntitlement = useStore(s => s.refreshDossierEntitlement);
  const exportAccess = resolveExportAccess({
    tier: authTier, canExportFreely, saveId, entitled: cachedEntitlement === true,
  });

  // Chronicle (AI-3b) — pulled from the live savedSettlements entry so the
  // list updates after each generate / revert without remounting the view.
  const liveSaveEntry = useStore(s => saveId != null
    ? s.savedSettlements.find(x => String(x.id) === String(saveId)) || null
    : null);
  const authenticatedOwnerId = useStore(s => s.auth?.user?.id ?? null);
  const savedLibraryOwnerId = useStore(s => s.savedSettlementsOwnerId ?? null);
  // Authoring authority comes from the authenticated, owner-scoped Library
  // cache that supplied this detail record. `editMode` is session-global UI
  // state and is intentionally absent from this decision: it may be stale, and
  // it can only choose whether an already-authorized owner sees editors.
  const canAuthorNpc = canEdit
    && saveId != null
    && liveSaveEntry != null
    && authenticatedOwnerId != null
    && savedLibraryOwnerId != null
    && String(authenticatedOwnerId) === String(savedLibraryOwnerId);
  // The Library opens a snapshot (`detail`) and then hydrates the selected save
  // into the live settlement slice. Every editor writer mutates that live slice;
  // continuing to render the opening snapshot makes a successful commit look as
  // though it did nothing until the dossier is reopened. Scope this selector to
  // the active save identity so another surface's working settlement can never
  // bleed into the open dossier while routing or hydration is in flight.
  const liveSettlement = useStore(s => (
    saveId != null
    && s.activeSaveId != null
    && String(s.activeSaveId) === String(saveId)
      ? s.settlement
      : null
  ));
  const currentSettlement = liveSettlement || detail.settlement;
  // The tab carries the open settlement's name, and the Library's comes back when it closes (NEW WORDS 2, row 71).
  const tabName = currentSettlement?.name || detail.name || null;
  useEffect(() => { setViewStateTitle('settlements', tabName); return () => setViewStateTitle('settlements', null); }, [tabName]);
  // EDIT MODE (the design's point (1)): free for any signed-in maker of this saved row, by the same owner scope as the editors
  // above less the paid gate; its own state lives in the kit's hook, so leaving the page leaves it.
  const editKitOwner = editKitOwnerOf({ saveId, entry: liveSaveEntry, authId: authenticatedOwnerId, libraryOwnerId: savedLibraryOwnerId });
  const updateSavedSettlement = useStore(s => s.updateSavedSettlement);
  const openSignIn = useStore(s => s.setAuthModalOpen);
  const editKitSharing = React.useMemo(() => ({ way: sharingWayOf(liveSaveEntry), hideAll: secretsSwitchOf(liveSaveEntry) }), [liveSaveEntry]);
  // "UNDO" (UNDO 1): what is written here is remembered once it has landed; a name taken back reaches this view's own copy
  const remember = React.useCallback((half) => rememberChange(useStore.getState, fn => useStore.setState(fn), saveId, half), [saveId]);
  // R119: a past event's own words may give it another name, which every text that links to it takes in the same change
  const rememberPart = React.useCallback((half) => asOneChange(async () => {
    remember(half);
    if (!half.address?.startsWith('card:event:')) return;
    const [follow, session] = await Promise.all([import('./editKit/namesFollow.js'), import('../store/townEditSession.js')]);
    await follow.wordsFollowThePart(useStore.getState, fn => useStore.setState(fn), saveId, half.address, half.before, session.writeSavedRecord);
  }), [remember, saveId]);
  const savedName = liveSaveEntry?.settlement?.name; const detailName = detail?.settlement?.name;
  useEffect(() => { if (savedName && detailName && savedName !== detailName) setDetail(d => renameDetailSettlement(d, savedName)); }, [savedName, detailName, setDetail]);
  const enhancedView = useStore(s => s.showNarrative && !!s.aiSettlement);
  const editKitState = useEditKitState({ owner: editKitOwner, signedIn: authenticatedOwnerId != null, onSignIn: () => openSignIn?.(true), sharing: editKitSharing,
    saveId, overrides: liveSaveEntry?.gallery_member_overrides,
    edits: liveSaveEntry?.dossier_edits, record: currentSettlement, enhancement: enhancedView ? liveSaveEntry?.aiData?.enhancement ?? null : null, updateSavedSettlement, onChanged: rememberPart,
    onEye: React.useCallback(({ address, hide, before, after, way }) => gatherAfter(useStore.getState, saveId, (m) => m.eyePressed(currentSettlement, address, hide, before, after, way)), [saveId, currentSettlement]) });
  // the paid full editor and Edit mode never stand together: while the full editor is open, Edit mode's marks are off
  // and while the maker has put the marks away ("Hide marks" in the bookmark), the page reads clean: no eye, no quill, no sign
  const marksHidden = useStore(s => marksHiddenOf(s.displayPrefs));
  const editKit = React.useMemo(() => ((editMode || phone || marksHidden) && editKitState.editing ? { ...editKitState, editing: false, marksHidden } : editKitState), [editMode, phone, marksHidden, editKitState]);
  // THE HOOK THAT NAMES SOMEONE OF THE TOWN (the owner, 2026-12-21; HOOKS 2): drawn here, on the maker's own page alone, from the maker's own record; never stored, never served
  const hookNames = React.useMemo(() => hookNamesOf(currentSettlement), [currentSettlement]); useEffect(() => handHookNames(hookNamesOf), []);
  const hookNamesThen = React.useMemo(() => (versionPage.shown ? hookNamesOf(versionPage.shown.state.settlement) : null), [versionPage.shown]); // in a version's preview, by its own record
  const network = currentSettlement?.neighbourNetwork || [];
  const chronicleEntries = liveSaveEntry?.aiData?.chronicle;

  useEffect(() => {
    if (detail?.saveData) {
      hydrateAiFromSave(detail.saveData);
      // Audit fix: hydrate the lifecycle slots (phase, eventLog,
      // systemState, locks, provenance timestamps) from this save's
      // campaignState. Without this, opening Stoneford after working
      // on Mossbridge silently shows Mossbridge's canon state on
      // Stoneford's detail view.
      const live = useStore.getState();
      if (typeof live.hydrateFromSave === 'function') {
        live.hydrateFromSave(detail.saveData);
      }
    }
    // View opens read-only: the dossier shows, and the header "Edit Dossier"
    // button toggles edit mode. Reset here so a prior edit session's global
    // editMode flag doesn't carry into a freshly opened settlement.
    useStore.getState().setEditMode?.(false);
    // Clear AI state when leaving the detail view so it doesn't leak into
    // the Generate wizard or the next save that gets opened.
    return () => { clearAiSettlement(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveId]);

  // An account/cache-owner transition can happen without changing saveId (two
  // accounts may each own a row with the same UUID in an imported/local test
  // fixture). SettlementDetail is the one surface that owns this edit session,
  // so it is safe to clear its global UI bit when authoritative owner scope is
  // lost. Reusable reader components merely ignore the bit; they never mutate it.
  useEffect(() => {
    if (!canAuthorNpc && editMode) {
      useStore.getState().setEditMode?.(false);
    }
  }, [canAuthorNpc, editMode]);

  // Fetch the durable-right flag once when the saved dossier is not export-capable
  // and nothing is cached yet — mirrors BuyThisDossier so a held right lights the
  // Export button without a purchase prompt.
  useEffect(() => {
    if (exportAccess.reason === 'unpurchased' && cachedEntitlement === undefined && saveId
        && typeof refreshDossierEntitlement === 'function') {
      refreshDossierEntitlement(saveId);
    }
  }, [exportAccess.reason, cachedEntitlement, saveId, refreshDossierEntitlement]);

  // "Remove narration", its question asked in the bookmark's own line (organic/DossierRail.jsx, row 463)
  const removeNarration = () => { if (!saveId) return; enhancementRemoved(liveSaveEntry?.aiData?.enhancement?.made_at); void revertCurrentToRaw(saveId); };

  // Settlement-name rename from the dossier header's inline edit (readOnly saved
  // view). renameSettlement is the single writer — it updates savedSettlements +
  // persists the name column and blob. We ALSO patch the local `detail` copy so
  // the open view reflects the new name immediately: renameSettlement mutates the
  // store's savedSettlements, not this component's detail state, and EditableInline
  // renders from its `value` prop after commit — so without this the header (and
  // the whole propSettlement-fed dossier body) would revert to the old name until
  // the settlement is re-opened. Settlement-name renames are allowed even in canon
  // (renameSettlementImpl records a RENAME_SETTLEMENT chronicle line), so — unlike
  // npc/faction — this is NOT gated on isCanonLocked.
  const handleRenameSettlement = (newName) => {
    const trimmed = String(newName || '').trim();
    if (!saveId || !trimmed) return;
    const before = String(liveSaveEntry?.settlement?.name || liveSaveEntry?.name || '');
    const named = liveSaveEntry?.settlement; noteStood(useStore.getState, saveId);
    // UNDO 1: held once it has landed; R119: the maker's words beside the record take the new name as halves of the same change
    renameSettlement(saveId, trimmed, (landing, waits) => landing.then(ok => (!ok && before && waits?.() ? writeLine(useStore.getState, String(saveId), [{ road: 'name', before, after: trimmed }]) : null) || (ok && before && asOneChange(async () => {
      remember({ road: 'name', before, after: trimmed });
      await (await import('./editKit/namesFollow.js')).wordsFollowTheTown(useStore.getState, fn => useStore.setState(fn), saveId, named, before, trimmed);
    }))).catch(() => {}));
    setDetail(d => renameDetailSettlement(d, trimmed));
  };

  // Wrapper: call parent applyRename then clear local edit state
  const handleApplyRename = (type, id, oldName, newName) => {
    // Names freeze at canonization — guard even though the affordance is hidden.
    if (isCanonLocked && (type === 'npc' || type === 'faction')) return;
    // CUT-3 (point 124d): a person's name another entity of the town goes by is refused by the domain's guard (the library lane's
    // `npcRenameChanges` refuses it too); the row stays open and says why, never a silent nothing
    const refused = type === 'npc' ? npcRenameRefusalLine(currentSettlement, oldName, newName, detail?.saveData?.aiData) : null;
    if (refused) { setRenameRefusal({ id, line: refused }); return; }
    setRenameRefusal(null);
    applyRename(type, id, oldName, newName);
    setEditingName(null);
    setEditDraft('');
  };

  const handleRegionalImpactApplied = (result) => {
    if (!result?.settlement) return;
    setDetail(d => {
      if (!d) return d;
      const nextSaveData = {
        ...(d.saveData || {}),
        settlement: result.settlement,
        campaignState: result.campaignState || d.saveData?.campaignState,
        timestamp: result.timestamp || d.saveData?.timestamp,
      };
      return {
        ...d,
        settlement: result.settlement,
        campaignState: result.campaignState || d.campaignState,
        timestamp: result.timestamp || d.timestamp,
        saveData: nextSaveData,
      };
    });
  };

  // One export runner for both formats (kind: 'pdf' | 'foundry') so the
  // campaign assembly and the faith premium seam can never drift between them.
  const runExport = async (kind, variant, useAi = narrated) => {
    if (exporting) return;
    // Defense-in-depth: the button is replaced by the purchase rung when access
    // is denied, but never run a PDF for a tier that must buy first even if the
    // sheet is somehow opened.
    if (!exportAccess.allowed) return;
    setPdfError(null);
    setExporting(true);
    // Trust gate (feature doc §1b): log cross-surface contradictions for
    // debugging. Export is the user's own private doc, so we surface — never
    // block — on issues (publishing to the public gallery is the hard gate).
    try {
      const { blocking } = validateDossier(currentSettlement);
      if (blocking.length > 0) {
        console.warn(`[dossier consistency] exporting with ${blocking.length} unresolved issue(s):`,
          blocking.map(b => b.description));
      }
    } catch { /* a validator fault must never break export */ }
    try {
      const began = Date.now(); const liveStore = useStore.getState();
      const { campaign, faithUnlocked } = resolveExportSeam(liveStore, saveId);
      const exportOpts = {
        aiSettlement, aiDailyLife, narrativeMode: useAi,
        systemState: liveStore.systemState,
        eventLog: liveStore.eventLog,
        phase: liveStore.phase,
        campaign,
        faithUnlocked,
        variant,
        // row 1223: the maker's words, where there are any, laid last over what is printed
        ...(editKitOwner && liveSaveEntry?.dossier_edits?.length ? { dossierEdits: useAi ? editsOverEnhanced(liveSaveEntry.dossier_edits, liveSaveEntry.aiData?.enhancement) : liveSaveEntry.dossier_edits } : {}),
      };
      if (kind === 'foundry') {
        await generateFoundryModule(currentSettlement, exportOpts);
      } else {
        // THE FUNNEL'S DENOMINATOR (see analyticsEvents.js:88). Emitted here, in the
        // PDF branch only — the Foundry branch above produces a different artifact
        // and PDF_EXPORT_COMPLETED never fires for it. Before the exporter's dynamic
        // import, so a chunk that never loads still counts as an export the user
        // asked for.
        track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'settlement' });
        await generateSettlementPDF(currentSettlement, {
          ...exportOpts,
          isFounder: liveStore.isFounder?.() ?? false,
          customTraditions: shownCustomTraditions(liveStore) ?? null,
        });
      }
      liveStore.markExported?.(); endedAction('export', 'done', { reason: kind === 'foundry' ? 'foundry' : 'pdf', ms: Date.now() - began });
      setExportSheetOpen(false);
    } catch (err) {
      console.error(`[${kind} export] failed:`, err); tellBroken(`export.${kind}`, err, currentSettlement?._seed); endedAction('export', 'failed', { reason: kind === 'foundry' ? 'foundry' : 'pdf' });
      setPdfError(t('errors.exportFail', { kind: kind === 'foundry' ? 'Foundry module' : 'PDF' }));
    } finally {
      setExporting(false);
    }
  };
  const handlePdfExport     = (variant, useAi = narrated) => runExport('pdf', variant, useAi);
  const handleFoundryExport = (variant, useAi = narrated) => runExport('foundry', variant, useAi);
  // W-Session flag: when off, ExportSheet gets no onExportFoundry and renders
  // its pre-wave PDF-only layout (the prop is optional by design).
  // One bought PDF opens the PDF alone (MEND 1 (H)): the module is a plan's own, so it asks the plan, never the right to a dossier.
  const foundryEnabled = flag('foundryExport') && canExportFreely;

  // Share-image export: a single PNG share card (name + tier + terrain + a few
  // coarse stats) for dropping into Discord / a forum post. NOT premium-gated —
  // sharing is the growth loop. Coarse projection only: no seed, no DM notes.
  const handleExportImage = async () => {
    if (imageExporting) return;
    setImageExporting(true);
    setPdfError(null);
    try {
      const summary = settlementToShareSummary(currentSettlement);
      await downloadShareCard(summary); endedAction('export', 'done', { reason: 'image' });
      useStore.getState().markExported?.();
    } catch (err) {
      console.error('[image export] failed:', err); tellBroken('export.image', err, currentSettlement?._seed); endedAction('export', 'failed', { reason: 'image' });
      setPdfError(t('export.imageError'));
    } finally {
      setImageExporting(false);
    }
  };

    // "PREVIEW AS READER" (EDIT PAGE 6, (V1), (V2)): the reader's page of the server's answer alone; the maker's page is not drawn
    if (previewPage.preview) return <ReaderPreview way={previewPage.preview.way} dossier={previewPage.preview.dossier} onExit={previewPage.exit} />;
    if (versionPage.shown) return <Suspense fallback={<div role="status" style={{ padding: 20, textAlign: 'center' }}>{VERSIONS.opening}</div>}><VersionPreview shown={versionPage.shown} hookNames={hookNamesThen} onExit={versionPage.exit} /></Suspense>;
    return<EditKitContext.Provider value={editKit}><HookNamesContext.Provider value={hookNames}><div data-testid="settlement-detail" data-edit-kit={editKit.editing ? 'on' : undefined}>
      {/* Local keyframe so the export-button spinner animates even when
          OutputContainer (which also defines @keyframes spin) isn't mounted. */}
      <style>{'@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}'}</style>
      {/* THE HEAD STRIP IS DRAWN IN NEITHER MODE (T-49 point 9 (g), T-51 point 1 (i); DRAFT ACTIONS 4, 6 and 7): edit mode's verbs,
          Mark Canon and Reset among them, stand in the bookmarks' box (organic/editModeVerbs.jsx); the phase chip in the bar, both modes. */}

      {/* W-Session — the run-of-play takeover. Mounted once (outside the
          editMode fork) following the TableView doctrine: flag-gated, lazy,
          the chunk loads only while open. */}
      {sessionOpen && sessionModeShown && (
        <Suspense fallback={null}>
          <SessionMode
            settlement={currentSettlement}
            saveId={saveId}
            onClose={() => setSessionOpen(false)}
          />
        </Suspense>
      )}

      {/* THE OLD PAID EDITOR LEFT THE SITE (the owner's order of 13:18 UTC on 2026-12-20, "Remove the old paid editor"; EDITOR OUT 1,
          the chair's ruling of 14:02 UTC): its stack, which stood here while the store's `editMode` was on, is mounted no more. What
          the page mounted in both faces stands once: the export's sheet and the slip of a printed file's error (part 2.11). */}
      <ExportSheet
        open={exportSheetOpen}
        exporting={exporting}
        onClose={() => setExportSheetOpen(false)}
        onExport={handlePdfExport}
        onExportFoundry={foundryEnabled ? handleFoundryExport : undefined}
      />
      {pdfError && (
        <Surface className="lk-page lk-edit-panel">
          <p className="lk-edit-alert">{pdfError}</p>
        </Surface>
      )}

      {/* The dossier body + the phase-aware NextActionRail two-column dossier hero
          (RESTORED @ S2r-a). Read mode = master's two-column hero (body + sticky rail
          aside); edit mode = single full-width column below the edit chrome. The rail
          wiring + the shared canonize confirm live inside. */}
      <SettlementDossierHero
        detail={detail}
        settlement={currentSettlement}
        editMode={editMode}
        canEdit={canEdit && !phone}
        canAuthorNpc={canAuthorNpc && !phone}
        saveId={saveId}
        authTier={authTier}
        phase={phase}
        narrated={narrated} chip={<PhaseBadge chipOnly deskSize={14} />}
        // LAST UPDATED (FIXES 6, (BB)): the save's day as the Library's card reads it (the durable `timestamp`, else the numeric
        // `savedAt`), in the Gallery's form; no save or no parse prints nothing. CREATED ON: the row's own day; a save with no such
        // field (this browser's, or one made since the last read) keeps the day of its first save in `savedAt`; a null day is not known
        updated={formatDate(detail?.saveData?.timestamp ?? detail?.saveData?.savedAt) || null}
        created={formatDate(detail?.saveData?.createdAt === undefined ? detail?.saveData?.savedAt : detail.saveData.createdAt) || null}
        toggleEditMode={toggleEditMode}
        openExportSheet={() => { setPdfError(null); setExportSheetOpen(true); }}
        onRenameSettlement={phone ? null : handleRenameSettlement}
        // Owner order (2026-07-22): the relocated header verbs feed the Actions rail.
        openSessionMode={sessionModeShown ? () => setSessionOpen(true) : undefined}
        exportImage={handleExportImage}
        arriveAt={saveId && (shareOnArrival || previewPage.toSharing) ? 'community_sharing' : null} opensOn={versionPage.toVersions ? 'versions' : orderWaits ? 'ai_notes' : null}
        galleryPublished={!!liveSaveEntry?.is_public} listing={liveSaveEntry}
        exportAllowed={exportAccess.allowed}
        onRemoveNarration={removeNarration}
        editVerbs={{ settlement: currentSettlement, saveId, canEdit, toggleEditMode, narrated,
          sessionModeEnabled: sessionModeShown, onOpenSession: () => setSessionOpen(true),
          exportAllowed: exportAccess.allowed, exporting, onOpenExportSheet: () => setExportSheetOpen(true),
          galleryPublished: liveSaveEntry?.is_public }}
      />

    </div></HookNamesContext.Provider></EditKitContext.Provider>;
}

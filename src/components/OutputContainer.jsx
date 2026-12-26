import React, { useState, useRef, useEffect, useCallback, Suspense } from 'react'; import { lazyAgain as lazy } from '../lib/lazyAgain.js'; import { pageCode, townPageCode } from '../lib/usageReasons.js'; import { usedTool } from '../lib/usage.js';
import { VoicesAudience } from './primitives/CardVoice.jsx';
import { SP, swatch } from './theme.js';
import { runTemplateNarrative } from '../generators/aiLayer';
import { useStore } from '../store/index.js'; import { CREDITS_UNREAD } from '../store/creditsSlice.js'; import { shownCustomTraditions } from '../lib/customContentDraw.js';
import { isConfigured } from '../lib/supabase.js';
import FeatureErrorBoundary from './FeatureErrorBoundary.jsx';
import { LAUNCH_TONE } from '../domain/dossier/launchTeasers.js';
import useLaunchTones from './dossier/useLaunchTones.js';
import { WAR_TAB_SHOWN, FAITH_TAB_SHOWN } from '../config/dossierWorldTabs.js'; import { SESSION_VIEW_SHOWN } from '../config/sessionView.js';
import { useLiveAiCostResolver } from '../hooks/useLivePricing.js';
import { navigate } from '../hooks/useRoute.js';
import DossierSessionNotices from './dossier/DossierSessionNotices.jsx';
import DossierActionBand from './dossier/DossierActionBand.jsx';
import { flag } from '../lib/flags.js'; import { workbenchOpen } from './dossier/settlementWorkbenchOpen.js';
import { t } from '../copy/index.js';
import { Funnel, EVENTS } from '../lib/analytics.js';
import { useDossierPage, pagePressed, pageBroke, PageTimed } from '../hooks/usePageCount.js';
import { collectPlotHooks } from '../domain/dossier/plotHooks.js';
import { buildChronicleFeed } from '../domain/dossier/chronicleFeed.js';
import { settlementWorldPulseEntries } from '../domain/dossier/settlementWorldChronicle.js';
import DossierAiConfirms, { toFriendlyAiError } from './dossier/DossierAiConfirms.jsx';
import { DossierEntityContext } from './dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from './dossier/useNavigateToEntity.js';
import { useCrossSettlementFocus } from './dossier/useCrossSettlementFocus.js';
import { RealmEntityContext } from './map/RealmEntityContext.jsx';
import { useRealmEntityNav } from './map/useRealmEntityNav.js';
import SettlementWorkbenchMount from './dossier/SettlementWorkbenchMount.jsx';
import { viewerCanAuthor } from '../lib/viewerAuthority.js'; import { recordWithRoleTitlesFollowed } from '../domain/display/publicSafe.js'; import useIsMobile from '../hooks/useIsMobile.js'; // D-10a: the preview's title homes
import { sheetTurn } from '../lib/edgeTurn.js'; import { layDarkBand } from '../lib/edgeSeeds.js'; import NotesLeaveGuard from './dossier/NotesLeaveGuard.jsx'; import { usePastPage, PageDrawn } from './dossier/pastPage.js'; import BarePage from './dossier/BarePage.jsx';

// P104 / X-4 — Welcome-credit gift card. Self-gates on signed-in +
// first-saved + ledger-unspent state; renders nothing otherwise.
// ONE SHEET, ONE OUTLINE (DOSSIER GROUND 6): the card's paper begins where the dark bar inside it ends, so the card is handed
// the bar's foot as its depth under the card's top (`--sheet-dark-h`; styles/siteWash.css, section 6), kept as the bar
// grows. A ref callback with its own cleanup (React 19); a card that holds no bar is handed nothing. THE SAME READ ON A MADE DRAFT
// (unit C3, DOSSIER GROUND 9): there the bar stands just above the card (generate/WizardOutputToolbar.jsx, before the arrival that
// holds it), and the card begins at the bar's top, under it: it is handed that lift (`--sheet-bar-lift`, the bar's top above where
// the card stands without it, read past the card's own margin, so the read holds once the lift is applied; read in the page's
// layout, which the arrival's own entrance (a transform, styles/organic.css) does not move). THE BAR IS FOUND BY ITS MARK, not by standing next to
// the card: a question or a notice may stand between them as the card is mounted, and the lift is read again as it comes or goes.
const layoutTop = (e) => { let y = 0; for (let n = e; n; n = n.offsetParent) y += n.offsetTop; return y; };
const handSheetDark = (card, turn) => {
  const inside = card?.querySelector(':scope > [data-dark-bar]');
  let above = inside ? null : card?.parentElement?.previousElementSibling; while (above && !above.hasAttribute('data-dark-bar')) above = above.previousElementSibling;
  const bar = inside || above;
  if (!bar) return undefined; const plain = layDarkBand(bar, turn); /* EDGES 1: the dark band's own edge, before it is first painted */
  const prop = inside ? '--sheet-dark-h' : '--sheet-bar-lift';
  const hand = () => card.style.setProperty(prop, `${Math.round(inside
    ? bar.getBoundingClientRect().bottom - card.getBoundingClientRect().top
    : layoutTop(card) - (parseFloat(getComputedStyle(card).marginTop) || 0) - layoutTop(bar))}px`);
  hand();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(hand) : null;
  ro?.observe(bar); if (above) ro?.observe(above.parentElement);
  return () => { ro?.disconnect(); card.style.removeProperty(prop); plain(); };
};
const WelcomeCreditCard = lazy(() => import('./dossier/WelcomeCreditCard.jsx'));
// P106 / E-2 — Pending changes drawer (queue + cascade preview).
// Self-gates inside on flag + pending queue presence.
const PendingChangesBar = lazy(() => import('./dossier/PendingChangesBar.jsx'));
// P142 / D-6 — Phone-optimized "at the table" view. Mounted only when
// flag('tableView') && userPrefs.tableViewOpen, so the chunk loads the
// moment the user opens it and never before.
const TableView = lazy(() => import('./TableView.jsx'));
// §807(b) — the READ-ONLY shared dossier KEEPS "How this was simulated"
// (§777's survivor). The band is a sibling leaf; the drawer stays lazy inside.
const DossierSearchBar = lazy(() => import('./dossier/DossierSearchBar.jsx')); // X-19b: the dossier search (bar + results), both lazy
const DossierSearchResults = lazy(() => import('./dossier/DossierSearchResults.jsx')); const EditingPage = lazy(() => import('./editKit/EditingPage.jsx')); const TownAddingPage = lazy(() => import('./townPages/TownAddingPage.jsx')); // THE EDITING PAGE (EDIT KIT 2, K5), its chunk loaded only when opened // TOWN PAGES 1: an adding page, its chunk loaded only when opened
// STRIP-1 (owner ruling, ODQ §725): the legacy settlement-map tab is GONE from the
// product. The dossier's tab set is Summary / Systems / World / Notes — there is no
// fifth Map tab, no MapTabShell specifier, and no map body to keep off first paint.
// P131 / E-1 — Click-to-edit settlement name in the header.
// The pencil reveals on hover; commit queues a rename-settlement
// edit through the pending-edits drawer (E-2). The editable name now
// lives inside DossierHeaderRow, which imports EditableInline directly.
import DossierNarrativeButtons from './dossier/DossierNarrativeButtons.jsx';
import { useEditKit } from './editKit/EditKitContext.jsx'; import { MARKED_PAGES } from './editKit/markedPages.js'; import { NoticeHead } from './SiteNotices.jsx'; import DossierBar from './organic/DossierBar.jsx'; import DossierRail from './organic/DossierRail.jsx'; import { TownPagesOpen } from './townPages/townPagesOpen.js'; import { useAddMarkShown, addingActOf } from './townPages/AddMark.jsx'; // THE FRAME'S SWITCH (LOOK FRAME 8) // TOWN PAGES 1 // TOWN PAGES 3
import DossierNarrativeBanner from './dossier/DossierNarrativeBanner.jsx';
import DossierTabStrip from './dossier/DossierTabStrip.jsx';

// ── Lazy-loaded tabs (each loads only when first viewed) ────────────────────
// Extracted VERBATIM to the sibling registry (the DossierGroupTabStrip idiom)
// so this file stays under the max-lines ratchet as tabs accrue; chunking is
// unchanged (same per-tab dynamic imports, now declared one hop away).
// Re-flowed (R-5b, same 24 specifiers in the same order) to fund the two
// effective lines the viewerCanAuthor alignment below costs — this file sits
// EXACTLY at the 600-line components ceiling, so additions must be net-zero.
import {
  ChangeLogTab, ChronicleTab, DMCompassTab, DailyLifeTab, DefenseTab, DeityAssignmentPanel, EconomicsTab, FaithTab, HistoryTab,
  MagicTab, NPCsTab, NotesTab, OverviewTab, PlotHooksTab, PowerTab, RelationshipsTab, ResourcesTab, RumorsTab,
  ServicesTab, SubstrateTab, TraditionsTab, VersionsTab, ViabilityTab, WarTab, InstitutionsTab, CrisisTab,
} from './dossier/dossierLazyTabs.js';
import { CRISIS_TONE } from './new/tabs/tabPalette.js';
// A settlement's page stands on the wash (VIEW_GROUNDS): its sheet and the dossier's own outline load with the dossier.
import '../styles/siteWash.css';
import '../styles/wash/wash-dossier.css'; import { printedGroupingOf } from '../data/categoryVocabulary.js'; // SPELLING 2 (ii): on this line, so no line moves


// P102 / D-1 — Thematic group tabs façade (spec §8: Summary / Systems / World /
// Notes). Each group maps to the existing sub-tabs the dossier already renders;
// this is a navigation layer, not a content change. Flag: `dossierFiveTabs`
// (name retained as the soak killswitch even though the count is now four).
//
//   summary  → Overview, DM Summary, Plot Hooks, Guidance (spec §8). Plot Hooks
//              is its own sub-tab (PlotHooksTab); Guidance (DM Compass) is the
//              AI-narrated layer and only appears when narration produced it.
//   systems  → Services, Economics, Power, Defense, Resources, Viability
//   world    → Relationships, Daily Life, NPCs, History, Neighbours
//   notes    → DM Notes, AI Notes, Chronicle (CHRONICLE 1, 2026-12-23: the
//              maker's own changes, components/changeLog; an older
//              settlement's events of play stand beneath them), Versions.
//              Every one of them is the maker's alone: no shared page and no
//              player view has a Notes tab or a Chronicle.
//
// Simulation lives in the drawer trigger near the dossier actions, not in
// the reading tab strip. Sub-tabs the current settlement doesn't render
// (e.g. dm_compass without narration, plot_hooks with no hooks) are dropped
// from the strip by the resolver below.
export const TAB_GROUPS = Object.freeze({
  // THE DOSSIER CONSOLIDATION (2026-10-30, ODQ §934.101; docs/UX_CONSOLIDATION_2026-10-30.md).
  // X-5: the DM Summary web tab (`summary`) is REMOVED; its composer stays for Table View,
  // Session Mode and the PDF chapter. X-12: `substrate` (labelled Foundations) is the Summary
  // group's second tab, out of Systems; the id stays so deep links keep their key.
  // The Crisis tab (docs/DESIGN_CRISIS_TAB.md) stands beside the Overview, and only in a crisis.
  summary: { label: 'Summary', tabs: ['overview', 'crisis', 'substrate', 'plot_hooks', 'dm_compass'] },
  // T1-14 (the owner, 2026-10-30): the Institutions tab, the roster house by house, beside
  // Services. THE OWNER, 2026-11-01 (ODQ §934.103): "Put institutions first then services. I
  // think that these are their individual places" — Institutions leads, Services follows, and
  // both stay (neither is folded into the other).
  // X-17 (wave 2, 2026-10-30): each group runs from the broadest reading to the narrowest; the
  // verdict (Outlook) closes Systems, read from everything before it.
  systems: { label: 'Systems', tabs: ['institutions', 'services', 'economics', 'resources', 'power', 'defense', 'magic', 'viability'] },
  // World — NPC-FIRST (master's P8 "first-click-lands" ordering law, restored from
  // the composite's relationships-first regression per THE BASE RECONCILIATION MAP
  // SURFACE 1). Keeps the composite's `rumors` addition. `traditions` (owner: "the
  // tab should exist in the world tab of the dossier", slotted beside daily_life —
  // culture next to daily life) was placed here by the deep-craft wave as a
  // data-only seam and WIRED at the composite fold: TraditionsTab, its TABS
  // registration and renderTab case arrived with claude/traditions and plugged
  // into this already-placed slot with no reorder. §805 split the Systems-group
  // War & Faith tab into WORLD-group `war` and `faith`, slotted after `rumors` —
  // the epistemic run reads heard → believed (war) → worshipped (faith).
  // X-6: the `neighbours` route is REMOVED; Relationships is one whole page.
  // X-17 (wave 2): general to specific, the epistemic run heard → believed → worshipped kept
  // at the World tail (rumors → war → faith).
  world:   { label: 'World',   tabs: ['npcs', 'relationships', 'daily_life', 'traditions', 'history', 'rumors', 'war', 'faith'] },
  // STRIP-1: the Map group is REMOVED. The dossier reads Summary / Systems / World / Notes.
  notes:   { label: 'Notes',   tabs: ['dm_notes', 'ai_notes', 'chronicle', 'versions'] },
});

// COMMUNITY (GALLERY VISITOR 1, unit (53); the owner's design of 2026-12-16): a LISTED Gallery settlement's page alone, the last
// group, after Notes. Not a group of the dossier's own: its tabs are the host's pages (`rail.visit.community`), and the group
// stands only where a host hands them; no other page hands any.
// A SHARED PAGE HAS NO CHRONICLE (CHRONICLE 1; the owner's word of 2026-12-23): nothing stands in Notes' place there.

const COMMUNITY_GROUP = Object.freeze({ label: 'Community', tabs: Object.freeze(['community_sharing', 'community_description', 'community_comments', 'community_maker']) });

const TABS = [
  { id: 'overview',   label: 'Overview' },
  { id: 'power',      label: 'Power' },
  { id: 'economics',  label: 'Economics' },
  { id: 'services',   label: 'Services' },
  { id: 'institutions', label: 'Institutions' },
  { id: 'defense',    label: printedGroupingOf('Defense') }, // printed "Defence"; the stored word stays (SPELLING 2, unit (ii))
  { id: 'resources',  label: 'Resources' },
  { id: 'viability',  label: 'Outlook' },
  // Phase 5 W4e — the causal-engine + magic reads. Always available (every
  // settlement derives a substrate / magic posture); each self-handles dormancy
  // inside.
  // X-12 (2026-10-30): the Causes tab reads as "Foundations"; the id is unchanged.
  { id: 'substrate',  label: 'Foundations' },
  { id: 'magic',      label: 'Magic' },
  { id: 'history',    label: 'History' },
  { id: 'daily_life', label: 'Daily life' },
  // THE TRADITIONS wave (T-1) — the founding-traditions register (World group,
  // beside Daily Life).
  { id: 'traditions', label: 'Traditions' },
  { id: 'npcs',       label: 'NPCs' },
  { id: 'dm_notes',   label: 'DM notes' },
  { id: 'ai_notes',   label: 'Campaign context' },
];



function chronicleReferenceFor(saveEntry) {
  const cs = saveEntry?.campaignState;
  return cs?.worldState?.canonizedAt || cs?.canonizedAt || cs?.startedAt || null;
}

export function collectChronicle(saveEntry, settlement, campaignWorldState = null, savedSettlements = []) {
  // The unified Chronicle feed (spec §8 M3c): manual events + party-caused +
  // world-pulse, merged + normalized + sorted newest-first and timed relative to
  // canonization by the shared domain helper, so screen + any future surface
  // read one source of truth.
  //
  // WORLD-PULSE SEAM (owner bug 2026-07-22): the world source used to read the
  // per-save campaignState.worldPulse.events / worldState.eventLog paths, which the
  // advance NEVER writes — so advancing time showed nothing here. The events live on
  // the owning campaign's worldState.pulseHistory; settlementWorldPulseEntries
  // projects that already-persisted history into per-settlement rows (a pure read).
  // The legacy per-save paths are kept as a fallback for any save that happens to
  // carry them.
  //
  // THE MAKER'S PAGE ALONE (CHRONICLE 1): a shared page and the player view
  // hand no save entry, so their feed is empty; the owner's feed is what it
  // was. This is the OLD list, the events of play an older settlement may
  // still hold; the maker's own changes are the change log's
  // (components/changeLog/ChangeLogTab.jsx), read from the same row, and that
  // tab prints this list beneath them, only where it holds something. The
  // player view of a saved settlement is handed none of either.
  const worldEntries = campaignWorldState
    ? settlementWorldPulseEntries(campaignWorldState, saveEntry?.id ?? settlement?.id, { savedSettlements })
    : [];
  const feed = buildChronicleFeed({
    manual:     saveEntry?.campaignState?.eventLog,
    worldPulse: worldEntries.length ? worldEntries : saveEntry?.campaignState?.worldPulse?.events,
    worldLog:   saveEntry?.campaignState?.worldState?.eventLog,
    // H9 (2026-08-11): the `recent` slot is GONE, here and at the sibling read in
    // store/aiChronicleContext.js. `settlement.recentEvents` has NO writer anywhere
    // in this repo — no generator, no import, no migration, no normalizer produces
    // it — so the slot could only ever hand buildChronicleFeed `undefined`. Deleted
    // at BOTH sites together, because curing one leaves the class alive at the other.
  }, { limit: 60, reference: chronicleReferenceFor(saveEntry) });
  // Re-attach THE NEWS ADDRESS LAW block to the world rows. buildChronicleFeed's
  // normalizer keeps the byte-minimal common shape (no address passthrough — that
  // module is first-paint-eager via the store, so it stays untouched); the address
  // rides back on here, in the lazy dossier path, keyed by the row id.
  if (worldEntries.length) {
    const addressById = new Map(worldEntries.map(e => [e.id, e.address]));
    return feed.map(e => (e.source === 'world' && addressById.has(e.id)) ? { ...e, address: addressById.get(e.id) } : e);
  }
  return feed;
}

export default function OutputContainer({ settlement: propSettlement, readOnly = false, saveId = null, playerView = false, hideHeader = false, suppressNarrativeCta = false, onRenameSettlement = null, mapCanEdit = false, canAuthorNpc = false, rail = null, draft = null, narrated = null, chip = null, sampleShared = false, barVisit = null, barWord = null, barUpdated = null, barCreated = null }) {
  const edge = sheetTurn(useSavedOnCreateId()); const handDark = useCallback((card) => handSheetDark(card, edge), [edge]); const past = usePastPage(); /* A PAST PAGE (dossier/PastDossier.jsx): drawn from one state of the settlement; everything of today is off */ const storeSettlement = useStore(s => s.settlement); const editKit = useEditKit(); const editingAddress = editKit.owner && !playerView ? editKit.openAddress : null; const [townAdding, setTownAdding] = useState(null); const phone = useIsMobile(601); const mayAdd = saveId != null && !playerView && !!editKit.owner; const addingKind = useStaysOpen(mayAdd ? townAdding : null, phone); // EDIT KIT 2, K5: the editing page, on the maker's own page alone // TOWN PAGES 1: the adding page open, on the maker's own page alone, with or without Edit mode (TOWN SECOND 2, R1 (b))
  const storeAi = useStore(s => s.aiSettlement); const storeAiDay = useStore(s => s.aiDailyLife);
  const storeSetAi = useStore(s => s.setAiSettlement);
  const _clearAiSettlement = useStore(s => s.clearAiSettlement);
  const storeRegenerate = useStore(s => s.regenSection);
  const requestNarrative = useStore(s => s.requestNarrative);
  const getCost = useLiveAiCostResolver();
  const _creditBalance = useStore(s => s.creditBalance);
  const storeAiLoading = useStore(s => s.aiLoading);
  const storeAiRegenerating = useStore(s => s.aiRegenerating);
  const storeAiError = useStore(s => s.aiError);
  const storeAiProgress = useStore(s => s.aiProgress);
  const storeAiPartialFailure = useStore(s => s.aiPartialFailure);
  // Tier 6.7 — runtime canon-preservation report from the AI overlay
  // verifier. Surfaces drift (invented entity, renamed proper noun,
  // overridden user edit) to the DM via the AiOverlayViolations card.
  const storeAiViolations = useStore(s => s.aiViolations);
  const clearAiViolations = useStore(s => s.clearAiViolations);
  // Tier 5.1 — most-recent regeneration delta, populated by
  // settlementSlice.regenSection. Persists until dismissed or until
  // the next regen overwrites it.
  const storeLastRegenerationDelta = useStore(s => s.lastRegenerationDelta);
  const clearLastRegenerationDelta = useStore(s => s.clearLastRegenerationDelta);
  const storeShowNarrative = useStore(s => s.showNarrative);
  const setShowNarrative = useStore(s => s.setShowNarrative);
  // Pinned NPCs — AI-4a. The live save entry is the source of truth so the
  // pin icons stay in sync across tabs without an extra hydration hop.
  const liveSaveEntry = useStore(s => saveId ? s.savedSettlements.find(x => x.id === saveId) : null);
  // WORLD-PULSE CHRONICLE SEAM (owner bug 2026-07-22). The settlement Chronicle's
  // world events live on the OWNING campaign's worldState.pulseHistory — reached
  // from the save via getCampaignForSettlement. Select the RAW campaign.worldState
  // (a stable store ref): getCampaignWorldState() normalizes through ensureWorldState
  // and would mint a new object every render (a select-loop). Null for a draft or a
  // non-campaign save ⇒ the feed is byte-identical to before.
  const owningWorldState = useStore(s => {
    if (saveId == null || typeof s.getCampaignForSettlement !== 'function') return null;
    const c = s.getCampaignForSettlement(saveId);
    return c?.worldState || null;
  });
  const allSavedSettlements = useStore(s => s.savedSettlements);
  // The cross-settlement inspector-link focus target (uiSlice; remount-surviving,
  // ts-stamped). Consumed by the CROSS-SETTLEMENT FOCUS effect below to land a
  // realm-link navigation on the right tab + card once this dossier mounts.
  const focusedEntity = useStore(s => s.focusedEntity);
  // P131 / E-1 — inline-edit pipe. queueEdit goes into the
  // PendingChangesBar's drawer where the cascade preview lives.
  const queueEdit = useStore(s => s.queueEdit);
  // The AUTHORING authority (premium / founder / elevated), read from the ONE
  // spelling in src/lib/viewerAuthority.js — see npcAuthoringAllowed below.
  // (TIER-PARITY-FIX, 2026-11-09: the `viewerIsPremium` presence read that sat here is
  // DELETED — the War tone and Relationships truth key on the view (V1), the Faith tab's
  // presence on the embed and the view (V2).)
  const viewerMayAuthor = useStore(viewerCanAuthor);
  const inCampaign = useStore(s => (saveId && typeof s.isSettlementClockBound === 'function') ? s.isSettlementClockBound(saveId) : false);
  // Lifecycle-stage input — top-level draft|canon phase enum. (A2.)
  const phase = useStore(s => s.phase);

  const rawSettlement = propSettlement || storeSettlement;
  React.useMemo(() => keepAsTyped(rawSettlement), [rawSettlement]); React.useEffect(() => () => letPageGo(rawSettlement), [rawSettlement]); // what the maker typed is printed as typed, and the daily food is the place's own (domain/display/townPrinted.js)
  // AI narrative is now gated behind a saveId (AI-1): the ai_data has a
  // durable home on the saved settlement row. readOnly still controls
  // editing affordances (regen, setAi from local-dev mock) independently.
  const narrativeEnabled = !past && (isConfigured ? !!saveId : true); // local-dev mock is ungated
  // Only a PUBLIC gallery dossier (read-only AND no saveId) reads the narrated
  // layer off the passed settlement — it embeds its own (compass-only when shareDm)
  // and has no store context, so this prevents the viewer's own AI from bleeding
  // in. Every owner surface (the live editor, and SettlementDetail's read-only
  // saved view which DOES pass a saveId) keeps reading the store, unchanged.
  const aiSettlement = playerView
    ? null
    : past ? past.aiSettlement : (readOnly && !saveId ? (propSettlement?.aiSettlement ?? null) : storeAi);
  const setAiSettlement = readOnly ? null : storeSetAi;
  const savedOnForge = useStore(s => s.activeSaveId != null); // MEND 2 (G): once saved, a section's dice would change the saved settlement at once, so they are drawn on an unsaved draft alone
  const onRegenerate = readOnly || savedOnForge ? null : (/** @type {string} */ part) => outWhile('roll', Promise.resolve(storeRegenerate(part))); const rerollRests = React.useSyncExternalStore(onOut, () => isOut('save'), () => false); // while a save is out the dice rest: a roll would not be in it (store/saveUnderWay.js)
  // P142 / D-6 — Table View overlay state. The trigger lives on the Overview since the DM
  // Summary tab was removed (X-5; routed through renderTab's onOpenTableView); this reads
  // the pref reactively so the overlay mounts/unmounts on toggle.
  const [tableViewHeld, setTableViewHeld] = useState(() => !!(playerView || (readOnly && !saveId)) && !!useStore.getState().userPrefs?.tableViewOpen); const tableViewOpen = useStore(s => s.userPrefs?.tableViewOpen) && !tableViewHeld; // N-75: on a reader's page what stands open at opening is the page's own choice, then the reader's
  const setUserPref = useStore(s => s.setUserPref);
  // EDIT PAGE 1 (U2): a made draft's "Share" opens the Community tab's Sharing once, as the page first stands
  const onCreate = useStandsOnCreate() && saveId != null; /* SAVED ON CREATE: the page in the made draft's place keeps that draft's screens for Back */ const screensOf = past ? past.of : saveId != null && !onCreate ? `save:${saveId}` : `${hideHeader || onCreate ? 'draft' : 'shared'}:${rawSettlement?._seed ?? rawSettlement?.id ?? rawSettlement?.name ?? ''}`; const [cameBackTo] = useState(() => (past?.bare ? undefined : screenHere('dossier', screensOf)?.at.split('|')[0])); const [tabStood, _setActiveTab] = useState(() => cameBackTo || past?.page || rail?.arrive || rail?.visit?.arrive || 'overview'); const activeTab = past?.bare ? past.page : tabStood;
  // Analytics: how the next resolved tab came to be selected. A direct tab-strip
  // click reports 'tab_click', a group click 'group_click'; the resolver falling
  // back to a different tab (or the initial mount) reports 'auto_select'. Read +
  // cleared by the DOSSIER_TAB_VIEWED effect below. Additive — never affects flow.
  const pendingTabViaRef = useRef('auto_select');
  const [searchQuery, setSearchQuery] = useCarriedState('search', ''); // X-19b: the tab state is never touched while searching
  const setActiveTab = (id, via = 'tab_click', landing = false) => { // a person's press is a screen of its own for Back; the page's own landing is not
    pendingTabViaRef.current = via; if (id !== activeTab && !past) pagePressed(); setSearchQuery(''); // opening any tab ends a search
    screens.go(id, { replace: landing || via === 'leave_question' || id === selectedTab });
  }; const { open: openAdding, ...screens } = useDossierScreens({ of: screensOf, live: !!rawSettlement && !past?.bare, activeTab, adding: townAdding, setTab: _setActiveTab, setAdding: setTownAdding, onHistory: (tab) => { setSearchQuery(''); if (tab !== selectedTab) pendingTabViaRef.current = 'tab_click'; } }); useTownPlace(screensOf, !!rawSettlement && !past?.bare); const townDoor = React.useMemo(() => (mayAdd ? { saveId, open: (/** @type {string} */ kind) => { usedTool('town_page', 'open', { part: townPageCode(kind) }); openAdding(kind); } } : null), [mayAdd, saveId, openAdding]);
  const [pendingAiAction, setPendingAiAction] = useState(null);
  // Whether the first-save WelcomeCreditCard is currently showing. When it is, it
  // owns the single violet Narrate pitch in this region, so DossierActionBand
  // collapses its redundant narrative eyebrow/copy/buttons to the plain
  // owner-actions utility row — only one Narrate pitch competes for the focal
  // point at a time. (Reported up from the card via onVisibilityChange.)
  const [welcomeCardVisible, setWelcomeCardVisible] = useState(false);
  const handleWelcomeCardVisibility = useCallback((v) => setWelcomeCardVisible(!!v), []);
  // Regenerating the narrative discards the current prose (and spends credits
  // when configured). When prose already exists we gate the destructive run
  // behind a discard-confirm; first generation has nothing to lose, so the
  // friction only applies when something is actually at risk.
  const [pendingRegenerate, setPendingRegenerate] = useState(false);
  const [localAiLoading, setLocalAiLoading] = useState(false);
  const [localAiError, setLocalAiError]     = useState(null);
  const [aiProgress, setAiProgress] = useState('');
  // NOTE: do not early-return here. React Hooks must always be called
  // in the same order on every render; an early return before subsequent
  // useMemo/useCallback hooks (line 124 etc.) would create a hooks-order
  // violation flagged by react-hooks/rules-of-hooks. We instead defer
  // the null check until after all hooks have been called (see below).
  const earlyExitOnNoSettlement = !rawSettlement;

  // Use store-based AI (credit-gated via edge function) when Supabase is configured,
  // fall back to the local template narrative engine for local dev
  const aiLoading = !past && (isConfigured ? storeAiLoading : localAiLoading);
  const aiRegenerating = isConfigured && !playerView && !(readOnly && !saveId) ? storeAiRegenerating : false; // N-16 point 4 (a): a reader's page draws no session of the store's
  const aiError = isConfigured ? storeAiError : localAiError;
  const displayProgress = isConfigured ? storeAiProgress : aiProgress;

  // ── Which settlement object drives the tabs? ───────────────────────────────
  // When narrative view is on AND aiSettlement exists, read from the refined
  // clone. Otherwise read raw. Refined sections the AI completed show polished
  // prose; sections the AI didn't touch (or passes that failed) show raw data
  // because aiSettlement started as a deep clone of the source.
  // A public shareDm dossier carries ONLY the DM-Compass fields of aiSettlement (a
  // partial object) — used for the Guidance tab alone; rendering the dossier from
  // it would blank the page. So only drive the main render from aiSettlement when
  // it's a FULL settlement (has core fields), not the compass-only partial. The
  // owner's saved-settlement + editor narrative views (full aiSettlement) are
  // unaffected.
  const aiIsFullSettlement = !!(aiSettlement && (aiSettlement.name || aiSettlement.npcs || aiSettlement.institutions));
  const showNarrative = (past ? past.narrated : storeShowNarrative) && aiIsFullSettlement;
  const sample = useSampleWords(rawSettlement, past || playerView ? null : sampleShared ? (rawSettlement?.aiSettlement || rawSettlement?.thesis ? null : 'shared') : !storeAi && !storeAiDay && saveId != null ? 'mine' : null); const tellSample = sample.tell; // SAMPLE WORDS: what is written for a sample settlement, on the maker's own page of it and on the Gallery's of one shared with its secrets shown
  const activeSettlementShown = withPeopleShown(withHistoryShown(showNarrative ? aiSettlement : rawSettlement), { narrated: showNarrative }); const activeSettlement = React.useMemo(() => withVeilMarksOf(rawSettlement, playerView ? recordWithRoleTitlesFollowed(activeSettlementShown) : tellSample(rawSettlement, activeSettlementShown)), [playerView, rawSettlement, activeSettlementShown, tellSample]); // D-10a: the owner's preview of the players' page reads its cards' title homes as the projection serves them
  const dossierNotes = liveSaveEntry?.aiData?.dossierNotes || null;
  const aiGuidance = typeof dossierNotes?.aiGuidance === 'string' ? dossierNotes.aiGuidance.trim() : '';
  const chronicle = React.useMemo(
    () => (liveSaveEntry && !playerView ? collectChronicle(liveSaveEntry, rawSettlement, owningWorldState, allSavedSettlements) : []),
    [liveSaveEntry, playerView, rawSettlement, owningWorldState, allSavedSettlements],
  );
  // History tab keeps a short "Recent Events" glance; the full Chronicle lives
  // under Notes (spec §8 M3c relocation).
  const recentEvents = chronicle.slice(0, 8);

  const executeAiAction = async (_kind) => {
    if (isConfigured) {
      await requestNarrative(saveId);
    } else {
      setLocalAiLoading(true);
      setLocalAiError(null);
      setAiProgress('');
      try {
        const result = await runTemplateNarrative(rawSettlement, msg => setAiProgress(msg));
        setAiSettlement?.(result);
      } catch (e) {
        // Never surface a raw transport/engine message on the trust surface;
        // log it and show GM-facing domain language instead.
        console.error('[OutputContainer] local narrative generation failed', e);
        setLocalAiError(toFriendlyAiError(e));
      } finally {
        setLocalAiLoading(false);
        setAiProgress('');
      }
    }
  };

  const requestAiAction = (kind) => {
    if (aiGuidance && isConfigured) {
      setPendingAiAction(kind);
      return;
    }
    executeAiAction(kind);
  };

  const confirmGuidedAiAction = () => {
    const kind = pendingAiAction;
    setPendingAiAction(null);
    executeAiAction(kind);
  };

  // A full narrative already exists → regenerate is destructive, so gate the
  // discard-and-spend behind a confirm. aiIsFullSettlement guards the
  // compass-only partial (public shareDm dossier never trips it); first
  // generation (no prose yet) proceeds straight through.
  const runNarrativeLayer = () => (aiIsFullSettlement ? setPendingRegenerate(true) : requestAiAction('narrative'));
  const confirmRegenerate = () => { setPendingRegenerate(false); requestAiAction('narrative'); };

  // DM Compass tab is visible only when the narrative layer has produced at
  // least one of its four fields (AI-3a). Unnarrated saves don't need the tab.
  const hasCompass = (o) => !!(o && (
    (Array.isArray(o.identityMarkers) && o.identityMarkers.length) ||
    (Array.isArray(o.frictionPoints)  && o.frictionPoints.length)  ||
    (Array.isArray(o.connectionsMap)  && o.connectionsMap.length)  ||
    (o.dmCompass && (
      (Array.isArray(o.dmCompass.hooks)    && o.dmCompass.hooks.length) ||
      (Array.isArray(o.dmCompass.redFlags) && o.dmCompass.redFlags.length) ||
      (typeof o.dmCompass.twist === 'string' && o.dmCompass.twist.length)
    ))
  ));
  // A PUBLIC gallery dossier (read-only, no owning saveId) embeds the AI layer
  // INTO the published settlement — the server ships the refined clone with the
  // DM Compass + narrative thesis at the top level, and there's no aiSettlement
  // overlay to read. So source the Guidance tab (and the narrative lens below)
  // from the rendered settlement in that case. SAFE BY CONSTRUCTION: this only
  // ever surfaces what the gallery projection already made public — the Compass
  // is stripped from the payload unless the owner opted into shareDm, so this can
  // never reveal more than is already shared.
  const fromBefore = React.useContext(FromBeforeContext); const publicDossier = readOnly && !saveId && !past; const session = !past && !publicDossier && !playerView; // a past page is the maker's own, and no session of today stands on it
  // THE VOICES' AUDIENCE (S-G1, the chair's ruling E28 point 12, widened by the chair's order of 2026-12-25): the maker's own page hears the
  // townspeople's quotes, and so does a page shared with its secrets shown (`PublicDossierView` hands `playerView` false there alone): from the record as it
  // is served, and nothing of the visitor's own library. Secrets hidden, a private link and the player view hear none. Given ONCE, with the record every card's slot reads.
  const voicesCustomTraditions = useStore(shownCustomTraditions);
  const voicesAudience = React.useMemo(() => ({
    audience: playerView ? 'reader' : 'owner',
    settlement: withPeopleShown(withHistoryShown(rawSettlement)),
    customTraditions: publicDossier ? undefined : voicesCustomTraditions, shared: publicDossier,
  }), [playerView, publicDossier, rawSettlement, voicesCustomTraditions]);
  // THE LAUNCH TONE (the owner, 2026-11-01, ODQ §934.103): the World tabs that are still
  // "Available at launch" teasers wear a purple hue in the strip (dossier/useLaunchTones.js).
  // The deity embed is read ONCE here (the observed-shape instrument banks this file's read of
  // `config.primaryDeitySnapshot`); the hook and the faith tab's presence below take the value.
  const deityEmbed = rawSettlement?.config?.primaryDeitySnapshot;
  const teasers = useLaunchTones({ settlement: rawSettlement, deityEmbed, saveId, playerView, publicDossier });
  const launchTone = (teaser) => (teaser ? { tone: LAUNCH_TONE } : {});
  // NPC authoring is an explicit owner capability supplied by SettlementDetail,
  // not an inference from the process-wide editMode flag. Intersect it again
  // with this surface's identity so a stale flag or an accidentally permissive
  // caller cannot expose writers in a public/player projection.
  //
  // R-5b ALIGNMENT (owner-authorized 2026-07-27; the R-4 divergence is CLOSED).
  // This now consults src/lib/viewerAuthority.js `viewerCanAuthor` — the ONE
  // premium/founder/elevated authoring spelling the Library dossier
  // (SettlementDetail `canEdit`) and the Create-flow Workbench mount already
  // share. Before the alignment the `!readOnly` arm admitted EVERY tier, so a
  // free or anon viewer kept the NPC authoring levers on the Create flow while
  // the Workbench withheld the Change Dock from the same viewer — levers with
  // nothing to commit through. DECLARED BEHAVIOUR SHIFT: free/anon lose
  // NpcLifecycleControls in the Create flow.
  //
  // The Library arm is UNCHANGED by construction: `canAuthorNpc` is already a
  // strict narrowing of the same predicate (SettlementDetail.jsx:272 — canEdit
  // = useStore(viewerCanAuthor), plus save/owner-scope conjuncts), so the new
  // conjunct cannot subtract from it. The public/player arms are untouched.
  //
  // This also NARROWS the parked flag-on review-blackout class: the users the
  // Workbench gate leaves without a review surface no longer hold live
  // queueEdit levers here (docs/CAPABILITY_REMEDIATION_PLAN.md, Deferred #26 —
  // the full cure still rides G-2b promotion). Veto = drop `viewerMayAuthor &&`.
  const npcAuthoringAllowed = !publicDossier && !playerView && viewerMayAuthor && (!readOnly || (canAuthorNpc && saveId != null)) && !phone; // PHONE VIEW 1: at a phone's width (`max-width: 600px`) no part is rolled again or authored
  const compassSource = hasCompass(sample.parts) ? sample.parts : hasCompass(aiSettlement)
    ? aiSettlement
    : (publicDossier && hasCompass(rawSettlement) ? rawSettlement : null);
  const hasDMCompass = !!compassSource;

  // Plot Hooks sub-tab (spec §8) appears only when the settlement surfaces
  // structural hooks. Derived from the raw simulation (NPCs/factions/tensions/
  // economy/safety/history/relationships), so it's independent of narration.
  const hasPlotHooks = React.useMemo(
    () => collectPlotHooks(rawSettlement || {}).length > 0,
    [rawSettlement]
  );

  // The simulation pipeline lives behind the SimulationDrawer trigger in the
  // action band, not as a reading tab, so the strip carries no meta entry.
  // THE COMMUNITY TAB'S PAGES (GALLERY VISITOR 1, unit (53)): handed by a listed Gallery settlement's host alone.
  const communityTabs = (rail?.visit?.community || []).filter((c) => c && COMMUNITY_GROUP.tabs.includes(c.id));
  // A SHARED PAGE SHOWS NO "NOTES" (the chair's order of 09:35 UTC on 2026-12-16) and no "Chronicle" in its place (CHRONICLE 1): on
  // the Gallery's page and the private link's alike; the owner's own pages keep Notes.

  const tabGroups = {};
  for (const [gid, group] of Object.entries(TAB_GROUPS)) {
    if (publicDossier && gid === 'notes') continue;
    tabGroups[gid] = group;
  }
  if (communityTabs.length) tabGroups.community = COMMUNITY_GROUP;
  const copy = isReadersCopy(rawSettlement); const rules = React.useMemo(() => ({ playerView, publicDossier, fromBefore, copy }), [playerView, publicDossier, fromBefore, copy]); // who reads, for every part of the page (new/readerRules.js)
  const baseTabs = TABS.filter(t => {
    // Notes (DM/AI) are owner-private prep: hidden from the public player
    // view, but shown on saved settlements even though the dossier prose is
    // readOnly (editability is keyed on saveId inside NotesTab, not readOnly).
    // The Chronicle and Versions are the maker's alone too, and are not in this
    // list: they are added below, for a live saved row and never the player
    // view, so an unsaved settlement and a shared page have neither of them,
    // whatever their record holds.
    if (playerView && ['dm_notes', 'ai_notes'].includes(t.id)) return false;
    if (!readerHasTab(t.id, rules, rawSettlement)) return false; // what only the GM sees
    // DM Notes and AI Notes are private prep spaces — never surface them on a
    // public / shared gallery dossier (readOnly with no owning saveId), even in
    // the full "Reveal DM-private content" view. They're truly confidential to
    // the DM and are kept only on the owner's own saved-settlement view (readOnly
    // + saveId) and the live editor (not readOnly). ONE gate for both, because
    // NotesTab has no saveId early return of its own — only its Save button is
    // keyed on saveId, so tab PRESENCE is the whole boundary: an ai_notes tab
    // here rendered an editable, unsavable Campaign Context box to a visitor.
    if (['dm_notes', 'ai_notes'].includes(t.id) && readOnly && !saveId) return false;
    return true;
  });
  // §805 — the split presences. WAR is a campaign story: the tab registers only
  // for a clock-bound settlement (content self-gates to honest absence inside).
  // FAITH (TIER-PARITY-FIX V2, the owner's tier law, 2026-11-09): presence by the VIEW and
  // the DATA, never the tier — an embed → the read-only panel for all; otherwise every owner
  // view carries the engine-made faith line (names NO deity); a public deity-free dossier
  // stays clean. FaithSection's HIDDEN mode, which withheld the line from premium, is retired.
  const hasFaithTab = !!(deityEmbed && typeof deityEmbed === 'object') || !publicDossier;
  // THE CRISIS TAB (the owner, 2026-11-03: "the tab only appears when there is a crises"): registered
  // only while a stress entry is active, for the DM alone (its cast names who exploits and who is
  // blamed), painted with the criminal mark. The presence read stays inline: the page's composer
  // is lazy-only.
  const crisisMarkShown = useAddMarkShown(townDoor); const hasCrisisTab = !playerView && !publicDossier && (crisisMarkShown || !copy && [rawSettlement?.stress].flat().some(e => !!(e && (e.type || e.label)))); // TOWN PAGES 3: listed for the maker with no crisis, by the plus mark's one reading
  const allTabs = [...baseTabs,
    ...(hasCrisisTab ? [{ id:'crisis', label:'Crisis', tone: CRISIS_TONE }] : []),
    // Plot Hooks — a Summary sub-tab (spec §8); shown only when the settlement
    // actually surfaces structural hooks.
    ...(hasPlotHooks ? [{ id:'plot_hooks', label:'Plot hooks' }] : []),
    // §805: WAR and FAITH (World). Presence gates above.
    // X-7a (the owner, 2026-10-30): WAR is always registered; with no live war picture the
    // tab itself shows its launch teaser (BUILD-T3, WarTab :: warTabHasContent). X-7c
    // withdrew the strip resolver that would have hidden it.
    // CURES LOOK 2, unit (29): both held off the page while their switches (config/dossierWorldTabs.js) are false.
    ...(WAR_TAB_SHOWN ? [{ id:'war', label:'War', ...launchTone(teasers.war) }] : []),
    ...(FAITH_TAB_SHOWN && hasFaithTab ? [{ id:'faith', label:'Faith', ...launchTone(teasers.faith) }] : []),
    // Guidance (DM Compass) — the AI-narrated layer; only present once narration
    // produced it.
    ...(!playerView && hasDMCompass ? [{ id:'dm_compass', label:'Guidance' }] : []),
    // Relationships — the full relational web (RelationshipsTab). Declared in
    // TAB_GROUPS.world + renderTab but was never registered here, so the resolver
    // dropped it and only the narrower Neighbours tab rendered. Shown when the
    // settlement surfaces any relational content.
    ...(readerHasTab('relationships', rules, rawSettlement) && (rawSettlement?.relationships?.length || rawSettlement?.powerStructure?.factions?.length
      || rawSettlement?.neighbourNetwork?.length || rawSettlement?.neighborRelationship?.name)
      ? [{ id:'relationships', label:'Relationships' }] : []),
    // Rumors & News (World) — X-7a (the owner, 2026-10-30): always registered; with no
    // rumor ledger the tab itself shows its launch teaser (BUILD-T3). CURES LOOK 2, unit (28) (the owner, 2026-12-16: "change
    // rumors to be no longer be purple but everything else"): drawn as every other tab, no launch tone.
    { id:'rumors', label:'Rumours' },
    // Chronicle (CHRONICLE 1) and Versions — the maker's own changes, and the settlement's kept versions (VERSIONS). Owner-only (a restore
    // changes the save): needs an owning saved entry and never renders on the public player
    // view. Self-gates further inside (versionHistory flag, tier lock).
    ...(liveSaveEntry && !playerView
      ? [{ id:'chronicle', label:'Chronicle' }, { id:'versions', label:'Versions' }] : []),
    // STRIP-1: the town-map tab registration is REMOVED (owner ruling, ODQ §725).
    // COMMUNITY (unit (53)): the tabs a listed Gallery settlement's host hands, each with something to show.
    ...communityTabs.map(({ id, label }) => ({ id, label })),
  ];
  const selectedTab = allTabs.some(t => t.id === activeTab)
    ? activeTab
    : (allTabs[0]?.id || activeTab);
  const visibleGroupEntries = Object.entries(tabGroups)
    .filter(([, group]) => group.tabs.some(tid => allTabs.some(t => t.id === tid)));

  // P102 / D-1 — Thematic group tabs (Summary / Systems / World / Notes). A group
  // selector renders ABOVE the sub-tab strip; clicking a group filters the strip
  // to its sub-tabs and selects the group's primary. The dossierFiveTabs fork and
  // the flat-tab fallback it gated are removed (flag was long-since default-on);
  // the facade is now the only path.
  const tabToGroup = (() => {
    const m = {};
    Object.entries(tabGroups).forEach(([gid, g]) => {
      g.tabs.forEach(tid => { m[tid] = gid; });
    });
    return m;
  })();
  // Initial group derives from the active tab so deep links land correctly.
  const initialGroup = tabToGroup[selectedTab] || 'summary';
  const [activeGroup, setActiveGroup] = useState(initialGroup);
  // The displayed group is DERIVED from the active sub-tab, not just the last
  // group click. The active tab is the source of truth for which surface is
  // shown, so the master strip must reflect the group that OWNS it — otherwise a
  // programmatic tab change into another group (e.g. a post-narrative auto-land)
  // would leave the group strip highlighting the old group while the sub-tab
  // strip shows a tab from elsewhere — a nav that contradicts itself. Deriving
  // here (rather than syncing via an effect) keeps the strip honest in one
  // render. `activeGroup` is consulted only as the fallback when the active tab
  // maps to no group.
  const groupFromTab = tabToGroup[selectedTab];
  const desiredGroup = (groupFromTab && visibleGroupEntries.some(([gid]) => gid === groupFromTab))
    ? groupFromTab
    : activeGroup;
  const selectedGroup = visibleGroupEntries.some(([gid]) => gid === desiredGroup)
    ? desiredGroup
    : (visibleGroupEntries[0]?.[0] || 'summary');
  const handleGroupClick = (gid) => {
    setActiveGroup(gid);
    const group = tabGroups[gid];
    if (group && group.tabs[0] && selectedTab !== group.tabs[0]) {
      const firstAvailable = group.tabs.find(tid => allTabs.some(t => t.id === tid));
      if (firstAvailable) setActiveTab(firstAvailable, 'group_click');
    }
    if (!past) Funnel.track(EVENTS.DOSSIER_GROUP_TAB_CLICKED, { group: gid });
  };

  // Sub-tab order follows the group's DECLARED order in TAB_GROUPS (e.g. World
  // shows NPCs before History; Systems leads with Services), not the flat TABS
  // array. Resolve each declared id to its live tab object and drop any the
  // current settlement doesn't render.
  const tabs = (tabGroups[selectedGroup]?.tabs || [])
    .map(tid => allTabs.find(t => t.id === tid))
    .filter(Boolean);

  // ── Dossier-reading analytics (taxonomy §2; additive, fire-and-forget) ──────
  // Coarse props only: tab/group enums, narrative-mode enum, dwell bands, counts.
  // No names, no prose, no whole settlement — derived inline below.
  // Narrative lens the reader is currently in. showNarrative is the resolved
  // "AI clone is the source" flag computed above.
  const narrativeMode = showNarrative ? 'ai' : 'raw';
  // Stable getters for inside the dwell/unmount effects so they don't churn the
  // effect deps. Refs mirror the latest render values, written in an effect so
  // the assignment is a committed side effect, never a during-render mutation.
  const tabGroupRef = useRef(tabToGroup);
  const narrativeModeRef = useRef(narrativeMode);
  useEffect(() => { tabGroupRef.current = tabToGroup; }, [tabToGroup]);
  useEffect(() => { narrativeModeRef.current = narrativeMode; }, [narrativeMode]);

  // Per-mount reading aggregator — drives DOSSIER_READ_SESSION_SUMMARY. Holds
  // only coarse aggregate state (a Set of viewed tab ids),
  // never any content.
  const readSessionRef = useRef({ tabsViewed: new Set() });

  // DOSSIER_TAB_VIEWED — fire once per resolved-tab change. `selectedTab` is the
  // resolver's output (handles auto-fallback), so this also covers auto_select.
  useEffect(() => {
    if (!selectedTab || past) return;
    const via = pendingTabViaRef.current || 'auto_select';
    pendingTabViaRef.current = 'auto_select';
    readSessionRef.current.tabsViewed.add(selectedTab); if (carrying()) return; // the same page in the draft's place is no second look at it
    Funnel.track(EVENTS.DOSSIER_TAB_VIEWED, {
      tab_id: selectedTab,
      group: tabGroupRef.current[selectedTab] || 'summary',
      via,
      narrative_mode: narrativeModeRef.current,
    });
  }, [selectedTab, past]);

  // THE PAGE AND ITS SECONDS (hooks/usePageCount.js): the page is told when it opens, and
  // when it is left the seconds it was in sight, a reader's page apart from the maker's own.
  useDossierPage(past ? '' : selectedTab, playerView || publicDossier); // a past page is not counted as read

  // DOSSIER_READ_SESSION_SUMMARY — on unmount (page leave) and when the dossier
  // switches to a different settlement (the reading session ends either way).
  // saveId / settlement identity in the dep array re-runs the cleanup at the
  // boundary, emitting the summary for the session that just closed.
  const readSessionSubject = saveId || rawSettlement?.id || null;
  useEffect(() => {
    const agg = { tabsViewed: carried('reading') || new Set() };
    readSessionRef.current = agg;
    return () => {
      if (carrying()) { carry('reading', agg.tabsViewed); return; } // one reading goes on
      const tabsViewedCount = agg.tabsViewed.size;
      if (tabsViewedCount === 0) return; // nothing read — skip an empty summary
      Funnel.track(EVENTS.DOSSIER_READ_SESSION_SUMMARY, {
        tabs_viewed_count: tabsViewedCount,
      });
    };
  }, [readSessionSubject]);

  const told = publicDossier || copy; // a copy taken from a shared page says the words it came with
  const renderTab = () => {
    const s = activeSettlement;
    // COMMUNITY (unit (53)): a page the listed Gallery settlement's host handed, drawn as handed; no settlement's tab
    const community = communityTabs.find((c) => c.id === selectedTab);
    if (community) return community.node;
    switch (selectedTab) {
      case 'plot_hooks': return <PlotHooksTab settlement={s} publicDossier={publicDossier} playerView={playerView} />;
      case 'chronicle':  return <ChangeLogTab save={liveSaveEntry} played={chronicle.length > 0 && <ChronicleTab entries={chronicle} />} />;
      case 'versions':   return <VersionsTab save={liveSaveEntry} />;
      case 'daily_life': return <DailyLifeTab settlement={s} narratedDay={sample.parts?.narratedDay} aiSettlement={aiSettlement} publicDossier={told} playerView={playerView} />;
      // Traditions — the founding-traditions register (THE TRADITIONS wave, T-1).
      // Preview mode (view-time deriveFoundingTraditions) until the T-2 mover writes
      // the settlement.traditions mirror; then this same tab renders the live state.
      case 'traditions': return <TraditionsTab settlement={s} saveId={saveId} publicDossier={told} playerView={playerView} />;
      // The Table View trigger moved here when the DM Summary tab, which carried it, was
      // removed (X-5). A first dossier opens with no teaching card (site defects T, 2026-12-06).
      case 'overview':   return <OverviewTab settlement={s} narrativeNote={null} onNavigateTab={setActiveTab} publicDossier={told} playerView={playerView} worldState={owningWorldState} onOpenTableView={SESSION_VIEW_SHOWN && !past && flag('tableView') ? () => { setTableViewHeld(false); useStore.getState().setUserPref?.('tableViewOpen', true); } : undefined} />;
      case 'economics':  return <EconomicsTab settlement={s} narrativeNote={null} saveId={saveId} publicDossier={told} playerView={playerView} />;
      case 'services':   return <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} publicDossier={publicDossier} playerView={playerView} />;
      case 'institutions': return <InstitutionsTab settlement={s} canAuthor={npcAuthoringAllowed} publicDossier={publicDossier} playerView={playerView} />;
      case 'crisis':     return <CrisisTab settlement={s} canAuthor={npcAuthoringAllowed} />;
      case 'power':      return (
        <>
          <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier={publicDossier} playerView={playerView} worldState={owningWorldState} />
          {/* The patron/cult assignment control — the settlement editor's write
              surface for the SET_PRIMARY_DEITY canon event. Editable dossiers only
              (never a public/shared read-only view); self-gates by tier inside.
              (W4e) The faith READ surface moved to the dedicated War & Faith tab;
              the assignment WRITE control stays under Power — deity assignment
              props/erodes the ruler's legitimacy, so it belongs with governance. */}
          {!readOnly && <Suspense fallback={null}><DeityAssignmentPanel /></Suspense>}
        </>
      );
      case 'substrate':  return <SubstrateTab settlement={s} reader={publicDossier || playerView} />;
      // STRIP-1: the `map` case is REMOVED with the tab (owner ruling, ODQ §725).
      // BUILD-T2 (T2-15): the magic-dependence block moves here from Outlook, so the audience
      // gate arrives from the router like every other desk-bearing tab's.
      case 'magic':      return <MagicTab settlement={s} publicDossier={told} playerView={playerView} />;
      // §805 — WAR (the believed unit picture + DM truth) and FAITH (OUR gated
      // FaithSection: full panel on an embed, generic teaser for free/anon naming
      // NO deity, nothing for a premium deity-free town). Never THEIRS' ungated
      // pantheon-leaking section.
      case 'war':        return <WarTab settlement={s} saveId={saveId} playerView={playerView} publicDossier={publicDossier} />;
      case 'faith':      return <FaithTab settlement={s} saveId={saveId} playerView={playerView} publicDossier={publicDossier} />;
      // Rumors & News — the trade-carrier rumor ledger, player-scrubbed; the
      // DM-truth reveal self-gates inside (premium owner, never playerView /
      // public dossier — the includeGroundTruth convention).
      case 'rumors':     return <RumorsTab settlement={s} saveId={saveId} playerView={playerView} publicDossier={told} />;
      case 'defense':    return <DefenseTab settlement={s} narrativeNote={null}  publicDossier={publicDossier} playerView={playerView} />;
      case 'npcs':       return <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null}
        onRerollNPCs={npcAuthoringAllowed && onRegenerate ? () => onRegenerate('npcs') : null} rerollRests={rerollRests}
        canAuthorNpc={npcAuthoringAllowed}
        saveId={saveId} playerView={playerView} publicDossier={publicDossier} />;
      // THE REGENERATION BOUNDARY (the owner, 2026-11-09: regenerating a SECTION of a generated
      // settlement is post-generation editing, law (1)): the History reroll takes the NPC
      // reroll's gate, the authoring authority. Whole-settlement rerolls stay generation.
      case 'history':    return <HistoryTab settlement={s} narrativeNote={null} recentEvents={recentEvents} onReroll={npcAuthoringAllowed && onRegenerate ? () => onRegenerate('history') : null} rerollRests={rerollRests} publicDossier={told} playerView={playerView} />;
      case 'resources':  return <ResourcesTab settlement={s} narrativeNote={null} publicDossier={publicDossier} playerView={playerView} />;
      case 'viability':  return <ViabilityTab settlement={s} narrativeNote={null} publicDossier={publicDossier} playerView={playerView} />;
      case 'dm_compass': return <DMCompassTab settlement={compassSource || s} />;
      case 'dm_notes':   return <NotesTab saveId={saveId} notes={dossierNotes} section="dm" />;
      case 'ai_notes':   return <NotesTab saveId={saveId} notes={dossierNotes} section="ai" />;
      case 'relationships': return <RelationshipsTab settlement={s} narrativeNote={null} saveId={saveId} playerView={playerView} publicDossier={publicDossier} />;
      default:           return <div />;
    }
  };

  // A LISTED GALLERY SETTLEMENT'S BAR (unit (53)): an entry of its right end that names a Community tab opens that tab and brings
  // the tab's page into view.
  const openCommunity = (tab) => {
    if (!communityTabs.some((c) => c.id === tab)) return;
    setActiveTab(tab, 'bar_link');
    // the index of tabs at the window's head, close under the site's own header (its scroll margin, styles/organicChrome.css)
    requestAnimationFrame(() => document.getElementById(`sf-tab-${tab}`)?.closest('.lk-tabs')?.scrollIntoView?.({ block: 'start' }));
  };
  const barVisitLive = barVisit && { ...barVisit, openTab: openCommunity };

  // Header chips read from the raw settlement — mechanical facts shouldn't
  // change between views.
  const settlement = rawSettlement;
  // Optional chaining: the null-settlement early-exit is deliberately deferred to
  // after all hooks (line ~567), so this runs even when settlement is null.
  const stressObj = leadingCrisisOf(settlement?.stress); // the crisis that leads, by rank (ROUND 2, force, 5)

  // Lifecycle spine stage — pure derivation from selectors already in scope, no
  // new store fields. saveId present ⇒ saved; phase 'canon' ⇒ canonized; a
  // clock-bound realm (inCampaign) ⇒ simulation ran; is_public ⇒ shared. Surface
  // the FURTHEST-reached stage. (A2.)
  const lifecycleStage = liveSaveEntry?.is_public
    ? 'shared'
    : inCampaign ? 'simulated'
    : phase === 'canon' ? 'canon'
    : saveId ? 'saved'
    : 'draft';

  // The insufficient-credits AI error gets a recovery CTA, "View plans", that goes to the
  // pricing page (the purchase part is gone: THE OWNER'S WORD on the "Buy credits" part (2026-12-21): "Remove this entirely" (POP-UPS 10, unit (e))); other AI errors carry their own in-copy action. It opens NO
  // pricing moment: the welcome_credit card promises a free Narrative, and a person
  // out of credits has, as a rule, spent it (PLAIN REST 2, unit 4; held by
  // tests/components/creditsRecoveryOpensNoFreeNarrative.test.jsx). While purchases
  // are closed DossierSessionNotices keeps the CTA disabled with its launch pill.
  // DossierSessionNotices owns the empty-band gating. (B1.)
  // A shortage alone: a narration that broke off speaks of its credits too, and they are not bought again (MEND 2 (Q)).
  const aiErrorIsCredits = !!aiError && aiError !== CREDITS_UNREAD && /^You need \d+ credits? for this\.|(?:not enough|insufficient) credits/i.test(String(aiError));
  const openCreditsMoment = () => {
    navigate('pricing');
  };

  // ── Button group state ─────────────────────────────────────────────────────
  // Three distinct buttons replace the old single action so view-toggling
  // can't accidentally spend credits.
  const renderNarrativeButtons = () => (
    <DossierNarrativeButtons
      narrativeEnabled={narrativeEnabled}
      isConfigured={isConfigured}
      getCost={getCost}
      aiSettlement={aiSettlement}
      aiLoading={aiLoading}
      aiRegenerating={aiRegenerating}
      displayProgress={displayProgress}
      storeShowNarrative={storeShowNarrative}
      setShowNarrative={setShowNarrative}
      runNarrativeLayer={runNarrativeLayer}
      suppressNarrativeCta={suppressNarrativeCta}
    />
  );

  // Entity-link context for the whole dossier: the id->entity index + the
  // navigator a link click drives (tab switch + focus + scroll). Hoisted here
  // because this component owns the active settlement and the tab state. All
  // renderable tabs are passed (not the group-filtered `tabs`) so a link can
  // reach any tab across group boundaries; setActiveTab re-derives the group.
  const entityNav = useDossierEntityNav(activeSettlement, setActiveTab, allTabs, { playerView, publicDossier, cameBack: !!cameBackTo || !!past }); const [focusAtOpening] = useState(focusedEntity);
  // THE NEWS ADDRESS LAW, realm-wide (owner 2026-07-22). The dossier's own
  // Chronicle names entities that may live in OTHER settlements (cross-settlement
  // world-pulse refs). This provides the realm entity web + cross-settlement
  // navigator to the Chronicle tab so a subject renders as its full linked
  // address chain — same resolver the Realm Inspector uses (one resolver, both
  // surfaces). A same-settlement subject lands via the CROSS-SETTLEMENT FOCUS
  // effect below without leaving the dossier.
  const realmNav = useRealmEntityNav();

  // CROSS-SETTLEMENT FOCUS (INSPECTOR-ADDRESS-WEB, owner 2026-07-22): land a Realm
  // Inspector link on the right tab + card once this dossier mounts. Extracted to
  // a hook (keeps this file under its line ceiling); see useCrossSettlementFocus.
  useCrossSettlementFocus({ focusedEntity: session ? focusedEntity : null, index: entityNav.index, allTabs, saveId, activeTab, setActiveTab: (id, via) => setActiveTab(id, via, focusedEntity === focusAtOpening), held: cameBackTo ? focusAtOpening : null }); // N-55: a reader's page opens on its own choice and the reader's

  // Deferred null check (see comment near the top of this component).
  // All hooks are now committed; safe to early-exit.
  if (earlyExitOnNoSettlement) return null; const pageIds = allTabs.map(t => t.id); const narrationBanner = <DossierNarrativeBanner showNarrative={showNarrative || !!sample.parts} aiSettlement={sample.parts ?? aiSettlement} publicDossier={publicDossier} rawSettlement={rawSettlement} selectedTab={selectedTab} aiRegenerating={aiRegenerating} sample={!!sample.parts} />;
  // Lightweight skeleton matching a tab's rough shape (a heading bar
  // + a few content bars) so a slow first-paint of a heavy lazy tab
  // reads as structured content arriving, not a stall. (B2.)
  const opening = (
    <div aria-busy="true" aria-label={`Opening ${allTabs.find(t => t.id === selectedTab)?.label || ''}…`} style={{ minHeight: 300, boxSizing: 'border-box', padding: SP.lg, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
    <div style={{ height: 18, width: '40%', background: swatch['#E8DCC8'] }} />
    <div style={{ height: 10, width: '90%', background: swatch['#EDE3CC'] }} />
    <div style={{ height: 10, width: '75%', background: swatch['#EDE3CC'] }} />
    <div style={{ height: 10, width: '82%', background: swatch['#EDE3CC'] }} />
  </div>
  );
  if (past?.bare) return <BarePage links={entityNav} realm={realmNav} voices={voicesAudience} page={activeTab} pages={pageIds} seed={rawSettlement._seed}>{narrationBanner}{renderTab()}</BarePage>;

  return (
    <DossierEntityContext.Provider value={entityNav}><TellingContext.Provider value={tellSample}><ReaderRulesContext.Provider value={rules}>
     <RealmEntityContext.Provider value={realmNav}>
      {/* The "How this was simulated" metadata lives behind the SimulationDrawer
          trigger in the action band below, not as a top-of-page rail — so the
          dossier card itself is the default landing surface and the simulation
          detail is one tap away rather than always-on chrome above the fold. */}
      <div className="dossier-ground lk-dossier-card" ref={handDark} style={{ background: 'var(--dossier-ground-paint, var(--sem-page-bg))', borderStyle: 'solid', borderWidth: 1, borderColor: 'transparent' }}>{/* ONE PAPER: the card's ground is the look's page paper by its token, as the band past it and the panel's ground (T-34 point 5). No line: the edge keeps its pixel unpainted, so the box and the measure hold (longhands: the shorthand would reset the border image); on a settlement's page the paper dissolves past it into the picture (styles/siteWash.css, section 6); its clip, with its fallback, is the class's (organic/dossierRail.css) */}
        {/* THE FRAME'S SWITCH (LOOK FRAME 8, 2026-12-14): the dossier's bar (organic/DossierBar.jsx) stands where the identity
            header and the lifecycle band stood, handed what they were; the hideHeader host (the wizard's draft) mounts none. */}
        {hideHeader ? null : (
          <DossierBar settlement={settlement} stressObj={stressObj} readOnly={readOnly} queueEdit={queueEdit} saveId={saveId}
            allowRename={readOnly && !!saveId && typeof onRenameSettlement === 'function'} onRenameSettlement={onRenameSettlement}
            playerView={playerView} stage={lifecycleStage} onBack={() => navigate('settlements')} narrativeEnabled={narrativeEnabled}
            aiSettlement={aiSettlement} aiLoading={aiLoading} aiRegenerating={aiRegenerating} storeShowNarrative={storeShowNarrative} setShowNarrative={setShowNarrative} narrated={narrated} chip={chip} pair={sample.pair && <SampleTextPair pair={sample.pair} />} visit={barVisitLive} word={barWord} updated={barUpdated} created={barCreated} />
        )}<NoticeHead />{session && <NotesLeaveGuard saveId={saveId} away={!!editingAddress} open={setActiveTab} />}{/* the site's notices, at the head of this paper (POP-UPS 6, unit (7); components/SiteNotices.jsx) */} {editingAddress ? <Suspense fallback={null}>{/* THE EDITING PAGE INSIDE THE BOOKMARK (EDIT TABS 6, unit (a)): its Save and Cancel are the bookmark's actions */}<DossierRail name={allTabs.find(t => t.id === selectedTab)?.label || ''} settlement={settlement} {...(rail || {})} draft={draft}><EditingPage address={editingAddress} saveId={saveId} /></DossierRail></Suspense> : (<>{/* THE WASH (EDIT KIT 2, K5): while a part is open on the editing page, the name bar above stays and the page stands in place of all below; inert but on the maker's own page (G-P1) */}
        {/* "HOW IT WAS MADE" LEAVES THE SHARED PAGES (M-ACT (2), the owner's words of 19:48 UTC on 2026-12-20, "And remove how it
            was made"; POP-UPS 3): the read-only public dossier mounts no band of it. dossier/PublicSimulationBand.jsx stays, undrawn. */}
        {/* P121 — Single chrome band below the header — collapses the old violet
            narrative-layer strip + owner/visitor actions strip into one calm row
            (see DossierActionBand). Skipped in readOnly (public viewer), where
            the narrative toggle lives in the header instead. Folding OUR
            narrativeLayerStrip killswitch into suppressNarrativePitch keeps the
            flag as the soak switch (off ⇒ plain utility row; the header keeps the
            narrative buttons via the untouched DossierHeaderRow prop). */}
        {!readOnly && (
          <DossierActionBand
            narrativeEnabled={narrativeEnabled}
            // Owner order (2026-07-21): the Narrative Layer pitch band lives ONLY in
            // the library now — never on the wizard DRAFT dossier. The embedded
            // generate-flow (hideHeader) is exactly that draft surface, and it is the
            // only place this band's pitch renders (the readOnly library + public
            // views never mount the band). Suppressing the pitch here makes the
            // embedded band collapse to null (DossierActionBand returns null when
            // embedded && !showNarrativePitch), removing the band from the draft.
            suppressNarrativePitch={welcomeCardVisible || !flag('narrativeLayerStrip') || hideHeader}
            narrativeButtons={renderNarrativeButtons()}
            settlement={settlement}
            saveId={saveId}
            liveSaveEntry={liveSaveEntry}
            embedded={hideHeader}
          />
        )}
        {barVisit?.line && <div className="lk-db__said">{barVisit.line}</div>}
        {/* P104 — Welcome credit gift card. Self-gates inside; shown to
            signed-in users on their first saved dossier when their ledger
            still has an available welcome grant. */}
        {!readOnly && (
          <Suspense fallback={null}>
            <WelcomeCreditCard saveId={saveId} onVisibilityChange={handleWelcomeCardVisibility} />
          </Suspense>
        )}
        {/* P106 / E-2 — Pending changes bar + cascade preview. Self-gates
            inside; renders nothing when no edits are queued. */}
        {!workbenchOpen() && session && (
          <Suspense fallback={null}><PendingChangesBar /></Suspense>
        )}
        {/* The dossier search (X-19b; its placeholder holds the row while the chunk loads), then the index of tabs (LOOK CHROME 1). */}
        {!addingKind && <Suspense fallback={<div aria-hidden="true" data-search-place="" style={{ minHeight: '2.8rem' }} />}><DossierSearchBar query={searchQuery} onQueryChange={setSearchQuery} settlement={activeSettlement} tabs={allTabs} publicDossier={publicDossier} playerView={playerView} onOpenTab={setActiveTab} /></Suspense>}
        {!addingKind && <DossierTabStrip visibleGroupEntries={visibleGroupEntries} selectedGroup={selectedGroup} handleGroupClick={handleGroupClick}
          tabs={tabs} selectedTab={selectedTab} setActiveTab={setActiveTab} />}
        {/* Content — dimmed overlay during regenerate so the user sees "something is changing" */}
        <div style={{ position: 'relative', background: 'var(--dossier-ground-paint, var(--sem-page-bg))' }}>
          {/* ── Banners above tab content ────────────────────────────────────────
              Banner targeting:
                • Thesis (identity-level prose) lives only on Summary & Overview —
                  the high-altitude reads.
                • Per-tab notes (`narrativeNotes[selectedTab]`) replace the thesis
                  on every functional tab so each tab gets a contextual lens
                  instead of re-reading the same identity statement.
                • Daily Life, DM Compass, and Neighbours/Relationships carry
                  their own AI prose inside the tab — no banner.
              The partial-failure notice was lifted out of the thesis block so it
              surfaces on every tab (it's a session-level concern, not an
              identity-banner concern). */}
          {narrationBanner}
          {/* Session-level notices cluster — AI error (with a credits-recovery
              CTA), partial-refinement, verifier findings, and the regenerate
              delta — grouped as ONE spacing-grouped column. Self-gates to nothing
              when no notice is present so it never paints an empty band above the
              hero content. (B1.) */}
          {session && <DossierSessionNotices /* N-16 point 4 (a): a reader's page draws no session of the store's */
            showNarrative={showNarrative}
            aiError={aiError}
            aiErrorIsCredits={aiErrorIsCredits}
            openCreditsMoment={openCreditsMoment}
            partialFailure={storeAiPartialFailure}
            violations={storeAiViolations}
            onDismissViolations={clearAiViolations}
            regenDelta={storeLastRegenerationDelta}
            onDismissRegenDelta={clearLastRegenerationDelta} settlement={rawSettlement} narrated={aiLoading ? null : aiSettlement}
          />}
          {/* ROW 476: on a desk the bookmark's own line says how the narration goes; at a phone's width, where that line stands inside the
              closed menu "Actions", one line of plain text at the head of the page says it (a first narration's too) */}
          {phone && (aiRegenerating || (aiLoading && session)) && (
            <p role="status" data-narration-line="" style={{ margin: 0, padding: `${SP.sm}px ${SP.lg}px 0`, fontFamily: "'Lora', 'Crimson Text', Georgia, serif", fontSize: 'var(--oc-type-body)', lineHeight: 1.55, color: 'var(--oc-ink-body)' }}>
              {displayProgress || 'Narrating\u2026'}
            </p>
          )}
          {/* THE RAIL (organic/DossierRail.jsx) round the tab's page: its sections and, on the owner's page, the actions; on a made
              draft's page (Create hands `draft`) the draft's own three controls (DRAFT ACTIONS 1). */}
          <DossierRail name={allTabs.find(t => t.id === selectedTab)?.label || ''} settlement={settlement} {...(rail || {})}
            {...(rail?.visit ? { visit: { ...rail.visit, few: communityTabs.some((c) => c.id === selectedTab) } } : null)} draft={draft} aiLoading={aiLoading}
            aiRegenerating={aiRegenerating} displayProgress={displayProgress} onPages={searchQuery ? () => setSearchQuery('') : null} narrativeEnabled={narrativeEnabled} isConfigured={isConfigured} getCost={getCost} own={!!addingKind} marks={!addingKind && MARKED_PAGES.includes(selectedTab)} adding={addingKind || phone ? null : addingActOf(selectedTab, crisisMarkShown ? townDoor : null)}>
          <Suspense
            fallback={opening}
          >
            {/* Resilience: the active tab renders live, malformed-by-construction
                simulation data (forks, imports, regen drift). A throw in any one
                tab must degrade to a recoverable fallback INSIDE the dossier card,
                not propagate to the root boundary and blank the whole app. The
                resetKeys are the selected tab + settlement so switching either
                auto-recovers. (B2.) */}
            <FeatureErrorBoundary label="OutputContainer.tab" seed={rawSettlement._seed ?? null}
              kind={addingKind ? `dossier.change_page.${townPageCode(addingKind)}` : searchQuery.trim() ? 'dossier.search' : `dossier.page.${pageCode(selectedTab)}`}
              fallbackTitle={t('errors.dossierSection')} onBreak={pageBroke} resetKeys={[selectedTab, readSessionSubject, addingKind]}>
              {/* Completes the WAI-ARIA tabs relationship the strip begins: each
                  tab carries aria-controls={'sf-panel-' + id}; this panel answers
                  with the matching id + aria-labelledby, and tabIndex={0} lets a
                  keyboard user enter and scroll the panel content. (A3.) */}
              <div
                role="tabpanel"
                id={'sf-panel-' + selectedTab}
                aria-labelledby={'sf-tab-' + selectedTab}
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WAI-ARIA tabs pattern: a tabpanel is an intentional focus stop so keyboard users can reach and scroll the panel after the tablist; tabIndex=0 is the spec-mandated affordance here
                tabIndex={0}
                style={{ opacity: aiRegenerating ? 0.6 : 1, transition: 'opacity 0.2s' }}
              >
                <VoicesAudience value={voicesAudience}>
                {addingKind ? <TownAddingPage kind={addingKind} saveId={saveId} onClose={() => screens.back(activeTab)} /> : <TownPagesOpen.Provider value={townDoor}>{searchQuery.trim() ? (
                  <DossierSearchResults settlement={activeSettlement} query={searchQuery} tabs={allTabs} publicDossier={publicDossier} playerView={playerView}
                    npcProps={{ canAuthorNpc: npcAuthoringAllowed }} onOpenTab={setActiveTab}>{renderTab()}</DossierSearchResults>
                ) : sample.waiting ? opening : renderTab()}</TownPagesOpen.Provider>}
                </VoicesAudience>{past ? <PageDrawn page={selectedTab} pages={pageIds} /> : !sample.waiting && <PageTimed page={selectedTab} />}
              </div>
            </FeatureErrorBoundary>
          </Suspense>
          </DossierRail>
          {/* The dossier foot's house seal + counterseal (HouseColophon) was
              removed from the dossier surface per owner order (2026-07-21): the
              identity mark and its motto caption no longer close the on-screen
              dossier. The seal still renders on the brand surfaces (About) and the
              PDF export cover — those are untouched (HouseColophon remains used by
              components/organic/samples/DossierSample + howto/AboutManifesto). */}
          <style>{'@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'}</style>
        </div></>)}
      </div>
      <SettlementWorkbenchMount enabled={workbenchOpen() && session}
        readOnly={readOnly && (!mapCanEdit || !npcAuthoringAllowed)} />
      {/* P142 / D-6 — Table View overlay. Rendered as a sibling of the dossier
          card so it takes over the full viewport. Gated on flag + the
          tableViewOpen pref so the lazy chunk only loads when actually opened. CURES AFTER 1 (A): held off the page,
          whatever the store holds, while the session view's switch (config/sessionView.js) is false. */}
      {SESSION_VIEW_SHOWN && !past && flag('tableView') && tableViewOpen && (
        <Suspense fallback={null}>
          <TableView
            settlement={activeSettlement} audience={publicDossier || playerView ? 'reader' : 'owner'}
            onClose={() => setUserPref && setUserPref('tableViewOpen', false)}
          />
        </Suspense>
      )}
      <DossierAiConfirms
        pendingAiAction={pendingAiAction} onConfirmContext={confirmGuidedAiAction} onCancelContext={() => setPendingAiAction(null)}
        pendingRegenerate={pendingRegenerate} onConfirmRegenerate={confirmRegenerate} onCancelRegenerate={() => setPendingRegenerate(false)}
        regenerateBody={`This replaces the current narrative${isConfigured ? `, for ${getCost('narrative')} credits` : ''}.`}
      />
     </RealmEntityContext.Provider>
    </ReaderRulesContext.Provider></TellingContext.Provider></DossierEntityContext.Provider>
  );
}
import { withHistoryShown } from '../domain/display/historyShown.js'; // the history's stored lines as every page prints them; at the end of the file, so no cited line moves
import { keepAsTyped, letPageGo } from '../domain/display/townPrinted.js'; import { screenHere } from '../hooks/useScreenSteps.js'; import { useDossierScreens } from './dossier/useDossierScreens.js'; import useTownPlace from '../hooks/useTownPlace.js'; import useStaysOpen from '../hooks/useStaysOpen.js'; import { useStandsOnCreate, useSavedOnCreateId } from './settlementDetail/savedPlace.js'; import { isOut, onOut, outWhile } from '../store/saveUnderWay.js'; import { carried, carry, carrying, useCarriedState } from './dossier/carriedOver.js'; // at the end of the file, so no cited line moves
import { useSampleWords, TellingContext } from './dossier/useSampleWords.js'; import SampleTextPair from './dossier/SampleTextPair.jsx'; // SAMPLE WORDS; at the end of the file, so no cited line moves
import { leadingCrisisOf } from '../domain/display/crisesShown.js';
import { FromBeforeContext, ReaderRulesContext } from './new/readerRules.js'; import { readerHasTab } from './dossier/readerTabs.js'; import { isReadersCopy } from '../domain/display/readersCopyMark.js'; // what only the GM sees; at the end of the file, so no cited line moves
import { withVeilMarksOf } from '../domain/display/galleryVeil.js'; // what a page prints of a served record keeps that record's marks
import { withPeopleShown } from '../domain/people/linesThatFit.js'; // the people's stored lines as every page prints them; at the end of the file, so no cited line moves

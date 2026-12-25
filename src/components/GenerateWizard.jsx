/**
 * GenerateWizard.jsx — Step-by-step settlement creation wizard.
 *
 * Replaces the old GenerateView with three modes:
 *   Quick    — minimal config, one-click generation
 *   Advanced — full config (one step at a time, not all at once)
 *   Custom   — full workshop for manual entry (premium)
 *
 * Each step shows only its own content, with contextual help in the
 * sidebar/footer drawn from the Compendium and How to Use content.
 * Steps are navigated with Next/Back, not all visible simultaneously.
 *
 * Reads all state from the Zustand store — zero props.
 */
import '../styles/organicMotion.css';
import { useCallback, useState, useRef, useEffect, useLayoutEffect, useSyncExternalStore, Suspense } from 'react'; import { lazyAgain as lazy } from '../lib/lazyAgain.js';
import { leaveGuardNow } from '../hooks/useRoute.js';
import { useStore } from '../store/index.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { track, EVENTS } from '../lib/analytics.js';
// UX overhaul Phase 6 — the Create fork (Basic/Advanced ModeSelector + the linear
// step wizard) collapses into ONE layered ConfigurationPanel. The old per-step
// panels (Institutions/Services/Trade) are absorbed into its Deep-constraints
// collapsibles, each keeping its wizard step id so funnel analytics still fire.
import LayeredConfigurationPanel from './generate/LayeredConfigurationPanel.jsx';
import WizardCloseout from './generate/WizardCloseout.jsx';
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-create.css';
import '../styles/createForms.css';
import { INK, MUTED, BORDER, CARD, sans, serif_, SP, FS, CHROME, HEADER_H } from './theme.js'; import { DOSSIER_MAX } from './dossier/dossierMax.js';
import { t } from '../copy/index.js';
import RefusalNotice from './primitives/RefusalNotice.jsx';
import { raisedHere, REFUSAL_REASONS, REFUSAL_SURFACES } from '../lib/refusalReasons.js';
import LeaveQuestion from './generate/LeaveQuestion.jsx';
import { useLeavingCreate } from './generate/useLeavingCreate.js';
import { FORGE_FROM_BAR } from '../lib/forgeFromBar.js';
import { useScreenSteps, backToFirstScreen } from '../hooks/useScreenSteps.js';
import Button from './primitives/Button.jsx';
import { ChangeModeBar } from './generate/ChangeModeBar.jsx';
import { ModeSelector } from './generate/ModeSelector.jsx';
import { WizardEmptyState } from './generate/WizardEmptyState.jsx';
import FoundingWorldsCards from './generate/FoundingWorldsCards.jsx';
import InterruptedSaveNote from './generate/InterruptedSaveNote.jsx';
import { WizardLoadedBanners } from './generate/WizardLoadedBanners.jsx';
import { WizardOutputToolbar } from './generate/WizardOutputToolbar.jsx';
import { ClerkNote, ClerkNoteStrong } from './generate/ClerkNote.jsx';
import { readDraft, clearDraft } from '../lib/pendingSaveDraft.js';
import { takeForgeAtOnce } from '../lib/forgeAtOnce.js';
import { SIZE_LABEL } from '../config/tierFacts.js';
import { heldDrawnName } from './generate/drawnName.js';
import { isOut, onOut } from '../store/saveUnderWay.js';
import { holdsEvictedSave } from '../store/evictedSaveMemory.js';
import { useSavedOnCreate } from './generate/useSavedOnCreate.js';

// Lazy-load OutputContainer — 457 kB chunk deferred until settlement is generated
import { OutputContainer } from './dossier/outputContainerLazy.js'; import WholeDossier from './dossier/WholeDossier.jsx';
// P100 — pipeline reveal overlay (tiny, but stays lazy so non-generating
// surfaces don't pay for the playback animator).
const PipelineReveal = lazy(() => import('./generate/PipelineReveal.jsx'));
// (The above-dossier simulation-receipts panel was deleted outright by owner
// ruling — ODQ §767.2 as amended by §777: post-forge lands on the dossier, head
// at the top, and the simulation record stays one tap away behind the toolbar's
// drawer trigger, which already carries the duty.)
// (The "What a new roll keeps" world-lock section that sat below the draft dossier was
// removed by owner order 2026-09-17: "Remove the entire section that says what a new roll
// keeps and any button associated with that." Its lazy LockControls import went with it.)

// ── Step definitions ─────────────────────────────────────────────────────────
// The linear step wizard collapsed into LayeredConfigurationPanel (UX overhaul
// Phase 6); the step ids (config / institutions / services / trade) now live on
// its Deep-constraints collapsibles, which fire wizard_step_viewed as they open.

// duration → coarse dwell band (taxonomy §Banding vocabularies). Derived
// inline so the analytics prop stays coarse (no raw millisecond values).
const dwellBand = (ms) => {
  if (ms < 5000) return 'lt_5s';
  if (ms < 15000) return '5_15s';
  if (ms < 60000) return '15_60s';
  if (ms < 300000) return '1_5m';
  if (ms < 1800000) return '5_30m';
  return 'gt_30m';
};

// ── Main wizard component ────────────────────────────────────────────────────

export default function GenerateWizard({ isMobile, onSignIn, onNavigate }) {
  // Store state
  const settlement    = useStore(s => s.settlement);
  const activeSaveId  = useStore(s => s.activeSaveId);
  // (No `config` subscription: the retired coach effect was its only reader, and
  // the analytics payload takes config off a fresh useStore.getState() snapshot
  // in handleGenerate. Nothing this component RENDERS depends on config.)
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) Builder mode is not drawn; the pick of a size and the one button stay
  const wizardMode    = useStore(s => (phone ? null : s.wizardMode));
  const loadedFromSave = useStore(s => s.loadedFromSave);
  const importedNeighbour = useStore(s => s.importedNeighbour);
  const canSave       = useStore(s => s.canSave());
  const authTier      = useStore(s => s.auth.tier);
  const _authRole      = useStore(s => s.auth.role);
  const _aiSettlement  = useStore(s => s.aiSettlement);

  // Store actions
  const generate        = useStore(s => s.generateSettlement);
  const setWizardStep   = useStore(s => s.setWizardStep);
  const setWizardMode   = useStore(s => s.setWizardMode);
  const clearLoadedFromSave = useStore(s => s.clearLoadedFromSave);
  const clearNeighbour  = useStore(s => s.clearNeighbour);
  const setSettlement   = useStore(s => s.setSettlement);

  // P100 / X-1 — Pipeline reveal state. When `pipelineRevealActive` is
  // true, the dossier is hidden behind the reveal overlay. Once the
  // overlay's playback completes it calls dismissPipelineReveal and the
  // dossier appears.
  const pipelineRevealActive = useStore(s => s.pipelineRevealActive);
  const dismissPipelineReveal = useStore(s => s.dismissPipelineReveal);

  // Local state for back navigation
  const [showOutput, setShowOutput] = useState(true);
  const [generateError, setGenerateError] = useState(null);
  // The lane's recorded reason for the last refusal (store/settlementGenerateAction.js).
  const lastRefusal = useStore(s => s.lastRefusal);
  const [generating, setGenerating] = useState(false);
  // State disables the visible controls; the ref closes the same-tick window
  // before React can render that disabled state.
  const generatingRef = useRef(false);
  // Recoverable unsaved dossier. If a save stalled and the user reloaded to
  // recover, the generated settlement is gone from the store (never persisted)
  // but a draft survives in localStorage. Read once at init; the restore banner
  // only renders in the empty state (no settlement), so no mount effect is needed.
  // It is its owner's alone, and while the save is still out it was not interrupted: read again as either changes.
  const readerId = useStore(s => s.auth.user?.id ?? null);
  const saveOut = useSyncExternalStore(onOut, () => isOut('save'), () => false);
  const restorableFor = `${readerId}|${saveOut}`;
  const [restorable, setRestorable] = useState(() => ({ of: restorableFor, draft: saveOut ? null : readDraft(readerId) }));
  if (restorable.of !== restorableFor) setRestorable({ of: restorableFor, draft: saveOut ? null : readDraft(readerId) });
  const restorableDraft = restorable.draft;
  const setRestorableDraft = useCallback((draft) => setRestorable((was) => ({ ...was, draft })), []);
  // THE HOME PAGE'S ONE PRESS (the owner, 2026-12-21): the intent is taken once, on arrival, whatever the page then shows, so it
  // is spent by this one visit; the hero answers it by calling its own forge, unless a kept draft stands here.
  const [forgeAtOnce, setForgeAtOnce] = useState(false);
  const forgeIntentTaken = useRef(false);
  useEffect(() => {
    if (forgeIntentTaken.current) return;
    forgeIntentTaken.current = true;
    if (takeForgeAtOnce()) setForgeAtOnce(true);
  }, []);

  // ── Analytics: wizard-funnel session bookkeeping ─────────────────────────
  // Plain refs so they never trigger renders. `generatedThisSession` flips only
  // after Generate resolves with a settlement, suppressing wizard_abandoned.
  // `visitedSteps` accumulates the distinct step ids seen; `wizardMountAt`
  // anchors the dwell band for abandonment. All fire-and-forget, additive.
  const generatedThisSession = useRef(false);
  const visitedSteps = useRef(new Set());
  // Stamped in the mount effect below (not during render — Date.now() is
  // impure) so the dwell band in wizard_abandoned measures from first mount.
  const wizardMountAt = useRef(0);
  const lastViewedStep = useRef(null);

  // SAVED, AND FROM THEN ON THE SAVED SETTLEMENT'S OWN PAGE (SAVED ON CREATE, 2026-12-25; generate/useSavedOnCreate.js says when)
  const saved = useSavedOnCreate({ busy: generating || pipelineRevealActive });
  // signed out from another device, a saved town keeps its save's memory and is not lost (store/evictedSaveMemory.js)
  const isSaved = activeSaveId != null || saved.id !== null || holdsEvictedSave();
  // THE WAYS OUT OF A TOWN (generate/useLeavingCreate.js): a press is asked, the browser's Back is not, and what is not saved is gone
  const stands = !!settlement || saved.id !== null;
  const [formBack, setFormBack] = useState('');
  const { asking, ask, putQuestionAway, discard, putTownAway } = useLeavingCreate({ stands, unsaved: !!settlement && !isSaved, mode: wizardMode || '', onForm: setFormBack });
  // a new load of the tab forgets the form's mode; its history does not, and where it led back to the form, the form stands once the session is known
  const authLoading = useStore(s => s.auth.loading);
  useEffect(() => {
    if (!formBack || authLoading) return;
    if (!settlement && !phone && authTier !== 'anon') setWizardMode(formBack);
    setFormBack('');
  }, [formBack, authLoading, settlement, phone, authTier, setWizardMode]);
  // the home page's one press is spent once a town stands, so that Back to the forge page forges nothing by itself
  if (forgeAtOnce && settlement) setForgeAtOnce(false);

  // Sync showOutput when a new settlement is generated.
  const prevSettlementRef = useRef(null);
  useEffect(() => {
    if (settlement && settlement !== prevSettlementRef.current) {
      setShowOutput(true);
      prevSettlementRef.current = settlement;
    }
  }, [settlement]);

  // Analytics: the linear step wizard collapsed into the layered Create panel
  // (UX overhaul Phase 6). LayeredConfigurationPanel now fires wizard_step_viewed
  // for each section (config / institutions / services / trade) as it is opened —
  // it is the SOLE emitter, so no competing per-step fire lives here. Here we seed
  // the abandonment session with the always-mounted `config` step so
  // wizard_abandoned still reports a meaningful last step when the user leaves
  // without generating.
  useEffect(() => {
    if (settlement) return;
    visitedSteps.current.add('config');
    if (lastViewedStep.current == null) lastViewedStep.current = 'config';
  }, [settlement]);

  // Analytics: wizard_abandoned. Fires once on pagehide OR unmount when the
  // user left the wizard without generating this session. Mount-only effect
  // (refs hold the live session state) so it registers/cleans the listener
  // exactly once. Self-deduped via `fired` so pagehide-then-unmount can't
  // double-count. Additive + fire-and-forget.
  useEffect(() => {
    wizardMountAt.current = Date.now();
    let fired = false;
    const emitAbandon = () => {
      if (fired) return;
      if (generatedThisSession.current) return;
      // Nothing meaningful to report if the wizard was never really entered.
      if (visitedSteps.current.size === 0 && lastViewedStep.current == null) return;
      fired = true;
      try {
        track(EVENTS.WIZARD_ABANDONED, {
          last_step_id: lastViewedStep.current || 'closeout',
          steps_visited_count: visitedSteps.current.size,
          dwell_ms_band: dwellBand(Date.now() - wizardMountAt.current),
        });
      } catch { /* analytics must never throw */ }
    };
    const onPageHide = () => emitAbandon();
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', onPageHide);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('pagehide', onPageHide);
      }
      emitAbandon();
    };
  }, []);

  const handleGenerate = useCallback(async () => {
    // ⛔ THE CAP PRE-FLIGHT IS GONE FROM HERE (ODQ §934.24(c)). It was one of FOUR
    // hand-rolled copies of the same check across four surfaces, and it opened the
    // auth modal without ever saying WHY the reader was being asked to sign in. The
    // gate has always been enforced in the generation lane; the lane now records the
    // reason too, and the notice below renders it with 'Sign in' as its door.
    if (generatingRef.current) return;
    generatingRef.current = true;
    setGenerating(true);
    setGenerateError(null);
    // Analytics (additive, fire-and-forget): generation_started. Read coarse
    // config enums + toggle counts from a fresh store snapshot so we never
    // add a render-triggering subscription.
    try {
      const st = useStore.getState();
      const cfg = st.config || {};
      const inst = st.institutionToggles || {};
      let forced = 0, excluded = 0;
      for (const v of Object.values(inst)) {
        if (v?.require) forced++;
        if (v?.forceExclude) excluded++;
      }
      track(EVENTS.GENERATION_STARTED, {
        mode: st.wizardMode || 'basic',
        tier: cfg.settType,
        culture: cfg.culture,
        trade_route_access: cfg.tradeRouteAccess,
        monster_threat: cfg.monsterThreat,
        magic_exists: !!cfg.magicExists,
        forced_institution_count: forced,
        excluded_institution_count: excluded,
        has_trade_overrides: Object.keys(st.goodsToggles || {}).length > 0,
      });
    } catch { /* analytics must never affect generation */ }
    try {
      // `at` names WHERE the reader clicked (REVIEW-P F12): one store record was
      // painted by every mount on the page, so one refusal was announced twice. The
      // gate stamps this key; only this surface says what it raised.
      const generated = await generate(undefined, { at: REFUSAL_SURFACES.GENERATE_WIZARD, ...(wizardMode ? { form: true } : {}),
        // the name in the form's line, while the form is on the screen (a made town forged again takes a new one, as before)
        ...(wizardMode && !settlement && heldDrawnName() ? { formName: heldDrawnName() } : {}) });
      // ⛔ A REFUSAL IS NOT AN ERROR, AND TURNING ONE INTO AN ERROR IS HOW THE REASON
      // WAS LOST. This used to throw on a null, which landed the reader on the generic
      // "we couldn't generate" line for what was actually a known, explainable gate —
      // the daily cap, or a size above the account's ceiling. The lane has recorded
      // which; RefusalNotice below says it.
      if (!generated) return;
      generatedThisSession.current = true;
      clearLoadedFromSave();
      setShowOutput(true); // show output after generation
    } catch (e) {
      console.error('GENERATE ERROR:', e);
      setGenerateError(t('errors.generateFail'));
    } finally {
      generatingRef.current = false;
      setGenerating(false);
    }
    // `authTier`/`onSignIn` left the dependency list with the cap pre-flight: the
    // gate is the lane's now, and onSignIn is read in the render as the notice's door.
  }, [generate, clearLoadedFromSave, wizardMode, settlement]);

  /**
   * Leave the town for a screen of Create itself. `back` is the form it was forged from (its choices stand in the store); `new` is the
   * forge page; a mode id (P39: the "Forge a new settlement" picker) is the form in that mode. A town not saved is asked about first
   * (requestExit), signed in or out.
   */
  const doExit = useCallback((kind) => {
    // the draft's tabs leave the browser's history with the draft, so that Back never walks the tabs of a town that is gone
    backToFirstScreen(kind === 'back' ? ['dossier'] : ['dossier', 'create'], () => {
      putTownAway();
      setShowOutput(false);
      if (kind !== 'back') {
        setWizardMode(kind === 'new' ? null : kind);   // 'new' → Create landing; a mode → that mode
        setWizardStep(0);
      }
    });
  }, [putTownAway, setWizardMode, setWizardStep]);

  // BACK GOES BACK ONE SCREEN (the owner's order of 2026-12-23; hooks/useScreenSteps.js): the first screen and the form's two
  // modes share Forge's address, and a mode picked is a screen of its own. While a made town stands, its tabs are the screens.
  const { go: goToScreen } = useScreenSteps('create', {
    at: wizardMode || '',
    live: !settlement,
    kept: false, // the mode is the store's: a page come back to stands in the mode it was left in, one loaded again at the first screen
    show: (mode) => {
      if (mode && (phone || authTier === 'anon')) return false; // no form is offered there
      setWizardMode(mode || null);
      return true;
    },
  });
  const pickMode = useCallback((mode) => goToScreen(mode || ''), [goToScreen]);

  const requestExit = useCallback((kind) => {
    if (settlement && !isSaved) ask(() => doExit(kind));
    else doExit(kind);
  }, [settlement, isSaved, ask, doExit]);

  const leaveQuestion = settlement && asking
    ? <LeaveQuestion name={settlement.name} turn={asking.turn} overFilm={pipelineRevealActive} onDiscard={discard} onAway={putQuestionAway} />
    : null;

  // THE SITE BAR'S FORGE ON A MADE TOWN (M-ACT (3)): Start over's road, its question first wherever an unsaved town would be
  // lost, signed in or out (the visitor's one forge a day is lost too); a saved town leaves at once. Elsewhere nothing changes.
  useEffect(() => {
    const onBar = (/** @type {Event} */ e) => {
      if (!settlement || !showOutput) return;
      if (!isSaved) { e.preventDefault(); ask(() => doExit('new')); return; }
      // on the saved settlement's own page, what is written there and not saved asks its own question first, as it does in the Library
      const guard = leaveGuardNow();
      if (guard && guard(() => doExit('new')) === false) { e.preventDefault(); return; }
      doExit('new');
    };
    window.addEventListener(FORGE_FROM_BAR, onBar);
    return () => window.removeEventListener(FORGE_FROM_BAR, onBar);
  }, [settlement, showOutput, isSaved, ask, doExit]);

  /** Back — one step, to the config you generated from (choices intact). */
  const handleBack = useCallback(() => requestExit('back'), [requestExit]);

  /** New — start fresh from the Create landing. */
  const handleNewSettlement = useCallback(() => requestExit('new'), [requestExit]);

  // ── Scroll-padding so the pinned chrome never hides a dossier control ──
  // While the dossier is on screen, two stacked sticky bars pin to the top of
  // the window scroller: the app header and the WizardOutputToolbar (pinned at
  // the header's height on mobile so the two STACK). A focus move or anchored
  // scroll into a dossier section would otherwise land the target flush under
  // that chrome, hiding the very control the user jumped to. scroll-padding-top
  // on the document element (the real scroller) reserves the chrome's height so
  // those scrolls stop just below it. Scoped to the visible-dossier window and
  // fully reverted on teardown so other views keep the default behaviour. (B4b.)
  const dossierVisible = !!settlement && showOutput && !pipelineRevealActive && saved.stands === 'draft';

  // A TOWN OPENS AT THE VERY TOP OF ITS OVERVIEW (the owner, 2026-12-25), wherever the press that forged it, or opened a sample, stood on
  // the page: the address stays the same, so nothing else would bring the page up. The forging screen is seen from its top as well.
  // The saved settlement's own page takes the draft's place without moving the page (useSavedOnCreate.js), so both are the town.
  const shown = settlement && pipelineRevealActive ? 'forging' : settlement && showOutput ? 'town' : '';
  const stoodRef = useRef(shown);
  useLayoutEffect(() => {
    if (shown && shown !== stoodRef.current) window.scrollTo({ top: 0, behavior: 'instant' });
    stoodRef.current = shown;
  }, [shown]);
  useEffect(() => {
    if (!dossierVisible || typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const prev = root.style.scrollPaddingTop;
    // The header's painted band (HEADER_H) plus the pinned toolbar, and on desktop 22 px of
    // air below it (the old 124 px pad less its 38 px bar and 64 px toolbar).
    const pad = isMobile ? CHROME.toolbarHeight : CHROME.toolbarHeight + 22;
    root.style.scrollPaddingTop = `calc(${HEADER_H} + ${pad}px)`;
    return () => { root.style.scrollPaddingTop = prev; };
  }, [dossierVisible, isMobile]);

  // Restore the recovered dossier into the store. The draft is kept (not cleared)
  // until a save actually lands, so a second stall/reload can recover again.
  const handleRestoreDraft = useCallback(() => {
    if (!restorableDraft?.settlement) return;
    if (typeof setSettlement === 'function') setSettlement(restorableDraft.settlement);
    setShowOutput(true);
    setRestorableDraft(null);
  }, [restorableDraft, setRestorableDraft, setSettlement]);

  const handleDismissDraft = useCallback(() => {
    clearDraft();
    setRestorableDraft(null);
  }, [setRestorableDraft]);

  // (The first-run coach's step tracking lived here until 2026-07-27. It drove
  // two data-onboard-highlight attributes that no CSS rule ever styled, so it
  // rendered nothing; the coach state machine was retired whole and the live
  // first-run teaching belongs to the guidance registry — see the header of
  // src/store/onboardingSlice.js.)

  // THE SAVED SETTLEMENT'S OWN PAGE, in the draft's place: the component the Library opens, drawn bare as the Library draws it
  if (saved.stands === 'page') return <saved.Page key={saved.id} row={saved.row} switched={saved.switched} />;
  if (saved.stands !== 'draft') {
    return saved.stands === 'failed'
      ? <ClerkNote role="alert" rubric={t('generate.notes.errorRubric')}>{t('errors.libraryLoadFail')}</ClerkNote>
      : <div style={{ padding: 40, textAlign: 'center', color: MUTED, fontFamily: sans }}>Opening the settlement…</div>;
  }

  // Empty state: no mode selected yet AND no settlement.
  //
  //   - Anonymous: HomeHero is the only surface. Anon users never see
  //     the Basic/Advanced mode picker — they go from hero → dossier
  //     in one click. Quick/Advanced are gated behind signup because
  //     they expose institution toggles, services, and the full
  //     probability space; selling that complexity to a first-time
  //     visitor would dilute the funnel.
  //   - Signed-in: HomeHero serves as "Welcome back" instant
  //     generation (full size ladder). Below the hero we expose the
  //     Basic/Advanced mode picker as the "want more control?" path.
  const showHomeHero = !wizardMode && !settlement;
  // /create shows the instant-generation hero to everyone. The Basic / Advanced
  // mode cards are gated to signed-in users: anonymous visitors get instant
  // generation (hamlet / village / town) only and must sign in (free) to reach
  // Basic and Advanced. Custom Generate was removed entirely.
  const showModePicker = !wizardMode && !settlement && authTier !== 'anon' && !phone;

  if (!wizardMode && !settlement) {
    return (
      // THE FIRST SCREEN ON THE PAPER (the owner's ruling of 2026-12-09, SITE-PAGE CREATE FIRST 4): the ground lists
      // the page `first` on the wash (src/config/pageBackgrounds.js VIEW_GROUNDS.generate), so the screen is ONE root
      // of the grammar with its working sheet (site-ground STATE, "HOW A PAGE TAKES THE GROUND"), and its three parts
      // stand inside it with no box of their own (`onPaper`): the note, the hero with the two modes, the sample towns.
      // @enforced-by tests/components/createFirstScreen.guards.test.jsx
      <div className="sg">
        <div className="sg-sheet">
          {/* The interrupted-save recovery, in the site grammar; "Restore" in the plain face (one gold action on the
              first screen). generate/InterruptedSaveNote.jsx. */}
          <InterruptedSaveNote draft={restorableDraft} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} onPaper />
          <WizardEmptyState
            showHomeHero={showHomeHero}
            showModePicker={showModePicker}
            setWizardMode={pickMode}
            onSignIn={onSignIn}
            onNavigate={onNavigate}
            isMobile={isMobile}
            forgeAtOnce={forgeAtOnce && !restorableDraft}
            onPaper
          />
          {/* THE SITE'S OWN SAMPLES, offered on the first page: each opens its page in the Gallery. */}
          <FoundingWorldsCards onPaper />
        </div>
      </div>
    );
  }

  // ── ONE layered Create panel (UX overhaul Phase 6) ──────────────────────────
  // The Basic/Advanced fork collapsed: any selected mode, pre-generation, renders
  // the single LayeredConfigurationPanel (Character preset → Foundations →
  // Fine-tune → Deep constraints → Place in Region). Size is NOT gated — free
  // accounts generate up to metropolis. Anonymous users never reach here (the
  // hero generates instantly; the mode picker is signed-in only). This restores
  // master's single-surface config stage (base of record); the linear stepped
  // wizard it replaced was the 0168e287-merge regression.
  if (!settlement) {
    return (
      // ON THE GRAMMAR'S WORKING SHEET (SITE-PAGE CREATE C, 2026-12-08): the form's own column is carried by `.sg` and
      // its `sg-sheet` (site-ground STATE, "HOW A VIEW LISTS ITS PAGES" item 7 (c)); the ground lists `basic` and
      // `advanced` on the wash (src/config/pageBackgrounds.js VIEW_GROUNDS.generate), so the sheet stands on paper.
      // The form's own devices are src/styles/createForms.css. LAYOUT ONLY: every control and handler below is as it was.
      <div className="sg" data-create-form={wizardMode === 'advanced' ? 'advanced' : 'basic'}>
      <div className="sg-sheet">
        {/* Mode switch (Basic ⇄ Advanced) + the null/Create-exit path. The live
            store has no entryPath, so this is setWizardMode as a screen of its own for Back
            (pickMode(null) exits to the Create landing). */}
        <ChangeModeBar mode={wizardMode} onChangeMode={pickMode} />

        <WizardLoadedBanners
          loadedFromSave={loadedFromSave}
          clearLoadedFromSave={clearLoadedFromSave}
          importedNeighbour={importedNeighbour}
          clearNeighbour={clearNeighbour}
        />

        {/* The head: the grammar's h1 and deck (the page's one h1: the app chrome draws none on this view). The only
            saturated-gold mass on this page is the Generate button (P4 one-focal-point). Mode-specific guidance
            rides the deck.
            ⛔ ON PAPER, NEVER BARE ON THE PAINTING (the owner, 2026-11-10: "The section headers for the configuration
            before generating a settlement are hard to read"). The plate that carried the head is gone: the whole
            sheet stands on the wash's paper, which the ground gives this mode's page.
            @enforced-by tests/components/createHeadersOnPlates.test.jsx */}
        <header className="sg-head">
          <h1>{t('generate.introTitle')}</h1>
        </header>

        {/* THE LEAF (C1r-c1 — the FORGE commissioning-desk composition, docs/
            DESIGN_DEEP_CRAFT_PAGES.md: "Advanced unfolds a second leaf"). The
            configuration is a folded leaf that opens from its crease — oc-m-unfold,
            behavior #2 of the sanctioned twelve (design/organic/motion.js). LAYOUT
            ONLY: the SAME LayeredConfigurationPanel + WizardCloseout are re-vehicled
            inside the leaf with ZERO handler changes, and the content is fully in
            the DOM at t=0 (the reveal is presentation over complete content, instant
            under prefers-reduced-motion via the global oc-m- collapse), so the
            behavioral pins — layeredConfigurationPanel + generateWizardFocus — hold
            unchanged. The inner flex column re-supplies the SP.xl gap the two blocks
            had as sibling flex children before the leaf wrapped them. */}
        <div className="oc-m-unfold cr-body">
          <div>
            {/* showPlaceInRegion is a conscious decision (census A3): the
                Place-in-Region layer is a KEEP control that master's base-of-record
                composition renders in Advanced (the panel internally gates it to
                advanced-on-desktop, so Basic never shows it regardless). */}
            <LayeredConfigurationPanel
              mode={wizardMode === 'advanced' ? 'advanced' : 'basic'}
              showPlaceInRegion={wizardMode === 'advanced'}
            />
          </div>

          {/* Pre-commit recap — Advanced only. Basic's "pick and go" needs no
              review step; Advanced, where the user set real constraints, gets a
              "Ready to generate" summary so Generate reads as a confirmation. */}
          {wizardMode === 'advanced' && <WizardCloseout />}
        </div>

        {/* First-generation failures land HERE too (P10). The store re-throws
            before it ever sets `settlement`, so on a failed first roll the
            pre-generate branch re-renders — without this block the click was a
            silent dead-end. Carried by the Deep Craft clerk's-note idiom (no
            tinted wash); the Generate button below is the retry affordance. */}
        {/* A recorded REFUSAL wins over the generic error line: it knows which gate
            refused and can name the door. The two are exclusive so a reader never
            gets a reason and a shrug at the same time. */}
        {raisedHere(lastRefusal, REFUSAL_SURFACES.GENERATE_WIZARD) ? (
          <RefusalNotice
            refusal={lastRefusal}
            // "Sign in" stands only where signing in cures the refusal
            actions={typeof onSignIn === 'function' && (authTier === 'anon' || lastRefusal.reason === REFUSAL_REASONS.ENGINE_SIGNED_OUT_BUSY) ? (
              <Button type="button" variant="primary" size="sm" onClick={onSignIn} style={{ minHeight: 44 }}>
                {t('auth.button.signIn')}
              </Button>
            ) : null}
          />
        ) : generateError && (
          <ClerkNote role="alert" rubric={t('generate.notes.errorRubric')}>
            {generateError}
          </ClerkNote>
        )}

        {/* The single primary CTA on the pre-generate region — styled entirely by
            the Button primitive (no re-skinning gradient/shadow), so it reads as
            the one focal point (P4) with the canonical primary look. */}
        <p className="sg-actions">
          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={generating}
            busy={generating}
          >
            {generating ? 'Forging…' : 'Forge a settlement'}
          </Button>
        </p>
      </div>
      </div>
    );
  }

  // (Custom Generate / the Workshop was removed. Anonymous users never reach a
  // config landing — the hero generates instantly; Basic/Advanced are signed-in
  // only.)

  // ── Post-generation: the dossier view (and the navigated-back recall). ──────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* THE POST-FORGE ORDER (owner ruling, ODQ §767.2 as amended by §777): the
          dossier lands HEAD-FIRST. The above-dossier receipts panel is deleted
          outright (the toolbar's drawer trigger already carries that duty), and
          the world locks that later sat below the dossier were removed outright
          (owner order 2026-09-17). Nothing stands between the forge and the dossier. */}

      {/* Regenerate lives in the sticky toolbar (beside New). The re-roll
          error alert stays here so a failed regenerate surfaces above the
          dossier.
          ⛔ AND A RECORDED REFUSAL SUPPRESSES IT, exactly as on the pre-generate
          branch: a throw leaves BOTH a generateError and a lane-recorded reason,
          and the reason knows which failure it was (a spent allowance, a stale
          build) where the generic line only knows that something went wrong. Two
          alerts for one click is the doubling F12 found on /create. */}
      {settlement && generateError && !lastRefusal && (
        <ClerkNote
          role="alert"
          rubric={t('generate.notes.errorRubric')}
          style={{ marginTop: SP.sm }}
        >
          {generateError}
        </ClerkNote>
      )}

      {/* P100 — pipeline reveal overlay. Renders only when the flag is on,
          a settlement was just generated, and the slice flagged the reveal
          as active. Dismisses itself by calling dismissPipelineReveal()
          when its playback completes. */}
      {pipelineRevealActive && leaveQuestion}
      {pipelineRevealActive && settlement && (
        <Suspense fallback={null}>
          <PipelineReveal onComplete={dismissPipelineReveal} />
        </Suspense>
      )}

      {/* Output + export buttons. Hidden behind the reveal overlay during
          playback so the user's first dossier view is uninterrupted by
          the overlay dismissing on top of it. */}
      {settlement && showOutput && !pipelineRevealActive && (
        <>
          {/* THE SHEET'S PLACE (FIRST SCREEN 4; the chair's T-35 point 4 (b)): the bar, the notice line and the dossier stand in one
              wrapper, which takes the sheet's one place and width beside the bookmarks (`.lk-sheet-place`, the bookmarks' own sheet),
              so the bar and the card line up at every state; the flex column's gap is kept inside it, and the bar keeps its sticky box. */}
          <div className="lk-sheet-place" style={{ '--lk-sheet-cap': DOSSIER_MAX, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* ── Back navigation toolbar ──────────────────────────── */}
          <WizardOutputToolbar
            settlement={settlement}
            isMobile={isMobile}
            maxWidth={DOSSIER_MAX}
          />

          {/* ⛔ THE FOURTH REGENERATE WAS A DEAD CLICK (REVIEW-P F3, ODQ §934.24(c)).
              After the day's allowance (since 2026-12-16 one forge without an account, CURES LOOK 3,
              unit (27) a5) a press of the draft's forge again left the town unchanged, recorded `dailyCap` on the store, and rendered
              NOTHING — no role=alert anywhere on the page, the button still enabled.
              The dossier branch was the one generation surface with no notice at all.
              It is mounted HERE, under the sticky bar that carries the button and
              above the dossier it would have replaced, on the same parchment ground
              the re-roll error line uses; the toolbar's own box is the dark arrow
              band, where a clerk's note (ink on no wash) would not be readable. */}
          <RefusalNotice refusal={raisedHere(lastRefusal, REFUSAL_SURFACES.GENERATE_WIZARD) ? lastRefusal : null} style={{ maxWidth: DOSSIER_MAX, margin: '0 auto', width: '100%' }} />
          {leaveQuestion}

          <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: MUTED, fontFamily: sans }}>Opening the settlement…</div>}>
            {/* P139 — cap the dossier body to the shared page width so it
                doesn't sprawl edge-to-edge on wide screens; the sticky nav
                toolbar above stays full-width.
                THE ARRIVAL (Deep Craft H1): the oc-arrival orchestration lays
                the dossier down as a composed document (organic.css; presentation
                only — content is fully in the DOM at t=0, instant under
                reduced-motion, and it replays on any dossier re-mount, e.g.
                returning via View Settlement — the document is re-delivered). */}
            {/* Flush the dossier to the sticky black toolbar (owner order,
                2026-07-21): the post-generate column uses flex `gap: 16`, which
                left a parchment seam between the toolbar's bottom edge and the
                dossier's top border. A -16 top margin cancels exactly that one
                inter-item gap so the dossier sits flush under the bar, while the
                gap below (dossier → Save row) is preserved. The toolbar keeps its
                own sticky box (it must NOT be wrapped), so the seam is closed from
                the dossier side. Holds on scroll (the sticky bar reserves its flow
                box) and on mobile (the auto-hiding bar keeps its reserved space). */}
            {/* No will-change here: it would frame every fixed layer the dossier opens (organic.css, THE ARRIVAL). */}
            <div className="oc-arrival" style={{ maxWidth: DOSSIER_MAX, margin: '0 auto', marginTop: -16, width: '100%' }}>
              <WholeDossier settlement={settlement}><OutputContainer hideHeader draft={{ settlement, canSave, isMobile, saveId: activeSaveId, onSignIn, onNavigate, handleGenerate, generating, handleNewSettlement, handleBack: wizardMode ? handleBack : undefined }} /></WholeDossier>
            </div>
          </Suspense>
          </div>

          {/* THE SAVE ROW IS GONE (the owner's word of 2026-12-15, T-35 point 2 (c)): the save, the one-time purchase and the
              export are the dossier's bookmarks' actions (organic/DraftActions.jsx), handed what the row was (`draft` above);
              nothing stands under the dossier's card. */}

          {/* Post-generate "what's next" guidance now lives in the app-level
              PostGenCoach (the guidance registry's wizard-postgen host, mounted
              in App.jsx): a fixed, movable corner card on the desktop and an
              in-flow card on phones, so the canonical Save / Export / New
              controls above own this in-flow space uncontested. */}
        </>
      )}

      {/* When settlement exists but user navigated back — show re-view option + mode picker */}
      {settlement && !showOutput && (
        <>
          {/* The last-generated recall, as a clerk's note (green wash retired). */}
          <ClerkNote
            rubric="Last forged"
            actions={
              <Button
                variant="success"
                size="sm"
                onClick={() => setShowOutput(true)}
              >
                Open the draft
              </Button>
            }
          >
            <ClerkNoteStrong>{settlement.name || 'Untitled'}</ClerkNoteStrong>
            {', '}{SIZE_LABEL[settlement.tier] ? SIZE_LABEL[settlement.tier].toLowerCase() : settlement.tier}
          </ClerkNote>

          {/* Mode picker — let the user start fresh in either generation mode.
              Picking a mode here clears the current settlement so the wizard
              re-enters its empty state in the chosen mode. The Regenerate
              button above stays available for "same config, new roll". */}
          <div style={{
            padding: `${SP.lg}px ${SP.lg}px ${SP.md}px`,
            background: CARD,
            border: `1px solid ${BORDER}`,
          }}>
            <div style={{ textAlign: 'center', marginBottom: SP.md }}>
              <div style={{ fontFamily: serif_, fontSize: FS.xl, fontWeight: 700, color: INK, marginBottom: SP.xs }}>
                Forge a new settlement
              </div>
            </div>
            <ModeSelector
              mode={wizardMode}
              onModeChange={requestExit}
            />
          </div>
        </>
      )}

      {/* The unsaved-draft question, shared by New, Back and the mode picker
          above (P39), ASKED IN PLACE (POP-UPS 2, Q1; the owner's order of 13:01 UTC on 2026-12-20, the sign-in the one pop-up):
          over the made town where it is shown, else here under the mode picker. */}
      {settlement && !showOutput && !pipelineRevealActive && leaveQuestion}
    </div>
  );
}

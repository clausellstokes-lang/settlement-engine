import { lazy, Suspense, useContext, useMemo, useState, useRef, useEffect, useLayoutEffect } from 'react'; import { endedAction } from '../../lib/usage.js';
import {FolderOpen, ArrowRight, Unlock, BookMarked, FileText, Flame} from 'lucide-react';

// The type-the-name destruction confirm. Lazy: a Library page that never opens
// the row pays nothing for it (mirrors the frozen-export PDF boundary below).
const DestroySettlementControl = lazy(() => import('./DestroySettlementControl.jsx'));

// AUDIT-2.2 — the paid-rights floor: a lapsed plan can always extract what it
// made. A retention-frozen card keeps a read-only PDF export. Lazy so the jsPDF
// chunk stays out of the Library first paint (mirrors CampaignFolder's export).
const generateSettlementPDF = (...args) =>
  import('../../utils/generateSettlementPDF.js').then(m => m.generateSettlementPDF(...args));
import { EFFECT_CATEGORIES } from '../../lib/relationshipGraph.js';
import { GOLD, GOLD_TXT, INK, MUTED, BODY, SECOND, BORDER, BORDER_STRONG, CARD, FS, SP, swatch, sans, serif_ } from '../theme.js';
import { isPlanInactiveSave, isSaveActive } from '../../lib/saveAccess.js';
import { canonPhaseOf } from './helpers.js';
import { settlementSignals, healthPip } from './livingWorldSignals.js';
import LivingWorldSignalRow from './LivingWorldSignalRow.jsx';
import HealthPip from './HealthPip.jsx';
import Button from '../primitives/Button.jsx';
import { useLockedShareStop, LockedSharePress, LockedShareQuestion } from '../gallery/LockedShareStop.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import DeleteConfirmation from '../DeleteConfirmation';
import { emblem } from '../../design/organic/ornament/compose.js';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { t } from '../../copy/index.js';
import { relColor } from '../../domain/display/relationshipColors.js';
import { track, EVENTS } from '../../lib/analytics.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';
import { CANONIZE_LINE_SHOWN } from '../../config/bookmarkLines.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
// THE ONE READER OF A SIZE'S WORD: a saved settlement's size prints as its word ("Thorpe"),
// never by casing its stored id (the chair's N-136 point 2 (i); tests/copy/smallestSizeOneWord.test.jsx).
import { TIER_LABELS } from '../new/design.js';
import { frozenUntil } from './frozenDate.js';
import { deleteDetails } from './deleteQuestion.js';
import { RowError } from './rowError.js';
import { useBoughtAnswers } from './useBoughtAnswers.js';
import { INK as OINK } from '../../design/organic/ink.js'; // CARDS 3: the kit's hairline above the frozen notice
import { orderByName } from '../../design/organic/lookOrder.js';

// Relationship-type swatch for the neighbour chips. §67.2: the inline copy that
// stood here was NOT a cosmetic duplicate — it rendered `allied` in the canonical
// TRADE hue and collapsed rival/cold_war/hostile onto one red, so the chip lied
// about which relationship it was showing. One source now (relationshipColors.js).

// ── Ledger cell rhythm (C3 — THE LEDGER) ──────────────────────────────────────
// The Library list is a surveyor's ledger: a real <table> whose rows share
// column tracks. A feint top rule per cell is the row hairline; cells top-align
// so the tall Settlement cell governs the row height (MANIFEST 05 — generous, never
// cramped). No rounded fills, no elevation: depth is a rule of ink, not a shadow.
const LEDGER_CELL = { padding: `${SP.sm}px ${SP.md}px`, borderTop: `1px solid ${BORDER}`, verticalAlign: 'top' };
// The small-caps rubric — the ledger's head/marker voice (Organic Craft law §2).
const rubric = (mobile) => ({ fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' });
// Visually-hidden but focusable/clickable — the real checkbox behind the inked
// margin tally. The label wraps both input + glyph, so a click on the glyph (or
// keyboard focus + space) toggles the input; the tally is a pure visual re-vehicle.
const TALLY_INPUT_HIDDEN = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', border: 0, whiteSpace: 'nowrap' };

/**
 * ⛔ THE EDITOR'S PLAIN MODE, SELECTED OUT OF THE SLICE'S OWN FROZEN VOCABULARY AND NEVER
 * RETYPED AS A BARE STRING (EM-D1). `EDITOR_MODES` is written in `compareCodepoint` order,
 * so a positional read would follow a splice; the member is therefore matched by name, and
 * a vocabulary that no longer carries it falls back to the slice's own NAMED off — which
 * leaves the mode closed rather than storing a word the slice's reader cannot answer.
 * @param {{ EDITOR_MODES: readonly string[], EDITOR_MODE_OFF: string }} editor
 * @returns {string}
 */
const plainModeOf = (editor) =>
  editor.EDITOR_MODES.filter((mode) => mode === 'plain')[0] || editor.EDITOR_MODE_OFF;

// ── Settlement Card — a ledger row (reused in campaigns + unassigned) ──────────
// Renders a <tr>: both call sites (the unassigned pile + each CampaignFolder) wrap
// it in a <table class ledger>, so a bare-mounted card is a <tr> under the test's
// container (jsdom-tolerant; every query is by text/label/testid, not tag).
export function SettlementCard({ s, allModifiers, onView, deleteId, setDeleteId, deleteConfirmed, campaigns, addToCampaign, removeFromCampaign, currentCampaignId, regionalCounts, onReactivate, canReactivate, reactivatingId, onCanonize, worldState = null, regionalGraph = null, nameFor, onCreateCampaign, onNavigate, canManageCampaigns = false, selectMode = false, selected = false, onToggleSelect, showStatus = true }) {
  const mobile = useIsMobile();
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) a town is opened and deleted, not changed
  const rowError = useContext(RowError);
  const errorLine = rowError && String(rowError.saveId) === String(s.id) ? rowError.text : null;
  const [menuOpen, setMenuOpen] = useState(false);
  const [destroyOpen, setDestroyOpen] = useState(false);
  const menuRef = useRef(null);
  const menuBoxRef = useRef(null);
  const [menuPos, setMenuPos] = useState(null);
  // Pre-launch lockout (lib/launchGate.js): the two upgrade routes on this row
  // render disabled and wear the pill until purchases open.
  const purchasesAreOpen = purchasesOpen();
  const ts = (t, withHour = true) => {
    // An absent or unparseable timestamp must NEVER render the literal "Invalid
    // Date": new Date(undefined).toLocaleDateString() returns that string WITHOUT
    // throwing, so the try/catch alone never fires. Guard on getTime() NaN and
    // return '' so the caller can drop the whole line. (Owner-spotted defect 7b:
    // local/anon saves stamp only the numeric `savedAt`, never a top-level
    // `timestamp` — see saves.js localSaveEntry — so a fresh draft's `timestamp`
    // is undefined. The render below falls back to `savedAt`, which IS present.)
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return '';
    // §69.2 / J-TC21-4: the third `en-GB` outlier. It rides DA-A3 because that
    // member owns this file (the palette convergence), not because it is palette work.
    // The year in full (site defects B, section G, measured 2026-12-06: "Dec 6, 26,
    // 10:14 AM" read the year as a day): the product's date form elsewhere (the
    // Gallery's, the purchase ledger's "Dec 6, 2026"), with the row's time kept.
    try { return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',...(withHour && {hour:'2-digit',minute:'2-digit'})}); } catch { return ''; }
  };
  const active = isSaveActive(s);
  const planInactive = isPlanInactiveSave(s);
  const isCanon = canonPhaseOf(s) === 'canon';
  // What a link does to a settlement, and the changes it carries, are shown only where the links are: while the Realm's page is
  // closed they are not (MEND 1 (J); the folder's own part of the same question is CampaignFolder.jsx's).
  const linksShown = !doorClosed(DOOR.REALM);
  // A settlement the canon already records as destroyed cannot be destroyed twice.
  const alreadyDestroyed = s.settlement?.status === 'destroyed';
  // A MENU THAT WOULD HOLD NO LINE DRAWS NO CONTROL (CURES AFTER 15, C8 (a)): its lines below, as the switches stand: Canonize (open
  // switch) or the canon mark; a campaign to add to or move to; "New campaign"; "Remove from campaign"; and on a canon town its
  // destruction, which the canon mark already answers.
  const menuHasLine = isCanon || CANONIZE_LINE_SHOWN || !!currentCampaignId
    || (campaigns || []).some(c => c.id !== currentCampaignId) || (canManageCampaigns && !(campaigns || []).length);
  // THE FROZEN SETTLEMENT'S DATE (second pass, rows 767 and 803): the day the plan's end deletes it (migration 024), in the
  // British long form. A settlement whose PDF was bought is kept (migration 165) and says only that it is frozen; while
  // that is not known the deletion is said with the exception it has.
  const retentionUntil = frozenUntil(s.retentionExpiresAt);
  // Asked for a frozen row's line and, when its delete question opens, for what the delete would take: yes, no, or not
  // known (a reading still on its way, or failed).
  const bought = useBoughtAnswers((planInactive && !!retentionUntil) || deleteId === s.id ? [s.id] : [])(s.id);
  // The saved-on line: prefer the durable `timestamp` (Supabase updated_at), fall
  // back to the numeric `savedAt` epoch that the local save path always stamps.
  const savedWhen = ts(s.timestamp ?? s.savedAt, !mobile);
  const campaignMutationVersion = useStore(state => {
    const advances = (state.advanceInFlight || []).map(String).join(',');
    const deletions = (state.campaignMutationLocks || []).map(lock => lock.token).join(',');
    return `${advances}|${deletions}`;
  });
  // ── Edit mode's door (EM-D1, design §3: "A saved settlement's card offers Edit
  //    when the tier allows it. Entering opens the dossier in edit mode.") ───────
  // ⛔ THE GATE IS READ EXACTLY AS IT STANDS and no tier is named here. The predicate
  // is authSlice's own `canEditSettlement`, whose second conjunct is an owner-signed
  // act (design §20.4, judgment 268): while it answers false for every account this
  // control simply is not offered, and it appears the day the owner opens the door.
  const canEditSettlement = useStore(state => (
    typeof state.canEditSettlement === 'function' ? state.canEditSettlement() : false
  ));
  const setUserPref = useStore(state => state.setUserPref);
  // THE DM'S AUTHORED RITES, the ONE live thing the frozen export reads (POINT 128 U5; the owner's decision (5),
  // OWNER-ANSWERS-2026-11-30.md: the frozen PDF prints the custom rites the DM authored, their own content, read-only).
  const authoredRites = useStore(shownCustomTraditions);
  // ⛔ THE SLICE IS REACHED DYNAMICALLY, which is this file's own idiom for a chunk it
  // must not carry (the destroy control and the PDF export above) and is what keeps the
  // whole edit volume out of the Library's closure: the KEY and the MODE are read out of
  // `editSlice.js`'s frozen exports at the click, never spelled twice. A slice that fails
  // to load still opens the dossier, simply not in edit mode.
  const enterEditMode = () => {
    import('../../store/editSlice.js').then(
      (editor) => setUserPref?.(editor.EDITOR_MODE_PREF_KEY, plainModeOf(editor)),
      () => null,
    ).then(() => onView(s));
  };
  const mutationBlocks = useMemo(() => {
    // The version string is a cheap subscription trigger; the actual guarded
    // actions are read fresh so this card never closes over stale store methods.
    // Called bare: this card is only live below AppViews' campaignLazy gate,
    // which awaits the runtime preload, and the entry slice always installs
    // these three. A `?.` here would not short-circuit — it would still throw.
    void campaignMutationVersion;
    const state = useStore.getState();
    return {
      deletion: !!state.getSettlementDeletionBlock([s.id]),
      removal: !!(currentCampaignId && state.getCampaignMutationBlock(currentCampaignId)),
      target: campaignId => !!state.getCampaignMembershipBlock(campaignId, s.id),
    };
  }, [campaignMutationVersion, currentCampaignId, s.id]);

  // AUDIT-2.2 — read-only PDF extraction for a retention-frozen save. Exports the
  // STORED settlement (never the live store, no worldState, no faith chapter, no
  // reactivation), so it can never resume the simulation — the lapsed-plan owner
  // gets out exactly what they made. Busy/error tracked so the click is never
  // silent (mirrors CampaignFolder.handleExportPdf).
  // POINT 128 U5 (the owner's decision (5), OWNER-ANSWERS-2026-11-30.md; the chair's U5 option (a)): what they made
  // includes the rites they authored, which reach this card only through the store's library (the save carries none).
  // So the bag is EXACTLY { phase, customTraditions }: the library (null when none is loaded) and nothing else live.
  const [exportBusy, setExportBusy] = useState(false);
  const [exportError, setExportError] = useState(null);
  const handleExportFrozen = async () => {
    if (exportBusy) return;
    setExportError(null);
    setExportBusy(true);
    try {
      // THE FUNNEL'S DENOMINATOR. `PDF_EXPORT_COMPLETED` fires from inside the
      // exporter; this is its intent counterpart, and it was defined, documented
      // and mirrored to the edge bundle while being emitted NOWHERE. It fires
      // HERE, before the exporter's dynamic import, so a chunk that never loads
      // still counts as an export the user asked for.
      track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'settlement' });
      // The library holds nothing of a frozen settlement: this press alone asks for its one record, and keeps none of it.
      const record = s.settlement || await import('../../lib/saves.js').then(({ saves }) => saves.readForExport(s.id));
      if (!record) throw new Error('the frozen settlement could not be read');
      await generateSettlementPDF(record, {
        phase: canonPhaseOf(s),
        ...(s.dossier_edits?.length ? { dossierEdits: s.dossier_edits } : {}), // row 1223: the maker's words, where there are any
        customTraditions: Array.isArray(authoredRites) ? authoredRites : null,
      }); endedAction('export', 'done', { reason: 'pdf' });
    } catch (err) {
      setExportError(t('errors.libraryPdfFail')); endedAction('export', 'failed', { reason: 'pdf' });
    } finally {
      setExportBusy(false);
    }
  };

  // Close the overflow menu on an outside click / Escape so it behaves like a
  // standard menu rather than a sticky panel.
  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuRef.current?.querySelector('button')?.focus();
    };
    // C8 (b): the open menu is placed in the window from its button, so a resize or the scroll of any box holding the
    // button would leave it standing apart: either closes it (scroll does not bubble, so it is heard in the capture phase).
    const onMove = () => setMenuOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
    };
  }, [menuOpen]);

  // C8 (b), A LAYER OF ITS OWN (the chair's ruling of 09:01 UTC on 2026-12-19): the open menu stands fixed in the window,
  // so the register's scroll wrapper (UnassignedLedger, overflow-x auto) no longer cuts it; it stays in its place in the
  // document, so its lines keep their order after the button for the keyboard and a screen reader. Placed from the button
  // before paint: below it where there is room, above it where there is not, right edges aligned, held inside the window.
  useLayoutEffect(() => {
    if (!menuOpen) { setMenuPos(null); return; }
    const button = menuRef.current?.querySelector('button');
    const box = menuBoxRef.current;
    if (!button || !box) return;
    const r = button.getBoundingClientRect();
    const h = box.offsetHeight;
    const w = box.offsetWidth;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    // Where the phone's fixed bottom bar stands, the window ends at the bar's top (the chair's ruling of 09:17 UTC).
    const bar = document.querySelector('[data-sf-bottom-nav]');
    const barTop = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : Infinity;
    const vh = Math.min(window.innerHeight, barTop);
    const GAP = 4;
    const below = r.bottom + GAP;
    const top = below + h <= vh - GAP ? below : r.top - GAP - h;
    setMenuPos({
      top: Math.max(GAP, Math.min(top, vh - h - GAP)),
      left: Math.max(GAP, Math.min(r.right - w, vw - w - GAP)),
    });
  }, [menuOpen]);

  // Living-world signal model — REUSES the dossier's read-models (settlementSignals
  // over warStatus + the embedded deity snapshot + computeAggressiveness). Self-
  // gates: hasLiveWorld is false for a peaceful, non-campaign, deity-free card, so
  // LivingWorldSignalRow renders nothing and the card looks exactly as today.
  const signals = useMemo(() => settlementSignals({
    settlement: s.settlement,
    settlementId: s.id,
    worldState,
    regionalGraph,
    nameFor,
  }), [s.settlement, s.id, worldState, regionalGraph, nameFor]);
  // A destroyed row carries NO live health band: the Health column falls to the
  // dash it already renders when no system state can be derived (its existing null
  // grammar, not a new one), and the crisis rail follows, so the two channels stay
  // in sync instead of drifting to a red rail with no pip explaining it. Reads the
  // SAME `alreadyDestroyed` derivation that hides the destroy affordance, so the
  // suppression lands in the same repaint.
  const health = useMemo(
    () => (alreadyDestroyed ? null : healthPip(s.settlement)),
    [s.settlement, alreadyDestroyed],
  );

  // The settlement's own seeded medallion (16px), memoized per name — the same
  // ornament composer the dossier header + colophon draw from, so a settlement
  // carries ONE mark across every surface. Decorative (aria-hidden); the name
  // beside it is the accessible label.
  const medallion = useMemo(() => emblem(s.name || 'settlement', { mode: 'light', size: 16 }), [s.name]);

  // Memo-line — the settlement's active stressor, the SAME situation summary the
  // dossier header consumes (OutputContainer's stressObj derivation feeds
  // DossierHeaderRow, which renders stressObj.label). Read-only projection over the
  // live settlement blob; a settlement with no active stressor shows no memo-line.
  const stressObj = s.settlement?.stress
    ? (Array.isArray(s.settlement.stress) ? s.settlement.stress[0] : s.settlement.stress)
    : null;
  // A crisis's name is written with one capital (row 795).
  const memoLine = stressObj?.label ? stressObj.label.charAt(0) + stressObj.label.slice(1).toLowerCase() : null;

  // Whole-row click is a MOUSE-ONLY convenience: the explicit Open button (and,
  // in select mode, the checkbox) is the real accessible affordance, so the row
  // carries no role/tabindex. Clicks from inside the action cluster, the kebab
  // menu, the select checkbox, the link chips, or the delete confirmation own
  // their own behaviour, so we early-return when the event came from within.
  const fromInteractive = (e) => !!e.target.closest?.('[data-card-actions], [data-card-select], [role="menu"], input, button, a');
  const handleCardActivate = (e) => {
    if (!active || fromInteractive(e)) return;
    if (selectMode) { onToggleSelect?.(s.id); return; }
    onView?.(s);
  };

  // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L3): a register on the paper has no coloured edge (the red rail of a crisis
  // and the gold of the canon went); the crisis and the canon stay readable from the Health and Status words, and a
  // chosen row keeps its gold mark beside its checked tally. A transparent 3px keeps every row's text on one edge.
  const leadRail = selected ? `3px solid ${GOLD}` : `3px solid transparent`;
  // Row ground: inactive keeps its muted grey-tan; active rows sit on the page
  // parchment (no card fill — the ledger idiom is rows on the ground, parted by
  // rules, not boxes). Selection reads off the gold rail + the checked box, so no
  // fill is needed (elevation/tint are never spent here — kill-list).
  const rowBg = active ? undefined : swatch['#EEE9DF'];
  // Column count for the full-width confirmation / recovery rows. The tally column
  // exists only in select mode: [tally?] settlement · tier · phase · standing · actions.
  const colCount = (selectMode ? 1 : 0) + (mobile ? 2 : showStatus ? 4 : 3) + 1;
  const door = useLockedShareStop(s); // EDIT PAGE 2 (4a): a locked, shared town's share can be ended here

  // Destructive: quiet, separated by a scale-based gap. Named by its WORD (site defects B, section G, measured
  // 2026-12-06: a bin drawn alone, its word only in the aria-label; no icon stands alone), in the danger ink the menu's
  // "Record its destruction" wears. A FROZEN SAVE HAS IT TOO (the owner's order of 2026-12-14, N-145 point 7): the
  // same control and its one confirming question; the hosted side lets its owner erase it (migration 179).
  const canDelete = active || planInactive;
  const deleteControl = (
    <span style={{ marginLeft:SP.sm, display:'inline-flex', flexShrink:0 }}>
      <Button variant="ghost" size="sm"
        aria-label={`Delete ${s.name}`}
        aria-pressed={deleteId === s.id}
        disabled={!canDelete || mutationBlocks.deletion}
        onClick={() => canDelete && setDeleteId(deleteId === s.id ? null : s.id)}
        style={{ color:swatch.danger }}>
        Delete
      </Button>
    </span>
  );

  return (
    <>
      {/* Mouse-only convenience: keyboard/SR users open via the explicit "Open"
          button, so the row carries NO role/tabindex — a keyboard handler here
          would re-create a nested-interactive ARIA violation. */}
      <tr
        data-testid="settlement-card"
        onClick={handleCardActivate}
        style={{ background: rowBg, cursor: active ? 'pointer' : 'default', opacity: active || planInactive ? 1 : 0.68 }}
      >
        {selectMode && (
          // The margin tally — the select checkbox re-vehicled to the ledger's
          // left margin (SAME handler). The padded label widens the ~16px box
          // toward the ~44px target without changing the visible control.
          <td style={{ ...LEDGER_CELL, borderLeft: leadRail, width: 1, whiteSpace: 'nowrap' }}>
            <label
              data-card-select
              htmlFor={`select-${s.id}`}
              style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', padding:SP.xs, cursor: active ? 'pointer' : 'not-allowed' }}
            >
              {/* The margin tally — the select control re-vehicled to an inked
                  ledger tick (SAME input + handler). The native checkbox chrome is
                  visually hidden behind an inked square; the input stays the
                  accessible, focusable control. */}
              <input
                id={`select-${s.id}`}
                type="checkbox"
                checked={selected}
                disabled={!active}
                onChange={() => active && onToggleSelect?.(s.id)}
                aria-label={`Select ${s.name}`}
                style={TALLY_INPUT_HIDDEN}
              />
              <span aria-hidden="true" style={{ width:14, height:14, flexShrink:0, display:'inline-flex', alignItems:'center', justifyContent:'center', border:`1px solid ${selected ? GOLD : BORDER}`, color:GOLD, fontSize:chromeFontSize(FS.xs, mobile), fontWeight:800, lineHeight:1, opacity: active ? 1 : 0.5 }}>{selected ? '✓' : ''}</span>
            </label>
          </td>
        )}

        {/* ── Settlement — medallion + name lead the row; the retained living-world
            detail stacks below (self-gating, byte-identical when dormant). */}
        <td style={selectMode ? LEDGER_CELL : { ...LEDGER_CELL, borderLeft: leadRail }}>
          {/* On a phone the name line wraps, as the action cluster's does below (the row gets
              taller, which is free): a folder card's "name · world" would not, so its table ran
              44 px past the folder's box and cut Open, the menu and Delete at its right edge. */}
          {/* AT A PHONE THE NAME AND ITS CAMPAIGN WRAP (CURES LOOK 1, unit (13)): unbroken, they held the row past the phone's width
              and the ledger's last columns (its heads among them) stood off the screen */}
          <div style={{ display:'flex', alignItems:'baseline', gap:SP.sm, minWidth:0, flexWrap: mobile ? 'wrap' : 'nowrap' }}>
            <span aria-hidden="true" style={{ flexShrink:0, lineHeight:0, alignSelf:'center' }} dangerouslySetInnerHTML={{ __html: medallion }} />
            {/* The name is a real heading so screen-reader users navigate row-by-row. */}
            {/* THE NAME OPENS IT (LIBRARY SHEET 1, L4): the settlement's name is the link, in place of the separate
                "Open"; its spoken name is the old control's ("Open" and the name), so a reader by ear meets the same act. */}
            <h3 style={{ margin:0, fontSize:FS.lg, fontWeight:700, color:INK, fontFamily:serif_, overflow:'hidden', textOverflow:'ellipsis', whiteSpace: mobile ? 'normal' : 'nowrap', minWidth:0 }}>
              {active
                ? <Button variant="ghost" size="sm" onClick={() => onView(s)} aria-label={`Open ${s.name}`}
                    style={{ display:'inline', padding:0, minHeight:0, maxWidth:'100%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace: mobile ? 'normal' : 'nowrap', textAlign:'left', fontFamily:serif_, fontSize:'inherit', fontWeight:'inherit', color:INK, textDecorationLine:'underline', textDecorationColor:BORDER, textDecorationThickness:'1px', textUnderlineOffset:'0.2em' }}>{s.name}</Button>
                : s.name}
            </h3>
          </div>
          {/* ⛔ THE FOLDED COLUMNS (browser pass 3, 2026-09-19). At phone width the Size and
              Status cells below do not render — six columns of ledger measured 547 px inside a
              375 px viewport, which put the page into horizontal scroll and pushed Health and
              the Open button off the right edge (§934.26: every control reachable on the
              phone, no horizontal page scroll). The two facts are NOT dropped, they move here,
              which is the difference between collapsing a ledger and losing a column. */}
          {/* THE FLOORS (FIXES 1, rows i-23 and i-42; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): 14 px, size only. */}
          {mobile && (
            <div style={{ marginTop:2, display:'flex', alignItems:'baseline', gap:SP.xs, flexWrap:'wrap', fontSize:FS['14'], color:BODY }}>
              <span style={{ textTransform:'capitalize' }}>{TIER_LABELS[s.tier] || s.tier}</span>
              {showStatus && (
                <>
                  <span aria-hidden="true" style={{ color:MUTED, marginInlineStart:-SP.xs }}>,</span>
                  {isCanon
                    ? <span style={{ ...rubric(mobile), color:GOLD_TXT }}>Canon</span>
                    : <span style={{ color:SECOND }}>{t('lifecycle.labels.saved').toLowerCase()}</span>}
                </>
              )}
              {alreadyDestroyed && (
                <>
                  <span aria-hidden="true" style={{ color:MUTED, marginInlineStart:-SP.xs }}>,</span>
                  <span style={{ ...rubric(mobile), color:swatch.danger }}>Destroyed</span>
                </>
              )}
            </div>
          )}
          {/* Memo-line — the settlement's live situation, upright, at the size of the date under it (second pass, row 795). */}
          {memoLine && <div style={{ marginTop:2, fontSize:FS['14'], color:SECOND }}>{memoLine}</div>}

          {/* Living-world detail — retained verbatim; the row is self-gating so a
              peaceful, non-campaign, deity-free card shows only the identity line. */}
          <div style={{ marginTop:SP.sm, display:'flex', flexDirection:'column', gap:SP.xs }}>
            {/* STRIP-1 (owner ruling, ODQ §725): the SM-4 town-map card thumbnail is
                REMOVED — a library card carries no settlement-map imagery. */}
            {/* Living-world signal row (self-gating — nothing for a peaceful card). */}
            <LivingWorldSignalRow model={signals} />
            {!active && (
              // ON THE PAPER (CARDS 3, AA-9 point 4; the notice's form, the chair's ruling of 06:56 UTC): one line in the second
              // ink under the kit's hairline; no ground. The hairline's 1 px comes out of the top padding, so the words keep their place.
              <div style={{ fontSize:FS['14'], color:BODY, borderTop:`1px solid ${OINK.hairline}`, padding:'1px 6px 2px', alignSelf:'flex-start' }}>
                Frozen.{retentionUntil && bought !== true && <> Reactivate it before <strong>{retentionUntil}</strong>, or it is deleted{bought === null && ', unless you bought its PDF'}.</>}
              </div>
            )}
            {/* EDIT PAGE 2 (the chair's ruling (4a)): a locked town that is shared can still end its share, here */}
            <LockedSharePress door={door} />
            {/* AUDIT-2.2 — a failed read-only export is surfaced here (not silent). */}
            {exportError && (
              <div role="alert" style={{ fontSize:chromeFontSize(FS.xs, mobile), color:swatch.danger, fontFamily:sans }}>{exportError}</div>
            )}
            {/* Blocked-reactivation recovery — when the slots are full, the reason +
                the path forward render as a VISIBLE line (not the hover-only title),
                scoped to the blocked state so reactivatable/active rows stay clean. */}
            {!active && planInactive && !canReactivate && (
              <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', fontSize:FS['14'], color:BODY }}>
                <span>You have {FREE_SAVE_LIMIT} active settlements, the limit. Delete one, then reactivate this one.</span>
                {/* Second pass, row 786: until plans are sold no Upgrade is drawn here, as at the head of the page. */}
                {purchasesAreOpen && (
                  <Button variant="ghost" size="sm" onClick={() => onNavigate?.('pricing')}
                    style={{ padding:'6px 10px', fontSize:FS['14'], color:GOLD_TXT, fontWeight:700 }}>
                    Upgrade
                  </Button>
                )}
              </div>
            )}

            {/* Connections + network metadata — STATIC reference detail. Ordered
                neighbours → effects → regional counts. */}
            {(s.settlement?.neighbourNetwork?.length > 0
              || (linksShown && allModifiers.get(s.id)?.sources?.length > 0)
              || (linksShown && regionalCounts && (regionalCounts.queued || regionalCounts.applied || regionalCounts.resolved) > 0)) && (
              <div style={{ display:'flex', flexDirection:'column', gap:SP.xs }}>
                {(s.settlement?.neighbourNetwork?.length > 0) && (
                  <div style={{ display:'flex', gap:SP.xs, flexWrap:'wrap' }}>
                    {/* sorted before the cut (LISTS 143): the same three show each time */}
                    {orderByName(s.settlement.neighbourNetwork||[], n => n.neighbourName||n.name).slice(0,3).map((n,ni) => {
                      const nc = relColor(n.relationshipType);
                      return <span key={ni} style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, background:`${nc}12`, padding:'1px 6px', whiteSpace:'nowrap' }}>
                        {n.neighbourName||n.name}, {(n.displayRelationshipType||n.localRelationshipRole||n.relationshipType||'linked').replace(/_/g,' ')}
                      </span>;
                    })}
                    {(s.settlement.neighbourNetwork||[]).length > 3 && <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:BODY}}>+{s.settlement.neighbourNetwork.length - 3} more</span>}
                  </div>
                )}
                {/* What a link does to it: the ink of the card's own line, no green word, no ground (MEND 1 (M)). */}
                {linksShown && (() => {
                  const m = allModifiers.get(s.id);
                  if (!m || m.sources.length === 0) return null;
                  const badges = orderByName(EFFECT_CATEGORIES, c => c.label).filter(c => Math.abs(m.totals[c.key]) >= 0.05);
                  if (!badges.length) return null;
                  return <div style={{display:'flex',gap:SP.xs,flexWrap:'wrap'}}>
                    {badges.map(c => {
                      const v = m.totals[c.key]; const pos = v >= 0;
                      return <span key={c.key} style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, padding:'1px 5px', whiteSpace:'nowrap' }}>
                        {c.label}: {pos ? 'helped' : 'hurt'}
                      </span>;
                    })}
                  </div>;
                })()}
                {linksShown && regionalCounts && (regionalCounts.queued || regionalCounts.applied || regionalCounts.resolved) > 0 && (
                  <div style={{ display:'flex', gap:SP.xs, flexWrap:'wrap' }}>
                    {regionalCounts.queued > 0 && (
                      <span style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, padding:'1px 6px', whiteSpace:'nowrap', display:'inline-flex', alignItems:'center', gap:2 }}>
                        {regionalCounts.queued} {regionalCounts.queued === 1 ? 'change' : 'changes'} waiting
                      </span>
                    )}
                    {regionalCounts.applied > 0 && (
                      <span style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, padding:'1px 6px', whiteSpace:'nowrap', display:'inline-flex', alignItems:'center', gap:2 }}>
                        {regionalCounts.applied} {regionalCounts.applied === 1 ? 'change' : 'changes'} applied
                      </span>
                    )}
                    {regionalCounts.resolved > 0 && (
                      <span style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, padding:'1px 6px', whiteSpace:'nowrap', display:'inline-flex', alignItems:'center', gap:2 }}>
                        {regionalCounts.resolved} {regionalCounts.resolved === 1 ? 'change' : 'changes'} resolved
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* The compact 1-5 LifecycleSpine dots were removed here (legibility
                wave, 2026-07-22): unlabeled numbered dots contradicted the Phase
                column two cells away (a Draft save read Phase 'Draft' while the
                spine marked stage-2 'Saved' as current). The Phase column is now
                the single lifecycle encoding on a row. LifecycleSpine keeps its
                labelled non-compact uses elsewhere. */}
            {/* Save metadata — the LEAST table-relevant fact, pushed below.
                Dropped entirely when no parseable timestamp exists, so an absent
                or malformed date never renders as "Invalid Date" (defect 7b). */}
            {/* THE FLOORS (FIXES 1, row i-41; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): 14 px, size only.
                ON ONE LINE (FIXES 4, unit (LD); the chair's order of 17:12 UTC): at 14 px the widest date outgrew the phone's name cell
                and its "AM" or "PM" broke onto a line alone; it no longer breaks, and the table gives the cell the few px it needs. */}
            {savedWhen && (
              <div style={{ fontSize:FS['14'], color:BODY, display:'flex', alignItems:'center', gap:6, whiteSpace:'nowrap' }}>
                Updated {savedWhen}
              </div>
            )}
          </div>
        </td>

        {/* ── Tier (desktop; folded into the name cell on a phone) */}
        {!mobile && (
        <td style={LEDGER_CELL}>
          {/* THE FLOORS (FIXES 1, row i-23; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): 14 px, size only. */}
          <span style={{ fontSize:FS['14'], color:BODY, textTransform:'capitalize', whiteSpace:'nowrap' }}>{TIER_LABELS[s.tier] || s.tier}</span>
        </td>
        )}

        {/* ── Phase: CANON as a small-caps rubric; a saved settlement not yet canon reads quiet, in the lifecycle's
            own label for its stage ("Saved", as the saved page's dark bar prints it; never "Draft": the chair's T-43
            point 6 (b)), the stored phase and its names unchanged. A destroyed
            settlement stacks a danger rubric UNDER its phase word: destruction is a
            LIFECYCLE fact, and the Phase column is this row's single lifecycle
            encoding (see the spine note above — a second encoding elsewhere is the
            exact defect the 2026-07-22 legibility wave removed). Stacked rather than
            substituted so the phase word survives: a destroyed row still says
            whether its names are locked. This is the visible half of
            DestroySettlementControl's promise that the dossier "stays in your
            library, marked destroyed"; it reads off the SAME `alreadyDestroyed`
            derivation that hides the destroy affordance, so the mark appears in the
            same repaint the affordance disappears in. A standing row renders exactly
            as before — the guard yields nothing. */}
        {!mobile && showStatus && (
        <td style={LEDGER_CELL}>
          {/* THE FLOORS (FIXES 1, row i-42): "Saved" at 14 px, size only. */}
          {isCanon
            ? <span style={{ ...rubric(mobile), color:GOLD_TXT }}>Canon</span>
            : <span style={{ fontSize:FS['14'], color:SECOND }}>{t('lifecycle.labels.saved')}</span>}
          {alreadyDestroyed && (
            <div style={{ ...rubric(mobile), color:swatch.danger, marginTop:2 }}>Destroyed</div>
          )}
        </td>
        )}

        {/* ── Health — the worst health-band word (Stable / Strained / Vulnerable
            / Critical), each a click-to-learn glossary term via HealthPip. The
            bare dash previously swallowed every non-attention band (a Strained
            town read as blank); now a settlement with derivable state always
            carries its plain band word (legibility wave, 2026-07-22). The dash
            remains only when no system-state can be derived. */}
        <td style={{ ...LEDGER_CELL, whiteSpace:'nowrap' }}>
          {health
            ? <HealthPip pip={health}/>
            : <span aria-hidden="true" style={{ color:MUTED }}>–</span>}
        </td>

        {/* ── Action cluster — ONE primary (Open), rare actions behind a kebab
            overflow, destructive Delete demoted to a separated small ghost icon.
            Reactivation replaces Open for plan-inactive saves. */}
        {/* `nowrap` is what made this cell un-shrinkable, so the ledger could only answer a
            narrow viewport by scrolling the page. On a phone the cluster wraps instead: the
            row gets taller, which is free, and every control stays on screen. */}
        <td data-card-actions style={{ ...LEDGER_CELL, textAlign:'right', whiteSpace: mobile ? 'normal' : 'nowrap' }}>
          <div style={{ display:'inline-flex', gap:SP.xs, alignItems:'center', flexWrap: mobile ? 'wrap' : 'nowrap', justifyContent:'flex-end' }}>
          {!active && planInactive ? (
            <>
              <Button
                variant="gold"
                size="sm"
                onClick={() => onReactivate?.(s)}
                disabled={!canReactivate || reactivatingId === s.id}
                busy={reactivatingId === s.id}
                icon={<Unlock size={12}/>}
              >
                {reactivatingId === s.id ? 'Reactivating…' : 'Reactivate'}
              </Button>
              {/* AUDIT-2.2 — read-only extraction, always available on a frozen
                  save even without an active plan. Subordinate to the gold
                  Reactivate: a quiet outline that never resumes the simulation.
                  Before launch it is the launch teaser for every non-staff account
                  (X-53, LaunchGatedExport). */}
              <LaunchGatedExport>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExportFrozen}
                  style={{ color:INK, textDecorationLine:'underline', textDecorationColor:BORDER, textUnderlineOffset:'0.2em' }}
                  disabled={exportBusy}
                  busy={exportBusy}
                  icon={<FileText size={12}/>}
                >
                  {exportBusy ? 'Making the PDF…' : 'Export PDF'}
                </Button>
              </LaunchGatedExport>
              {deleteControl}
            </>
          ) : (
            <>
              {/* The separate "Open" went with LIBRARY SHEET 1 (L4): the settlement's name above is the link that opens it. */}

              {/* Edit mode's door. It sets the editor's transient mode and opens the
                  same dossier the row already opens, so no new prop crosses the three
                  call sites this card has. */}
              {canEditSettlement && !phone && (
                <Button variant="secondary" size="sm" disabled={!active}
                  onClick={() => active && enterEditMode()}
                  aria-label={t('edit.shell.enterNamed', { name: s.name })}>
                  {t('edit.shell.enter')}
                </Button>
              )}

              {/* Overflow: campaign / canonize — infrequent, disclosed. */}
              {active && menuHasLine && !phone && (
                <div ref={menuRef} style={{ position:'relative' }}>
                  {/* The overflow prints the first word of its spoken name (LOOK SITE 2, the chair's ruling). */}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Actions for ${s.name}`}
                    aria-pressed={menuOpen}
                    onClick={() => setMenuOpen(o => !o)}
                  >
                    Actions
                  </Button>
                  {/* Floating chrome separates by its STRONG RULE, not a lift — the
                      MoreMenu popover's ruled treatment (WorldMapToolbar, C5-a·iii).
                      Print has no z-axis; the drop shadow and its rgba went with it. */}
                  {menuOpen && (
                    <div role="menu" ref={menuBoxRef} style={{ position:'fixed', top:menuPos?.top ?? 0, left:menuPos?.left ?? 0, visibility:menuPos ? undefined : 'hidden', zIndex:20, background:CARD, border:`1px solid ${BORDER_STRONG}`, minWidth:200, padding:4, display:'flex', flexDirection:'column', gap:1, textAlign:'left' }}>
                      {/* Canonize (draft → canon) or a static Canon marker. */}
                      {/* HIDDEN WHILE THE CANONIZE SWITCH IS CLOSED (config/bookmarkLines.js; EDIT PAGE 6, (A1b)) */}
                      {!isCanon ? (CANONIZE_LINE_SHOWN && (
                        <Button variant="ghost" fullWidth onClick={() => { onCanonize?.(s); setMenuOpen(false); }}
                          icon={<BookMarked size={13} color={GOLD}/>}
                          style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', gap:6, fontSize:FS.sm, color:INK, fontWeight:500 }}>
                          Canonize
                        </Button>
                      )) : (
                        <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 8px', fontSize:chromeFontSize(FS.xs, mobile), fontWeight:700, color:GOLD_TXT }}>
                          <BookMarked size={12}/> Canon: names locked
                        </div>
                      )}
                      {/* Free tier (no campaign management): campaigns
                          are impossible, so collapse the inert stub + the path-less
                          "No campaigns yet" into ONE upgrade-preview row at the
                          moment of intent (limits → previews, no dead-end). */}
                      {/* STRICT F 1, row 74: no selling inside a working menu (T-49 point 5); a Wanderer with no
                          campaign meets campaigns on the plans' page. */}
                      {!currentCampaignId && !canManageCampaigns && campaigns.length === 0 ? null : (
                        <>
                          {/* A line only between two groups (second pass, row 800): none before the first choice. */}
                          {(isCanon || CANONIZE_LINE_SHOWN) && <div style={{ height:1, background:BORDER, margin:'2px 4px' }} />}

                          {/* Constructive campaign membership — add / move. */}
                          {orderByName(campaigns, realmNameOf).map(c => c.id === currentCampaignId ? null : (
                            <Button variant="ghost" fullWidth key={c.id} disabled={mutationBlocks.target(c.id)} onClick={() => {
                              const result = addToCampaign(c.id, s.id);
                              if (result?.ok !== false) setMenuOpen(false);
                            }}
                              icon={<FolderOpen size={13} color={GOLD}/>}
                              style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', gap:6, fontSize:FS.sm, color:INK, fontWeight:500 }}>
                              {currentCampaignId ? 'Move to' : 'Add to'} {realmNameOf(c)}
                            </Button>
                          ))}
                          {/* Premium but no campaigns yet: route to the create-campaign
                              input in SettlementsPanel (was a path-less dead-end). */}
                          {canManageCampaigns && campaigns.length === 0 && (
                            <Button variant="ghost" fullWidth onClick={() => { setMenuOpen(false); onCreateCampaign?.(); }}
                              icon={<ArrowRight size={13} color={GOLD}/>}
                              style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', gap:6, fontSize:FS.sm, color:INK, fontWeight:500 }}>
                              New campaign
                            </Button>
                          )}
                        </>
                      )}

                      {/* Destructive removal sits last, behind its own divider. */}
                      {currentCampaignId && (
                        <>
                          {(isCanon || CANONIZE_LINE_SHOWN || (campaigns || []).some(c => c.id !== currentCampaignId)) && <div style={{ height:1, background:BORDER, margin:'2px 4px' }} />}
                          <Button variant="ghost" fullWidth disabled={mutationBlocks.removal} onClick={() => {
                            const result = removeFromCampaign(currentCampaignId, s.id);
                            if (result?.ok !== false) setMenuOpen(false);
                          }}
                            style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', fontSize:FS.sm, color:INK, fontWeight:500 }}>
                            Remove from campaign
                          </Button>
                        </>
                      )}

                      {/* Canon destruction. Different act from Delete: the save
                          stays, and the settlement's own timeline records that the
                          place was destroyed. One-way, so the menu only OPENS the
                          type-the-name row below rather than firing anything.
                          Offered on a canonized settlement that still stands. */}
                      {isCanon && !alreadyDestroyed && (
                        <>
                          <div style={{ height:1, background:BORDER, margin:'2px 4px' }} />
                          {/* No native title= tooltip (shrink-only census): the
                              type-the-name confirm row this opens carries the
                              full consequence copy before anything fires. */}
                          <Button variant="ghost" fullWidth
                            onClick={() => { setMenuOpen(false); setDestroyOpen(true); }}
                            icon={<Flame size={13}/>}
                            style={{ justifyContent:'flex-start', textAlign:'left', padding:'6px 8px', gap:6, fontSize:FS.sm, color:swatch.danger, fontWeight:500 }}>
                            Record its destruction
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {deleteControl}
            </>
          )}
          </div>
        </td>
      </tr>

      {/* Row 798: what went wrong with this settlement, under it. */}
      {errorLine && <tr aria-label={errorLine}><td colSpan={colCount} style={{ padding:`0 ${SP.md}px ${SP.sm}px` }}><div role="alert" style={{ fontSize:FS['14'], color:swatch.danger, fontFamily:sans }}>{errorLine}</div></td></tr>}

      {/* EDIT PAGE 2 (4a, cure (ii)): the door's question, a full-width ledger row under the card's row */}
      {door.asking && <tr><td colSpan={colCount} style={{ padding: 0, borderTop: LEDGER_CELL.borderTop }}><LockedShareQuestion door={door} /></td></tr>}

      {/* Delete confirmation — a full-width ledger row. DeleteConfirmation carries
          its own frame + confirm/cancel controls. */}
      {deleteId === s.id && (
        <tr>
          <td colSpan={colCount} style={{ padding:`0 ${SP.md}px`, borderTop: LEDGER_CELL.borderTop }}>
            <DeleteConfirmation
              entityName={s.name}
              details={deleteDetails([s], [bought])}
              confirmLabel="Delete" cancelLabel="Keep"
              onConfirm={() => deleteConfirmed(s.id)}
              onCancel={() => setDeleteId(null)}
            />
          </td>
        </tr>
      )}

      {/* Destruction confirmation — the same full-width ledger row treatment. The
          store action is the authority on consent; this row is its front end. */}
      {destroyOpen && (
        // The boundary sits OUTSIDE the row so the row's own child chain matches
        // the delete row's exactly; a fallback element between <td> and the
        // control would also be invalid table nesting. The fallback is itself a
        // full-width ledger row (witnessed-wait ratchet): the chunk is tiny, but
        // a slow fetch must not leave the destruction click silent.
        <Suspense fallback={
          // The aria-label names the row: control-has-associated-label searches
          // only shallowly for nested text, so the span's text cannot label the
          // <tr> by itself. The span (not the td) carries role="status" so the
          // wait is announced — a status role directly on the td reds
          // no-interactive-element-to-noninteractive-role (jsx-a11y treats td
          // as interactive).
          <tr aria-label="Opening the destruction record">
            <td colSpan={colCount} style={{ ...LEDGER_CELL, fontSize: FS.sm, color: MUTED, fontFamily: sans }}>
              <span role="status">Opening the destruction record…</span>
            </td>
          </tr>
        }>
          <tr>
            <td colSpan={colCount} style={{ padding:`0 ${SP.md}px`, borderTop: LEDGER_CELL.borderTop }}>
              <DestroySettlementControl save={s} onCancel={() => setDestroyOpen(false)} />
            </td>
          </tr>
        </Suspense>
      )}
    </>
  );
}

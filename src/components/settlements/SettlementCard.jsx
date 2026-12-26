import { Fragment, Suspense, useContext, useId, useMemo, useRef, useState } from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js'; import { tellBroken } from '../../lib/brokenDossier.js'; import { endedAction, usedTool } from '../../lib/usage.js';

// The type-the-name destruction confirm. Lazy: a Library page that never opens
// the row pays nothing for it (mirrors the frozen-export PDF boundary below).
const DestroySettlementControl = lazy(() => import('./DestroySettlementControl.jsx'));

// AUDIT-2.2 — the paid-rights floor: a lapsed plan can always extract what it
// made. A retention-frozen card keeps a read-only PDF export. Lazy so the jsPDF
// chunk stays out of the Library first paint (mirrors CampaignFolder's export).
const recordForExport = (...args) => import('./recordForExport.js').then((m) => m.recordForExport(...args)); // a rumour a share shows stays the one it was
const generateSettlementPDF = (...args) =>
  import('../../utils/generateSettlementPDF.js').then(m => m.generateSettlementPDF(...args));
import { EFFECT_CATEGORIES } from '../../lib/relationshipGraph.js';
import { GOLD, GOLD_TXT, INK, MUTED, BODY, SECOND, BORDER, FS, SP, swatch, sans, serif_ } from '../theme.js';
import { isPlanInactiveSave, isSaveActive } from '../../lib/saveAccess.js';
import { canonPhaseOf } from './helpers.js';
import { settlementSignals, healthPip } from './livingWorldSignals.js';
import LivingWorldSignalRow from './LivingWorldSignalRow.jsx';
import HealthPip from './HealthPip.jsx';
import Button from '../primitives/Button.jsx';
import { useLockedShareStop, LockedSharePress, LockedShareQuestion } from '../gallery/LockedShareStop.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import DeleteConfirmation from '../DeleteConfirmation';
import DeletePress from './DeletePress.jsx';
import SettlementPicture from './SettlementPicture.jsx';
import { ledgerColumns, ledgerFold, LEDGER_PHONE, LEDGER_TIGHT } from './ledgerColumns.js';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { t } from '../../copy/index.js';
import { relColor } from '../../domain/display/relationshipColors.js';
import { leadingCrisisOf } from '../../domain/display/crisesShown.js'; // ROUND 2 (5): the crisis that leads, by rank
import { track, EVENTS } from '../../lib/analytics.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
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

// ── The line's form ───────────────────────────────────────────────────────────
// The Library's list is a register: a real <table> whose rows share column tracks, parted by a rule of ink (no ground,
// no frame, no shadow). The room, the hairlines and the places of the picture, the words and the presses are the sheet's
// (`src/styles/librarySheet.css`, the classes `lib-…`); which columns stand at which width is `ledgerColumns.js`'s.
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
export function SettlementCard({ s, allModifiers, onView, deleteId, setDeleteId, deleteConfirmed, removeFromCampaign, currentCampaignId, regionalCounts, onReactivate, canReactivate, reactivatingId, onCanonize, worldState = null, regionalGraph = null, nameFor, onNavigate, selectMode = false, selected = false, onToggleSelect, showStatus = true }) {
  const mobile = useIsMobile();
  const phone = useIsMobile(LEDGER_PHONE); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) a town is opened and deleted, not changed
  const folded = useIsMobile(ledgerFold(showStatus)); // the size, the standing and the health stand under the name
  const tight = useIsMobile(LEDGER_TIGHT); // the date stands without its hour
  const rowError = useContext(RowError);
  const errorLine = rowError && String(rowError.saveId) === String(s.id) ? rowError.text : null;
  const [destroyOpen, setDestroyOpen] = useState(false);
  const questionId = useId();
  const deleteRef = useRef(null);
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
  // THE FROZEN SETTLEMENT'S DATE (second pass, rows 767 and 803): the day the plan's end deletes it (migration 024), in the
  // British long form. A settlement whose PDF was bought is kept (migration 165) and says only that it is frozen; while
  // that is not known the deletion is said with the exception it has.
  const retentionUntil = frozenUntil(s.retentionExpiresAt);
  // Asked for a frozen row's line and, when its delete question opens, for what the delete would take: yes, no, or not
  // known (a reading still on its way, or failed).
  const bought = useBoughtAnswers((planInactive && !!retentionUntil) || deleteId === s.id ? [s.id] : [])(s.id);
  // The saved-on line: prefer the durable `timestamp` (Supabase updated_at), fall
  // back to the numeric `savedAt` epoch that the local save path always stamps.
  const savedWhen = ts(s.timestamp ?? s.savedAt, !tight);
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
    // these two. A `?.` here would not short-circuit — it would still throw.
    void campaignMutationVersion;
    const state = useStore.getState();
    return {
      deletion: !!state.getSettlementDeletionBlock([s.id]),
      removal: !!(currentCampaignId && state.getCampaignMutationBlock(currentCampaignId)),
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
      await generateSettlementPDF(await recordForExport(record, s.gallery_member_overrides), {
        phase: canonPhaseOf(s),
        ...(s.dossier_edits?.length ? { dossierEdits: s.dossier_edits } : {}), // row 1223: the maker's words, where there are any
        customTraditions: Array.isArray(authoredRites) ? authoredRites : null,
      }); endedAction('export', 'done', { reason: 'pdf' });
    } catch (err) {
      setExportError(t('errors.libraryPdfFail')); tellBroken('export.pdf', err, s.seed ?? null); endedAction('export', 'failed', { reason: 'pdf' });
    } finally {
      setExportBusy(false);
    }
  };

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

  // Memo-line — the settlement's active stressor, the SAME situation summary the
  // dossier header consumes (OutputContainer's stressObj derivation feeds
  // DossierHeaderRow, which renders stressObj.label). Read-only projection over the
  // live settlement blob; a settlement with no active stressor shows no memo-line.
  const stressObj = leadingCrisisOf(s.settlement?.stress);
  // A crisis's name is written with one capital (row 795).
  const memoLine = stressObj?.label ? stressObj.label.charAt(0) + stressObj.label.slice(1).toLowerCase() : null;

  // Whole-row click is a MOUSE-ONLY convenience (the picture with it): the name and "Visit" (and, in select mode, the
  // checkbox) are the real accessible affordances, so the row carries no role/tabindex. Clicks from inside the presses, the
  // select checkbox, the link chips, or the delete confirmation own their own behaviour, so we early-return when the event
  // came from within.
  const fromInteractive = (e) => !!e.target.closest?.('[data-card-actions], [data-card-select], input, button, a');
  // What is pressed on a line is counted in the usage totals (lib/usageCodes.js, "Library"): the act alone, never whose it was.
  // The second press of a double one opens nothing: when a line above goes, this one moves under the pointer, and the second
  // press of its "Delete" would land here (`detail` counts the presses of one click; the keyboard's is 0).
  const openByName = (e) => { if (e.detail > 1) return; usedTool('library', 'picture'); onView?.(s); };
  const handleCardActivate = (e) => {
    if (!active || e.detail > 1 || fromInteractive(e)) return;
    if (selectMode) { onToggleSelect?.(s.id); return; }
    openByName(e);
  };

  // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L3): a register on the paper has no coloured edge (the red rail of a crisis
  // and the gold of the canon went); the crisis and the canon stay readable from the Health and Status words, and in
  // "Select" a chosen row keeps its gold mark beside its checked tally. No row has a ground of its own: a frozen one is told by
  // its words, its presses and its name, which opens nothing.
  const leadRail = selected ? `3px solid ${GOLD}` : `3px solid transparent`;
  // The rows that span a line's whole width (a question, an error) read the same answer as the heads.
  const colCount = ledgerColumns({ phone, folded, showStatus, selectMode }).length;
  const door = useLockedShareStop(s); // EDIT PAGE 2 (4a): a locked, shared town's share can be ended here

  // "DELETE", the one form of it in the Library (DeletePress.jsx), beside "Visit" and of its size. A FROZEN SAVE HAS IT TOO
  // (the owner's order of 2026-12-14, N-145 point 7): the same control and its one confirming question, which unfolds under
  // the line; the hosted side lets its owner erase it (migration 179).
  const canDelete = active || planInactive;
  const asked = deleteId === s.id;
  // The press asks, and a second one, like "Keep", folds the question again.
  const askOrKeep = () => { usedTool('library', asked ? 'delete_kept' : 'delete'); setDeleteId(asked ? null : s.id); };
  const deletePress = (
    <DeletePress ref={deleteRef} name={s.name} asked={asked} question={questionId}
      disabled={!canDelete || mutationBlocks.deletion}
      onClick={() => canDelete && askOrKeep()} />
  );

  // What the line says of the settlement in one word each: its size, its standing in the canon, its health. In columns from
  // `ledgerFold` on; under it one line below the name, "Town, Stable", so that no fact is lost with its column.
  const size = TIER_LABELS[s.tier] || s.tier;
  const canonWord = showStatus && isCanon && <span style={{ ...rubric(mobile), color:GOLD_TXT }}>Canon</span>;
  const destroyedWord = alreadyDestroyed && <span style={{ ...rubric(mobile), color:swatch.danger }}>Destroyed</span>;
  const facts = [
    size && <span style={{ textTransform:'capitalize' }}>{size}</span>,
    health && <HealthPip pip={health}/>,
    canonWord, destroyedWord,
  ].filter(Boolean);

  // THE PRESSES. "Visit" opens the dossier exactly as the name does, wherever the settlement can be opened, on a phone too.
  // What changes a settlement stands before the pair, and never at a phone's width: its editor (Edit mode's door sets the
  // editor's transient mode and opens the same dossier), the canon and its destruction (both behind CANONIZE_LINE_SHOWN,
  // config/bookmarkLines.js) and, inside a campaign's folder, the way out of it. A settlement is added to a campaign, or
  // moved, by "Select" and "Add to campaign".
  const editPress = active && !phone && canEditSettlement && (
    <Button variant="secondary" size="sm" onClick={enterEditMode} aria-label={t('edit.shell.enterNamed', { name: s.name })}>
      {t('edit.shell.enter')}
    </Button>
  );
  const changes = !active || phone ? [] : [
    tight && editPress && <Fragment key="edit">{editPress}</Fragment>,
    CANONIZE_LINE_SHOWN && !isCanon && (
      <Button key="canonize" variant="secondary" size="sm" onClick={() => onCanonize?.(s)} aria-label={`Canonize ${s.name}`}>Canonize</Button>
    ),
    // Canon destruction. A different act from Delete: the save stays, and the settlement's own timeline records that the
    // place was destroyed. One-way, so the press only OPENS the type-the-name row below rather than firing anything.
    // Offered on a canonized settlement that still stands. No native title= tooltip (shrink-only census): the row it opens
    // carries the full consequence copy before anything fires.
    CANONIZE_LINE_SHOWN && isCanon && !alreadyDestroyed && (
      <Button key="destroy" variant="secondary" size="sm" onClick={() => setDestroyOpen(true)} aria-label={`Record its destruction: ${s.name}`}>
        Record its destruction
      </Button>
    ),
    currentCampaignId && (
      <Button key="remove" variant="secondary" size="sm" disabled={mutationBlocks.removal}
        onClick={() => removeFromCampaign(currentCampaignId, s.id)} aria-label={`Remove from campaign: ${s.name}`}>
        Remove from campaign
      </Button>
    ),
  ].filter(Boolean);
  const presses = (
    // a fourth press is one too many beside a long name, and beside the column "Status" or on a tablet a third is: what changes the
    // settlement then stands above the pair
    <div data-card-actions className={`lib-acts${changes.length && (editPress || showStatus) ? ' lib-acts--many' : ''}`}>
      {!active && planInactive ? (
        // Reactivation stands in place of "Visit" for a frozen settlement, which does not open.
        <>
          <div className="lib-acts__row">
            <Button variant="gold" size="sm" onClick={() => onReactivate?.(s)} disabled={!canReactivate || reactivatingId === s.id} busy={reactivatingId === s.id}>
              {reactivatingId === s.id ? 'Reactivating…' : 'Reactivate'}
            </Button>
          </div>
          <div className="lib-acts__row">
            {/* AUDIT-2.2 — read-only extraction, always available on a frozen save even without an active plan; it never
                resumes the simulation. Before launch it is the launch teaser for every non-staff account (X-53,
                LaunchGatedExport). */}
            <LaunchGatedExport>
              <Button variant="secondary" size="sm" onClick={handleExportFrozen} disabled={exportBusy} busy={exportBusy}>
                {exportBusy ? 'Making the PDF…' : 'Export PDF'}
              </Button>
            </LaunchGatedExport>
            {deletePress}
          </div>
        </>
      ) : (
        <>
          {changes.length > 0 && <div className="lib-acts__row lib-acts__row--changes">{changes}</div>}
          <div className="lib-acts__row">
            {!tight && editPress}
            <span className="lib-pair">
              {active && <Button variant="secondary" size="sm" onClick={(e) => { if (e.detail > 1) return; usedTool('library', 'visit'); onView(s); }} aria-label={`Visit ${s.name}`}>Visit</Button>}
              {deletePress}
            </span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Mouse-only convenience: keyboard/SR users open by the name or by "Visit", so the row carries NO role/tabindex — a
          keyboard handler here would re-create a nested-interactive ARIA violation. */}
      <tr
        data-testid="settlement-card"
        data-line={s.id}
        onClick={handleCardActivate}
        style={{ cursor: active ? 'pointer' : 'default', opacity: active || planInactive ? 1 : 0.68 }}
      >
        {selectMode && (
          // The margin tally — the select checkbox re-vehicled to the ledger's
          // left margin (SAME handler). The padded label widens the ~16px box
          // toward the ~44px target without changing the visible control.
          <td className="lib-tally" style={{ borderLeft: leadRail }}>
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
              <span aria-hidden="true" style={{ width:18, height:18, boxSizing:'border-box', flexShrink:0, display:'inline-flex', alignItems:'center', justifyContent:'center', border:`1px solid ${selected ? 'var(--oc-ink-deepest)' : 'var(--oc-btn-border)'}`, background: selected ? 'var(--oc-ink-deepest)' : 'transparent', color:'var(--sem-page-bg)', fontSize:chromeFontSize(FS.xs, mobile), fontWeight:800, lineHeight:1, opacity: active ? 1 : 0.5 }}>{selected ? '✓' : ''}</span>
            </label>
          </td>
        )}

        {/* ── Settlement — its picture, and beside it the words: the name, the facts where they are folded, the crisis, the
            date; the retained living-world detail stacks below (self-gating, nothing when dormant). At a phone's width the
            presses stand under the words, in the same cell. */}
        <td>
          <div className="lib-line">
            <SettlementPicture s={s} phone={phone} />
            <div className="lib-words">
              {/* The name is a real heading so screen-reader users navigate row-by-row.
                  THE NAME OPENS IT (LIBRARY SHEET 1, L4): the settlement's name is a link, spoken "Visit" and the name, as the press beside it. A long
                  one wraps, inside a word if it must, so no line runs past the sheet at any width. */}
              <h3>
                {active
                  ? <Button variant="ghost" size="sm" onClick={openByName} aria-label={`Visit ${s.name}`}
                      style={{ display:'inline', padding:0, border:0, minHeight:0, maxWidth:'100%', whiteSpace:'normal', overflowWrap:'anywhere', textAlign:'left', fontFamily:serif_, fontSize:'inherit', fontWeight:'inherit', lineHeight:'inherit', color:INK, textDecorationLine:'underline', textDecorationColor:BORDER, textDecorationThickness:'1px', textUnderlineOffset:'0.2em' }}>{s.name}</Button>
                  : s.name}
              </h3>
              {folded && facts.length > 0 && (
                <div className="lib-facts" style={{ color:BODY }}>
                  {facts.map((fact, i) => <span key={i}>{fact}{i < facts.length - 1 && ', '}</span>)}
                </div>
              )}
              {/* Memo-line — the settlement's live situation, upright, at the size of the date under it (second pass, row 795). */}
              {memoLine && <div style={{ color:SECOND }}>{memoLine}</div>}
              {/* Save metadata. Dropped entirely when no parseable timestamp exists, so an absent or malformed date never
                  renders as "Invalid Date" (defect 7b). ON ONE LINE (FIXES 4, unit (LD)); without its hour under LEDGER_TIGHT. */}
              {savedWhen && <div className="lib-when" style={{ color:BODY }}>Updated {savedWhen}</div>}

              {/* STRIP-1 (owner ruling, ODQ §725): a line carries no settlement-map imagery; its picture is the one its maker
                  shares it with, or the painting of its size. */}
              {/* Living-world signal row (self-gating — nothing for a peaceful card). */}
              <LivingWorldSignalRow model={signals} />
              {!active && (
                // ON THE PAPER (CARDS 3, AA-9 point 4; the notice's form, the chair's ruling of 06:56 UTC): one line in the second
                // ink under the kit's hairline; no ground.
                <div style={{ color:BODY, borderTop:`1px solid ${OINK.hairline}`, padding:'3px 0 2px', alignSelf:'flex-start' }}>
                  Frozen.{retentionUntil && bought !== true && <> Reactivate it before <strong>{retentionUntil}</strong>, or it is deleted{bought === null && ', unless you bought its PDF'}.</>}
                </div>
              )}
              {/* EDIT PAGE 2 (the chair's ruling (4a)): a locked town that is shared can still end its share, here */}
              <div className="lib-flush"><LockedSharePress door={door} /></div>
              {/* AUDIT-2.2 — a failed read-only export is surfaced here (not silent). */}
              {exportError && (
                <div role="alert" style={{ fontSize:chromeFontSize(FS.xs, mobile), color:swatch.danger, fontFamily:sans }}>{exportError}</div>
              )}
              {/* Blocked-reactivation recovery — when the slots are full, the reason +
                  the path forward render as a VISIBLE line (not the hover-only title),
                  scoped to the blocked state so reactivatable/active rows stay clean. */}
              {!active && planInactive && !canReactivate && (
                <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', color:BODY }}>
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
                        return <span key={ni} style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:500, color:SECOND, background:`${nc}12`, padding:'1px 6px', overflowWrap:'anywhere' }}>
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
              {phone && presses}
            </div>
          </div>
        </td>

        {/* ── Tier */}
        {!folded && (
        <td className="lib-size">
          <span style={{ color:BODY, textTransform:'capitalize' }}>{size}</span>
        </td>
        )}

        {/* ── Phase: CANON as a small-caps rubric; a saved settlement not yet canon says nothing (every row is a saved
            settlement; never "Draft": the chair's T-43 point 6 (b)), the stored phase and its names unchanged. A destroyed
            settlement stacks a danger rubric UNDER its phase word: destruction is a
            LIFECYCLE fact, and the Phase column is this row's single lifecycle
            encoding (a second encoding elsewhere is the
            exact defect the 2026-07-22 legibility wave removed). Stacked rather than
            substituted so the phase word survives: a destroyed row still says
            whether its names are locked. This is the visible half of
            DestroySettlementControl's promise that the dossier "stays in your
            library, marked destroyed"; it reads off the SAME `alreadyDestroyed`
            derivation that hides the destroy affordance, so the mark appears in the
            same repaint the affordance disappears in. A standing row renders exactly
            as before — the guard yields nothing. */}
        {!folded && showStatus && (
        <td className="lib-status">
          {canonWord}
          {destroyedWord && <div style={{ marginTop:2 }}>{destroyedWord}</div>}
        </td>
        )}

        {/* ── Health — the one word for its health (Stable / Strained / Vulnerable
            / Critical; domain/state/healthWord.js), via HealthPip. The
            bare dash previously swallowed every non-attention band (a Strained
            town read as blank); now a settlement with derivable state always
            carries its plain band word (legibility wave, 2026-07-22). The dash
            remains only when no system-state can be derived. */}
        {!folded && (
        <td className="lib-health">
          {health
            ? <HealthPip pip={health}/>
            : <span aria-hidden="true" style={{ color:MUTED }}>–</span>}
        </td>
        )}

        {/* ── The presses, at the line's right end */}
        {!phone && <td className="lib-actcell">{presses}</td>}
      </tr>

      {/* Row 798: what went wrong with this settlement, under it. */}
      {errorLine && <tr aria-label={errorLine}><td colSpan={colCount} className="lib-under"><div role="alert" style={{ fontSize:FS['14'], color:swatch.danger, fontFamily:sans }}>{errorLine}</div></td></tr>}

      {/* EDIT PAGE 2 (4a, cure (ii)): the door's question, a full-width ledger row under the card's row */}
      {door.asking && <tr><td colSpan={colCount} className="lib-under"><LockedShareQuestion door={door} /></td></tr>}

      {/* Delete confirmation — a full-width ledger row in the page's flow, right under its line. After "Keep" the writing mark
          goes back to the press that asked. */}
      {asked && (
        <tr>
          <td colSpan={colCount} className="lib-under" id={questionId}>
            <DeleteConfirmation
              entityName={s.name}
              details={deleteDetails([s], [bought])}
              confirmLabel="Delete" cancelLabel="Keep"
              onConfirm={() => deleteConfirmed(s.id)}
              onCancel={() => { askOrKeep(); deleteRef.current?.focus(); }}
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
            <td colSpan={colCount} className="lib-under" style={{ fontSize: FS.sm, color: MUTED, fontFamily: sans }}>
              <span role="status">Opening the destruction record…</span>
            </td>
          </tr>
        }>
          <tr>
            <td colSpan={colCount} className="lib-under">
              <DestroySettlementControl save={s} onCancel={() => setDestroyOpen(false)} />
            </td>
          </tr>
        </Suspense>
      )}
    </>
  );
}

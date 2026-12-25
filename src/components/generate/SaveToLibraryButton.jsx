/**
 * SaveToLibraryButton.jsx — Save-to-library / save-as-signup action.
 *
 * Extracted byte-for-byte from GenerateWizard.jsx. When the user can save,
 * persists the dossier via savesService. When they can't (anonymous or at
 * cap), renders the P101 / X-3 "free account" door that stashes a pending
 * save intent and opens the auth flow.
 */

import { useRef, useState, useSyncExternalStore } from 'react'; import { sendReason } from '../../lib/usageReasons.js'; import { endedAction, tookTime } from '../../lib/usage.js';
import { saves as savesService } from '../../lib/saves.js';
import { t } from '../../copy/index.js';
import { writeDraft, clearDraft, readDraft } from '../../lib/pendingSaveDraft.js';
import { useStore } from '../../store';
import { createdAfter } from '../../store/lineAfter.js';
import { isOut, onOut, outWhile, sameSettlement, standingMark } from '../../store/saveUnderWay.js';
import { activeSaveCount } from '../../lib/saveAccess.js';
import { SIGNIN_ADDRESS_MODE } from '../../lib/routes.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { sans, FS, SP, swatch } from '../theme.js';
import Button from '../primitives/Button.jsx';

// isMobile is part of the public prop contract (callers still pass it); the
// responsive padding it drove now lives in the Button primitive's size, so the
// value is intentionally unused here — aliased to _isMobile to keep lint clean.
// `as` is the control it draws with, its one prop of form (the house button by default; the dossier's bookmarks hand their own,
// organic/DraftActions.jsx): what it does, gates and says is the same with either.
export function SaveToLibraryButton({ settlement, canSave, isMobile: _isMobile, onSignIn, as: Control = Button }) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pressError, setPressError] = useState(null);
  const savingRef = useRef(false);
  // a roll of the people or the history under way: what it brings would not be in the save (store/saveUnderWay.js)
  const rolling = useSyncExternalStore(onOut, () => isOut('roll'), () => false);
  // Stamp the active save id after a successful save so the exit dialog stops
  // calling a saved draft unsaved and the durable-purchase rung advances (finding
  // components-shell-commerce-2). The freshly-saved row itself surfaces on the
  // next library hydration (savesService.list → setSavedSettlements).
  const setActiveSaveId = useStore(s => s.setActiveSaveId);
  // A FULL LIBRARY IS SAID AS A FULL LIBRARY (the nineteenth chair's ruling of 2026-12-14, 01:13 UTC): at the cap
  // "Try once more" is false. The fact is the product's own: the active count against maxSaves(), or, where the
  // library is not loaded, the server's own refusal (migration 014: "save limit reached").
  const savedSettlements = useStore(s => s.savedSettlements);
  const maxSaves = useStore(s => s.maxSaves);
  // The door's words promise a free account, so the pop-up it opens asks for create account (E-32 point 3).
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // A SAVED DRAFT IS NOT OFFERED ITS SAVE AGAIN (the chair's message of 17:09 UTC on 2026-12-15, DRAFT ACTIONS 7's S3): a second
  // press creates a second saved settlement (savesService.save is a create), so while this draft is the active saved settlement
  // (the id stamped below; a new draft clears it, store/settlementSlice.js) the control is the quiet state "Saved to Library".
  const activeSaveId = useStore(s => s.activeSaveId);
  // THE SAVE'S SLIP IS SAID HERE, BY THE CONTROL (POP-UPS 6, unit (7), S1; it was a layer fixed at the window's foot, App.jsx):
  // the sentence a save fulfilled after sign-up leaves in the store (store/index.js; App.jsx clears it after eight seconds).
  const slip = useStore(s => s.onboardingNudge);
  // THE SAVE PROMISED AT SIGN-IN THAT FAILED (row 1026): the same two sentences, in the same place, until the next press.
  const promised = useStore(s => s.signupSaveError);
  const saveError = pressError || (promised && settlement && promised.name === settlement.name ? t(`errors.${promised.says}`) : null);
  const setSaveError = (error) => { if (promised) useStore.setState({ signupSaveError: null }); setPressError(error); };
  const said = slip ? (
    <div role="status" style={{ color: 'var(--oc-ink-secondary)', fontSize: FS['14'], fontFamily: sans, maxWidth: 420, textAlign: 'center' }}>
      {slip}
    </div>
  ) : null;

  const handleSave = async () => {
    if (!settlement || savingRef.current || isOut('roll')) return;
    savingRef.current = true;
    setSaveError(null);
    setSaving(true);
    // WHAT THE PRESS SAVES, MARKED: the answer may come when it stands here no more (store/saveUnderWay.js)
    const pressed = standingMark(useStore.getState?.());
    await outWhile('save', (async () => { try {
      // V2 DEFAULT-MINT (create chokepoint 1/3): a newly-saved settlement mints
      // layout v2 onto its fresh blob. The lazy import belongs inside this
      // try/finally so a chunk-load failure cannot strand the button as Saving.
      const { newSettlementMapEdits } = await import('../../domain/townMap/mapEdits.js');
      const minted = settlement.mapEdits ? settlement : { ...settlement, mapEdits: newSettlementMapEdits() };
      const payload = {
        name: minted.name || 'Untitled settlement',
        tier: minted.tier || 'unknown',
        settlement: minted,
        config: minted._config || null,
      };
      // Safety net: stash the dossier locally BEFORE the network call. If the
      // save stalls, the empty-state can restore it after a reload.
      const owner = useStore.getState?.().auth?.user?.id;
      writeDraft(payload, owner);
      const began = Date.now(); const saveId = await savesService.save(payload); endedAction('save', 'done', { ms: Date.now() - began }); tookTime('save', Date.now() - began);
      // Bind the returned id into the store BEFORE the success chrome so a
      // re-render sees the draft as saved (activeSaveId set).
      const stands = standingMark(useStore.getState?.()) === pressed;
      if (stands && typeof setActiveSaveId === 'function') setActiveSaveId(saveId);
      // (31): the Library's own read, so the saved row reaches the store without leaving the page (store/freshSaveListRead.js).
      import('../../store/freshSaveListRead.js').then(({ readListAfterFreshSave }) => readListAfterFreshSave(saveId)).catch(() => {});
      // The campaign chosen on the Forge page (MEND 1, unit (E)): at the first save alone, and never waited on.
      if (activeSaveId == null) createdAfter(useStore.getState, saveId, 'forged', minted);
      if (activeSaveId == null) import('../../store/joinChosenCampaign.js').then(({ joinChosenCampaign }) => joinChosenCampaign({ saveId, config: payload.config, store: useStore, name: payload.name })).catch(() => {});
      if (stands) {
        setSaved(true);
        clearDraft();
        setTimeout(() => setSaved(false), 3000);
      } else {
        // discarded, or another stands: it is in the Library all the same, with the notes typed on it, and the page stays as it is
        if (sameSettlement(readDraft(owner)?.settlement, minted)) clearDraft();
        import('../../store/notesDraft.js').then(({ useNotesDraft, draftKeyOf, identityOf, claimNotes }) => {
          const words = useNotesDraft.getState().drafts[draftKeyOf(settlement)];
          if (words) claimNotes(saveId, words, identityOf(settlement));
        }).catch(() => {});
      }
      // F34 — this is a REAL save chokepoint. Fire the first_save/third_save
      // pricing moment + 'saved' research capture here (the dead store
      // saveSettlement action used to host them). Fire-and-forget.
      import('../../store/saveMoments.js')
        .then(({ recordSaveMomentForActiveSave }) =>
          recordSaveMomentForActiveSave({ saveId, settlement, store: useStore }))
        .catch(() => { /* never block the save */ });
    } catch (e) {
      console.error('Save failed:', e); tellBroken('save.first', e, settlement._seed);
      const max = typeof maxSaves === 'function' ? maxSaves() : Infinity;
      const full = (Number.isFinite(max) && activeSaveCount(savedSettlements) >= max)
        || /save limit reached/i.test(String(e?.message || ''));
      setSaveError(t(full ? 'errors.libraryFull' : 'errors.saveFailed')); endedAction('save', full ? 'refused' : 'failed', { reason: full ? 'limit' : sendReason(e) });
    } finally {
      savingRef.current = false;
      setSaving(false);
    } })());
  };

  // P101 / X-3 — Save-as-signup. When the user can't save (anonymous,
  // or hit the per-tier cap), instead of a disabled tombstone we render
  // an active "free account" door. Clicking stashes the current dossier
  // as a pending intent, opens the AuthModal, and on success the auth
  // intent registry fires savesService.save with the same payload —
  // the user lands back to a saved settlement.
  if (!canSave) {
    const handleSignupSave = async () => {
      if (!settlement || savingRef.current) return;
      savingRef.current = true;
      setSaving(true);
      setSaveError(null);
      try {
        // Arm the intent BEFORE opening auth. Opening first allowed a fast
        // sign-in to finish while these lazy chunks were still loading, so the
        // SIGNED_IN consumer saw no intent and silently lost the promised save.
        const [{ setPending, INTENTS }, { newSettlementMapEdits }, { useNotesDraft, draftKeyOf, identityOf }] = await Promise.all([
          import('../../lib/authIntents.js'),
          import('../../domain/townMap/mapEdits.js'),
          import('../../store/notesDraft.js'),
        ]);
        // V2 DEFAULT-MINT (create chokepoint 1/3, anon→signup arm): the post-signup save
        // (store/index.js SAVE_SETTLEMENT handler) persists this stashed settlement verbatim,
        // so mint v2 here too — a new save mints v2 whether the user is signed in or not.
        const minted = settlement.mapEdits ? settlement : { ...settlement, mapEdits: newSettlementMapEdits() };
        // the notes typed on this settlement ride with it (row 1154): the save after the sign-in writes them
        const words = useNotesDraft.getState().drafts[draftKeyOf(settlement)];
        setPending(INTENTS.SAVE_SETTLEMENT, {
          name: minted.name || 'Untitled settlement',
          tier: minted.tier || 'unknown',
          settlement: minted,
          config: minted._config || null,
          ...(words ? { notes: { words, of: identityOf(settlement) } } : {}),
        });
        if (typeof onSignIn === 'function') onSignIn();
        setAuthModalOpen?.(true, SIGNIN_ADDRESS_MODE.register);
        endedAction('save', 'refused', { reason: useStore.getState().auth?.user ? 'limit' : 'signed_out' }); // Analytics + auth flow open
        import('../../lib/analytics.js').then(({ Funnel, EVENTS }) => {
          Funnel.track(EVENTS.SAVE_BUTTON_CLICKED, { tier: settlement.tier });
          Funnel.track(EVENTS.SAVE_SIGNUP_INTENT_OPENED, { tier: settlement.tier });
        }).catch(() => { /* analytics must never affect auth */ });
      } catch (error) {
        console.error('Could not prepare save-after-sign-in:', error); tellBroken('save.first', error, settlement._seed);
        setSaveError(t('errors.saveFailed'));
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.xs }}>
        <Control
          variant="gold"
          size="lg"
          onClick={handleSignupSave}
          disabled={saving}
          busy={saving}
          // THE HOUSE BUTTON KEEPS ITS HOVER TITLE (POP-UPS 8, the small list's point (1)): the line form's "?" left with its note;
          // the house button drew no "?", and its title is restored letter for letter. The line form carries none.
          title={Control === Button ? 'Saves once you sign in.' : undefined}
        >
          {/* THE NOUN FOLLOWS THE TIER (ODQ §934.22 item 3): this door asked a village of
            * 633 to save a 'town'. `tierNounFor` refuses a tier this build does not know,
            * and the fallback is the product's own word rather than a guessed rung. */}
          {/* IN THE BOX the line reads as the signed-in save reads (the owner's words of 2026-12-15, X-4 point 2 (c)); the house
            * button, where any other host draws it, keeps the door's own words. */}
          {saving ? 'Preparing to save…' : Control === Button
            ? t('save.signupButton', { tierNoun: thorpePrinted(tierNounFor(settlement?.tier)) || 'settlement' })
            : 'Save to Library'}
        </Control>
        {said}
        {saveError && (
          <div role="alert" style={{ color: swatch.danger, fontSize: FS['14'], fontFamily: sans, maxWidth: 420, textAlign: 'center' }}>
            {saveError}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.xs }}>
      <Control
        variant="success"
        size="lg"
        onClick={handleSave}
        disabled={saving || saved || rolling || (activeSaveId != null && Control !== Button)}
        quiet={Control !== Button && !saving && (saved || activeSaveId != null) ? true : undefined}
      >
        {saved || (activeSaveId != null && Control !== Button && !saving) ? 'Saved to Library' : saving ? 'Saving…' : 'Save to Library'}
      </Control>
      {said}
      {saveError && (
        <div role="alert" style={{ color: swatch.danger, fontSize: FS['14'], fontFamily: sans, maxWidth: 420, textAlign: 'center' }}>
          {saveError}
        </div>
      )}
    </div>
  );
}
import { thorpePrinted } from '../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { tellBroken } from '../../lib/brokenDossier.js';

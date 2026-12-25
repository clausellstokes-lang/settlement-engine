/**
 * store/index.js — Unified Zustand store, one slice per domain (the create*Slice
 * spreads below are the authoritative census; the old "14 slices" header count
 * rotted to 18 unnoticed, so no count is transcribed here).
 *
 * Slices:
 *   auth              – user session, tier (anon / free / premium), permissions
 *   config            – settlement configuration, tier-gated by auth
 *   toggles           – institution / service / goods toggles
 *   settlement        – current + saved settlements, reactive-update state
 *   ai                – narrative layer, daily-life, generation state
 *   neighbour         – neighbour links, imported neighbour, cross-settlement effects
 *   map               – Fantasy World Map bridge state, selected burg, supply-chain overlays
 *   credits           – credit balance, transaction history
 *   campaign          – campaign folders + per-settlement campaign state, settlement-clock bridge
 *   campaignRegional  – campaign regional graph + channels + cross-settlement impacts/stressors
 *   campaignWorldPulse– campaign world-pulse simulation (preview/advance/proposals/undo)
 *   customContent     – user-authored institutions / resources / trade routes
 *   corpusFactory     – generation-time content corpus factory state
 *   instantWorld      – the instant-world (one-click realm) flow state
 *   onboarding        – the session nudge-toast channel (the first-run coach was
 *                       retired 2026-07-27; teaching lives in the guidance registry)
 *   ui                – cross-cutting UI flags (modals, wizard step / mode)
 *   displayPrefs      – PERSISTED device-scoped display preferences (uiSlice's
 *                       persisted counterpart; see that slice's header)
 *   accountImport     – the "Import my data" write pipeline (batch + rollback)
 *   fogEdit           – map fog-of-war editing state
 *
 * Usage:
 *   import { useStore } from '../store';
 *   const config = useStore(s => s.config);
 *   const updateConfig = useStore(s => s.updateConfig);
 */

import { create } from 'zustand'; import { sendReason } from '../lib/usageReasons.js'; import { endedAction } from '../lib/usage.js';
import { immer } from 'zustand/middleware/immer';
import { createJSONStorage, devtools, persist, subscribeWithSelector } from 'zustand/middleware';

import { createAuthSlice }       from './authSlice.js';
import { createConfigSlice }     from './configSlice.js';
import { createToggleSlice }     from './toggleSlice.js';
// normalizeServicesToggles rides a SEPARATE import (not the createToggleSlice
// line) so the operationRegistry census walker — which derives the composed-slice
// file list from the `import { createXSlice }` lines — still recognises this slice.
import { normalizeServicesToggles } from './toggleSlice.js';
import { adoptPublicProseAck } from './settlementSlice.js';
import { createSettlementSlice } from './settlementSlice.js';
import { createAiSlice }         from './aiSlice.js';
import { createNeighbourSlice }  from './neighbourSlice.js';
import { createMapSlice }        from './mapSlice.js';
import { createCreditsSlice }      from './creditsSlice.js';
import { createCampaignSlice }     from './campaignSliceEntry.js';
import { createCampaignRegionalSlice } from './campaignRegionalSliceEntry.js';
import { createCampaignWorldPulseSlice } from './campaignWorldPulseSliceEntry.js';
import { createCustomContentSlice } from './customContentSlice.js';
import { createCorpusFactorySlice } from './corpusFactorySlice.js';
import { createInstantWorldSlice }  from './instantWorldSlice.js';
import { createOnboardingSlice }    from './onboardingSlice.js';
import { createUiSlice }            from './uiSlice.js';
import { createDisplayPrefsSlice }  from './displayPrefsSlice.js';
import { createAccountImportSlice } from './accountImportSlice.js';
// W-H4 — the DM's three verbs over the world NPC ledger, plus their inverse. Thin and
// eager by construction: the bodies dynamic-import on first use.
import { createNpcVerbsSlice }      from './npcVerbsSlice.js';
import { mergePersistedState }     from './persistMerge.js';
import { partializeStoreState, PERSIST_KEY } from './persistProjection.js'; import { townInItsTab } from './tabDraft.js';
import { setCustomContentSource }   from '../lib/customContentSource.js';
import { setCrashForensics }        from '../lib/errorReporter.js';
import { buildCrashForensics }      from '../lib/crashForensics.js';
import { saves as savesService }    from '../lib/saves.js'; import { holdStore } from './heldStore.js'; import { createdAfter } from './lineAfter.js'; import { outWhile, sameSettlement, standingMark } from './saveUnderWay.js';

/**
 * THE PERSIST DOOR, MADE NON-FATAL (2026-09-18).
 *
 * zustand's persist calls setItem inside the store's own `set`, so a throw from
 * localStorage propagates straight out of whatever action wrote — including the
 * generation action. That was survivable while the blob was a few kB of config;
 * it is not now that an ANONYMOUS DRAFT rides it (store/persistProjection.js),
 * because a quota error is a real outcome for a world-sized value and a
 * generation that throws on its last line is the worst possible failure.
 *
 * So every door is wrapped: a blocked, full, or absent localStorage degrades to
 * "this device does not remember", never to a broken generate. Behaviourally
 * identical to the default `createJSONStorage(() => localStorage)` in every case
 * where localStorage works.
 */
export const resilientLocalStorage = {
  getItem: (name) => {
    try { return globalThis.localStorage?.getItem(name) ?? null; } catch { return null; }
  },
  setItem: (name, value) => {
    // QuotaExceededError, Safari private mode, a blocked third-party context.
    try { globalThis.localStorage?.setItem(name, value); } catch { /* the device just does not remember */ }
  },
  removeItem: (name) => {
    try { globalThis.localStorage?.removeItem(name); } catch { /* nothing to undo */ }
  },
};

export const useStore = create(
  devtools(
    subscribeWithSelector(
      persist(
        immer((set, get) => ({
          ...createAuthSlice(set, get),
          ...createConfigSlice(set, get),
          ...createToggleSlice(set, get),
          ...createSettlementSlice(set, get),
          ...createAiSlice(set, get),
          ...createNeighbourSlice(set, get),
          ...createMapSlice(set, get),
          ...createCreditsSlice(set, get),
          ...createCampaignSlice(set, get),
          ...createCampaignRegionalSlice(set, get),
          ...createCampaignWorldPulseSlice(set, get),
          ...createCustomContentSlice(set, get),
          ...createCorpusFactorySlice(set, get),
          ...createInstantWorldSlice(set, get),
          ...createOnboardingSlice(set),
          ...createUiSlice(set, get),
          ...createDisplayPrefsSlice(set, get),
          ...createAccountImportSlice(set, get),
          ...createNpcVerbsSlice(set, get),
        })),
        {
          // Taken from the projection (persistProjection.js). One spelling.
          name: PERSIST_KEY,
          // The default storage with every access wrapped — see the comment on
          // resilientLocalStorage above.
          // …and a visitor's town not saved parted from the rest, into the tab's own storage (tabDraft.js).
          storage: townInItsTab(createJSONStorage(() => resilientLocalStorage)),
          // store-6: an explicit persist version + a migrate hook, so a future
          // persisted-shape change has a real upgrade seam instead of silently
          // forking returning users. v2 adds the JSON-safe, field-level config
          // intent record used by content-environment defaults. Its legacy
          // inference and config-key backfill are handled structurally by
          // `merge` below, which runs on every rehydrate regardless of version.
          version: 2,
          migrate: (persistedState /* , fromVersion */) => persistedState,
          // store-6: zustand's DEFAULT merge is a SHALLOW top-level spread
          // ({ ...current, ...persisted }), so a returning user's persisted `config`
          // object REPLACES DEFAULT_CONFIG wholesale — any key added to DEFAULT_CONFIG
          // after they last saved reads `undefined` for them (a silent config-shape
          // fork between cohorts that reaches the generator as input). mergePersistedState
          // deep-merges config (and the four toggle maps) OVER their defaults so a
          // returning user's missing keys backfill to what a fresh user gets, while the
          // top-level spread still restores every other slice's methods + state.
          merge: mergePersistedState,
          // Persist only lightweight, user-owned, device-local data. The named
          // projection is independently executable so capability symbols and
          // owner/session state cannot enter storage unnoticed.
          partialize: partializeStoreState,
          // On rehydrate: always start the Create page at the mode picker.
          // (Also wipes any stale wizardMode persisted by older builds.) AND heal
          // legacy service toggles keyed under the pre-Stage-2b display-name form
          // into the current svcKey form. store-lifecycle: servicesToggles IS
          // persisted (partialize below), but the normalize migration ran on NO
          // product path — the hydrateServicesToggles action was never invoked and
          // save-load wrote the bag raw — so a returning user's saved service prefs
          // silently stopped applying and never self-healed. This is the single
          // rehydrate chokepoint the migration's own docstring prescribes; the pass
          // is pure + idempotent, so a bag already in the new form normalizes to
          // itself (no churn for the common case).
          onRehydrateStorage: () => (state) => {
            if (!state) return;
            state.wizardStep = 0;
            state.wizardMode = null;
            state.servicesToggles = normalizeServicesToggles(state.servicesToggles);
            // GOVERNMENT ONE 3: a draft kept from before the government left the list of powers comes in folded, once the door is
            // loaded (it is kept off first paint); a town put on the page meanwhile is not touched
            const kept = state.settlement;
            if (kept?.powerStructure && !kept.powerStructure.seat) {
              import('../domain/openSettlement.js').then(({ foldSeat }) => {
                if (useStore.getState().settlement === kept) useStore.setState({ settlement: foldSeat(kept) });
              }).catch(() => { /* the draft stands as it was kept */ });
            }
          },
        },
      ),
    ),
    { name: 'SettlementForge' },
  ),
);

// THE ANONYMOUS-DRAFT GATE HAS NO READ HALF TO WIRE HERE, and that is the point
// of the 2026-09-18 rule. A subscription on the first `auth.loading` true→false
// edge used to drop an adopted draft once the session resolved signed-in; that
// edge is not the boot question (authSignIn and authSignUp drive it too), so the
// spend moved into initAuth, and then needed a sign-in retraction, a
// sessionStorage stash across OAuth redirects and a whole-settlement clear to be
// correct. None of it exists now: the world carries its own `draftOrigin` and the
// projection reads it (store/persistProjection.js), so every boot simply adopts
// what the device kept and nothing is ever taken off the screen.

// Wire the dependencyEngine to read customContent from this store.
// This is the only edge that connects the (store-agnostic) generator's
// custom-content lookup back to the live app state. Done here, at the
// store, rather than inside dependencyEngine itself — that keeps the
// generator side free of any zustand/react import and makes it
// runnable headlessly (snapshot tests, scripts, server jobs).
// DE-EAGER (2026-07-19): the wiring goes through the tiny EAGER seam
// (lib/customContentSource.js), NOT dependencyEngine directly — a static
// import of dependencyEngine here dragged the whole registry (~41 KB) into
// the first-paint closure. The lazy registry reads the getter off the seam
// when it loads with its real consumers.
setCustomContentSource(() => useStore.getState().customContent); holdStore(useStore); // the notes' lazy leaf reads the store there (store/heldStore.js)

// R-14 CRASH FORENSICS: register the reproduction-coordinate provider so any
// client error report carries the active world's seed + tick + flags_on. Reads
// only scalars off the live state; errorReporter whitelists again before send —
// never world state, never PII. (errorReporter stays store-free; the store
// injects the reader, mirroring the custom-content seam above.)
setCrashForensics(() => buildCrashForensics(useStore.getState()));

// ── P101 / X-3 — Auth intent handlers ───────────────────────────────────
// Register handlers for post-auth pending intents. Keep authIntents itself
// lazy so GenerateWizard/authSlice do not create a mixed static/dynamic
// chunk that Vite has to warn about.
export function registerAuthIntentHandlers({ registerHandler, INTENTS }) {
  // "Write a message" on a person's page in the Gallery: the writing page with the name filled in. Nothing is sent.
  registerHandler(INTENTS.WRITE_MESSAGE, async (payload) => {
    const [{ navigatePath }, { isPublicName, writeToPath }] = await Promise.all([import('../hooks/useRoute.js'), import('../lib/routes.js')]);
    if (isPublicName(payload?.name)) navigatePath(writeToPath(payload.name));
    return true;
  });
  registerHandler(INTENTS.SAVE_SETTLEMENT, async (payload, ctx) => {
    if (!payload || !payload.settlement) return null;
    useStore.setState({ signupSaveError: null });
    let raiseLine = () => {};
    const lineRaised = new Promise((resolve) => { raiseLine = () => resolve(undefined); });
    try {
      const stood = standingMark(useStore.getState());
      const result = await outWhile('save', savesService.save({
        name: payload.name || 'Untitled settlement',
        tier: payload.tier || 'unknown',
        settlement: payload.settlement,
        config: payload.config || null,
      }));
      // ⭐ BIND THE NEW SAVE ID THROUGH THE SAME DOOR EVERY OTHER CREATE
      // CHOKEPOINT USES (2026-09-18). setActiveSaveId → bindActiveSaveId does what
      // this handler needs and did not: it CLAIMS the world in the editor for
      // the account (claimSettlementForAccount). Without the claim the world the
      // visitor just signed up to keep was still recorded as this device's
      // ANONYMOUS draft, so the next sign-out stashed an account's library row in
      // localStorage for the next visitor on a shared machine — the leak the
      // retired `signedInWorld` bar used to cover. This is the conversion path:
      // generate anonymously, click "Save this town — free account", sign up.
      //
      // Bound BEFORE the fire-and-forget telemetry below, which awaits a dynamic
      // import that can reject: the claim must not depend on analytics resolving.
      // setActiveSaveId's own docblock already described this intent as one of
      // the four chokepoints that "already funnel through" it; that was the one
      // claim in it which was not true.
      createdAfter(useStore.getState, result, 'forged', payload.settlement);
      // Only while the settlement it saved still stands here: one discarded or forged over meanwhile is in the Library, and the page stays as it is.
      const here = useStore.getState();
      if (standingMark(here) === stood && (!here.settlement || sameSettlement(here.settlement, payload.settlement))) try { here.setActiveSaveId?.(result); }
      catch (e) { console.warn('[authIntent.save-settlement] binding the save id failed:', e); }
      // The campaign chosen on the Forge page (MEND 1, unit (E)): never waited on.
      import('./joinChosenCampaign.js')
        .then(({ joinChosenCampaign }) => joinChosenCampaign({ saveId: result, config: payload.config, store: useStore, name: payload.name, after: lineRaised }))
        .catch(() => { /* never block the save */ });
      // the notes typed before the sign-in are written to the new row (store/notesDraft.js; also after a reload)
      if (payload.notes) import('./notesDraft.js').then(m => m.claimNotes(result, payload.notes.words, payload.notes.of)).catch(() => {});
      // F34 — this is the REAL post-signup save chokepoint. Fire the
      // first_save/third_save pricing moment + 'saved' research capture here
      // (the dead store saveSettlement action used to host them). Fire-and-forget.
      import('./saveMoments.js')
        .then(({ recordSaveMomentForActiveSave }) =>
          recordSaveMomentForActiveSave({ saveId: result, settlement: payload.settlement, store: useStore }))
        .catch(() => { /* never block the save */ });
      endedAction('save', 'done'); // Fire analytics + a toast via the store so the user sees the result.
      const { Funnel, EVENTS } = await import('../lib/analytics.js');
      // userId rides the hashed opts lane, never props — this essential-class
      // event mirrors props raw to the third-party provider (W-R2-TRUST: same
      // class as components-dossier-library-1, surfaced by the props privacy scan).
      Funnel.track(EVENTS.SAVE_SIGNUP_INTENT_FULFILLED, {
        tier: payload.tier,
      }, { userId: ctx?.user?.id });
      // Surface a toast through the existing onboardingNudge channel so we
      // don't add another notification mechanism. The user sees this on
      // their first signed-in dashboard load.
      try {
        const setOnboardingNudge = useStore.getState().setOnboardingNudge;
        if (typeof setOnboardingNudge === 'function') {
          setOnboardingNudge(`Saved to the Library as ${payload.name}.`);
        }
      } catch { /* nudge slice might not be initialized in tests */ }
      return result;
    } catch (e) {
      console.warn('[authIntent.save-settlement] failed:', e);
      endedAction('save', sendReason(e) === 'limit' ? 'refused' : 'failed', { reason: sendReason(e) }); // Said under the Save line (row 1026): the reader signed in for this one thing.
      useStore.setState({ signupSaveError: {
        name: payload.settlement.name, says: /save limit reached/i.test(String(e?.message || '')) ? 'libraryFull' : 'saveFailed',
      } });
      return null;
    } finally { raiseLine(); }
  });
}

// SW-B7b: the store holds what the save path stamped, so a canon command after a save
// compares equal (settlementSlice.js :: adoptPublicProseAck).
savesService.onPublicProseAck?.((ack) => adoptPublicProseAck(useStore.setState, useStore.getState, ack));

import('../lib/authIntents.js')
  .then(registerAuthIntentHandlers)
  .catch(e => {
    console.warn('[store] auth intent registration failed:', e);
  });

// ── Convenience selectors ────────────────────────────────────────────────────
// Thin wrappers so components don't repeat selector boilerplate.

export const useAuth       = ()  => useStore(s => s.auth);
export const useConfig     = ()  => useStore(s => s.config);
export const useSettlement = ()  => useStore(s => s.settlement);
export const useAi         = ()  => useStore(s => s.aiSettlement);
export const useCredits    = ()  => useStore(s => s.creditBalance);

// Permission helpers
export const useCanSave       = () => useStore(s => s.canSave());
export const useCanUseNeighbour = () => useStore(s => s.canUseNeighbour());
export const useCanExport     = () => useStore(s => s.canExport());
export const useMaxTier       = () => useStore(s => s.maxAllowedTier());

// Role helpers
export const useIsDeveloper   = () => useStore(s => s.isDeveloper());
export const useIsAdmin       = () => useStore(s => s.isAdmin());
export const useIsElevated    = () => useStore(s => s.isElevated());

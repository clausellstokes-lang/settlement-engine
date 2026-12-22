/**
 * useSampleFork.js: THE ACT OF "Visit <name>", ONE HOOK FOR EVERY CARD OF THE SAMPLE TOWNS.
 *
 * The same three sample towns (Mossgate / Black Crag / Cnocby, src/data/sampleSettlements.js) are
 * drawn by more than one set of cards: generate/FoundingWorlds.jsx (the landing's commons fallback,
 * mounted lazily by home/LandingBelowFold.jsx) and generate/FoundingWorldsCards.jsx (Create's first
 * screen, in the site grammar). A press of "Visit <name>" must do the SAME thing on each, so the act
 * lives here and the cards only draw (the seventeenth chair's ruling 1, 2026-12-08). It moved out of
 * FoundingWorlds.jsx unchanged; the history below is that file's, kept with the code it explains.
 *
 * 'Visit <name>' (the owner's copy, 2026-10-30; was 'Fork this sample') drives the SAME fork wiring
 * as the Library (SettlementsPanel.forkSample): load the sample's config with a user-suffixed seed,
 * generate, and open the dossier. (Walk W1, owner order 2026-07-21, ledger 13da1e95.)
 *
 * ⛔ A FORK IS A CURATED SEED, NOT A FREE GENERATION (owner ruling, ODQ §934.24(b)).
 * It passes `intent: 'sampleFork'`, which the generation lane reads to skip the
 * anonymous daily cap AND to leave the day's allowance unspent. The TIER gate still
 * applies (a City sample is still beyond an account-less visit) and every real
 * generation still spends and is still bound by the cap.
 *
 * ⛔ AND NO REFUSAL IS SILENT (ODQ §934.24(c)). This action had THREE silent exits and
 * the 2026-09-19 walk found all of them at once: the cap check called
 * `onNavigate('generate')`, which on /create (where the strip renders) is a
 * navigation to the page the reader is already looking at; the null return from a
 * tier-gated generation was DISCARDED and it navigated anyway, with nothing forged;
 * and a throw had no catch at all, escaping as an unhandled rejection while `finally`
 * cleared the spinner as if the work had finished. Every one of them now raises the
 * lane's registered reason, which the cards render through primitives/RefusalNotice.jsx
 * (the `refusal` this hook returns), above the cards, and a refusal NEVER navigates.
 *
 * @enforced-by tests/components/createFirstScreen.guards.test.jsx (the act, on every mount)
 */
import { useState } from 'react';
import { useStore } from '../store/index.js';
import { GENERATION_INTENT_SAMPLE_FORK } from '../lib/generationIntent.js';
import { raisedHere, REFUSAL_SURFACES } from '../lib/refusalReasons.js';
import { forkIdentity } from '../lib/anonForkSalt.js';
import { forkConfigFor, forkSeedFor } from '../data/sampleSettlements.js';
import { ANON_MAX_TIER, SIZE_LADDER } from '../config/tierFacts.js';

// MG-3f (leak L8): this act used to INLINE the Library's migrateConfig verbatim, for a
// real reason it recorded: importing settlements/helpers.js dragged the whole saves-panel
// helper set into this lazy create-surface chunk and pushed bytes toward the first-paint
// closure (the recorded shared-chunk hazard). The rule now lives in a dependency-free leaf
// that carries NOTHING else, so the import costs two statements instead of a helper set
// and the fork's justification is dissolved rather than tolerated.
import { migrateSettlementConfig as normalizeConfig } from '../lib/settlementConfigMigration.js';

/**
 * @param {{ onNavigate?: (view: string) => void }} props
 * @returns {{ forkSample: (sample: object) => () => Promise<void>, needsSignIn: (sample: object) => boolean,
 *   busyId: string|null, refusal: object|null }}
 */
export default function useSampleFork({ onNavigate }) {
  const generate = useStore((s) => s.generateSettlement);
  const updateConfig = useStore((s) => s.updateConfig);
  const authUserId = useStore((s) => s.auth.user?.id);
  const signedOut = useStore((s) => s.auth.tier === 'anon');
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  // The lane records WHY it refused; the cards only render it.
  const lastRefusal = useStore((s) => s.lastRefusal);
  const clearRefusal = useStore((s) => s.clearRefusal);
  const [busyId, setBusyId] = useState(null);

  // Identical wiring to the Library's SettlementsPanel.forkSample: load the sample's
  // config minus its seed (forkConfigFor), run the engine with a seed suffixed by WHO IS
  // FORKING (so two people forking the same sample get mechanically-different towns), and
  // reveal the dossier.
  // ⛔ THE SUFFIX GOES THROUGH forkIdentity, AND A BARE auth id IS THE BUG IT CURES.
  // A signed-out reader has no id, and this door used to let forkSeedFor fall back to
  // the constant 'anon' (one constant in every browser on earth), so two anonymous
  // visitors forking Cnocby were handed the same seed and byte-identically the same
  // town, while the lead-in promised "no two the same" (REVIEW-P F1; the claim was cut, RULED-1 L10).
  // The auto-save-to-Library and purchase-modal branches are Library-dashboard concerns
  // and do not apply to these cards; a tier-gated null result still routes to the
  // wizard where the existing upgrade path lives.
  // A sample above the signed-out ceiling is always refused to a visitor, so its button asks for the sign-in instead.
  // The ceiling alone: a curated sample under the floor still forks (store/settlementGenerateAction.js).
  const needsSignIn = (sample) => signedOut && SIZE_LADDER.indexOf(sample.tier) > SIZE_LADDER.indexOf(ANON_MAX_TIER);
  const forkSample = (sample) => async () => {
    if (needsSignIn(sample)) { setAuthModalOpen?.(true); return; }
    if (busyId) return;
    clearRefusal?.();
    setBusyId(sample.id);
    try {
      const seed = forkSeedFor(sample, forkIdentity(authUserId));
      // The seed is the generation argument, never a config key (forkConfigFor); the
      // INTENT is an argument for the same reason: the config is persisted, so an
      // exemption stamped there would outlive the fork that earned it.
      updateConfig({ ...normalizeConfig(forkConfigFor(sample)), _forkedFromSample: sample.id });
      // `at` names WHERE the reader clicked (REVIEW-P F12): the cards render beside
      // the hero on /create and beside the hero AND §02 on /home, and all three used to
      // paint the same record. The gate stamps it; only this surface says it.
      const forged = await generate(seed, { intent: GENERATION_INTENT_SAMPLE_FORK, at: REFUSAL_SURFACES.FOUNDING_WORLDS });
      // A refusal is already recorded by the gate that made it; rendering it is all
      // that is left, and NAVIGATING AWAY FROM IT is what left the reader with nothing.
      if (!forged) return;
      onNavigate?.('generate');
    } catch {
      // The lane records the reason before it re-throws; the cards' notice renders it.
    } finally {
      setBusyId(null);
    }
  };

  return {
    forkSample,
    needsSignIn,
    busyId,
    refusal: raisedHere(lastRefusal, REFUSAL_SURFACES.FOUNDING_WORLDS) ? lastRefusal : null,
  };
}

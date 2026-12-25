/**
 * useSampleFork.js: THE ACT OF "Visit <name>", ONE HOOK FOR EVERY CARD OF THE SAMPLE SETTLEMENTS.
 *
 * The three samples (src/data/sampleSettlements.js) are drawn by three sets of cards: generate/FoundingWorlds.jsx (the home page),
 * generate/FoundingWorldsCards.jsx (the Forge page) and settlements/SampleCard.jsx (an empty Library). A press of "Visit <name>"
 * does the same on each, so the act lives here and the cards only draw.
 *
 * A VISIT OPENS THE SAMPLE'S OWN SETTLEMENT, THE SAME ONE FOR EVERYBODY (the owner, 2026-12-25: "cnocby, mossgate and black crag
 * should be Visit instead of forge your own"; before, each press forged a new settlement under the presser's own seed). The seed is
 * the sample's own (lib/sampleVisit.js), Cnocby's the home page's, so one name is one place. Nothing is saved by a visit: "Save to
 * Library" stands on the settlement's page, as for any other.
 *
 * IT IS A CURATED SEED, NOT A FREE GENERATION: `intent: 'sampleFork'` skips the visitor's daily cap and leaves the day's allowance
 * unspent, and no size is refused: every sample is open to a visitor without an account, the city too (the owner, 2026-12-25).
 *
 * AND NO REFUSAL IS SILENT: every way out without a settlement leaves the lane's registered reason, which the cards render through
 * primitives/RefusalNotice.jsx (the `refusal` this hook returns), above the cards, and a refusal never navigates.
 *
 * @enforced-by tests/components/createFirstScreen.guards.test.jsx (the act, on every mount)
 */
import { useState } from 'react'; import { usedTool } from '../lib/usage.js';
import { useStore } from '../store/index.js';
import { GENERATION_INTENT_SAMPLE_FORK } from '../lib/generationIntent.js';
import { raisedHere, REFUSAL_SURFACES } from '../lib/refusalReasons.js';
import { noteVisited, visitOf } from '../lib/sampleVisit.js';
import { askForWords } from '../lib/sampleWordsLoad.js';

/**
 * @param {{ onNavigate?: (view: string) => void }} props
 * @returns {{ forkSample: (sample: object) => () => Promise<void>, busyId: string|null, refusal: object|null }}
 */
export default function useSampleFork({ onNavigate }) {
  const generate = useStore((s) => s.generateSettlement);
  // The lane records WHY it refused; the cards only render it.
  const lastRefusal = useStore((s) => s.lastRefusal);
  const clearRefusal = useStore((s) => s.clearRefusal);
  const [busyId, setBusyId] = useState(null);

  const forkSample = (sample) => async () => {
    if (busyId) return;
    clearRefusal?.();
    setBusyId(sample.id);
    try {
      const { seed, options } = visitOf(sample); void askForWords(sample.id); // what is written for it comes while it is forged
      // `at` names WHERE the reader pressed: one record is painted by every set of cards on a page, and only this surface says it.
      const forged = await generate(seed, { intent: GENERATION_INTENT_SAMPLE_FORK, ...options, at: REFUSAL_SURFACES.FOUNDING_WORLDS });
      // A refusal is already recorded by the gate that made it; rendering it is all
      // that is left, and NAVIGATING AWAY FROM IT is what left the reader with nothing.
      if (!forged) return; noteVisited(forged); usedTool('founding_worlds', 'visit');
      onNavigate?.('generate');
    } catch {
      // The lane records the reason before it re-throws; the cards' notice renders it.
    } finally {
      setBusyId(null);
    }
  };

  return {
    forkSample,
    busyId,
    refusal: raisedHere(lastRefusal, REFUSAL_SURFACES.FOUNDING_WORLDS) ? lastRefusal : null,
  };
}

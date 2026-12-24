/**
 * howto/ForgeExactDemo.jsx — determinism experienced in three seconds.
 *
 * The About page's ONE optional interactive (never load-bearing; the covenant reads
 * fully without it). It replays the frozen landing fixture's exact recorded inputs —
 * the same seed, the same config — through the live store's generate action, so the
 * reader watches the identical town (Cnocby, seed lf-033) fall out of the engine that
 * the landing already forged. That is the same-seed promise, proven by doing.
 *
 * This mirrors the ForgeExactButton closure in components/home/LandingArtifacts.jsx
 * (a private closure there — reused as a pattern, since the Welcome surface is folded
 * and must not be edited). It reads the committed fixture module (pure data import),
 * never re-derives it.
 */

import { useState } from 'react';
import { fixture } from '../home/landingFixture.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { tl } from '../../copy/landing.js';
import { FORK_PRIORITIES_ROLLED, GENERATION_INTENT_SAMPLE_FORK } from '../../lib/generationIntent.js';
import { useStore } from '../../store/index.js';
import { navigate } from '../../hooks/useRoute.js';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import Button from '../primitives/Button.jsx';

/** The village's size word, as the home page's button has it (home/LandingArtifacts.jsx SAMPLE_SIZE_WORD): one button, one set of words. */
const SIZE_WORD = String(SIZE_LABEL[fixture.town.tier] || fixture.town.tier).toLowerCase();

/**
 * The button that forges the sample village, with a refusal under the one that raised it. About has it twice (the owner, 2026-12-24): after
 * the story of the granary, where a reader first wants to try one, and at the foot of the page.
 */
export function ForgeExactButton() {
  const generate = useStore((s) => s.generateSettlement);
  // The lane owns the gate and records WHY it refused (ODQ §934.24(c)); this surface
  // renders it. The pre-flight that used to sit here was the third copy of the same
  // check, and it answered a refusal by navigating with nothing said.
  const lastRefusal = useStore((s) => s.lastRefusal);
  const clearRefusal = useStore((s) => s.clearRefusal);
  const [forging, setForging] = useState(false);
  const [asked, setAsked] = useState(false);

  const forge = async () => {
    if (forging) return;
    clearRefusal?.();
    setAsked(true);
    setForging(true);
    try {
      // ⛔ A CURATED REPLAY, ASKED AS ONE (chair ruling, 2026-10-30). The fixture is a
      // village and a signed-out forge is otherwise a Town on random dials; the curated
      // intent hands every reader the identical town, passing the anonymous floor but
      // never the ceiling (store/settlementGenerateAction.js). The frozen birth's own recorded
      // mode goes with it (the chair's ruling of 2026-12-14): a fork keeps its stated priorities
      // unless its caller says the birth rolled them, and this one's did.
      const forged = await generate(fixture.seed, {
        intent: GENERATION_INTENT_SAMPLE_FORK,
        config: fixture.forge.config,
        ...(fixture.forge.randomSliderMode === true ? { forkPriorities: FORK_PRIORITIES_ROLLED } : {}),
      });
      // A refusal STAYS HERE, under the demo, with its reason. Navigating away from a
      // refusal is what made the class invisible.
      if (!forged) { setForging(false); return; }
      setForging(false);
      navigate('generate');
    } catch (e) {
      console.error('[ForgeExactDemo] fixture forge failed:', e);
      setForging(false);
    }
  };

  return (
    <>
      <div className="sg-actions">
        <Button variant="secondary" size="md" busy={forging} onClick={forge}>
          {tl('brief.forgeExact', { size: SIZE_WORD })}
        </Button>
      </div>
      {/* The refusal reads under the control that raised it. */}
      {asked && lastRefusal && <RefusalNotice refusal={lastRefusal} />}
    </>
  );
}

export default function ForgeExactDemo() {
  // THE SITE GRAMMAR (SITE-PAGE ABOUT, 2026-12-08): what stood in a gold-striped,
  // parchment box is its heading (the grammar's h3) over its line in the reading prose,
  // and the product's own Button as it is drawn, in the grammar's action row; the
  // stripe and the box are gone. It renders inside About's close section (`.sg-prose`).
  return (
    <>
      <h3>The same settlement every time</h3>
      <p>
        <strong>{fixture.town.name}</strong> is a mountain village on a road, too small to keep a granary. Forge it, open “Economics” under “Systems”, and see what it lives on instead. Everyone gets the same village, the one on the home page.
      </p>
      <ForgeExactButton />
    </>
  );
}

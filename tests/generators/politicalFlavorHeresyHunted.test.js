/**
 * tests/generators/politicalFlavorHeresyHunted.test.js — FAITH-CURE AR-10 (the fifteenth chair's ruling on ACCEPT B STOP 3,
 * 2026-12-04): POLITICAL_FLAVOR.religious_heavy's wariness row ("…the habit of caution has outlived the danger that taught
 * it") calls the heresy danger PAST. It is not drawn where the town's present faith read is a heresy hunt: the row excludes
 * the vocabulary's `heresy: hunted`, whose one reader is `heresyStance.js :: heresyStanceOf` (DS-FTH-4's own band, the fact
 * the Faith tab's "…hunts heresy openly…" line reads). The row's words are unchanged; a refused row resolves draw-free to
 * the hash argmax over the admitted rows (`historyCoherence.js :: flavorOf`), inside its own substream.
 *
 * The town is the acceptance read's: seed accb-1204-w3-4 "Becanha" (read as a town since 2026-12-23, a city before; culture mesoamerican, magic off, the store's
 * random sliders), whose heresy stance is 'hunted'.
 *
 * @enforced-by npx vitest run tests/generators/politicalFlavorHeresyHunted.test.js
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): accb-1204-w3-4 is read as a town: with the row's exclusion off none of 600 cities of the family draws the wariness line under a hunt now, and the town of this very seed does
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { heresyStanceOf } from '../../src/domain/facts/heresyStance.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { POLITICAL_FLAVOR } from '../../src/generators/narrativeText.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const WARY = /There is a wariness in how people here speak of doctrine/;
// found by its template's own source (calling the closure draws, which needs the pipeline's seeded stream)
const WARY_ROW = POLITICAL_FLAVOR.religious_heavy.find((r) => r && typeof r === 'object' && WARY.test(String(r.text)));

describe('AR-10: the wariness row is not drawn where the faith hunts heresy now', () => {
  /** @type {any} */ let becanha;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    becanha = generateSettlementPipeline(birthConfig({ settType: 'town', culture: 'mesoamerican', magicExists: false, _randomizePriorities: true }), null, { seed: 'accb-1204-w3-4', customContent: {} });
  });

  it('the fixture: Matlalapan (Becanha in the older names) hunts heresy', () => {
    expect(becanha.name).toBe('Matlalapan');
    expect(heresyStanceOf(becanha)).toBe('hunted');
  });

  it('the row declares the exclusion, and its words stand', () => {
    expect(WARY_ROW, 'the row is in the table').toBeTruthy();
    expect(declarationOf(WARY_ROW).excludes).toContain('heresy: hunted');
  });

  it('the atom reads the one reader: hunted, and only hunted', () => {
    const f = factsOf(becanha);
    expect(f.heresy).toBe(heresyStanceOf(becanha));
    expect(atomHolds('heresy: hunted', f)).toBe(true);
    const preached = structuredClone(becanha); preached.economicState.safetyProfile.flags.heresyIntensity = 0.3;
    expect(atomHolds('heresy: hunted', factsOf(preached))).toBe(false);
    const none = structuredClone(becanha); none.economicState.safetyProfile.flags.heresySuppression = false;
    expect(atomHolds('heresy: hunted', factsOf(none))).toBe(false);
  });

  it('Becanha\'s history headline no longer calls the danger past', () => {
    const hc = String(becanha.history?.historicalCharacter || '');
    expect(hc.length, 'anti-vacuity: the headline is born').toBeGreaterThan(0);
    // anchored (the join's negativeAssertionAnchor lint): the same pool's draw resolves to the religious row "Visitors
    // sometimes ask…" in the wariness row's place, so the headline is the religious pool's and live
    expectAbsentWithAnchor(hc, 'There is a wariness in how people here speak of doctrine', 'Visitors sometimes ask why the people here seem so personally invested in theological questions',
      'Becanha: the religious row resolves away from the wariness row');
  });
});

/**
 * warGranaryLighter.test.js — SURVEY S-D F3 (the chair's ruling of 17:19 UTC, 2026-11-28, on SURVEY-TABLE's §7): DS-WAR-2
 * `economic · strained` #2, "The granary stands lighter than it should at {settlement}…", is a FOOD claim (low stores).
 * It declares the LOW-STORES side of the food family's row (`stores: < 3`, the side `DS-ECO-8::COMFORTABLE#4` declares).
 * It draws only from a campaign's war picture (0 of 1,800 births), so the declaration holds it: the door refuses it on a
 * town holding three months or more.
 */
import { describe, it, expect } from 'vitest';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';
import { declarationAdmits, declarationOfTags } from '../../src/domain/facts/factVocabulary.js';

const TEXT = 'The granary stands lighter than it should at {settlement}, and the lightness is the bill of the war, still being settled.';

/** @returns {any} the variant */
function variant() {
  for (const variants of Object.values(DOSSIER_STATE_PROSE_WAR_FAITH['DS-WAR-2'].pools)) for (const v of /** @type {any[]} */ (variants)) if (v.text === TEXT) return v;
  return null;
}

describe('S-D F3: the war granary line declares the low-stores side', () => {
  it('the variant carries `stores: < 3` beside its granary', () => {
    const v = variant();
    expect(v, 'the DS-WAR-2 economic · strained #2 variant').toBeTruthy();
    expect(v.marks).toContain('institution: granary');
    expect(v.marks).toContain('stores: < 3');
  });

  it('the door reads the stores: refused at 6 months, admitted at 1.5 (the stores atom alone)', () => {
    const stores = declarationOfTags(['stores: < 3']);
    expect(declarationAdmits(stores, /** @type {any} */ ({ storesMonths: 6 })).admitted).toBe(false);
    expect(declarationAdmits(stores, /** @type {any} */ ({ storesMonths: 1.5 })).admitted).toBe(true);
  });
});

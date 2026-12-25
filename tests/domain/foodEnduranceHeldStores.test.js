/**
 * The rung-2 window (2026-11-04), the chair's ruling on F13 FAMINE-STORES: the Defense tab's
 * "Food endurance" line reads the same `foodRecord.storesHeld` fact F13's unit 1 added. Where an
 * active famine holds the granary shut, the endurance line says so, in the stores words' one
 * home (`defenseFacts.js :: HELD_STORES_WORDS`, which `tonightSheet.js :: foodStoresWords`
 * speaks too), and never says the held granary simply "carries" the place.
 *
 * Red first on `soak1k-3605` (metropolis, famine; record: granary, 12.1 months, storesHeld): the
 * Economy tab printed "Stores: a granary of twelve months that the hall will not open." while the
 * Defense tab printed "…the granary carries the metropolis for more than a year at full rations,
 * more than two years on half."
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import * as FACTS from '../../src/domain/defense/defenseFacts.js';
import { foodEnduranceLine } from '../../src/domain/display/defenseDisplay.js';
import { foodStoresWords } from '../../src/domain/summary/tonightSheet.js';

/** @type {any} */
let s3605;
beforeAll(async () => {
  await ensureLaws();
  s3605 = birth(3605).settlement;
}, 120_000);

/** @param {Record<string, unknown>} record @param {string} [tier] */
const placeWith = (record, tier = 'town') => ({ tier, economicState: { foodSecurity: { foodRecord: { grownPct: 40, hasGranary: true, ...record } } } });

describe('rung-2 window · the Food endurance line reads the held stores', () => {
  it('soak1k-3605: the famine holds the granary, and the endurance line says so', () => {
    const record = s3605.economicState.foodSecurity.foodRecord;
    expect(record).toMatchObject({ band: 'famine', hasGranary: true, storesHeld: true });
    const line = foodEnduranceLine(s3605);
    expect(line?.sentence).toContain(FACTS.HELD_GRAIN_WORDS);
    expect(line?.sentence).not.toMatch(/\bthe (?:granary|stored grain) carries\b/); // anchored: the held-stores words are matched in this same sentence on the line above
    expect(line?.door).toBe('the stored grain'); // 2026-12-25: a city has several granaries, so the door counts none
  });

  it('the stores words have one home: the Economy row and the endurance line say the same hold', () => {
    // 2026-12-25: nobody opens grain, so each line says the hold in its own sentence
    expect(FACTS.HELD_STORES_WORDS).toBe('kept back by the hall'); expect(FACTS.HELD_GRAIN_WORDS).toBe('the hall will not give it out');
    expect(foodEnduranceLine(placeWith({ storageMonths: 12, storesHeld: true }))?.sentence).toMatch(/, but the hall will not give it out\.$/);
    expect(foodStoresWords({ storageMonths: 12.1, hasGranary: true, storesHeld: true })).toContain(FACTS.HELD_STORES_WORDS);
    expect(FACTS.foodEnduranceOf(placeWith({ storageMonths: 12, storesHeld: true }))?.storesHeld).toBe(true);
  });

  // RE-KEYED BY IDENTITY (UPKEEP-8, the chair's ruling of 2026-11-13 on the Food endurance line): what a siege WOULD do is
  // said only where none is in force, so the open granary of a place under no siege "would carry" it; under a siege it
  // "carries" it. The subject is unchanged: an open granary carries the place, with no held-stores words.
  it('an open granary reads as it did: it carries the place', () => {
    const line = foodEnduranceLine(placeWith({ storageMonths: 12 }));
    // re-keyed (W2-A-LEAVES 2 + 20, 2026-11-12): outside a siege the line is a condition, so the open granary
    // WOULD carry the town; the held-stores words stay the held granary's alone (the line below)
    expect(line?.sentence).toMatch(/\bthe stored grain would carry the town\b/);
    expect(line?.sentence).not.toContain(FACTS.HELD_GRAIN_WORDS); // anchored: 'the stored grain would carry the town' is matched in this same sentence on the line above
    const besieged = { ...placeWith({ storageMonths: 12 }) }; besieged.economicState.foodSecurity.hasSiege = true;
    expect(foodEnduranceLine(besieged)?.sentence).toMatch(/\bthe stored grain carries the town\b/);
  });

  it('a held granary that the harvest alone would cover still says the hall holds it', () => {
    const line = foodEnduranceLine(placeWith({ storageMonths: 8, storesHeld: true, grownPct: 400 }));
    expect(line?.sentence).toContain(FACTS.HELD_GRAIN_WORDS);
  });
});

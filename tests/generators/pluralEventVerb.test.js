/**
 * tests/generators/pluralEventVerb.test.js: AN EVENT WHOSE NAME IS PLURAL TAKES A PLURAL VERB (2026-12-25). Two of the past's events are plural by name, the
 * Plague Years and the Heresy Trials. Nine of 720 settlements said "The Plague Years is why this place looks as it does" or "is the one event",
 * ten "is still present in living memory". Every line the forge writes with a verb
 * after an event's name asks `isOrAre`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { isOrAre, shapingEventOfCharacter } from '../../src/domain/facts/shapingEvent.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const born = (/** @type {string} */ seed) => /** @type {any} */ (generateSettlementPipeline(configOf(/** @type {any} */ (plan.get(seed)), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }));

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the verb after the name of an event', () => {
  it('is plural for the two plural names and for no other', () => {
    expect(['The Plague Years', 'Heresy Trials', 'the plague years'].map(isOrAre)).toEqual(['are', 'are', 'are']);
    expect(['The Siege', 'The Succession Crisis', 'The Debt Crisis', 'The Crash'].map(isOrAre)).toEqual(['is', 'is', 'is', 'is']);
  });

  it.each([
    ['r2r-city-15', /^"?The Plague Years are why this place looks as it does, and little here is as it was before/],
    ['r2s-monster_pressure-hamlet-0', /^"?The Plague Years are the one event people here still date things by/],
  ])('%s says what shaped it in the plural', (seed, line) => {
    const s = born(seed);
    expect(s.history.historicalCharacter).toMatch(line);
    expect(JSON.stringify(s)).not.toMatch(/(?:Plague Years|Heresy Trials) is\b/); // anchored: the same record prints the plural on the line above
  });

  it('the claim to have shaped the place is read in both numbers', () => {
    expect(shapingEventOfCharacter('The Plague Years are why this place looks as it does, and little here is as it was before.')).toBe('plague years');
    expect(shapingEventOfCharacter('The Plague Years is why this place looks as it does, and little here is as it was before.')).toBe('plague years'); // a settlement saved before
  });
});

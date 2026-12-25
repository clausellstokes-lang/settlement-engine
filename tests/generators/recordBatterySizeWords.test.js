/**
 * recordBatterySizeWords.test.js: words that the record keeps and no page prints as they stand are no contradiction. A crisis's cast gives
 * its reasons in a town's words ("it holds the debt the town owes", "the town already has one") and every page says them in the place's own
 * size; a warning's fixes name what to ADD, which is what does not stand here. Fresh settlements were told as broken for these words alone,
 * and the staff's page of broken settlements counts what the check finds.
 */
import { describe, expect, it } from 'vitest';
import { recordBatteryFindings, recordTextSurfaces } from '../../src/generators/recordBatteryFindings.js';
import { CAST_ABSENCES, STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { fixesShown } from '../../src/domain/display/outlookShown.js';
import { buildGenerationCoherenceReceipt } from '../../src/generators/generationCoherence.js';

const NAMING_A_TOWN = [...Object.values(STAKE_REASONS), ...Object.values(CAST_ABSENCES)].filter((reason) => /\btown\b/.test(reason));
/** A village in a crisis whose cast gives every reason that names a town. */
const village = () => ({
  tier: 'village',
  institutions: [],
  powerStructure: { factions: [{ faction: 'Merchant Guilds', power: 20 }] },
  stressors: [{ type: 'indebted', label: 'Indebted', cast: {
    nature: 'burden', roles: [], levers: [], playersSeeFirst: [],
    absent: NAMING_A_TOWN.map((reason) => ({ role: 'casualty', reason })),
    stakes: NAMING_A_TOWN.map((reason) => ({ factionId: 'faction.merchant_guilds', stake: 'gains', reason })),
  } }],
});

describe('words the record keeps and no page prints as they stand', () => {
  it('a cast that names a town is no contradiction in a village, and the page says the village', () => {
    expect(NAMING_A_TOWN.length).toBeGreaterThanOrEqual(3);
    const place = village();
    expect(recordTextSurfaces(place).town).toBe('');
    expect(recordBatteryFindings(place)).toEqual([]);
    const page = JSON.stringify(composeCrisisPage(/** @type {any} */ (place)));
    expect(page).toContain('the village already has one');
    expect(page).toContain('the village owes');
    expect(page).not.toMatch(/\bthe town\b/);
  });

  it('the same words outside a cast are found', () => {
    const found = recordBatteryFindings({ ...village(), arrivalScene: 'A stranger is a stranger to the town for a year.' });
    expect(found.map((f) => f.path)).toEqual(['battery.tier-noun']);
  });

  it('what a warning says to add is no claim that it stands, and the warning itself is read', () => {
    const fixes = ['Add Town Walls or Garrison'];
    expect(fixesShown(fixes)).toEqual(['Add walls or a garrison']);
    const warned = (/** @type {string} */ description) => ({ tier: 'town', institutions: [], economicViability: { warnings: [{ description, suggestedFixes: fixes }] } });
    expect(recordBatteryFindings(warned('Nothing here would stop a raid.'))).toEqual([]);
    expect(recordBatteryFindings(warned('The garrison is all that would stop a raid.')).map((f) => f.path)).toEqual(['battery.defense-words']);
  });
});

describe('a sentence that opens with a name', () => {
  const said = (/** @type {string} */ text) => (buildGenerationCoherenceReceipt(/** @type {any} */ ({ tier: 'town', institutions: [], relationships: [{ tension: text }] })).judgments || [])
    .flatMap((/** @type {any} */ j) => j.findings || []).filter((/** @type {any} */ f) => /lower-case/.test(f.detail)).map((/** @type {any} */ f) => f.evidence);

  it('a name with its article is no small letter, and a word with a small letter is found', () => {
    expect(said('He kept the news back. al-Malika Tāhira has worked out why.')).toEqual([]);
    expect(said('He kept the news back. nobody has worked out why.')).toHaveLength(1);
  });
});

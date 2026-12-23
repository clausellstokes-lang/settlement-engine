/**
 * A CATALOGUE CRISIS ADDED BY HAND CARRIES WHAT A FORGED ONE CARRIES (SAMPLE CURES S4, 2026-12-23): its label, its colours, its summary, its
 * hook and its note, written by the forge's own maker of the entry with no draw. A custom crisis stays as its author wrote it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { buildStressEntry } from '../../../src/generators/stressGenerator.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { clearActiveRng, setActiveRng } from '../../../src/kernel/rngContext.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisesOf } from '../../../src/domain/townEdit/houseCrisis.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises, more = {}) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3, ...more,
}, null, { seed, customContent: {} }));
const TYPES = Object.keys(STRESS_TYPE_MAP);
const WORDS = ['label', 'colour', 'historyColour', 'direction', 'source', 'forcedByConfig'];
const entryOf = (s, type) => crisesOf(s.stress).find((e) => e.type === type);
beforeAll(loadGenerationLawPayloads);

describe('a crisis added by hand', () => {
  test.each(TYPES)('%s: added, it says all that a forged one says', (type) => {
    const s = forge('town', 'by-hand-words', []);
    const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, { kind: 'add-crisis', type });
    expect(done.ok, done.code).toBe(true);
    const added = entryOf(copy(done.town.settlement), type);
    const forged = entryOf(forge('town', 'by-hand-words', [type]), type);
    expect(Object.keys(added).filter((k) => k !== 'cast').sort()).toEqual(Object.keys(forged).filter((k) => k !== 'cast').sort());
    for (const field of WORDS) expect([field, added[field]]).toEqual([field, forged[field]]);
    // the hook and the note have each a second wording for a town where the first is not true
    expect([typeof added.crisisHook, typeof added.viabilityNote]).toEqual([typeof forged.crisisHook, typeof forged.viabilityNote]);
    expect(added.summary).toMatch(/\S.*\./);
    expect(added.summary).not.toMatch(/^\s|undefined| {2}/); // anchored: the line above reads the same summary as a sentence
    expect(added).not.toHaveProperty('summaryRoll'); // anchored: the entry's keys are asserted above, a forged one's whole set
    if (type !== 'wartime') expect(added.summary.slice(0, 20)).toBe(forged.summary.slice(0, 20));
    expect(crisesOf(done.town.settlement.stressors)).toEqual(crisesOf(done.town.settlement.stress));
  });

  test('its words take no draw', () => {
    const prior = setActiveRng({ random: () => { throw new Error('a draw'); } });
    try {
      for (const type of TYPES) expect(buildStressEntry('', type, STRESS_TYPE_MAP[type], null).type).toBe(type);
      expect(() => buildStressEntry('', 'wartime', STRESS_TYPE_MAP.wartime)).toThrow('a draw');
    } finally { clearActiveRng(prior); }
  });

  test('the author\'s own fields stand over the catalogue\'s, and a custom crisis stays as authored', () => {
    const custom = { type: 'dragon_tax', label: 'The dragon\'s tax', summary: 'It wants a tenth.' };
    const told = { type: 'famine', label: 'The hungry year', summary: 'Nobody has eaten well since spring.' };
    const s = forge('town', 'by-hand-words', [], { stressorEdits: { added: [custom, told] } });
    const { cast: _c, ...dragon } = entryOf(s, 'dragon_tax');
    expect(dragon).toEqual(custom);
    expect(entryOf(s, 'famine')).toMatchObject({ ...told, colour: STRESS_TYPE_MAP.famine.colour });
  });
});

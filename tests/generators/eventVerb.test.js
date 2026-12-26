/**
 * eventVerb.test.js: A PLURAL EVENT NAME TAKES "ARE" (generators/narrative/siegeCapability.js :: eventVerb, the chair's order of
 * 2026-12-25). Over every event name of the store; in the sentence of living memory as it is stored and as a page prints it, where the
 * name is printed as one thing; in a save made before, which stored "is"; and on the town the fault was found in.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { EVENT_TYPE_NAMES } from '../../src/data/historyData.js';
import { EVENT_NAMES_SHOWN, withHistoryShown } from '../../src/domain/display/historyShown.js';
import { livingMemoryEventName } from '../../src/domain/display/stateProse/generalStateProse.js';
import { PLURAL_EVENT_NAMES, eventVerb, generateSiegeCapability } from '../../src/generators/narrative/siegeCapability.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const NAMES = Object.values(EVENT_TYPE_NAMES);
const said = (/** @type {string} */ name) => String(generateSiegeCapability([{ name, type: 'disaster', yearsAgo: 12 }], [{ type: 'x', description: 'the wells are low' }], 100));

describe('the verb an event\'s name takes', () => {
  test('every event name of the store: "are" for the plural names, which are the ones a page prints as one thing, "is" for every other', () => {
    expect(NAMES.length).toBeGreaterThan(20);
    const plural = NAMES.filter((name) => eventVerb(name) === 'are');
    expect(plural.sort()).toEqual(Object.keys(EVENT_NAMES_SHOWN).sort());
    expect([...PLURAL_EVENT_NAMES].sort(), 'the forge\'s list and the page\'s table are one').toEqual(Object.keys(EVENT_NAMES_SHOWN).sort());
    expect(plural).toContain('The Plague Years');
    for (const name of NAMES) {
      expect(eventVerb(name.replace(/^The /, '')), name).toBe(eventVerb(name)); // with its article or without, as the sentences hold it
      expect(['is', 'are']).toContain(eventVerb(name));
    }
    expect([eventVerb('The Plague Years', 'was', 'were'), eventVerb('The Siege', 'was', 'were'), eventVerb(null), eventVerb('A name its maker typed')]).toEqual(['were', 'was', 'is', 'is']);
  });
  test('the sentence of living memory, for every name: stored with its own verb; printed with the verb of the name the page prints', () => {
    for (const name of NAMES) {
      const bare = name.replace(/^The /, '');
      const stored = said(name);
      expect(stored, name).toBe(`The ${bare} ${Object.hasOwn(EVENT_NAMES_SHOWN, name) ? 'are' : 'is'} still present in living memory. The wells are low.`);
      const shown = withHistoryShown({ history: { siegeNarrative: stored } }).history.siegeNarrative;
      expect(shown, name).toBe(`${EVENT_NAMES_SHOWN[name] ?? name} is still present in living memory. The wells are low.`);
      // the name the pool of living memory reads back from the stored sentence is the stored name
      expect(livingMemoryEventName({ siegeNarrative: stored, currentTensions: [{}] }), name).toBe(name);
    }
  });
  test('a save made before, which stored "is" after a plural name, prints as it printed', () => {
    for (const [name, one] of Object.entries(EVENT_NAMES_SHOWN)) {
      const old = `${name} is still present in living memory. The wells are low.`;
      expect(withHistoryShown({ history: { siegeNarrative: old } }).history.siegeNarrative).toBe(`${one} is still present in living memory. The wells are low.`);
      expect(livingMemoryEventName({ siegeNarrative: old, currentTensions: [{}] })).toBe(name);
    }
  });
});

describe('the town the fault was found in', () => {
  /** @type {any} */ let town;
  beforeAll(async () => { await loadGenerationLawPayloads(); town = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'hxd-town-0', customContent: {} }); }, 120_000);
  test('hxd-town-0: the Plague Years are still present in living memory; its page says the Plague is', () => {
    expect(town.history.siegeNarrative.startsWith('The Plague Years are still present in living memory. ')).toBe(true);
    expect(withHistoryShown(town).history.siegeNarrative.startsWith('The Plague is still present in living memory. ')).toBe(true);
    for (const line of [town.history.siegeNarrative, town.history.historicalCharacter, withHistoryShown(town).history.siegeNarrative]) expect(/\b(?:Years|Trials) (?:is|has|was)\b|\bThe (?:Plague|Heresy Trial) are\b/.test(String(line)), String(line)).toBe(false);
  });
});

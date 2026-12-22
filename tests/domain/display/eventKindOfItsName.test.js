import { describe, expect, test } from 'vitest';
import { eventKindBesideName, eventKindOfItsName } from '../../../src/domain/display/historyKindNames.js';
import { eventOf } from '../../../src/components/new/tabs/historyView.js';
import { EVENT_TYPE_NAMES } from '../../../src/data/historyData.js';
import { TIMELINE_CATEGORY_TYPES } from '../../../src/generators/history/historyPolicyData.js';

/**
 * AN EVENT'S KIND, READ FROM ITS NAME (the owner's words of 2026-12-22, about 13:58 UTC: the ready texts are "drawn from all available
 * pools"): a pick lays a name and its words, never the record's kind, so the word beside the name follows the name.
 */
describe('the kind beside a past event', () => {
  const pairs = Object.entries(TIMELINE_CATEGORY_TYPES).flatMap(([kind, types]) => types.map((type) => [kind, /** @type {Record<string, string>} */ (EVENT_TYPE_NAMES)[type]]));

  test('every name the timeline forges is held to the kinds that forge it, and an event as it was forged keeps its own', () => {
    expect(pairs.length).toBeGreaterThan(25);
    for (const [kind, name] of pairs) {
      expect(typeof name, kind).toBe('string');
      expect(eventKindOfItsName(name, kind), `${name}, ${kind}`).toBe(kind);
    }
    for (const [, name] of pairs) {
      const kinds = pairs.filter(([, n]) => n === name).map(([k]) => k);
      const other = pairs.map(([k]) => k).find((k) => !kinds.includes(k));
      expect(kinds, `${name} on a ${other} event`).toContain(eventKindOfItsName(name, other));
    }
  });

  test('a name laid over an event of another kind takes the word of its own; a name of the maker\'s own keeps the record\'s', () => {
    const event = { type: 'economic', name: 'The Wild Magic', description: 'An uncontrolled surge of magic', yearsAgo: 53 };
    expect(eventOf(event, {}).typeLabel).toBe('Magical');
    expect(eventOf({ ...event, name: 'The Arcane Incident' }, {}).typeLabel).toBe('Magical');
    expect(eventKindBesideName('The Flood', 'economic')).toBe('Disaster');
    expect(eventOf({ ...event, name: 'The Night of Lanterns' }, {}).typeLabel).toBe('Economic');
  });

  test('its sentence ends in its stop', () => {
    expect(eventOf({ type: 'economic', name: 'The Crash', description: 'Fortunes were lost', yearsAgo: 9 }, {}).sentence).toBe('Fortunes were lost.');
  });
});

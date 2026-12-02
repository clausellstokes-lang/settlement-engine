/**
 * R2-CODE-B-SIDE item 7 — THE WALK TO THE NEXT VILLAGE'S CHURCH IS NOT SAID UNDER A SIEGE THAT BARS THE ROAD (the
 * increment's rww-thorp-under_siege-1: "The thorp has no church of its own; its people walk to the next village's
 * parish church for the rites" while "Enemies are camped around Belovich, and nothing comes in by road"). The access
 * is read from the roster (item 6b, ffe89ab39); the siege from the one crisis reader (facts/crisisKind.js :: crisisOf).
 */
import { describe, expect, test } from 'vitest';
import { faithLinesOf, faithReadingOf } from '../../src/domain/dossier/faithReading.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const THORP = { tier: 'thorp', institutions: [{ name: 'Access to parish church' }, { name: 'Dwellings (1-8)' }] };
const SIEGE = { ...THORP, stress: { type: 'under_siege', label: 'Under Siege' } };

describe('the access line and the siege', () => {
  test('under a siege the people do not walk to the next village', () => {
    const lines = faithLinesOf(faithReadingOf(SIEGE), { tierNoun: 'thorp' }).join(' ');
    expect(lines).toContain('no house of worship of its own'); // CULTURE-TRUE 127 (the chair's 127-2, B1/C1; re-pointed by meaning: the Faith tab says 'house of worship', the facts pinned are unchanged)
    // the removal anchored by its own calm thorp: the same access row, the walk said there, struck here
    expectPresentThenAbsent(faithLinesOf(faithReadingOf(THORP), { tierNoun: 'thorp' }).join(' '), lines, 'walk to the next village', 'the siege bars the walk');
    expect(lines).toContain('the siege keeps its people from the next village’s house of worship');
  });
  test('the guard: in calm the walk is said', () => {
    const lines = faithLinesOf(faithReadingOf(THORP), { tierNoun: 'thorp' }).join(' ');
    expect(lines).toContain('its people walk to the next village’s house of worship for the rites');
  });
  test('item 6b reaches a thorp with no access row (rww-thorp-famine-1): no walk is said', () => {
    const lines = faithLinesOf(faithReadingOf({ tier: 'thorp', institutions: [{ name: 'Access to external mill' }] }), { tierNoun: 'thorp' }).join(' ');
    // the removal anchored by the thorp that holds the access row: the next village said there, not here
    expectPresentThenAbsent(faithLinesOf(faithReadingOf(THORP), { tierNoun: 'thorp' }).join(' '), lines, 'next village', 'no access row, no walk');
  });
});

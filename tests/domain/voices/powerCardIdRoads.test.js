/**
 * tests/domain/voices/powerCardIdRoads.test.js — JOIN B (the fourteenth chair's ruling JB-1 (2), 2026-12-02): THE POWER CARD's
 * KEY, COMBINED BY ROAD WHERE POINTS 124e AND 127 MET IN ONE FUNCTION.
 *
 * `cardIds.js :: powerCardId` was changed by both points at once: 124e keyed a power's card on its BORN POSITION in the
 * roster (`power.<index>`, rename-stable; it takes the settlement), and 127 keyed a name on its government ALIAS key (a
 * renamed government's old and new names draw alike; it takes the name alone). The join keeps 124e's road first and 127's
 * key as the fallback. Three cases pin it, one per road:
 *   (1) a settlement is given and its roster holds the power: 124e's index, exactly (never the name's key);
 *   (2) the name alone: 127's alias key, exactly (the old and the new government name draw one card);
 *   (3) the case neither point tested: a settlement is given, its roster does NOT hold the name, and the name is a
 *       government's new form: the alias key (127's), not the bare name's key (124e's fallback before the join).
 * MEASURED with the join (JOIN B's STATE): on every power card a surface asks for over C and V's 1,800 births and the line's
 * stored records of the 45 government towns and 20 others, the combined key differs from 124e's in 0 cards where a
 * settlement is passed and from 127's in 0 where the name stands alone; case (3) arises on none of them.
 */
import { describe, test, expect } from 'vitest';
import { powerCardId } from '../../../src/domain/voices/cardIds.js';
import { factionIdFromName } from '../../../src/lib/entities.js';

const town = { powerStructure: { factions: [{ faction: 'Merchant Guilds' }, { faction: 'Temple Council' }, { name: 'Old Guard' }] } };

describe('powerCardId: the join of 124e (the roster road) and 127 (the alias key), JB-1 (2)', () => {
  test('(1) a settlement whose roster holds the power: the born position, never the name', () => {
    expect(powerCardId('Temple Council', town)).toBe('power.1');
    expect(powerCardId('Merchant Guilds', town)).toBe('power.0');
    expect(powerCardId('Old Guard', town)).toBe('power.2'); // the legacy `.name` where a row has no `.faction`
  });

  test('(2) the name alone: the alias key, so the old and the new government name draw one card', () => {
    const key = factionIdFromName('Church Council');
    expect(key).not.toBe('');
    expect(powerCardId('Temple Council')).toBe(key);
    expect(powerCardId('Church Council')).toBe(key);
    expect(powerCardId('Merchant Guilds')).toBe(factionIdFromName('Merchant Guilds'));
    expect(powerCardId('')).toBe('');
  });

  test('(3) a settlement is given, the roster does not hold the name, and it is a government form: the alias key', () => {
    const other = { powerStructure: { factions: [{ faction: 'Merchant Guilds' }] } };
    expect(powerCardId('Temple Council', other)).toBe(factionIdFromName('Church Council'));
    expect(powerCardId('Temple Council', other)).not.toBe(factionIdFromName('Temple Council'));
    expect(powerCardId('Merchant Guilds', other)).toBe('power.0');
  });
});

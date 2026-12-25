/**
 * @vitest-environment jsdom
 *
 * powerWithoutAFirst.test.jsx: A POWER WHOSE ONLY MEMBER LEADS ANOTHER is told with that member's name and no place in it (round 1, people
 * 1): nobody leads two powers, so the record sets them second, and "second" of nobody is no word for a page. Where a power has a first,
 * every place is told as before.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';

afterEach(cleanup);
const town = (/** @type {Array<Record<string, any>>} */ npcs) => ({
  id: 'lone', name: 'Aston', tier: 'hamlet', institutions: [],
  powerStructure: { factions: [{ faction: 'Elders', power: 60, category: 'government', isGoverning: true, desc: 'Residents trusted with the common business.' }, { faction: 'Merchants', power: 30, category: 'economy', desc: 'Traders.' }] }, npcs,
});
const ada = { id: 'a', name: 'Ada Marsh', memberships: [{ power: 'Elders', rank: 1, share: 0.6 }, { power: 'Merchants', rank: 2, share: 0.4 }] };
const odo = { id: 'o', name: 'Odo Reed', memberships: [{ power: 'Merchants', rank: 1, share: 1 }] };
const rowsOf = (/** @type {Array<Record<string, any>>} */ npcs) => {
  const s = town(npcs);
  const { container } = render(<PowerTab powerStructure={s.powerStructure} settlement={s} />);
  return [...container.querySelectorAll('.lk-power-members')].map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim()).filter((t) => /\bmembers?\b/.test(t));
};

describe('the members of a power', () => {
  test('one with nobody first tells its member by name alone', () => {
    const rows = rowsOf([ada]);
    expect(rows).toContain('1 member · first Ada Marsh');
    expect(rows).toContain('1 member · Ada Marsh');
  });
  test('one with a first tells every place', () => {
    expect(rowsOf([ada, odo])).toContain('2 members · first Odo Reed · second Ada Marsh');
  });
});

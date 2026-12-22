/** @vitest-environment jsdom */
/**
 * A maker's list of whom a house backs never holds a power the town keeps hidden; the town's own hidden ties stay as the town
 * made them. (TOWN SECOND 4, STEP 6; the chair's ruling of 11:19 UTC on 2026-12-20, point 4.)
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';

vi.mock('../../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { deriveFactionSupport, houseBacksShownOf } from '../../../src/domain/dossier/powerSupport.js';
import { toPublicSafe, HIDDEN_POWER_MASK } from '../../../src/domain/display/publicSafe.js';
import { useStore } from '../../../src/store/index.js';
import { InstitutionCard } from '../../../src/components/new/tabs/InstitutionsTab.jsx';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const HIDDEN = 'The Quiet Hand';
const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [
    { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Counting house', category: 'Economy', factionSource: HIDDEN },
  ],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: HIDDEN, category: 'other', power: 15, hidden: true },
  ] },
});
const AT = '2026-12-20T11:40:00.000Z';
/** The maker edits the counting house's list on its page and saves: the door's town is the one written. */
const edited = () => {
  const result = applyTownChange({ id: 's1', settlement: TOWN() }, { kind: 'set-backs', house: 'Counting house', powers: ['Town Council'], at: AT });
  expect(result.ok).toBe(true);
  return result.town.settlement;
};
const names = (town, house) => (houseBacksShownOf(town).get(house) || []).map((b) => b.faction);

describe('a maker\'s list never holds a hidden power; the town\'s hidden ties stay', () => {
  test('the town ties the house to its hidden power before any edit', () => {
    expect(names(TOWN(), 'Counting house')).toEqual([HIDDEN]);
  });

  test('the stored line holds neither the hidden name nor any stand-in', () => {
    const line = edited().institutions[1]._userEdits.backs.value;
    expect(line).toBe('Town Council');
    expect(line.toLowerCase()).not.toContain(HIDDEN.toLowerCase()); // anchored: the same line is found to read "Town Council" on the line above
    expect(line).not.toContain(HIDDEN_POWER_MASK); // anchored: the same line is found to read "Town Council" above
  });

  test('on the maker\'s page the hidden tie still stands beside the maker\'s list, and the Power page lists the house under it', () => {
    const town = edited();
    expect(names(town, 'Counting house')).toEqual(expect.arrayContaining(['Town Council', HIDDEN]));
    expect(names(town, 'Counting house')).toHaveLength(2);
    expect(deriveFactionSupport(town).get(HIDDEN).map((e) => e.name)).toContain('Counting house');
    expect(deriveFactionSupport(town).get('Town Council').map((e) => [e.name, e.basis])).toContainEqual(['Counting house', 'authored']);
  });

  test('the players\' projection and the Gallery\'s hold no stand-in in the house\'s line and no tie to the hidden power', () => {
    for (const options of [{}, { pressed: true }]) {
      const served = toPublicSafe(edited(), options);
      const house = served.institutions.find((i) => i.name === 'Counting house');
      expect(house.backs).toBe('Town Council');
      expect(String(house.backs)).not.toContain(HIDDEN_POWER_MASK); // anchored: the same words are found to read "Town Council" on the line above
      expect(names(served, 'Counting house')).toEqual(['Town Council']);
      expectAbsentWithAnchor(JSON.stringify(served).toLowerCase(), HIDDEN.toLowerCase(), 'town council');
    }
  });

  test('a line written by hand to hold the hidden name is refused at the write, in any letter case', () => {
    for (const powers of [[HIDDEN], ['Town Council', 'the quiet hand'], ['THE QUIET HAND']]) {
      expect(applyTownChange({ id: 's1', settlement: TOWN() }, { kind: 'set-backs', house: 'Granary', powers, at: AT })).toEqual({ ok: false, code: 'hidden_power' });
    }
  });

  describe('the old inline editor\'s write (the search\'s house card, armed by the old switch)', () => {
    beforeEach(() => { useStore.setState({ settlement: TOWN(), activeSaveId: null, editMode: true }); });
    afterEach(() => { cleanup(); useStore.setState({ settlement: null, editMode: false }); });
    const card = () => render(<InstitutionCard inst={TOWN().institutions[0]} category="Economy" label="Granary" services={[]} sets={{}} canAuthor index={0}
      powers={TOWN().powerStructure.factions.map((f) => f.faction)} backs={[{ faction: 'Merchant Council' }]} />);
    const press = (container, name) => fireEvent.click(within(container).getByRole('button', { name }));
    test('a list naming the hidden power is refused at the write; a list without it is written', () => {
      const { container } = card();
      press(container, 'Edit who Granary backs');
      press(container, HIDDEN);
      press(container, 'Done editing who Granary backs');
      expect(useStore.getState().settlement.institutions[0]._userEdits).toBeUndefined();
      press(container, 'Edit who Granary backs');
      press(container, 'Town Council');
      press(container, 'Done editing who Granary backs');
      expect(useStore.getState().settlement.institutions[0]._userEdits.backs.value).toBe('Merchant Council · Town Council');
    });
  });
});

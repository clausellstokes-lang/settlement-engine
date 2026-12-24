/**
 * tests/security/storeBacksLineHidden.test.js: THE STORE'S OWN WRITE OF A HOUSE'S BACKS LINE IS GUARDED AS THE DOOR'S IS.
 * What is guaranteed, by label:
 *   S1  the store's write of a house's backs line refuses a line that names a power the town keeps hidden, in any letter
 *       case, in the spelt form, in the old form and in the pushed form: nothing is written.
 *   S2  a line of powers that stand openly is written as before, and "as recorded" still lets it go.
 *   S3  every other field the store writes by the same action is written as before.
 *   S4  the reading stands on the page that offers the powers, not on the first page; until it is here a line that names a power
 *       is refused, an open power's too, and a line that names none is written.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { useStore } from '../../src/store/index.js';
import '../../src/domain/powerNameHidden.js'; // the Institutions page brings the reading; this file does it in the page's place

const HIDDEN = 'The Quiet_Hand';
const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy', desc: 'Stores the grain.' }],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: HIDDEN, category: 'other', power: 15, hidden: true },
  ] },
});
const house = () => useStore.getState().settlement.institutions[0];
const write = (line) => useStore.getState().applyUserEditAction('institution', 0, 'backs', line);

describe('the store\'s own write of a house\'s backs line is guarded as the door\'s is', () => {
  beforeEach(() => { useStore.setState({ settlement: TOWN(), activeSaveId: null }); });
  afterEach(() => { useStore.setState({ settlement: null }); });

  it('S1 a line that names a hidden power is refused in each form tried: nothing is written', () => {
    for (const line of [
      HIDDEN, 'the quiet_hand', 'THE QUIET HAND', 'The Quiet Hand', 'Town Council · the quiet hand',
      'Town Council, THE QUIET_HAND', 'The Quiet Hand +40 · Town Council -40', 'Town Council -40 · the quiet_hand +40',
    ]) {
      write(line);
      expect(Object.hasOwn(house(), 'backs'), line).toBe(false);
      expect(house()._userEdits, line).toBeUndefined();
    }
  });

  it('S2 a line of powers that stand openly is written as before, and is let go as before', () => {
    write('Town Council');
    expect(house().backs).toBe('Town Council');
    expect(house()._userEdits.backs.value).toBe('Town Council');
    write('Merchant Council -40 · Town Council +40');
    expect(house().backs).toBe('Merchant Council -40 · Town Council +40');
    useStore.getState().revertUserEditAction('institution', 0, 'backs');
    expect(Object.hasOwn(house(), 'backs') && house().backs !== undefined).toBe(false);
  });

  it('S3 another field of the same action is written as before, whatever it says', () => {
    useStore.getState().applyUserEditAction('institution', 0, 'desc', `Kept by ${HIDDEN}.`);
    expect(house().desc).toBe(`Kept by ${HIDDEN}.`);
  });

  it('S4 until the reading is here a line that names a power is refused, an open power\'s too, and the first page holds the door alone', async () => {
    const { EAGER_FIRST_PAINT_MODULES } = await import('../../vite.config.js');
    const first = [...EAGER_FIRST_PAINT_MODULES].map((file) => file.replaceAll('\\', '/'));
    expect(first.some((file) => file.endsWith('src/domain/hiddenNameDoor.js'))).toBe(true);
    expect(first.some((file) => file.endsWith('src/domain/powerNameHidden.js')), 'the reading').toBe(false);
    expect(first.some((file) => file.endsWith('src/domain/display/caseFold.js')), 'the reading\'s table of letters').toBe(false);
    vi.resetModules();
    const { namesReadHidden } = await import('../../src/domain/hiddenNameDoor.js');
    expect(namesReadHidden(TOWN(), ['Town Council'])).toBe(true);
    expect(namesReadHidden(TOWN(), [])).toBe(false);
    await import('../../src/domain/powerNameHidden.js');
    expect(namesReadHidden(TOWN(), ['Town Council'])).toBe(false);
    expect(namesReadHidden(TOWN(), ['Town Council', 'the QUIET hand'])).toBe(true);
  });
});

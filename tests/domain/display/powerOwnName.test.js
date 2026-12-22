/** powerOwnName.test.js: A RENAMED POWER'S OWN NAME, one case a rule: who has one on the maker's page, and who on a reader's. */
import { describe, expect, test } from 'vitest';
import { governmentOwnName, governmentOwnLabel, ownNameLabel, ownNameOfPower, powerNameListed } from '../../../src/domain/display/powerOwnName.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { boxFor, governmentOfBox } from '../../../src/data/governmentGrid.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const row = (faction, category, formerNames, more = {}) => ({ faction, category, power: 20, ...(formerNames ? { formerNames } : {}), ...more });
const town = (...factions) => ({ name: 'Keyburg', tier: 'town', powerStructure: { factions } });
const mine = (r) => ownNameOfPower(town(r), r);

describe('on the maker\'s own pages', () => {
  test('a power that was renamed, by today\'s name; one that keeps an older name, or was renamed back, has none', () => {
    expect(mine(row('The Dawn Choir', 'religious', ['Religion']))).toBe('Religion');
    expect(mine(row('The Dawn Choir', 'religious', ['Religious Authorities']))).toBe('Religion');
    expect(mine(row('The Dawn Choir', 'religious', ['Religion', 'The Dusk Choir']))).toBe('Religion');
    expect(mine(row('The Old Blood', 'noble', ['Landed Gentry']))).toBe('Gentry');
    expect(mine(row('The Red Hand', 'criminal', ["Thieves' Guild"]))).toBe('Organized Crime');
    expect(mine(row('Religious Authorities', 'religious'))).toBeNull();
    expect(mine(row('Religion', 'religious', ['The Dawn Choir']))).toBeNull();
    expect(mine(row('Military', 'military', ['Military Council'])), 'the name of an old council, kept at a fold').toBeNull();
    expect(mine(row('The Creditors', 'economy', ['Merchants'], { of: 'merchant' })), 'a bloc').toBeNull();
    expect(mine(row('Religion of the Dawn', 'religious', ['Religion'])), 'even where the new name says its kind').toBe('Religion');
  });
  test('the fixed label of a line of names', () => {
    const s = town(row('Religious Authorities', 'religious'), row('The Creditors', 'economy', null, { of: 'merchant' }));
    expect(ownNameLabel(s, 'Religious Authorities')).toBe('Religion');
    expect(ownNameLabel(s, 'The Creditors')).toBe('The Creditors');
    expect(ownNameLabel(town(row('The Dawn Choir', 'religious', ['Religion'])), 'The Dawn Choir')).toBe('Religion');
  });
});

describe('on a reader\'s page', () => {
  const read = (...rows) => { const s = toPublicSafe(town(...rows)); return s.powerStructure.factions.map((f) => powerNameListed(s, f.faction, { reader: true })); };
  test('the word of the kind the page may show, by the size for the Nobility; no earlier name is served', () => {
    expectAbsentWithAnchor(JSON.stringify(toPublicSafe(town(row('The Dawn Choir', 'religious', ['Religion'])))), 'formerNames', 'The Dawn Choir');
    expect(read(row('The Dawn Choir', 'religious', ['Religion']), row('The Old Blood', 'noble', ['Gentry']), row('Religious Authorities', 'religious')))
      .toEqual(['The Dawn Choir (Religion)', 'The Old Blood (Gentry)', 'Religious Authorities']);
    expect(read(row('The Loom', 'economy', ['Artisans'], { kind: { craftPower: true } }), row('The Purse', 'economy', ['Merchants'], { kind: {} }))).toEqual(['The Loom (Artisans)', 'The Purse (Merchants)']);
  });
  test('a renamed Organized Crime prints its new name alone', () => {
    expect(read(row('The Red Hand', 'criminal', ['Organized Crime']), row('Merchants', 'economy'))).toEqual(['The Red Hand', 'Merchants']);
  });
});

describe('a government', () => {
  const at = (name, more = {}) => ({ powerStructure: { government: name, seat: { v: 1, from: 'born', ...governmentOfBox(boxFor({ kind: 'arcane', tier: 'city', way: 'crown' }), { sex: 'female' }), sex: 'female', crisis: null, name, ...more } } });
  test('the box\'s own name in the ruler\'s form; none for its own name, nor for an old one a saved place keeps', () => {
    expect(governmentOwnName(at('The Ember Throne'))).toBe('Wizard Queen');
    expect(governmentOwnName(at('Wizard Queen'))).toBeNull();
    expect(['The Ember Throne', 'Wizard Queen'].map((n) => governmentOwnLabel(at(n)))).toEqual(['Wizard Queen', 'Wizard Queen']);
    expect(governmentOwnName(at('Merchant oligarchy', { from: 'folded', box: 'merchants.town.council' }))).toBeNull();
    expect(governmentOwnName(at('Wizard Queen', { crisis: { kind: 'under_siege', part: 0, government: { name: 'x' } } }), 'The Last Stand')).toBe('War Council');
  });
});

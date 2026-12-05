/** @vitest-environment jsdom */
// BH-2: what a town sells, derived at print from the houses it holds. A row prints under its one
// bearer, never beside a row of its own family under that house, never twice by name, and only
// where magic works. Every page prints it from the record it is handed (BH-5: the players' page by its guard).
import { afterEach, describe, expect, it, vi } from 'vitest';

// The page's failed or failing venture, set per arm (null: none).
const venture = vi.hoisted(() => ({ name: null }));
vi.mock('../../../src/domain/facts/houseInputAtHand.js', async (orig) => ({
  ...(await orig()),
  ventureHouseOf: () => (venture.name ? { name: venture.name, venture: 'abandoned' } : null),
}));
import { cleanup, render } from '@testing-library/react';
import { ServicesTab } from '../../../src/components/new/tabs/ServicesTab.jsx';
import { institutionsWithServices } from '../../../src/components/new/tabs/InstitutionsTab.jsx';
import { servicesSlice } from '../../../src/pdf/lib/viewModelBodySlices.js';
import { DERIVED_OFFERS } from '../../../src/data/townOffers.js';
import {
  townOffersOf, townOffersFamily, servicesShownOf, offerFamiliesOfService,
} from '../../../src/domain/display/townOffers.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); venture.name = null; });

const house = (name) => ({ name, category: 'Magic' });
const row = (name, institution) => ({ name, desc: `${name}.`, institution });

/** A city holding a scribe, an enchanter, a wizard's tower and both theatre houses. */
function city(extra = {}) {
  return {
    name: 'Testford',
    tier: 'city',
    config: { priorityMagic: 60 },
    institutions: [house('Scroll scribe'), house("Enchanter's shop"), house("Wizard's tower"), house('Theaters'), house('Multiple theaters')],
    availableServices: {
      information: [row('Document writing', 'Scroll scribe')],
      magic: [row('Enchantment services', "Enchanter's shop"), row('Arcane identification', "Wizard's tower")],
      entertainment: [row('Performances', 'Theaters'), row('Regular performances', 'Multiple theaters')],
    },
    ...extra,
  };
}

const BUY_CATEGORIES = ['magic', 'entertainment'];
const derivedNames = (rec) => townOffersOf(rec).filter((r) => r.derived && BUY_CATEGORIES.includes(r.category)).map((r) => `${r.name} @ ${r.institution}`);

describe('the BUY rows', () => {
  it('a city holding the sellers offers scrolls, items, spellcasting and illusion shows, each under one house', () => {
    expect(derivedNames(city())).toEqual([
      'Spell scrolls @ Scroll scribe',
      "Magic items @ Enchanter's shop",
      "Spellcasting @ Wizard's tower",
      'Illusion shows @ Multiple theaters',
    ]);
    for (const family of ['scrolls', 'magic_items', 'spellcasting', 'magical_entertainment']) {
      expect(townOffersFamily(city(), family), family).toBe(true);
    }
  });

  it('no BUY row where magic does not work', () => {
    const rec = city({ config: { priorityMagic: 60, magicExists: false } });
    expect(derivedNames(rec)).toEqual([]);
    expect(townOffersFamily(rec, 'scrolls')).toBe(false);
  });

  it('no row beside a stored row of its own family under the same house', () => {
    const rec = city();
    rec.availableServices.magic.push(row('Scrying (limited)', "Wizard's tower"));
    expectAbsentWithAnchor(derivedNames(rec), "Spellcasting @ Wizard's tower", 'Spell scrolls @ Scroll scribe');
    expect(townOffersFamily(rec, 'spellcasting')).toBe(true);
  });

  it('no row whose name a stored row of the town already prints', () => {
    const rec = city();
    rec.availableServices.custom = [{ name: 'Magic items', custom: true }];
    expect(derivedNames(rec).filter((n) => n.startsWith('Magic items'))).toEqual([]);
  });

  it('one bearer per town, by the table\'s fixed order', () => {
    const both = derivedNames(city()).filter((n) => n.startsWith('Illusion shows'));
    expect(both).toEqual(['Illusion shows @ Multiple theaters']);
    const one = city({ institutions: [house('Theaters')] });
    expect(derivedNames(one)).toEqual(['Illusion shows @ Theaters']);
  });

  it('no row from a house that is ruined or inactive', () => {
    const rec = city();
    rec.institutions[0] = { ...rec.institutions[0], status: 'ruined' };
    expect(derivedNames(rec).filter((n) => n.startsWith('Spell scrolls'))).toEqual([]);
  });

  it('no row from the house the page names a failed or failing venture', () => {
    venture.name = 'Scroll scribe';
    expect(derivedNames(city()).filter((n) => n.startsWith('Spell scrolls'))).toEqual([]);
    expect(derivedNames(city())).toContain("Magic items @ Enchanter's shop");
  });

  it('no row where no bearer stands: a Mages\' guild alone sells no derived spellcasting', () => {
    const rec = city({ institutions: [house("Mages' guild")], availableServices: { magic: [row('Spell services', "Mages' guild")] } });
    expect(derivedNames(rec)).toEqual([]);
  });

  it('every derived row names its family in the one table', () => {
    for (const def of DERIVED_OFFERS) expect(offerFamiliesOfService(def.name), def.name).toContain(def.family);
  });

  it('the merged list keeps every stored row in place and never writes the record', () => {
    const rec = city();
    const before = JSON.stringify(rec);
    const shown = servicesShownOf(rec, { audience: 'owner' });
    expect(JSON.stringify(rec)).toBe(before);
    expect(shown.information).toEqual(rec.availableServices.information);
    expect(shown.magic.slice(0, 2)).toEqual(rec.availableServices.magic);
    expect(shown.magic.slice(2).map((r) => r.name)).toEqual(['Spell scrolls', 'Magic items', 'Spellcasting']);
    expect(shown.entertainment.map((r) => r.name)).toEqual(['Performances', 'Regular performances', 'Illusion shows']);
    expect(shown.employment.map((r) => r.name)).toEqual(['Performer hire', 'Artisan hire']);
  });

  it('every page derives by the one rule from the record it is handed', () => {
    const rec = city();
    expect(servicesShownOf(rec, { audience: 'player' })).toEqual(servicesShownOf(rec, { audience: 'owner' }));
  });
});

describe('the surfaces', () => {
  it('the owner\'s Services tab prints the row with its house beneath it', () => {
    const rec = city();
    const { container } = render(<ServicesTab services={rec.availableServices} settlement={rec} />);
    const text = container.textContent || '';
    expect(text).toContain('Spell scrolls');
    expect(text).toContain('Written spells, from minor charms to greater workings.');
  });

  it('the owner\'s page prints the scrolls under a scribe with no row of its own; the players\' page does not', () => {
    const rec = city();
    rec.availableServices = { ...rec.availableServices, information: [] };
    const owner = render(<ServicesTab services={rec.availableServices} settlement={rec} />).container.textContent || '';
    expect(owner).toContain('Spell scrolls');
    cleanup();
    const player = render(<ServicesTab services={rec.availableServices} settlement={rec} playerView />).container.textContent || '';
    expectAbsentWithAnchor(player, 'Spell scrolls', 'Arcane identification');
  });

  it('a page handed a record whose scribe prints no row of its own prints no scrolls', () => {
    const rec = city();
    rec.availableServices = { ...rec.availableServices, information: [] };
    const { container } = render(<ServicesTab services={rec.availableServices} settlement={rec} playerView />);
    expectAbsentWithAnchor(container.textContent || '', 'Spell scrolls', 'Arcane identification');
  });

  it('the house cards carry the row under its house', () => {
    const scribe = (aud) => institutionsWithServices(city(), aud).find((h) => h.inst?.name === 'Scroll scribe');
    expect(scribe({ audience: 'owner' }).services.map((r) => r.name)).toEqual(['Document writing', 'Spell scrolls']);
    expect(scribe(undefined).services.map((r) => r.name)).toEqual(['Document writing', 'Spell scrolls']);
  });

  it('the PDF services slice prints it', () => {
    const names = Object.values(servicesSlice(city()).available).flat().map((r) => r.name);
    expect(names).toContain('Spell scrolls');
    expect(names).toContain('Illusion shows');
  });
});

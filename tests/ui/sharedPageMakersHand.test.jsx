/**
 * A READER NEVER SEES WHAT THE MAKER ADDED BY HAND (NEW WORDS 6, row 517, HELD): the Institutions page of a shared settlement, in
 * both its faces, prints no mark on a house its maker added nor on a Backs line its maker chose; the maker's own page prints both.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { InstitutionsTab, House, housesPageOf } from '../../src/components/new/tabs/InstitutionsTab.jsx';

/** @type {any} */ let town = null;
beforeAll(() => {
  const made = generateSettlementPipeline(/** @type {any} */ ({ settType: 'town' }), null, { seed: 'makers-hand' });
  town = { ...made, institutions: made.institutions.map((/** @type {any} */ inst) => ({ ...inst, source: 'forced', forcedByToggle: true })) };
}, 60000);

const page = (/** @type {object} */ viewer) => renderToStaticMarkup(<InstitutionsTab settlement={town} {...viewer} />);
/** One house with a Backs line the maker chose, as the page draws it for this viewer. */
const house = (/** @type {any} */ viewer) => {
  const { houses, ctx } = housesPageOf(town, viewer);
  const entry = Object.values(houses).flat(2).find((/** @type {any} */ e) => e && e.inst) || houses[0];
  return renderToStaticMarkup(<House entry={{ ...entry, authored: true, backs: [{ faction: 'The Merchants' }] }} ctx={ctx} kind={null} runAddress={null} />);
};

describe('ROW 517: no reader is told what the maker added by hand', () => {
  it('the maker\'s own page says it', () => {
    expect(page({ canAuthor: true })).toContain('Added by you');
    expect(house({ canAuthor: true })).toContain('Chosen by you');
  });
  for (const [name, viewer] of Object.entries({ 'a shared page': { publicDossier: true }, 'a private link': { playerView: true } })) {
    it(`${name} does not`, () => {
      const html = page(viewer);
      expect(html).toContain('lk-houses-entry'); // the houses stand
      expect(html).not.toMatch(/Added by you|Chosen by you|\bYOU\b/); // anchored: the same markup is found to hold the houses on the line above
      expect(house(viewer)).toContain('The Merchants');
      expect(house(viewer)).not.toMatch(/Added by you|Chosen by you|\bYOU\b/); // anchored: the same house is found to name the Merchants on the line above
    });
  }
});

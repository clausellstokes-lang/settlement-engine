/** @vitest-environment jsdom */
/**
 * oneWordEverywhere.test.jsx: A THING IS CALLED THE SAME ON EVERY PAGE, and a line says no more than its page's mark allows.
 *
 * THIS FILE REDS WHEN Relationships prints a tie's stored kind in place of the one other pages print; when "What changes" or the Chronicle
 * carries the mark of how a good travels in the good's name, or tells a good that only took such a mark as new; when the quarrel over a
 * named good speaks of a price another good has; when one kind of service has two names; or when a house stopped by the siege is described
 * after its mark by the siege's own line in place of the ordinary one, on the page, in the printed record's chapters or in the journal.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { summary } from '../../src/components/townPages/changeSummary.js';
import { cameAndWent } from '../../src/components/changeLog/changeFacts.js';
import { KIND_WORDS } from '../../src/domain/display/priceMoves.js';
import { KIND_NOUNS } from '../../src/domain/display/priceReasons.js';
import { SCARCITY_STORED_LIVE, tensionDescriptionShown } from '../../src/domain/display/tensionDescriptionShown.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { DESC_VARIANT_SIBLINGS } from '../../src/data/institutionDescVariants.js';
import { descOfOrdinaryTimes } from '../../src/domain/display/institutionDescShown.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { markedOnPage } from '../../src/pdf/lib/crisisMarksOnPage.js';
import { pricedTown } from '../helpers/pricedTown.js';

vi.setConfig({ testTimeout: 60_000 });
afterEach(cleanup);
const draw = (el) => render(<React.Suspense fallback={null}>{el}</React.Suspense>).container.textContent.replace(/\s+/g, ' ');

test('a tie is named on Relationships as on every other page', () => {
  const said = draw(<RelationshipsTab settlement={{ id: 's', name: 'Mirefield', tier: 'town', npcs: [], relationships: [{ type: 'ally', typeName: 'Shared Allegiance', npc1Name: 'Una', npc2Name: 'Bea' }] }} />);
  expect(said).toContain('Shared allegiance');
  expect(said).not.toContain('Shared Allegiance'); // anchored: the same text holds the kind as it is printed
});

describe('a good is told by its name, and how it travels stays on Economics', () => {
  const thing = (op, kind, label) => ({ op, thing: { kind, label }, cause: 'x' });
  const told = (delta) => summary({ delta, left: [] }, {}, {});
  test('what comes and goes', () => {
    expect(told([thing('add', 'export', 'Fish oil (naval route only)')]).added).toEqual(['Export: Fish oil']);
  });
  test('a good that only takes the mark is neither new nor gone, and its page is named', () => {
    const shown = told([thing('remove', 'export', 'Fish oil'), thing('add', 'export', 'Fish oil (naval route only)')]);
    expect([shown.added, shown.removed, shown.changed]).toEqual([[], [], ['Economics']]);
  });
  test('the Chronicle', () => {
    const town = (exports) => ({ settlement: { name: 'Mirefield', economicState: { primaryExports: exports } } });
    const found = JSON.stringify(cameAndWent(town([]), town(['Fish oil (naval route only)']), [], []));
    expect(found).toContain('Fish oil');
    expect(found.replace(/export:[^"]*/g, '')).not.toContain('naval route'); // anchored: the same text names the good
  });
});

test('the quarrel over a named good speaks of that good\'s price alone', () => {
  const town = { name: 'Mirefield', tier: 'town', resourceAnalysis: { imports: { critical: ['iron ore'], reasons: { 'iron ore': 'Required by Blacksmith but not available locally' } } } };
  const said = (wares) => tensionDescriptionShown(pricedTown(town, { wares }), { type: 'resource_scarcity', description: SCARCITY_STORED_LIVE });
  expect(said({ iron_ore: 'double' })).toMatch(/^A critical resource, iron ore, .*price/);
  expect(said({ bread: 'double' })).toMatch(/^There is talk that iron ore will run short, /); // 2026-12-25: iron ore costs no more than usual there and nobody is short of it (wantingLines.js)
  expect(said({ bread: 'double' })).toBe(said({}));
});

test('one kind of service has one name', () => {
  for (const kind of ['killers', 'seers', 'slave_trade', 'animals', 'horses']) expect(KIND_NOUNS[kind], kind).toBe(KIND_WORDS[kind]);
  expect(KIND_WORDS).toMatchObject({ killers: 'assassins', seers: 'seers', slave_trade: 'slavers', animals: 'animal handlers', horses: 'animals for hire' });
});

describe('a house the siege has stopped: the mark, then the line of ordinary times', () => {
  const CALM = 'A bridge with a toll house. The keeper collects passage fees and performs basic maintenance. It is small money, but steady.';
  const town = { id: 's', name: 'Mirefield', tier: 'town', config: {}, stress: [{ type: 'under_siege' }], npcs: [], powerStructure: { factions: [] }, economicState: {},
    institutions: [{ name: 'Toll bridge', category: 'Infrastructure', desc: CALM }, { name: 'Customs house', category: 'Government', desc: 'Levies charged on all trade in and out by road or harbour, collected by officials of crown or town.' }] };
  const record = printRecordOf(town, { audience: 'owner' });
  test('on the page, in the PDF and in the journal; the record\'s own line stays the siege\'s', () => {
    expect(draw(<InstitutionsTab settlement={town} />)).toContain(`Stopped by the siege. ${CALM}`);
    expect(record.institutions[0].desc).toContain('nothing is taken');
    expect(markedOnPage(record, 'house', record.institutions[0], record.institutions[0].desc)).toBe(`Stopped by the siege. ${CALM}`);
    const journal = buildJournalPages(buildViewModel({ settlement: record }), { settlement: record }).find((p) => p.name === 'Institutions').markdown;
    expect(journal).toContain(`Stopped by the siege. ${CALM}`);
  });
  test('the ordinary line is the one the place admits: no harbour where none stands', () => {
    expect(record.institutions[1].descOrdinary).toBe('Levies charged on all trade in and out by road, collected by sworn officials.'); // 2026-12-25: not "of crown or town", as if nobody knew (a slip about the place)
  });
  test('a line the late table holds gives way too, and one a culture words its own way', () => {
    const city = { ...town, tier: 'metropolis', population: 40000, config: { culture: 'mesoamerican' }, institutions: [
      { name: 'Brewery', category: 'Crafts', desc: 'Brews ale and beer on a commercial scale for the taverns; while the siege holds the roads none of it goes further. It uses a great deal of grain and employs many people.' },
      { name: 'Great cathedral', category: 'Religious', desc: 'Metropolitan cathedral. The region\'s highest religious authority has its seat here, and its pilgrims cannot reach it while the siege holds.' },
      { name: 'Tavern', category: 'Economy', desc: 'Ale and talk.' }] };
    for (const audience of ['owner', 'reader']) {
      const [brewery, cathedral] = printRecordOf(city, { audience }).institutions;
      expect(brewery.desc).toContain('while the siege holds the roads');
      expect(brewery.descOrdinary).toBe('Brews ale and beer on a commercial scale to be drunk here. It uses a great deal of grain and employs many people.'); // ROUND 2, wealth: no ale is exported; 2026-12-26: one tavern stands here, and "the taverns" asks for several (slips-place)
      expect(cathedral.descOrdinary ?? cathedral.desc).not.toMatch(/siege|cathedral/i); // anchored: the next line reads the owner's words
      if (audience === 'owner') expect(cathedral.descOrdinary).toBe('The chief temple of the region, and the seat of its highest priest. Pilgrims come to it.');
    }
  });
  test('any other line, and one a maker typed, stays as it is', () => {
    expect(descOfOrdinaryTimes(CALM, town)).toBe(CALM);
    expect(descOfOrdinaryTimes('My own bridge.', town)).toBe('My own bridge.');
    expect(Object.keys(DESC_VARIANT_SIBLINGS).length).toBeGreaterThan(10);
  });
});

test('the journal of a printed record describes a wall by the culture that named it', () => {
  const town = printRecordOf({ name: 'Mirefield', tier: 'town', config: { culture: 'norse' }, npcs: [], powerStructure: { factions: [] }, economicState: {},
    institutions: [{ name: 'Town walls', category: 'Defense', desc: 'Stone fortifications with gates. Expensive to build and maintain.' }] }, { audience: 'owner' });
  const journal = buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).find((p) => p.name === 'Institutions').markdown;
  expect(journal).toContain('**Earthen ramparts**: Earth and timber fortifications with gates.');
});

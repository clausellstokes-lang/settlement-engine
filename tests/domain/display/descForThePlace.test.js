/**
 * descForThePlace.test.js: A HOUSE'S LINE AGAINST THE PLACE IT STANDS IN TODAY (round 2 of 2026-12-25, road.md class 1). The rows are sound: every line is
 * one a table holds, every atom is one the vocabulary answers, every plain line fits where its row refuses the stored one. And the question
 * asks: a refused line gives way to another of its own pool, else to its plain line; the maker's own words stay.
 */
import { describe, expect, it } from 'vitest';
import { DESC_NEEDS } from '../../../src/data/institutionDescNeeds.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { descTableLines } from '../../../src/domain/display/institutionDescBritish.js';
import { DESC_PLAIN } from '../../../src/domain/display/institutionDescPlain.js';
import { assertDeclarable, atomsOf, declarationOf } from '../../../src/domain/facts/factVocabulary.js';

const place = (terrain, route, more = {}) => ({ name: 'Here', tier: 'town', population: 2000, institutions: [], config: { terrainType: terrain, tradeRouteAccess: route }, ...more });
const CARAVANSERAI = 'A stout walled enclosure for desert merchants, with stabling for camels, locked stores, a well, and sleeping room for fifty.';

describe('the rows', () => {
  it('every line is one the tables hold, and every atom one the vocabulary answers', () => {
    const held = new Set([...descTableLines(), ...DESC_PLAIN.map(([line]) => line)]);
    expect(DESC_NEEDS.flatMap((row) => row.lines).filter((line) => !held.has(line))).toEqual([]);
    for (const row of DESC_NEEDS) for (const part of [row, ...row.plain]) for (const atom of atomsOf(declarationOf(part))) expect(() => assertDeclarable(atom.replace(/^no /, ''))).not.toThrow();
  });
  it('no plain line is one of those it stands in for, and none is empty or ends without a stop', () => {
    for (const row of DESC_NEEDS) for (const { text } of row.plain) { expect(row.lines).not.toContain(text); expect(text).toMatch(/[.]$/); expect(text).not.toMatch(/[\u2014]/); }
  });
});

describe('the question', () => {
  const house = { name: 'Caravanserai', category: 'Economy', desc: CARAVANSERAI };
  const shown = (settlement, audience = 'owner', inst = house) => institutionDescShown(inst, settlement, { audience });
  it('a line of the desert stands in the desert, and gives way elsewhere, on the shared page too', () => {
    expect(shown(place('desert', 'crossroads'))).toBe(CARAVANSERAI);
    for (const audience of ['owner', 'reader']) expect(shown(place('riverside', 'river'), audience)).toMatch(/^A large walled compound for overland merchants: stabling for horses and mules/);
  });
  it('words its maker wrote stay, and so does a line where the record does not say where the place lies', () => {
    expect(shown(place('riverside', 'river'), 'owner', { ...house, desc: 'Camels, camels, camels.' })).toBe('Camels, camels, camels.');
    expect(shown(place('riverside', 'river'), 'owner', { ...house, source: 'custom' })).toBe(CARAVANSERAI);
    expect(shown({ ...place('', ''), config: {} })).toBe(CARAVANSERAI);
  });
});

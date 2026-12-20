/**
 * ruinedHouseDoesNotCount.test.js - CURES AFTER 20, R6 (the chair's ruling of 2026-12-20): A RUINED HOUSE DOES NOT COUNT where the
 * town editor asks what a town holds. Three readers filter the roster through `liveInstitutions` (the ruin filter), each named:
 *   goodFit.js :: exportWriterInputs (the inputs the export writer reads again; `importFit.js` reads the same inputs)
 *   institutionFit.js :: townFacts (the facts of the fit: what a house needs, what excludes it)
 *   weightWorking.js :: conditionsOf (the supply a trade-dependent house is judged by; `townWeight.js` weighs these houses)
 * REDS WHEN: a house that stands in the record as ruined, abandoned or closed is read as held; or a standing house is lost.
 */
import { describe, expect, test } from 'vitest';
import { exportWriterInputs } from '../../../src/domain/townEdit/goodFit.js';
import { townFacts } from '../../../src/domain/townEdit/institutionFit.js';
import { conditionsOf } from '../../../src/domain/townEdit/weightWorking.js';

const ROSTER = [
  { name: 'Mill' },
  { name: 'Granary', status: 'ruined' },
  { name: 'Tavern', _worldPulseInactive: true },
  { name: 'Market', status: 'impaired' },
];
const TOWN = { tier: 'town', config: { tradeRouteAccess: 'road' }, institutions: ROSTER };
const STANDING = ['Mill', 'Market'];

describe('a ruined house does not count (R6)', () => {
  test('goodFit :: exportWriterInputs reads the standing houses alone', () => {
    expect(exportWriterInputs(TOWN).institutions.map((i) => i.name)).toEqual(STANDING);
  });
  test('institutionFit :: townFacts reads the standing houses alone (its names and its rows)', () => {
    const facts = townFacts(TOWN);
    expect(facts.names).toEqual(STANDING);
    expect(facts.institutions.map((i) => i.name)).toEqual(STANDING);
  });
  test('weightWorking :: conditionsOf reads the standing houses alone', () => {
    expect(conditionsOf(TOWN).institutions.map((i) => i.name)).toEqual(STANDING);
  });
  test('the record itself is not changed by the reading', () => {
    expect(TOWN.institutions).toHaveLength(4);
  });
});

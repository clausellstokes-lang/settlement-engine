/**
 * A CHANGE OF A SAVED SETTLEMENT SWAPS NO HOUSE OF ITS GOVERNMENT: at the birth the house that fits the government may take another's place
 * (`power/seatDecision.js :: fitTheHouse`); a saved settlement that is worked over for a change keeps its own, whatever government the change
 * brings about. Before, a crisis that moved the seat was worked over another house than stands there: the settlement kept its Royal seat, and
 * its services were those of a City administration nobody has.
 */
import { beforeAll, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';
import { bornAs } from '../../helpers/townChangeRuns.js';

beforeAll(loadGenerationLawPayloads);

test('a crisis that moves the seat leaves the house of the government standing, and what is worked anew is worked over it', () => {
  // the lowest of its row whose working would swap the house
  const city = bornAs({ settType: 'city' }, 'c11-swap-city-7');
  const governs = (/** @type {any} */ s) => s.institutions.filter((/** @type {any} */ i) => i.category === 'Government').map((/** @type {any} */ i) => i.name);
  expect(governs(city)).toEqual(['Royal seat']);
  const answer = applyTownChange({ settlement: city }, { kind: 'add-crisis', type: 'insurgency' });
  expect(answer.ok).toBe(true);
  const after = answer.town.settlement;
  expect(governs(after)).toEqual(['Royal seat']);
  expect(Object.values(after.availableServices).flat().filter((/** @type {any} */ row) => row.institution === 'Royal seat').map((/** @type {any} */ row) => row.name)).toContain('State governance');
  expectAbsentWithAnchor(JSON.stringify(after).toLowerCase(), 'city administration', 'royal seat', 'the house that stands is named, and the other nowhere');
}, 60000);

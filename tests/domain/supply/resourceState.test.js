/** resourceState.test.js: a resource's state, read once for the account and for the pages: depleted wins, then the maker's word, else available. */
import { describe, expect, it } from 'vitest';
import { resourceStateOf as changeStateOf } from '../../../src/domain/townEdit/placeFit.js';
import { resourceKeysOf, resourceStateOf } from '../../../src/domain/supply/resourceState.js';

const config = (/** @type {any} */ more = {}) => ({ nearbyResources: ['iron_deposits', 'grain_fields', 'river_fish'], ...more });
const stateOf = (/** @type {any} */ c) => resourceStateOf(c, 'iron_deposits');

describe('the state of a resource', () => {
  it('is available where nobody said anything else', () => {
    expect(stateOf(config())).toBe('available');
    expect(resourceKeysOf(config()).sort()).toEqual(['grain_fields', 'iron_deposits', 'river_fish']);
  });
  it('is abundant by the Create page\'s map or by a later change', () => {
    expect(stateOf(config({ nearbyResourcesState: { iron_deposits: 'abundant' } }))).toBe('abundant');
    expect(stateOf(config({ resourceEdits: { abundant: ['iron_deposits'] } }))).toBe('abundant');
  });
  it('is what the later change left, where the form once said abundant; and the form says nothing where the resources were left to chance', () => {
    const form = { nearbyResourcesState: { iron_deposits: 'abundant' } };
    expect(stateOf(config({ ...form, resourceEdits: { abundant: [] } }))).toBe('available');
    expect(stateOf(config({ ...form, nearbyResourcesRandom: true }))).toBe('available');
    expect(changeStateOf(config({ ...form, nearbyResourcesRandom: false }), 'iron_deposits')).toBe('abundant');
    expect(changeStateOf(config({ ...form, resourceEdits: { abundant: [] } }), 'iron_deposits')).toBe('there');
    expect(changeStateOf(config(), 'gem_deposits')).toBe('none');
  });
  it('is depleted where the record holds it so, whatever the maker once said', () => {
    const c = config({ nearbyResourcesNativeDepleted: ['iron_deposits'], nearbyResourcesDepleted: ['iron_deposits'], nearbyResourcesState: { iron_deposits: 'abundant' }, resourceEdits: { abundant: ['iron_deposits'] } });
    expect(stateOf(c)).toBe('depleted');
  });
});

/**
 * round1CrisisQuarrels.test.js: R1 CRISIS, the chair's round 2, class 2: a quarrel's matter is one that BOTH of its powers could claim. What each matter
 * asks is written down here by itself, apart from the table of the matters, so that the table cannot answer for itself.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, changed, ready, SIZES } from '../../helpers/round2Changes.js';

const RULES = ['rules', 'government'];
const TRADE = ['economy', 'noble', ...RULES];
/** The matter, and the kinds of power of which EACH of the two must be one. */
const EACH = {
  'Weights and measures used in trade': TRADE, 'Prices set on everyday goods': TRADE, 'Rights to the best market stalls': TRADE, 'Hoarding against a rise in price': TRADE,
  'Strangers trading without paying their dues': TRADE, 'Wages held back from hired hands': TRADE, 'Who may take on apprentices': TRADE, 'A craft secret carried from one shop to the other': ['economy'],
  'Who buys the raw materials first': ['economy'], 'Use of a shared yard and cart-way': ['economy', 'noble', 'religious'], 'Debased coin passed in trade': [...TRADE, 'criminal'], 'Spoiled goods sold as sound': [...TRADE, 'military'],
  'Military conscription of guild apprentices': ['military', 'craft', ...RULES], 'Who commands when danger comes': ['military', 'noble', ...RULES],
  'The right to raise a new levy': ['economy', 'noble', 'religious', 'military', ...RULES], 'An inheritance with two claimants': ['noble', 'economy'], 'A broken betrothal': ['noble', 'economy'], 'The teaching of children': ['religious', 'magic', ...RULES],
  'Stolen goods sold openly': ['criminal', 'economy', 'military', ...RULES],
};
/** The matters that are the workshops' own: one of the two is their power. */
const OF_THE_WORKSHOPS = ['Who may take on apprentices', 'A craft secret carried from one shop to the other'];
/** The kinds of the power of this name. @param {any} s @param {string} name @returns {string[]} */
const kindsOf = (s, name) => s.powerStructure.factions.filter((f) => f.faction === name)
  .flatMap((f) => [f.category, ...(f.isGoverning ? ['rules'] : []), ...(f.category === 'economy' && /artisan|craft/i.test(f.faction) ? ['craft'] : [])]);
/** What is wrong with the quarrels of a settlement, those that stood before a change left out. @param {any} s @param {any} [was] @returns {string[]} */
function faults(s, was) {
  const stood = new Set((was?.conflicts || []).map((c) => `${c.parties.join('>')}:${c.issue}`));
  return (s.conflicts || []).filter((c) => EACH[c.issue] && !stood.has(`${c.parties.join('>')}:${c.issue}`)).flatMap((c) => {
    const kinds = c.parties.map((p) => kindsOf(s, p));
    const said = `${c.issue}: ${kinds.map((k) => k.join('+')).join(' against ')}`;
    if (!kinds.every((k) => k.some((x) => EACH[c.issue].includes(x)))) return [`one side has no claim: ${said}`];
    if (OF_THE_WORKSHOPS.includes(c.issue) && !kinds.some((k) => k.includes('craft'))) return [`no workshops among them: ${said}`];
    if (c.issue === 'Stolen goods sold openly' && !s.institutions.some((i) => /black market/i.test(i.name))) return [`nowhere to sell them openly: ${said}`];
    return [];
  });
}

beforeAll(ready, 60000);
describe('a quarrel is over a matter that both sides could claim', () => {
  it.each(SIZES)('at a birth: %s', (size) => {
    const wrong = []; let read = 0;
    for (let i = 0; i < 60; i += 1) { const s = birth(size, `r2-quarrel-${size}-${i}`); read += (s.conflicts || []).length; wrong.push(...faults(s)); }
    expect(read, 'quarrels were read').toBeGreaterThan(20);
    expect([...new Set(wrong)]).toEqual([]);
  }, 60000);
});
describe('a quarrel that a change brings is over such a matter too', () => {
  it.each(['another ruler', 'another government', 'the watch taken out', 'the church taken out', 'another size', 'a siege laid', 'the road cut'])('after %s', (kind) => {
    const wrong = []; let made = 0;
    for (let i = 0; made < 9 && i < 24; i += 1) {
      const s = birth(['village', 'town', 'hamlet', 'thorp', 'city'][i % 5], `r2-quarrel-after-${i}`); const next = changed(s, kind);
      if (next) { made += 1; wrong.push(...faults(next, s)); }
    }
    expect(made, 'changes were made').toBeGreaterThanOrEqual(9);
    expect([...new Set(wrong)]).toEqual([]);
  }, 60000);
});

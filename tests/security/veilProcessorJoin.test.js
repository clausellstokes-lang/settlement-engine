/**
 * tests/security/veilProcessorJoin.test.js — 6c (the ledger-leak cure): the veil's SPELLED
 * processor join (src/domain/display/veilWithheld.js :: houseWorksProcessor) is EQUAL to the
 * product's own (src/generators/computeActiveChains.js :: institutionMatchesProcessor), which
 * the domain may not import. Every house of real births and every catalogue house, as born,
 * renamed with the stamp kept, unstamped, custom-marked and with an unknown stamp, against
 * every processor pattern the chain catalogue carries plus odd ones.
 */
import { describe, it, expect } from 'vitest';
import { houseWorksProcessor } from '../../src/domain/display/veilWithheld.js';
import { institutionMatchesProcessor } from '../../src/generators/computeActiveChains.js';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/goods/chains.js';
import { institutionalCatalog, catalogIdForName } from '../../src/data/institutionalCatalog.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** Every string held in any `processingInstitutions*` list of the chain catalogue. */
function catalogPatterns() {
  const out = new Set();
  (function walk(v, key) {
    if (Array.isArray(v)) { for (const x of v) (typeof x === 'string' && /^processingInstitutions/.test(key) ? out.add(x) : walk(x, key)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, /^processingInstitutions/.test(k) ? k : (/^processingInstitutions/.test(key) ? key : k));
  })(SUPPLY_CHAIN_NEEDS, '');
  return [...out];
}

describe('6c: the spelled processor join equals the product\'s', () => {
  it('on every house variant against every catalogue pattern', () => {
    const patterns = [...catalogPatterns(), '', 'Mill', "Thieves' guild (powerful)", 'Black market', 'x'.repeat(30)];
    expect(patterns.length).toBeGreaterThan(50);
    const names = Object.values(institutionalCatalog).flatMap(t => Object.values(t).flatMap(g => Object.keys(g)));
    const born = [['city', 'll-b'], ['metropolis', 'll-c']]
      .flatMap(([settType, seed]) => generateSettlementPipeline({ settType }, null, { seed, customContent: {} }).institutions);
    const houses = [
      ...born,
      ...names.map(name => ({ name, catalogId: catalogIdForName(name) })),
      ...names.map(name => ({ name: `Renamed ${name}`, catalogId: catalogIdForName(name) })),
      ...names.map(name => ({ name })),
      ...names.slice(0, 40).map(name => ({ name, source: 'custom', customContent: true })),
      { name: 'Odd house', catalogId: 'no_such_id' },
    ];
    let pairs = 0;
    const differ = [];
    for (const house of houses) for (const p of patterns) {
      pairs += 1;
      if (houseWorksProcessor(house, p) !== institutionMatchesProcessor(house, p)) differ.push(`${house.name} | ${p}`);
    }
    expect(pairs).toBeGreaterThan(10_000);
    expect(differ.slice(0, 5)).toEqual([]);
  });
});

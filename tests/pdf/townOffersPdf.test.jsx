// BH-2: the owner's document prints the rows a town offers because it holds their house: under the
// house's card in the Institutions chapter, and in the Services chapter's list.
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { CULTURE_PROFILE_KEYS } from '../../src/domain/cultureProfiles.js';
import { townOffersOf } from '../../src/domain/display/townOffers.js';

/** Every string under a react(-pdf) tree, function components executed. @param {any} n @param {string[]} acc */
const textsOf = (n, acc = []) => {
  if (n == null || typeof n === 'boolean') return acc;
  if (typeof n === 'string' || typeof n === 'number') { acc.push(String(n)); return acc; }
  if (Array.isArray(n)) { for (const x of n) textsOf(x, acc); return acc; }
  if (typeof n.type === 'function') return textsOf(n.type(n.props), acc);
  return textsOf(n.props?.children, acc);
};

/** @type {any} */ let town;
beforeAll(() => {
  // A city of the BH measure (seed hire-def-city-4) holding a scribe, an enchanter and a wizard's tower.
  const culture = [...CULTURE_PROFILE_KEYS, 'mediterranean'][404 % (CULTURE_PROFILE_KEYS.length + 1)];
  town = generateSettlementPipeline({ settType: 'city', culture }, null, { seed: 'hire-def-city-4', customContent: {} });
}, 120_000);

describe('the owner\'s document prints the derived rows', () => {
  it('the town derives at least one row, and the Institutions chapter prints each under its house', () => {
    const derived = townOffersOf(town).filter((r) => r.derived);
    expect(derived.length).toBeGreaterThan(0);
    const vm = buildViewModel({ settlement: town, dmView: true });
    const text = textsOf(<Institutions settlement={town} narrativeMode={false} vm={vm} voices={voicePlanOf(town, { audience: 'owner' })} />).join('\n');
    for (const row of derived) expect(text, row.name).toContain(row.name);
  });

  it('the Services chapter\'s name-only list holds each derived row once', () => {
    const vm = buildViewModel({ settlement: town, dmView: true });
    const text = textsOf(<Services settlement={town} narrativeMode={false} vm={vm} stateProse={null} />);
    for (const row of townOffersOf(town, { audience: 'owner' }).filter((r) => r.derived)) {
      expect(text.filter((t) => t === row.name), row.name).toHaveLength(1);
    }
  });
});

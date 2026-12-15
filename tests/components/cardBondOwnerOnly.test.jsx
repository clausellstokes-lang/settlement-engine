/** @vitest-environment jsdom */
/**
 * tests/components/cardBondOwnerOnly.test.jsx: THE BOND AS ONE LINE OF A PERSON'S CARD IS THE OWNER'S PAGE'S ALONE (N-108
 * point 1 (b); PEOPLE VOICES 2). The line (`CardVoice.jsx :: CardRoots`, under the roots line) prints on the owner's page,
 * from the bonds' one door (`bonds.js :: bondLineOf`); under a reader's audience (the shared page, the player view) and
 * under no provider (the default audience is a reader's) it prints nothing, for every person of the town; one who holds
 * no bond has no line on the owner's page either.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import React from 'react';
import { CardRoots, VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { bondLineOf } from '../../src/domain/voices/bonds.js';

window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} })), { SF_CONTROLLED: true });
afterEach(cleanup);

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ settType: 'town', tradeRouteAccess: 'river' }), null, { seed: 'pv-town-1', customContent: {} });
  await loadVoices();
}, 120_000);

/** @param {string} audience @param {any} npc */
const cardOf = (audience, npc) => render(
  <VoicesAudience value={{ audience, settlement: town }}><CardRoots npc={npc} /></VoicesAudience>,
);

describe('the bond line', () => {
  it('THE PLANT: the owner\'s page prints each bond\'s line, the one door\'s own words; none for one who holds no bond', async () => {
    const told = town.npcs.filter((/** @type {any} */ n) => bondLineOf(town, n));
    expect(told.length).toBeGreaterThan(3);
    for (const npc of told.slice(0, 4)) {
      const { getByTestId, unmount } = cardOf('owner', npc);
      await waitFor(() => expect(getByTestId('card-bond').textContent).toBe(bondLineOf(town, npc)));
      unmount();
    }
    const none = town.npcs.find((/** @type {any} */ n) => !bondLineOf(town, n));
    const { getByTestId, queryByTestId, unmount } = cardOf('owner', none);
    await waitFor(() => expect(getByTestId('card-roots')).toBeTruthy());
    expect(queryByTestId('card-bond'), none.name).toBeNull();
    unmount();
  });

  it('a reader\'s page and a card under no provider print no bond line, for every person', async () => {
    for (const npc of town.npcs) {
      for (const el of [cardOf('reader', npc), render(<CardRoots npc={npc} settlement={town} />)]) {
        await new Promise((r) => setTimeout(r, 0));
        expect(el.queryByTestId('card-bond'), `${npc.name}`).toBeNull();
        const line = bondLineOf(town, npc);
        // anchored: the plant above proves the owner's page prints this same line for the same person
        if (line) expect(el.container.textContent, `${npc.name}`).not.toContain(line);
        el.unmount();
      }
    }
  });
});

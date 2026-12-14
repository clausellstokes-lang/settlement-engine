/** @vitest-environment jsdom */
/**
 * tests/components/cardRootsOwnerOnly.test.jsx: THE ROOTS LINE OF A PERSON'S CARD IS THE OWNER'S PAGE'S ALONE (N-96 point 2
 * (e); PEOPLE VOICES 1). The line (`CardVoice.jsx :: CardRoots`) prints on the owner's page, from the one fact the voices
 * read (`roots.js :: rootsLineOf`); under a reader's audience (the shared page, the player view) and under no provider (the
 * default audience is a reader's) it prints nothing, for every person of the town.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import React from 'react';
import { CardRoots, VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { rootsLineOf } from '../../src/domain/voices/roots.js';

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

describe('the roots line', () => {
  it('THE PLANT: the owner\'s page prints each person\'s line, the one fact\'s own words', async () => {
    const told = town.npcs.filter((/** @type {any} */ n) => rootsLineOf(town, n));
    expect(told.length).toBeGreaterThan(3);
    for (const npc of told.slice(0, 4)) {
      const { getByTestId, unmount } = cardOf('owner', npc);
      await waitFor(() => expect(getByTestId('card-roots').textContent).toBe(rootsLineOf(town, npc)));
      unmount();
    }
  });

  it('a reader\'s page and a card under no provider print no roots line, for every person', async () => {
    for (const npc of town.npcs) {
      for (const el of [cardOf('reader', npc), render(<CardRoots npc={npc} settlement={town} />)]) {
        await new Promise((r) => setTimeout(r, 0));
        expect(el.queryByTestId('card-roots'), `${npc.name}`).toBeNull();
        const line = rootsLineOf(town, npc);
        // anchored: the plant above proves the owner's page prints this same line for the same person
        if (line) expect(el.container.textContent, `${npc.name}`).not.toContain(line);
        el.unmount();
      }
    }
  });
});

/** @vitest-environment jsdom */
/**
 * tests/components/veiledBlockOnPlayersPage.test.jsx — A PLAYERS' RECORD AT REST IS VEILED EXACTLY AS THE VEIL LEFT IT, AND THE
 * PAGE RENDERS IT SO (the fifteenth chair's ruling of 2026-12-05). The Defense tab's criminal-structure block is hidden by
 * default on a players' page; on the owner's page of the same town it prints (so the arm is not vacuous). Stamped and unstamped.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import DefenseTab from '../../src/components/new/tabs/DefenseTab.jsx';

const SEEDS = ['figures-town-0', 'figures-town-2', 'figures-town-10', 'figures-city-4', 'figures-metropolis-5', 'figures-village-3'];
const BLOCK = 'Criminal structure:';

/** The tab's text, every fold open. */
function defenseText(s, players) {
  const { container } = render(<DefenseTab settlement={s} narrativeNote={null} saveId={null} aiSettlement={null} onNavigateTab={() => {}} publicDossier={players} playerView={players} />);
  for (let pass = 0; pass < 6; pass += 1) {
    const shut = [...container.querySelectorAll('[aria-expanded="false"]')];
    if (!shut.length) break;
    for (const b of shut) fireEvent.click(b);
  }
  const t = container.textContent || '';
  cleanup();
  return t;
}

/** @type {Array<{ seed: string, s: any }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map((seed) => {
    const tier = seed.split('-')[1];
    return { seed, s: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} }) };
  });
}, 600000);
afterEach(cleanup);

describe('a block the veil hides by default stays hidden on the players\' page', () => {
  test('the criminal structure prints on the owner\'s page and not on the players\' page at rest, stamped or not', () => {
    let ownerPrints = 0;
    const bad = [];
    for (const { seed, s } of TOWNS) {
      if (defenseText(s, false).includes(BLOCK)) ownerPrints += 1;
      const row = (data) => ({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: false });
      for (const [state, data] of [['unstamped', s], ['stamped', withPublicProse(s, composePublicProse(s))]]) {
        if (defenseText(atRestDossier(row(data)).settlement, true).includes(BLOCK)) bad.push(`${seed} ${state}`);
      }
    }
    expect(ownerPrints).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);
});

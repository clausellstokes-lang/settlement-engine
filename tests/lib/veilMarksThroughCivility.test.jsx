/** @vitest-environment jsdom */
/**
 * tests/lib/veilMarksThroughCivility.test.jsx — A PLAYERS' RECORD AT REST KEEPS THE VEIL'S MARKS THROUGH THE CIVILITY VEIL (the
 * fifteenth chair's ruling of 2026-12-05). WIP, NOT GATED: written, not yet run. A word the civility list holds (taken at run
 * time), planted in a printed name: the players' record at rest is veiled exactly as the projection left it, and prints no
 * block the veil hides.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { VEIL_MARK } from '../../src/lib/civility.js';
import { TERMS } from '../../src/data/civilityLists.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, veilChronicle, veilGroupingsOf, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import DefenseTab from '../../src/components/new/tabs/DefenseTab.jsx';

const SEEDS = ['figures-town-0', 'figures-town-2', 'figures-town-10', 'figures-city-4', 'figures-metropolis-5', 'figures-village-3'];
const BLOCK = 'Criminal structure:';

/** The Defense tab's text, every fold open. */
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
  TOWNS = SEEDS.map((seed) => ({ seed, s: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: seed.split('-')[1] }), null, { seed, customContent: {} }) }));
}, 600000);
afterEach(cleanup);

describe('a players\' record at rest keeps the veil\'s marks through the civility veil', () => {
  test('a word the civility veil rewrites, planted in a printed name: the page is veiled as the projection left it, and prints no veiled block', () => {
    const word = String(TERMS[0]);
    const bad = [];
    let planted = 0;
    let ownerPrints = 0;
    for (const { seed, s } of TOWNS) {
      const town = structuredClone(s);
      const house = (town.institutions || []).find((h) => typeof h?.name === 'string');
      house.name = `${house.name} ${word}`;
      const page = atRestDossier({ id: seed, public_slug: seed, name: town.name, tier: town.tier, data: town, chronicle: [{ narrativeSummary: `Word came from ${house.name}.` }], gallery_share_dm: false });
      if (JSON.stringify(page.settlement).includes(VEIL_MARK)) planted += 1;
      const projected = projectShareVeil(toPublicSafe(town), writeShareVeil({}, []));
      if (JSON.stringify(veilGroupingsOf(page.settlement)) !== JSON.stringify(veilGroupingsOf(projected))) bad.push(`${seed}: groupings`);
      const chronicle = (town.institutions || []).map((h) => ({ narrativeSummary: `Word came from ${h.name} at dawn.` }));
      if (veilChronicle(page.settlement, chronicle).length !== veilChronicle(projected, chronicle).length) bad.push(`${seed}: chronicle houses`);
      if (defenseText(town, false).includes(BLOCK)) ownerPrints += 1;
      if (defenseText(page.settlement, true).includes(BLOCK)) bad.push(`${seed}: a veiled block printed`);
    }
    expect(planted).toBe(TOWNS.length);
    expect(ownerPrints).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);
});

/** @vitest-environment jsdom */
/**
 * tests/ui/sampleWithoutCard.test.jsx: A SAMPLE THAT NO PAGE DRAWS A CARD FOR (SAMPLE WORDS H, 2026-12-25): one row in data/sampleSettlements.js ::
 * SAMPLES_WITHOUT_CARD, laid in here alone. The site knows it as its own, in the Library and in the Gallery, and words can be written for it; the cards
 * stay the three.
 */
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const held = vi.hoisted(() => ({ words: /** @type {any} */ (null) }));
vi.mock('../../src/data/sampleSettlements.js', async (real) => {
  const mod = /** @type {any} */ (await real());
  const [, mossgate] = mod.SAMPLE_SETTLEMENTS;
  const { teaser: _teaser, tags: _tags, ...row } = mossgate;
  const mine = Object.freeze({ ...row, id: 'sample-reedham', name: 'Reedham', config: { ...mossgate.config, customName: 'Reedham', seed: 'reedham-001' } });
  return { ...mod, SAMPLES_WITHOUT_CARD: [mine], EVERY_SAMPLE: [...mod.SAMPLE_SETTLEMENTS, mine] };
});
vi.mock('../../src/lib/sampleWordsLoad.js', () => ({
  CNOCBY: 'sample-cnocby', isWritten: (/** @type {string} */ id) => id === 'sample-reedham' && !!held.words, wordsHere: () => held.words, askForWords: async () => held.words,
}));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import { SampleDashboard } from '../../src/components/settlements/SampleDashboard.jsx';
import { SAMPLE_SETTLEMENTS, SAMPLES_WITHOUT_CARD } from '../../src/data/sampleSettlements.js';
import { sampleOf, sharedSampleOf } from '../../src/lib/sampleVisit.js';
import { faultsOfFile, forgeSample, namesModule } from '../../scripts/sample-words.mjs';
import { wordsOfMine } from '../helpers/sampleWordsOfMine.js';
import { sharedOf } from '../helpers/sharedSample.js';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(cleanup);
const drawn = () => waitFor(() => { if (!document.getElementById('sf-panel-overview')?.textContent || document.querySelector('[aria-busy=true]')) throw new Error('waiting'); }, { timeout: 15_000 });

it('is forged, written for and known as the site\'s own, saved and shared', async () => {
  const town = forgeSample(SAMPLES_WITHOUT_CARD[0]);
  const words = wordsOfMine(town);
  expect(town.name).toBe('Reedham');
  expect(faultsOfFile(town, words)).toEqual([]);
  expect(sampleOf(town)?.id).toBe('sample-reedham');
  const dossier = await sharedOf(town);
  expect(sharedSampleOf(dossier.settlement)?.id).toBe('sample-reedham');
  held.words = words;
  useStore.setState({ savedSettlements: [/** @type {any} */ ({ id: 'x', name: town.name, tier: town.tier, settlement: town })], activeSaveId: 'x', settlement: town, aiSettlement: null, aiDailyLife: null });
  for (const page of [<OutputContainer key="a" settlement={town} readOnly saveId="x" suppressNarrativeCta />, <PublicDossierView key="b" dossier={dossier} showHeader={false} sample />]) {
    const { container } = render(page);
    await drawn();
    expect(screen.getByRole('group', { name: 'Text shown' })).toBeTruthy();
    expect(container.textContent).toContain('Smoke comes first');
    cleanup();
  }
}, 60_000);

it('has no card: every page of cards draws the three', () => {
  for (const page of [<FoundingWorldsCards key="a" onNavigate={() => {}} />, <SampleDashboard key="b" {.../** @type {any} */ ({ onFork: () => () => {}, forkSample: () => () => {} })} />]) {
    const { container } = render(page);
    for (const { name } of SAMPLE_SETTLEMENTS) expect(container.textContent).toContain(name);
    expect(container.textContent).not.toContain('Reedham');
    cleanup();
  }
});

it('and the script writes its name into the list the home page reads', () => {
  expect(namesModule([...SAMPLE_SETTLEMENTS, ...SAMPLES_WITHOUT_CARD])).toContain("  { id: 'sample-reedham', name: 'Reedham', tier: 'town', slug: 'reedham' },\n]);");
});

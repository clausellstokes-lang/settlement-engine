/** @vitest-environment jsdom */
/**
 * tests/ui/sharedSampleWords.test.jsx: WHAT IS WRITTEN FOR A SAMPLE, ON THE GALLERY'S PAGE OF IT (SAMPLE WORDS H, 2026-12-25).
 *
 *   1. shared with its secrets shown, a sample stands with its written words and the pair in the bar, as on the maker's own page;
 *   2. on every other reader's page there is neither: the secrets hidden, a private link, "Preview as reader";
 *   3. another settlement of the same name and size is not taken for it, and what speaks of something the maker hid is left out;
 *   4. what the page prints of a served record keeps that record's marks.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const held = vi.hoisted(() => ({ words: /** @type {any} */ (null), open: false }));
vi.mock('../../src/lib/sampleWordsLoad.js', () => ({
  CNOCBY: 'sample-cnocby', isWritten: (/** @type {string} */ id) => id === 'sample-cnocby' && !!held.words, wordsHere: () => held.words, askForWords: async () => held.words,
}));
vi.mock('../../src/lib/launchGate.js', async (real) => ({ ...(/** @type {any} */ (await real())), purchasesOpen: () => held.open }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import ReaderPreview from '../../src/components/gallery/ReaderPreview.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { isVeiled } from '../../src/domain/display/galleryVeil.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { sharedSampleOf } from '../../src/lib/sampleVisit.js';
import { forgeSample } from '../../scripts/sample-words.mjs';
import { wordsOfMine } from '../helpers/sampleWordsOfMine.js';
import { linkOf, sharedOf } from '../helpers/sharedSample.js';

const [CNOCBY, MOSSGATE, BLACK_CRAG] = SAMPLE_SETTLEMENTS;
/** @type {any} */ let TOWN;
beforeAll(async () => {
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = function () {};
  await preloadCampaignRuntimeForStore(useStore);
  TOWN = forgeSample(CNOCBY);
}, 60_000);
beforeEach(() => { Object.assign(held, { words: wordsOfMine(TOWN), open: false }); history.replaceState(null, ''); useStore.setState({ settlement: null, activeSaveId: null, aiSettlement: null, aiDailyLife: null, savedSettlements: [] }); });
afterEach(cleanup);

const pair = () => screen.queryByRole('group', { name: 'Text shown' });
const press = (/** @type {string} */ name) => act(async () => { fireEvent.click(within(/** @type {HTMLElement} */ (pair())).getByRole('button', { name })); });
const drawn = () => waitFor(() => { if (!document.getElementById('sf-panel-overview')?.textContent || document.querySelector('[aria-busy=true]')) throw new Error('waiting'); }, { timeout: 15_000 });
const tab = (/** @type {string} */ id) => act(async () => { fireEvent.click(/** @type {HTMLElement} */ (document.getElementById(`sf-tab-${id}`))); });
async function gallery(/** @type {any} */ dossier) {
  history.replaceState(null, ''); // an opening of its own, not the last one's page
  const view = render(<GalleryDetail {.../** @type {any} */ ({ dossier, loading: false, error: null, onBack: () => {}, auth: { user: null } })} />);
  await drawn();
  return view;
}

describe('the Gallery\'s page of a sample', () => {
  it('with its secrets shown: the written words, the pair, "Narrated" at first', async () => {
    const { container } = await gallery(await sharedOf(TOWN));
    const bar = /** @type {HTMLElement} */ (container.querySelector('.lk-db'));
    expect(within(bar).getAllByRole('button').map((b) => `${b.textContent} ${b.getAttribute('aria-pressed')}`)).toEqual(['Narrated true', 'Simulated false']);
    expect(container.textContent).toContain('Smoke comes first');
    expect(container.textContent).toContain('Cnocby keeps its own counsel.');
    expect(container.textContent).toContain('NarratedAvailable at launch');
    expect(document.getElementById('sf-tab-dm_compass'), 'Guidance stands').not.toBeNull();
    await press('Simulated');
    expect(container.textContent).not.toContain('Smoke comes first');
    expect(container.textContent).not.toContain('keeps its own counsel');
    expect(container.textContent).toContain(TOWN.arrivalScene.slice(0, 40));
  }, 30_000);

  it('the day purchases open, "Available at launch" goes', async () => {
    held.open = true;
    const { container } = await gallery(await sharedOf(TOWN));
    expect(container.textContent).toContain('Smoke comes first');
    expect(container.textContent).not.toContain('Available at launch');
  }, 30_000);

  it('nothing written, nothing else', async () => {
    held.words = null;
    const { container } = await gallery(await sharedOf(TOWN));
    expect(pair()).toBeNull();
    expect(container.textContent).toContain(TOWN.arrivalScene.slice(0, 40));
  }, 30_000);

  it.each(/** @type {[string, () => Promise<any>][]} */ ([
    ['with its secrets hidden', async () => gallery(await sharedOf(TOWN, false))],
    ['on its private link', async () => gallery(await linkOf(TOWN))],
    ['in "Preview as reader"', async () => { const dossier = await sharedOf(TOWN); const view = render(<ReaderPreview way="gallery" dossier={dossier} onExit={() => {}} />); await drawn(); return view; }],
    ['another village of the same name and size', async () => gallery(await sharedOf(forgeSample({ ...MOSSGATE, name: 'Cnocby ', config: { ...CNOCBY.config, seed: 'cnocby-033a-another' } })))],
  ]))('%s: no pair and nothing written', async (_, open) => {
    const { container } = await open();
    expect(container.textContent, 'positive control').toContain('Cnocby');
    expect(pair()).toBeNull();
    expect(container.textContent).not.toMatch(/Smoke comes first|keeps its own counsel|Available at launch/);
  }, 30_000);

  it('knows the sample by what it was born with, not by its name', async () => {
    const other = forgeSample({ ...MOSSGATE, config: { ...CNOCBY.config, seed: 'cnocby-033a-another' } });
    expect([other.name, other.tier]).toEqual([TOWN.name, TOWN.tier]);
    expect(sharedSampleOf((await sharedOf(other)).settlement)).toBeNull();
    expect(sharedSampleOf((await sharedOf(TOWN)).settlement)?.id).toBe(CNOCBY.id);
  });

  it('a text of something the maker hid by hand is left out, and the others stand', async () => {
    const secretOf = async (/** @type {any[]} */ deltas) => {
      const { container } = await gallery(await sharedOf(TOWN, true, deltas));
      await act(async () => { fireEvent.click(screen.getAllByRole('tab', { name: 'World' })[0]); });
      await tab('npcs');
      await waitFor(() => { if (!document.getElementById('sf-panel-npcs')?.textContent) throw new Error('waiting'); }, { timeout: 10_000 });
      const said = String(container.textContent);
      cleanup();
      return said;
    };
    expect(await secretOf([])).toContain('It is never said aloud.');
    const hid = await secretOf([{ address: `field:npc:${TOWN.npcs[1].id}:secret`, hidden: true }]);
    expect(hid).not.toContain('It is never said aloud.');
    expect(hid).toContain('Nothing else will do.');
  }, 60_000);
});

describe('what the page prints of a served record', () => {
  it('keeps the marks of what was withheld, whichever copy of it is drawn', async () => {
    const town = forgeSample(BLACK_CRAG);
    const dossier = await sharedOf(town);
    expect(withHistoryShown(dossier.settlement), 'this one\'s history is printed from a copy').not.toBe(dossier.settlement);
    expect(isVeiled(dossier.settlement, 'block:defense.criminalStructure')).toBe(true);
    const { container } = await gallery(dossier);
    await act(async () => { fireEvent.click(screen.getAllByRole('tab', { name: 'Systems' })[0]); });
    await tab('defense');
    await waitFor(() => { if (!document.getElementById('sf-panel-defense')?.textContent) throw new Error('waiting'); }, { timeout: 10_000 });
    expect(document.getElementById('sf-panel-defense')?.textContent?.length, 'positive control: the page is drawn').toBeGreaterThan(500);
    expect(container.textContent).not.toContain('Criminal structure');
  }, 60_000);
});

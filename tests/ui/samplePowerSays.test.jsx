/** @vitest-environment jsdom */
/**
 * tests/ui/samplePowerSays.test.jsx: A TEXT WRITTEN FOR WHAT A POWER SAYS (SAMPLE WORDS K7, 2026-12-25): on the page Power and in its search, on the pages
 * where the other written words stand and on no other; "Simulated" shows the row's own; and it stands only while the row says what it said when it was written.
 * That every row of the three samples prints its own text and nothing else moves: tests/ui/sampleWordsPages.test.jsx.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const held = vi.hoisted(() => ({ words: /** @type {any} */ (null) }));
vi.mock('../../src/lib/sampleWordsLoad.js', () => ({ isWritten: (/** @type {string} */ id) => !!id && !!held.words, wordsHere: () => held.words, askForWords: async () => held.words }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { VoicesAudience } from '../../src/components/primitives/CardVoice.jsx';
import { withWrittenSays } from '../../src/domain/display/writtenWords.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import { forgeSample, withNeeds } from '../../scripts/sample-words.mjs';
import { emptyFile, saidRowsOf } from '../helpers/sampleWordsGuard.js';
import { powersSaying } from '../helpers/sampleWordsOfMine.js';
import { linkOf, sharedOf } from '../helpers/sharedSample.js';

const MINE = 'We keep a lantern lit for whoever comes late.';
/** @type {any} */ let TOWN;
/** @type {ReturnType<typeof saidRowsOf>[number]} the first power's line of itself */ let ROW;
/** @type {any} */ let WORDS;
beforeAll(async () => {
  window.scrollTo = () => {}; window.HTMLElement.prototype.scrollIntoView = function () {};
  await Promise.all([preloadCampaignRuntimeForStore(useStore), loadPowerSays()]);
  TOWN = forgeSample(SAMPLE_SETTLEMENTS[1]);
  [ROW] = saidRowsOf(TOWN);
  WORDS = withNeeds(TOWN, { ...emptyFile(), powers: powersSaying(TOWN, (_, n) => (n === 0 ? MINE : null)) });
}, 60_000);
beforeEach(() => { held.words = WORDS; history.replaceState(null, ''); localStorage.clear(); });
afterEach(cleanup);

const own = () => `\u201C${ROW.was}\u201D`; const written = `\u201C${MINE}\u201D`;
/** The rows the page prints. */
const says = async () => { await waitFor(() => expect(screen.getAllByTestId('power-says').length).toBeGreaterThan(1), { timeout: 20_000 }); return [...document.querySelectorAll('.lk-power-says__words')].map((e) => e.textContent); };
/** The maker's own page. @param {any} record @param {any} [props] */
const mine = (record, props = {}) => {
  useStore.setState({ savedSettlements: [{ id: 'x', settlement: record, name: record.name }], aiSettlement: null, aiDailyLife: null, settlement: record, activeSaveId: 'x' });
  return render(<OutputContainer settlement={record} readOnly saveId="x" rail={{ arrive: 'power' }} suppressNarrativeCta {...props} />);
};
const shared = (/** @type {any} */ dossier, /** @type {any} */ props = {}) => render(<PublicDossierView dossier={dossier} showHeader={false} rail={{ arrive: 'power', visit: { acts: [] } }} {...props} />);

describe('the page Power', () => {
  it('the maker\'s page prints it, "Simulated" the row\'s own, and "Enhanced" the text again', async () => {
    mine(TOWN);
    expect(await says()).toContain(written);
    expect(await says()).not.toContain(own());
    fireEvent.click(screen.getByRole('button', { name: 'Simulated' }));
    await waitFor(async () => expect(await says()).toContain(own()));
    expect(await says()).not.toContain(written);
    fireEvent.click(screen.getByRole('button', { name: 'Enhanced' }));
    await waitFor(async () => expect(await says()).toContain(written));
  }, 60_000);

  it('the Gallery\'s page with the secrets shown prints it', async () => {
    shared(await sharedOf(TOWN), { sample: true });
    expect(await says()).toContain(written);
  }, 60_000);

  it('no other page does: the secrets hidden, a private link, the player\'s view', async () => {
    for (const draw of [async () => shared(await sharedOf(TOWN, false), { sample: false }), async () => shared(await linkOf(TOWN)), async () => mine(TOWN, { playerView: true })]) {
      const { container } = await draw();
      await waitFor(() => expect(container.querySelector('#sf-panel-power')?.textContent).toContain(ROW.speaker), { timeout: 20_000 });
      expect(document.body.textContent).not.toContain(MINE);
      cleanup();
    }
  }, 60_000);

  it('a row that says something else now prints that, and the text is left out', async () => {
    held.words = withNeeds(TOWN, { ...emptyFile(), powers: { [ROW.speaker]: { self: { was: `${ROW.was} And so on.`, text: MINE } } } });
    mine(TOWN);
    expect(await says()).toContain(own());
    expect(document.body.textContent).not.toContain(MINE);
  }, 60_000);
});

describe('its search', () => {
  const search = (/** @type {any} */ record, /** @type {string} */ query, audience = 'owner') => render(<VoicesAudience value={{ audience: /** @type {any} */ (audience), settlement: record }}>
    <DossierSearchResults settlement={record} query={query} tabs={[{ id: 'power', label: 'Power' }]} /></VoicesAudience>);
  it('finds the power by the words that stand, not by those they stand in the place of, and prints them', async () => {
    const told = withWrittenSays(TOWN, WORDS.powers);
    search(told, 'lantern lit');
    await waitFor(() => expect(document.body.textContent).toContain(MINE), { timeout: 20_000 });
    cleanup();
    search(TOWN, 'lantern lit');
    expect(document.body.textContent).toContain('Nothing found for');
    cleanup();
    search(TOWN, ROW.was);
    await waitFor(() => expect(document.body.textContent).toContain(ROW.was), { timeout: 20_000 });
    cleanup();
    search(told, ROW.was);
    expect(document.body.textContent).toContain('Nothing found for');
    cleanup();
    search(told, 'lantern lit', 'reader');
    expect(document.body.textContent).toContain('Nothing found for');
  }, 60_000);
});

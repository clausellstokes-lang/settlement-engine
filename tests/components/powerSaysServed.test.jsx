/** @vitest-environment jsdom */
/**
 * tests/components/powerSaysServed.test.jsx: WHAT THE POWERS SAY REACHES NO READER: neither the record a reader is served nor the
 * page drawn from it, the whole dossier walked through the real container (as tests/components/voicesShareSilent.test.jsx walks it for the quotes), holds one
 * of the lines. The plant: the maker's own page prints them all. A page shared with its secrets is not asked here: whom the
 * voices' audience lets hear is the container's to say.
 */
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { POWER_LINES } from '../../src/data/powerSays/index.js';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';

window.matchMedia = vi.fn((media) => ({ media, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
/** Every line of the ten files, as each size of settlement would print it. */
const EVERY_LINE = [...new Set(Object.values(POWER_LINES).flatMap(({ pairs, rest }) => [...Object.values(pairs), rest]).flatMap((cells) => Object.values(cells).flat())
  .flatMap((line) => ['thorp', 'thorpe', 'hamlet', 'village', 'town', 'city'].map((word) => line.replaceAll('{place}', word))))];
const plain = (text) => text.replace(/[\u2018\u2019]/g, "'");
const heldIn = (text) => { const said = plain(text); return EVERY_LINE.filter((line) => said.includes(line)); };

let town; let theirs;
beforeAll(async () => {
  await Promise.all([loadGenerationLawPayloads(), loadVoices()]);
  const born = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-5', customContent: {} });
  town = withPublicProse(born, composePublicProse(born));
  theirs = [...(await loadPowerSays())(town).values()].flat().map((row) => row.text); // the lines are here already: nothing below waits for them
}, 120_000);
afterEach(cleanup);
async function pageOf(el, s) {
  mocks.store = storeFor(s, vi.fn);
  const { container, unmount } = render(el);
  const page = Object.values(await walkDossier(container, { fireEvent, waitFor, expect })).flat().join('\n');
  const html = container.innerHTML; unmount();
  return { page: plain(page), html };
}

test('the plant: the maker\'s page prints every line that is theirs', async () => {
  const { page } = await pageOf(<OutputContainer settlement={town} />, town);
  expect(theirs.length).toBeGreaterThan(15);
  expect(theirs.filter((line) => !page.includes(line))).toEqual([]);
}, 180_000);
test('a shared page without secrets: none in the record it is served, none on the page drawn from it', async () => {
  const served = projectShareVeil(toPublicSafe(town), null);
  expect(heldIn(JSON.stringify(served))).toEqual([]);
  const { page, html } = await pageOf(<OutputContainer settlement={served} readOnly playerView />, served);
  expect(page, 'the page was walked').toContain(String(town.name));
  expect(heldIn(page)).toEqual([]);
  expect(`${page}\n${html}`).not.toMatch(/power-says|What they say|Their own place/); // anchored: the same page was walked and names the settlement above
}, 180_000);
test('"Preview as reader": none on the page, though it is drawn from the maker\'s own record', async () => {
  const { page, html } = await pageOf(<OutputContainer settlement={town} saveId="save-1" playerView />, town);
  expect(page, 'the page was walked').toContain(String(town.name));
  expect(heldIn(page)).toEqual([]);
  expect(`${page}\n${html}`).not.toMatch(/power-says|What they say|Their own place/); // anchored: the same page was walked and names the settlement above
}, 180_000);
test('no record holds one, the maker\'s and the one shared with its secrets among them', () => {
  for (const record of [town, toPublicSafe(town), toPublicSafe(town, { full: true })]) expect(heldIn(JSON.stringify(record))).toEqual([]);
});

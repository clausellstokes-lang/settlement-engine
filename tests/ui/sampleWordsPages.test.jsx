/** @vitest-environment jsdom */
/**
 * tests/ui/sampleWordsPages.test.jsx: EVERY PAGE PRINTS WHAT IS WRITTEN FOR IT, AND NO RULE READS IT (SAMPLE WORDS, 2026-12-25).
 *
 * The three samples are forged as "Visit <name>" does, and a text naming nothing ("Told7x.") is written for every place a file may fill. Each page of
 * the dossier is then drawn twice, "Narrated" and with nothing written, and the two are held against each other:
 *   1. wherever the forge's own sentence of such a field stood, the written one stands, and the forge's stands nowhere on that page;
 *   2. nothing else of the page is another: every other line, heading and entry is letter for letter the same, so no rule answered differently.
 * The same is held of the Gallery's page of each, shared with its secrets shown, over every place that still stands in the record as it is served.
 * And of what the powers say, on the page Power: a text for every row, and every row prints its own.
 * A place added to the service's fields, or a page that begins to print one, reds here until it asks for the written text (writtenWords.js).
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';

const held = vi.hoisted(() => ({ words: /** @type {any} */ (null) }));
vi.mock('../../src/lib/sampleWordsLoad.js', () => ({
  isWritten: (/** @type {string} */ id) => !!id && !!held.words, wordsHere: () => held.words, askForWords: async () => held.words,
}));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer, { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { standingWords, textAt } from '../../src/lib/sampleWords.js';
import { forgeSample } from '../../scripts/sample-words.mjs';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import { wordsEverywhere } from '../helpers/sampleWordsOfMine.js';
import { sharedOf } from '../helpers/sharedSample.js';

/** The pages of the dossier but those a sample has none of (War and Faith are off, a crisis stands in none) and Guidance, which is written whole. */
const TABS = [...TAB_GROUPS.summary.tabs, ...TAB_GROUPS.systems.tabs, ...TAB_GROUPS.world.tabs].filter((t) => !['war', 'faith', 'dm_compass', 'crisis'].includes(t));
/** Two pages say a field's words again as part of a line of their own: a tie its own sentence, a tradition who founded the place. */
const SAYS_AGAIN = new Set(['relationships', 'traditions']);
/** What stands on no page of these three today, though a file may fill it. */
const NEVER_PRINTED = ['economicViability.summary'];
/** As much of a field's words as tells it from every other. */
const START = 90;

beforeAll(async () => { await Promise.all([preloadCampaignRuntimeForStore(useStore), loadPowerSays()]); });

/** The maker's own page. @param {any} record @param {string} tab */
const mine = (record, tab) => <OutputContainer settlement={record} readOnly saveId="x" rail={{ arrive: tab }} suppressNarrativeCta />;
/** One page as it is drawn: the text of every element that holds a word of its own, and what frames it. @param {any} record @param {string} tab @param {(record: any, tab: string) => any} drawn */
async function pageOf(record, tab, drawn) {
  useStore.setState({ savedSettlements: [{ id: 'x', settlement: record, name: record.name }], aiSettlement: null, aiDailyLife: null, settlement: record, activeSaveId: 'x' });
  history.replaceState(null, '');
  const { container } = render(drawn(record, tab));
  const panel = () => /** @type {HTMLElement} */ (container.querySelector(`#sf-panel-${tab}`));
  await waitFor(() => { if (!panel()?.textContent || container.querySelector('[aria-busy=true]')) throw new Error(`waiting for ${tab}`); }, { timeout: 20_000 });
  // what a page fetches for itself (a townsperson's line) comes a moment later: it is read once two looks agree
  for (let was = ''; was !== container.innerHTML;) { was = container.innerHTML; await act(async () => { await new Promise((r) => setTimeout(r, 25)); }); }
  const lines = [...panel().querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())).map((e) => String(e.textContent));
  const frame = [...panel().querySelectorAll('section, h2, h3, article, dt, .lk-entry')].map((e) => `${e.tagName}.${e.className}`);
  cleanup();
  return { lines, frame };
}

/** Draws every page twice and holds the two against each other. @param {any} record as the page is handed it @param {any} words @param {(record: any, tab: string) => any} drawn */
async function heldTogether(record, words, drawn) {
  const shown = withHistoryShown(record);
  const standing = new Set(standingWords(record, words)?.places.map(({ path }) => path));
  /** @type {Array<{ path: string, mark: string, starts: string[] }>} */
  const places = words.words.filter((/** @type {any} */ w) => standing.has(w.path))
    .map((/** @type {any} */ w) => ({ path: w.path, mark: w.text, starts: [w.was, String(textAt(shown, w.path)?.text)].map((t) => t.replace(/\.$/, '').slice(0, START)) }));
  const before = JSON.stringify(record);
  const told = new Set();
  const wasPrinted = new Set();
  held.words = null;
  await pageOf(record, 'institutions', drawn); // the townspeople's lines are fetched here once, so that no page below is read before they are there
  for (const tab of TABS) {
    held.words = null;
    const plain = await pageOf(record, tab, drawn);
    held.words = words;
    const page = await pageOf(record, tab, drawn);
    for (const { path, mark, starts } of places) {
      // the pressure line and the recent conflict may be one sentence in two fields: whichever of the two a page prints, it is told
      if (page.lines.some((l) => l.includes(mark))) places.filter((p) => p.starts[0] === starts[0]).forEach((p) => told.add(p.path));
      const says = (/** @type {{ lines: string[] }} */ p) => p.lines.some((l) => starts.some((s) => l.startsWith(s) || l.startsWith(`\u201C${s}`)));
      if (starts[0].length < 20 || SAYS_AGAIN.has(tab)) continue;
      if (says(plain)) wasPrinted.add(path);
      expect(says(page), `${tab}: ${path} is printed in the forge's words`).toBe(false);
    }
    if (tab === 'power') {
      const spoken = Object.values(words.powers).flatMap((of) => Object.values(/** @type {any} */ (of)));
      expect(spoken.length).toBeGreaterThan(5);
      for (const { was, text } of spoken) {
        expect(plain.lines.some((l) => l === `\u201C${was}\u201D`), `the forge's own row: ${was}`).toBe(true);
        expect(page.lines.some((l) => l === `\u201C${text}\u201D`), `the row written for: ${was}`).toBe(true);
        expect(page.lines.some((l) => l === `\u201C${was}\u201D`), `printed in the forge's words: ${was}`).toBe(false);
      }
    }
    const had = new Set(plain.lines);
    expect(page.lines.filter((l) => !had.has(l) && !l.includes('Told')), `${tab}: a line that is neither the forge's nor written`).toEqual([]);
    expect(page.frame, `${tab}: another section or entry stands`).toEqual(plain.frame);
  }
  expect([...wasPrinted].filter((path) => !told.has(/** @type {string} */ (path)))).toEqual([]);
  expect(places.map(({ path }) => path).filter((path) => NEVER_PRINTED.includes(path) && told.has(path)), 'printed now: say so to the writer').toEqual([]);
  expect(JSON.stringify(record)).toBe(before);
  return { told: told.size, places: places.length };
}

const EACH = SAMPLE_SETTLEMENTS.map((s) => /** @type {[string, any]} */ ([s.name, s]));

describe('a sample drawn with a text written for every field', () => {
  it.each(EACH)('%s: every page prints it, and nothing else moves', async (_, sample) => {
    const record = forgeSample(sample);
    const { told, places } = await heldTogether(record, wordsEverywhere(record), mine);
    expect(told).toBeGreaterThan(places * 0.8);
  }, 200_000);

  it.each(EACH)('%s in the Gallery, its secrets shown: every page prints it, and nothing else moves', async (_, sample) => {
    const record = forgeSample(sample);
    const dossier = await sharedOf(record);
    const { told, places } = await heldTogether(dossier.settlement, wordsEverywhere(record),
      (settlement, tab) => <PublicDossierView dossier={{ ...dossier, settlement }} showHeader={false} rail={{ arrive: tab, visit: { acts: [] } }} sample />);
    expect(told).toBeGreaterThan(places * 0.8);
  }, 200_000);
});

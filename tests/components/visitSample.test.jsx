/** @vitest-environment jsdom */
/**
 * tests/components/visitSample.test.jsx: "VISIT <NAME>" LEADS TO THE SAMPLE'S PAGE IN THE GALLERY, THE SAME FOR EVERYBODY (the owner's order of 2026-12-25;
 * primitives/VisitSample.jsx). Every place that offers a sample, each at the control itself:
 *   1. it is a link with the sample's address, in the look of the site's button; a plain press moves there in place, a press with a modifier key is the
 *      browser's, and the press is counted once;
 *   2. nothing is forged, nothing is saved, nothing is counted against a visitor's day, and there is no refusal to say;
 *   3. a page that guards what is not saved is asked first, as at every other way out;
 *   4. a settlement that somebody saved from an older visit is still known as the sample's: its Chronicle begins "From the sample settlement <name>.".
 * RE-AIMED 2026-12-25: until that day a press forged the settlement on Create; the cases that held two presses to one settlement hold them to one address.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';

const counted = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/usage.js', async (real) => ({ ...(/** @type {any} */ (await real())), usedTool: counted }));

import { useStore } from '../../src/store/index.js';
import { setLeaveGuard } from '../../src/hooks/useRoute.js';
import { MiniDossierCard } from '../../src/components/home/LandingArtifacts.jsx';
import ForgeExactDemo, { VisitTheVillage } from '../../src/components/howto/ForgeExactDemo.jsx';
import FoundingWorlds from '../../src/components/generate/FoundingWorlds.jsx';
import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';
import { sampleOf, visitOf } from '../../src/lib/sampleVisit.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { createdLines } from '../../src/components/changeLog/createdLines.js';
import { readRecord } from '../../scripts/sample-records.mjs';

const go = () => {};
const THREE = SAMPLE_SETTLEMENTS.map((s) => s.name);
/** Every place a sample's "Visit" stands, and the samples it offers. @type {Array<[string, () => import('react').ReactElement, string[]]>} */
const EVERYWHERE = [
  ['the home page\'s small dossier', () => <MiniDossierCard />, ['Cnocby']],
  ['About, after the granary', () => <VisitTheVillage />, ['Cnocby']],
  ['About, at its foot', () => <ForgeExactDemo />, ['Cnocby']],
  ['the cards of the home page', () => <FoundingWorlds face="landing" />, THREE],
  ['the cards of Forge', () => <FoundingWorldsCards onPaper />, THREE],
  ['an empty Library', () => <SettlementsPanel onNavigate={go} />, THREE],
];
const addressOf = (/** @type {string} */ name) => `/gallery/${SAMPLE_NAMES.find((s) => s.name === name)?.slug}`;
const generate = vi.fn();

beforeEach(() => {
  counted.mockReset(); generate.mockReset(); localStorage.clear(); history.replaceState(null, '', '/somewhere');
  window.scrollTo = () => {};
  useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, tier: 'anon', role: 'user', user: null }, generateSettlement: generate, settlement: null, activeSaveId: null, lastRefusal: null, savedSettlements: [], savedSettlementsLoaded: false }));
});
afterEach(cleanup);

describe.each(EVERYWHERE)('%s', (_, place, names) => {
  test('each "Visit" is a link to the sample\'s page, a plain press goes there, and nothing is forged', async () => {
    render(place());
    for (const name of names) {
      const link = await screen.findByRole('link', { name: `Visit ${name}` });
      expect(link.getAttribute('href')).toBe(addressOf(name));
      expect(link.className, 'the look of the site\'s button').toMatch(/\bsf-btn\b/);
      expect(link.style.textDecoration).toBe('none');
      history.replaceState(null, '', '/somewhere');
      counted.mockReset();
      expect(fireEvent.click(link), 'the page moves by itself').toBe(false);
      expect(location.pathname).toBe(addressOf(name));
      expect(counted.mock.calls).toEqual([['founding_worlds', 'visit']]);
    }
    expect(screen.queryByRole('button', { name: /^(Visit|Sign in to visit) / }), 'none of them is a press that forges').toBeNull();
    expect(generate).not.toHaveBeenCalled();
    expect(useStore.getState()).toMatchObject({ settlement: null, activeSaveId: null, lastRefusal: null });
  });
});

test('a press for a new tab is the browser\'s', async () => {
  render(<VisitTheVillage />);
  const link = screen.getByRole('link', { name: 'Visit Cnocby' });
  for (const how of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
    const press = createEvent.click(link, how);
    fireEvent(link, press);
    expect(press.defaultPrevented, JSON.stringify(how)).toBe(false);
    expect(location.pathname).toBe('/somewhere');
  }
});

test('a page that holds work not saved is asked first', () => {
  const asked = vi.fn(() => false);
  const clear = setLeaveGuard(asked);
  render(<VisitTheVillage />);
  fireEvent.click(screen.getByRole('link', { name: 'Visit Cnocby' }));
  expect(asked).toHaveBeenCalledWith(expect.any(Function), '/gallery/cnocby');
  expect(location.pathname, 'held').toBe('/somewhere');
  clear();
});

test('a settlement is a sample by its seed; the mark of an older visit counts only beside a seed of that sample', () => {
  for (const sample of SAMPLE_SETTLEMENTS) {
    const { seed, options } = visitOf(sample);
    expect(sampleOf({ _seed: seed, _config: options.config })).toBe(sample);
    expect(sampleOf({ _seed: seed, _config: {} }), 'saved from a page that laid no mark').toBe(sample);
    // a sample opened before 2026-12-25 had its presser's own seed beside the mark
    expect(sampleOf({ _seed: `${sample.config.seed}-0a1b2c3d4e5f`, _config: { _forkedFromSample: sample.id } })).toBe(sample);
    // the form's stored settings kept the mark of an older visit, and the next settlement forged there is the reader's own
    expect(sampleOf({ _seed: 'mbz1k2x4a1b2c3', _config: { _forkedFromSample: sample.id } })).toBeNull();
  }
  for (const nothing of [null, undefined, {}, { _config: null }]) expect(sampleOf(/** @type {any} */ (nothing))).toBeNull();
});

test('and the Chronicle of a saved one begins with where it came from', () => {
  for (const sample of SAMPLE_SETTLEMENTS) {
    const record = readRecord(sample);
    expect(createdLines('forged', record).map((l) => l.now)).toEqual([`From the sample settlement ${sample.name}.`]);
  }
});

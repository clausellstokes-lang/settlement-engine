/** @vitest-environment jsdom */
/**
 * officeFaceMakersLists.test.jsx: NAMES PAIR 4, batch 4b (the rest of lists and tables, N-73 point 1 (b), as ruled). Three
 * surfaces of the maker's own pages print the office in its face:
 *   - the session page's people (`session/SessionMode.jsx`, a person's card): THE PAIR;
 *   - the chronicle's full entry, its people's list (`ChroniclePanel.jsx`, "Name (office)", the office beside the name): THE
 *     OWN TITLE, the name standing with it (and no bracket inside a bracket);
 *   - the successor's prompt (`settlement/SuccessorPrompt.jsx`): the one gone, "Name - office is gone." (with a name) THE OWN
 *     TITLE; the suggested successors' list THE PAIR.
 * Over one born town of every culture at every size (seeds `np2-<culture>-<size>-0`); anchors as literals.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../../src/store/index.js', () => {
  const useStore = (/** @type {any} */ selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});

import SessionMode from '../../../src/components/session/SessionMode.jsx';
import ChroniclePanel from '../../../src/components/ChroniclePanel.jsx';
import SuccessorPrompt from '../../../src/components/settlement/SuccessorPrompt.jsx';
import { storeFor } from '../../components/pageCensusWalk.shared.mjs';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { composeTonightSheet } from '../../../src/domain/summary/tonightSheet.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, culture: string, size: string, town: any, leader: any, pair: string, own: string }>} */
const PAIRED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    for (const leader of town.npcs || []) {
      const pair = cardOfficeOf(leader) ? String(officeInFace(leader, town, OFFICE_FACES.PAIR)) : '';
      if (pair.includes(' (')) PAIRED.push({ at: `${culture} ${size} ${leader.name}`, culture, size, town, leader, pair, own: String(officeInFace(leader, town, OFFICE_FACES.OWN)) });
    }
  }
}, 120000);

const fold = (/** @type {Element} */ el) => (el.textContent || '').replace(/\s+/g, ' ');
/** The session page's text for a town. @param {any} town */
function sessionOf(town) {
  mocks.store = storeFor(town, vi.fn);
  const text = fold(render(<SessionMode settlement={town} onClose={vi.fn()} />).container);
  cleanup();
  return text;
}
/** The chronicle's full entry of a town, opened. @param {any} town */
function chronicleOf(town) {
  const entry = { id: 'c1', reason: 'initial', mode: 'full', createdAt: '2026-12-14T00:00:00.000Z', thesis: 'A thesis.', aiSettlement: town };
  const view = render(<ChroniclePanel entries={[entry]} />);
  fireEvent.click(view.getByRole('button', { expanded: false }));
  fireEvent.click(view.getByText('Read full'));
  const text = fold(document.body);
  cleanup();
  return text;
}
/** The successor's prompt for a town whose leader is gone, the leader also among the suggested. @param {any} town @param {any} leader */
function successorOf(town, leader) {
  mocks.store = { ...storeFor(town, vi.fn), settlement: town, stageComposerIntent: vi.fn(), dismissPendingSuccession: vi.fn(),
    pendingSuccession: { outgoingNpcId: leader.id, outgoingNpcName: leader.name, outgoingRole: leader.role, suggestedSuccessorIds: [leader.id || leader.name], linkedInstitutionIds: [] } };
  const text = fold(render(<SuccessorPrompt />).container);
  cleanup();
  return text;
}
/** The leaders the session page lists: not on tonight's sheet, the eight first by power. @param {any} town */
function sessionPeople(town) {
  const shown = new Set(composeTonightSheet(printRecordOf(town, { audience: 'owner' })).people.map((p) => p.name));
  return (town.npcs || []).filter((/** @type {any} */ n) => !shown.has(n?.name)).slice().sort((/** @type {any} */ a, /** @type {any} */ b) => (b?.power || 0) - (a?.power || 0)).slice(0, 8);
}

describe('NAMES PAIR 4 · batch 4b: the maker\'s session page, chronicle and successor prompt print the office in its face', () => {
  test('anchors, as literals: the born Latin metropolis\'s magistrate on the session page; the Germanic town\'s mayor in the chronicle and the prompt', () => {
    const l = PAIRED.find((p) => p.culture === 'latin' && p.size === 'metropolis' && sessionPeople(p.town).includes(p.leader));
    expect(l?.leader.name).toBe('Albina Plancus');
    expect(l?.pair).toBe('Magistrate (Duumvir)');
    expect(sessionOf(l?.town)).toContain('Magistrate (Duumvir)');
    const g = PAIRED.find((p) => p.culture === 'germanic' && p.size === 'town');
    expect(g?.own).toBe('Burgomaster');
    expect(g?.leader.name).toBe('Luitgard Neumann');
    expect(chronicleOf(g?.town)).toContain('Luitgard Neumann (Burgomaster)');
    const prompt = successorOf(g?.town, g?.leader);
    expect(prompt).toContain('Luitgard Neumann - Burgomaster is gone.');
    expect(prompt).toContain('Mayor (Burgomaster)');
  });

  test('over a born town of every culture at every size: every leader whose office pairs, on each surface it reaches', () => {
    /** @type {string[]} */ const misses = [];
    let onSession = 0;
    for (const { at, town, leader, pair, own } of PAIRED) {
      if (sessionPeople(town).includes(leader)) {
        onSession += 1;
        if (!sessionOf(town).includes(pair)) misses.push(`${at}, the session page: lacks "${pair}"`);
      }
      const chronicle = chronicleOf(town);
      if (!chronicle.includes(`${leader.name} (${own})`)) misses.push(`${at}, the chronicle: lacks "${leader.name} (${own})"`);
      if (chronicle.includes(`(${pair})`)) misses.push(`${at}, the chronicle: a bracket inside a bracket`);
      const prompt = successorOf(town, leader);
      if (!prompt.includes(`${leader.name} - ${own} is gone.`)) misses.push(`${at}, the prompt's sentence: lacks "${own}"`);
      if (!prompt.includes(pair)) misses.push(`${at}, the suggested successors: lacks "${pair}"`);
    }
    expect(misses).toEqual([]);
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
    expect(onSession, 'anti-vacuity: a born leader reaches the session page').toBeGreaterThanOrEqual(1);
  }, 300000);
});

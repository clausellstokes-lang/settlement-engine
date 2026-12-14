/** @vitest-environment jsdom */
/**
 * officeFaceLists.test.jsx: NAMES PAIR 3, batch 4a (lists and tables, N-73 point 1 (b) (i), as ruled). A LIST OF PEOPLE
 * prints the office as a card does, THE PAIR: the rename list (`SettlementDetailEditNames.jsx`, the office beside each
 * person) and the gallery's members list (`GalleryMemberVisibility.jsx`, "name · office"). Both are the maker's own
 * pages. Over one born town of every culture at every size; anchors as literals.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import SettlementDetailEditNames from '../../../src/components/settlementDetail/SettlementDetailEditNames.jsx';
import GalleryMemberVisibility from '../../../src/components/GalleryMemberVisibility.jsx';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, culture: string, size: string, town: any, leader: any, pair: string }>} */
const PAIRED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    for (const leader of town.npcs || []) {
      const pair = cardOfficeOf(leader) ? String(officeInFace(leader, town, OFFICE_FACES.PAIR)) : '';
      if (pair.includes(' (')) PAIRED.push({ at: `${culture} ${size} ${leader.name}`, culture, size, town, leader, pair });
    }
  }
}, 120000);

const noop = () => {};
/** The two lists' text for a town, whitespace folded. @param {any} town */
function listsOf(town) {
  const names = render(<SettlementDetailEditNames settlement={town} editNamesOpen setEditNamesOpen={noop} editingName={null}
    setEditingName={noop} editDraft="" setEditDraft={noop} isCanonLocked={false} handleApplyRename={noop} />);
  const rename = (names.container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  const gallery = render(<GalleryMemberVisibility settlement={town} shareDm={false} importable={false} memberOverrides={{}} setMemberOverrides={noop} />);
  for (const b of [...gallery.container.querySelectorAll('button[aria-expanded="false"]')]) fireEvent.click(b);
  const members = (gallery.container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  return { 'the rename list': rename, 'the gallery members list': members };
}

describe('NAMES PAIR 3 · batch 4a: a list of people prints the office as the pair', () => {
  test('anchors, as literals: the born Germanic town\'s leader in both lists', () => {
    const g = PAIRED.find((p) => p.culture === 'germanic' && p.size === 'town');
    expect(g?.pair).toBe('Mayor (Burgomaster)');
    for (const [list, text] of Object.entries(listsOf(g?.town))) expect(text, list).toContain('Mayor (Burgomaster)');
  });

  test('over a born town of every culture at every size: every leader whose office pairs, in both lists', () => {
    /** @type {string[]} */ const misses = [];
    for (const { at, town, pair } of PAIRED) {
      for (const [list, text] of Object.entries(listsOf(town))) if (!text.includes(pair)) misses.push(`${at}, ${list}: lacks "${pair}"`);
    }
    expect(misses).toEqual([]);
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
  }, 240000);
});

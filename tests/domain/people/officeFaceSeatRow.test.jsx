/** @vitest-environment jsdom */
/**
 * officeFaceSeatRow.test.jsx: NAMES PAIR 3, THE SEAM (N-135 point 5: ONE OFFICE HAS ONE WORD ON ONE PAGE). The Power tab's
 * seat row and its twin's (`PowerTab.jsx :: RulingChainBlock`, `PowerRegister.jsx :: RulingChain`) name the holder's hats
 * with the office as a card names it, THE PAIR ("the miller and Mayor (Burgomaster)"), and the keeper of an empty seat in
 * the caretaker's form of THE OWN TITLE before the name ("Acting Duumvir <name> ... keeps the seat meanwhile."), as the card
 * and the house row on the same page already do. The engine's core (`powerStrata.js :: rulingChainOf`) imports no door: the
 * two callers hand the words in (`seatKeeperDisplay.js :: seatRowFacesOf`); absent, today's word. Over one born town of
 * every culture at every size; anchors as literals.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import PowerTab from '../../../src/components/new/tabs/PowerTab.jsx';
import PowerRegister from '../../../src/components/organic/proving/PowerRegister.jsx';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { officeAsHeld } from '../../../src/data/officeHolderForms.js';
import { OFFICE_FACES, seatOfficeInFace } from '../../../src/domain/people/officeFace.js';
import { keeperFormInFace } from '../../../src/domain/people/seatKeeperDisplay.js';
import { seatKeeperOf } from '../../../src/domain/people/seatKeeper.js';
import { rulingChainOf } from '../../../src/domain/dossier/powerStrata.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, culture: string, size: string, town: any }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    TOWNS.push({ at: `${culture} ${size}`, culture, size, town });
  }
}, 120000);

/** The two pages' seat rows ('' where a page prints none), as a reader of the maker's page reads them. @param {any} town */
function seatRowsOf(town) {
  /** @type {Record<string, string>} */ const rows = {};
  for (const [page, make] of /** @type {Array<[string, () => any]>} */ ([
    ['the Power tab', () => <PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} />],
    ['its twin', () => <PowerRegister powerStructure={town.powerStructure} settlement={town} narrativeNote={null} />],
  ])) {
    const { container } = render(make());
    const text = (container.textContent || '').replace(/\s+/g, ' ');
    cleanup();
    // the seat row alone: from its label to the next row of the chain's block (the legitimacy row follows it on both pages)
    const from = text.indexOf('The seat');
    const to = text.indexOf('Public legitimacy', from);
    rows[page] = from >= 0 && to > from ? text.slice(from, to) : '';
  }
  return rows;
}

/** @param {string} word */
const wordRe = (word) => new RegExp(`(^|[^\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u');

/** The seat's holder as the chain names it, or null. @param {any} town */
function holderOf(town) {
  const name = rulingChainOf(town).npc?.name;
  return name ? (town.npcs || []).find((/** @type {any} */ n) => n.name === name) || null : null;
}

describe('NAMES PAIR 3 · the seam: one office has one word on one page', () => {
  test('anchors, as literals: the seat row prints the pair; the keeper sentence the caretaker form of the own title', () => {
    const l = TOWNS.find((t) => t.culture === 'latin' && t.size === 'metropolis');
    expect(l && seatKeeperOf(l.town), 'the born Latin metropolis: its seat stands empty and is kept').toBeTruthy();
    for (const [page, text] of Object.entries(seatRowsOf(l?.town))) {
      expect(text, `${page}: the keeper sentence`).toMatch(/Acting Duumvir [^.]* keeps the seat meanwhile\./);
      expect(text, `${page}: never today's word beside it`).not.toContain('Acting First Councillor');
    }
    const g = TOWNS.find((t) => t.culture === 'germanic' && t.size === 'town');
    const holder = g && holderOf(g.town);
    expect(holder && seatOfficeInFace(holder, g?.town, OFFICE_FACES.PAIR), 'the born Germanic town: its holder holds a paired office').toBe('Mayor (Burgomaster)');
    for (const [page, text] of Object.entries(seatRowsOf(g?.town))) {
      expect(text, `${page}: the seat row names the holder with the pair`).toContain(`${holder?.name}, `);
      expect(text, `${page}: the seat row names the holder with the pair`).toMatch(/Mayor \(Burgomaster\)/);
    }
  }, 120000);

  test('over a born town of every culture at every size: the seat row names the office by the card\'s word or by none', () => {
    let paired = 0; let kept = 0;
    /** @type {string[]} */ const misses = [];
    for (const { at, town } of TOWNS) {
      const holder = holderOf(town);
      const keeper = seatKeeperOf(town);
      const pair = holder && cardOfficeOf(holder) ? String(seatOfficeInFace(holder, town, OFFICE_FACES.PAIR)) : '';
      const form = keeper && !holder ? keeperFormInFace(town, OFFICE_FACES.OWN) : '';
      if (!pair && !form) continue;
      // every word of the holder's office: today's as held, the plain and the own of the card's pair
      const words = pair ? [officeAsHeld(holder, cardOfficeOf(holder)), ...pair.replace(/\)$/, '').split(' (')].filter(Boolean) : [];
      for (const [page, text] of Object.entries(seatRowsOf(town))) {
        // ONE WORD: where the row names the office at all, it names it by the card's pair (a house title that carries the
        // office's own word, "the boat-headman" beside Headman, prints no office word: cardPowers.js :: cardHatsOf)
        const names = words.some((w) => wordRe(w).test(text));
        if (pair && names && !text.includes(pair)) misses.push(`${at}, ${page}: the seat row lacks "${pair}": ${text}`);
        if (pair && names && pair.includes(' (')) paired += 1;
        if (form && !text.includes(`${form} ${keeper?.name}`)) misses.push(`${at}, ${page}: the keeper sentence lacks "${form} ${keeper?.name}": ${text}`);
      }
      if (form) kept += 1;
    }
    expect(misses).toEqual([]);
    expect(paired, 'anti-vacuity: seat rows (of both pages) that name a paired office').toBeGreaterThanOrEqual(12);
    expect(kept, 'anti-vacuity: an empty seat kept').toBeGreaterThanOrEqual(1);
  }, 240000);
});

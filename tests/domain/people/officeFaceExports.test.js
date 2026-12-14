/**
 * officeFaceExports.test.js: NAMES PAIR 4, batch 5a (the exports, N-73 point 1 (b), as ruled: an entry of a person THE
 * PAIR). Two exports print a person's office as an entry of a person:
 *   - tonight's sheet, its people to voice (`summary/tonightSheet.js :: peopleOf`, the row under a person's name, read by
 *     the Table View, the session page, the printed chapter and the journal): THE PAIR; the keeper of an empty seat in the
 *     caretaker's form of the pair, as the powers' view prints it;
 *   - the world book's notable figures ("name - office", `utils/generateWorldBook.js :: buildDossierEntry`), in both its
 *     faces: THE PAIR.
 * Over one born town of every culture at every size (seeds `np2-<culture>-<size>-0`); anchors as literals.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { seatKeeperOf } from '../../../src/domain/people/seatKeeper.js';
import { keeperFormInFace } from '../../../src/domain/people/seatKeeperDisplay.js';
import { composeTonightSheet } from '../../../src/domain/summary/tonightSheet.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { collectWorldBook } from '../../../src/utils/generateWorldBook.js';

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

/** Tonight's sheet's row for a person, as the owner's Table View composes it, or null. @param {any} town @param {string} name */
const sheetRowOf = (town, name) => composeTonightSheet(printRecordOf(town, { audience: 'owner' })).people.find((p) => p.name === name) || null;
/** The world book's entry for a person, in a face. @param {any} town @param {string} name @param {'dm' | 'player'} mode */
const bookEntryOf = (town, name, mode) => collectWorldBook({ settlementIds: ['save-1'] }, [{ id: 'save-1', name: town.name, settlement: town }], { mode })
  .dossiers.flatMap((/** @type {any} */ d) => d.npcs).find((/** @type {any} */ n) => n.name === name) || null;
/** The role the sheet must print for a leader: the pair, or the keeper's caretaker form of it. @param {any} town @param {any} leader @param {string} pair */
const sheetDue = (town, leader, pair) => (seatKeeperOf(town)?.id === leader.id ? keeperFormInFace(town, OFFICE_FACES.PAIR) : pair);

describe('NAMES PAIR 4 · batch 5a: tonight\'s sheet and the world book print a person\'s office as the pair', () => {
  test('anchors, as literals: the born Germanic town\'s mayor on the sheet and in both faces of the world book', () => {
    const g = PAIRED.find((p) => p.culture === 'germanic' && p.size === 'town');
    expect(g?.leader.name).toBe('Luitgard Neumann');
    expect(sheetRowOf(g?.town, 'Luitgard Neumann')?.role).toBe('Mayor (Burgomaster)');
    expect(bookEntryOf(g?.town, 'Luitgard Neumann', 'dm')?.role).toBe('Mayor (Burgomaster)');
    expect(bookEntryOf(g?.town, 'Luitgard Neumann', 'player')?.role).toBe('Mayor (Burgomaster)');
  });

  test('the keeper of an empty seat on tonight\'s sheet, as the card prints the keeper: the born Arabic metropolis of seed 4 (the one keeper on a sheet in 396 born towns, measured)', () => {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: 'metropolis', culture: 'arabic', tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: 'np2-arabic-metropolis-4', customContent: {} });
    const keeper = seatKeeperOf(town);
    expect(keeper?.name).toBe('Selma al-Jabbar');
    expect(keeperFormInFace(town, OFFICE_FACES.PAIR)).toBe('Acting Chief Merchant');
    expect(sheetRowOf(town, 'Selma al-Jabbar')?.role).toBe('Acting Chief Merchant');
  });

  test('over a born town of every culture at every size: every leader whose office pairs, where each export lists them', () => {
    /** @type {string[]} */ const misses = [];
    let onSheet = 0; let inBook = 0;
    for (const { at, town, leader, pair } of PAIRED) {
      const row = sheetRowOf(town, leader.name);
      if (row) {
        onSheet += 1;
        const due = sheetDue(town, leader, pair);
        if (row.role !== due) misses.push(`${at}, tonight's sheet: "${row.role}" where "${due}"`);
      }
      for (const mode of /** @type {const} */ (['dm', 'player'])) {
        const entry = bookEntryOf(town, leader.name, mode);
        if (!entry) continue;
        inBook += 1;
        if (entry.role !== pair) misses.push(`${at}, the world book (${mode}): "${entry.role}" where "${pair}"`);
      }
    }
    expect(misses).toEqual([]);
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
    expect(onSheet, 'anti-vacuity: leaders on tonight\'s sheet').toBeGreaterThanOrEqual(10);
    expect(inBook, 'anti-vacuity: leaders in the world book').toBeGreaterThanOrEqual(20);
  }, 300000);
});

/**
 * officeFaceAiInputs.test.js: NAMES PAIR 5, batch 7a (the AI's inputs, N-73 point 1 (b), as ruled: a face each by what it
 * prints, THE PLAIN WORD where it cannot be told). Two inputs hand a person's office to the AI, whose prose cannot be told
 * in advance, so each hands THE PLAIN WORD, the word a card prints first:
 *   - the grounding's people (`aiGrounding.js :: buildAiGroundingPayload`, its `npcs`);
 *   - the table's top people (`summary/tonightAtTheTable.js`, read by the briefs' composers), its card body opening on
 *     the office in lower case.
 * Over one born town of every culture at every size (seeds `np2-<culture>-<size>-0`): every leader whose plain word is
 * not today's stored word (the only leaders the face moves); anchors as literals.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { officeAsHeld } from '../../../src/data/officeHolderForms.js';
import { buildAiGroundingPayload } from '../../../src/domain/aiGrounding.js';
import { tonightAtTheTable } from '../../../src/domain/summary/tonightAtTheTable.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, culture: string, size: string, town: any, leader: any, plain: string, today: string }>} */
const MOVED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    for (const leader of town.npcs || []) {
      if (!cardOfficeOf(leader)) continue;
      const plain = String(officeInFace(leader, town, OFFICE_FACES.PLAIN));
      const today = String(officeAsHeld(leader));
      if (plain !== today) MOVED.push({ at: `${culture} ${size} ${leader.name}`, culture, size, town, leader, plain, today });
    }
  }
}, 120000);

/** The grounding's entry for a person. @param {any} town @param {any} leader */
const groundingOf = (town, leader) => buildAiGroundingPayload(town, { dominantNpcsOnly: false }).npcs.find((/** @type {any} */ p) => p.id === leader.id) || null;
/** The table's card for a person. @param {any} town @param {any} leader */
const tableCardOf = (town, leader) => tonightAtTheTable(town).find((e) => e.kind === 'NPC' && e.title === leader.name) || null;

describe('NAMES PAIR 5 · batch 7a: the AI\'s inputs hand a person\'s office as the plain word', () => {
  test('anchor, as a literal: the born Latin-inspired city\'s leader (stored "Lord Mayor", the plain word "Magistrate")', () => {
    const l = MOVED.find((m) => m.culture === 'latin' && m.size === 'city');
    expect(l?.leader.name).toBe('Celer Scipio');
    expect(l?.today).toBe('Lord Mayor');
    expect(groundingOf(l?.town, l?.leader)?.role).toBe('Magistrate');
    expect(tableCardOf(l?.town, l?.leader)?.body.startsWith('magistrate')).toBe(true);
  });

  test('over a born town of every culture at every size: every leader whose plain word moves, where each input lists them', () => {
    /** @type {string[]} */ const misses = [];
    let inGrounding = 0; let atTable = 0;
    for (const { at, town, leader, plain } of MOVED) {
      const g = groundingOf(town, leader);
      if (g) {
        inGrounding += 1;
        if (g.role !== plain) misses.push(`${at}, the grounding: "${g.role}" where "${plain}"`);
      }
      const card = tableCardOf(town, leader);
      if (card) {
        atTable += 1;
        if (!card.body.startsWith(plain.toLowerCase())) misses.push(`${at}, the table: "${card.body.slice(0, 40)}" where "${plain.toLowerCase()}"`);
      }
    }
    expect(misses).toEqual([]);
    expect(MOVED.length, 'anti-vacuity: leaders whose plain word moves').toBeGreaterThanOrEqual(4);
    expect(inGrounding, 'anti-vacuity: leaders in the grounding').toBeGreaterThanOrEqual(4);
    expect(atTable, 'anti-vacuity: leaders at the table').toBeGreaterThanOrEqual(2);
  });
});

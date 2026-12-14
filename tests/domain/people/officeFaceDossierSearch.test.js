/**
 * officeFaceDossierSearch.test.js: NAMES PAIR 6, batch 7b (the dossier's search, N-73 point 1 (b), as ruled: on a card THE
 * PAIR). A person's search result is the card its tab renders, and the card prints the office as the pair, so a person's
 * index text holds THE PAIR (`dossier/dossierSearch.js :: enumerateDossierObjects`, the people's text): a search by either
 * word of an office finds the person whose card prints the pair. Read as the maker's own search reads it (the record the
 * tabs print, `printRecordOf` for the owner). Over one born town of every culture at every size (seeds
 * `np2-<culture>-<size>-0`): every leader whose office prints a pair; an anchor as a literal.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { enumerateDossierObjects, rankDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, culture: string, size: string, objects: any, leader: any, pair: string, plain: string, own: string }>} */
const PAIRED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    const objects = enumerateDossierObjects(printRecordOf(town, { audience: 'owner' }), {});
    for (const leader of town.npcs || []) {
      if (!cardOfficeOf(leader)) continue;
      const pair = String(officeInFace(leader, town, OFFICE_FACES.PAIR));
      if (!pair.includes(' (')) continue;
      PAIRED.push({ at: `${culture} ${size} ${leader.name}`, culture, size, objects, leader, pair,
        plain: String(officeInFace(leader, town, OFFICE_FACES.PLAIN)), own: String(officeInFace(leader, town, OFFICE_FACES.OWN)) });
    }
  }
}, 120000);

/** The person's own card among the hits of a query. @param {any} objects @param {string} query @param {any} leader */
const findsPerson = (objects, query, leader) => rankDossierObjects(objects, query).groups
  .some((g) => g.objects.some((o) => o.type === 'npc' && /** @type {any} */ (o.raw)?.id === leader.id));

describe('NAMES PAIR 6 · batch 7b: a search by either word of an office finds the person whose card prints the pair', () => {
  test('anchor, as a literal: the born Germanic-inspired town\'s mayor, found by "Burgomaster" and by "Mayor"', () => {
    const l = PAIRED.find((m) => m.culture === 'germanic' && m.size === 'town');
    expect(l?.leader.name).toBe('Luitgard Neumann');
    expect(l?.pair).toBe('Mayor (Burgomaster)');
    const card = l?.objects.objects.find((/** @type {any} */ o) => o.type === 'npc' && o.raw?.id === l?.leader.id);
    expect(card?.text).toContain('Mayor (Burgomaster)');
    expect(findsPerson(l?.objects, 'Burgomaster', l?.leader)).toBe(true);
    expect(findsPerson(l?.objects, 'Mayor', l?.leader)).toBe(true);
  });

  test('over a born town of every culture at every size: every leader whose office prints a pair is found by either word', () => {
    /** @type {string[]} */ const misses = [];
    for (const { at, objects, leader, plain, own } of PAIRED) {
      if (!findsPerson(objects, plain, leader)) misses.push(`${at}: not found by the plain word "${plain}"`);
      if (!findsPerson(objects, own, leader)) misses.push(`${at}: not found by the own word "${own}"`);
    }
    expect(misses).toEqual([]);
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
    expect(new Set(PAIRED.map((p) => p.culture)).size, 'anti-vacuity: cultures').toBeGreaterThanOrEqual(6);
  });
});

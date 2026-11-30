/**
 * seatHatsFace127.test.js — CULTURE-TRUE 127 (the thirteenth chair's ruling 127-20 of 2026-11-30, reader 127's delta stopper on
 * e0b8bb8fa, confirmed by render): THE SEAT PHRASE PRINTS A HOLDER'S ONE FORM ONCE. `people/cardPowers.js :: cardHatsOf` drops
 * the office from the phrase where the house title already carries its word (COHERENCE-POWERS-5, N7: dropped, never doubled).
 * It decided "the same word" by the title's PRINTED last word, so the mint form "the priestess" failed it and the office was
 * doubled beside her ("Eadgyth Klein, the priestess and Elder Priest, holds its seat." on both pages of V dp-village-126; the
 * line printed "Eadgyth Klein, the priest, holds its seat."). The decision now reads the title's FACE KEY (the house's own
 * `institution.title`, which the holder's form leaves unmoved). Measured on C 900 + V 900 against e0b8bb8fa: the 8 women priests
 * (V dp-village-126, -127, -148, -16, -31, -49, -51, -70) and, TABLED (an older form, the same fault at the line), 7 women
 * boat-headmen "the boat-master" beside Headman; no other dual-hat card's phrase moves (1,448 judged).
 * Red at e0b8bb8fa.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { cardHatsOf, cardPowerLine } from '../../src/domain/people/cardPowers.js';
import { connectionOf } from '../../src/domain/people/seatKeeperDisplay.js';
import { officeFormOf } from '../../src/data/holderTitleForms.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const seed of ['dp-village-126', 'dp-hamlet-3']) {
    const row = rows.find((/** @type {any} */ r) => r.seed === seed);
    born[seed] = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  }
}, 600_000);

describe('127-20: a woman holder\'s seat phrase prints her one form once, on both pages', () => {
  test('V dp-village-126: "Eadgyth Klein, the priestess, holds its seat." (owner and players), never beside Elder Priest', () => {
    const owner = born['dp-village-126'];
    for (const [page, rec] of /** @type {const} */ ([['owner', owner], ['players', toPublicSafe(owner)]])) {
      const chain = rulingChainOf(rec);
      expect(chain.npc?.name, `${page}: anti-vacuity, the seat's holder`).toBe('Eadgyth Klein');
      expect(chain.npc?.role, `${page}: the seat row`).toBe('the priestess');
      const text = String(governanceAccountOf(rec)?.text || '');
      expectAbsentWithAnchor(text, 'Elder Priest', 'Eadgyth Klein, the priestess', `${page}: the governance account`);
    }
  });
  test('127-21 (1): her office prints in her form, from her STORED title: "Connection: Elder Priestess Eadgyth Klein, the priestess" (both pages)', () => {
    const owner = born['dp-village-126'];
    for (const [page, rec] of /** @type {const} */ ([['owner', owner], ['players', toPublicSafe(owner)]])) {
      const card = (rec.npcs || []).find((/** @type {any} */ n) => n.name === 'Eadgyth Klein');
      expect(card?.title, `${page}: anti-vacuity, her stored title`).toBe('the priestess');
      const row = connectionOf(card, rec, true);
      expect(`${row.name}${row.tail}`, `${page}: the Connection row`).toBe('Elder Priestess Eadgyth Klein, the priestess');
    }
    const card = (owner.npcs || []).find((/** @type {any} */ n) => n.name === 'Eadgyth Klein');
    expect(cardPowerLine({ ...card, role: officeFormOf(card.role, card) }, [], 'Priestly Guidance'), 'the NPC card\'s power line').toMatch(/^Elder Priestess, /);
    // a title that holds no sex (a saved town's "the priest"), a man, another office: the office as written
    const c = (/** @type {string} */ title, /** @type {string} */ face) => ({ title, institution: { title: face } });
    expect(officeFormOf('Elder Priest', c('the priest', 'the priest'))).toBe('Elder Priest');
    expect(officeFormOf('Warden of the Council', c('the senior priestess', 'the dean'))).toBe('Warden of the Council');
    expect(officeFormOf('Headman', c('the boat-master', 'the boat-headman'))).toBe('Headman');
  });
  test('the face key, not the printed word: a holder\'s form drops an office its face carries; a different office stands', () => {
    const card = (/** @type {string} */ title, /** @type {string} */ face, /** @type {string} */ role) => ({ name: 'Ayla Varn', title, role, institution: { kind: 'house', key: 'House', title: face } });
    expect(cardHatsOf(card('the priestess', 'the priest', 'Elder Priest'))).toBe('the priestess');
    expect(cardHatsOf(card('the priest', 'the priest', 'Elder Priest'))).toBe('the priest');
    expect(cardHatsOf(card('the senior priestess', 'the dean', 'Lord Warden'))).toBe('the senior priestess and Lord Warden');
  });
  test('TABLED: the woman boat-headman (an older form) is no longer doubled either: V dp-hamlet-3', () => {
    const rec = born['dp-hamlet-3'];
    const c = (rec.npcs || []).find((/** @type {any} */ n) => n.title === 'the boat-master' && n.role === 'Headman');
    expect(c, 'anti-vacuity: the woman boat-headman beside Headman').toBeTruthy();
    expect(cardHatsOf(c)).toBe('the boat-master');
  });
});

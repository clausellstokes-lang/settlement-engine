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
import { officeAsHeld } from '../../src/data/officeHolderForms.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

// RE-AIMED 2026-12-22 (the grid's law): the same seed's two were Eadgyth Klein and Meinhard Richter
const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const seed of ['dp-village-126', 'dp-hamlet-3']) {
    const row = rows.find((/** @type {any} */ r) => r.seed === seed);
    // its rule belongs to the seat law before the grid's
    born[seed] = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
  }
}, 600_000);

describe('127-20: a woman holder\'s seat phrase prints her one form once, on both pages', () => {
  test('V dp-village-126: "Wolfhilt Kessler, Elder Priestess, holds its seat." (owner and players), her one form, never beside the house title', () => {
    const owner = born['dp-village-126'];
    for (const [page, rec] of /** @type {const} */ ([['owner', owner], ['players', toPublicSafe(owner)]])) {
      const chain = rulingChainOf(rec);
      expect(chain.npc?.name, `${page}: anti-vacuity, the seat's holder`).toBe('Wolfhilt Kessler');
      expect(chain.npc?.role, `${page}: the seat row`).toBe('Elder Priestess'); // R90 (2026-12-22): the office alone; was 'the priestess'
      const text = String(governanceAccountOf(rec)?.text || '');
      expectAbsentWithAnchor(text, 'the priestess', 'Wolfhilt Kessler, Elder Priestess, holds its seat.', `${page}: the governance account`);
    }
  });
  test('127-33 (127-25 re-made): her office is STORED as the base word and PRINTED in her form by the one door, from her STORED title', () => {
    const owner = born['dp-village-126'];
    for (const [page, rec] of /** @type {const} */ ([['owner', owner], ['players', toPublicSafe(owner)]])) {
      const card = (rec.npcs || []).find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
      expect(card?.title, `${page}: anti-vacuity, her stored title`).toBe('the priestess');
      expect(card?.role, `${page}: her STORED office, the base word (the line's)`).toBe('Elder Priest');
      const row = connectionOf(card, rec, true);
      expect(`${row.name}${row.tail}`, `${page}: the Connection row`).toBe('Elder Priestess Wolfhilt Kessler, the priestess');
      expect(cardPowerLine(card, [], 'Priestly Guidance'), `${page}: the NPC card's power line, through the door`).toMatch(/^Elder Priestess, /);
    }
    // her tie rows copy the STORED office at birth: the base word (the line's), printed by the door from her card
    const ties = (owner.relationships || []).filter((/** @type {any} */ r) => r.npc1Name === 'Wolfhilt Kessler' || r.npc2Name === 'Wolfhilt Kessler');
    const words = ties.map((/** @type {any} */ r) => (r.npc1Name === 'Wolfhilt Kessler' ? r.npc1Role : r.npc2Role));
    expect(words.length, 'anti-vacuity: her ties').toBeGreaterThan(0);
    expect([...new Set(words)], 'her tie rows store the base office').toEqual(['Elder Priest']);
    // the door: a title that holds no sex (a saved town's "the priest"), a man, another office keep the office as written
    const c = (/** @type {string} */ title, /** @type {string} */ face, role = 'Elder Priest') => ({ title, role, institution: { title: face } });
    expect(officeAsHeld(c('the priestess', 'the priest'))).toBe('Elder Priestess');
    expect(officeAsHeld(c('the priest', 'the priest'))).toBe('Elder Priest');
    expect(officeAsHeld(c('the senior priestess', 'the dean', 'Warden of the Council'))).toBe('Warden of the Council');
    expect(officeAsHeld(c('the boat-master', 'the boat-headman', 'Headman'))).toBe('Headman');
  });
  test('127-31 F3 (S4, EXECUTED): her Connection row prints the same office word on both pages for every record she can be in (born, a minted-role record of 127-25 to 127-32, a saved town)', () => {
    const owner = born['dp-village-126'];
    const card = (owner.npcs || []).find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
    // the newborn record (the base office beside "the priestess"); a record holding the minted word the dropped design wrote; a town
    // saved at the line ("Elder Priest" beside "the priest", no sex: the base office)
    for (const [label, edit, want] of /** @type {const} */ ([['born', {}, 'Elder Priestess'], ['minted', { role: 'Elder Priestess' }, 'Elder Priestess'], ['saved', { role: 'Elder Priest', title: 'the priest' }, 'Elder Priest']])) {
      const rec = { ...owner, npcs: owner.npcs.map((/** @type {any} */ n) => (n.name === 'Wolfhilt Kessler' ? { ...n, ...edit } : n)) };
      const own = (rec.npcs || []).find((/** @type {any} */ n) => n.id === card.id);
      const pub = toPublicSafe(rec); const pc = (pub.npcs || []).find((/** @type {any} */ n) => n.name === 'Wolfhilt Kessler');
      expect(pc?.gender, `${label}: anti-vacuity, the players' card keeps no gender`).toBeUndefined();
      const a = connectionOf(own, rec, true); const b = connectionOf(pc, pub, true);
      expect(`${b.name}${b.tail}`, `${label}: the players' row equals the owner's`).toBe(`${a.name}${a.tail}`);
      expect(a.name, `${label}: the office as she holds it prints`).toBe(`${want} Wolfhilt Kessler`);
    }
  });
  test('the office stands alone (R90), in the holder\'s form', () => {
    const card = (/** @type {string} */ title, /** @type {string} */ face, /** @type {string} */ role) => ({ name: 'Ayla Varn', title, role, institution: { kind: 'house', key: 'House', title: face } });
    expect(cardHatsOf(card('the priestess', 'the priest', 'Elder Priest'))).toBe('Elder Priestess');
    expect(cardHatsOf(card('the priest', 'the priest', 'Elder Priest'))).toBe('Elder Priest');
    expect(cardHatsOf(card('the senior priestess', 'the dean', 'Lord Warden'))).toBe('Lord Warden');
  });
  test('TABLED: the woman boat-headman (an older form) is no longer doubled either: V dp-hamlet-3', () => {
    const rec = born['dp-hamlet-3'];
    const c = (rec.npcs || []).find((/** @type {any} */ n) => n.title === 'the boat-master' && n.role === 'Headman');
    expect(c, 'anti-vacuity: the woman boat-headman beside Headman').toBeTruthy();
    expect(cardHatsOf(c)).toBe('Headman');
  });
});

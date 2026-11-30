/**
 * cultureTrueGrid.sex.test.js — POINT 127, ARM B judged BY SEX (the thirteenth chair's rulings 127-14 and 127-15 of 2026-11-30,
 * reader 127's second stopper): THE OWNER'S PAGE AND THE PLAYERS' PAGE PRINT THE SAME TITLE AND HONORIFIC FOR EVERY PERSON.
 * The players' card keeps no `gender` (`publicSafe.js :: toPublicSafe`, untouched by 127), so an honorific pair read by the
 * card's gender printed the man's half there ("Senior Priestess" to the owner, "Senior Priest" to the players). The sex
 * is now read from the STORED TITLE (`holderTitleForms.js :: honorificSexOf`) for every face the forms table holds; a
 * face whose pool is gendered and whose title holds no sex is on the NAMED, SHRINK-ONLY list below, for a later point.
 * The towns: arm B's grid (24) and the four reader 127 rendered (C dp-town-14, V dp-city-2, C dp-village-0, C dp-village-103).
 * Each person's card on the owner's record against the same person's card on the players' record (toPublicSafe): the title,
 * the role and the honorific (`cardDoor.js :: cardHonorificOf`, where both cards keep the house) must be the same, except
 * for a face on the list. RED at 78bb04c47/6d7d81fa6 (the dean, the bishop, the priest).
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { GRID } from './cultureTrueGrid.shared.mjs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { FACE_HONORIFICS, FACE_HONORIFICS_BY_CULTURE, FACE_HONORIFICS_INLAND } from '../../src/data/faceHonorifics.js';
import { HOLDER_TITLE_FORMS } from '../../src/data/holderTitleForms.js';

/**
 * THE NAMED, SHRINK-ONLY LIST (127-15 (3)): a face whose honorific pool holds a gendered pair and whose stored title holds no
 * sex (no entry in the forms table), with its count of WOMEN holders on C 900 + V 900 (measured at the 127-14 tip): a woman's
 * honorific there prints the man's half on the players' page. For a later point; an entry leaves when its face is cured.
 */
const NAMED_GENDERED_FACES = Object.freeze({
  "the circle's first": 0,
  'the coaching-inn keeper': 247,
  'the dairy farmer': 95,
  'the hedge wizard': 14,
  'the innkeeper': 508,
  'the luxury merchant': 259,
  'the midwife': 260,
  'the monarch': 16,
  'the tavern keeper': 162,
  'the toll-keeper': 211,
});
const PLANS = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans';
const READER = /** @type {const} */ ([['C', 'dp-town-14'], ['V', 'dp-city-2'], ['C', 'dp-village-0'], ['C', 'dp-village-103']]);

/** @param {any} p @returns {boolean} a pool holding a gendered pair */
const gendered = (p) => (p || []).some((/** @type {any} */ x) => typeof x !== 'string' && x.male !== x.female);

describe('127 arm B by sex: the two pages print one title and one honorific for every person', () => {
  /** @type {any[]} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const row of GRID) towns.push(generateSettlementPipeline(birthConfig({ settType: row.size }), null, { seed: row.seed, customContent: {} }));
    const plans = { C: JSON.parse(readFileSync(`${PLANS}/plan-C.json`, 'utf8')), V: JSON.parse(readFileSync(`${PLANS}/plan-V.json`, 'utf8')) };
    for (const [c, seed] of READER) {
      const row = plans[c].find((/** @type {any} */ r) => r.seed === seed);
      towns.push(generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }));
    }
  }, 900000);

  test('every person, every face not on the list: the same title, role and honorific on both pages', () => {
    const differ = []; let women = 0; let judged = 0;
    for (const t of towns) {
      const pub = toPublicSafe(t);
      const byId = new Map((pub.npcs || []).map((/** @type {any} */ n) => [n.id, n]));
      for (const c of t.npcs || []) {
        const p = byId.get(c.id);
        if (!p || p.title == null) continue; // a veiled house: the veil keeps the title off the players' card (its own law, untouched)
        const face = c.institution?.title;
        if (typeof face === 'string' && Object.hasOwn(NAMED_GENDERED_FACES, face)) continue;
        judged += 1; women += c.gender === 'female' ? 1 : 0;
        const owner = [c.title, c.role, p.institution ? cardHonorificOf(c, t) : ''];
        const players = [p.title, p.role, p.institution ? cardHonorificOf(p, pub) : ''];
        if (JSON.stringify(owner) !== JSON.stringify(players)) differ.push(`${t.name}: ${c.name} (${c.gender}, ${face}) owner ${JSON.stringify(owner)} / players ${JSON.stringify(players)}`);
      }
    }
    expect(judged, 'anti-vacuity: persons judged').toBeGreaterThan(200);
    expect(women, 'anti-vacuity: women among them').toBeGreaterThan(50);
    expect(differ).toEqual([]);
  });

  test('the named list is shrink-only: every entry is still a gendered pool whose title holds no sex, and no such face is missing', () => {
    const pools = [FACE_HONORIFICS, FACE_HONORIFICS_INLAND || {}, ...Object.values(FACE_HONORIFICS_BY_CULTURE)];
    const faces = new Set(pools.flatMap((P) => Object.entries(P).filter(([, p]) => gendered(p)).map(([f]) => f)));
    const open = [...faces].filter((f) => !Object.hasOwn(HOLDER_TITLE_FORMS, f)).sort();
    expect(Object.keys(NAMED_GENDERED_FACES).sort()).toEqual(open);
  });
});

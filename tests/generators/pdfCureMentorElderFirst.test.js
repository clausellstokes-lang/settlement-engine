/**
 * pdfCureMentorElderFirst.test.js: A MENTOR'S LINE NAMES THE TEACHER FIRST, THE ELDER OF THE TWO, AND SAYS NOBODY'S AGE.
 *
 * Every line of the mentor kind (`npcData.js :: STRESS_ECONOMIC_EFFECTS.mentor_legacy`, desc and tension) casts the card
 * it names first as the teacher. From 2026-12-04 (PDF-CURE AR-24) the tie was written elder first by the two cards' ages.
 * The owner's order of 2026-12-24 (RANKS A) shows and says nobody's age, and leaves the age in the record; that lane wrote the
 * tie as it was drawn. SET TO THE NEW TRUTH 2026-12-25 (the slips of the people, 33, 75, 202: a pupil fifteen years older than
 * the one who taught them everything): the record's years settle which of the two is named as the teacher, where they are four
 * years apart or more; the draw, the two ends and every other tie stand, and no line says an age. `rareSecrets.js :: superiorOf` reads the tie's mentor in the order it is written, as before.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, tieIndexOf } from '../../src/data/npcData.js';
import { createTieProseDraw } from '../../src/generators/power/relationshipArchetypes.js';
import { RARE_SECRET_AGE_YEARS } from '../../src/data/rareSecrets.js';
import { superiorOf } from '../../src/generators/people/rareSecrets.js';
import { ageWordsIn } from '../helpers/ageWords.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });
/** @param {any} card */
const years = (card) => /** @type {Record<string, number>} */ (RARE_SECRET_AGE_YEARS)[String(card?.physical?.age ?? '').trim().toLowerCase()];

/** Each mentor tie of a town as WRITTEN: its teacher (the card its line names first) and its pupil. @param {any} town */
function mentorTiesWritten(town) {
  const byId = new Map((town.npcs || []).map((n) => [String(n.id), n]));
  return (town.relationships || []).filter((r) => r && r.type === 'mentor_student').map((r) => {
    const reversed = typeof r.proseVariant === 'number' && tieIndexOf(r.proseVariant) !== r.proseVariant;
    const [t, p] = reversed ? [r.to, r.from] : [r.from, r.to];
    return { tie: r, teacher: byId.get(String(t)), pupil: byId.get(String(p)) };
  });
}

// THE CORPUS ARM: births of PDF-CURE's 600 (`pdfcure-<tier>-<i>`, the Create defaults), two a tier or more.
const CORPUS = ['hamlet-1', 'hamlet-3', 'village-1', 'village-3', 'town-0', 'town-1', 'city-0', 'city-1', 'metropolis-0', 'metropolis-1', 'metropolis-2', 'metropolis-3']; // metropolis-3 joined 2026-12-23 (every major power for every settlement, 81215189b0: 20 lines in the first eleven); metropolis-2 joined 2026-12-22: today's casts wrote 20 such lines in the first ten towns

describe('a mentor tie names its teacher first, the elder of the two, and says no age', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the corpus: each line names the teacher first, and nobody was taught by one years younger', () => {
    let lines = 0, elder = 0;
    for (const s of CORPUS) {
      const town = birth(`pdfcure-${s}`, s.split('-')[0]);
      for (const { tie, teacher, pupil } of mentorTiesWritten(town)) {
        if (tie.covert) continue;
        lines++;
        expect(years(pupil) - years(teacher) > 5, `${s}: ${tie.description} (the teacher is years younger)`).toBe(false);  // late fifties and early sixties are of about one age
        expect(ageWordsIn(`${tie.description} ${tie.tension}`), `${s}: a line says an age`).toEqual([]);
        if (years(teacher) > years(pupil)) elder++;
        // the line opens on a name of the pair; where it opens on one, it is the teacher's
        const opens = [teacher.name, pupil.name].filter((n) => tie.description.startsWith(n));
        if (opens.length === 1 && !/^(?:.+) (?:rose with|worked at|spent years at|still keeps)/.test(tie.description)) {
          expect(opens[0], `${s}: ${tie.description}`).toBe(teacher.name);
        }
      }
    }
    expect(lines).toBeGreaterThan(20);
    expect(elder, 'liveness: ages stand in the record, and the teacher is the elder').toBeGreaterThan(10);
  }, 120000);

  test('the two ages settle who is the teacher and nothing else: the line is the one drawn', () => {
    const kind = /** @type {any} */ (STRESS_ECONOMIC_EFFECTS).mentor_legacy;
    const pair = (/** @type {string[]} */ ages) => ages.map((age, i) => ({ id: `c${i}`, name: i ? 'Bea' : 'Ada', category: 'craft', physical: { age } }));
    const written = [['early twenties', 'late forties'], ['late forties', 'early twenties'], ['', '']].map((ages) => {
      const [a, b] = pair(ages);
      return createTieProseDraw()(kind, a, b);
    });
    expect(written[2]).toEqual(written[1]); // no age in the record: as drawn
    expect(written[1].proseVariant).toBeLessThan(REVERSED_TIE);
    expect(written[0].proseVariant).toBe(REVERSED_TIE + written[1].proseVariant); // the second of the two is the elder: the same line, the other way round
  });

  test('the same seed gives the same town twice', () => {
    const a = birth('pdfcure-town-1', 'town');
    const b = birth('pdfcure-town-1', 'town');
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
  }, 60000);

  test('superiorOf reads the mentor in the order the tie is written', () => {
    const cards = [{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Bea' }];
    const place = { order: [], relationships: [{ type: 'mentor_student', from: 'a', to: 'b', proseVariant: 3 }] };
    expect(superiorOf(cards[1], cards, /** @type {any} */ (place))?.name).toBe('Ada');
    expect(superiorOf(cards[0], cards, /** @type {any} */ (place))).toBe(null);
    const written = { ...place, relationships: [{ ...place.relationships[0], proseVariant: REVERSED_TIE + 3 }] };
    expect(superiorOf(cards[0], cards, /** @type {any} */ (written))?.name).toBe('Bea');
    expect(superiorOf(cards[1], cards, /** @type {any} */ (written))).toBe(null);
  });
});

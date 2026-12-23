/**
 * pdfCureMentorElderFirst.test.js — PDF-CURE AR-24 (the fifteenth chair's ruling (a′), 2026-12-04; ACCEPT A STOP-19):
 * NO MENTOR IS YOUNGER THAN THE PUPIL THEY MADE. Every line of the mentor kind (`npcData.js :: STRESS_ECONOMIC_EFFECTS.
 * mentor_legacy`, desc and tension) casts the card it names first as the teacher, and the tie never read the two ages:
 * "Il Huang vouched for Tianhao Kimura when nobody else would" (early twenties, late forties). The tie is now WRITTEN elder
 * first by the product's own `REVERSED_TIE` (`relationshipArchetypes.js :: createTieProseDraw`): the draw, its index and
 * its key are untouched; equal or unknown ages keep the drawn order. `rareSecrets.js :: superiorOf` reads the tie's
 * mentor in the order it is written.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { REVERSED_TIE, tieIndexOf } from '../../src/data/npcData.js';
import { RARE_SECRET_AGE_YEARS } from '../../src/data/rareSecrets.js';
import { superiorOf } from '../../src/generators/people/rareSecrets.js';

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

// THE CORPUS ARM: births of PDF-CURE's 600 (`pdfcure-<tier>-<i>`, the Create defaults), two a tier where there are any,
// each of which wrote at least one mentor line with a younger teacher at the base (21 such lines in all).
const CORPUS = ['hamlet-1', 'hamlet-3', 'village-1', 'village-3', 'town-0', 'town-1', 'city-0', 'city-1', 'metropolis-0', 'metropolis-1', 'metropolis-2', 'metropolis-3']; // metropolis-3 joined 2026-12-23 (every major power for every settlement, 81215189b0: 20 lines in the first eleven); metropolis-2 joined 2026-12-22: today's casts wrote 20 such lines in the first ten towns

describe('AR-24: a mentor tie is written elder first', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the corpus: no mentor line whose teacher is younger than the pupil; each line names the teacher first', () => {
    let lines = 0;
    for (const s of CORPUS) {
      const town = birth(`pdfcure-${s}`, s.split('-')[0]);
      for (const { tie, teacher, pupil } of mentorTiesWritten(town)) {
        if (tie.covert) continue;
        lines++;
        const [ty, py] = [years(teacher), years(pupil)];
        expect(Number.isFinite(ty) && Number.isFinite(py), `${s}: both ages known`).toBe(true);
        expect(ty >= py, `${s}: "${tie.description}" (teacher ${teacher.physical.age}, pupil ${pupil.physical.age})`).toBe(true);
        // the line opens on a name of the pair; where it opens on one, it is the teacher's
        const opens = [teacher.name, pupil.name].filter((n) => tie.description.startsWith(n));
        if (opens.length === 1 && !/^(?:.+) (?:owes their place|learned the work at|spent seven years at|still uses|still keeps)/.test(tie.description)) {
          expect(opens[0], `${s}: ${tie.description}`).toBe(teacher.name);
        }
      }
    }
    expect(lines).toBeGreaterThan(20);
  }, 120000);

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

/**
 * cultureTrueFormsGround127.test.js — CULTURE-TRUE 127 (the thirteenth chair's ruling 127-10 of 2026-11-30): THE GROUND OF
 * THE THREE FORMS BANKED ON THEIR PROOF. The presumed-things walker reads "the senior priest" (the dean's form), "the chief
 * priest" (the bishop's) and "the granary keeper" (the granary reeve's) as lines that presume clergy or a granary. They are
 * true wherever they print because (1) EVERY card that bears one of 127's forms has `institution.title` equal to that
 * form's face AND the face's house stands in the town (the dean's: the parish churches; the bishop's: the cathedral; the
 * granary reeve's: the granary), and (2) the form prints nowhere but where the town holds a card bearing it (the card's
 * title and role, and the copies of its role: its name's disambiguator, its tie rows, a line naming it). Measured on C 900
 * + V 900 (docs/chair/2026-11-30/culture-titles/tools/forms-ground.mjs: the card count and 0 exceptions in the commit);
 * this file holds the laws on a sample, each banked form present (anti-vacuity).
 * MUTANT: one of 127's forms given to a card of another face (the senior abbot's man, present in the sample, as "the senior
 * priest") reds law (1).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CULTURE_TRUE_127_FACES, HOLDER_TITLE_FORMS } from '../../src/data/holderTitleForms.js';

/** form -> face, 127's six faces. */
const faceOf = () => new Map(CULTURE_TRUE_127_FACES.flatMap((face) => Object.values(HOLDER_TITLE_FORMS[face]).map((form) => [form, face])));
/** every face a form of the table names, for law (1)'s other direction: a form borne under ANOTHER face. */
const allForms = () => new Map(Object.entries(HOLDER_TITLE_FORMS).flatMap(([face, f]) => Object.values(f).map((form) => [form, face])));
const BANKED_RE = /\b(the senior priestess|the senior priest|the chief priestess|the chief priest|the granary keeper)\b/gi;
const SAMPLE = [['metropolis', 'germanic'], ['metropolis', 'arabic'], ['city', 'latin'], ['city', 'slavic'], ['town', 'celtic'], ['town', 'greek']];

describe('127-10: every banked form prints only on the ground its face\'s house gives it', () => {
  /** @type {any[]} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    SAMPLE.forEach(([settType, culture], i) => towns.push(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, culture,
      selectedStressesRandom: false, selectedStresses: [] }), null, { seed: `ct127-ground-${i}`, customContent: {} })));
  });

  test('(1) a card bearing a form is a card of the form\'s face, and the face\'s house stands in its town', () => {
    const FACE = faceOf(); const ALL = allForms(); const bad = []; let n = 0;
    for (const t of towns) {
      const houses = new Set((t.institutions || []).map((/** @type {any} */ i) => i?.name));
      for (const c of t.npcs || []) {
        for (const field of ['title', 'role']) {
          const face = FACE.get(c?.[field]);
          if (!face) continue;
          n += field === 'title' ? 1 : 0;
          if (ALL.get(c[field]) !== c.institution?.title || !houses.has(c.institution?.key)) bad.push(`${t.name}: ${c.id} ${field} "${c[field]}" face "${c.institution?.title}" house "${c.institution?.key}"`);
        }
      }
    }
    expect(n, 'anti-vacuity: the sample holds cards bearing 127\'s forms').toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });

  test('(2) a banked form prints only where its town holds a card bearing it; each banked form is printed in the sample', () => {
    const bad = []; const seen = new Set();
    for (const t of towns) {
      const borne = new Set((t.npcs || []).flatMap((/** @type {any} */ c) => [c?.title, c?.role]).filter((x) => typeof x === 'string').map((x) => x.toLowerCase()));
      /** @param {unknown} o @param {string} p */
      const walk = (o, p) => {
        if (typeof o === 'string') {
          for (const m of o.matchAll(BANKED_RE)) { const f = m[1].toLowerCase(); seen.add(f.replace(/ess$/, '')); if (!borne.has(f)) bad.push(`${t.name}: ${p} "${f}"`); }
        } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}.${k}` : k);
      };
      walk(t, '');
    }
    expect([...seen].sort(), 'anti-vacuity: each banked form prints in the sample').toEqual(['the chief priest', 'the granary keeper', 'the senior priest']);
    expect(bad).toEqual([]);
  });
});

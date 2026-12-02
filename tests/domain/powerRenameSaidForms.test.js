/**
 * tests/domain/powerRenameSaidForms.test.js — POINT 124e, the fourteenth chair's ruling 124e-16 (READER 124e-2's second stopper):
 * A PLACE THAT HELD A POWER's SAID FORM HOLDS ITS SAID FORM AFTER A FRESH RENAME AND BACK, never the bare label.
 *
 * THE GRID (generated, not found): every power of PROSE_FORMS whose said form differs from its label, with its article ("The
 * Guard", "the Guard"; "The Monster Hunters") and its possessive, in every position class a said form can stand in (a leaf's
 * start; after ". ", "! ", "? ", ": ", "; ", ", "; after an opening quote or bracket; after a dash; mid-clause after a word),
 * planted in the AI copy's own prose (the copy's pass, `powerRenameOfAiCopy`) and in the record's prose home (the cascade),
 * renamed "Zyx Quorum" and back. Held: (a)/(b) the back is byte for byte, the article's case kept (it is written in the text, so
 * nothing is remembered: the article arm stands wherever "The <body>" is written, not only at a sentence's head); (d) while
 * renamed the fresh name stands in every such place, with the article as written ("The Guard answers" -> "The Zyx Quorum
 * answers"), and no said form is left stale. (An ARTICLELESS said form written bare, "Monster Hunters answer", is the chair's to
 * rule: it is not in this grid.)
 */
import { describe, test, expect } from 'vitest';
import { PROSE_FORMS, powerNameAfterArticle } from '../../src/data/people/powerSentenceName.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';

/** @type {Record<string, (f: string) => string>} */
const POSITIONS = {
  'a leaf\'s start': (f) => `${f} answers to no one here.`,
  'after ". "': (f) => `Ask anyone. ${f} answers to no one here.`,
  'after "! "': (f) => `Ask anyone! ${f} answers to no one here.`,
  'after "? "': (f) => `Who rules? ${f} answers to no one here.`,
  'after ": "': (f) => `Ripacolonia: ${f}, the reeve and the guilds.`,
  'after "; "': (f) => `Ask anyone; ${f} answers to no one here.`,
  'after ", "': (f) => `Ask anyone, ${f} answers to no one here.`,
  'after an opening quote': (f) => `They say “${f} answers to no one.”`,
  'after a straight quote': (f) => `They say "${f} answers to no one."`,
  'after a bracket': (f) => `The reeve (${f} answers to no one) waits.`,
  'after a spaced dash': (f) => `The reeve waits — ${f} answers to no one.`,
  'after a closed dash': (f) => `The reeve waits—${f} answers to no one.`,
  'after a hyphen dash': (f) => `The reeve waits - ${f} answers to no one.`,
  'mid-clause after a word': (f) => `Ask anyone about ${f} and wait.`,
};
const FRESH = 'Zyx Quorum';
const POWERS = Object.entries(PROSE_FORMS).filter(([label, said]) => said !== label).map(([label]) => label);

describe('124e-16: the said form comes back as written, after a fresh rename and back', () => {
  test('the grid covers at least three such powers', () => {
    expect(POWERS.length).toBeGreaterThanOrEqual(3);
    expect(POWERS).toContain('Military/Guard');
  });
  for (const label of POWERS) {
    test(`${label}: every position, "The" and "the", with and without the possessive: the copy and the record`, () => {
      const body = powerNameAfterArticle(label);
      /** @type {string[]} */ const failures = [];
      for (const [pos, make] of Object.entries(POSITIONS)) for (const art of ['The', 'the']) for (const poss of ['', '\'s']) {
        const text = make(`${art} ${body}${poss}`);
        const record = { name: 'Ripacolonia', powerStructure: { factions: [{ faction: label }] }, coherenceNotes: [{ note: text }] };
        const copy = { name: 'Ripacolonia', powerStructure: { factions: [{ faction: label }] }, thesis: text };
        const r1 = structuredClone(record);
        applyFactionRenameToSettlement(r1, label, FRESH, { storeKind: true });
        const a1 = applyPowerRenameToAiData({ aiSettlement: copy, aiDailyLife: null }, powerRenameOfAiCopy(r1, label, FRESH, { storeKind: true }));
        const r2 = structuredClone(r1);
        applyFactionRenameToSettlement(r2, FRESH, label, { storeKind: true });
        const a2 = applyPowerRenameToAiData(a1, powerRenameOfAiCopy(r2, FRESH, label, { storeKind: true }));
        const want = make(`${art} ${FRESH}${poss}`);
        const fwd = /** @type {any} */ (a1.aiSettlement).thesis;
        if (fwd !== want) failures.push(`${pos} ${art}${poss}: the copy while renamed: ${fwd}`);
        if (r1.coherenceNotes[0].note !== want) failures.push(`${pos} ${art}${poss}: the record while renamed: ${r1.coherenceNotes[0].note}`);
        if (/** @type {any} */ (a2.aiSettlement).thesis !== text) failures.push(`${pos} ${art}${poss}: the copy back: ${/** @type {any} */ (a2.aiSettlement).thesis}`);
        if (r2.coherenceNotes[0].note !== text) failures.push(`${pos} ${art}${poss}: the record back: ${r2.coherenceNotes[0].note}`);
      }
      expect(failures).toEqual([]);
    });
  }
});

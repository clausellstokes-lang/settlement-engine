/**
 * tests/domain/houseRenameDoorStaysShut.test.js — POINT 124c, unit K7 (the twelfth chair's ruling of 03:00 UTC on 2026-11-29; the
 * measure `docs/chair/2026-11-28/twelfth/rename-tail/K7-MEASURE.md`).
 *
 * THE HOUSE-RENAME DOOR STAYS SHUT UNTIL THE KIND-FROM-NAME CLASS IS CURED. A house's KIND is read from its NAME at view time in 30
 * files (`nativeSemanticName`; `facts/causeHouses.js` is one of them): renaming every catalogue house moved 528 lines beyond the
 * name on 27 of C's 300 small towns and 582 on 29 of V's. No product road renames a house today: the one writer,
 * `domain/institutionRename.js :: applyInstitutionRenameToSettlement`, has no caller in `src`, and the DM editor's
 * `store/editSlice.js :: CASCADE_WRITERS` holds no `institution:name` (its plain edit refuses the field `not_a_draft_field`;
 * the edit ledger does not list a house's name; no decree op renames a house: all three executed in the measure). This test
 * is the guard: whoever opens the door meets the measure first.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { CASCADE_WRITERS } from '../../src/store/editSlice.js';

const ROOT = join(import.meta.dirname, '../..');
const SENTENCE = 'THE HOUSE-RENAME DOOR (EM-R6, `institution:name` in `CASCADE_WRITERS`) MUST NOT OPEN BEFORE THE KIND-FROM-NAME CLASS IS CURED:'
  + ' read docs/chair/2026-11-28/twelfth/rename-tail/K7-MEASURE.md first (a house rename moves 528 + 582 lines beyond the name on'
  + ' 56 small towns of C and V through the 30 view-time readers of nativeSemanticName).';

/** @param {string} dir @returns {string[]} every source file under it */
function filesOf(dir) {
  /** @type {string[]} */ const out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...filesOf(p));
    else if (/\.(?:js|jsx|mjs)$/.test(e)) out.push(p);
  }
  return out;
}

describe('K7: the house-rename door stays shut', () => {
  it('the one house writer has no caller in src', () => {
    const callers = filesOf(join(ROOT, 'src'))
      .filter((f) => !f.endsWith(join('domain', 'institutionRename.js')))
      .filter((f) => /\bapplyInstitutionRenameToSettlement\b/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(ROOT, f));
    expect(callers, SENTENCE).toEqual([]);
  });
  it('the DM editor holds no cascade writer for a house\'s name', () => {
    expect(Object.keys(CASCADE_WRITERS).filter((k) => k.startsWith('institution:')), SENTENCE).toEqual([]);
  });
});

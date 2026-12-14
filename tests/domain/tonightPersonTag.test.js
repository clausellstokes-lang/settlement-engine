/**
 * tests/domain/tonightPersonTag.test.js: ONE WORD FOR ONE THING ON THE SHEET'S PEOPLE (the nineteenth chair's N-136
 * point 2 (a), the first screens' reader's row 23: "the senior priest · Senior cleric").
 *
 * The line under a voiced person's name is their office, then why they are voiced. Where the second word only says the
 * role again ("the senior priest · Senior cleric") it is not printed; where it says more ("Priest · Senior cleric") it
 * stays. One helper, `personTagOf`, is the
 * line on every surface that prints the sheet: the sheet itself, the PDF's section and the Foundry journal.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { personTagOf, TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';

describe('personTagOf', () => {
  it('a cleric whose office already names a senior cleric prints the office alone', () => {
    expect(personTagOf({ role: 'the senior priest', why: 'cleric' })).toBe('the senior priest');
    expect(personTagOf({ role: 'High Priestess', why: 'cleric' })).toBe('High Priestess');
    expect(personTagOf({ role: 'Archbishop', why: 'cleric' })).toBe('Archbishop');
  });
  it('beside any other office "Senior cleric" says more, and stays', () => {
    expect(personTagOf({ role: 'Priest', why: 'cleric' })).toBe(`Priest · ${TONIGHT_COPY.cleric}`);
    expect(personTagOf({ role: 'temple scribe', why: 'cleric' })).toBe(`temple scribe · ${TONIGHT_COPY.cleric}`);
    expect(personTagOf({ role: 'temple archivist', why: 'cleric' })).toBe(`temple archivist · ${TONIGHT_COPY.cleric}`);
  });
  it('a cleric with no office on the record prints why they are voiced', () => {
    expect(personTagOf({ role: '', why: 'cleric' })).toBe(TONIGHT_COPY.cleric);
  });
  it('the seat-holder, the secret\'s keeper and the crisis cast keep their second word', () => {
    expect(personTagOf({ role: 'Elder', why: 'seat' })).toBe(`Elder · ${TONIGHT_COPY.seat}`);
    expect(personTagOf({ role: 'Miller', why: 'secret' })).toBe(`Miller · ${TONIGHT_COPY.secret}`);
    expect(personTagOf({ role: 'Reeve', why: 'cast', castLabel: 'Instigator' })).toBe('Reeve · Instigator');
  });
});

describe('every surface that prints the sheet reads the line through the one helper', () => {
  for (const file of ['src/components/TonightSheet.jsx', 'src/pdf/sections/TonightAtTheTable.jsx', 'src/foundry/journalPages.js']) {
    it(file, () => {
      const src = readFileSync(resolve(process.cwd(), file), 'utf-8');
      expect(src).toContain('personTagOf(p)');
      expectAbsentWithAnchor(src, 'why[p.why]', 'personTagOf(p)');
    });
  }
});

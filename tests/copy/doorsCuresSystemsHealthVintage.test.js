/**
 * doorsCuresSystemsHealthVintage.test.js: WHILE THE REALM IS CLOSED, THE SYSTEMS HEALTH VINTAGE
 * SENTENCE PROMISES NO RE-JUDGING (src/lib/underDevelopment.js; the nineteenth chair's ruling
 * N-52 point 4 (a), row X4 of EXPORTS CHECK 1).
 *
 * DOORS 27's measure (STATE, unit X (a)): no event the open composer applies moves the Food
 * Security word; the pulse alone re-judges it. So while the Realm is closed the clause leaves, in
 * the one place the words are made (`copy/sectionHelp.js`), which the page's ? pill and the
 * document's Overview caption both read. Opened by the one helper, today's sentence returns.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

const OPEN = 'As judged at the first survey · Food Security is re-judged as your campaign goes on.';
const CLOSED = 'As judged at the first survey.';
// SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
const LEAD = 'Safety, viability and defence.';

afterEach(() => {
  vi.doUnmock('../../src/lib/underDevelopment.js');
  vi.resetModules();
});

describe('the Realm closed: the vintage sentence promises no re-judging', () => {
  test('the sentence and the pill that carries it leave the clause out', async () => {
    const { SYSTEMS_HEALTH_VINTAGE, SECTION_HELP } = await import('../../src/copy/sectionHelp.js');
    expect(SYSTEMS_HEALTH_VINTAGE).toBe(CLOSED);
    expect(SECTION_HELP.systemsHealth).toBe(`${LEAD} ${CLOSED}`);
  });
});

describe('the Realm opened by the one helper: today\'s sentence', () => {
  test('the sentence and the pill carry the clause again', async () => {
    vi.resetModules();
    vi.doMock('../../src/lib/underDevelopment.js', async (importOriginal) => {
      const { openDoors } = await import('../helpers/openDoors.js');
      const actual = await importOriginal();
      return openDoors(actual, [actual.DOOR.REALM]);
    });
    const { SYSTEMS_HEALTH_VINTAGE, SECTION_HELP } = await import('../../src/copy/sectionHelp.js');
    expect(SYSTEMS_HEALTH_VINTAGE).toBe(OPEN);
    expect(SECTION_HELP.systemsHealth).toBe(`${LEAD} ${OPEN}`);
  });
});

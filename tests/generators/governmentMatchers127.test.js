/**
 * governmentMatchers127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-11 (4) of 2026-11-30): THE
 * WORD MATCHERS ON A FACTION'S NAME READ A RENAMED GOVERNMENT AS ITS OLD NAME. Thirteen tests in the birth ask "is this
 * power the church's?" by the words of its name (`name.toLowerCase().includes('church')`, `includes('ecclesiast')`).
 * "Church Council" answered yes; its new name "Temple Council" holds no "church". Each now reads the name through
 * `data/governmentNameAliases.js :: governmentMatchName`, so the new names keep today's answers. THE THIRTEEN, BY MEANING:
 *   factionDynamics.js: `find()`'s name (the religious power found by 'religious' / 'church' / 'clergy'); the governing
 *     power's "theocratic" test ('church', 'ecclesiast'); the bloc's name (`isRel`)
 *   npcGenerator.js: the religious faction a cleric's card leans to
 *   historyGenerator.js: the religious faction the history names
 *   narrativeGenerator.js: the religious faction of the narrative; the "secular government" test
 *   power/stressFactions.js: the religious powers five stresses raise or weaken
 * THE GUARD over every such site, old words and new (church, ecclesiast, alderm, temple, notabl), is
 * tests/domain/governmentNameClassifiers127.test.js (the chair's 127-13: it replaces this file's "closed set", which matched only
 * 'church' / 'ecclesiast' and missed the raw 'temple' reads reader 127 found).
 */
import { describe, expect, test } from 'vitest';
import { governmentMatchName } from '../../src/data/governmentNameAliases.js';

describe('127 U6b (4): the word matchers on a faction\'s name', () => {
  test('the reader: a renamed government reads as its old name; every other name as it stands', () => {
    expect(governmentMatchName('Temple Council').toLowerCase().includes('church')).toBe(true);
    expect(governmentMatchName('High Temple Council').toLowerCase().includes('church')).toBe(false); // as "Ecclesiastical Council" today
    expect(governmentMatchName('High Temple Council').toLowerCase().includes('ecclesiast')).toBe(true);
    expect(governmentMatchName('Council of Notables')).toBe('Council of Aldermen');
    expect(governmentMatchName('The Temple Union')).toBe('The Temple Union');
    expect(governmentMatchName('Church Council')).toBe('Church Council'); // a saved town's old name keeps its words
    expect(governmentMatchName(undefined)).toBe('');
  });
});

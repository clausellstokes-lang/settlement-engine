/**
 * tests/domain/powerRenameFormsHeld.test.js — POINT 124e, READER 124e's F5 (the thirteenth chair's ruling 124e-7 (d)).
 *
 * TWO ARMS OF THE ONE SUBSTITUTION (`factionRename.js :: substituteName`) THAT NO TEST HELD (the reader's surviving mutants):
 *   M5  the SAID form: a sentence written through the leaf names the power by its prose form ("Crown Creditors" for "Crown
 *       Creditors (Noble Coalition)", "The Guard" for "Military/Guard" where it is not at a sentence's head), which the
 *       article forms do not reach; it takes the new name's said form;
 *   M8  the WHOLE name's word start: the old name inside a longer word ("IQ" for a power named "Q") is not the name.
 * Each through the cascade the store calls (and back byte for byte where the new name has a said form of its own).
 */
import { describe, test, expect } from 'vitest';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** a town whose one power is P and whose rival's blurb says `desc` @param {string} P @param {string} desc */
const town = (P, desc) => ({ name: 'Testford', powerStructure: { factions: [{ faction: P }, { faction: 'Rival Hall', desc }] } });
/** @param {any} rec @param {string} from @param {string} to */
const rename = (rec, from, to) => { const next = clone(rec); applyFactionRenameToSettlement(next, from, to); return next; };
/** @param {any} rec */ const blurb = (rec) => rec.powerStructure.factions[1].desc;

describe('M5: the said form follows', () => {
  test('"Crown Creditors (Noble Coalition)" renamed "Zyx/Quorum": the bare said form inside a sentence takes "Zyx"; back byte for byte', () => {
    const born = town('Crown Creditors (Noble Coalition)', 'Merchants pay Crown Creditors before the harvest.');
    const there = rename(born, 'Crown Creditors (Noble Coalition)', 'Zyx/Quorum');
    expect(blurb(there)).toBe('Merchants pay Zyx before the harvest.');
    expect(rename(there, 'Zyx/Quorum', 'Crown Creditors (Noble Coalition)')).toEqual(born);
  });
  // re-stated by the chair's ruling 124e-16: the article is kept as written wherever "The <body>" stands, so the way back finds
  // it and writes the said form, never the bare label (before: "Stop Iron Watch ..." and back "Stop Military/Guard ...")
  test('"Military/Guard" renamed "Iron Watch": "The Guard" inside a sentence (not at its head) takes the new name with its article; back byte for byte', () => {
    const born = town('Military/Guard', 'Stop The Guard from closing the gate.');
    const there = rename(born, 'Military/Guard', 'Iron Watch');
    expect(blurb(there)).toBe('Stop The Iron Watch from closing the gate.');
    expect(rename(there, 'Iron Watch', 'Military/Guard')).toEqual(born);
  });
});

describe('M8: the whole name starts at a word', () => {
  test('a power named "Q" renamed "Zyx": "IQ" is not the name; "the Q" and the bare "Q" follow; back byte for byte', () => {
    const born = town('Q', 'IQ is prized in the Q. Ask Q.');
    const there = rename(born, 'Q', 'Zyx');
    expect(blurb(there)).toBe('IQ is prized in the Zyx. Ask Zyx.');
    expect(rename(there, 'Zyx', 'Q')).toEqual(born);
  });
});

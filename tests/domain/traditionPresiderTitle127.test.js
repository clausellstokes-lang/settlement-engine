/**
 * traditionPresiderTitle127.test.js — CULTURE-TRUE 127, at the merge of the line 08bbea4e7 (the thirteenth chair's 14:20 order:
 * "arm B on the voices' bylines"; arm B found it): THE TRADITION'S PRESIDER IS NAMED UNDER THE TITLE AS THE CARD HOLDS IT.
 * `traditionDescription.js :: presiderOf` (its own word: "the house's title, as the card holds it") printed the house's
 * registry FACE (`institution.title`), so a card in its holder's form was named under the face: "Samarkand Merv, the dean,
 * presides" for the senior priest, "…, the granary reeve, presides" for the granary keeper (and, before 127, "the abbot"
 * for an abbess). The presider now reads the card's own `title`, the face only where the card holds none. View time: no
 * birth moves. MUTANT: the face read back reds the first arm.
 */
import { describe, expect, it } from 'vitest';
import { describeTradition } from '../../src/domain/traditions/traditionDescription.js';

const rite = { id: 'tradition.ashford.1', coreMotif: { element: 'forge', act: 'feast' }, name: 'The forge feast', foundedYear: 30, ownerKey: null, ownerKind: null,
  ownerLabel: null, deityRef: null, mutationLog: [], lastHeldYear: null, lastOutcome: null, suppressedBy: null, adoptedFrom: null };
/** @param {Record<string, unknown>} smith the smith's card fields */
const town = (smith) => ({
  name: 'Ashford', tier: 'town',
  institutions: [{ name: 'Blacksmiths (3-10)', category: 'Crafts' }, { name: 'Weekly market', category: 'Economy' }],
  npcs: [{ id: 'n-smith', name: 'Ulla Brenner', gender: 'female', institution: { kind: 'house', key: 'Blacksmiths (3-10)', title: 'the master smith', veiled: false }, ...smith }],
  powerStructure: { factions: [{ faction: 'Town Council', category: 'government', isGoverning: true, power: 20 }] },
});

describe('127 at the merge: the presider is named under the title the card holds', () => {
  it('a card in its holder\'s form presides under that form, never the face', () => {
    const d = describeTradition(rite, town({ title: 'the smith-mistress', role: 'the smith-mistress' }), { audience: 'owner' });
    expect(d.text).toMatch(/Ulla Brenner, the smith-mistress, presid(?:es|ing)\./);
    expect(d.text).not.toMatch(/the master smith, presid/); // anchored: the line above matches the presider's line in this same text
  });
  it('a card that holds no title presides under its house\'s title (as before)', () => {
    const d = describeTradition(rite, town({}), { audience: 'owner' });
    expect(d.text).toMatch(/Ulla Brenner, the master smith, presid(?:es|ing)\./);
  });
});

/** a house of the dean's or the bishop's face (127's pairs) */
const temple = (/** @type {string} */ face, /** @type {Record<string, unknown>} */ card) => ({
  name: 'Ashford', tier: 'town',
  institutions: [{ name: 'Blacksmiths (3-10)', category: 'Crafts' }, { name: 'Weekly market', category: 'Economy' }],
  npcs: [{ id: 'n-smith', name: 'Yax Koh', gender: 'female', institution: { kind: 'house', key: 'Blacksmiths (3-10)', title: face, veiled: false }, role: face, ...card }],
  powerStructure: { factions: [{ faction: 'Town Council', category: 'government', isGoverning: true, power: 20 }] },
});

// 127-40 N5 (READER 127-5, plant P5): the presider's clause is the FACE's place by the line's own print (the line printed the house's
// face, `institution.title`, never a typed title), so 127-36 (2) holds there: a title prints in the face's place ONLY where (face,
// title) is a pair 127 mints, or where her stored role is that title (the older forms, M-1b); a DM's free title, or another face's
// form, prints the face as the line did. RED at 55385d72b ("Yax Koh, the senior priestess, presides" for a woman bishop).
describe('127-40 N5: the presider\'s clause is the face\'s place; the door decides what prints there', () => {
  it('a woman dean born in her form presides under it', () => {
    expect(describeTradition(rite, temple('the dean', { title: 'the senior priestess' }), { audience: 'owner' }).text).toMatch(/Yax Koh, the senior priestess, presid(?:es|ing)\./);
  });
  it('a woman bishop whose title is typed as the DEAN\'s form presides under her face, as on the line', () => {
    const d = describeTradition(rite, temple('the bishop', { title: 'the senior priestess' }), { audience: 'owner' });
    expect(d.text).toMatch(/Yax Koh, the bishop, presid(?:es|ing)\./);
  });
  it('a DM\'s free title presides under the face, as on the line', () => {
    const d = describeTradition(rite, temple('the dean', { title: 'Mother Superior' }), { audience: 'owner' });
    expect(d.text).toMatch(/Yax Koh, the dean, presid(?:es|ing)\./);
  });
});

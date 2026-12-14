/**
 * officeFace.test.js: NAMES PAIR 1, unit 4. THE OFFICE'S PRINT DOOR KNOWS ITS FACE (N-73 point 1 (b), as ruled): on a card,
 * in a list or a table THE PLAIN WORD FIRST AND THE CULTURE'S OWN TITLE IN BRACKETS; with a name or in the town's speech THE
 * OWN TITLE; where the page explains and names no one THE PLAIN WORD; where no own title is searched and right, THE PLAIN
 * WORD ALONE, EVERYWHERE. The culture is the town's, read as the honorific's door reads it. Every expected word a literal.
 */
import { describe, expect, it } from 'vitest';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { officeAsHeld } from '../../../src/data/officeHolderForms.js';
import { CULTURE_OFFICE_TITLES, GOVERNMENT_FAMILY, OFFICE_TIERS, todayOfficeTitle } from '../../../src/data/cultureOfficeTitles.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';

/** A town governed by `government`, its leader a dual-hat card whose stored role is `role` (today's word by default). */
function townOf(culture, tier, government, { role = todayOfficeTitle(government, tier), gender = 'male', title = 'the miller' } = {}) {
  const leader = { id: 'npc_lead', name: 'Ada Brenner', title, role, gender,
    institution: { kind: 'house', key: 'Mill', family: 'Mill', title: 'the miller', veiled: false },
    memberships: [{ power: government, rank: 1, share: 0, veiled: false }] };
  const town = { tier, config: { culture }, powerStructure: { factions: [{ faction: government, isGoverning: true, power: 100 }] }, institutions: [], npcs: [leader] };
  return { town, leader };
}
const faces = (culture, tier, government, opts) => {
  const { town, leader } = townOf(culture, tier, government, opts);
  return [OFFICE_FACES.PAIR, OFFICE_FACES.OWN, OFFICE_FACES.PLAIN].map((f) => officeInFace(leader, town, f));
};

describe('NAMES PAIR 1 (unit 4) · the three faces of the office\'s word', () => {
  it('a culture with a searched own word: the pair on a card, the own word with a name, the plain word where the page explains', () => {
    expect(faces('germanic', 'town', 'Town Council')).toEqual(['Mayor (Burgomaster)', 'Burgomaster', 'Mayor']);
    expect(faces('latin', 'city', 'City Council')).toEqual(['Magistrate (Duumvir)', 'Duumvir', 'Magistrate']);
    expect(faces('arabic', 'town', 'Town Council')).toEqual(["Mayor (Ra'is)", "Ra'is", 'Mayor']);
    expect(faces('south_asian', 'village', 'Elder Council')).toEqual(['Elder (Mahattara)', 'Mahattara', 'Elder']);
    expect(faces('greek', 'hamlet', 'Elected Reeve')).toEqual(['Reeve (Komarch)', 'Komarch', 'Reeve']);
  });
  it('a culture with no own word for the office: the plain word alone in every face, the culture\'s plain word where it sets one', () => {
    expect(faces('norse', 'town', 'Town Mayor')).toEqual(['Mayor', 'Mayor', 'Mayor']);
    expect(faces('east_asian', 'town', "Headman's Authority")).toEqual(['Ward Head', 'Ward Head', 'Ward Head']);
    expect(faces('east_asian', 'village', "Headman's Authority", { gender: 'female' })).toEqual(['Chief', 'Chief', 'Chief']);
    expect(faces('arabic', 'city', 'Merchant City Council')).toEqual(['Chief Merchant', 'Chief Merchant', 'Chief Merchant']);
    expect(faces('mixed', 'town', 'Town Council')).toEqual(['Mayor', 'Mayor', 'Mayor']);
  });
  it('the holder\'s sex reads the own word\'s form; an office of a faith prints the plain word alone', () => {
    expect(faces('arabic', 'village', 'Elder Council', { gender: 'female' })).toEqual(['Elder (Sheikha)', 'Sheikha', 'Elder']);
    expect(faces('arabic', 'village', 'Elder Council', { gender: 'male' })).toEqual(['Elder (Sheikh)', 'Sheikh', 'Elder']);
    expect(faces('arabic', 'town', 'Priestly Guidance')).toEqual(['Elder Priest', 'Elder Priest', 'Elder Priest']);
  });
  it('a word that is not the card\'s seat office today prints as the door prints it: a town made before keeps its stored word', () => {
    expect(faces('germanic', 'town', 'Merchant Council', { role: 'Burgomaster' })).toEqual(['Burgomaster', 'Burgomaster', 'Burgomaster']);
    const { town, leader } = townOf('germanic', 'town', 'Town Council');
    const house = { ...leader, role: 'the miller' };
    for (const f of Object.values(OFFICE_FACES)) {
      expect(officeInFace(house, town, f)).toBe(officeAsHeld(house));
      expect(officeInFace(leader, null, f)).toBe('Mayor');
      expect(officeInFace(leader, town, f, 'the miller')).toBe('the miller');
    }
    expect(officeInFace(null, town, OFFICE_FACES.PAIR, 'Mayor')).toBe('Mayor');
  });
  it('over every culture, tier and government the engine writes: the faces agree, and no culture prints another\'s own word', () => {
    let pairs = 0;
    for (const culture of [...CULTURE_PROFILE_KEYS, 'mixed', null]) {
      const mine = new Set(Object.values(CULTURE_OFFICE_TITLES[culture] || {}).flatMap((r) => Object.values(r)).flatMap((c) => (typeof c === 'string' ? [c] : [c.male, c.female])));
      for (const government of Object.keys(GOVERNMENT_FAMILY)) for (const tier of OFFICE_TIERS) {
        const [pair, own, plain] = faces(culture, tier, government);
        if (pair === plain) expect(own, `${culture} ${government} ${tier}`).toBe(plain);
        else { expect(pair).toBe(`${plain} (${own})`); expect(mine.has(own), `${culture} ${government} ${tier}: ${own}`).toBe(true); pairs += 1; }
      }
    }
    expect(pairs).toBeGreaterThan(100);
  });
});

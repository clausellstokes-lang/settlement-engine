/**
 * Sheet 10, the Defence and Magic rows that turn a STORED word where it is printed: each reader is handed the word an
 * old record holds and says the row's new word; the record keeps its bytes.
 */
import { describe, expect, it } from 'vitest';
import { capabilityNameShown, capabilityStatusShown, crimeKindShown, criminalHouseShown, criminalPowerNamed, organizedShown }
  from '../../src/domain/display/defenceWordsShown.js';
import { noteSentence } from '../../src/domain/display/magicProvisionShown.js';
import { magicFacetShown } from '../../src/domain/magicProfile.js';
import { MAGIC_NOTE_TRADITION } from '../../src/domain/facts/magicSource.js';

describe('an old record, printed in the new words', () => {
  it('rows 1109 to 1113: a capability keeps its key and is named and marked anew', () => {
    expect(capabilityNameShown('Legal Infrastructure')).toBe('Legal infrastructure');
    expect(capabilityStatusShown({ label: 'Legal Infrastructure', status: 'Court + Prison' })).toBe('Court and prison');
    expect(capabilityStatusShown({ label: 'Legal Infrastructure', status: 'Council bench + Prison' })).toBe('Council bench and prison');
    expect(capabilityStatusShown({ label: 'Medical Readiness', status: 'Hospital present' })).toBe('Hospital');
    expect(capabilityStatusShown({ label: 'Medical Readiness', status: 'Clergy care' })).toBe('Clergy');
    expect(capabilityStatusShown({ label: 'Arcane Support', status: 'Present' })).toBe('');
    expect(capabilityStatusShown({ label: 'Arcane Support', status: 'None' })).toBe('None');
  });
  it('rows 1110, 1117, 1121: a house, a power and a kind of crime', () => {
    expect(criminalHouseShown("Thieves' Guild Chapter")).toBe("Thieves' guild chapter");
    expect(criminalHouseShown('The Night Market')).toBe('The Night Market');
    expect(crimeKindShown('desperation theft')).toBe('Desperation theft');
    expect(criminalPowerNamed('The Hidden Hand')).toBe(true);
    expect(criminalPowerNamed("Thieves' Guild")).toBe(false);
    expect(criminalPowerNamed('Organized Crime')).toBe(false);
  });
  it('row 1140: a stored line spells the word one way', () => {
    const stored = 'With a working court, organised crime treads carefully. Nobody organised it; no organisation stands.';
    expect(organizedShown(stored)).toBe('With a working court, organized crime treads carefully. Nobody organized it; no organization stands.');
    expect(organizedShown(null)).toBe(null);
  });
  it('rows 1129 and 1130: every note the step writes is printed as a whole sentence', () => {
    for (const note of Object.keys(MAGIC_NOTE_TRADITION)) expect(noteSentence(note), note).toMatch(/^[A-Z].*\.$/);
    expect(noteSentence('Temple stores supplement grain shortage')).toBe('The temple\u2019s stores make up part of the grain that is short.');
    expect(noteSentence('Druidic forest management speeds the regrowth of the cleared woodland'))
      .toBe('Druidic forest management speeds the regrowth of the cleared woodland.');
  });
  it('row 1134: the stored keys of Control, Price and Religion', () => {
    expect(magicFacetShown('institutionalControl', 'guild_controlled')).toBe('Guild');
    expect(magicFacetShown('cost', 'costly')).toBe('High');
    expect(magicFacetShown('religiousAcceptance', 'syncretic')).toBe('Uses it in its rites');
    expect(magicFacetShown('legality', 'restricted')).toBe('restricted');
  });
});

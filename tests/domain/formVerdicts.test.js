/**
 * tests/domain/formVerdicts.test.js — POINT 124b, R2 (the chair's ruling of 20:35 UTC on 2026-11-29, condition (2)): THE ONE
 * WRITER of a seat's form verdicts (`src/domain/seat/formVerdicts.js :: formVerdicts`) is EXACT, form by form: for every one of
 * the forms of `GOVERNMENT_FAMILY` (61 today), each reader answers the same from the form's NAME (a born seat) and from the verdicts
 * stored for it under a new name (a renamed seat). Each reader is called as the product calls it, with a governing row that
 * holds the stored form and a name the tables do not hold.
 */
import { describe, expect, test } from 'vitest';
import { GOVERNMENT_FAMILY } from '../../src/data/cultureOfficeTitles.js';
import { formVerdicts, HOLDER_KINDS } from '../../src/domain/seat/formVerdicts.js';
import { formKindOf, pairLicense } from '../../src/domain/seat/seatTable.js';
import { isCrownedForm, APPOINTED_SEAT_FORMS } from '../../src/domain/seat/holderOfSeat.js';
import { officeFamilyOfForm } from '../../src/data/cultureOfficeTitles.js';
import { deriveSystemVariable } from '../../src/domain/causalState.js';
import { governmentLawAffinity, governmentLawFit } from '../../src/domain/worldPulse/religionLegitimacy.js';
import { divineMandateStatus } from '../../src/domain/worldPulse/religionState.js';
import { governmentOf } from '../../src/domain/people/seatKeeper.js';
import { caretakerFormOf } from '../../src/domain/people/cardPowers.js';
import { deriveMilitaryCapacity } from '../../src/domain/worldPulse/militaryStrength.js';

const FORMS = Object.keys(GOVERNMENT_FAMILY);
const NEW = 'The Ashen Compact';
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** A record governed by a power: born (the form as its name and label) or renamed (a new name, the form's verdicts stored).
 * @param {string} form @param {boolean} renamed */
const recordOf = (form, renamed) => ({
  tier: 'town',
  powerStructure: {
    government: renamed ? NEW : form,
    governingName: renamed ? NEW : form,
    factions: [{ faction: renamed ? NEW : form, isGoverning: true, power: 60, category: 'government',
      ...(renamed ? { kind: { families: false, form: formVerdicts(form) } } : {}) }],
  },
  config: { faithProfile: { patronSecurity: 0.9, contested: false } },
});

describe('formVerdicts: every reader answers a renamed seat as its born form, on every form of the table', () => {
  // 61 today: the table's own comment counts 58, and R24-C1 added the bought hall's three birth names
  test('the table holds its 61 forms (not vacuous)', () => { expect(FORMS.length).toBe(61); });

  test('row, family and the appointed family are the name readers\' own', () => {
    for (const form of FORMS) {
      const v = formVerdicts(form);
      expect(v.row, form).toBe(formKindOf(form));
      expect(v.family, form).toBe(officeFamilyOfForm(form));
      expect(v.family === 'appointed', `${form}: appointed`).toBe(APPOINTED_SEAT_FORMS.includes(form));
    }
  });

  test('the coup\'s pairs: pairLicense for every holder kind', () => {
    for (const form of FORMS) {
      const v = formVerdicts(form);
      for (const kind of HOLDER_KINDS) {
        const { pair, circumstance } = pairLicense(kind, form);
        expect(v.pairs?.[kind], `${form} / ${kind}`).toBe(pair === 'licensed' ? `licensed:${circumstance}` : pair);
      }
    }
  });

  test('the crown, at every size: isCrownedForm by name and by the stored form agree', () => {
    let crowned = 0;
    for (const form of FORMS) for (const tier of TIERS) {
      const born = isCrownedForm(form, tier);
      if (born) crowned += 1;
      expect(isCrownedForm(NEW, tier, formVerdicts(form)), `${form} @ ${tier}`).toBe(born);
    }
    expect(crowned, 'some form is crowned at some size (not vacuous)').toBeGreaterThan(0);
  });

  test('the household caretaker: the eldest\'s caretaker word by name and by the stored form agree', () => {
    for (const form of FORMS) {
      expect(caretakerFormOf('Eldest', governmentOf(recordOf(form, true))), form).toBe(caretakerFormOf('Eldest', governmentOf(recordOf(form, false))));
    }
    expect(caretakerFormOf('Eldest', governmentOf(recordOf('Household Council', true))), 'the household word (not vacuous)').toBe('Acting Household Elder');
  });

  test('law and order (causalState): the score by the label and by the stored order agree', () => {
    const moved = new Set();
    for (const form of FORMS) {
      const born = deriveSystemVariable('law_order', recordOf(form, false))?.score;
      expect(deriveSystemVariable('law_order', recordOf(form, true))?.score, form).toBe(born);
      moved.add(born);
    }
    expect(moved.size, 'the label moves the score on some form (not vacuous)').toBeGreaterThan(1);
  });

  test('the government\'s faith: the law affinity, the law fit and the divine mandate agree', () => {
    const lawful = { lawAxis: 'lawful' };
    for (const form of FORMS) {
      const v = formVerdicts(form);
      expect(governmentLawAffinity(v.faith), form).toBe(governmentLawAffinity(form));
      expect(governmentLawFit(lawful, v.faith), form).toBe(governmentLawFit(lawful, form));
      expect(divineMandateStatus(recordOf(form, true)), form).toEqual(divineMandateStatus(recordOf(form, false)));
    }
  });

  test('war will (militaryStrength): the will by the label and by the stored war verdict agree', () => {
    const wills = new Set();
    for (const form of FORMS) {
      const born = deriveMilitaryCapacity(recordOf(form, false))?.facets?.will;
      expect(deriveMilitaryCapacity(recordOf(form, true))?.facets?.will, form).toBe(born);
      wills.add(born);
    }
    expect(wills.size, 'the label moves the will on some form (not vacuous)').toBeGreaterThan(1);
  });
});

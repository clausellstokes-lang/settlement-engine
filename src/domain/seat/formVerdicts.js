/**
 * domain/seat/formVerdicts.js — THE ONE WRITER OF A SEAT's FORM VERDICTS (POINT 124b, R2; the chair's ruling of 20:35 UTC on
 * 2026-11-29, condition (1)): `formVerdicts(form, label)` computes, from the form (the governing power's name) and its
 * government label, every verdict the engine's form readers draw, from THE SAME TABLES they read: the seat table
 * (`seatTable.js :: formKindOf`, `pairLicense`), the title families (`data/cultureOfficeTitles.js :: GOVERNMENT_FAMILY`, of which
 * the appointed family is `holderOfSeat.js :: APPOINTED_SEAT_FORMS`), and the label patterns (`seat/formPatterns.js`). Nothing
 * new is invented. The DM's rename stores the answer for the OLD form as `kind.form` (`facts/powerKind.js`): VERDICTS, never
 * the form itself.
 *
 *   row        the seat table's kind whose own rows hold the form (formKindOf), or null;
 *   family     the title family (officeFamilyOfForm of the bare form), or null;
 *   pairs      pairLicense(kind, form) for every holder kind: 'own' | 'civic' | 'fallback' | 'none' | 'licensed:<circumstance>';
 *   crown      the form is the sovereign's own seat (isCrownedForm's form half: the sovereign family, or Royal Authority);
 *   household  the form is the Household Council (the caretaker's "Household Elder");
 *   order      law and order's reading of the label: 'lawful' | 'anarchic' | 'none';
 *   war        war will's reading of the label: 'martial' | 'pacifist' | 'none';
 *   faith      the religion modules' reading of the label: { law, mandate, rule }.
 *
 * Reached by the rename's writer only (`factionRename.js`, a lazy chunk), and by its table test; the readers read the stored
 * verdicts through the leaf (`facts/powerKind.js :: storedFormOf`) and keep their own reading of the label for a seat that
 * holds none. Pure: no randomness, no clock.
 */
import { formKindOf, pairLicense } from './seatTable.js';
import { officeFamilyOfForm } from '../../data/cultureOfficeTitles.js';
import { FACTION_ARCHETYPES as A } from '../factionArchetypes.js';
import { CROWN_SEAT_FORM, HOUSEHOLD_FORM, faithOfLabel, orderOfLabel, warOfLabel } from './formPatterns.js';

/** Every holder kind a pair is read for (the archetypes, as `contestKindOf` answers them). */
export const HOLDER_KINDS = Object.freeze([...new Set(Object.values(A))]);

/** A form's own name, without the transfer's " Ascendant" (holderOfSeat.js :: bareForm). @param {unknown} form */
const bareForm = (form) => String(form ?? '').trim().replace(/ Ascendant$/, '');

/**
 * @param {unknown} form the governing power's name (the seat's form)
 * @param {unknown} [label] the government label (the label readers' input; the form where it is not given)
 * @returns {import('../facts/powerKind.js').SeatForm}
 */
export function formVerdicts(form, label = form) {
  const bare = bareForm(form);
  const family = officeFamilyOfForm(bare);
  /** @type {Record<string, string>} */
  const pairs = {};
  for (const kind of HOLDER_KINDS) {
    const { pair, circumstance } = pairLicense(kind, form);
    pairs[kind] = pair === 'licensed' ? `licensed:${circumstance}` : pair;
  }
  return {
    row: formKindOf(form),
    family,
    pairs,
    crown: family === 'sovereign' || bare === CROWN_SEAT_FORM,
    household: bare === HOUSEHOLD_FORM,
    order: orderOfLabel(label),
    war: warOfLabel(label),
    faith: faithOfLabel(label),
  };
}

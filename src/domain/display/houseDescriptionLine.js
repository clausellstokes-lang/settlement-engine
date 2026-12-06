/**
 * domain/display/houseDescriptionLine.js — THE ONE ANSWER TO "WHAT DESCRIPTION LINE DOES THIS PAGE PRINT FOR THIS HOUSE"
 * (the sixteenth chair's ruling "THE POPOVER TOO, ONE RULE", 2026-12-06).
 *
 * Two surfaces print a line under a house's name, and both ask here:
 *   - `description`: the house's card (the Institutions tab, and the dossier search's house card, the same card). The
 *     house's own description as the page prints it (`institutionDescShown.js`, S-A), else the authored identity
 *     one-liner (`institutionVocabulary.js`), else nothing.
 *   - `identity`: the house popover the Services and Power tabs open (`InstitutionLink` -> `InstitutionCard`). The
 *     authored identity one-liner.
 *
 * THE RULE (DESC-EYE): on a READER's page (the players' page, `publicDossier`), a house whose own description the page
 * does not print prints NO description line, on either surface: the one-liner is never a stand-in for a description the
 * share hides. The owner's page, and a caller that states no audience (S-A-4), print as before.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/security/houseDescEyeClosed.test.jsx
 */
import { institutionDescShown } from './institutionDescShown.js';
import { identityForInstitution } from './institutionVocabulary.js';

/**
 * @param {{ desc?: unknown, name?: string } | null | undefined} inst the house as the page's record holds it
 * @param {object | null | undefined} settlement the record the page reads (none: the house's stored line)
 * @param {{ audience?: 'owner' | 'reader', line?: 'description' | 'identity' }} [options] whose page (S-A-4), and which
 *   surface asks (`description`, the card; `identity`, the popover)
 * @returns {string | null} the line the page prints, or null where it prints none
 */
export function houseDescriptionLine(inst, settlement, options = {}) {
  const reader = options.audience === 'reader';
  const card = options.line !== 'identity';
  const own = card || reader
    ? (settlement ? institutionDescShown(inst, /** @type {never} */ (settlement), { audience: options.audience }) : (typeof inst?.desc === 'string' ? inst.desc.trim() : ''))
    : '';
  if (reader && !own) return null; // THE RULE: a reader's page prints no line for a house whose description it hides
  if (card && own) return own;
  return identityForInstitution(/** @type {never} */ (inst)) || null;
}

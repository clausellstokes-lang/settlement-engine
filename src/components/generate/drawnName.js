/**
 * drawnName.js: the name the form drew, as it stands in the line (the owner, 00:01 UTC on 2026-12-22). It is kept here,
 * beside the config and never in it: only a name the maker typed is the config's `customName` and is kept between visits, so
 * nothing in a settlement's record or a share says which of the two a name was. The field writes it
 * (FormNameField.jsx) and the form's button hands it to the forge (GenerateWizard.jsx).
 */
/** @type {import('../../lib/formName.js').FormName | null} */
let drawn = null;
/** @param {import('../../lib/formName.js').FormName | null} name */
export function holdDrawnName(name) { drawn = name; }
export function heldDrawnName() { return drawn; }

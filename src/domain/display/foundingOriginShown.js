/**
 * domain/display/foundingOriginShown.js: THE FOUNDING'S REASON AFTER THE LABEL "ORIGIN", on the page, in the book and in the Foundry file. The
 * forge writes it as a clause that a sentence elsewhere opens ("Mirefield was founded as a coastal trading port"); after the label the
 * "was" is left out: "Origin: founded as a coastal trading port". The stored words stay, and what a maker wrote prints as written.
 * @param {any} settlement the record, for the maker's own words @param {unknown} reason @returns {any}
 */
export function foundingOriginShown(settlement, reason) {
  if (typeof reason !== 'string' || settlement?._userEdits?.['history.founding.reason']) return reason;
  return reason.replace(/^was (?=\S)/, '');
}

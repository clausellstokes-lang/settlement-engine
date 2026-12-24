/**
 * domain/display/resourcesSaid.js: WHICH RESOURCES ARE ABUNDANT, BY THE MAKER'S WORD (the owner's order 99 of 2026-12-24: "change the status of the
 * resources"). The Resources page and the PDF print every resource that is not depleted as abundant. Once a maker has set one to "Abundant"
 * (`config.resourceEdits.abundant`, townEdit/placeSettings.js) those they named are, and the rest are simply there. A leaf: it imports nothing.
 */

/**
 * @param {Record<string, any> | null | undefined} config the settlement's worked settings @param {ReadonlyArray<string>} held the resources there and not depleted
 * @returns {{ abundant: string[], there: string[] }}
 */
export function saidAbundant(config, held) {
  const said = config?.resourceEdits?.abundant;
  if (!Array.isArray(said) || !said.length) return { abundant: [...held], there: [] };
  return { abundant: held.filter((key) => said.includes(key)), there: held.filter((key) => !said.includes(key)) };
}

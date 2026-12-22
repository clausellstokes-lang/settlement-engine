/**
 * domain/display/strategicValuePrinted.js: THE GROUND'S STRATEGIC VALUE AS PRINTED (row 1529). The stored line reads
 * "Medium - agricultural heartland, but exposed to raids"; a page prints it as two sentences: "Medium. Agricultural
 * heartland, but exposed to raids." The stored line stays. A line with no " - " (a maker's own words) prints as given.
 *
 * Pure: no import, no randomness, no clock, no write.
 *
 * @enforced-by tests/foundry/journalPrintsThePage.test.js
 * @param {unknown} line @returns {string}
 */
export function strategicValuePrinted(line) {
  const said = typeof line === 'string' ? line.trim() : '';
  const at = said.indexOf(' - ');
  if (at < 1) return said;
  const rest = said.slice(at + 3).trim();
  return `${said.slice(0, at)}. ${rest.charAt(0).toUpperCase()}${rest.slice(1)}${/[.!?]$/.test(rest) ? '' : '.'}`;
}

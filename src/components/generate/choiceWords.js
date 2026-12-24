/**
 * generate/choiceWords.js: THE CREATE PAGE'S CHOICES IN THE FIELDS' OWN WORDS, by the value each is kept under: read by "Your choices"
 * (WizardCloseout.jsx) and by a settlement's first entry in its Chronicle (changeLog/createdLines.js). Pure data.
 */
/** @type {Readonly<Record<string, string>>} */
export const ROUTE_WORD = Object.freeze({ road: 'Road', river: 'River', port: 'Port', crossroads: 'Crossroads', isolated: 'Isolated', mountain_pass: 'Mountain pass' });
/** @type {Readonly<Record<string, string>>} */
export const THREAT_WORD = Object.freeze({ heartland: 'Safe heartland', frontier: 'Active frontier', plagued: 'Embattled region' });
/** @type {Readonly<Record<string, string>>} */
export const THEME_WORD = Object.freeze({ heroic: 'Heroic', grounded: 'Grounded', grim: 'Grim', custom: 'Custom' });
/** @type {Readonly<Record<string, string>>} */
export const TERRAIN_WORD = Object.freeze({ auto: 'From the trade route', plains: 'Farmland', forest: 'Forest', hills: 'Rolling hills', riverside: 'River valley', coastal: 'Coastal', mountain: 'Mountain', desert: 'Desert' });
/** @type {Readonly<Record<string, string>>} */
export const AGE_WORD = Object.freeze({ auto: 'Random', new: 'Newly founded' });
/** The typed years as the forge takes them: whole, from 0 to 5,000 (historyGenerator.js resolveSettlementAge). @param {unknown} v */
export function typedYears(v) {
  const years = Math.max(0, Math.min(5000, Math.floor(Number(v ?? 0)) || 0));
  return years === 0 ? AGE_WORD.new : `${years.toLocaleString('en-US')} ${years === 1 ? 'year' : 'years'}`;
}

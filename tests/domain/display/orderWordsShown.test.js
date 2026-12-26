/** orderWordsShown.test.js: nobody patrols where nobody keeps order (round 2 of the readings, who rules). */
import { crimeLineShown } from '../../../src/domain/display/crimeKindsShown.js';
import { expect, test } from 'vitest';
import { crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../../src/domain/display/defenseDisplay.js';
import { orderWordsShown } from '../../../src/domain/display/orderWordsShown.js';
import { somebodyPatrols } from '../../../src/domain/facts/patrols.js';

const SMUGGLING = 'Smugglers move contraband overland. They have their routes, and they know when the patrols pass. They get past the gates and walls by bribing officials, by hidden ways in, or when the shift changes.';
const place = (houses, over = {}) => ({ tier: 'town', stress: [], npcs: [], powerStructure: { factions: [] }, institutions: houses.map((name) => ({ name })), economicState: { safetyProfile: { crimeTypes: [{ type: 'Smuggling', desc: SMUGGLING }], ...over } } });

test('a watch, a garrison, a militia, a hired company or a charter hall walks the rounds; walls and a citadel do not', () => {
  for (const house of ['Town watch', 'Garrison', 'Citizen militia', 'Mercenary quarter', "Adventurers' charter hall"]) expect(somebodyPatrols(place([house])), house).toBe(true);
  expect(somebodyPatrols(place(['Town walls', 'Citadel', 'Courthouse']))).toBe(false);
  expect(somebodyPatrols({})).toBe(true); // a record without its institutions denies nothing
});
test('the lines on crime name no patrol and no shift where nobody walks', () => {
  expect(orderWordsShown(SMUGGLING, place(['Town watch', 'Town walls']))).toBe(SMUGGLING);
  expect(crimeKindsShown(place(['Town walls']), '')[0].said).toContain('They have their routes, and nobody patrols them. They get past the gates and walls by bribing officials, or by hidden ways in.');
});
test('walls alone are no local guard', () => {
  const guardEffectivenessDesc = 'The local guard maintains standard patrol coverage. That keeps the main ways in order, but it does not stop a patient thief.';
  expect(deriveGuardAssessment(place(['Town walls'], { guardEffectivenessDesc }), { audience: 'owner' })).toContain('There is no watch and nobody in charge of order');
  expect(deriveGuardAssessment(place(['Town walls', 'Courthouse'], { guardEffectivenessDesc }), { audience: 'owner' })).toContain('There is no watch, only a court.');
  expect(deriveGuardAssessment(place(['Town walls', 'Mercenary quarter'], { guardEffectivenessDesc }), { audience: 'owner' })).toContain('standard patrol coverage');
  expect(deriveSafetyLine(place(['Town walls'], { safetyDesc: 'It is safe here. Everyone comes in by the gates, where the guard sees them.' }), { audience: 'owner' })).not.toContain('guard sees');
});
test('a maker who writes of a local guard keeps the words, and the forge\'s own heads give way', () => {
  const said = (guardEffectivenessDesc, more = {}) => deriveGuardAssessment({ ...place(['Town walls'], { guardEffectivenessDesc }), ...more }, { audience: 'owner' });
  for (const own of ['The local guard is two old men and a dog.', 'Ask the local guard, and bring a coin.', 'The local guard drinks at the Red Boar.']) expect(said(own)).toContain(own);
  const head = 'You will see the local guard on the rounds most hours of the day; it catches the odd careless thief.';
  expect(said(head)).not.toContain('local guard');
  expect(said(head, { _userEdits: { 'economicState.safetyProfile.guardEffectivenessDesc': { original: 'x' } } })).toContain('local guard');
  for (const force of ['is well organized, and it works for the rulers\' purses and for whoever pays it.', 'exists on paper. Chronically underpaid and poorly equipped.', 'is disciplined but resource-constrained: motivated with inadequate equipment and irregular pay.', 'walks the usual rounds. That stops a pickpocket or a brawl.', 'is well paid, well equipped and patrols properly.', 'is well paid and well equipped, but walks only the rounds the occupiers allow.', 'still walks the rounds, but hunger is eroding the order it keeps.']) expect(said(`The local guard ${force}`), force).not.toContain('local guard');
});
test('goods that come by water pass no gate, and no shift changes where nobody patrols', () => {
  const said = (houses) => crimeLineShown('Smugglers land goods at night. They get past the gates and walls by bribing officials, by hidden ways in, or when the shift changes.', place(houses));
  expect(said(['Docks'])).toBe('Smugglers land goods at night. They get past the port officials with bribes.');
  expect(said(['Docks', 'Town watch'])).toContain('when the shift changes');
});

/** orderWordsShown.test.js: nobody patrols where nobody keeps order (round 2 of the readings, who rules). */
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

/**
 * lib/surveyorRefusal.js: what a refused Surveyor request PRINTS, for the chat, the Interview and the workshop
 * (lib/aiAnalyst.js, lib/interview.js, lib/surveyorWrite.js).
 *
 * The edge functions answer a refusal with a status and a body. This leaf turns the two into a person's sentence. It
 * decides no gate, plan, price or charge: it only names what the service already decided. Where the service sends a
 * sentence and no code, its exact sentence is the key; tests/lib/surveyorRefusal.test.js reads the functions' source
 * and reds when a key is no longer there.
 */

/** The person's plan has no Surveyor (row 1822). */
export const SURVEYOR_PLAN_SENTENCE = 'The Surveyor comes with Cartographer and Founder.';

/** What each function sends, with a 403 and no code, when has_surveyor_entitlement() is not true. */
export const PLAN_REFUSALS = Object.freeze([
  'The analyst is part of the Surveyor plan. You can still open the World Pulse and map panels \u2014 they read the same standings, factions, and rumors.',
  'The Interview is part of the Surveyor plan. You can still open the World Pulse and map panels \u2014 they read the same standings, factions, and rumors.',
  'Custom content authoring is part of the Surveyor plan. You can still add homebrew content by hand in the Compendium.',
  'Session interpretation is part of the Surveyor plan. You can still record events and party impacts by hand in the dossier and World Pulse.',
  'Autonomous advances are part of the Surveyor plan. You can still advance the world week by week from the campaign controls.',
  'AI construction is part of the Surveyor plan. You can still generate settlements by hand in the wizard.',
  'AI construction is part of the Surveyor plan. You can still compose realms by hand (Instant World).',
]);

/**
 * The sentence a refusal prints.
 * @param {{ error?: unknown }|null|undefined} body the refusal's body
 * @returns {string|null} null when the service sent nothing to say
 */
export function surveyorRefusalSentence(body) {
  const sent = typeof body?.error === 'string' ? body.error : '';
  if (PLAN_REFUSALS.includes(sent)) return SURVEYOR_PLAN_SENTENCE;
  return sent || null;
}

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

/** Any refusal this leaf does not know (row 1823); errors.aiUnavailable says the same. */
export const SURVEYOR_UNAVAILABLE_SENTENCE = 'The Surveyor is unavailable. Wait a while, then try again.';

/**
 * The signed-out notice's own words (components/SessionEvictedBanner.jsx), for a refusal of the session itself. This
 * prints them and does nothing else: who is signed out, and when, stays with the store. The test holds the two equal.
 */
export const SIGNED_OUT_SENTENCE = 'Signed out: your account signed in on another device. '
  + 'Unsaved work stays only while this page is open. '
  + 'To keep it, sign in here with your password, or open an emailed sign-in link in another tab; '
  + 'any other way reloads the page and loses it.';

/**
 * Sentences the service writes for a person about credits, limits and a declined request. No row rules on them and
 * they say what was or was not charged, so they print as they did. An exact list: anything else is a raw message.
 */
export const KEPT_SENTENCES = Object.freeze([
  'Insufficient credits',
  'Credit spend failed \u2014 no credits were charged.',
  "You have reached today's AI limit. Please try again tomorrow. No credits were charged.",
  'Too many AI requests from your network. Try again later.',
  'AI answers are unavailable. Try again later. No credits were charged.',
  'Your own provider key could not be read, so this request was not sent and nothing was charged. Your key is never swapped for ours. Try again.',
  'The analyst is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The Interview is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The content compiler is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The interpreter is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The autonomy composer is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The constructor is temporarily unavailable (daily capacity reached). No credits were charged.',
  'The analyst declined this request.',
  'The chronicler declined this request.',
  'The content compiler declined this request.',
  'The interpreter declined this request.',
  'The autonomy composer declined this request.',
  'The constructor declined this request.',
  'Analysis failed. Your credits were refunded.',
  'The Interview failed. Your credits were refunded.',
  'Compilation failed. Your credits were refunded.',
  'Interpretation failed. Your credits were refunded.',
  'Composition failed. Your credits were refunded.',
  'Construction failed. Your credits were refunded.',
]);

/**
 * The sentence a refusal prints; always one, never the service's raw code.
 * @param {number} status the HTTP status (401: the session; 413: the size)
 * @param {{ error?: unknown, refusalClass?: unknown }|null|undefined} body the refusal's body
 * @returns {string}
 */
export function surveyorRefusalSentence(status, body) {
  const sent = typeof body?.error === 'string' ? body.error : '';
  if (status === 401) return SIGNED_OUT_SENTENCE;
  if (status === 413) return 'That is too long to send at once. Shorten it, then try again.';
  if (sent === 'Account is not active') return 'This account is not active, so the Surveyor cannot be used.';
  if (PLAN_REFUSALS.includes(sent)) return SURVEYOR_PLAN_SENTENCE;
  // A refusal with a class carries a sentence the service wrote for it.
  if (sent && typeof body?.refusalClass === 'string') return sent;
  if (KEPT_SENTENCES.includes(sent)) return sent;
  return SURVEYOR_UNAVAILABLE_SENTENCE;
}

/** The raw refusal, for the console only. @param {string} slug @param {unknown} raw @param {unknown} [sent] */
export function warnRefusal(slug, raw, sent) {
  console.warn(`[${slug}] refused:`, raw, typeof sent === 'string' ? sent : '');
}

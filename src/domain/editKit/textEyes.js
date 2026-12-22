/**
 * domain/editKit/textEyes.js: THE EYES OF THE SINGLE TEXTS (QUILLS 1, (f)). A text that is no card has an eye of its own, by an
 * address that begins with `block:`; the kit draws, closes and opens it as a card's. Each row: the eye's address, the text's
 * place in the record. The ties between the powers have one eye for the section. Pure; a leaf.
 */

/** The eye of the ties between the powers: one for the section. */
export const POWER_TIES_EYE = 'block:power.ties';

/** Each eye with the path of what it holds back. */
export const TEXT_EYES = Object.freeze(/** @type {Record<string, readonly string[]>} */ ({
  'block:history.founding': ['history', 'founding'],
  'block:history.character': ['history', 'historicalCharacter'],
  'block:overview.arrival': ['arrivalScene'],
  'block:overview.origin': ['settlementReason'],
  'block:overview.pressure': ['pressureSentence'],
  'block:power.conflict': ['powerStructure', 'recentConflict'],
  [POWER_TIES_EYE]: ['powerStructure', 'factionRelationships'],
  'block:defense.guard': ['economicState', 'safetyProfile', 'guardEffectivenessDesc'],
  'block:defense.order': ['economicState', 'safetyProfile', 'safetyDesc'],
}));

/** Whether an address is a single text's eye. @param {unknown} address @returns {address is string} */
export const isTextEye = (address) => typeof address === 'string' && Object.hasOwn(TEXT_EYES, address);

/** Whether the record holds the text an eye is for. @param {unknown} record @param {string} address @returns {boolean} */
export function textEyeStands(record, address) {
  const v = TEXT_EYES[address]?.reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record);
  if (typeof v === 'string') return !!v.trim();
  return Array.isArray(v) ? v.length > 0 : !!v && typeof v === 'object' && Object.values(v).some((one) => typeof one === 'string' && !!one.trim());
}

/** Two texts that are the same sentence in many settlements: an eye on either closes those words at both places. */
const SAME_SENTENCE = Object.freeze(['block:overview.pressure', 'block:power.conflict']);
/**
 * The closed texts, and with them the other place of a sentence that stands in two (the server's twin takes out every line that repeats a
 * closed text: 259 :: `_closed_texts_cut`). @param {unknown} record before a text leaves it @param {readonly string[]} closed @returns {string[]} the places to add
 */
export function otherPlaceOf(record, closed) {
  const open = SAME_SENTENCE.filter((address) => !closed.includes(address));
  if (open.length !== 1) return [];
  const words = SAME_SENTENCE.map((address) => TEXT_EYES[address].reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record));
  return typeof words[0] === 'string' && !!words[0].trim() && typeof words[1] === 'string' && words[0].trim() === words[1].trim() ? open : [];
}

/** What each eye holds back leaves a copy of the record whole (the veil's own removers, display/galleryVeil.js). @type {Readonly<Record<string, (s: Record<string, any>) => void>>} */
export const TEXT_EYE_REMOVERS = Object.freeze(Object.fromEntries(Object.entries(TEXT_EYES).map(([address, path]) => [address, (/** @type {any} */ s) => {
  const home = path.slice(0, -1).reduce((/** @type {any} */ o, k) => (o && typeof o === 'object' ? o[k] : null), s);
  if (!home || typeof home !== 'object') return;
  const key = path[path.length - 1];
  // the founding's age is the settlement's own, which every share says: its texts leave and the number stays
  if (address === 'block:history.founding' && typeof home[key]?.age === 'number') home[key] = { age: home[key].age };
  else delete home[key];
}])));

/** Where the shared prose names a text by its `field` beside its own sentence: each eye, the block, the rungs. */
const NAMED_IN_PROSE = Object.freeze(/** @type {Record<string, readonly [string, readonly string[]]>} */ ({
  'block:defense.guard': ['defense:posture', ['posture', 'terrain', 'prize']],
  'block:defense.order': ['defense:state', ['publicOrder', 'firstSurvey']],
}));

/**
 * A closed text leaves the shared prose too (in place, on the veil's own copy). An account shipped before the recent conflict left it may
 * hold that sentence, so it leaves whole; a newer one stands and says that it holds none. @param {Record<string, any>} blocks @param {readonly string[]} closed
 */
export function dropClosedTexts(blocks, closed) {
  for (const eye of closed) {
    const [site, rungs] = NAMED_IN_PROSE[eye] || ['', []];
    for (const rung of rungs) if (blocks[site]?.[rung] && typeof blocks[site][rung] === 'object') delete blocks[site][rung].field;
  }
  if (!closed.includes('block:power.conflict')) return;
  const account = blocks['power:governance'];
  if (account && typeof account === 'object') { if (account.conflict === undefined) delete blocks['power:governance']; else account.conflict = false; }
  if (blocks['power:desk'] && typeof blocks['power:desk'] === 'object') delete blocks['power:desk'].stabilityLens;
}

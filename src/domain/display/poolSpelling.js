/**
 * domain/display/poolSpelling.js: A STORED LINE AS THE POOLS SPELL IT TODAY (the owner's word of 2026-12-23: every pool in British
 * spelling at its source). A settlement saved before holds the line in the spelling its table had then; whatever finds a line by its
 * words hands it through here first, so that the older line and today's are one key. FOR A LOOKUP ALONE, never for a print: the
 * page's own step is `townVoiceBritish.js`, which turns a word only inside a phrase of the settlement's tables.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/display/poolSpelling.test.js
 */
import { TOWN_VOICE_WORDS } from './townVoiceBritish.data.js';

/** The words the houses' and the services' lines held beside those of the settlement's own voice. @type {Readonly<Record<string, string>>} */
const HOUSE_WORDS = Object.freeze({
  traveler: 'traveller', theaters: 'theatres', armorers: 'armourers', jewelers: 'jewellers', fueled: 'fuelled', specialties: 'specialities',
  flavored: 'flavoured', offenses: 'offences', monopolise: 'monopolize', neutralise: 'neutralize', centralised: 'centralized', woolens: 'woollens',
});
const { draft: _byMeaning, ...VOICE } = TOWN_VOICE_WORDS; // a written draft stays: a draught is told by its meaning below
const WORDS = new Map(Object.entries({ ...VOICE, ...HOUSE_WORDS }));
const WORD = new RegExp(`\\b(?:${[...WORDS.keys()].join('|')})\\b`, 'gi');
/** A floor's storey, a beast's draught and a hull's. @type {ReadonlyArray<readonly [RegExp, string]>} */
const BY_MEANING = Object.freeze([
  [/\b(multi)-story\b/gi, '$1-storey'],
  [/\b(d)raft (?=horses|animals|oxen|beasts|camels|work\b)/gi, '$1raught '],
  [/\b(shallow|in the|riding and) draft\b/gi, '$1 draught'],
]);

/** @param {string} line @returns {string} the line in the pools' spelling; one that holds no older word comes back as it is */
export function asThePoolsSpell(line) {
  if (typeof line !== 'string' || !line) return line;
  let out = line.replace(WORD, (w) => {
    const is = /** @type {string} */ (WORDS.get(w.toLowerCase()));
    return w.length > 1 && w === w.toUpperCase() ? is.toUpperCase() : w[0] === w[0].toUpperCase() ? is[0].toUpperCase() + is.slice(1) : is;
  });
  if (/story|draft/i.test(out)) for (const [re, to] of BY_MEANING) out = out.replace(re, to);
  return out;
}

/**
 * dossierSearchMatch.js - HOW A TYPED WORD STANDS IN A THING, and what a typed question asks for (the lane SEARCH WORDS of
 * 2026-12-25). The one matcher of the dossier's search (dossierSearch.js), apart from the enumeration, which only lists.
 *
 * INSIDE A WORD (S3). A typed word counts from the START of a word: "gem" does not find "judgement". In a NAME alone it may
 * also stand at a compound's END: "smith" finds Blacksmith; there the word before it must be a word's length and the typed
 * word four letters or more, and the ends that are no compound (transport, forest) are listed (`NO_COMPOUND`). A word is read
 * in its singular and its plural alike, and with or without the mark of a possessive ("thieves guild").
 *
 * THE ORDER (S5), best first; a plot hook is held under the party it is about by the ranking (dossierSearch.js):
 *   5000          the whole name, letter for letter (MATCH.EXACT, the one score that opens a card as a link does)
 *   4900          the whole name, in the other number or without its "the"
 *   4600          a person's whole office, title or role
 *   4000          the beginning of the name of a person, a house, a power or a neighbour, as whole words
 *   3500          the last word of an office ("captain" in "watch captain")
 *   3100          the word for the thing itself, where a question asks for it ("hear any rumours")
 *   3000          a whole word of such a name
 *   2950          a whole word of any other thing's name
 *   2900          a whole word of an office, or of the kind a page prints for a thing
 *   2600          the word for the thing itself ("rumour", "tradition")
 *   2500 down     an own word of the table in a name, an office or a kind, in the order its row lists them
 *   2300          a word of a past event's name, 1900 of a plot hook's heading, 1500 down an own word there (they only mention a thing)
 *   2200          the beginning of a word of a name, 2050 the beginning of a word of an office
 *   2150          a compound's end in the name of a house, a service, a power or a good ("smith" in Blacksmith)
 *   1050          a whole word of what a tie says of two people
 *   1000 and 900  a whole word of the text, and the beginning of one (not of a word of the table, which is typed whole)
 *   800 down      an own word of the table in what a tie says of two people, 500 down in any other text
 *
 * Pure. Read by the search's lazy chunk alone, never by first paint.
 *
 * @enforced-by tests/domain/dossier/dossierSearchMatch.test.js
 */
import { searchLetters } from '../../lib/searchLetters.js';

/** Match tiers, best first. The steps between them are listed in the head of this file. */
export const MATCH = Object.freeze({ EXACT: 5000, PREFIX: 4000, WORD: 3000, NAME: 2000, TEXT: 1000, NONE: 0 });

/** The steps between the tiers; `EACH_PLACE`: what an own word loses for each place it stands behind the first of its row; `ASKED_MORE`: what the table's
 *  answer gains where a question left the word alone. */
export const STEP = Object.freeze({
  SEAT: 6000, NUMBER: 4900, OFFICE: 4600, OFFICE_END: 3500, ASKED: 3100, OTHER_NAME: 2950, KIND: 2900, NOUN: 2600, OWN: 2500,
  PART: 2200, END: 2150, OFFICE_PART: 2050, OWN_MENTION: 1500, TEXT_PART: 900, TIE_SAID: 1050, TIE_TEXT: 800, OWN_TEXT: 500, EACH_PLACE: 4, ASKED_MORE: 500,
});

/**
 * The one fold both sides of a match pass through: case, accents and runs of space.
 * @param {unknown} value
 * @returns {string}
 */
export function foldSearchText(value) {
  const text = typeof value === 'string' ? value : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
  return searchLetters(text.normalize('NFKC'))
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u2019/g, "'") // a printed name's curled mark and the typed one are one (row 336)
    .replace(/\s*&\s*/g, ' and ') // the site writes "and"; a stored or a typed "&" is the same word
    .replace(/\s+/g, ' ')
    .trim();
}

/** @param {string} s @returns {string} */
export function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Words that end in "s" and are no plural, or whose singular is another word. */
const NOT_PLURAL = new Set(['news', 'works', 'officials', 'supplies', 'alms', 'arms', 'goods', 'customs', 'always', 'perhaps', 'series', 'species', 'chess', 'gas', 'has', 'was',
  'his', 'its', 'yes', 'this', 'thus', 'plus', 'us', 'is', 'as', 'whos', 'baths', 'glass', 'process', 'christmas', 'canvas', 'atlas', 'lens', 'physics', 'politics']);
/** Plurals of their own, each `[one, many]`. */
const OWN_PLURALS = /** @type {ReadonlyArray<[string, string]>} */ (Object.freeze([
  ['man', 'men'], ['woman', 'women'], ['wife', 'wives'], ['thief', 'thieves'], ['knife', 'knives'], ['loaf', 'loaves'], ['wolf', 'wolves'],
  ['calf', 'calves'], ['life', 'lives'], ['leaf', 'leaves'], ['child', 'children'], ['mouse', 'mice'], ['goose', 'geese'], ['tooth', 'teeth'],
  ['foot', 'feet'], ['ox', 'oxen'], ['axe', 'axes'], ['elf', 'elves'], ['dwarf', 'dwarves'], ['person', 'people'],
]));
const TO_ONE = new Map(OWN_PLURALS.map(([one, many]) => [many, one]));
const TO_MANY = new Map(OWN_PLURALS);

/** A word in the singular (the word itself where it is no plural). @param {string} w @returns {string} */
export function singularOf(w) {
  if (TO_ONE.has(w)) return /** @type {string} */ (TO_ONE.get(w));
  if (/[a-z]{2,}men$/.test(w)) return `${w.slice(0, -3)}man`;
  if (w.length < 4 || !w.endsWith('s') || NOT_PLURAL.has(w) || /(ss|us|is)$/.test(w)) return w;
  if (/[^aeiou]ies$/.test(w) && w.length > 4) return `${w.slice(0, -3)}y`;
  if (/(ss|sh|ch|x|zz)es$/.test(w)) return w.slice(0, -2);
  return w.slice(0, -1);
}
/** A singular word in the plural. @param {string} w @returns {string} */
export function pluralOf(w) {
  if (TO_MANY.has(w)) return /** @type {string} */ (TO_MANY.get(w));
  if (/[a-z]{2,}man$/.test(w) && !/(human|german|roman|ottoman|talisman)$/.test(w)) return `${w.slice(0, -3)}men`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
  if (/(s|sh|ch|x|z)$/.test(w)) return `${w}es`;
  return `${w}s`;
}

/** The forms a typed word stands for, the longest first: itself, in the singular and in the plural. @param {string} word @returns {string[]} */
function formsOf(word) {
  const bare = word.replace(/'s?$/, '');
  if (!/^[a-z0-9]{2,}$/.test(bare)) return [word];
  if (bare.length < 3 || NOT_PLURAL.has(bare)) return [bare];
  const one = singularOf(bare);
  if (one === 'work') return [bare]; // "looking for work" asks for no works: a salt works is a place, and "work" stays its beginning
  return [...new Set([bare, one, pluralOf(one)])].sort((a, b) => b.length - a.length);
}
/** A typed word as a pattern: in both numbers, with a possessive mark or without. @param {string} word @returns {string} */
function wordPattern(word) {
  const forms = formsOf(word);
  return `(?:${forms.map(escapeRegExp).join('|')})${/[a-z0-9]$/.test(forms[0]) ? "(?:'s?)?" : ''}`;
}
/** The letters all the forms of a word begin with: a string without them holds none of the forms, so no pattern is asked. @param {string} word @returns {string} */
function stemOf(word) {
  const [first, ...rest] = [...formsOf(word), word];
  let n = first.length;
  for (const f of rest) while (!f.startsWith(first.slice(0, n))) n -= 1;
  return first.slice(0, n);
}

/**
 * Words that stand at the end of longer words and are no part of a compound there ("rest" in "forest", "stable" in
 * "constable", "city" in "scarcity"), found by walking every name the catalogue and forty-eight born settlements print.
 */
const NO_COMPOUND = new Set([
  'able', 'acted', 'acts', 'adel', 'aged', 'ages', 'ally', 'anger', 'bride', 'hide', 'ride', 'seer', 'silo', 'wife',
  'arch', 'city', 'corn', 'count', 'cultural', 'cure', 'dance', 'dies', 'ease', 'edge', 'ended', 'enters', 'entry',
  'former', 'grim', 'gate', 'guard', 'iron', 'late', 'lies', 'line', 'lion', 'list', 'lock', 'love', 'lower', 'mage',
  'marking', 'mist', 'ness', 'node', 'older', 'ones', 'order', 'oven', 'pact', 'patch', 'pest', 'planar', 'pose',
  'position', 'press', 'racks', 'rage', 'rate', 'ration', 'rent', 'rest', 'ritual', 'rope', 'round', 'ruin', 'ruins',
  'sage', 'sale', 'sell', 'served', 'sent', 'shed', 'sight', 'site', 'sits', 'stable', 'stall', 'story', 'structure',
  'sure', 'table', 'tack', 'tale', 'hold', 'side', 'hard', 'part', 'fall', 'owed', 'band', 'use', 'axe', 'wide',
  'image', 'form', 'born', 'borne', 'air', 'soon', 'break', 'house', 'ground', 'tend', 'tent', 'test', 'then', 'ties',
  'tile', 'tiles', 'time', 'trial', 'used', 'using', 'vent', 'very', 'vice', 'vine', 'vision', 'visions', 'ward',
  'well', 'wine', 'work',
]);
/** Two ends that make a compound after these beginnings alone: an airship is a ship and a stewardship is none. */
const COMPOUND_AFTER = Object.freeze(/** @type {Record<string, string>} */ ({ ship: 'air|sky|war|flag|long|sail', port: 'sea|sky|air|new|river|free' }));

/** @typedef {{ q: string, stem: string, whole: RegExp, begin: RegExp, only: RegExp, end: RegExp, part: RegExp, tail: RegExp | null }} Pattern */
/** @type {Map<string, Pattern>} the patterns of the words typed or listed, each made once */
const patterns = new Map();

/** The patterns of one folded query or own word. @param {string} q @returns {Pattern} */
export function patternOf(q) {
  const held = patterns.get(q);
  if (held) return held;
  if (patterns.size > 6000) patterns.clear();
  const words = q.split(' ').slice(0, 40); // no question is longer, and a pattern of thousands of words is none
  const whole = words.map(wordPattern).join('[ -]');
  const typed = [...words.slice(0, -1).map(wordPattern), escapeRegExp(words[words.length - 1])].join('[ -]');
  // the word itself, in the singular, has four letters or more: "tans" is "tan", which ends no compound ("charlatan")
  const single = words.length === 1 && /^[a-z]{4,}$/.test(q) && !/^[a-z]{1,4}ings?$/.test(q) && singularOf(q).length > 3 && !NO_COMPOUND.has(q) && !NO_COMPOUND.has(singularOf(q));
  const made = {
    q,
    stem: stemOf(words[0]),
    whole: new RegExp(`(?:^|[^a-z0-9])${whole}(?![a-z0-9])`),
    begin: new RegExp(`^(?:the )?${whole}(?![a-z0-9])`),
    only: new RegExp(`^(?:the )?${whole}$`),
    end: new RegExp(`(?:^|[^a-z0-9])${whole}$`),
    part: new RegExp(`(?:^|[^a-z0-9])${typed}`),
    tail: single ? new RegExp(`(?:${COMPOUND_AFTER[singularOf(q)] || '[a-z]{3,}'})${whole}(?![a-z0-9])`) : null,
  };
  patterns.set(q, made);
  return made;
}

/** The families named by a person or a place, whose names are no compounds: "rats" is no Balderat. */
const PEOPLES_NAMES = new Set(['npc', 'tie', 'conflict', 'neighbour', 'hook']);
/** The types whose name is a proper name: a person, a house, a power, a place. */
const NAMED_TYPES = new Set(['npc', 'institution', 'faction', 'neighbour']);

/**
 * THE WORD FOR THE THING ITSELF, one for each family, so "rumours" finds the rumours and "traditions" the traditions. A
 * word of the family alone, the same for every thing of it: it can say nothing about any one of them.
 */
export const FAMILY_NOUNS = Object.freeze(/** @type {Record<string, ReadonlyArray<string>>} */ ({
  npc: ['NPC'], institution: ['Institution'], service: ['Service'], faction: ['Power'], neighbour: ['Neighbour'], tie: ['Relationship'],
  conflict: ['Conflict'], event: ['History'], tension: ['Tension'], tradition: ['Tradition'], hook: ['Plot hook'], resource: ['Resource'],
  rumour: ['Rumour'], good: ['Trade'], force: ['Defence'], crisis: ['Crisis'], seat: ['Government'],
}));

/** Every one of those words, folded. */
const NOUNS = new Set(Object.values(FAMILY_NOUNS).flat().map(foldSearchText));

/** @typedef {{ names: string[], kinds: string[], nouns: string[], label: string, text: string }} FoldedObject  `label`: its names, kinds and nouns in one string */
/** @type {WeakMap<object, FoldedObject>} each found object's words, folded once for all the queries over it */
const foldedObjects = new WeakMap();
/** What stands between two strings of one thing: no query holds it, so no phrase runs over two of them. */
const APART = ' \u0001 ';

/** @param {{ type?: string, names: string[], text: string[], kinds?: string[] }} object @returns {FoldedObject} */
export function foldedOf(object) {
  const held = foldedObjects.get(object);
  if (held) return held;
  const names = object.names.map(foldSearchText).filter(Boolean);
  const kinds = [...new Set((object.kinds || []).flatMap((k) => { const f = foldSearchText(k); return f.includes('/') ? [f, ...f.split('/').map((s) => s.trim())] : [f]; }).filter(Boolean))];
  const nouns = (FAMILY_NOUNS[String(object.type)] || []).map(foldSearchText);
  const made = { names, kinds, nouns, label: [...names, ...kinds, ...nouns].join(APART), text: object.text.map(foldSearchText).filter(Boolean).join(APART) };
  foldedObjects.set(object, made);
  return made;
}

/** Every folded word a thing holds, in one string. @param {Parameters<typeof foldedOf>[0]} object @returns {string} */
export function wordsHeldBy(object) {
  const { label, text } = foldedOf(object);
  return label + APART + text;
}

/** What only MENTIONS a thing though the word stands in its heading (S5): the past, and a plot hook. At most this, but for the whole heading typed. */
const MENTIONS = Object.freeze(/** @type {Record<string, number>} */ ({ event: 2300, hook: 1900 }));

/**
 * How well one object answers a folded query, by the steps of the head of this file (the table's own words apart).
 * @param {{ type?: string, names: string[], text: string[], kinds?: string[] }} object
 * @param {string} q  an already-folded query
 * @returns {number}
 */
export function matchScore(object, q) {
  if (!q) return MATCH.NONE;
  const p = patternOf(q);
  const f = foldedOf(object);
  const labelled = f.label.includes(p.stem);
  const inText = () => (!f.text.includes(p.stem) ? MATCH.NONE : p.whole.test(f.text) ? (object.type === 'tie' ? STEP.TIE_SAID : MATCH.TEXT) : p.part.test(f.text) ? STEP.TEXT_PART : MATCH.NONE);
  if (!labelled) return inText();
  const party = !object.type || NAMED_TYPES.has(object.type);
  const bounded = MENTIONS[object.type || ''];
  let best = /** @type {number} */ (MATCH.NONE);
  for (const n of f.names) {
    if (n === q) return MATCH.EXACT;
    if (p.only.test(n) && !(bounded && !q.includes(' '))) best = Math.max(best, STEP.NUMBER); // "siege" is no name typed for "The Siege" of the past
    else if (p.begin.test(n)) best = Math.max(best, party ? MATCH.PREFIX : STEP.OTHER_NAME);
    else if (p.whole.test(n)) best = Math.max(best, party ? MATCH.WORD : STEP.OTHER_NAME);
    else if (best < STEP.PART && p.part.test(n)) best = STEP.PART;
    else if (best < STEP.END && p.tail && !PEOPLES_NAMES.has(object.type || '') && p.tail.test(n)) best = STEP.END;
  }
  if (best < STEP.OFFICE) {
    const person = object.type === 'npc';
    for (const k of f.kinds) {
      if (p.whole.test(k)) best = Math.max(best, person && p.only.test(k) ? STEP.OFFICE : person && p.end.test(k) ? STEP.OFFICE_END : STEP.KIND);
      else if (best < STEP.OFFICE_PART && p.part.test(k)) best = STEP.OFFICE_PART;
    }
  }
  if (bounded && best > bounded && best < STEP.NUMBER) best = bounded;
  if (best < STEP.NOUN && f.nouns.some((n) => p.only.test(n))) best = STEP.NOUN;
  return best > MATCH.NONE ? best : inText();
}

/**
 * Whether an own word stands in one folded string, as WHOLE WORDS only (either number), never inside a longer word: the
 * whole string (MATCH.EXACT), its beginning (MATCH.PREFIX), a word of it (MATCH.WORD), or not at all (MATCH.NONE).
 * @param {string} s  a folded string @param {string} w  a folded own word @returns {number}
 */
export function wholeWordsTier(s, w) {
  if (!s || !w) return MATCH.NONE;
  const p = patternOf(w);
  if (!p.whole.test(s)) return MATCH.NONE;
  if (new RegExp(`^${p.only.source.slice(1).replace('(?:the )?', '')}`).test(s)) return MATCH.EXACT;
  return new RegExp(`^${p.begin.source.slice(1).replace('(?:the )?', '')}`).test(s) ? MATCH.PREFIX : MATCH.WORD;
}

/**
 * The score of a thing found by an own word of the table: in a name, an office, a kind or the word for the thing itself, by
 * the place of the own word in its row (the row lists the best answer first); else in the text. Never MATCH.EXACT, so a
 * thing found this way never opens as a typed name does.
 * @param {{ type?: string, names: string[], text: string[], kinds?: string[] }} object
 * @param {OwnWords} own @returns {number}
 */
export function ownWordScore(object, own) {
  const f = foldedOf(object);
  // the word for the family itself ("Plot hook", "History") names the things of that family, and is no word of another's kind
  const at = own.patterns.findIndex((p) => f.label.includes(p.stem) && (NOUNS.has(p.q) ? f.nouns.includes(p.q) : p.whole.test(f.label)));
  if (at >= 0) {
    if (NOUNS.has(own.patterns[at].q)) return STEP.OWN - Math.min(at, 90) * STEP.EACH_PLACE;
    // a rite's own name only mentions what it is called after ("The Elder Procession" is no elder); its act and its element say what it is
    const mentions = MENTIONS[object.type || ''] || (object.type === 'tradition' && ![...f.kinds, ...f.nouns].some((k) => own.patterns[at].whole.test(k)));
    return (mentions ? STEP.OWN_MENTION : STEP.OWN) - Math.min(at, 90) * STEP.EACH_PLACE;
  }
  const said = own.patterns.findIndex((p) => f.text.includes(p.stem) && p.whole.test(f.text));
  return said >= 0 ? (object.type === 'tie' ? STEP.TIE_TEXT : STEP.OWN_TEXT) - Math.min(said, 90) * STEP.EACH_PLACE : MATCH.NONE;
}

/** @typedef {{ patterns: Pattern[] }} OwnWords  a list of folded own words as patterns, the best answer first */
/** @param {string[]} words folded own words, the best answer first @returns {OwnWords} */
export function ownWordsOf(words) {
  return { patterns: words.map(patternOf) };
}

// -- WHAT A QUESTION ASKS FOR ------------------------------------------------------------------------------------------

/** The words of a question that name nothing. */
const QUESTION_WORDS = new Set(('who whos whom whose what whats where wheres when why how which is are was were be do does did can could may might will would '
  + 'should shall i im we you he she it they them me us our my your their his him her a an the of in on at to for from by with and or if so there '
  + 'theres this that these those any some all anyone anybody anything someone somebody something one ones about has have had got please tell').split(' '));
/** The words that open a question: with one of them, the asking verbs and the places below name nothing either. */
const OPENING_WORDS = new Set('who whos whom whose what whats where wheres when why how which can could any anyone anybody someone somebody is are does do i we there theres'.split(' '));
/** What a person does with the thing asked for, and the words about the place itself. */
const ASKING_WORDS = new Set(('buy buying sell sells selling sold hire hiring find finding get getting need want see meet visit talk speak ask go going look looking hear hears heard call send learn remove report cast rent keep keeps '
  + 'come comes came coming charge head leader make makes making made run runs lead leads own owns work works live lives give gives offer offers know knows here now around nearby near nearest closest best good cheap '
  + 'cheapest local town towns city village settlement place hamlet').split(' '));
/** The verbs and the places that name nothing beside the thing they stand with, question or no question ("sell armour", "town guard"). */
const BESIDE_WORDS = new Set(('buy buying sell selling hire hiring find finding get rent need want visit see hear look looking call send learn remove report cast head leader charge '
  + 'nearest closest best good cheap cheapest local town towns city village settlement place somewhere').split(' '));

/** @param {string} q @returns {string[]} the words of a folded query, their marks taken off */
export function wordsOfQuery(q) {
  return q.split(' ').map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')).filter(Boolean);
}

/** The words of a question without its small ones, or all of them where there is nothing else. @param {string[]} words @returns {string[]} */
export function namedWords(words) {
  const named = words.filter((w) => !QUESTION_WORDS.has(w.replace(/'/g, '')));
  return named.length ? named : words;
}

/**
 * THE READINGS OF A QUERY, the closest first: as it is typed; without the words of a question that name nothing; without the
 * asking verb; and last its words one by one, each of which a thing must hold. The ranking takes the next reading only where
 * the ones before found no thing by its name, its office or its kind.
 * @param {string} q  a folded query
 * @param {ReadonlySet<string>} [placeWords]  the words of the settlement's own name, which name nothing in a question about it
 * @returns {{ asked: boolean, phrases: string[], words: string[] }}
 */
export function readingsOf(q, placeWords = new Set()) {
  const typed = wordsOfQuery(q);
  const plain = (/** @type {string} */ w) => w.replace(/'/g, '');
  const asked = typed.some((w) => OPENING_WORDS.has(plain(w)));
  const named = typed.filter((w) => !QUESTION_WORDS.has(plain(w)));
  const bare = named.filter((w) => !(asked ? ASKING_WORDS.has(w) || placeWords.has(w) : BESIDE_WORDS.has(w)));
  const phrases = [q, named.join(' '), bare.join(' ')].filter((s, i, all) => s.length > 1 && all.indexOf(s) === i);
  return { asked, phrases, words: bare.length > 1 ? bare : named.length > 1 ? named : [] };
}

/** The forms a typed verb is looked up by in the table: "gambling" and "gambled" are "gamble". @param {string} w @returns {string[]} */
export function stemsOf(w) {
  const m = /^([a-z]{3,}?)(?:ing|ed)$/.exec(w);
  if (!m) return [];
  const s = m[1];
  return [s, `${s}e`, ...(/([b-df-hj-np-tv-z])\1$/.test(s) ? [s.slice(0, -1)] : []), ...(s.endsWith('i') ? [`${s.slice(0, -1)}y`] : [])];
}

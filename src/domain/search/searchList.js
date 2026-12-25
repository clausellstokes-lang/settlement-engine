/**
 * domain/search/searchList.js: ONE LIST ASKED ONE QUESTION, the same way in every search of the site but the dossier's own (SEARCH IDEAS,
 * 2026-12-25; the owner: "the site searches should also consider not just exact matching text but related text or ideas as well sorted
 * appropriately by relevance"). The site's page, the Compendium, Create, the adding pages and the Library each hand their own things to
 * `makeSearchList` and ask it with `askSearchList`; the Gallery, whose things stand in the database, takes its words from here too.
 *
 * WHAT IS ONE FOR ALL. The matcher and its steps, the plurals, the small words of a question (dossier/dossierSearchMatch.js), the table of
 * common words and the spellings (searchTable.js), the slips of the finger (searchSlips.js) and the themes (searchIdeas.js).
 *
 * THE ORDER, best first: the very name (5000); a whole word of the name; another word for the same thing, or the beginning of a word still
 * being typed; a word of its text; and after all of them what only BELONGS to what was asked, which stands in `related` and never in
 * `direct`: an idea never stands before a direct answer. A hand-written answer of the site (`led`) is one more name of the thing.
 *
 * A WORD NOTHING KNOWS is first read as the nearest words that exist; if none does, it is left out of a longer question.
 *
 * A HELD THING (searchTable.js :: heldBack; the thing's own `held`) is found by its own name alone, as it was typed (`calledAs`): by no
 * table, no idea, no text, no slip of the finger and no word of its family. A reader's own settlement (`own`) is found by its name too, but by
 * a part of it and with a slip as well (`nearName`).
 *
 * A SMALL WORD BEFORE A NAME ("the calamity", "my religion") is taken off first: with it and without it the same is asked. A question that
 * holds a word nobody means as a slip (searchUnread.js) finds its own letters and nothing else.
 *
 * Pure. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchList.test.js
 */
import { MATCH, STEP, foldSearchText, foldedOf, matchScore, namedWords, ownWordScore, readingsOf, singularOf, stemsOf, wordsOfQuery } from '../dossier/dossierSearchMatch.js';
import { firstWordFor, heldBack, knownWords, listWordsFor, namesHeld, searchQueryTwins, unitOf as tableUnit, unitScore } from './searchTable.js';
import { ideasFor, ideaWords, isOfUse, rootOf, themesPending, themesVersion } from './searchIdeas.js';
import { nearestWords, slips, vocabularyOf } from './searchSlips.js';
import { isUnread } from './searchUnread.js';

/** How many related things stand in one group. */
export const RELATED_SHOWN = 5;
/** What the site's own words are worth: the very phrase, a phrase that holds all of the question that tells anything, a phrase within a longer question, a phrase still being typed. */
export const LED = Object.freeze({ PHRASE: 4950, TELLING: 4200, WITHIN: 3300, TYPED: 2100 });
/** What less belongs to a question than this is not shown for it: fewer rows, each of which a reader can see the reason of. */
const LEAST = 0.3;
/** The same for what two of its words lead to. */
const LEAST_OF_TWO = 0.2;
/** With more direct answers than this a reader has what was asked for, and nothing is offered beside it. */
const ENOUGH = 3;
/** Up to how large a part of a list may be called one name for an idea to lead to them by it (and eight always may). */
const SHARED = 0.2;
/** The highest score of a thing that is only related. */
const RELATED = 400;
/** The words of a question that say nothing of what is looked for, beside those of dossierSearchMatch.js: left aside while another word stands. */
const FILLER = new Set(('really very just too also not no more less much many lot lots every each other others another else then than into onto over under up down out off after before while during who like '
  + 'party parties players player heroes hero character characters pc pcs gm dm group campaign session game thing things stuff kind kinds sort type types way ways bit little new old big small nice cool good bad great '
  + 'brewing being been am im ive id dont doesnt didnt isnt arent wont cant want wants wanted wanting needs needed needing should must let lets make made use using used add adding put give given full with without near between through against because only own '
  + 'nobody everybody everyone somebody anything everything nothing nowhere everywhere anywhere away here most whole half real actually go goes going went gone come coming back get gets got happen happens happened happening know knows known look looks feel feels feeling '
  + 'seem seems still never always ever again far close long high two three first last same such around across along beside toward today tonight day week year time times next right wrong true away even maybe quite pretty say says said tell told think thought try trying '
  + 'keep keeps kept take takes taken took bring brings brought start starts started stop stops turn turns turned set sets show shows see seen find found call called live lives living work works working run runs running change changes affect affects become becomes '
  + 'difference different better best worst able folk people person someone man men woman women fantasy rpg idea ideas story feature vs versus compared compare').split(' '));
/** The words for a settlement itself: beside another word they only say where. */
const PLACE = new Set('town towns village villages city cities settlement settlements place places somewhere'.split(' '));

/**
 * @typedef {Object} ListThing  one thing a list can find
 * @property {string[]} names    what it is called: as printed first, then as stored and as it was called before
 * @property {string[]} [kinds]  what it is, whole: its kind, its size, its crisis
 * @property {string[]} [text]   what is said of it
 * @property {string[]} [holds]  what it holds, whole, that a theme may name: a power of a settlement, its crisis (never its size or its trade route: too many share them)
 * @property {string[]} [near]   what belongs to it and is not said of it: a good for the house that makes it
 * @property {ReadonlyArray<{ words: ReadonlyArray<string>, at: number }>} [led]  the site's own words that lead to it, `at` its place in their row
 * @property {string} [type]     'institution', 'service', 'good' where the held rows may name it
 * @property {boolean} [scale]  a level of a scale ("Stable"), found by its very word
 * @property {string[]} [said]   what is said of it that much of its list shares: found by the very words, by nothing else
 * @property {boolean} [held]    found by its own name alone
 * @property {boolean} [own]     a reader's own thing: found by its name alone, by a part of it, and with a slip
 * @property {boolean} [world]   a thing of the world, on a list that holds the site's pages too: called by a single word, it stands before a page that word only leads to
 * @property {string} [key]      an address the themes may name it by
 * @property {unknown} [raw]     what the caller asked for
 * @typedef {{ thing: ListThing, score: number }} ListHit
 * @typedef {{ things: ListThing[], byName: Map<string, ListThing[]>, vocabulary: ReturnType<typeof vocabularyOf> }} SearchList
 */

/** A phrase as the lists ask it: by the dossier's table, and by the words for what only the lists hold. @param {string} phrase @param {boolean} [asked] */
const unitOf = (phrase, asked = false) => tableUnit(phrase, [phrase, phrase.replace(/'/g, '').replace(/\b(?:the|a|an|my|our|your|this) /g, '')].filter((p, i, all) => all.indexOf(p) === i).flatMap(listWordsFor), asked);
const plainKey = (/** @type {string} */ s) => foldSearchText(s).replace(/'/g, '');

/** @type {ReturnType<typeof vocabularyOf> | null} the words of the table and of the themes, read once for every list */
let shared = null;
let sharedAt = -1;
function sharedWords() {
  if (!shared || sharedAt !== themesVersion()) { sharedAt = themesVersion(); shared = vocabularyOf([...knownWords(), ...ideaWords()]); }
  return shared;
}

/** A list's thing as the table and the matcher read it. @param {ListThing} t */
const asThing = (t) => /** @type {import('./searchTable.js').SearchThing} */ (/** @type {unknown} */ (t));

/** @param {ReadonlyArray<ListThing>} given @returns {SearchList} */
export function makeSearchList(given) {
  const things = given.map((t) => ({ ...t, names: t.names.filter(Boolean), kinds: (t.kinds || []).filter(Boolean), text: (t.text || []).filter(Boolean), held: Boolean(t.held) || heldBack(asThing(t)) }));
  /** @type {Map<string, ListThing[]>} */
  const byName = new Map();
  const words = new Set();
  for (const t of things) {
    for (const n of new Set([...t.names, ...(t.holds || []), ...(t.key ? [t.key] : [])].map(plainKey))) {
      if (byName.has(n)) /** @type {ListThing[]} */ (byName.get(n)).push(t); else byName.set(n, [t]);
    }
    const f = foldedOf(asThing(t));
    for (const w of `${f.label} ${f.text}`.split(/[^a-z0-9]+/)) if (w.length > 1) words.add(w);
    for (const p of t.led || []) for (const w of p.words) words.add(w);
  }
  /** @type {ReturnType<typeof vocabularyOf> | null} */
  let vocabulary = null;
  let at = -1;
  return { things, byName, get vocabulary() { if (!vocabulary || at !== themesVersion()) { at = themesVersion(); vocabulary = vocabularyOf(words, sharedWords()); } return vocabulary; } };
}

/** The words asked, folded, with every sign but the apostrophe read as a space. @param {unknown} query @returns {string[]} */
export const wordsAsked = (query) => wordsOfQuery(foldSearchText(typeof query === 'string' ? query.slice(0, LONGEST) : query).replace(/[^\p{L}\p{N}']+/gu, ' ')).slice(0, 24);
/** How much of a text is read: a page pasted into the field is asked by its beginning. */
const LONGEST = 400;
/** Whether enough is typed for an answer: from the second letter on. @param {unknown} query */
export const isListAsked = (query) => tokensOf(typeof query === 'string' ? query.slice(0, LONGEST) : query).join('').length >= 2;

/** The words of a text in whatever letters they are written, the marks inside them left out. @param {unknown} text @returns {string[]} */
const tokensOf = (text) => foldSearchText(text).replace(/['\u2019]/g, '').match(/[\p{L}\p{N}]+/gu) || [];
/** @type {WeakMap<object, { typed: string, words: string[] }[]>} */
const nameTokens = new WeakMap();
/**
 * How a thing's own name answers what was typed, letter for letter: the whole name, the words of it that stand together, the last of them
 * perhaps still being typed. In any script, and with no slip forgiven.
 * @param {ListThing} t @param {string[]} typed @param {boolean} whole whether the last word is one that exists, and so begins no other
 */
function calledAs(t, typed, whole) {
  let of = nameTokens.get(t);
  if (!of) { of = t.names.map((n) => ({ typed: tokensOf(n).join(' '), words: tokensOf(n).map(singularOf) })); nameTokens.set(t, of); }
  const asked = typed.map(singularOf);
  const last = typed.length - 1;
  const very = typed.join(' ');
  let best = 0;
  for (const { typed: called, words: name } of of) {
    if (very && called === very) return MATCH.EXACT;
    for (let at = 0; asked.length && at + asked.length <= name.length; at += 1) {
      if (!asked.every((w, i) => name[at + i] === w || (i === last && !whole && name[at + i].startsWith(typed[last])))) continue;
      best = Math.max(best, at === 0 ? MATCH.PREFIX : MATCH.WORD);
    }
  }
  return best;
}

/** The words without the small one a name is written after, where another follows. @param {string[]} words @returns {string[]} */
const withoutSmall = (words) => (words.length > 1 && SMALL.has(words[0]) ? withoutSmall(words.slice(1)) : words);
const SMALL = new Set(['the', 'a', 'an', 'my', 'our', 'your', 'this']);
/** @param {string[]} line @param {string[]} asked whether the words stand in it together, letter for letter */
const holdsWords = (line, asked) => line.some((_, at) => asked.every((w, i) => line[at + i] === w));

/**
 * How a reader's own name answers: each word asked is one of its words, a part of one, or one with a slip in it; a name of two words may be
 * written as one, and one as two. @param {ListThing} t @param {string[]} asked @returns {number}
 */
function nearName(t, asked) {
  let best = 0;
  for (const n of t.names) {
    const name = tokensOf(n);
    const joined = name.join('');
    const run = asked.join('');
    if (run.length < 3) continue;
    if (joined === run) return STEP.NUMBER;
    if (joined.startsWith(run)) best = Math.max(best, STEP.OTHER_NAME);
    else if (run.length > 4 && joined[0] === run[0] && slips(joined, run, run.length > 7 ? 2 : 1) <= (run.length > 7 ? 2 : 1)) best = Math.max(best, STEP.NOUN);
    const each = asked.map((w) => Math.max(0, ...name.map((x) => (x === w || singularOf(x) === singularOf(w) ? MATCH.WORD : w.length < 3 ? 0 : x.startsWith(w) ? STEP.PART : x.includes(w) ? STEP.END
      : w.length > 4 && x[0] === w[0] && slips(x, w, w.length > 7 ? 2 : 1) <= (w.length > 7 ? 2 : 1) ? STEP.OFFICE_PART : 0))));
    best = Math.max(best, Math.min(...each));
  }
  return best;
}

/** Whether a word only names a settlement's size or says "place". @param {string} w */
export const isPlaceWord = (w) => PLACE.has(w);
/** The words as they were meant, by the words every list shares alone. @param {string[]} typed @returns {string[]} */
export const wordsMeant = (typed) => typed.map((w) => (isKnown({ vocabulary: sharedWords() }, w) ? w : nearestWords(w.replace(/'/g, ''), sharedWords())[0] || w));
/** Whether a word is one that exists, or the beginning of one. @param {{ vocabulary: SearchList['vocabulary'] }} list @param {string} w */
function isKnown(list, w) {
  const v = list.vocabulary;
  const bare = w.replace(/'s?$/, '').replace(/'/g, '');
  return bare.length < 4 || [w, bare, singularOf(bare), ...stemsOf(bare), ...searchQueryTwins(bare)].some((x) => v.starts.has(x)) || !/^[a-z]+$/.test(bare);
}

/** Two words written as one ("saltworks"), where both exist. @param {string} w @param {SearchList['vocabulary']} v @returns {string[]} */
function twoWords(w, v) {
  if (w.length < 8) return [];
  for (let n = 3; n <= w.length - 4; n += 1) if (v.whole.has(w.slice(0, n)) && v.whole.has(w.slice(n))) return [`${w.slice(0, n)} ${w.slice(n)}`];
  return [];
}

/**
 * The questions a typed one may mean, its slips read as the nearest words that exist; the likeliest first.
 * @param {SearchList} list @param {string[]} typed @returns {{ words: string[], lost: Set<string> }[]}
 */
function meant(list, typed) {
  const lost = new Set();
  /** @type {string[][]} */
  let out = [[]];
  for (const w of typed) {
    const near = isKnown(list, w) ? [w] : [...twoWords(w, list.vocabulary), ...(themesPending() ? [] : nearestWords(w.replace(/'/g, ''), list.vocabulary))];
    if (!near.length) lost.add(w);
    const each = near.length ? near.slice(0, 4) : [w];
    out = out.flatMap((had) => each.map((x) => [...had, x])).slice(0, 4);
  }
  return out.map((words) => ({ words: words.flatMap((w) => w.split(' ')), lost }));
}

/** The words of a question that say what is looked for. @param {string[]} words @returns {string[]} */
export function tellingWords(words) {
  const reading = readingsOf(words.join(' '));
  let kept = [...new Set(namedWords(reading.words.length ? reading.words : wordsOfQuery(reading.phrases[reading.phrases.length - 1] || '')))];
  for (const aside of [FILLER, PLACE]) {
    const left = kept.filter((w) => !aside.has(w.replace(/'/g, '')));
    if (left.length) kept = left;
  }
  return kept;
}

/** How the site's own words answer. @param {ListThing} thing @param {string[]} asked telling words @param {string[]} whole every word but the small ones, in the singular @param {boolean} open the last word may still be typed */
function ledScore(thing, asked, whole, open) {
  let best = 0;
  for (const p of thing.led || []) {
    const n = p.words.length;
    const all = p.words.every((w) => whole.includes(w));
    if (all && n >= whole.length) best = Math.max(best, LED.PHRASE - p.at * 5);
    else if (all && asked.every((w) => p.words.includes(w)) && !asked.every((w) => FILLER.has(w) || PLACE.has(w))) best = Math.max(best, LED.TELLING + n * 10 - p.at * 5);
    else if (all && p.words.some((w) => asked.includes(w)) && n > 1) best = Math.max(best, LED.WITHIN + n * 20 - p.at * 5);
    else if (open && whole.length <= n && whole.slice(0, -1).every((w, i) => p.words[i] === w)) {
      const last = whole[whole.length - 1];
      if (last.length >= 3 && p.words[whole.length - 1].startsWith(last)) best = Math.max(best, LED.TYPED - p.at * 5);
    }
  }
  return best;
}

/**
 * What a list answers.
 * @param {SearchList} list @param {unknown} query
 * @returns {{ direct: ListHit[], related: ListHit[], words: string[] }}  `words`: the words it was read as, for the page to mark
 */
export function askSearchList(list, query) {
  if (!isListAsked(query)) return { direct: [], related: [], words: [] };
  const typed = withoutSmall(wordsAsked(query));
  /** @type {Map<ListThing, number>} */
  const scores = new Map();
  // By its very name, as typed: a held thing by this alone, any other where it is the whole name or is written in letters the tables do not know.
  const letters = tokensOf(typeof query === 'string' ? query.slice(0, LONGEST) : query);
  const bare = withoutSmall(letters);
  const named = namedWords(letters);
  const strange = letters.some((w) => !/^[a-z0-9]+$/.test(w));
  const whole = list.vocabulary.whole.has(letters[letters.length - 1]);
  // A question that says a held row's word is answered by what is called so, and leads to nothing else.
  const unread = isUnread(query);
  const dark = unread || namesHeld(letters.join(' '));
  for (const t of list.things) {
    const score = Math.max(calledAs(t, letters, whole || unread), bare.length < letters.length ? calledAs(t, bare, whole || unread) : 0,
      (t.held || dark) && named.length < letters.length ? calledAs(t, named, whole || unread) : 0, t.own && !unread ? nearName(t, bare) : 0);
    if (score && (dark || t.held || strange || score === MATCH.EXACT)) scores.set(t, score);
    else if (unread && t.text?.some((line) => holdsWords(tokensOf(line), letters))) scores.set(t, MATCH.TEXT);
    else if (t.said?.some((w) => plainKey(w) === plainKey(letters.join(' ')) || singularOf(plainKey(w)) === singularOf(letters.join(' ')))) scores.set(t, MATCH.TEXT);
  }
  /** @type {Map<ListThing, number>} */
  const ideas = new Map();
  const readings = typed.length && !dark ? meant(list, typed) : [];
  const said = new Set(strange || dark ? letters : []);
  for (const [turn, { words, lost }] of readings.entries()) {
    const less = turn * 2; // the likeliest reading of a slip stands before the others
    const kept = words.filter((w) => !lost.has(w));
    for (const w of kept) said.add(w);
    askOnce(list, kept.length ? kept : words, lost.size > 0, (thing, score) => { if (score - less > (scores.get(thing) || 0)) scores.set(thing, score - less); },
      (thing, score) => { if (score - less > (ideas.get(thing) || 0)) ideas.set(thing, score - less); });
  }
  const rank = (/** @type {Map<ListThing, number>} */ of) => [...of].map(([thing, score]) => ({ thing, score })).sort((a, b) => b.score - a.score);
  const direct = rank(scores);
  return { direct, related: direct.length > ENOUGH ? [] : rank(ideas).filter((h) => !scores.has(h.thing)), words: [...said] };
}

/**
 * @param {SearchList} list @param {string[]} words @param {boolean} cut whether a word was left out
 * @param {(thing: ListThing, score: number) => void} keep @param {(thing: ListThing, score: number) => void} relate
 */
function askOnce(list, words, cut, keep, relate) {
  const q = words.join(' ');
  const reading = readingsOf(q);
  const telling = tellingWords(words);
  // Where the one word that told anything is lost, the small ones left say nothing.
  if (cut && telling.every((w) => FILLER.has(w) || PLACE.has(w))) return;
  // A question that says much more than the words it is looked for by is not answered by a text that only holds them.
  const mention = namedWords(words).length - telling.length < 2;
  const one = (/** @type {string} */ w) => singularOf(w.replace(/'s?$/, '').replace(/'/g, ''));
  const whole = namedWords(words).map(one);
  /** @type {Map<ListThing, number>} what each thing is lent by everything that belongs to the question, between 0 and 1 */
  const lent = new Map();
  const lend = (/** @type {ListThing} */ t, /** @type {number} */ worth) => { if (worth > 0 && !t.held) lent.set(t, 1 - (1 - (lent.get(t) || 0)) * (1 - Math.min(0.97, worth))); };
  /** @type {Map<ListThing, Set<string>>} the telling words that lead to each */
  const says = new Map();
  const leads = (/** @type {ListThing} */ t, /** @type {Iterable<string>} */ by) => { let of = says.get(t); if (!of) { of = new Set(); says.set(t, of); } for (const w of by) of.add(rootOf(one(w))); };
  let thing = false; // whether a thing was found by its name, its kind or another word for it
  const found = (/** @type {ListThing} */ t, /** @type {number} */ score) => {
    if (score <= MATCH.NONE || t.held) return;
    if (score < CALLED && !mention) return;
    if (score >= MATCH.NAME) thing = true;
    keep(t, score);
  };
  const last = words[words.length - 1];
  /** How well a thing answers a word or a phrase; `begun`: whether its last word may still be being typed. */
  const scoreOf = (/** @type {ListThing} */ t, /** @type {ReturnType<typeof unitOf>} */ unit, begun = true) => {
    if (t.held) return MATCH.NONE;
    const score = unitScore(asThing(t), unit);
    if (t.scale && score === STEP.NUMBER) return MATCH.TEXT; // "stables" asks for no settlement that is stable
    // the end of a name's word is its second half only where the first is a word too: "smith" of "blacksmith", not "version" of "conversion"
    if (score === STEP.END && !t.names.some((n) => tokensOf(n).some((w) => unit.typed.some((x) => w.length > x.length && singularOf(w).endsWith(singularOf(x)) && isHalf(singularOf(w).slice(0, -singularOf(x).length), list))))) return MATCH.NONE;
    // a name typed as far as its last word but a letter or two ("norse-inspire") is being typed still, though that word is one by itself
    if (score === STEP.PART && begun && unit.typed.some((x) => x.includes(' ') && t.names.some((n) => tokensOf(n).join(' ').startsWith(x)))) return score;
    if (score && score !== STEP.PART && score !== STEP.OFFICE_PART && score !== STEP.TEXT_PART) return score;
    // THE BEGINNING OF A WORD answers a word still being typed. One that is a word already ("cut", "pub") is no beginning of "cutter" or
    // "public" inside a question, nor, of three letters, alone; else such a beginning of a name stands after everything the word itself
    // finds, and in a text its own forms alone ("trade" in "traded", never "mine" in "mineral").
    const word = unit.typed[0].slice(unit.typed[0].lastIndexOf(' ') + 1);
    if (!list.vocabulary.whole.has(word)) return begun ? score : MATCH.NONE;
    if (words.length > 1 || word.length < 4) return score ? ownWordScore(asThing(t), unit.own) : MATCH.NONE;
    return (score && ownWordScore(asThing(t), unit.own)) || (score > STEP.TEXT_PART || formsIn(foldedOf(asThing(t)).text, word) ? STEP.TEXT_PART : MATCH.NONE);
  };
  // The site's own words lead to a page; what is called by the words is asked for all the same.
  let ledTo = 0;
  /** @type {[ListThing, number][]} */
  const led = [];
  for (const t of list.things) if (t.led && !t.held) { const n = ledScore(t, telling.map(one), whole, !cut && !list.vocabulary.whole.has(whole[whole.length - 1])); if (n) { led.push([t, n]); ledTo = Math.max(ledTo, n); } }
  // Two sizes asked of together ("village or town") are each an answer.
  if (telling.length > 1 && telling.every((w) => PLACE.has(w))) for (const unit of telling.map((w) => unitOf(w))) for (const t of list.things) { const n = scoreOf(t, unit); if (n >= STEP.NUMBER) found(t, STEP.OWN); }
  const phrases = [...reading.phrases, telling.join(' ')].filter((s, i, all) => s.length > 1 && all.indexOf(s) === i);
  for (let i = 0; i < phrases.length && !(thing && i > 0); i += 1) {
    if (i > 0 && PLACE.has(phrases[i]) && whole.length > 1) continue; // "the last town I made" asks for more than what a town is
    const unit = unitOf(phrases[i], i > 0 && reading.asked);
    // where the site's own words answer, no other page is asked by a part of the question: "close my account" is not "Your account"
    for (const t of list.things) if (t.world || i === 0 || ledTo < LED.TELLING) found(t, scoreOf(t, unit));
    for (const t of meantBy(list, phrases[i])) found(t, OWN_FIRST);
  }
  // One word that a thing of the world is called by means that thing before the page it leads to ("war", "tax").
  const called = words.length === 1 && !isOfUse(words[0]) && led.length > 0 && list.things.some((t) => t.world && t.names.some((n) => tokensOf(n).includes(words[0])));
  const most = called ? MATCH.WORD - 5 : MATCH.EXACT;
  for (const [t, n] of led) keep(t, n < most ? n : most - (LED.PHRASE - n) / 1000);
  const answered = thing || ledTo >= LED.TELLING;
  // The words in another order than the name has them ("guild assassins") are the name still.
  if (!thing && telling.length > 1) {
    const each = telling.map((w) => searchQueryTwins(w));
    for (const t of list.things) { const as = { type: t.type, names: t.names, text: [] }; if (each.every((ws) => ws.some((w) => matchScore(as, w) >= STEP.OTHER_NAME))) found(t, STEP.OTHER_NAME); }
  }
  // THE WORDS ONE BY ONE: a thing must be called by each, or hold them all; in a text all of them must stand in one sentence, for two words at the two ends of a long page are no answer.
  // Of small words alone ("keep this bit", "old man") no idea can be told, and no text answers them one by one: they find what is called so.
  const idle = words.length > 1 && telling.every((w) => FILLER.has(w));
  const units = telling.slice(0, 6).map((w) => unitOf(w));
  /** @type {number[][] | null} */
  let grid = null;
  if (!thing && units.length > 1) {
    grid = list.things.map((t) => units.map((u, j) => scoreOf(t, u, telling[j] === last)));
    list.things.forEach((t, i) => {
      const row = /** @type {number[][]} */ (grid)[i];
      const least = Math.min(...row);
      if (least >= CALLED) { found(t, Math.min(STEP.OWN, least)); return; }
      if (!idle && least > MATCH.NONE && (row.some((x) => x >= CALLED) || oneSentence(t, units))) { found(t, Math.min(MATCH.TEXT, least)); return; }
    });
  }
  // WHAT BELONGS TO IT: the themes the words name, then what stands near the thing that is named.
  if (!idle) for (const [name, { worth, says: by }] of ideasFor(words.map(one), telling.map(one))) {
    const called = list.byName.get(plainKey(name)) || [];
    // What many of a list are called (a size, a trade route) picks none of them out.
    if (called.length <= Math.max(8, SHARED * list.things.length)) for (const t of called) { lend(t, worth); leads(t, by); }
  }
  // The site's own words for a part of what is asked ("phone" in "phone layout broken").
  for (const t of list.things) if (t.led?.length) lend(t, ledPart(t, words.map(one), telling.map(one)));
  const nearOf = unitOf(telling.join(' '));
  for (const t of list.things) if (t.near?.length) lend(t, matchNear(t, nearOf));
  // A question no thing answers whole: what answers the words that tell the most, beside what the themes gave.
  if (!answered && grid && !idle) {
    const rare = units.map((_, j) => { const n = /** @type {number[][]} */ (grid).filter((r) => r[j] >= CALLED).length; return n ? 1 / Math.sqrt(n) : 0; });
    const all = rare.reduce((x, y) => x + y, 0);
    if (all) list.things.forEach((t, i) => {
      const got = /** @type {number[][]} */ (grid)[i].reduce((n, x, j) => n + (x >= (list.things[i].holds ? CALLED : STEP.OTHER_NAME) ? rare[j] : 0), 0) / all;
      if (got >= 0.5) lend(t, 0.5 * got);
    });
  }
  // "A random village": the place itself, where nothing else is called by the words.
  if (!answered) for (const w of words) if (PLACE.has(w) && !telling.includes(w)) {
    const size = one(w);
    // of a reader's own settlements only where the question says one thing more at most: "a village afraid of the forest" is not every village
    for (const t of list.things) if (!(t.holds && telling.length > 1) && (t.holds ? t.kinds || [] : t.names).some((n) => plainKey(n) === size)) lend(t, 0.35);
  }
  // What two words of the question lead to stands before what one alone does.
  if (grid) list.things.forEach((t, i) => { if (lent.has(t)) leads(t, telling.slice(0, 6).filter((_, j) => /** @type {number[][]} */ (grid)[i][j] >= CALLED)); });
  const ofTwo = (/** @type {ListThing} */ t) => (says.get(t)?.size || 0) > 1;
  const some = [...lent].some(([t, worth]) => ofTwo(t) && worth >= LEAST_OF_TWO);
  for (const [t, worth] of lent) {
    const two = ofTwo(t);
    if (some && !two) continue; // where some answer two of the words, what answers one is only noise
    if (worth >= (two ? LEAST_OF_TWO : LEAST)) relate(t, RELATED * (two || telling.length < 2 ? 0.5 + worth / 2 : worth / 2));
  }
}
/** What the first answer of a word's own row is worth: more than a name that only holds the word, less than one that begins with it. */
const OWN_FIRST = MATCH.PREFIX + 50;
/** The things that the first name of a word's own row (searchListWords.js) names whole. @param {SearchList} list @param {string} phrase */
const meantBy = (list, phrase) => list.byName.get(plainKey(firstWordFor(phrase))) || [];
/** @type {Map<string, RegExp>} */
const formPatterns = new Map();
/** Whether a text holds a form of a word: "traded", "trader" or "trading" for "trade". @param {string} text @param {string} word */
function formsIn(text, word) {
  const stem = word.replace(/e$/, '');
  if (!text.includes(stem)) return false;
  let p = formPatterns.get(word);
  if (!p) { if (formPatterns.size > 300) formPatterns.clear(); p = new RegExp(`(?:^|[^a-z0-9])${stem}(?:ed|er|ers|ing|ly|e?d|e?r|e?rs)(?![a-z0-9])`); formPatterns.set(word, p); }
  return p.test(text);
}
/** What only opens a word, though it may be one by itself. */
const OPENINGS = new Set('con pro per dis sub pre'.split(' '));
/** Whether a word's first half is a word. @param {string} w @param {SearchList} list */
const isHalf = (w, list) => list.vocabulary.whole.has(w) && !OPENINGS.has(w);
/** From here on a thing is called by the word: by its name, its kind or another word for it, not by a mention. */
const CALLED = STEP.OWN - 400;

/** Whether one sentence of a thing's text holds every word. @param {ListThing} t @param {ReadonlyArray<ReturnType<typeof unitOf>>} units */
function oneSentence(t, units) {
  return (t.text || []).some((line) => line.split(/(?<=[.!?:;])\s+/).some((part) => { const as = { names: [], text: [part] }; return units.every((u) => u.typed.some((x) => matchScore(as, x) > 0)); }));
}
/** What the site's own words lend a thing for a part of a question. @param {ListThing} t @param {string[]} words @param {string[]} telling @returns {number} */
function ledPart(t, words, telling) {
  let best = 0;
  for (const p of t.led || []) {
    if (!p.words.every((w) => words.includes(w)) || (p.words.length === 1 && (FILLER.has(p.words[0]) || !telling.includes(p.words[0])))) continue;
    best = Math.max(best, (p.words.length > 1 ? 0.85 : 0.6 * Math.max(0.6, 1.5 / telling.length)) - p.at * 0.05);
  }
  return best;
}

/** @type {WeakMap<object, import('./searchTable.js').SearchThing>} */
const nearThings = new WeakMap();
/** Whether what stands near a thing is what was asked for. @param {ListThing} t @param {ReturnType<typeof unitOf>} unit @returns {number} */
function matchNear(t, unit) {
  const as = nearThings.get(t) || { names: t.near || [], text: [] };
  nearThings.set(t, as);
  const score = unitScore(as, unit);
  return score >= MATCH.PREFIX ? 0.5 : 0; // the very thing it needs or makes, and no other that only holds the word
}

/** The related things that stand in a group. @template T @param {ReadonlyArray<T>} related @returns {T[]} */
export const relatedShown = (related) => related.slice(0, RELATED_SHOWN);

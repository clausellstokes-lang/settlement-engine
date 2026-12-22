/**
 * data/people/powerSentenceName.js — a power's name as it sits inside a sentence, and its possessive: THE ONE READER
 * (POWERS-16), a pure leaf (its one import the data layer's `boughtHallNames.js`, a leaf), moved verbatim, body and all, from `domain/display/powerSentenceName.js`
 * (TAIL-TIES-6, the chair's ruling (T23) of 2026-11-15, vetoable by the owner). That path re-exports every name, so no
 * caller moves and the header there keeps the reader's whole account (the label is not a name; the possessive rule).
 *
 * WHY IN THE DATA LAYER. `data/people/dmPowerLines.js` (COHERENCE-POWERS-7 R3) reads the possessive. Read from
 * `domain/display/`, that was a `data` -> `engine-core` chunk edge against the long-standing `engine-core` -> `data` edges
 * (e.g. `domain/people/hallCapture.js -> data/people/dmPowerLines.js`): a two-chunk cycle the built bundle cannot order
 * (tests/build/bootSmoke.test.js stage 1). Here the data table reads a data leaf, and the domain reads the data layer,
 * the lawful direction. The prose forms are a table (PROSE_FORMS), which is what this layer holds.
 * @enforced-by tests/domain/powerSentenceName.test.js
 */

import { boughtHallOldName } from '../boughtHallNames.js';
import { blocPlural } from '../blocNames.js'; // the governments, ONE 13: the number of a bloc's new name
import { basePowerWordsOf } from '../basePowerNames.js'; // the simpler names' article and number (a data leaf, no import)
import { personWord } from './governmentPerson.js'; // "the Warrior Queen": her, never its

/**
 * Every power name the estate writes with a slash or a bracket, and its prose form (the record's label is untouched).
 * The writers: data/factionLabelSiblings.js (Military/Guard); generators/power/stressFactions.js (the rest).
 * @type {Readonly<Record<string, string>>}
 */
export const PROSE_FORMS = Object.freeze({
  'Military/Guard': 'The Guard',
  'Monster Hunters / Adventurers': 'Monster Hunters',
  'Noble Claimant (Senior Line)': 'The Senior Line',
  'Noble Claimant (Reform Line)': 'The Reform Line',
  'Third Bloc (Neutrals)': 'The Neutrals',
  'Crown Creditors (Noble Coalition)': 'Crown Creditors',
});

/** @param {unknown} name @returns {string} */
export function powerSentenceName(name) {
  const raw = String(name ?? '').trim();
  if (Object.hasOwn(PROSE_FORMS, raw)) return PROSE_FORMS[raw];
  const first = raw.split('/')[0].replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
  return first || raw;
}

/**
 * A power's name in a slot the pool's own text gives an article ("the {seat}", "The {seat} at {settlement}", "the present
 * {seat}", "the faith's party is the {faction}"): the prose form with its own leading "The" struck, so the sentence reads
 * "the Guard", never "the The Guard" (TAIL-DISPLAY-CIVIC-3 V1, the chair's ruling of 2026-11-15; the same holds of a
 * generated name that carries its article, "The Peerage"). A slot with no article before it takes `powerSentenceName`.
 * @param {unknown} name @returns {string}
 */
export function powerNameAfterArticle(name) {
  const said = powerSentenceName(name);
  return said.replace(/^the\s+(?=\S)/i, '') || said;
}

/**
 * A POWER IN A SENTENCE TAKES ITS ARTICLE (NAMES-1, the seventh chair's ruling CN1 of 2026-11-20, vetoable by the owner;
 * the owner, 2026-11-20: "Do it pre deploy. I like it."): a catalogue label is a category, not a proper noun, so a sentence
 * that names a power says "the Feudal Appointee", "the Religious Authorities", never "Feudal Appointee has been debating
 * market levies". THE ONE BODY of `domain/display/governanceAccount.js :: powerNameInProse` (which returns it, under its
 * own name and in its own home), here so a data-layer composer reads it without a data -> engine-core edge: "The" at the
 * head of a sentence, "the" inside one, before the prose form with its own "The" struck ("Military/Guard" -> "the Guard",
 * "The Independent Bloc" -> "the Independent Bloc"). A label in a table, a chip, a heading, a list or a key keeps the
 * roster's spelling; only sentences take this. ⛔ THE VEIL (CN3 (i)): "the" + the name still holds the name as the share
 * veil's search folds it. @enforced-by tests/lint/namesInSentences.walker.test.js
 * @param {unknown} name @param {boolean} [start] the name opens its sentence @returns {string} '' for no name
 */
export function powerNameWithArticle(name, start = false) {
  // the chair's ruling of 2026-12-21: a simpler base name takes the article its table gives ("the Merchants", but
  // "Religion" with none); every other name, an old base name among them, as before
  if (basePowerWordsOf(name)?.article === false) return String(name).trim().replace(/^the\s+/i, '');
  const body = powerNameAfterArticle(String(name ?? '').trim());
  if (!body) return '';
  return `${start ? 'The' : 'the'} ${body}`;
}

/**
 * A POWER IN A SENTENCE'S BARE SLOT (the chair's ruling of 2026-12-21): a slot whose text sets no article before the name
 * ("more weight lies with {name}", "{person} of {name}", "if it gives way, {name} loses most"). A simpler base name takes
 * its sentence form from the one table (`data/basePowerNames.js :: BASE_POWER_WORDS`: "the Military", "The Merchants" at
 * a sentence's head, "Religion"); every other name, an old base name among them, its prose form as it printed before.
 * @param {unknown} name @param {boolean} [start] the name opens its sentence @returns {string}
 */
export function powerNameInSentence(name, start = false) {
  return basePowerWordsOf(name) ? powerNameWithArticle(name, start) : powerSentenceName(name);
}

/**
 * A held template's own article before a simpler base name that takes none (the chair's ruling of 2026-12-21): "the
 * Religion controls" reads "Religion controls". Only that name, only where it is the whole name after "the"; any other
 * name's text is returned as it is. @param {unknown} text @param {unknown} name @returns {string}
 */
export function withPowerArticle(text, name) {
  const said = String(text ?? '');
  if (basePowerWordsOf(name)?.article !== false) return said;
  const body = String(name).trim().replace(/^the\s+/i, '');
  // the whole name only: a longer name that runs on ("the Religion Council") keeps its article
  return said.replace(new RegExp(`\\b[Tt]he (${body})\\b([ -][A-Z])?`, 'g'), (whole, bare, runOn) => (runOn ? whole : bare));
}

/**
 * A COMPOSED LINE THAT NAMES A SIMPLER BASE NAME IN A BARE SLOT (d2's pools, the chair's ruling of 2026-12-21; a pool fills
 * the slot with `powerNameInSentence`): the name's own "the" opening a sentence takes its capital ("The Merchants and the
 * Military are at odds"), and each held seam whose verb and pronoun follow that name alone takes a plural name's number
 * (the `[one, many]` pairs the pool hands in: "the Merchants of Ashford are feuding with their rivals"). A line naming no
 * simpler name is returned as it is (the same object), so a town stored before reads as before.
 * @template {{text?: unknown}|null} L @param {L} line @param {ReadonlyArray<unknown>} names
 * @param {ReadonlyArray<readonly [string, string]>} [seams] @returns {L}
 */
export function withBornPowerLine(line, names, seams = []) {
  if (!line || typeof line.text !== 'string') return line;
  let said = line.text;
  for (const name of names) {
    const words = basePowerWordsOf(name);
    if (!words) continue;
    const body = String(name).trim();
    if (words.article) said = said.replace(new RegExp(`(^|[.!?]["\u201d\u2019')]?\\s+)the ${body}\\b`, 'g'), `$1The ${body}`);
    if (!words.plural) continue;
    for (const [one, many] of seams) said = said.replace(new RegExp(`\\b([Tt]he ${body}\\b[^;.!?]*?)${one.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), `$1${many}`);
  }
  return said === line.text ? line : /** @type {L} */ (Object.freeze({ ...line, text: said }));
}

/** A name that already ends in a possessive with its noun: "Headwoman's Authority", "Merchants' Assembly"; and an office said of nobody, "the office of Town Mayor". */
const HOLDS_A_POSSESSIVE = /(?:['\u2019]s|s['\u2019]) \S|^office of /i;

/**
 * NO POSSESSIVE ON A POSSESSIVE (the chair's ruling, 06:44 UTC on 2026-12-22): "the Headwoman's Authority's right to rule" turns to
 * "the right of the Headwoman's Authority to rule", and so does whatever one thing the text puts after such a name's own
 * possessive ("the clerks of the Merchants' Assembly"). Any other name's text is returned as it is.
 * @param {string} text the finished sentence @param {unknown} name @returns {string}
 */
export function withPossessiveTurned(text, name) {
  const body = powerNameAfterArticle(name);
  if (!HOLDS_A_POSSESSIVE.test(body)) return text;
  const said = body.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const seam = new RegExp(`([.!?]["\u201d\u2019')]?\\s+)?(?:\\b([Tt]he) )?${said}['\u2019]s? (?:own )?(armed officials|[a-z]+)`, 'g');
  return text.replace(seam, (_whole, stop, article, thing, at) => `${stop ?? ''}${article === 'The' || (!article && (stop || at === 0)) ? 'The' : 'the'} ${thing} of the ${body}`);
}

/** The same turn on a composed line; the same object where nothing turns. @template {{text?: unknown}|null} L @param {L} line @param {unknown} name @returns {L} */
export function withPossessiveTurnedLine(line, name) {
  if (!line || typeof line.text !== 'string') return line;
  const text = withPossessiveTurned(line.text, name);
  return text === line.text ? line : /** @type {L} */ (Object.freeze({ ...line, text }));
}

/**
 * A chip or a rank line that names a power by its roster label ("first of Military/Guard"), set inside a sentence: each
 * catalogue label in PROSE_FORMS takes its prose form ("first of The Guard"). For a sentence that quotes a chip whole
 * (pdf/lib/headlines.js :: npcsHeadline); the chip itself keeps the roster's label.
 * @param {unknown} text @returns {string}
 */
export function withPowerSentenceNames(text) {
  let out = String(text ?? '');
  for (const [label, form] of Object.entries(PROSE_FORMS)) out = out.split(label).join(form);
  return out;
}

/**
 * Whether a power's name reads as plural ("Religious Authorities", "Noble Houses"): its head noun, the last word of its
 * prose form ("Third Bloc (Neutrals)" reads "The Neutrals"), ends in a single s ("Guild", "Gentry", "Circle" do not). The
 * body of `domain/display/pluralPowerName.js :: pluralPowerName`, moved here verbatim (NAMES-2, item 5, the seventh
 * chair's word of 2026-11-20) so a data-layer composer (`dmPowerLines.js`) reads it without a data -> engine-core edge;
 * that home keeps its name and returns this.
 * @param {unknown} name @returns {boolean}
 */
export function pluralPowerName(name) {
  const raw = typeof name === 'string' ? name.trim() : '';
  // the chair's ruling of 2026-12-21: a simpler base name takes the number its table gives ("the Merchants", "the Artisans"
  // plural; "Religion", "the Military", "the Arcane" singular)
  const base = basePowerWordsOf(raw);
  if (base) return base.plural;
  const bloc = blocPlural(raw);
  if (bloc !== null) return bloc;
  // C1B (point 117; RULING C1B-2 (3)): a bought hall's birth name takes its OLD name's number ("The Council of Syndics is",
  // as "The Corrupt City Council is"), through the one home; an article before it is read past. No other name moves.
  const hall = boughtHallOldName(raw.replace(/^the\s+/i, ''));
  const words = (raw ? powerSentenceName(hall ?? raw) : '').split(/[\s/]+/).filter(Boolean);
  const head = (words[words.length - 1] || '').replace(/[^A-Za-z']/g, '');
  return /[^s']s$/i.test(head);
}

/**
 * A POWER'S VERB TAKES ITS NUMBER (NAMES-2, item 5): "the Merchant Guilds want", "the Elder Council wants". The template
 * hands both forms; the name chooses. @param {unknown} name @param {string} one @param {string} many @returns {string}
 */
export function powerVerb(name, one, many) {
  return pluralPowerName(name) ? many : one;
}

/**
 * A template's AGREEMENT FORM, `{slot|one|many}` (NAMES-3, the seventh chair's rulings CV1/CV2 and CV7 of 2026-11-20, vetoable
 * by the owner): the verb whose subject is the power in `{slot}`, or the "it"/"its" said of it, is written in both numbers
 * and filled by that power's own (`powerVerb`): "the people who lead {power|it|them}", "{faction} {faction|is|are} about".
 * `names` maps a slot to the power's name (bare or in its article form: the head word is the same); a slot it does not hold
 * takes `one`. Every plain `{slot}` is left as written, for the template's own filler. Draw-free.
 * `persons`: the words of a slot whose name is a person's (`domain/seat/seatRead.js :: ruleSaidOf`): "her", never "its".
 * @param {unknown} template @param {Readonly<Record<string, unknown>>} names @param {Readonly<Record<string, import('./governmentPerson.js').PersonWords | null>>} [persons] @returns {string}
 */
export function fillAgreement(template, names, persons = {}) {
  return String(template ?? '').replace(/\{(\w+)\|([^|{}]*)\|([^|{}]*)\}/g, (_m, slot, one, many) => (persons[slot] ? personWord(one, many, /** @type {import('./governmentPerson.js').PersonWords} */ (persons[slot])) : powerVerb(Object.hasOwn(names, slot) ? names[slot] : '', one, many)));
}

/**
 * The same, for a composed sentence whose template text is held byte-identical (a banked or held-keyed literal): the verb
 * that directly follows this power's article form ("the Merchant Guilds controls") takes the power's number. Only that
 * power, only that verb, only where it follows the name; a singular power's text is returned as it is.
 * @param {unknown} text @param {unknown} name @param {string} one @param {string} many @returns {string}
 */
export function withPowerVerb(text, name, one, many) {
  const said = String(text ?? '');
  if (!pluralPowerName(name)) return said;
  const body = powerNameAfterArticle(name);
  if (!body) return said;
  const esc = (/** @type {string} */ v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return said.replace(new RegExp(`(\\b[Tt]he ${esc(body)}) ${esc(one)}\\b`, 'g'), `$1 ${many}`);
}

/** @param {unknown} name @returns {string} the sentence name with its possessive */
export function powerPossessive(name) {
  const said = powerSentenceName(name);
  const last = said.split(' ').at(-1) || '';
  // a plural takes a bare apostrophe: -ies, or any -s that is not a singular -us / -ss / -is
  const plural = /ies$/i.test(last) || (/s$/i.test(last) && !/(?:us|ss|is)$/i.test(last));
  return plural ? `${said}'` : `${said}'s`;
}

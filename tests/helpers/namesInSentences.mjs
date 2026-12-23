/**
 * namesInSentences.mjs — the detectors of tests/lint/namesInSentences.walker.test.js (NAMES-1, CN1-CN3), written once;
 * a helper, never a suite. Pure. The whole-name reader of the eight simpler base names (births (d), O scans) is read by
 * that walker's CN1 and by tests/generators/people/powerTextFinalRoster.test.js.
 */
import { BASE_POWER_WORDS } from '../../src/data/basePowerNames.js';
import { BLOCS } from '../../src/data/blocNames.js';

/** the record's machinery, never read aloud */
const SKIP_KEYS = new Set(['simulationTrace', 'generationCoherenceReceipt', '_config', 'config', '_seed', 'id']);

/** @param {string} s */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A string a DM reads as prose: four words or more, a lower-case letter, a sentence's end. @param {string} s */
export const isProse = (s) => s.split(/\s+/).length >= 4 && /[a-z]/.test(s) && (/[.!?…]["”')]?$/.test(s.trim()) || /[.!?] [A-Z]/.test(s));

/** @param {string} s @returns {string[]} the sentences of a string */
export const sentencesOf = (s) => s.split(/(?<=[.!?…]["”')]?)\s+(?=["“'(]?\p{Lu})/u).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 4);

/**
 * Every prose string of a record, with its path (array indices as `[]`).
 * @param {unknown} record @returns {Array<{ path: string, text: string }>}
 */
export function proseStringsOf(record) {
  /** @type {Array<{ path: string, text: string }>} */ const out = [];
  /** @param {unknown} v @param {string[]} path */
  const walk = (v, path) => {
    if (typeof v === 'string') { if (isProse(v)) out.push({ path: path.join('.'), text: v }); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, [...path, '[]']); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP_KEYS.has(k)) walk(x, [...path, k]);
  };
  walk(record, []);
  return out;
}

/**
 * THE WHOLE NAME (births (d), the chair's ruling on the O scans, 2026-12-21). The eight simpler base names
 * (`data/basePowerNames.js`: "Religion", "Merchants", "Military", ...) are common words, and a scan that reads them as
 * letters anywhere reads "Military Council", "Mages' guild", "Military-grade work" and "Merchants from distant regions"
 * as the power. A scan reads a simpler name as the POWER only where it stands as a whole name:
 *   1. on word bounds: no letter, digit, "_", hyphen or apostrophe before it; no letter, digit, "_" or hyphen after it
 *      ("Military-grade" is not the name; "the Mages' hall" is, a possessive);
 *   2. not inside a longer name the record shows: a string of the record of five words or fewer with no sentence mark
 *      that holds the name on word bounds and is more than the name, "the" and a possessive ("Military Council",
 *      "Military City Council", "Mages' guild", "Mages' Quarter", "Religion & Civic", "Military supply");
 *   3. a name that takes "the" (`BASE_POWER_WORDS`: every one but "Religion") is the plain word where it opens a
 *      sentence bare and more of the sentence follows ("Merchants from distant regions.", "Military focus highlights
 *      ..."): a born town's sentence names that power "the Merchants" / "The Merchants" (the chair's d2 table), and a
 *      capital at a sentence's head is the sentence's, not the name's. The name alone (a chip, "Merchants", or a label
 *      row, "Merchants: ...") is the name.
 * Every other name is read by the scan exactly as before (the old names, letter for letter).
 */

/** @param {unknown} name @returns {boolean} whether the name is one of the eight simpler base names */
export const isSimplerName = (name) => typeof name === 'string' && Object.hasOwn(BASE_POWER_WORDS, name);

/**
 * A bloc's or a movement's name of ONE word after its "The" ("The Newcomers", "The Rebels", "The Watchful"; `data/blocNames.js`, f2355a8c94):
 * a common word too, so rule 3 reads it (a capital at a sentence's head is the sentence's own: "Newcomers keep arriving ..."); in the middle
 * of a sentence, and with a possessive, its bare form is caught as before.
 */
const ONE_WORD_BLOCS = new Set(BLOCS.map((row) => /^The ([A-Z][a-z]+)$/.exec(row.name || '')?.[1]).filter(Boolean));
/** @param {string} name */
const isPlainWordName = (name) => isSimplerName(name) || ONE_WORD_BLOCS.has(name);

/** @param {string} name @param {string} [flags] */
const wholeRe = (name, flags = '') => new RegExp(`(?<![\\p{L}\\p{N}_'\u2019-])${esc(name)}(?![\\p{L}\\p{N}_-])`, `u${flags}`);

/**
 * The longer names a record shows that hold each simpler name of `names` (rule 2), longest first.
 * @param {unknown} record @param {string[]} names @returns {Record<string, string[]>}
 */
export function longerNamesOf(record, names) {
  const simple = [...new Set(names)].filter(isSimplerName);
  /** @type {Record<string, Set<string>>} */ const found = Object.fromEntries(simple.map((n) => [n, new Set()]));
  if (!simple.length) return {};
  /** @param {unknown} v */
  const walk = (v) => {
    if (typeof v === 'string') {
      const t = v.trim();
      if (!t || t.split(/\s+/).length > 5 || /[.!?;:,\u2026]/.test(t)) return;
      for (const n of simple) {
        if (!wholeRe(n).test(t)) continue;
        const rest = t.replace(wholeRe(n, 'g'), ' ').replace(/(^|\s)(?:the|The)(?=\s|$)/g, ' ').replace(/['\u2019]s?/g, ' ').trim();
        if (rest) found[n].add(t);
      }
      return;
    }
    if (Array.isArray(v)) { for (const x of v) walk(x); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP_KEYS.has(k)) walk(x);
  };
  walk(record);
  return Object.fromEntries(simple.map((n) => [n, [...found[n]].sort((a, b) => b.length - a.length)]));
}

/**
 * Where a simpler name stands as a whole name in a text (rules 1 to 3): the index of each stand.
 * @param {string} text @param {string} name @param {string[]} [longer] the record's longer names that hold it
 * @returns {number[]}
 */
export function wholeNameStands(text, name, longer = []) {
  let t = String(text);
  // a longer name is known without its leading article too: "The Arcane Incident" is "the Arcane Incident" inside a sentence
  for (const l of longer) t = t.replace(wholeRe(l.replace(/^the\s+/i, ''), 'g'), (m) => '\u0001'.repeat(m.length));
  const article = BASE_POWER_WORDS[name]?.article !== false;
  /** @type {number[]} */ const out = [];
  const re = wholeRe(name, 'g');
  for (let m = re.exec(t); m; m = re.exec(t)) {
    const before = t.slice(0, m.index); const after = t.slice(m.index + name.length);
    const atHead = /(?:^|[.!?\u2026]["\u201d')]?\s+)["\u201c'(]?$/.test(before);
    const more = !/^\s*(?:$|[:(]|[.!?\u2026])/.test(after);
    if (article && atHead && more) continue;
    out.push(m.index);
  }
  return out;
}

/**
 * Each place a sentence names a power by a bare label: a spelling of the power that does not open on "The", not after
 * "the"/"The", in a sentence that is more than the label (a lone label line, or a label opening a "Label: …" row, is a
 * label). Longest spellings first, so "Merchant Guild Council" is not read as "Merchant Guild". A simpler base name is
 * read as a whole name (`wholeNameStands`, with the record's longer names that hold it).
 * @param {string} sentence @param {string[]} forms @param {Record<string, string[]>} [longer] @returns {string[]}
 */
export function bareLabelsIn(sentence, forms, longer = {}) {
  /** @type {string[]} */ const out = [];
  /** @type {Array<[number, number]>} */ const taken = [];
  for (const f of [...new Set(forms)].filter((x) => x && !/^the\s/i.test(x)).sort((a, b) => b.length - a.length)) {
    // a simpler name is read as a whole name (THE WHOLE NAME above); "Religion", which takes no "the", stands bare as
    // its own sentence form and is never a bare label; every other name as before
    if (isSimplerName(f) && BASE_POWER_WORDS[f].article === false) continue;
    const at = isPlainWordName(f) ? wholeNameStands(sentence, f, longer[f] || []) : null;
    const re = new RegExp(`(?<![\\w'’])${esc(f)}(?![\\w])`, 'g');
    for (let m = re.exec(sentence); m; m = re.exec(sentence)) {
      if (at && !at.includes(m.index)) continue;
      const i = m.index; const e = i + f.length;
      if (taken.some(([a, b]) => i < b && e > a)) continue;
      taken.push([i, e]);
      const before = sentence.slice(0, i);
      if (/(?:^|\s)(?:the|The)\s+$/.test(before)) continue;
      if (before.trim() === '' && (sentence.slice(e).trim() === '' || /^\s*[:(]/.test(sentence.slice(e)))) continue;
      out.push(f);
    }
  }
  return out;
}

/**
 * Each place a prose form that opens on "The" stands with its capital in the middle of a sentence ("from The Guard").
 * @param {string} sentence @param {string[]} forms @returns {string[]}
 */
export function midSentenceTheIn(sentence, forms) {
  /** @type {string[]} */ const out = [];
  for (const f of new Set(forms.filter((x) => /^The\s/.test(x)))) {
    for (let k = sentence.indexOf(f); k >= 0; k = sentence.indexOf(f, k + 1)) {
      if (k > 0 && !/[.!?:;"“(]\s*$/.test(sentence.slice(0, k))) out.push(f);
    }
  }
  return out;
}

/**
 * Each person whose full name stands twice or more in one sentence. A mention is counted only where no longer name of a
 * person of the town covers it (2026-12-14, NAME FORMS BUILD 9, SIGNED BY THE CHAIR on its STOP): "Hrolf" inside "Hrolf
 * Ingvarsson" is no mention of the person of one name alone, so a sentence that names two people who share a given name is no
 * repeat; the same whole name twice still is. A WHOLE NAME OF ONE WORD NAMED AGAIN IS NO REPEAT (2026-12-14, NAME FORMS BUILD 10,
 * SIGNED BY THE CHAIR in advance, by the name forms' guarantee): for a person of one name alone a later mention is the name
 * itself, as a name of today's shape may print its given name at a later mention; only a full name of two words or more counts.
 * @param {string} sentence @param {Array<{ name: string }>} people @returns {string[]}
 */
export const repeatedNamesIn = (sentence, people) => people.filter((p) => /\s/.test(p.name.trim())).filter((p) => {
  const covered = people.filter((q) => q.name.length > p.name.length && q.name.includes(p.name))
    .reduce((t, q) => t.split(q.name).join(' '), sentence);
  return covered.split(p.name).length - 1 >= 2;
}).map((p) => p.name);

const PRONOUNS = Object.freeze({ female: ['she', 'her', 'hers', 'herself'], male: ['he', 'him', 'his', 'himself'] });

/**
 * Each gendered pronoun of a string that names a person of the town and names no person of that gender (by full name).
 * A pronoun is read lower-case, or with its capital at a sentence's head (so a surname "He" is not read as one). A string
 * that names no person speaks of no one by pronoun in the sense the veil judges (its "he" is "a merchant", "the man who
 * made the promise", someone the string itself brings on); the arm reads the strings that name the town's people.
 * @param {string} text @param {Array<{ name: string, gender: unknown }>} people @returns {string[]}
 */
export function unnamedPronounIn(text, people) {
  /** @type {string[]} */ const out = [];
  if (!people.some((p) => text.includes(p.name))) return out;
  for (const [gender, words] of Object.entries(PRONOUNS)) {
    const used = words.filter((w) => new RegExp(`(?<![\\w'’])${w}(?![\\w'’])|(?:^|[.!?]["”']?\\s+)${w[0].toUpperCase()}${w.slice(1)}(?![\\w'’])`).test(text));
    if (!used.length) continue;
    if (people.some((p) => p.gender === gender && text.includes(p.name))) continue;
    out.push(...used);
  }
  return out;
}

/**
 * Each part of a person's name (a surname, a given name) a string carries as a word where no person whose name holds
 * that word is named in full in the string: a person spoken of by half a name the veil's search (which reads the full
 * name) does not find. Read with its capital, not at a sentence's head.
 * @param {string} text @param {Array<{ name: string }>} people @returns {string[]}
 */
export function partialNameIn(text, people) {
  /** @type {Set<string>} */ const out = new Set();
  const full = people.filter((p) => text.includes(p.name));
  for (const p of people) {
    for (const part of p.name.split(/\s+/)) {
      if (part.length < 3 || !/^[A-Z\u00c0-\u024f]/.test(part)) continue;
      if (full.some((q) => q.name.split(/\s+/).includes(part))) continue;
      const re = new RegExp(`(?<![.!?]["”']?\\s|^|[\\w'’-])${esc(part)}(?![\\w'’-])`);
      const masked = full.reduce((t, q) => t.split(q.name).join(' '), text);
      if (re.test(masked)) out.add(part);
    }
  }
  return [...out];
}

/** The share veil's fold of a name, as `gallerySecondHomes.js :: nameFold` reads an ASCII name. @param {string} t */
const fold = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

/**
 * Whether a prose form holds the name as the veil's search finds it: the fold of the name (or of the name with its
 * trailing qualifier struck, which the search also adds) stands in the fold of the form on word bounds.
 * @param {string} form @param {string} name @returns {boolean}
 */
export function foldHolds(form, name) {
  const text = `_${fold(form)}_`;
  const names = [fold(name), fold(String(name).replace(/\s*[([][^)\]]*[)\]]\s*$/, ''))].filter(Boolean);
  return names.some((n) => new RegExp(`_${esc(n)}(?:e?s)?_`).test(text));
}

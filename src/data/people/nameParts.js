/**
 * data/people/nameParts.js: THE ONE READER OF A NAME'S PARTS (NAME FORMS BUILD 1; the nineteenth chair's N-18 point 5 (g):
 * "the name is its own record"; NAME FORMS MEASURE 1's NF-3). A pure function of the stored string alone: a card's `name`
 * stays the one printed whole, nothing is stored beside it, and every reader that takes a name apart reads it here.
 *
 * THE RULE, by the closed set of particles and marks the table of forms declares (`nameForms.js`, NAME_PART_DECLARATIONS,
 * every culture's rows together; a row that joins there is read here with no change of code):
 *   1. a bracketed qualifier at the end ("(the miller)") is set aside; a name that opens "The " is a description;
 *   2. a mark of a generation at the end ("the Younger", "the Younger II") is set aside as the mark;
 *   3. the given name is the first word, or a declared given name of more words where the name opens with one, or a declared
 *      day name (a number word then a day sign, "Six Deer"); where the name opens with a declared leading part (a title of reign,
 *      a court's honorific, a name of honour: N-141 point 4 (d)), the word after it, and a later mention prints that given name;
 *   4. a Roman number straight after the given name is a ruler's number;
 *   5. a declared particle after that ("von", "mac", "son of", "of", "the") opens the second part and says what it is;
 *      with none, the rest of the name is the second part; a father's particle with a house's after it ("son of Hipponikos of the
 *      Sostratids") reads the house as the second part, the later mention the father's form's (NAME FORMS B 4); a part declared
 *      whole as kin ("of the Jalayir") is read as a father's; a byname declared whole ("skeggi") is read as a byname;
 *   6. THE LATER MENTION'S WORDS (N-19 point 8 (i)): a second part opened by a particle of a father, a place or a byname
 *      gives the given name alone; a house's ("von") gives the house's last word, then the given name; a second part with no
 *      particle gives its last word, then the given name, exactly as today's rule; one name alone gives none (it prints
 *      whole). Never a particle, a number, a mark or a father's name. A GIVEN NAME OF TWO WORDS IS READ WHOLE ("Máel
 *      Coluim", never "Máel": its first word alone is not that person's name; the nineteenth chair's N-138 point 4 (b)),
 *      known only by the declared given names of more words (rule 3), which the rows take from their own pools.
 *   7. A NAME WITH THE FAMILY NAME FIRST ("Li Wei", NAMES WIRE 4), known only by the declared lists of one people (`familyFirst`):
 *      the family name is the second part, the word after it the given name; no later word (it prints whole at every mention).
 * THE ACCENTS (R92): a declared word is read as the lists print it and in its plain letters, as a stored name may hold it.
 * A name of today's shape ("Given Second") reads exactly as before.
 * @enforced-by tests/data/people/nameParts.test.js
 */
import { NAME_PART_DECLARATIONS } from './nameForms.js';
import { plainLetters } from '../../domain/display/plainLetters.js';

/** @typedef {import('./nameForms.js').NameDeclarations} NameDeclarations */
/** @typedef {import('./nameForms.js').NameParticle} NameParticle */
/**
 * @typedef {{ description: boolean, given: string, number: string | null, particle: string | null,
 *   reads: 'father' | 'place' | 'byname' | 'house' | null, second: string | null, mark: string | null, qualifier: string | null,
 *   later: string[], lead: string | null }} NameParts
 */

const ROMAN = /^(?:X{0,3})(?:IX|IV|V?I{0,3})$/;
/** @param {string} w @returns {boolean} a Roman numeral of one to thirty-nine */
const isRoman = (w) => w !== '' && ROMAN.test(w);

/** A declared word and the same word in plain letters: the lists print it with its accents, a name stored before them holds it plain. @param {string} w */
const spellings = (w) => { const p = plainLetters(w); return p === w ? [w] : [w, p]; };

/** Lines by their first word, each word's in the list's order. @param {string[]} list @returns {Map<string, string[]>} */
const byFirstWord = (list) => { /** @type {Map<string, string[]>} */ const m = new Map(); for (const l of list) { const [w] = l.split(' '), held = m.get(w); if (held) held.push(l); else m.set(w, [l]); } return m; };

/**
 * The closed sets of a table: every culture's particles (longest first), marks (longest first) and given names of more than
 * one word.
 * @param {Readonly<Record<string, NameDeclarations>>} table
 */
function closedSetsOf(table) {
  /** @type {Map<string, NameParticle>} */ const particles = new Map();
  /** @type {Set<string>} */ const marks = new Set();
  /** @type {Set<string>} */ const compounds = new Set();
  /** @type {Set<string>} */ const dayNumbers = new Set();
  /** @type {Set<string>} */ const daySigns = new Set();
  /** @type {Set<string>} */ const leads = new Set();
  /** @type {Map<string, string>} */ const kin = new Map();
  /** @type {Set<string>} */ const bynames = new Set();
  /** @type {Array<{ families: Set<string>, givens: Set<string> }>} */ const familyFirst = [];
  for (const row of Object.values(table)) {
    for (const w of row.dayNames?.numbers || []) dayNumbers.add(w);
    for (const w of row.dayNames?.signs || []) daySigns.add(w);
    for (const p of row.particles || []) if (!particles.has(p.words)) particles.set(p.words, p);
    for (const m of (row.marks || []).flatMap(spellings)) marks.add(m);
    for (const g of (row.compoundGiven || []).flatMap(spellings)) compounds.add(g);
    for (const l of [...(row.leading || []), ...(row.kunya?.words || []).flatMap((w) => (row.kunya?.names || []).map((n) => `${w} ${n}`))].flatMap(spellings)) leads.add(l);
    for (const w of row.kin?.words || []) for (const n of (row.kin?.names || []).flatMap(spellings)) kin.set(`${w} ${n}`, w);
    for (const b of (row.bynames || []).flatMap(spellings)) bynames.add(b);
    for (const f of row.familyFirst || []) familyFirst.push({ families: new Set(f.families.flatMap(spellings)), givens: new Set(f.givens.flatMap(spellings)) });
  }
  const byLength = (/** @type {string} */ a, /** @type {string} */ b) => b.split(' ').length - a.split(' ').length || b.length - a.length;
  return {
    particles: [...particles.values()].sort((a, b) => byLength(a.words, b.words)),
    marks: [...marks].sort(byLength),
    compounds: byFirstWord([...compounds].sort(byLength)),
    dayNumbers: byFirstWord([...dayNumbers]),
    daySigns,
    leads: byFirstWord([...leads].sort(byLength)),
    kin,
    bynames,
    familyFirst,
  };
}

const DEFAULT_SETS = closedSetsOf(NAME_PART_DECLARATIONS);

/**
 * THE PARTS OF A NAME, read from its string alone.
 * @param {unknown} name the stored name
 * @param {Readonly<Record<string, NameDeclarations>>} [table] the table's declarations (the product's by default)
 * @returns {NameParts}
 */
export function readNameParts(name, table) {
  const sets = table ? closedSetsOf(table) : DEFAULT_SETS;
  const raw = typeof name === 'string' ? name.trim() : '';
  const q = /^(.*?)\s+\(([^()]+)\)$/.exec(raw);
  const bare = q ? q[1] : raw;
  const qualifier = q ? q[2] : null;
  /** @type {NameParts} */
  const out = { description: false, given: '', number: null, particle: null, reads: null, second: null, mark: null, qualifier, later: [], lead: null };
  if (/^The\s/.test(bare)) return { ...out, description: true, given: bare, later: [`the${bare.slice(3)}`] };
  let words = bare.split(/\s+/).filter(Boolean);
  if (!words.length) return out;
  // 2. the mark of a generation, with a number after it (the veiled card's "the Younger II")
  for (const m of sets.marks) {
    const mw = m.split(' ');
    const tailNumber = words.length > mw.length + 1 && isRoman(words[words.length - 1]) ? 1 : 0;
    const at = words.length - mw.length - tailNumber;
    if (at >= 1 && mw.every((w, i) => words[at + i] === w)) {
      out.mark = words.slice(at).join(' ');
      words = words.slice(0, at);
      break;
    }
  }
  // 7. the family name first, where one people's lists hold both words in that order (NAMES WIRE 4)
  if (words.length === 2 && sets.familyFirst.some((f) => f.families.has(words[0]) && f.givens.has(words[1]))) return { ...out, given: words[1], second: words[0] };
  // 3. the given name, after a declared leading part where the name opens with one (N-141 point 4 (d))
  const lead = sets.leads.get(words[0])?.find((l) => { const lw = l.split(' '); return words.length > lw.length && lw.every((w, i) => words[i] === w); });
  if (lead) { out.lead = lead; words = words.slice(lead.split(' ').length); }
  const compound = sets.compounds.get(words[0])?.find((g) => { const gw = g.split(' '); return gw.length < words.length + 1 && gw.every((w, i) => words[i] === w); });
  // a day name is one given name: a declared number of one word or more, then a sign (NAMES 5: "Matlactli Once Calli")
  const dayNumber = (sets.dayNumbers.get(words[0]) ?? []).map((n) => n.split(' ')).filter((nw) => words.length > nw.length && nw.every((w, i) => words[i] === w) && sets.daySigns.has(words[nw.length]))
    .sort((a, b) => b.length - a.length)[0];
  const givenLength = dayNumber ? dayNumber.length + 1 : compound ? compound.split(' ').length : 1;
  out.given = words.slice(0, givenLength).join(' ');
  let rest = words.slice(givenLength);
  // 4. a ruler's number
  if (rest.length && isRoman(rest[0])) { out.number = rest[0]; rest = rest.slice(1); }
  if (!rest.length) return lead ? { ...out, later: [out.given] } : out; // one name alone: printed whole at every mention, as today's one-word name
  // 5. a part declared whole as kin ("of the Jalayir", NAME FORMS C 4), read as a father's; else a declared particle opens the second part
  const kin = sets.kin.get(rest.join(' '));
  if (kin) return { ...out, particle: kin, reads: 'father', second: rest.slice(kin.split(' ').length).join(' '), later: [out.given] };
  // 5b. a byname declared whole, standing with no particle ("Thord skeggi", NAMES 4): a byname's reading, the given name alone at a later mention
  if (sets.bynames.has(rest.join(' '))) return { ...out, reads: 'byname', second: rest.join(' '), later: [out.given] };
  const particle = sets.particles.find((p) => { if (p.after) return false; const pw = p.words.split(' '); return rest.length > pw.length && pw.every((w, i) => rest[i] === w); });
  if (particle) {
    out.particle = particle.words;
    out.reads = particle.reads;
    out.second = rest.slice(particle.words.split(' ').length).join(' ');
    out.later = particle.reads === 'house' ? [rest[rest.length - 1], out.given] : [out.given];
    // 5a. a father's form with a house's particle after it ("son of Hipponikos of the Sostratids", NAME FORMS B 4): the house is
    // the second part (the family), and the later mention stays the father's form's, the given name alone
    if (particle.reads === 'father') {
      const tail = out.second.split(' ');
      for (const p of sets.particles.filter((x) => x.after === 'father')) {
        const pw = p.words.split(' ');
        const j = tail.findIndex((_, x) => x >= 1 && x + pw.length < tail.length && pw.every((w, i) => tail[x + i] === w));
        if (j >= 1) { out.particle = p.words; out.reads = 'house'; out.second = tail.slice(j + pw.length).join(' '); break; }
      }
    }
    return out;
  }
  out.second = rest.join(' ');
  // 6. today's rule: the last word, then the given name (whole where it is of two words: N-138 point 4 (b))
  out.later = [rest[rest.length - 1], out.given];
  return out;
}

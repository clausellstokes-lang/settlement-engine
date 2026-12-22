/**
 * domain/display/nameOrder.js: THE LOOK'S ONE ORDER HELPER (the owner's word of 2026-12-12, as the record rules it:
 * E-71 point 2 and E-73 point 2 of the eighteenth chair's hand-off).
 *
 * A list of named things on a rebuilt tab stands by its group, the group named once, THE GROUPS A TO Z BY THEIR
 * LABEL and the members A to Z by name inside a group. Where the caller hands a sequence of groups (a scale the
 * labels themselves say), the groups stand in that sequence. A group the caller names as a catch-all stands after
 * every other group, several such in the order the caller names them.
 *
 * A TO Z MEANS: by the name as printed; capitals and accents not counted; a leading "The", "A" or "An" not counted;
 * digits by value; equal names in the order handed; the same result on every device and in the tests. A name is read as
 * the page prints it: a number as its digits, null, undefined, true and false as the empty name; anything else throws. So the
 * comparison is written here by code point on a folded name and asks nothing of the device's language.
 *
 * GUARANTEES (each an arm of tests/design/lookOrder.test.js with a plant that reds it): it changes nothing it is
 * handed and returns new arrays; the same list in any order comes back the same, except where two names are equal;
 * it reads nothing of a thing but through the caller's `nameOf` and `groupOf`, so a name is the caller's printed name
 * and never a key of the record; it draws nothing and reads no town (this file imports the one table of plain letters alone).
 *
 * It stands under src/domain because the records' own readers order names by it too, and the served bundles carry no file of
 * src/design (tests/edgeFunctions/aiOutputSchemaBundle.freshness.test.js). The pages read it at its old address,
 * src/design/organic/lookOrder.js, which hands on this file and adds nothing.
 */
import { plainLetters } from './plainLetters.js';

// Combining marks, written as escapes so no invisible byte stands in the source.
const COMBINING_MARKS = new RegExp('[\\u0300-\\u036f]', 'g');
const LEADING_ARTICLE = /^(?:the|an|a)\s+(?=\S)/;
const SPACES = /\s+/g;

/**
 * The folded form a name is compared by: accents and capitals gone, spaces single, a leading article gone.
 * @param {string} name
 * @returns {string}
 */
function fold(name) {
  return plainLetters(name.normalize('NFC')).normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().replace(SPACES, ' ').trim()
    .replace(LEADING_ARTICLE, '');
}

/** @param {number} code */
const isDigit = (code) => code >= 48 && code <= 57;

/**
 * Two folded names compared by code point, a run of digits by its value.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareFolded(a, b) {
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const ca = a.charCodeAt(i);
    const cb = b.charCodeAt(j);
    if (isDigit(ca) && isDigit(cb)) {
      let ei = i;
      let ej = j;
      while (ei < a.length && isDigit(a.charCodeAt(ei))) ei += 1;
      while (ej < b.length && isDigit(b.charCodeAt(ej))) ej += 1;
      const va = a.slice(i, ei).replace(/^0+(?=\d)/, '');
      const vb = b.slice(j, ej).replace(/^0+(?=\d)/, '');
      if (va.length !== vb.length) return va.length - vb.length;
      if (va !== vb) return va < vb ? -1 : 1;
      i = ei;
      j = ej;
    } else {
      if (ca !== cb) return ca - cb;
      i += 1;
      j += 1;
    }
  }
  return (a.length - i) - (b.length - j);
}

/**
 * A name or a group's label as the page prints it: a string as itself; a number as its digits; null, undefined, true and
 * false as the empty name (a page prints nothing for them); anything else throws.
 * @param {unknown} name
 * @param {string} what
 * @returns {string}
 */
function printed(name, what) {
  if (typeof name === 'string') return name;
  if (typeof name === 'number') return String(name);
  if (name === null || name === undefined || name === true || name === false) return '';
  throw new TypeError(`lookOrder: a ${what} must be what the page prints, not ${typeof name}`);
}

/**
 * Compares two printed names A to Z as the rule words it; 0 where the rule counts them equal.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareNames(a, b) {
  return compareFolded(fold(printed(a, 'name')), fold(printed(b, 'name')));
}

/**
 * A new list of the things handed, A to Z by the name `nameOf` gives each; equal names in the order handed.
 * @template T
 * @param {readonly T[]} list
 * @param {(thing: T) => string} nameOf
 * @returns {T[]}
 */
export function orderByName(list, nameOf) {
  const keyed = list.map((thing, at) => ({ thing, at, key: fold(printed(nameOf(thing), 'name')) }));
  keyed.sort((x, y) => compareFolded(x.key, y.key) || x.at - y.at);
  return keyed.map((k) => k.thing);
}

/**
 * The things handed, by group: each group once, under the label `groupOf` gives; the groups A to Z by label, or in
 * the caller's `sequence` where it hands one (labels it does not hold follow, A to Z); the things whose label is empty in
 * one group after every named group, its label the empty string; the caller's `catchAll` labels after every other, in the
 * order named there; the members A to Z by `nameOf` inside each group.
 * @template T
 * @param {readonly T[]} list
 * @param {{ nameOf: (thing: T) => string, groupOf: (thing: T) => string,
 *   sequence?: readonly string[], catchAll?: readonly string[] }} how
 * @returns {{ label: string, members: T[] }[]}
 */
export function orderByGroup(list, how) {
  const { nameOf, groupOf, sequence = [], catchAll = [] } = how;
  /** @type {Map<string, T[]>} */
  const byLabel = new Map();
  for (const thing of list) {
    const label = printed(groupOf(thing), 'group label');
    const members = byLabel.get(label);
    if (members) members.push(thing);
    else byLabel.set(label, [thing]);
  }
  const labels = [...byLabel.keys()];
  const caught = new Set(catchAll);
  const inSequence = sequence.filter((l) => byLabel.has(l) && !caught.has(l));
  const sequenced = new Set(inSequence);
  const named = orderByName(labels.filter((l) => l !== '' && !sequenced.has(l) && !caught.has(l)), (l) => l);
  const unlabelled = byLabel.has('') && !sequenced.has('') && !caught.has('') ? [''] : [];
  const last = catchAll.filter((l, at) => byLabel.has(l) && catchAll.indexOf(l) === at);
  return [...new Set([...inSequence, ...named, ...unlabelled, ...last])].map((label) => ({
    label,
    members: orderByName(/** @type {T[]} */ (byLabel.get(label)), nameOf),
  }));
}

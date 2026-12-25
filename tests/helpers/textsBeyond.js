/**
 * tests/helpers/textsBeyond.js: WHAT THE PAGES' DIFFERENCE HOLDS AND A CHANGE DOES NOT TELL (CHRONICLE 2). One reading of it for the cases that mount the
 * dossier (everyDoor.jsx) and for the browser's (e2e/chronicle.spec.js). Not a test file.
 */
import { isSentence, plainWords, sidesOf } from '../../src/domain/changeLog/compareReadings.js';

/** A text with its marks and capitals off. */
export const bare = (/** @type {string} */ w) => plainWords(w.toLocaleLowerCase('en').replace(/[.,;:·()“”"‘’'–-]+/g, ' '));
const isCount = (/** @type {string} */ w) => !/\p{L}/u.test(w);
/** How often a text stands in a page's words. @param {string} words @param {string} text */
const often = (words, text) => (text ? ` ${words} `.split(` ${text} `).length - 1 : 0);
/** Pieces of the one list that the other does not hold, each as often as it is missing. @param {string[]} a @param {string[]} b */
function beyond(a, b) {
  const by = new Map();
  for (const w of b) by.set(w, (by.get(w) || 0) + 1);
  return a.filter((w) => { const n = by.get(w) || 0; if (n) by.set(w, n - 1); return !n; });
}

/** The lines that explain a page to its reader and say nothing of the settlement: they are no change of it. */
export const EXPLAINS = '.lk-dailylife-caption, [data-layer="dm"] .lk-power-caption, .lk-defense-caption, .lk-services-hint, .lk-houses-line.lk-i, [data-testid$="-ordinary-times"], [data-testid="substrate-conditions-note"], .lk-key';

/** A change's printed lines, each with the label it stands under: "Price:" over "Before: usual" says "Price: usual", and so does "Price: usual, now double" of either side.
 * @param {string[]} lines @returns {string[]} */
export function withLabels(lines) {
  let label = '';
  return lines.flatMap((l) => {
    const side = /^(?:Before|Now): (.*)$/is.exec(l);
    if (side) return [l, `${label} ${side[1]}`];
    label = l.endsWith(':') ? l : '';
    const both = /^([^:]*:) .*, now (.*)$/s.exec(l);
    return both ? [l, `${both[1]} ${both[2]}`] : [l];
  });
}

/** A conflict's name is one name, whichever side stands first (compareReadings.js, `sidesOf`), and a link to one side parts it for the browser: "Merchants against" and
 * "Military" are one text here, and the same text as "Military against Merchants". @param {string[]} pieces @returns {string[]} */
export function wholeConflicts(pieces) {
  /** @type {string[]} */
  const out = [];
  for (const piece of pieces) {
    if (out.length && (/(?:^|\s)against$/i.test(out[out.length - 1]) || /^against(?:\s|$)/i.test(piece))) out.push(`${out.pop()} ${piece}`);
    else out.push(piece);
  }
  return out.map((piece) => (/\S against \S/i.test(piece) && !isSentence(piece) ? sidesOf(piece) : piece));
}

/**
 * What of the pages' difference the entry does not hold, by page. A text that a new link only parts otherwise is the same text. A piece that is a list, two sides against each other, or a sentence built of parts, is held where each of its parts
 * that the other side does not print is held. Where the second side is a link the first ends in "against" ("Merchants against"), and the name in it is asked all the same.
 * RE-AIMED 2026-12-25: a pair that only changed its order, A against B then B against A, is one conflict (compareReadings.js :: sidesOf, 40e1dbb21); its names are still asked.
 * @param {Map<string, string[]>} was @param {Map<string, string[]>} now @param {(side: 'was' | 'now') => string} toldOn every text the change tells on one side, `bare`
 */
export function missingFrom(was, now, toldOn) {
  [was, now] = [was, now].map((side) => new Map([...side].map(([page, pieces]) => [page, wholeConflicts(pieces)])));
  const out = [];
  for (const [side, here, there] of /** @type {const} */ ([['was', was, now], ['now', now, was]])) {
    const told = toldOn(side);
    for (const [page, pieces] of here) {
      const others = there.get(page) || [];
      const [mine, theirs] = [pieces, others].map((side) => bare(side.join(' ')));
      const alone = beyond(pieces, others).filter((piece) => often(mine, bare(piece)) !== often(theirs, bare(piece)));
      const facing = beyond(others, pieces).map(bare).join(' \u0001 ');
      for (const piece of alone) {
        if (isCount(piece) || told.includes(bare(piece))) continue;
        const parts = piece.split(/\s*[,;·]\s*|\s+(?:and|against)(?:\s+|$)/).map(bare).filter((p) => p && !isCount(p) && !facing.includes(p) && !told.includes(p));
        if (parts.length) out.push(`${page} ${side}: ${piece}`);
      }
    }
  }
  return out;
}


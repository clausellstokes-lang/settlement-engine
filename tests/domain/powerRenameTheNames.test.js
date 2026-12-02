/**
 * tests/domain/powerRenameTheNames.test.js — POINT 124e, the fourteenth chair's ruling 124e-21 (READER 124e-2's fourth stopper):
 * A FRESH NAME THAT OPENS WITH "The", RENAMED AND PUT BACK.
 *
 * "Merchant Guilds hold the market." and "The Merchant Guilds hold the market." both become "The Iron Hand hold the market."; so
 * do "Military/Guard hold ..." and "The Guard hold ..." (a power with a short form). Without memory the way back cannot tell the
 * two births apart. Measured (results/124e-21/): of the two arm orders, the one built (the capital article arm first at a
 * sentence's head; the whole name first inside a sentence where the old name is itself "The <body>", 124e-16) leaves the fewer:
 * 0 leaves on the proof towns' records and server-built copies (the other order: 72), and on the generated grid 560 of 1,680
 * cells a "The" name. THE NAMED LIMIT (held here, so that a later cure turns this test, not a regression): after a power is
 * renamed to a name that begins with "The" and back, a sentence that named it may gain or lose the word "The" before its name,
 * and a power with a short form may come back under the other of its two names. Held for every cell: the same power at the
 * same place (only its written form may differ), never "The The", and a second round trip changes nothing more.
 */
import { describe, test, expect } from 'vitest';
import { PROSE_FORMS, powerNameAfterArticle, powerSentenceName } from '../../src/data/people/powerSentenceName.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';

/** @type {Record<string, (f: string) => string>} */
const POSITIONS = {
  leafStart: (f) => `${f} hold the market.`, afterStop: (f) => `Ask anyone. ${f} hold the market.`, afterBang: (f) => `Ask anyone! ${f} hold the market.`,
  afterQuery: (f) => `Who rules? ${f} hold the market.`, afterColon: (f) => `Ask anyone in the square: ${f} set the price.`, afterSemi: (f) => `Ask anyone; ${f} set the price.`,
  afterComma: (f) => `Ask anyone, ${f} set the price.`, afterQuote: (f) => `They say “${f} set the price.”`, afterAsciiQuote: (f) => `They say "${f} set the price."`,
  afterBracket: (f) => `The reeve (${f} set the price) waits.`, afterEmDash: (f) => `The reeve waits — ${f} set the price.`, afterEmDashTight: (f) => `The reeve waits—${f} set the price.`,
  afterHyphenDash: (f) => `The reeve waits - ${f} set the price.`, midClause: (f) => `Ask anyone about ${f} and wait.`,
};
const OLD = [...Object.keys(PROSE_FORMS), 'Merchant Guilds', 'Town Mayor', 'The Independent Bloc', 'The Highborn Circle'];
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** O renamed N and back, twice, in the record's prose home and the copy's own prose @param {string} text @param {string} O @param {string} N */
function roundTrips(text, O, N) {
  let r = /** @type {any} */ ({ name: 'Ripacolonia', powerStructure: { factions: [{ faction: O }] }, coherenceNotes: [{ note: text }] });
  let a = /** @type {any} */ ({ aiSettlement: { name: 'Ripacolonia', powerStructure: { factions: [{ faction: O }] }, thesis: text }, aiDailyLife: null });
  const step = (/** @type {string} */ from, /** @type {string} */ to) => {
    const n = clone(r); applyFactionRenameToSettlement(n, from, to, { storeKind: true });
    a = applyPowerRenameToAiData(a, powerRenameOfAiCopy(n, from, to, { storeKind: true })); r = n;
  };
  step(O, N); step(N, O); const once = [r.coherenceNotes[0].note, a.aiSettlement.thesis];
  step(O, N); step(N, O); const twice = [r.coherenceNotes[0].note, a.aiSettlement.thesis];
  return { once, twice };
}
/** the power's place in a text, whatever form names it there @param {string} t @param {string[]} forms */
const placeOf = (t, forms) => t.replace(new RegExp(forms.map(esc).join('|'), 'g'), '§');

describe('124e-21: THE ORDER BUILT returns the record\'s own sentence-head article form', () => {
  test('"The Merchant Guilds hold the market." (the leaf\'s start, as NAMES-1 writes it) to "The Iron Hand" and back: byte for byte', () => {
    for (const text of ['The Merchant Guilds hold the market.', 'Ask anyone. The Merchant Guilds hold the market.']) {
      expect(roundTrips(text, 'Merchant Guilds', 'The Iron Hand').once).toEqual([text, text]);
    }
  });
});

describe('124e-21: a "The"-opening name, renamed and put back (the limit named)', () => {
  for (const N of ['The Iron Hand', 'The Hand']) {
    test(`${N}: every cell is the same power at the same place; never "The The"; stable; 1,120 of 1,680 byte for byte`, () => {
      let byte = 0; let cells = 0; /** @type {string[]} */ const failures = [];
      for (const O of OLD) {
        const body = powerNameAfterArticle(O);
        const forms = [...new Set([O, `The ${body}`, `the ${body}`, powerSentenceName(O)])].sort((x, y) => y.length - x.length);
        for (const f of forms) for (const make of Object.values(POSITIONS)) for (const poss of ['', '\'s']) {
          const text = make(`${f}${poss}`);
          const { once, twice } = roundTrips(text, O, N);
          for (const got of once) {
            cells += 1;
            if (got === text) { byte += 1; continue; }
            if (placeOf(got, forms) !== placeOf(text, forms)) failures.push(`${O} ${N}: ${text} -> ${got}`);
          }
          if (once.some((t) => /\b[Tt]he [Tt]he\b/.test(t))) failures.push(`${O} ${N}: "The The" in ${once[0]}`);
          if (once[0] !== twice[0] || once[1] !== twice[1]) failures.push(`${O} ${N}: a second round trip moved ${text}`);
        }
      }
      expect(failures.slice(0, 6)).toEqual([]);
      expect(cells).toBe(1680);
      expect(byte).toBe(1120);
    });
  }
});

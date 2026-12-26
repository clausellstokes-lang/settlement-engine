/**
 * domain/display/oneHouseOrMany.js: ONE HOUSE OR MANY (the slip 247 of 2026-12-25). A city's adventurers have several guilds and a
 * metropolis has a network of hospitals, while the lines on Defence were written for the one hall and the one hospital of a town. Where
 * the live roster holds the many, a line that names the one says the many. Read by the threat rows (`threatAssessment.js`) and by the
 * desk's lines on the forces (`components/new/defenseDeskRead.js`); every other line, and every smaller place, is handed back as it came.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/placeLines.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { isMakersWords } from './makersWords.js';

/** @typedef {ReadonlyArray<readonly [RegExp, string]>} Rows each line's words for one, and for many, the longest first */
/** @type {Readonly<Record<string, Rows>>} the house's stored name -> its rows */
const MANY = Object.freeze({
  "Multiple adventurers' guilds": /** @type {Rows} */ ([
    // ROUND 2, force (11): the lines of the safety profile, each written whole for the many, so that no verb or pronoun is left to a row of its own
    [/The adventurers['’] charter hall sends people out against threats\. It deals with monsters and serious trouble, but seldom with ordinary crime\./g, 'The adventurers\' guilds send people out against threats. They deal with monsters and serious trouble, but seldom with ordinary crime.'],
    [/The adventurers['’] charter hall takes bounty work against threats, as far as the purse runs\. It deals with monsters and serious trouble, but seldom with ordinary crime\./g, 'The adventurers\' guilds take bounty work against threats, as far as the purse runs. They deal with monsters and serious trouble, but seldom with ordinary crime.'],
    [/The adventurers['’] charter hall takes bounty work against threats, but the coin for bounties runs short\. It deals with monsters and serious trouble, but seldom with ordinary crime\./g, 'The adventurers\' guilds take bounty work against threats, but the coin for bounties runs short. They deal with monsters and serious trouble, but seldom with ordinary crime.'],
    [/The adventurers['’] charter hall handles threats the watch cannot\./g, 'The adventurers\' guilds handle threats the watch cannot.'],
    [/The adventurers['’] charter hall takes the jobs that need hunters\./g, 'The adventurers\' guilds take the jobs that need hunters.'],
    [/\bOffenders the adventurers['’] charter hall catches\b/g, 'Offenders the adventurers\' guilds catch'],
    [/\bThe (?:adventurers['’] )?charter hall (handles|sends)\b/g, 'The adventurers\' guilds $1'],
    [/\bthe charter hall sends\b/g, 'the adventurers\' guilds send'],
    [/\bThe charter hall deals with threats from outside and leaves this alone\b/g, 'The adventurers\' guilds deal with threats from outside and leave this alone'],
    [/\bIt deals with monsters and serious trouble, but seldom with ordinary crime\b/g, 'They deal with monsters and serious trouble, but seldom with ordinary crime'],
    [/\bThe adventurers['’] charter hall takes bounty work\b/g, 'The adventurers\' guilds take bounty work'],
    [/\bThe adventurers['’] charter hall takes the jobs that need hunters\b/g, 'The adventurers\' guilds take the jobs that need hunters'],
    [/\bThe charter hall can\b/g, 'The adventurers\' guilds can'],
    [/\bThe charter hall at (.+?) keeps a book\b/g, 'The adventurers\' guilds at $1 keep a book'],
    [/\bThe charter hall at (.+?) takes up only what is posted there\. If nobody posts a trouble, the hall never hears of it\./g, 'The adventurers\' guilds at $1 take up only what is posted there. If nobody posts a trouble, the guilds never hear of it.'],
    [/\bkeeps a chartered hall for trouble that ordinary arms cannot handle, and the hall is busy\b/g, 'keeps adventurers\' guilds for trouble that ordinary arms cannot handle, and they are busy'],
    [/\bwalking into (.+?)['’]s charter hall finds\b/g, 'walking into an adventurers\' guild at $1 finds'],
    [/(^|[.!?] )([^.!?]+?)['’]s charter hall is where\b/g, '$1The adventurers\' guilds at $2 are where'],
    [/\bgo up at (.+?)['’]s charter hall and\b/g, 'go up at the adventurers\' guilds at $1 and'],
    [/\bthe charter hall\b/g, 'the adventurers\' guilds'],
    [/\bThe adventurers' guilds handles\b/g, 'The adventurers\' guilds handle'],
    [/\bThe adventurers' guilds sends\b/g, 'The adventurers\' guilds send'],
  ]),
  'Hospital network': /** @type {Rows} */ ([
    [/\bThe hospital can isolate\b/g, 'The hospitals can isolate'],
    [/\bcan be isolated in the hospital\b/g, 'can be isolated in the hospitals'],
  ]),
});

/** The rows of the houses this place has many of. @param {unknown} record @returns {ReadonlyArray<readonly [RegExp, string]>} */
const rowsOf = (record) => liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record))
  .flatMap((h) => { const name = String(/** @type {{ name?: unknown } | null} */ (h)?.name ?? ''); return Object.hasOwn(MANY, name) ? MANY[name] : []; });

/** A line as this place says it. @template T @param {T} line @param {unknown} record @returns {T} */
export function saidOfMany(line, record) {
  if (typeof line !== 'string' || !/hall|hospital/.test(line) || isMakersWords(record, line)) return line;
  return /** @type {T} */ (/** @type {unknown} */ (rowsOf(record).reduce((out, [re, said]) => out.replace(re, said), /** @type {string} */ (line))));
}

/** A desk's answer with every line in it so said: the same object where none moves. @template T @param {T} answer @param {unknown} record @returns {T} */
export function eachSaidOfMany(answer, record) {
  if (typeof answer === 'string') return saidOfMany(answer, record);
  if (!answer || typeof answer !== 'object') return answer;
  const entries = Object.entries(answer), said = entries.map(([, v]) => eachSaidOfMany(v, record));
  if (said.every((v, i) => v === entries[i][1])) return answer;
  return /** @type {T} */ (Object.freeze(Array.isArray(answer) ? said : Object.fromEntries(entries.map(([k], i) => [k, said[i]]))));
}

/**
 * domain/editKit/ready/handful.js: WHAT EVERY READY TEXT PASSES, WHATEVER ITS KIND (QUILLS 2), and the turn's five out of what passes.
 *   - its size's own word (`speakTierNoun`) and its culture's own (`churchLineShown`): a pick stands as words, and no page reads it again;
 *   - where the dead are burned, nothing that speaks of a grave still;
 *   - no token left unfilled, no more letters than a field may hold;
 *   - never a text the settlement prints already, by its record or by its maker's own words elsewhere, nor another of the list;
 *   - the house's spelling, once it is chosen (`speltSo`);
 *   - the record's own battery (`recordBatteryFindings`): beside the record it raises nothing the record did not raise.
 * The order is the settlement's own (its seed and the address), the texts least like those before them first, so a turn follows the turn before it and no text stands twice.
 */
import { createPRNG } from '../../../kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../../kernel/rngContext.js';
import { fnv1a32, mix32 } from '../../../kernel/proseHash.js';
import { withPresumptionLedger } from '../../facts/presumptionLedger.js';
import { filterDeclared, lineText } from '../../facts/drawDeclared.js';
import { factsOf } from '../../facts/factsOf.js';
import { speakTierNoun } from '../../display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../../display/stateProse/weaveBlock.js';
import { churchLineShown } from '../../display/churchLinesElsewhere.js';
import { burnsItsDead, speaksOfGraves } from '../../display/riteOfTheDead.js';
import { curly } from '../../display/townText.js';
import { liveInstitutions } from '../../institutions/institutionRoster.js';
import { recordBatteryFindings } from '../../../generators/recordBatteryFindings.js';

/** @typedef {import('./index.js').ReadyText} ReadyText */
/** @typedef {{ field: Array<string|number>, words: string, stands?: boolean }} Row  `stands`: a word laid as it stands, so no repeat */
/** @typedef {{ lay: Row[], words: string, lead?: string, kin?: string, choice?: Record<string, string|null> }} Ready  `lead`: the name its words open with; `kin`: what several wordings of one thing share, so that a handful holds one of them; `choice`: as index.js has it */

/** How many stand at a time (the owner's word of 2026-12-22, about 13:58 UTC: "just five below drawn from all available pools"). */
export const HANDFUL = 5;
/** The letters one field may hold. */
export const FIELD_LETTERS = 4000;

/** @param {any} settlement @returns {string} the settlement's own seed */
export const seedOf = (settlement) => String(settlement?._seed ?? settlement?.config?._seed ?? settlement?.id ?? settlement?.name ?? '');

/** The houses a writer reads: a ruined one holds nothing any more. @param {any} settlement @returns {any[]} */
export const housesOf = (settlement) => liveInstitutions(settlement);

/**
 * The engine asked on a stream of its own; whatever stream stood before stands again, and no line is noted as printed.
 * @template T @param {string} key @param {() => T} ask @returns {T}
 */
export function onReadyStream(key, ask) {
  const before = setActiveRng(createPRNG(key));
  try { return withPresumptionLedger(ask).result; } finally { clearActiveRng(before); }
}

/**
 * What a writer says when it is asked again and again, each time on a stream of its own: every different text, in the order said.
 * @param {string} key @param {number} times @param {(key: string) => unknown} ask a text, a list of texts, or nothing @returns {string[]}
 */
export function saidOver(key, times, ask) {
  /** @type {Set<string>} */
  const said = new Set();
  for (let i = 0; i < times; i += 1) for (const t of [onReadyStream(`${key}::${i}`, () => ask(`${key}::${i}`))].flat()) if (typeof t === 'string' && t.trim()) said.add(t);
  return [...said];
}

/** Texts that fill the one field that was asked for. @param {Array<string|number>} field @param {ReadonlyArray<string>} texts @returns {Ready[]} */
export const asWords = (field, texts) => texts.map((words) => ({ lay: [{ field, words }], words }));

/**
 * The house's own ready lines (data/readyLines) that hold true here, in the table's order: a line is plain words, or words with the
 * facts they need (`facts/factVocabulary.js`); a line that needs what the record does not hold is not offered.
 * @param {any} settlement @param {ReadonlyArray<string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }> | undefined} rows
 * @param {string} id the table's name and key @returns {string[]}
 */
export const linesHere = (settlement, rows, id) => (rows ? filterDeclared(rows, { facts: () => factsOf(settlement), poolId: `ready:${id}`, surface: 'overview', drawKind: 'A' }).map((line) => String(lineText(line))) : []);

/** A text in the settlement's own words: its size's and its culture's. @param {any} settlement @param {string} text */
export const spoken = (settlement, text) => String(churchLineShown(speakTierNoun(text, tierNounFor(settlement.tier)), settlement)).trim();

/** A text as it is compared: its letters alone. @param {unknown} v */
export const bare = (v) => String(v ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/**
 * Every text the settlement holds, as it is compared; what stands under a key of bookkeeping is no text.
 * @param {unknown} settlement @param {ReadonlyArray<string>} [but] texts, as they are compared, that do not count @returns {{ has: (text: string) => boolean }}
 */
export function printedIn(settlement, but = []) {
  /** @type {string[]} */
  const all = [];
  (function walk(/** @type {any} */ v) {
    if (typeof v === 'string') { if (v.includes(' ') && !but.includes(bare(v))) all.push(bare(v)); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) if (!k.startsWith('_')) walk(v[k]);
  })(settlement);
  const whole = `\n${all.join('\n')}\n`;
  // a line of four words or more is printed wherever it stands inside another text; a shorter one only where it is the whole of one
  return { has: (text) => { const b = bare(text); return b !== '' && whole.includes(b.split(' ').length > 3 ? b : `\n${b}\n`); } };
}

/**
 * The house's spelling of the words the town's stored voice still holds in the other one: a ready text is laid as the maker's own
 * words, so it is spelt as the pages are. What is compared with the settlement above is compared as it is stored.
 * @type {Readonly<Record<string, string>>}
 */
export const HOUSE_SPELLING = Object.freeze({
  aging: 'ageing', center: 'centre', centers: 'centres', judgment: 'judgement', judgments: 'judgements', labor: 'labour', laborer: 'labourer', laborers: 'labourers',
  maneuver: 'manoeuvre', maneuvered: 'manoeuvred', maneuvering: 'manoeuvring', maneuvers: 'manoeuvres', neighborhood: 'neighbourhood', neighborhoods: 'neighbourhoods',
  traveled: 'travelled', traveler: 'traveller', travelers: 'travellers', traveling: 'travelling',
});
const HELD_SO = new RegExp(`\\b(?:${Object.keys(HOUSE_SPELLING).join('|')})\\b`, 'gi');
/** A text in the house's spelling, its capital kept. @param {string} text */
export const speltSo = (text) => text.replace(HELD_SO, (w) => { const to = HOUSE_SPELLING[w.toLowerCase()]; return w[0] === w[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to; });

/** A text as the pages print it: it is laid as the maker's own words, which are printed as they stand. @param {string} text */
const asPrinted = (text) => curly(speltSo(text));

/**
 * @param {import('./index.js').Asked & { said?: unknown, own?: ReadonlyArray<string> }} asked `said`, `own`: as the door is handed them
 * @param {Ready[]} rows every text the kind has @param {number} turn
 * @returns {{ texts: ReadyText[], more: boolean }}
 */
export function handfulOf({ settlement, address, said, own }, rows, turn) {
  const speak = (/** @type {string} */ t) => spoken(settlement, t);
  const books = [printedIn(settlement), ...(said ? [printedIn(said, (own || []).map(bare))] : [])];
  const printed = { has: (/** @type {string} */ text) => books.some((b) => b.has(text)) };
  const key = `${seedOf(settlement)}::ready::${address}`;
  const burns = burnsItsDead(settlement);
  /** @type {Set<string>} */
  const held = new Set();
  const fit = rows
    .map((r) => ({ lay: r.lay.map((l) => ({ ...l, words: speak(l.words) })), words: speak(r.words), lead: r.lead && speak(r.lead), kin: r.kin, choice: r.choice }))
    .filter((r) => {
      // where the dead are burned, a line that still speaks of a grave after the door is no line of this place
      if (burns && [r.words, ...r.lay.map((l) => l.words)].some(speaksOfGraves)) return false;
      const id = bare(r.words);
      const first = r.lay.find((l) => l.words)?.words;
      if (!id || !first || held.has(id) || r.lay.some((l) => l.words.length > FIELD_LETTERS || /[{}]|undefined|\[object/.test(l.words))) return false;
      if (r.lay.some((l) => l.words && !l.stands && printed.has(l.words))) return false;
      held.add(id);
      return true;
    })
    .map((r) => ({ r, at: mix32(fnv1a32(`${key}::${r.words}`)) }))
    .sort((a, b) => b.at - a.at || (a.r.words < b.r.words ? -1 : 1))
    .map(({ r }) => ({ lay: r.lay.map(({ field, words }) => ({ field, words })), words: r.words, lead: r.lead, kin: r.kin, choice: r.choice }));
  const need = (turn + 1) * HANDFUL + 1;
  const passed = trueBeside(settlement, unlikeFirst(fit), need);
  const spelt = (/** @type {ReadyText} */ r) => ({ lay: r.lay.map((l) => ({ ...l, words: asPrinted(l.words) })), words: asPrinted(r.words), ...(r.lead ? { lead: asPrinted(r.lead) } : {}), ...(r.choice ? { choice: r.choice } : {}) });
  return { texts: passed.slice(turn * HANDFUL, (turn + 1) * HANDFUL).map(spelt), more: passed.length >= need };
}

/** A text's sentences, as they are compared. @param {string} text */
const sentencesOf = (text) => text.split(/(?<=[.!?][\u201d"]?)\s+/u).map(bare).filter(Boolean);

/**
 * FIVE THAT DIFFER: a text of several sentences is composed of parts, so two of them can say nearly the same. The next one is always the
 * one that shares the fewest sentences with the four before it, and tells of no thing they tell of where another does not; between
 * equals the settlement's own order stands.
 * @param {(ReadyText & { kin?: string })[]} fit @returns {ReadyText[]}
 */
function unlikeFirst(fit) {
  const left = fit.map((r) => ({ r, says: [...sentencesOf(r.words), ...(r.kin ? [`of ${r.kin}`] : [])] }));
  if (left.every(({ says }) => says.length < 2)) return fit;
  /** @type {typeof left} */
  const out = [];
  while (left.length) {
    const near = new Set(out.slice(1 - HANDFUL).flatMap(({ says }) => says));
    const shared = left.map(({ says }) => says.filter((one) => near.has(one)).length);
    out.push(left.splice(shared.indexOf(Math.min(...shared)), 1)[0]);
  }
  return out.map(({ r }) => r);
}

/**
 * The first `need` of these the record's battery finds nothing in, in order. A whole handful is asked at once, and one by one only
 * where the handful raises something.
 * @param {any} settlement @param {ReadyText[]} fit @param {number} need @returns {ReadyText[]}
 */
function trueBeside(settlement, fit, need) {
  if (!fit.length) return [];
  const findings = (/** @type {ReadyText[]} */ some) => new Set(recordBatteryFindings(some.length ? { ...settlement, readyTexts: some.map((r) => r.lay.map((l) => l.words)) } : settlement)
    .map((/** @type {any} */ f) => `${f.path}::${f.evidence ?? f.detail}`));
  const known = findings([]);
  const clean = (/** @type {ReadyText[]} */ some) => [...findings(some)].every((f) => known.has(f));
  /** @type {ReadyText[]} */
  const out = [];
  for (let i = 0; out.length < need && i < fit.length;) {
    const some = fit.slice(i, i + need - out.length);
    i += some.length;
    out.push(...(clean(some) ? some : some.filter((r) => clean([r]))));
  }
  return out;
}

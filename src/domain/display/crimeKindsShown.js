/**
 * crimeKindsShown.js: THE KINDS OF CRIME, EACH WITH ITS LINES, ONE READING FOR THE PAGE AND THE PRINT
 * (row 1508). The Defence page and the printed Defence chapter print the same kinds with the same
 * sentences. The two sentence helpers moved here from the page (`components/new/tabs/DefenseTab.jsx`).
 *
 * It reads the record it is handed and nothing else: a copy the maker has hidden the criminal
 * architecture on carries no kinds, so none is said. Pure: no draw, no clock, no write.
 * @enforced-by tests/pdf/crimeSaidInPrint.test.jsx
 */
import { crimeOfMagicLine } from '../crimeOfMagic.js';
import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { crimeKindShown, organizedShown } from './defenceWordsShown.js';
import { orderByName } from './nameOrder.js';

/**
 * X-50: `text` without the sentences `printed` already carries verbatim — only a boilerplate
 * sentence (eight words or more, the soak battery's floor) is dropped, so a short shared phrase
 * stays where it is. `text` comes back unchanged when nothing repeats.
 * @param {unknown} text @param {unknown} printed
 * @returns {string}
 */
export function sentencesNotIn(text, printed) {
  const t = typeof text === 'string' ? text : '';
  const p = typeof printed === 'string' ? printed : '';
  if (!t || !p) return t;
  const sentences = t.split(/(?<=[.!?])\s+/);
  const kept = sentences.filter((x) => !(x.trim().split(/\s+/).length >= 8 && p.includes(x.trim())));
  return kept.length === sentences.length ? t : kept.join(' ');
}

/**
 * ⛔ THE PAGE NEVER CUTS A SENTENCE IN THE MIDDLE (R3-TABS, the chair's ruling of 2026-11-13; round three's cut
 * #1274 #1389 #718 #817 #1174 #1082). The crime-pattern rows were cut with `truncateAtWord(desc, 200)` and printed
 * "The settlement's gates and walls are…" (339 of 1,657 rows on 884 births at 9e57f5023). `text` up to its last
 * whole sentence within `maxChars`; the whole text where no sentence ends within it.
 * @param {unknown} text @param {number} maxChars
 * @returns {string}
 */
export function wholeSentencesWithin(text, maxChars) {
  const t = typeof text === 'string' ? text.trim() : '';
  if (t.length <= maxChars) return t;
  const head = t.slice(0, maxChars + 1);
  const ends = [...head.matchAll(/[.!?][\x22\x27)\]]?(?=\s|$)/g)]; // the closing quotes as \x22 \x27: a bare quote in this literal opened a string for the source scan of the mount walker
  const last = ends[ends.length - 1];
  return last ? t.slice(0, last.index + last[0].length) : t;
}

/** SLIPS (181): beside a ring that puts down chance violence, the line of the petty crime names none; a record born before 2026-12-25 holds the older words. @param {unknown} desc @returns {unknown} */
const chanceViolenceSaidNow = (desc) => (typeof desc === 'string'
  ? desc.replace(/^Petty theft, small frauds and chance violence (go on all the time, mostly the work of)/, 'Petty theft and small frauds $1') : desc);

/**
 * A crime's line as this settlement prints it, one reading for the page and the print: first as the place lets it stand (`crimeDescShown`, below), then by who
 * works magic, then by the house of worship.
 * @param {unknown} desc the line as stored @param {unknown} settlement @returns {unknown}
 */
export const crimeLineShown = (desc, settlement) => organizedShown(churchLineShown(crimeOfMagicLine(crimeDescShown(desc, settlement), settlement), /** @type {never} */ (settlement)));

/** The longest a kind's lines run, in letters: whole sentences up to it. */
const LINES_WITHIN = 200;

/**
 * Each kind of crime the record holds, with its lines in this town's words. A sentence the paragraph
 * on public order already says is not said again (X-50); the kind keeps its name and the rest.
 * @param {unknown} settlement the record the page is handed
 * @param {string | null | undefined} orderLine the paragraph on public order as printed on the same page
 * @returns {Array<{ type: string, said: string }>} A to Z by the kind as printed; `said` is empty where nothing is left to say
 */
export function crimeKindsShown(settlement, orderLine) {
  const kinds = /** @type {{ economicState?: { safetyProfile?: { crimeTypes?: unknown } | null } | null } | null | undefined} */ (settlement)
    ?.economicState?.safetyProfile?.crimeTypes;
  return orderByName((Array.isArray(kinds) ? kinds : []).filter((k) => k && typeof k === 'object').map((k) => ({
    type: crimeKindShown(k.type),
    said: wholeSentencesWithin(sentencesNotIn(crimeLineShown(k.desc, settlement), orderLine), LINES_WITHIN),
  })), (k) => k.type);
}

// ── ROUND 1 (2026-12-25; docs/chair/2026-12-25/round-1/defence.md) ──
import { courtSaidByItsName, tollTakenHere } from './defenceTruths.js';
import { crimeNamedAsItStands, hallAsItStands } from './forceTruths.js'; // ROUND 2 (3, 7)
import { orderForceOf } from '../facts/orderForce.js'; import { crisisOf } from '../facts/crisisKind.js'; import { isMakersWords } from './makersWords.js';
/** A kind's stored line as the place lets it stand: the one reading of the page and the print. @template T @param {T} desc @param {unknown} settlement @returns {T} */
export const crimeDescShown = (desc, settlement) => /** @type {T} */ (isMakersWords(/** @type {never} */ (settlement), /** @type {never} */ (desc)) ? desc : smugglersComeIn(courtSaidByItsName(crimeNamedAsItStands(hallAsItStands(chanceViolenceSaidNow(desc), settlement), settlement), settlement), settlement));
/**
 * How the smugglers come in, as the place lies, and who can tell a stranger: goods that come through the port do not pass the gates (3), a
 * toll stands on an open way in (4), and nobody keeps order where no force stands (8). The stored line stays as drawn.
 * @template T @param {T} desc @param {unknown} settlement @returns {T}
 */
function smugglersComeIn(desc, settlement) {
  if (typeof desc !== 'string') return desc;
  /** @type {string} */ let out = desc.replace("What food there is goes to whoever can pay the holder's price.", 'Food is sold to whoever can pay the most.'); // the food in store is the Food endurance line's to say
  const byShip = !/ overland\./.test(out); // the forge says one or the other
  if (byShip) out = out.replace(/ They get past the gates(?: and walls)? by bribing officials, by hidden ways in, or when the shift changes\./, ' They get past the port officials with bribes, or when the shift changes.');
  if (/There are no gates, so goods come and go easily\./.test(out) && tollTakenHere(/** @type {Parameters<typeof tollTakenHere>[0]} */ (settlement))) out = out.replace('There are no gates, so goods come and go easily.', 'There are no gates, and they know how to slip past the toll.');
  if (/Those who keep order have trouble telling them from residents\./.test(out) && !orderForceOf(settlement).kept) out = out.replace('Those who keep order have trouble telling them from residents.', 'It is hard to tell them from residents.');
  // ROUND 2 (force, 4): occupiers keep order and hold the works, so neither a missing guard nor the garrison's walls says why the gang is left alone
  if (crisisOf(/** @type {Parameters<typeof crisisOf>[0]} */ (settlement)).has('occupied')) out = out.replace(/ (?:There is no guard, and nobody stands in the way|The garrison knows about it, but the walls and gates come first, and little is done inside them)\./, '');
  return /** @type {T} */ (/** @type {unknown} */ (out));
}

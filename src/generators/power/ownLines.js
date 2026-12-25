/**
 * power/ownLines.js: A POWER'S OWN LINE IS SO WHERE THE POWER STANDS, on the finished figures (the coherence pass of 2026-12-24).
 *
 * The power step writes a power's line from its raw figure and lowers a claim its word denies (claimStanding.js); the houses, the crisis
 * and the unity of its people then move the figure on; it writes by the size and the settings, whatever houses stand. So these lines may
 * come out untrue, and a ready line of the power's kind, true wherever a power stands (data/powerDescriptionLines.js), takes their place:
 *   - the ruler's own (seatedRoster.js :: HOLDER_LINES) on a power that does not rule;
 *   - a line of little say on a power whose word is Significant or more;
 *   - the lord's household "though other powers hold more practical influence", where none is stronger;
 *   - a line that speaks of what does not stand here (RESTS_ON): the watch, the garrison, the church and its institutions, the clergy, the
 *     guilds of a craft; and "No watch or patrol stands here", where somebody armed does;
 *   - the line of Religion as the ruler, "clergy are administrators as much as priests", where nobody of the clergy stands.
 * A sentence a crisis added that speaks of armed people or of the clergy (CRISIS_RESTS_ON) goes where none stand; it comes back with them,
 * for a change that brings them works the powers anew. Every other sentence after the line stays.
 *   - a second armed company's line, where nobody armed stands; it is there again when somebody does.
 * `ownLinesToday` adds the lines that go both ways (the clergy's weight, the practitioners, the shadows), the word's own line and the seat's
 * words, for a birth's end and for a change alike (cardsToday.js).
 * Under the grid's law alone. No draw: the same settlement gives the same power the same line.
 * @enforced-by tests/generators/power/ownLines.test.js
 */
import { BLOC_LINES } from '../../data/blocNames.js';
import { POWER_DESCRIPTION_LINES } from '../../data/powerDescriptionLines.js';
import { nativeSemanticNames } from '../../domain/content/customContentSemanticAuthority.js';
import { activeCrisisTypes } from '../../domain/facts/crisisKind.js';
import { defenceOf } from '../../domain/facts/defence.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { liveInstitutionNames } from '../../domain/facts/liveInstitutionNames.js';
import { settleClergyAfterTransfer } from '../../domain/factions/clergyLines.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { magicPractitioners } from '../../domain/magicReliance.js';
import { powerOfRow, rowOfKind } from '../../domain/seat/majorPowers.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { ARCANE_WITHOUT_PRACTITIONERS, inSeatWords, littleSayOf, settleClaimsToFinalLabel, settleShadowsToWord } from './claimStanding.js';
import { HOLDER_LINES } from './seatedRoster.js';

/** @typedef {Record<string, any>} Rec */

/** Each power of the grid -> the ready lines of its kind; the folk are the Elders of a small place and the Officials of a larger one. */
const READY = Object.freeze({
  merchants: 'Merchants', artisans: 'Artisans', mages: 'Arcane', religion: 'Religion', military: 'Military', nobility: 'Nobility', crime: 'Organized Crime',
});
/** The words of strength beside which "little weight" is not so. */
const OF_WEIGHT = new Set(['Significant', 'Strong', 'Dominant']);
/** The words beside which "genuine political weight" is not. */
const OF_LITTLE_WEIGHT = new Set(['Minor', 'Suppressed']);
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);
const LORDS_HOUSEHOLD = rowOfKind('noble', 'village').desc;
/** "listened to when trouble comes and seldom before": while a crisis stands, trouble has come. */
const WHEN_TROUBLE_COMES = rowOfKind('military', 'town').desc;

const craftGuildStands = (/** @type {Rec} */ s) => liveInstitutions(s).some((i) => /\bguilds?\b/i.test(String(i?.name ?? '')) && /craft/i.test(String(i?.category ?? '')));

/** @typedef {{ watch: boolean, garrison: boolean, armed: boolean, church: boolean, clergy: boolean, guilds: boolean }} Stands */
/** One of the clergy by the title they bear, also where the title is written with its article ("the priest"). */
const OF_THE_CLERGY = /^(?:the )?(?:(?:senior|village|high|parish) )?(?:archbishop|bishop|patriarch|priest|priestess|abbot|abbess|chaplain)$/i;
/** What stands here of all that the lines below speak of, each asked of the one reader of its kind. @param {Rec} s @returns {Stands} */
export function standsHere(s) {
  const { watch, garrison, militia, mercenary } = defenceOf(s);
  const { hasChurch, seniorCleric } = factsOf(s).faith;
  const clergy = hasChurch || seniorCleric !== null || (Array.isArray(s.npcs) && s.npcs.some((/** @type {Rec} */ n) => OF_THE_CLERGY.test(String(n?.role ?? '')))) || liveInstitutionNames(s).some((name) => /^priest \(resident\)/i.test(name));
  return { watch, garrison, armed: watch || garrison || militia || mercenary, church: hasChurch, clergy, guilds: craftGuildStands(s) };
}
/**
 * The power step's lines that rest on what stands here (rulingStructure.js, militaryForceLine.js), each with what makes it so. An army of
 * genuine weight needs a garrison and a word that bears it out; where a watch stands, the line of the lower word is the watch's (claimStanding.js).
 * @type {ReadonlyArray<readonly [RegExp, (here: Stands, row: Rec, small: boolean) => boolean]>}
 */
const RESTS_ON = Object.freeze([
  [/^(?:Town|City) watch; [^.]*\./, (/** @type {Stands} */ here) => here.watch],
  [/^Standing army [^.]*\./, (/** @type {Stands} */ here, /** @type {Rec} */ row) => here.garrison && (here.watch || !OF_LITTLE_WEIGHT.has(String(row.powerLabel)))],
  // a word below Significant denies the commander's weight; where a watch stands in a town the line of the lower word is the watch's, as above
  [/^Significant military [^.]*\./, (/** @type {Stands} */ here, /** @type {Rec} */ row, small) => here.armed && ((here.watch && !small) || !OF_LITTLE_WEIGHT.has(String(row.powerLabel)))],
  [/^(?:Small for a place of this size|Undermanned and underfunded|Kept small before the war|Part-time armed volunteers|Armed patrol)\b[^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/^No watch or patrol stands here; [^.]*\./, (/** @type {Stands} */ here) => !here.armed],
  [/^(?:The \w+ priest is|The local clergy serve|Clergy are present|Clergy operate here) [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/^(?:Church institutions|Church holds|Clergy and church institutions|Major church institutions [^.]*\.) [^.]*\./, (/** @type {Stands} */ here) => here.church],
  [/^(?:Well-organi[sz]ed craft guilds|Craft guilds|Artisan guilds) [^.]*\./, (/** @type {Stands} */ here) => here.guilds],
]);

/**
 * The sentences a crisis adds (stressFactions.js) that say what armed people or the clergy do, each with who must stand for it.
 * @type {ReadonlyArray<readonly [RegExp, (here: Stands) => boolean]>}
 */
const CRISIS_RESTS_ON = Object.freeze([
  [/ Fully deployed for containment\. [^.]* are being asked to do things [^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/ The institution's charitable work among new arrivals [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/ The pastoral burden of wartime [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/ Losing congregation to the new faith faster than leadership acknowledges publicly\./, (/** @type {Stands} */ here) => here.clergy],
]);

/** The ready line this settlement gives a power, always the same one; null for a power of no kind. @param {Rec} s @param {Rec} row @returns {string | null} */
function readyLineOf(s, row) {
  const power = powerOfRow(row);
  const kind = !power && row.of === 'military' ? 'Military' : power === 'folk' ? (SMALL.includes(String(s.tier)) ? 'Elders' : 'Officials') : power && Object.hasOwn(READY, power) ? READY[/** @type {keyof typeof READY} */ (power)] : null;
  const lines = kind ? POWER_DESCRIPTION_LINES[/** @type {keyof typeof POWER_DESCRIPTION_LINES} */ (kind)] : null;
  return lines ? lines[fnv1a32(`${s._seed ?? s.id ?? s.name ?? ''}:${row.faction}`) % lines.length] : null;
}

/** The line a power's description opens with, where it is not so of the power that stands there, beside the ruler or as the ruler. @param {Rec} row @param {Rec[]} rows @param {boolean} trouble does a crisis stand? @param {Stands} here @param {boolean} small a village or smaller? @returns {string | null} */
function untrueLineOf(row, rows, trouble, here, small) {
  const desc = String(row.desc);
  if (row.isGoverning === true) return !here.clergy && desc.startsWith(HOLDER_LINES.religion) ? HOLDER_LINES.religion : null; // the ruler's line is its own; one speaks of the clergy
  return Object.values(HOLDER_LINES).find((line) => desc.startsWith(line))
    ?? (OF_WEIGHT.has(String(row.powerLabel)) && !(trouble && desc.startsWith(WHEN_TROUBLE_COMES)) ? littleSayOf(desc) : null)
    ?? (desc.startsWith(LORDS_HOUSEHOLD) && rows.every((r) => r === row || !(Number(r.power) > Number(row.power))) ? LORDS_HOUSEHOLD : null)
    ?? (row.of === 'military' && !here.armed && desc.startsWith(BLOC_LINES.military) ? BLOC_LINES.military : null)
    ?? RESTS_ON.map(([line, so]) => (so(here, row, small) ? null : line.exec(desc)?.[0])).find(Boolean) ?? null;
}

/**
 * The powers' rows, each with an own line that is so; the same row where it was.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @returns {Rec[]}
 */
export function withTrueOwnLines(s, rows) {
  if (!ruledByTheGrid(s)) return rows;
  const [trouble, here] = [activeCrisisTypes(s).length > 0, standsHere(s)];
  return rows.map((row) => {
    if (!row || typeof row.desc !== 'string') return row;
    const [untrue, ready] = [untrueLineOf(row, rows, trouble, here, SMALL.includes(String(s.tier))), readyLineOf(s, row)];
    if (row.of === 'military' && here.armed && ready && row.desc.startsWith(ready)) return { ...row, desc: BLOC_LINES.military + row.desc.slice(ready.length) };
    const lined = untrue && ready ? ready + row.desc.slice(untrue.length) : row.desc;
    const desc = row.isGoverning === true ? lined : CRISIS_RESTS_ON.reduce((said, [sentence, so]) => (so(here) ? said : said.replace(sentence, '')), lined);
    return desc === row.desc ? row : { ...row, desc };
  });
}

/**
 * EVERY OWN LINE AS IT IS SO TODAY, on the finished figures and the seat as it stands: the line true where the power stands, the line of its
 * word, and the council named only where one sits. A birth's end and every change ask it, so the two give one card.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @returns {Rec[]} the powers with those lines, copies where one moves
 */
export function ownLinesToday(s, rows) {
  if (!ruledByTheGrid(s)) return rows;
  const council = ['council', 'assembly'].includes(s.powerStructure?.seat?.way);
  const both = rows.map((row) => (typeof row?.desc === 'string' ? { ...row } : row));
  settleClergyAfterTransfer(both, new Set(both), undefined);
  settleShadowsToWord(both);
  const works = magicPractitioners(s).length > 0;
  for (const row of both) if (typeof row?.desc === 'string') row.desc = ARCANE_WITHOUT_PRACTITIONERS.reduce((said, [line, twin]) => said.replace(works ? twin : line, works ? line : twin), row.desc);
  const told = withTrueOwnLines(s, both).map((row) => (typeof row?.desc === 'string' ? { ...row } : row));
  settleClaimsToFinalLabel(told, new Set(told), String(s.tier || ''), nativeSemanticNames(liveInstitutions(s)).map((name) => String(name).toLowerCase()));
  return told.map((row, i) => {
    const desc = row?.isGoverning === true || typeof row?.desc !== 'string' ? row?.desc : inSeatWords(row.desc, council);
    return desc === rows[i]?.desc ? rows[i] : { ...row, desc };
  });
}

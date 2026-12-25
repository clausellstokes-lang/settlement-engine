/**
 * power/ownLines.js: A POWER'S OWN LINE IS SO WHERE THE POWER STANDS, on the finished figures (the coherence pass of 2026-12-24).
 *
 * The power step writes a power's line from its raw figure and lowers a claim its word denies (claimStanding.js); the houses, the crisis
 * and the unity of its people then move the figure on; it writes by the size and the settings, whatever houses stand. So these lines may
 * come out untrue, and a ready line of the power's kind, true wherever a power stands (data/powerDescriptionLines.js), takes their place:
 *   - the ruler's own (seatedRoster.js :: HOLDER_LINES) on a power that does not rule;
 *   - a line of little say on a power whose word is Significant or more;
 *   - the lord's household "though other powers hold more practical influence", where none is stronger;
 *   - "without yet being the dominant commercial voice", of merchants whose word is Strong or Dominant;
 *   - a line that speaks of what does not stand here (RESTS_ON): the watch, the garrison, anybody armed, the church and its institutions, the
 *     clergy, the guilds of a craft, those who work magic; and "No watch or patrol stands here", where somebody armed does;
 *   - the ruler's line of Religion, of the Military or of the Arcane, and a second group's line of the last two, where nobody of theirs stands.
 * WHERE NOBODY ARMED STANDS, or nobody works magic, only the ready lines that say nothing of arms or of magic at work are used (OF_NOBODY), and in
 * a quiet place the Military may say that nobody stands watch (militaryForceLine.js). A line laid for want of them gives way when they come.
 * A sentence a crisis added that speaks of armed people, of the clergy or of the crafts' chapters (CRISIS_RESTS_ON) goes where none stand. It is
 * there again when an institution brings them back, for that works the powers anew; a person who comes alone does not bring it back.
 * `ownLinesToday` adds the word's own line, the lines that go both ways (the clergy's weight, the practitioners, the shadows) and the seat's
 * words, for a birth's end and for a change alike (cardsToday.js). Laid twice it says the same.
 * AN INSTITUTION OF THE MAKER'S OWN counts by the category it was given (OWN_KIND), and as a guild where its name says it is one.
 * Under the grid's law alone. No draw: the same settlement gives the same power the same line.
 * @enforced-by tests/generators/power/ownLines.test.js
 */
import { BLOC_LINES } from '../../data/blocNames.js';
import { POWER_DESCRIPTION_LINES } from '../../data/powerDescriptionLines.js';
import { isMaterializedCustomContent, nativeSemanticNames } from '../../domain/content/customContentSemanticAuthority.js';
import { activeCrisisTypes } from '../../domain/facts/crisisKind.js';
import { defenceOf } from '../../domain/facts/defence.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { liveInstitutionNames } from '../../domain/facts/liveInstitutionNames.js';
import { CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT, oneOfTheThree, settleClergyAfterTransfer } from '../../domain/factions/clergyLines.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { magicPractitioners } from '../../domain/magicReliance.js';
import { powerOfRow, rowOfKind } from '../../domain/seat/majorPowers.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { ARCANE_WITHOUT_PRACTITIONERS, inSeatWords, littleSayOf, settleClaimsToFinalLabel, settleShadowsToWord } from './claimStanding.js';
import { NO_PATROL_LINE } from './militaryForceLine.js';
import { HOLDER_LINES } from './seatedRoster.js';

/** @typedef {Record<string, any>} Rec */

/** Each power of the grid -> the ready lines of its kind; the folk are the Elders of a small place and the Officials of a larger one. */
const READY = Object.freeze({
  merchants: 'Merchants', artisans: 'Artisans', mages: 'Arcane', religion: 'Religion', military: 'Military', nobility: 'Nobility', crime: 'Organized Crime',
});
/** The words of strength beside which "little weight" is not so. */
const OF_WEIGHT = new Set(['Significant', 'Strong', 'Dominant']);
/** The words that deny a power weight, beside a share that gives it some: an advisory line denies none. */
const DENIES_WEIGHT = /\blittle (?:weight|say)\b|\bseldom about anything else\b|\bseldom beyond them\b/;
/**
 * Does a power weigh too much for a line of little say? By its word; and by its share where it stands near the ruler, or is one of
 * the three strongest and above half of the first, where the card's own sentence may say that its support is worth buying (SLIPS POWER).
 * The clergy's two lines have a settler of their own, both ways (`domain/factions/clergyLines.js`). @param {Rec} row @param {Rec[]} rows
 */
const carriesWeight = (row, rows) => {
  if (OF_WEIGHT.has(String(row.powerLabel))) return true;
  const desc = String(row.desc);
  if (!DENIES_WEIGHT.test(desc) || [CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT].some((line) => desc.startsWith(line))) return false;
  return (Number(row.power) || 0) >= (Number(rows.find((r) => r?.isGoverning === true)?.power) || 0) * 0.85 || oneOfTheThree(row, rows);
};
/** The words beside which "genuine political weight" is not. */
const OF_LITTLE_WEIGHT = new Set(['Minor', 'Suppressed']);
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);
const LORDS_HOUSEHOLD = rowOfKind('noble', 'village').desc;
/** "listened to when trouble comes and seldom before": while a crisis stands, trouble has come. */
const WHEN_TROUBLE_COMES = rowOfKind('military', 'town').desc;

/** Which ready lines are true of a kind whose people are missing: they say nothing of arms carried or of magic at work. */
const OF_NOBODY = Object.freeze({ Military: Object.freeze([POWER_DESCRIPTION_LINES.Military[5]]), Arcane: Object.freeze([0, 2, 5].map((i) => POWER_DESCRIPTION_LINES.Arcane[i])) });
/** The kinds whose lines need their people, by the power, or by the power a second group leans on; and the word of `Stands` that says they are here. */
const OF_PEOPLE = Object.freeze({ military: 'Military', mages: 'Arcane', arcane: 'Arcane' });
const HERE_OF = Object.freeze({ Military: /** @type {const} */ ('armed'), Arcane: /** @type {const} */ ('magic') });
/** @param {Rec} row @returns {'Military' | 'Arcane' | null} */
function kindOfPeople(row) {
  const of = String(powerOfRow(row) ?? row.of ?? '');
  return Object.hasOwn(OF_PEOPLE, of) ? /** @type {'Military' | 'Arcane'} */ (OF_PEOPLE[/** @type {keyof typeof OF_PEOPLE} */ (of)]) : null;
}

const craftGuildStands = (/** @type {Rec} */ s) => liveInstitutions(s).some((i) => /\bguilds?\b/i.test(String(i?.name ?? '')) && /craft/i.test(String(i?.category ?? '')));

/** What an institution of the maker's own is, by the category it was given. */
const OWN_KIND = Object.freeze({ armed: /^(?:defen[cs]e|military)$/i, clergy: /^religio(?:us|n)$/i, magic: /^(?:magic|arcane)$/i });
/** @param {Rec} s @param {RegExp} kind @returns {boolean} */
const ownOneStands = (s, kind) => liveInstitutions(s).some((i) => isMaterializedCustomContent(i) && kind.test(String(i?.category ?? '').trim()));

/** @typedef {{ watch: boolean, garrison: boolean, armed: boolean, church: boolean, clergy: boolean, guilds: boolean, magic: boolean, magicHouses: boolean }} Stands */
/** One of the clergy by the title they bear, also where the title is written with its article ("the priest"). */
const OF_THE_CLERGY = /^(?:the )?(?:(?:senior|village|high|parish) )?(?:archbishop|bishop|patriarch|priest|priestess|abbot|abbess|chaplain)$/i;
/** What stands here of all that the lines below speak of, each asked of the one reader of its kind. @param {Rec} s @returns {Stands} */
export function standsHere(s) {
  const { watch, garrison, militia, mercenary } = defenceOf(s);
  const { hasChurch, seniorCleric } = factsOf(s).faith;
  const clergy = hasChurch || ownOneStands(s, OWN_KIND.clergy) || seniorCleric !== null || (Array.isArray(s.npcs) && s.npcs.some((/** @type {Rec} */ n) => OF_THE_CLERGY.test(String(n?.role ?? '')))) || liveInstitutionNames(s).some((name) => /^priest \(resident\)/i.test(name));
  const magicHouses = magicPractitioners({ institutions: s.institutions }).length > 0 || ownOneStands(s, OWN_KIND.magic);
  return { watch, garrison, armed: watch || garrison || militia || mercenary || ownOneStands(s, OWN_KIND.armed), church: hasChurch, clergy, guilds: craftGuildStands(s), magic: magicHouses || magicPractitioners(s).length > 0, magicHouses };
}
/**
 * The power step's lines that rest on what stands here (rulingStructure.js, militaryForceLine.js), each with what makes it so. An army of
 * genuine weight needs a garrison and a word that bears it out; where a watch stands, the line of the lower word is the watch's (claimStanding.js). A line is
 * known by the words it opens with: one that is said anew is written in here too, beside the older words that a saved town still holds.
 * @type {ReadonlyArray<readonly [RegExp, (here: Stands, row: Rec, small: boolean) => boolean]>}
 */
const RESTS_ON = Object.freeze([
  [/^(?:Town|City) watch; [^.]*\./, (/** @type {Stands} */ here) => here.watch],
  [/^Standing army [^.]*\./, (/** @type {Stands} */ here, /** @type {Rec} */ row) => here.garrison && (here.watch || !OF_LITTLE_WEIGHT.has(String(row.powerLabel)))],
  // a word below Significant denies the commander's weight; where a watch stands in a town the line of the lower word is the watch's, as above
  [/^Significant military [^.]*\./, (/** @type {Stands} */ here, /** @type {Rec} */ row, small) => here.armed && ((here.watch && !small) || !OF_LITTLE_WEIGHT.has(String(row.powerLabel)))],
  [/^(?:Small for a place of this size|Undermanned and underfunded|Kept small before the war|Part-time armed volunteers|Armed patrol)\b[^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/^Those who carry arms here, paid or sworn; [^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/^No watch or patrol stands here; [^.]*\./, (/** @type {Stands} */ here) => !here.armed],
  [/^(?:The \w+ priest is|The local clergy serve|The clergy stand|There are clergy here,|Clergy are present|Clergy operate here) [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/^(?:The faith has a settled place in public life;|Church institutions|Church holds|Clergy and church institutions|Major church institutions [^.]*\.) [^.]*\./, (/** @type {Stands} */ here) => here.church],
  [/^(?:Well-organi[sz]ed craft guilds|Craft guilds|Artisan guilds) [^.]*\./, (/** @type {Stands} */ here) => here.guilds],
  [/^Arcane institutions hold [^.]*\. [^.]*\./, (/** @type {Stands} */ here) => here.magicHouses],
  [/^Wizard towers and mage guilds [^.]*\./, (/** @type {Stands} */ here) => here.magicHouses],
  [/^Mages and arcane practitioners [^.]*\./, (/** @type {Stands} */ here) => here.magic],
  [/^Merchants with local reach; [^.]* without yet being the dominant commercial voice\./, (/** @type {Stands} */ _here, /** @type {Rec} */ row) => !['Strong', 'Dominant'].includes(String(row.powerLabel))],
]);

/**
 * The sentences a crisis or the seat adds (stressFactions.js, rulingStructure.js) that say what armed people, the clergy or the crafts' chapters
 * do, each with who must stand for it. One that is said anew stands in here too, beside the older words that a saved town still holds.
 * @type {ReadonlyArray<readonly [RegExp, (here: Stands) => boolean]>}
 */
const CRISIS_RESTS_ON = Object.freeze([
  [/ (?:It is fully taken up with containing the revolt|Fully deployed for containment)\. [^.]* are being asked to do things [^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/ Operationally distinct from the command council: [^.]*\./, (/** @type {Stands} */ here) => here.armed],
  [/ The arrival of skilled workers outside guild structures [^.]*\./, (/** @type {Stands} */ here) => here.guilds],
  [/ (?:Charity among the new arrivals|The institution's charitable work among new arrivals) [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/ The pastoral burden of wartime [^.]*\./, (/** @type {Stands} */ here) => here.clergy],
  [/ (?:The old faith is losing people to the new one faster than its leaders admit|Losing congregation to the new faith faster than leadership acknowledges publicly)\./, (/** @type {Stands} */ here) => here.clergy],
]);

/** The ready line this settlement gives a power, always the same one while its people stand or are missing; null for a power of no kind. @param {Rec} s @param {Rec} row @param {Stands} here @returns {string | null} */
function readyLineOf(s, row, here) {
  const power = powerOfRow(row);
  const people = kindOfPeople(row);
  const kind = people ?? (power === 'folk' ? (SMALL.includes(String(s.tier)) ? 'Elders' : 'Officials') : power && Object.hasOwn(READY, power) ? READY[/** @type {keyof typeof READY} */ (power)] : null);
  const lines = people && !here[HERE_OF[people]] ? OF_NOBODY[people] : kind ? POWER_DESCRIPTION_LINES[/** @type {keyof typeof POWER_DESCRIPTION_LINES} */ (kind)] : null;
  return lines ? lines[fnv1a32(`${s._seed ?? s.id ?? s.name ?? ''}:${row.faction}`) % lines.length] : null;
}

/** The line of a power whose people are missing that speaks of them: the ruler's, a second group's, or a ready one. @param {Rec} row @param {string} desc @param {Stands} here @returns {string | null} */
function lineOfTheMissing(row, desc, here) {
  const kind = kindOfPeople(row);
  if (!kind || here[HERE_OF[kind]]) return null;
  const [holder, bloc] = kind === 'Military' ? [HOLDER_LINES.military, BLOC_LINES.military] : [HOLDER_LINES.mages, BLOC_LINES.arcane];
  return [holder, bloc, ...POWER_DESCRIPTION_LINES[kind].filter((line) => !OF_NOBODY[kind].includes(line))].find((line) => desc.startsWith(line)) ?? null;
}

/** The line a power's description opens with, where it is not so of the power that stands there, beside the ruler or as the ruler. @param {Rec} row @param {Rec[]} rows @param {boolean} trouble does a crisis stand? @param {Stands} here @param {boolean} small a village or smaller? @returns {string | null} */
function untrueLineOf(row, rows, trouble, here, small) {
  const desc = String(row.desc);
  const missing = lineOfTheMissing(row, desc, here);
  // the ruler's line is its own; it goes only where it speaks of people who do not stand here
  if (missing || row.isGoverning === true) return missing ?? (!here.clergy && desc.startsWith(HOLDER_LINES.religion) ? HOLDER_LINES.religion : null);
  return Object.values(HOLDER_LINES).find((line) => desc.startsWith(line))
    ?? (carriesWeight(row, rows) && !(trouble && desc.startsWith(WHEN_TROUBLE_COMES)) ? littleSayOf(desc) : null)
    ?? (desc.startsWith(LORDS_HOUSEHOLD) && rows.every((r) => r === row || !(Number(r.power) > Number(row.power))) ? LORDS_HOUSEHOLD : null)
    ?? RESTS_ON.map(([line, so]) => (so(here, row, small) ? null : line.exec(desc)?.[0])).find(Boolean) ?? null;
}

/** The line that stands in for an untrue one. @param {Rec} s @param {Rec} row @param {string} untrue @param {boolean} trouble @param {Stands} here @returns {string | null} */
function lineInItsPlace(s, row, untrue, trouble, here) {
  if (untrue === WHEN_TROUBLE_COMES && !here.armed && !trouble && row.isGoverning !== true) return NO_PATROL_LINE;
  return readyLineOf(s, row, here);
}

/** A line laid while its people were missing gives way when they come: a second group's own, any other the ready line of the place. @param {Rec} s @param {Rec} row @param {Stands} here @returns {string} the description */
function withItsPeopleBack(s, row, here) {
  const kind = kindOfPeople(row);
  const was = kind && here[HERE_OF[kind]] ? OF_NOBODY[kind].find((line) => row.desc.startsWith(line)) : undefined;
  if (!kind || !was) return row.desc;
  const now = powerOfRow(row) ? readyLineOf(s, row, here) : BLOC_LINES[kind === 'Military' ? 'military' : 'arcane'];
  return (now ?? was) + row.desc.slice(was.length);
}

/**
 * The powers' rows, each with an own line that is so; the same row where it was.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @param {Stands} [here] who stands, where the caller has asked @returns {Rec[]}
 */
export function withTrueOwnLines(s, rows, here = standsHere(s)) {
  if (!ruledByTheGrid(s)) return rows;
  const [trouble, small] = [activeCrisisTypes(s).length > 0, SMALL.includes(String(s.tier))];
  return rows.map((row) => {
    if (!row || typeof row.desc !== 'string') return row;
    const own = withItsPeopleBack(s, row, here);
    const untrue = untrueLineOf({ ...row, desc: own }, rows, trouble, here, small);
    const ready = untrue ? lineInItsPlace(s, row, untrue, trouble, here) : null;
    const lined = untrue && ready ? ready + own.slice(untrue.length) : own;
    const desc = row.isGoverning === true ? lined : CRISIS_RESTS_ON.reduce((said, [sentence, so]) => (so(here) ? said : said.replace(sentence, '')), lined);
    return desc === row.desc ? row : { ...row, desc };
  });
}

/** The lines that go both ways, by the word, the seat and who works magic here: the clergy's weight, the practitioners, the shadows. In place. @param {Rec[]} rows @param {Stands} here */
function settleBothWays(rows, here) {
  settleClergyAfterTransfer(rows, new Set(rows), undefined);
  settleShadowsToWord(rows);
  for (const row of rows) if (typeof row?.desc === 'string') row.desc = ARCANE_WITHOUT_PRACTITIONERS.reduce((said, [line, twin]) => said.replace(here.magic ? twin : line, here.magic ? line : twin), row.desc);
}

/**
 * EVERY OWN LINE AS IT IS SO TODAY, on the finished figures and the seat as it stands: the line true where the power stands, the line of its
 * word, and the council named only where one sits. A birth's end and every change ask it, so the two give one card. THE ORDER: the word's line can
 * be one that goes both ways, and that one can speak of people who are missing, so each is asked after the one that may write it.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @returns {Rec[]} the powers with those lines, copies where one moves
 */
export function ownLinesToday(s, rows) {
  if (!ruledByTheGrid(s)) return rows;
  const council = ['council', 'assembly'].includes(s.powerStructure?.seat?.way);
  const here = standsHere(s);
  const copies = (/** @type {Rec[]} */ list) => list.map((row) => (typeof row?.desc === 'string' ? { ...row } : row));
  const told = copies(withTrueOwnLines(s, rows, here));
  settleClaimsToFinalLabel(told, new Set(told), String(s.tier || ''), nativeSemanticNames(liveInstitutions(s)).map((name) => String(name).toLowerCase()));
  settleBothWays(told, here);
  return withTrueOwnLines(s, told, here).map((row, i) => {
    const desc = row?.isGoverning === true || typeof row?.desc !== 'string' ? row?.desc : inSeatWords(row.desc, council);
    return desc === rows[i]?.desc ? rows[i] : { ...row, desc };
  });
}

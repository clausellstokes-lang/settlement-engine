/**
 * domain/townEdit/houseLinesAnew.js: AN INSTITUTION'S DESCRIPTION SAYS WHAT IS SO TODAY, where it speaks of who rules, how strong the others
 * are, the road, the stores or a crisis. The door asks it once at a step's end, on the finished powers and seat (door.js, after powerCards.js).
 *
 * A birth reads such a line once more on its settled record and stores the twin where the record refuses the first
 * (institutionDescVariants.js :: DESC_LATE_SIBLINGS; assembleSettlement.js :: readHouseDescsLate). A change moves what the line is read from
 * after that: an elder council that takes the seat leaves a Household elder who "speaks for the settlement without ever being chosen to".
 * So a line that was the table's answer before the step is its answer after it, and the way back brings the first line back; a line the step
 * itself laid (the calm one, where a siege ends) is read too.
 *
 * A line another writer gave (its maker, a crisis's own) stays, and so does an institution of the maker's own. Pure and draw-free: the
 * settlement handed in is not written; the same record where nothing moves.
 * @enforced-by tests/domain/townEdit/houseLinesAnew.test.js
 */
import { DESC_LATE_SIBLINGS } from '../../data/institutionDescVariants.js';
import { asThePoolsSpell } from '../display/poolSpelling.js';
import { speakTierNoun } from '../display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../display/stateProse/weaveBlock.js';
import { lineText, resolveSibling } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { isEdited } from '../userEdits.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const storedOf = (/** @type {Rec} */ inst) => (typeof inst?.desc === 'string' ? asThePoolsSpell(inst.desc.trim()) : '');

/** @type {Map<string, Map<string, string>>} a size's noun: every line of the table as it is stored there -> the first line of its set */
const TABLE = new Map();
/** @param {string} noun */
function tableAt(noun) {
  let table = TABLE.get(noun);
  // an institution the door has just added stores the catalogue's line, which no birth has yet said in the size's own noun
  const said = (/** @type {(line: string) => string} */ as) => Object.entries(DESC_LATE_SIBLINGS).flatMap(([first, set]) => set.map((line) => /** @type {[string, string]} */ ([as(String(lineText(line))).trim(), first])));
  if (!table) TABLE.set(noun, (table = new Map([...said((line) => line), ...said((line) => speakTierNoun(line, noun))])));
  return table;
}

/** The table's answer for a set on a record, as it is stored there. @param {Rec} s @param {string} noun @returns {(first: string) => string} */
function answersOn(s, noun) {
  const facts = factsOf(/** @type {never} */ (s));
  return (first) => speakTierNoun(String(resolveSibling(first, DESC_LATE_SIBLINGS, { facts, poolId: 'institutionDescVariants:DESC_LATE_SIBLINGS', surface: 'institutions', drawKind: 'H' })), noun).trim();
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, its powers finished
 * @returns {T} the record with every such line as it is so today
 */
export function houseLinesAnew(before, after) {
  if (!ruledByTheGrid(after)) return after;
  const [then, now] = [before, after].map((s) => tierNounFor(s?.tier) ?? '');
  const table = tableAt(now);
  const mine = list(after.institutions).filter((inst) => table.has(storedOf(inst)) && !inst.isCustom && inst.source !== 'custom' && !isEdited(inst, 'desc'));
  if (!mine.length) return after;
  const was = new Map(list(before?.institutions).map((inst) => [String(inst.name), inst]));
  const [answered, answers] = [answersOn(before, then), answersOn(after, now)];
  /** @type {Map<string, string>} */
  const told = new Map();
  for (const inst of mine) {
    const first = /** @type {string} */ (table.get(storedOf(inst)));
    const old = was.get(String(inst.name));
    if (old && storedOf(old) === storedOf(inst) && storedOf(old) !== answered(first)) continue;
    const desc = answers(first);
    if (desc !== storedOf(inst)) told.set(String(inst.name), desc);
  }
  if (!told.size) return after;
  const retold = (/** @type {unknown} */ rows) => (Array.isArray(rows) ? rows.map((row) => (row && typeof row === 'object' && told.has(String(row.name)) ? { ...row, desc: told.get(String(row.name)) } : row)) : rows);
  // the defence holds copies of its institutions
  const copies = after.defenseProfile?.institutions;
  return { ...after, institutions: retold(after.institutions),
    ...(copies && typeof copies === 'object' ? { defenseProfile: { ...after.defenseProfile, institutions: Object.fromEntries(Object.entries(copies).map(([kind, rows]) => [kind, retold(rows)])) } } : {}) };
}

/** The institutions whose description moved, as the door lists them. @param {Rec} ended @param {Rec} placed @returns {DeltaLine[]} */
export function houseLines(ended, placed) {
  if (ended.institutions === placed.institutions) return [];
  const was = new Map(list(ended.institutions).map((inst) => [String(inst.name), inst.desc]));
  return list(placed.institutions).filter((inst) => was.has(String(inst.name)) && was.get(String(inst.name)) !== inst.desc)
    .map((inst) => /** @type {DeltaLine} */ ({ op: 'change', thing: { kind: 'institution', name: String(inst.name) }, field: 'desc', cause: 'people_of_power' }));
}

/**
 * domain/townEdit/goneWords.js: THE WORDS THAT LEAVE WITH WHAT THEY SPEAK OF (REMOVING 1, (e) and (g)).
 *
 * `crisisWordsLeave` takes a removed crisis's own words out of the record: a goal its table dealt (`intent.family` CRISIS) and a goal or
 * a secret that names a power or a government that left with it are dealt again; a secret of its own table is written again; its line of
 * the founding, its note on the Overview and its marks on a house's description are taken as the simulator's own working without it has
 * them. `powerWordsLeave` is the goals' and the secrets' half for a power that left the list with an institution. A past event and an old
 * tension stay (the history is held). What cannot be written again is emptied and listed in `left`. No writer is new here: each is the
 * one that made the line (wordsAnew.js, the paired working, `institutionDescVariants.js`'s own twins).
 * @enforced-by tests/domain/townEdit/removalLeavesNoWords.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../data/stressInstitutionEffects.js';
import { heldCardLine } from '../../data/people/personMention.js';
import { DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS } from '../../data/institutionDescVariants.js'; import { asThePoolsSpell } from '../display/poolSpelling.js';
import { speakTierNoun } from '../display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../display/stateProse/weaveBlock.js';
import { isWantOfCrisis, makersWant, standsUnfit, typedWant } from './personAttribute.js';
import { PARTS } from './wantsThatStand.js';
import { goalsAnew, secretsAnew } from './wordsAnew.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

const escaped = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const peopleOf = (/** @type {Rec} */ s) => (Array.isArray(s.npcs) ? s.npcs : []);

/** The names the list of powers and the government bear. @param {Rec} settlement @returns {string[]} */
export function powerNamesOf(settlement) {
  const ps = settlement.powerStructure ?? {};
  return [...(Array.isArray(ps.factions) ? ps.factions : []).map((/** @type {Rec} */ f) => String(f?.faction ?? '')), String(ps.seat?.crisis?.government?.name ?? '')].filter(Boolean);
}

/** A test for any of the names as whole words ("The Occupiers" also as "the Occupiers"), or null for none. @param {string[]} names @returns {RegExp | null} */
const anyOf = (names) => (names.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${names.map((n) => escaped(n.replace(/^The /, ''))).join('|')})(?![\\p{L}\\p{N}])`, 'u') : null);

/** The lines a crisis's table can have written, each slot any words. @param {string} type @returns {RegExp[]} */
const linesOfCrisis = (type) => (/** @type {Record<string, Rec[]>} */ (STRESS_INSTITUTION_EFFECTS)[type] || []).flatMap((e) => [e.secret, e.stakes]).filter(Boolean)
  .map((line) => new RegExp(`^${String(line).split(/\{[^}]*\}/).map(escaped).join('.*')}$`, 'u'));

/**
 * The goals and the secrets that say it, by their own writers.
 * @param {Rec} settlement @param {(card: Rec, part: 'short' | 'long') => boolean} goalSays does this want of theirs say it? @param {(secret: Rec) => boolean} secretSays @param {any} stream @param {string} cause
 * @param {(words: string) => boolean} gone do these words name a power that is gone?
 * @returns {{ lines: DeltaLine[], left: LeftLine[] }}
 */
function peopleSpeakAnew(settlement, goalSays, secretSays, stream, cause, gone) {
  const was = new Map(peopleOf(settlement).map((/** @type {Rec} */ p) => [String(p.id), structuredClone(p)]));
  goalsAnew(settlement, goalSays, stream.fork('goals'), gone);
  const { emptied } = secretsAnew(settlement, secretSays, stream.fork('secret'), (secret) => gone(`${secret.what ?? ''} ${secret.stakes ?? ''}`)); // a secret its maker chose goes where it names what is gone, and nowhere else
  /** @type {DeltaLine[]} */
  const lines = [];
  for (const p of peopleOf(settlement)) {
    const old = was.get(String(p.id)) ?? {};
    for (const field of new Set([...Object.keys(old), ...Object.keys(p)])) if (!same(old[field], p[field])) lines.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field, cause });
  }
  // the maker's own words stand, and are told
  const told = peopleOf(settlement).filter((/** @type {Rec} */ p) => PARTS.some((part) => typedWant(p, part) && gone(p.goal[part])));
  return { lines, left: [...emptied.map((id) => ({ thing: { kind: 'person', id }, cause: 'secret_empty' })), ...told.map((/** @type {Rec} */ p) => ({ thing: { kind: 'person', id: String(p.id) }, cause: 'words_name_gone' }))] };
}

/**
 * A power that left the list is named by no goal and no secret.
 * @param {Rec} settlement the record after the change @param {string[]} then the names before it @param {any} stream
 */
export function powerWordsLeave(settlement, then, stream) {
  const now = new Set(powerNamesOf(settlement));
  const gone = anyOf(then.filter((name) => !now.has(name)));
  if (!gone) return { lines: [], left: [] };
  return peopleSpeakAnew(settlement, (p, part) => [p.goal?.[part], p.goal?.intent?.[part]?.target?.id].some((w) => gone.test(String(w ?? ''))),
    (secret) => gone.test(`${secret.what ?? ''} ${secret.stakes ?? ''}`), stream, 'words_of_gone_power', (words) => gone.test(words));
}

/** The stream the words are written again on, of the town's own seed. @param {Rec} settlement @param {string} step @param {string} what */
export const leavingStream = (settlement, step, what) => createPRNG(String(settlement._seed ?? settlement.id)).fork('town-edit').fork(step).fork(what);

/**
 * @param {Rec} settlement the record after the change, written in place @param {Rec} before the record before it @param {string} type
 * @param {{ first: Rec, second: Rec }} worked the two workings: with the crisis, and without
 * @returns {{ lines: DeltaLine[], left: LeftLine[] }}
 */
export function crisisWordsLeave(settlement, before, type, { first, second }) {
  const now = new Set(powerNamesOf(settlement));
  const gone = anyOf(powerNamesOf(before).filter((name) => !now.has(name)));
  const table = linesOfCrisis(type);
  const stream = leavingStream(settlement, 'remove-crisis', type);
  // a want another crisis gave its own people (`<crisis>:<part>`, crisisWants.js) stays with that crisis
  const ofThisCrisis = (/** @type {Rec | null | undefined} */ i) => i?.family === 'CRISIS' && (!String(i.kind ?? '').includes(':') || String(i.kind).startsWith(`${type}:`));
  const { lines, left } = peopleSpeakAnew(settlement,
    (p, part) => ofThisCrisis(p.goal?.intent?.[part]) || (!!gone && gone.test(String(p.goal?.[part] ?? ''))),
    (secret) => [secret.what, secret.stakes].some((w) => table.some((re) => re.test(asThePoolsSpell(heldCardLine(w)))) || (!!gone && gone.test(String(w ?? '')))), stream, 'words_of_crisis', (words) => !!gone && gone.test(words));
  // a want of this crisis that its maker picked stands, and is told
  left.push(...peopleOf(settlement).filter((/** @type {Rec} */ p) => makersWant(p, 'short') && !typedWant(p, 'short') && isWantOfCrisis(p.goal.short, type)).map((/** @type {Rec} */ p) => standsUnfit(String(p.id), 'short')));

  // the founding's one line about the crisis of today; the rest of the history is held
  const founding = settlement.history?.founding;
  if (founding && same(asThePoolsSpell(founding.stressNote), first.history?.founding?.stressNote) && !same(asThePoolsSpell(founding.stressNote), second.history?.founding?.stressNote)) {
    settlement.history = { ...settlement.history, founding: { ...founding, stressNote: second.history?.founding?.stressNote ?? null } };
    lines.push({ op: 'change', thing: { kind: 'part', name: 'history' }, field: 'founding', cause: 'words_of_crisis' });
  }
  // a note of the Overview that only the crisis's working has
  if (Array.isArray(settlement.coherenceNotes)) {
    const has = (/** @type {Rec} */ working, /** @type {Rec} */ note) => (Array.isArray(working.coherenceNotes) ? working.coherenceNotes : []).some((/** @type {Rec} */ n) => n?.note === asThePoolsSpell(note?.note));
    const notes = settlement.coherenceNotes.filter((/** @type {Rec} */ n) => !has(first, n) || has(second, n));
    if (notes.length !== settlement.coherenceNotes.length) {
      settlement.coherenceNotes = notes;
      lines.push({ op: 'change', thing: { kind: 'part', name: 'coherenceNotes' }, cause: 'words_of_crisis' });
    }
  }
  // a house's description written for the crisis goes back to the one it stands in for
  const noun = tierNounFor(settlement.tier);
  // (one that marks no twin, reached where the set's others are refused, goes back to the set's own first; the page answers it on the record)
  const calmOf = (/** @type {any} */ row, /** @type {string} */ first) => (row?.twinOf ? (Array.isArray(row.crisis) && row.crisis.includes(type) ? row.twinOf : null)
    : Array.isArray(row?.needs) && row.needs.includes(`crisis: ${type}`) && row.text !== first ? first : null);
  const twins = new Map([DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS].flatMap((table) => Object.entries(table)).flatMap(([first, rows]) => rows.map((/** @type {any} */ row) => [row?.text, calmOf(row, first)]))
    .filter(([, calm]) => calm).map(([said, calm]) => [speakTierNoun(String(said), noun), speakTierNoun(String(calm), noun)]));
  settlement.institutions = (Array.isArray(settlement.institutions) ? settlement.institutions : []).map((/** @type {Rec} */ inst) => {
    const desc = twins.get(asThePoolsSpell(inst?.desc));
    if (!desc) return inst;
    lines.push({ op: 'change', thing: { kind: 'institution', name: String(inst.name) }, field: 'desc', cause: 'words_of_crisis' });
    return { ...inst, desc };
  });
  return { lines, left };
}

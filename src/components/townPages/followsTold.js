import { cardPowerParts } from '../../domain/people/cardPowers.js';
import { powerOrderOf } from '../../domain/people/membership.js';
import { listedPowersOf } from '../../domain/dossier/powerSupport.js';
import { composeCrisisPage } from '../../domain/crisis/crisisPage.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { npcGoalShownOf } from '../../domain/display/npcInteriorityRead.js';
import { dealingShown } from '../../domain/display/dealingShown.js';
import { upperFirst } from '../../domain/display/labelCase.js';
import { unityOf } from '../../generators/people/unity.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { officeAsHeld } from '../../data/officeHolderForms.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { backsProjection } from './backsProjection.js';
import { instName } from './changeSummary.js';
import {
  conflictLine, heldInCrisisLine, newPersonLine, partInCrisisLine, peopleInLine, personPartLine, placeInPower, PROJECTION_WORDS, tieLine, TOWN_PAGE_WORDS as W, unityLine,
} from '../../copy/townPages.js';

/**
 * townPages/followsTold.js: WHAT A CHANGE OF THE PEOPLE BRINGS WITH IT (WHAT CHANGES; the owner's words of 2026-12-25: "every add or edit page should
 * have that what changes column ... noting that adding then introduces things like new ties for NPCs and changing the forumla for the
 * institution taht NPC is a part of that could change the makeup of the settlement").
 *
 * EVERY LINE IS A DIFFERENCE OF TWO READINGS of the record: the settlement as it stands and the settlement as the change leaves it, which the
 * page has from the one door (domain/townEdit/door.js). Each is read by what the settlement's own pages read it by: a card's parts as the NPCs page
 * prints them, the ties and the conflicts by the words the Relationships page prints, the places in the powers as a card prints them, the powers by the
 * projection of "Backs" (backsProjection.js), their unity by the forge's own measure (generators/people/unity.js), who has a part in a crisis as the
 * Crisis page prints it. Nothing is reckoned here, and what does not move is not told. It writes nothing.
 *
 * @typedef {{ cards: { added: string[], changed: string[], removed: string[] }, parts: Array<{ id: string, label: string, lines: string[] }> }} Follows
 *   `cards`: what stands on the cards themselves; `parts`: what follows from it, each part under its label
 * @enforced-by tests/ui/whatChangesFollows.test.js
 */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const words = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim() : '');
/** A role as a maker reads it: the simulator's ("the miller") as "Miller"; the maker's own words, which have no category (addPerson.js), as typed. @param {any} card */
const roleSaid = (card) => { const role = words(officeAsHeld(card)); const said = role.replace(/^the\s+/i, ''); return card.category ? said.charAt(0).toUpperCase() + said.slice(1) : role; };

/** The parts of a card, in the order of an NPC's page, each as the card prints it. @type {ReadonlyArray<[string, (card: any, town: any) => string]>} */
const CARD_PARTS = Object.freeze([
  [W.name, (p) => words(p.name)],
  [W.role, (p) => words(officeAsHeld(p))],
  [W.temperament, (p) => words(p.personality?.dominant)],
  [W.flaw, (p) => words(p.personality?.flaw)],
  [W.wantsNow, (p, town) => words(npcGoalShownOf(town, p).goal?.short)],
  [W.wantsInLife, (p, town) => words(npcGoalShownOf(town, p).goal?.long)],
  [W.secretHead, (p) => words(typeof p.secret === 'string' ? p.secret : p.secret?.what)],
  [W.dealing, (p, town) => words(dealingShown(p, town))],
  [W.hook, (p) => (Array.isArray(p.plotHooks) ? p.plotHooks.map(words).filter(Boolean).join('\n') : '')],
  [W.constraint, (p) => words(p.activeConstraint)],
]);
/** Said of one who comes or goes in the same breath as their name. */
const IN_THE_NAME = new Set([W.name, W.role]);
/** What of a card is told to go with somebody who leaves: what a table may be playing with. */
const GOES_ALONG = new Set([W.wantsNow, W.wantsInLife, W.secretHead, W.hook]);

/** @param {any} town */
const peopleOf = (town) => new Map(list(town?.npcs).filter((p) => p.id != null).map((p) => [String(p.id), p]));

/** What comes, what moves and what goes on the cards: whoever comes by name and role, then each person's parts in one line. @param {any} before @param {any} after @returns {Follows['cards']} */
function cardsTold(before, after) {
  const [was, now] = [peopleOf(before), peopleOf(after)];
  /** @type {Follows['cards']} */
  const out = { added: [], changed: [], removed: [] };
  for (const id of new Set([...was.keys(), ...now.keys()])) {
    const [old, card] = [was.get(id), now.get(id)];
    if (old === card) continue;
    /** @type {{ added: string[], changed: string[], removed: string[] }} */
    const moved = { added: [], changed: [], removed: [] };
    for (const [head, read] of CARD_PARTS) {
      if ((!old || !card) && IN_THE_NAME.has(head)) continue;
      if (!card && !GOES_ALONG.has(head)) continue;
      const [a, b] = [old ? read(old, before) : '', card ? read(card, after) : ''];
      if (a !== b) moved[!a ? 'added' : !b ? 'removed' : 'changed'].push(head);
    }
    const name = words((card ?? old).name);
    if (!old) out.added.push(newPersonLine(name, roleSaid(card)));
    for (const how of /** @type {const} */ (['added', 'changed', 'removed'])) if (moved[how].length) out[how].push(personPartLine(name, moved[how].join(', ')));
  }
  return { added: orderByName(out.added, (w) => w), changed: orderByName(out.changed, (w) => w), removed: orderByName(out.removed, (w) => w) };
}

/** The ties of a settlement, each by its two and its kind. @param {any} town @returns {Map<string, string>} the line of each */
function tiesOf(town) {
  const people = peopleOf(town);
  const nameOf = (/** @type {unknown} */ id, /** @type {unknown} */ stored) => words(people.get(String(id))?.name) || words(stored);
  return new Map(list(town?.relationships).map((t) => {
    const kind = tieKindShown(t.typeName || t.type);
    return [JSON.stringify([t.from ?? t.npc1Name, t.to ?? t.npc2Name, kind]), tieLine(nameOf(t.from, t.npc1Name), nameOf(t.to, t.npc2Name), kind)];
  }));
}
/** The conflicts between the powers, each by its two and what it is about, as the Relationships page heads it. @param {any} town @returns {Map<string, string>} */
const conflictsOf = (town) => new Map(list(town?.conflicts).map((c) => {
  const [one, other, issue] = [words(c.parties?.[0]), words(c.parties?.[1]), words(c.issue)];
  return [JSON.stringify([one, other, issue]), conflictLine(one, other, issue)];
}));
/** What the first has and the second has not. @param {Map<string, string>} one @param {Map<string, string>} other */
const without = (one, other) => orderByName([...one].filter(([key]) => !other.has(key)).map(([, line]) => line), (w) => w);

/** How many people each institution has that stands before and after. @param {any} before @param {any} after @returns {string[]} */
function institutionsTold(before, after) {
  const counted = (/** @type {any} */ town) => {
    /** @type {Map<string, number>} */
    const many = new Map(list(town?.institutions).map((i) => [String(i.name), 0]));
    for (const p of list(town?.npcs)) { const key = p.institution?.kind === 'house' ? String(p.institution.key) : ''; if (many.has(key)) many.set(key, Number(many.get(key)) + 1); }
    return many;
  };
  const [was, now] = [counted(before), counted(after)];
  return orderByName([...now].filter(([name, n]) => was.has(name) && was.get(name) !== n).map(([name, n]) => peopleInLine(instName(name, after), Number(was.get(name)), n)), (w) => w);
}

/** Where everybody stands in the powers, by person and power, as a card prints it. @param {any} town @returns {Map<string, Map<string, string>>} */
function placesOf(town) {
  const order = powerOrderOf(town);
  return new Map([...peopleOf(town)].map(([id, p]) => [id, new Map(cardPowerParts(p, order).map((m) => [m.power, m.word]))]));
}
/** A line for each person whose place in a power comes, moves or goes. @param {any} before @param {any} after @returns {string[]} */
function placesTold(before, after) {
  const [was, now, old, people] = [placesOf(before), placesOf(after), peopleOf(before), peopleOf(after)];
  const lines = [...new Set([...now.keys(), ...was.keys()])].flatMap((id) => {
    const [a, b] = [was.get(id) ?? new Map(), now.get(id) ?? new Map()];
    const said = [...new Set([...b.keys(), ...a.keys()])].filter((power) => a.get(power) !== b.get(power)).map((power) => placeInPower(powerNameWithArticle(power), a.get(power) ?? null, b.get(power) ?? null));
    return said.length ? [personPartLine(words((people.get(id) ?? old.get(id)).name), said.join('; '))] : [];
  });
  return orderByName(lines, (w) => w);
}

/** Where the people of a power stand nearer to one another than before, or less near. @param {any} before @param {any} after @returns {string[]} */
function unityTold(before, after) {
  const listed = new Set(listedPowersOf(before));
  const of = (/** @type {any} */ town, /** @type {string} */ power) => unityOf(power, list(town?.npcs), list(town?.relationships));
  return orderByName(listedPowersOf(after).filter((power) => listed.has(power)).flatMap((power) => {
    const by = of(after, power) - of(before, power);
    return Math.abs(by) > 1e-9 ? [unityLine(power, by > 0)] : [];
  }), (w) => w);
}

/** Who has another part in a crisis that stands before and after, a part for each crisis, under its name. @param {any} before @param {any} after @returns {Follows['parts']} */
function crisesTold(before, after) {
  if (before?.stress === after?.stress && before?.stressors === after?.stressors) return [];
  const was = new Map(composeCrisisPage(before).map((c) => [c.type, c]));
  /** @param {any} section @param {any} town */
  const rolesOf = (section, town) => {
    /** @type {Map<string, string[]>} */
    const by = new Map();
    for (const r of section.cast) by.set(r.roleLabel, [...(by.get(r.roleLabel) ?? []), r.kind === 'institution' ? instName(r.name, town) : String(r.name)]);
    return new Map([...by].map(([role, names]) => [role, orderByName(names, (n) => n).join(', ')]));
  };
  /** @param {any} section @param {any} town */
  const heldOf = (section, town) => new Map(section.levers.map((/** @type {any} */ l) => [instName(l.institution, town), words(l.holderName)]));
  /** @param {Map<string, string>} a @param {Map<string, string>} b @param {(part: string, was: string, now: string) => string} say */
  const moved = (a, b, say) => orderByName([...new Set([...b.keys(), ...a.keys()])], (w) => w).flatMap((part) => ((a.get(part) ?? '') === (b.get(part) ?? '') ? [] : [say(part, a.get(part) ?? '', b.get(part) ?? '')]));
  return composeCrisisPage(after).flatMap((now) => {
    const old = was.get(now.type);
    if (!old) return [];
    const lines = [...moved(rolesOf(old, before), rolesOf(now, after), (part, a, b) => partInCrisisLine(String(upperFirst(part)), a, b)), ...moved(heldOf(old, before), heldOf(now, after), heldInCrisisLine)];
    return lines.length ? [{ id: `crisis:${now.type}`, label: now.label, lines }] : [];
  });
}

/**
 * The door's lines without what this column says in figures: an institution left without an NPC is "from 1 to 0" here already.
 * @param {{ delta: any[], left: any[] }} steps
 */
export const saidOnce = ({ delta, left }) => ({ delta, left: left.filter((line) => line.cause !== 'no_face') });

/**
 * What the change moves among the people and what follows from it.
 * @param {any} before the settlement as it stands @param {any} after the settlement as the change leaves it
 * @param {{ ofPowers?: boolean }} [how] `ofPowers`: the change is one of the powers, so that where none of them moves the column says so @returns {Follows}
 */
export function followsTold(before, after, { ofPowers = false } = {}) {
  /** @type {Follows} */
  const none = { cards: { added: [], changed: [], removed: [] }, parts: [] };
  if (!before || !after || before === after) return none;
  const [ties, tiesNow, conflicts, conflictsNow] = [tiesOf(before), tiesOf(after), conflictsOf(before), conflictsOf(after)];
  const among = [
    { id: 'ties-new', label: W.newTies, lines: without(tiesNow, ties) },
    { id: 'ties-ended', label: W.endedTies, lines: without(ties, tiesNow) },
    { id: 'conflicts-new', label: W.newConflicts, lines: without(conflictsNow, conflicts) },
    { id: 'conflicts-ended', label: W.endedConflicts, lines: without(conflicts, conflictsNow) },
    { id: 'institutions', label: W.inInstitutions, lines: institutionsTold(before, after) },
    { id: 'places', label: W.placesInPowers, lines: placesTold(before, after) },
  ];
  const powers = [...backsProjection(before, after).filter((line) => line !== PROJECTION_WORDS.nothing), ...unityTold(before, after)];
  // where the people move among one another and no power with them, one line says so
  if (!powers.length && (ofPowers || among.some((part) => part.lines.length))) powers.push(PROJECTION_WORDS.nothing);
  return { cards: cardsTold(before, after), parts: [...among, { id: 'powers', label: W.powersLabel, lines: powers }, ...crisesTold(before, after)].filter((part) => part.lines.length) };
}

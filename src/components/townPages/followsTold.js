import { cardPowerParts } from '../../domain/people/cardPowers.js';
import { powerOrderOf } from '../../domain/people/membership.js';
import { listedPowersOf } from '../../domain/dossier/powerSupport.js';
import { composeCrisisPage, CRISIS_PAGE_COPY } from '../../domain/crisis/crisisPage.js';
import { CRISIS_ROLE_LABEL } from '../../domain/crisis/crisisCast.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../domain/display/npcInteriorityRead.js';
import { dealingShown } from '../../domain/display/dealingShown.js';
import { upperFirst } from '../../domain/display/labelCase.js';
import { throughRenames } from '../../domain/townEdit/backsFeed.js';
import { calledAnewBetween } from '../../domain/seat/majorPowers.js';
import { nameOf as nameOfPower } from '../../domain/rulingPower.js';
import { unityOf } from '../../generators/people/unity.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { officeAsHeld } from '../../data/officeHolderForms.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { backsProjection } from './backsProjection.js';
import { instName } from './changeSummary.js';
import {
  betweenMoved, conflictEndsLine, conflictLine, nowReads, heldInCrisisLine, lackingLine, lackingNoMoreLine, newPersonLine, partInCrisisLine, peopleInLine, personPartLine, placeInPower, PROJECTION_WORDS, standsNowLine, tieLine, TOWN_PAGE_WORDS as W, unityLine,
} from '../../copy/townPages.js';
import { peaceMadeIn, pointPeopleOf } from '../../domain/people/pointPeople.js';
import { rowMarkText, supplyOfHouse } from '../../domain/display/supplyShown.js';

/**
 * townPages/followsTold.js: WHAT A CHANGE OF THE PEOPLE BRINGS WITH IT (WHAT CHANGES; the owner's words of 2026-12-25: "every add or edit page should
 * have that what changes column ... noting that adding then introduces things like new ties for NPCs and changing the forumla for the
 * institution taht NPC is a part of that could change the makeup of the settlement").
 *
 * EVERY LINE IS A DIFFERENCE OF TWO READINGS of the record: the settlement as it stands and the settlement as the change leaves it, which the
 * page has from the one door (domain/townEdit/door.js). Each is read by what the settlement's own pages read it by: a card's parts as the NPCs page
 * prints them, the ties and the conflicts by the words their pages print, who stands for a power in a conflict by the reading the Power page
 * prints (domain/people/pointPeople.js), what an institution lacks by its own mark (domain/display/supplyShown.js), the places in the powers as a card prints them, the powers by the
 * projection of "Backs" (backsProjection.js), their unity by the forge's own measure (generators/people/unity.js), who has a part in a crisis as the
 * Crisis page prints it. Nothing is reckoned here, and what does not move is not told. It writes nothing.
 *
 * @typedef {{ cards: { added: string[], changed: string[], removed: string[] }, parts: Array<{ id: string, label: string, lines: string[] }>,
 *   came: Array<{ name: string, line: string }>, said: { powers: string[], houses: string[], causes: string[] } }} Follows
 *   `cards`: what stands on the cards themselves; `parts`: what follows from it, each part under its label; `came`: the lines of `cards.added` that
 *   say who comes; `said`: what of the door's own lines these say already, the powers whose influence comes from nought or goes to it and those another size calls otherwise, the institutions whose NPCs are counted
 *   and the causes of what is left (`saidOnce`)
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
  [W.constraint, (p, town) => words(npcOnImportsOf(town, p).activeConstraint)],
]);
/** Said of one who comes or goes in the same breath as their name. */
const IN_THE_NAME = new Set([W.name, W.role]);
/** What of a card is told to go with somebody who leaves: what a table may be playing with. */
const GOES_ALONG = new Set([W.wantsNow, W.wantsInLife, W.secretHead, W.hook]);

/** The powers their maker hid, before the change or after it, which are not told of. @param {any[]} towns @returns {Set<string>} */
const hiddenPowersOf = (...towns) => new Set(towns.flatMap((town) => list(town?.powerStructure?.factions)).filter((f) => f.hidden === true).map((f) => String(nameOfPower(f))));
/** @param {any} town */
const peopleOf = (town) => new Map(list(town?.npcs).filter((p) => p.id != null).map((p) => [String(p.id), p]));

/** @typedef {(was: string, now: string) => boolean} Alike  whether two sentences say the same but for the names a change gave */
/**
 * A sentence that only says somebody's new name says what it said. A name is said whole, and after that by one of its words ("Hirschbrunner", "the Veteran
 * Soldier"), so every word of the old names and of the new ones counts as the same word here, on both sides. @param {any} before @param {any} after @returns {Alike}
 */
function alikeBetween(before, after) {
  const now = peopleOf(after);
  const names = [...peopleOf(before)].flatMap(([id, p]) => { const name = words(now.get(id)?.name); return name && words(p.name) !== name ? [words(p.name), name] : []; });
  if (!names.length) return (was, is) => was === is;
  const said = new Set(names.flatMap((name) => name.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u)).filter(Boolean));
  const plain = (/** @type {string} */ text) => text.replace(/[\p{L}\p{M}\p{N}]+/gu, (word) => (said.has(word.toLowerCase()) ? '\ue000' : word)).replace(/\ue000(?:[ '\u2019-]\ue000)*/g, '\ue000');
  return (was, is) => was === is || plain(was) === plain(is);
}

/**
 * What comes, what moves and what goes on the cards: whoever comes by name and role, then each person's parts in one line.
 * @param {any} before @param {any} after @param {(id: unknown) => string} nameOf @param {Alike} alike @returns {Follows['cards'] & { came: Follows['came'] }}
 */
function cardsTold(before, after, nameOf, alike) {
  const [was, now] = [peopleOf(before), peopleOf(after)];
  /** @type {Follows['cards'] & { came: Follows['came'] }} */
  const out = { added: [], changed: [], removed: [], came: [] };
  for (const id of new Set([...was.keys(), ...now.keys()])) {
    const [old, card] = [was.get(id), now.get(id)];
    if (old === card) continue;
    /** @type {{ added: string[], changed: string[], removed: string[] }} */
    const moved = { added: [], changed: [], removed: [] };
    for (const [head, read] of CARD_PARTS) {
      if ((!old || !card) && IN_THE_NAME.has(head)) continue;
      if (!card && !GOES_ALONG.has(head)) continue;
      const [a, b] = [old ? read(old, before) : '', card ? read(card, after) : ''];
      if (a !== b && (head === W.name || !a || !b || !alike(a, b))) moved[!a ? 'added' : !b ? 'removed' : 'changed'].push(head);
    }
    const name = nameOf(id);
    if (!old) { const line = newPersonLine(name, roleSaid(card)); out.added.push(line); out.came.push({ name, line }); }
    for (const how of /** @type {const} */ (['added', 'changed', 'removed'])) if (moved[how].length) out[how].push(personPartLine(name, moved[how].join(', ')));
  }
  return { came: out.came, added: orderByName(out.added, (w) => w), changed: orderByName(out.changed, (w) => w), removed: orderByName(out.removed, (w) => w) };
}

/**
 * What stands between two of the settlement's own: the two, what it is, and the line that says it.
 * @typedef {{ ends: [string, string], part: string, line: string, own?: string }} Between  `own`: the words of its own that stand beside it
 */
/** The ties of a settlement, each by its two and its kind, with its own words. @param {any} town @param {(id: unknown, stored: unknown) => string} nameOf @returns {Between[]} */
const tiesOf = (town, nameOf) => list(town?.relationships).map((t) => {
  const kind = tieKindShown(t.typeName || t.type);
  return { ends: [String(t.from ?? t.npc1Name), String(t.to ?? t.npc2Name)], part: kind, line: tieLine(nameOf(t.from, t.npc1Name), nameOf(t.to, t.npc2Name), kind), own: [t.description, t.tension].map(words).join('\n') };
});
/** The conflicts between the powers, each by its two and what it is about, as the Power page heads it. @param {any} town @param {Set<string>} hidden @returns {Between[]} */
const conflictsOf = (town, hidden) => list(town?.conflicts).filter((c) => !(Array.isArray(c.parties) ? c.parties : []).some((/** @type {unknown} */ name) => hidden.has(String(name)))).map((c) => {
  const [one, other, part] = [words(c.parties?.[0]), words(c.parties?.[1]), words(c.issue)];
  return { ends: [one, other], part, line: conflictLine(one, other, part) };
});
/** What comes, what goes, and what stays between the same two and is another now. @param {Between[]} was @param {Between[]} now @param {Alike} alike @returns {{ came: string[], went: string[], moved: string[] }} */
function betweenTold(was, now, alike) {
  const keyOf = (/** @type {Between} */ b) => JSON.stringify([b.ends, b.part]);
  const [held, holds] = [was, now].map((all) => new Set(all.map(keyOf)));
  const went = was.filter((b) => !holds.has(keyOf(b)));
  /** @type {string[]} */
  const [moved, came] = [[], []];
  // the same two and the same kind, told in other words of its own
  const ownWords = new Map(was.map((b) => [keyOf(b), b.own]));
  for (const b of now) if (held.has(keyOf(b)) && !alike(ownWords.get(keyOf(b)) ?? '', b.own ?? '')) moved.push(b.line);
  for (const b of now.filter((x) => !held.has(keyOf(x)))) {
    const at = went.findIndex((x) => x.ends.every((end) => b.ends.includes(end)));
    if (at < 0) { came.push(b.line); continue; }
    const [old] = went.splice(at, 1);
    moved.push(betweenMoved(old.line, b.line, b.part, old.ends[0] !== b.ends[0]));
  }
  const inOrder = (/** @type {string[]} */ lines) => orderByName(lines, (w) => w);
  return { came: inOrder(came), went: inOrder(went.map((b) => b.line)), moved: inOrder(moved) };
}

/**
 * WHO STANDS FOR A POWER IN A CONFLICT (domain/people/pointPeople.js, the reading the conflict's own entry prints): for a conflict that stands
 * before and after, a line for each side whose person is another now; and which of the conflicts that went ended in peace, the people who stood
 * at odds across its two powers at odds no more (domain/people/pointPeople.js :: peaceMadeIn), by the line that says a conflict went.
 * A conflict with a power no page names is not told, as with the conflicts themselves.
 * @param {any} before @param {any} after @param {(id: unknown) => string} nameOf @param {ReadonlySet<string>} hidden the powers no page names
 * @returns {{ passed: string[], atPeace: Map<string, string> }}
 */
function conflictPeopleTold(before, after, nameOf, hidden) {
  const keyOf = (/** @type {any} */ c) => JSON.stringify([c.parties, c.issue]);
  const told = (/** @type {any} */ c) => Array.isArray(c.parties) && c.parties.length === 2 && !c.parties.some((/** @type {unknown} */ name) => hidden.has(String(name)));
  const small = (/** @type {unknown} */ issue) => { const t = words(issue); return t.charAt(0).toLowerCase() + t.slice(1); };
  const stood = new Map(list(before?.conflicts).filter(told).map((c) => [keyOf(c), c]));
  const stands = new Set(list(after?.conflicts).map(keyOf));
  /** @type {string[]} */
  const passed = [];
  for (const c of list(after?.conflicts)) {
    if (!stood.has(keyOf(c))) continue;
    const [was, now] = [pointPeopleOf(before, c).people, pointPeopleOf(after, c).people];
    now.forEach((id, i) => { if (id && id !== was[i]) passed.push(standsNowLine(nameOf(id), powerNameWithArticle(c.parties[i]), small(c.issue))); });
  }
  /** @type {Map<string, string>} */
  const atPeace = new Map();
  for (const c of stood.values()) {
    if (stands.has(keyOf(c)) || !peaceMadeIn(before, after, c)) continue; // whoever the places laid anew set at odds, it ended in peace
    atPeace.set(conflictLine(words(c.parties?.[0]), words(c.parties?.[1]), words(c.issue)), conflictEndsLine(powerNameWithArticle(c.parties[0]), powerNameWithArticle(c.parties[1])));
  }
  return { passed: orderByName(passed, (w) => w), atPeace };
}

/** How many people each institution has that stands before and after. @param {any} before @param {any} after @returns {{ lines: string[], names: string[] }} `names`: as they are stored */
function institutionsTold(before, after) {
  const counted = (/** @type {any} */ town) => {
    /** @type {Map<string, number>} */
    const many = new Map(list(town?.institutions).map((i) => [String(i.name), 0]));
    for (const p of list(town?.npcs)) { const key = p.institution?.kind === 'house' ? String(p.institution.key) : ''; if (many.has(key)) many.set(key, Number(many.get(key)) + 1); }
    return many;
  };
  const [was, now] = [counted(before), counted(after)];
  const moved = [...now].filter(([name, n]) => was.has(name) && was.get(name) !== n);
  return { names: moved.map(([name]) => name), lines: orderByName(moved.map(([name, n]) => peopleInLine(instName(name, after), Number(was.get(name)), n)), (w) => w) };
}

/**
 * What the institutions that stand before and after lack now, and what they lack no longer, each mark in its own words with the institutions that carry it. One
 * whose mark a crisis takes the place of is told by neither. @param {any} before @param {any} after @returns {string[]}
 */
function lacksTold(before, after) {
  const lackOf = (/** @type {any} */ town, /** @type {string} */ name) => { const lack = supplyOfHouse(town, name); return lack && lack.state !== 'bought' ? lack.words : ''; };
  const stood = new Set(list(before?.institutions).map((i) => String(i.name)));
  /** @type {Array<Map<string, string[]>>} */
  const [comes, goes] = [new Map(), new Map()];
  for (const inst of list(after?.institutions).filter((i) => stood.has(String(i.name)))) {
    const name = String(inst.name);
    const [was, now] = [before, after].map((town) => lackOf(town, name));
    if (was === now || (!now && rowMarkText(after, 'house', inst))) continue;
    const by = now ? comes : goes;
    by.set(now || was, [...(by.get(now || was) ?? []), instName(name, after)]);
  }
  const lines = (/** @type {Map<string, string[]>} */ by, /** @type {(words: string, houses: string) => string} */ line) => orderByName([...by].map(([words, houses]) => {
    const names = orderByName([...new Set(houses)], (w) => w);
    return line(words, names.join(`${names.some((name) => name.includes(',')) ? ';' : ','} `));
  }), (w) => w);
  return [...lines(comes, lackingLine), ...lines(goes, lackingNoMoreLine)];
}

/** Where everybody stands in the powers, by person and power, as a card prints it. @param {any} town @param {Set<string>} hidden @returns {Map<string, Map<string, string>>} */
function placesOf(town, hidden) {
  const order = powerOrderOf(town);
  return new Map([...peopleOf(town)].map(([id, p]) => [id, new Map(cardPowerParts(p, order).filter((m) => !hidden.has(m.power)).map((m) => [m.power, m.word]))]));
}
/** A line for each person whose place in a power comes, moves or goes. @param {any} before @param {any} after @param {(id: unknown) => string} nameOf @param {Set<string>} hidden @returns {string[]} */
function placesTold(before, after, nameOf, hidden) {
  const [was, now] = [placesOf(before, hidden), placesOf(after, hidden)];
  const lines = [...new Set([...now.keys(), ...was.keys()])].flatMap((id) => {
    const [a, b] = [was.get(id) ?? new Map(), now.get(id) ?? new Map()];
    const said = [...new Set([...b.keys(), ...a.keys()])].filter((power) => a.get(power) !== b.get(power)).map((power) => placeInPower(powerNameWithArticle(power), a.get(power) ?? null, b.get(power) ?? null));
    return said.length ? [personPartLine(nameOf(id), said.join('; '))] : [];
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

/**
 * Who has another part in a crisis that stands before and after, a part for each crisis, under its name; and which of its own words move with it.
 * @param {any} before @param {any} after @param {(id: unknown, stored: unknown) => string} nameOf @param {Alike} alike @returns {{ parts: Follows['parts'], changed: string[], emptied: string[] }} `emptied`: the causes of what nobody has any more
 */
function crisesTold(before, after, nameOf, alike) {
  /** @type {string[]} */
  const [changed, emptied] = [[], []];
  const was = new Map(composeCrisisPage(before).map((c) => [c.type, c]));
  /** A person a crisis names, by the one name they have on both sides. @param {any} town @param {unknown} stored */
  const calledNow = (town, stored) => nameOf(list(town?.npcs).find((p) => p.name === stored)?.id, stored);
  /** A part by the one label it has on both sides: an occupation words the defender's otherwise (ROUND 2, force, 4), and nobody has changed place by that. @param {any} r */
  const partOf = (r) => /** @type {Record<string, string>} */ (CRISIS_ROLE_LABEL)[r.role] ?? r.roleLabel;
  /** @param {any} section @param {any} town */
  const rolesOf = (section, town) => {
    /** @type {Map<string, Array<{ id: string, name: string }>>} */
    const by = new Map();
    for (const r of section.cast) by.set(partOf(r), [...(by.get(partOf(r)) ?? []), { id: `${r.kind}:${r.id}`, name: r.kind === 'institution' ? instName(r.name, town) : r.kind === 'npc' ? calledNow(town, r.name) : String(r.name) }]);
    return new Map([...by].map(([role, who]) => [role, orderByName(who, (n) => n.name)]));
  };
  /** @param {any} section @param {any} town */
  const heldOf = (section, town) => new Map(section.levers.map((/** @type {any} */ l) => [instName(l.institution, town), l.holderName ? [{ id: String(l.holderDoorId || l.holderName), name: calledNow(town, words(l.holderName)) }] : []]));
  const said = (/** @type {Array<{ name: string }>} */ who) => who.map((n) => n.name).join(', ');
  const same = (/** @type {Array<{ id: string }>} */ a, /** @type {Array<{ id: string }>} */ b) => a.map((n) => n.id).sort().join('\n') === b.map((n) => n.id).sort().join('\n'); // one by another name is the same one
  /** @param {Map<string, any[]>} a @param {Map<string, any[]>} b @param {(part: string, was: string, now: string) => string} say */
  const moved = (a, b, say) => orderByName([...new Set([...b.keys(), ...a.keys()])], (w) => w).flatMap((part) => {
    const [had, has] = [a.get(part) ?? [], b.get(part) ?? []];
    if (same(had, has)) return [];
    if (!has.length) emptied.push(say === heldInCrisisLine ? 'lever_empty' : 'role_empty');
    return [say(part, said(had), said(has))];
  });
  const parts = composeCrisisPage(after).flatMap((now) => {
    const old = was.get(now.type);
    if (!old) return [];
    const own = [!alike(String(old.hook ?? ''), String(now.hook ?? '')) ? W.hook : '', JSON.stringify(now.stakes) !== JSON.stringify(old.stakes) ? CRISIS_PAGE_COPY.stakes : ''].filter(Boolean);
    if (own.length) changed.push(personPartLine(now.label, own.join(', ')));
    const lines = [...moved(rolesOf(old, before), rolesOf(now, after), (part, a, b) => partInCrisisLine(String(upperFirst([...now.cast, ...now.absent].find((r) => partOf(r) === part)?.roleLabel ?? part)), a, b)), ...moved(heldOf(old, before), heldOf(now, after), heldInCrisisLine)];
    return lines.length ? [{ id: `crisis:${now.type}`, label: now.label, lines }] : [];
  });
  return { parts, changed, emptied };
}

/**
 * The door's lines without what this column says already: an institution left without an NPC is "from 1 to 0", a power that comes or goes has its influence from
 * nought or to it, and a part of a crisis that nobody has any more is "now nobody".
 * @param {{ delta: any[], left: any[] }} steps @param {Follows} follows
 */
export function saidOnce({ delta, left }, follows) {
  const { powers, houses, causes } = follows.said;
  return { delta: delta.filter((l) => l.thing?.kind !== 'power' || l.op === 'change' || !powers.includes(l.thing.name)), left: left.filter((l) => !causes.includes(l.cause) && !(l.cause === 'no_face' && houses.includes(l.thing?.name))) };
}

/**
 * What the change moves among the people and what follows from it.
 * @param {any} stood the settlement as it stands @param {any} after the settlement as the change leaves it
 * @param {{ ofPowers?: boolean, called?: Map<string, string> }} [how] `ofPowers`: the change is one of the powers, so that where none of them moves the column says so; `called`: by
 *   what name the page has somebody, by their id, where neither settlement has it @returns {Follows}
 */
export function followsTold(stood, after, { ofPowers = false, called = new Map() } = {}) {
  /** @type {Follows} */
  const none = { cards: { added: [], changed: [], removed: [] }, parts: [], came: [], said: { powers: [], houses: [], causes: [] } };
  if (!stood || !after || stood === after) return none;
  // A POWER THAT ANOTHER SIZE CALLS OTHERWISE (the Manor, the Gentry) is one power, read under the name it has now
  const calledAnew = calledAnewBetween(stood, after);
  const before = calledAnew.length ? throughRenames(stood, calledAnew) : stood;
  // ONE NAME FOR ONE PERSON, on both sides of a change: the page's own, else the name they have after it, else the one they had
  const [was, now] = [peopleOf(before), peopleOf(after)];
  const nameOf = (/** @type {unknown} */ id, /** @type {unknown} */ stored = '') => called.get(String(id)) || words(now.get(String(id))?.name) || words(was.get(String(id))?.name) || words(stored);
  const alike = alikeBetween(before, after);
  const hidden = hiddenPowersOf(before, after);
  const houses = institutionsTold(before, after);
  const [ties, conflicts] = [betweenTold(tiesOf(before, nameOf), tiesOf(after, nameOf), alike), betweenTold(conflictsOf(before, hidden), conflictsOf(after, hidden), alike)];
  const people = conflictPeopleTold(before, after, nameOf, hidden);
  const among = [
    { id: 'ties-new', label: W.newTies, lines: ties.came },
    { id: 'ties-ended', label: W.endedTies, lines: ties.went },
    { id: 'ties-changed', label: W.changedTies, lines: ties.moved },
    { id: 'conflicts-new', label: W.newConflicts, lines: conflicts.came },
    { id: 'conflicts-ended', label: W.endedConflicts, lines: conflicts.went.map((line) => people.atPeace.get(line) ?? line) },
    { id: 'conflicts-changed', label: W.changedConflicts, lines: [...people.passed, ...conflicts.moved] },
    { id: 'institutions', label: W.inInstitutions, lines: houses.lines },
    { id: 'places', label: W.placesInPowers, lines: placesTold(before, after, nameOf, hidden) },
  ];
  const figures = backsProjection(before, after).filter((line) => line !== PROJECTION_WORDS.nothing);
  const powers = [...figures, ...unityTold(before, after)];
  // where people or conflicts move and no power's figure with them, one line says so
  const moves = among.some((part) => part.lines.length);
  if (!figures.some((line) => / influence from /.test(line)) && moves) powers.unshift(W.sameInfluence);
  else if (!powers.length && ofPowers) powers.push(PROJECTION_WORDS.nothing);
  powers.push(...calledAnew.map(([old, name]) => nowReads(old, name)));
  // what they lack moves no power, so it is laid beside their people only here
  among.find((part) => part.id === 'institutions')?.lines.push(...lacksTold(before, after));
  const crises = crisesTold(before, after, nameOf, alike);
  const { came, ...cards } = cardsTold(before, after, nameOf, alike);
  return { came, cards: { ...cards, changed: orderByName([...cards.changed, ...crises.changed], (w) => w) }, parts: [...among, { id: 'powers', label: W.powersLabel, lines: powers }, ...crises.parts].filter((part) => part.lines.length),
    said: { powers: [...calledAnew.flat(), ...figures.flatMap((line) => / influence from 0 to | influence from \d+ to 0$/.test(line) ? [line.slice(0, line.lastIndexOf(': influence from '))] : [])], houses: houses.names, causes: crises.emptied } };
}

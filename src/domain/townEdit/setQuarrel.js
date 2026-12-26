/**
 * domain/townEdit/setQuarrel.js: A CONFLICT'S TWO POWERS AND WHAT THEY FIGHT OVER, CHOSEN BY THE MAKER (R121; the owner's words of about 18:10
 * UTC on 2026-12-22, "apply that tie design to active conflicts between powers"), a kind of the one door, with the lister the page reads.
 *
 * THE CHANGE: `{ kind: 'set-quarrel', id, from, to, about, take? }`: `id` the conflict's card as its page prints it (`galleryVeil.js ::
 * CARD_KINDS`), `from` and `to` two different powers by their stored names, `about` the key of one of the kinds of conflict
 * (`data/readyLines/quarrels.js :: QUARREL_KINDS`), `take` one issue of that kind as its table spells it, where the maker pressed a ready one.
 * Any kind may be chosen for any two powers: what is not normally forged between them is told, never refused. No pair stands in two conflicts,
 * and no issue twice in a settlement, as at its forging.
 *
 *   - THE WORDS stay where the kind stays and the issue is still open to these two. Else the kind's issues the forge could give them here are
 *     asked by the forge's own filters, and the greatest of their hashes is taken, with its stakes and a hook of its own; where the forge has none, one
 *     of the house's own conflicts of that kind, true of any two. How grave it is stays. No number of any stream is drawn for it.
 *   - ITS ID is its two powers and its issue, as a forged conflict's, so it moves with them; both its homes are written, where it stood.
 *   - WHAT RESTS ON IT follows: the note between the two powers (the old pair's as it stood without it, the new pair's with it), and a goal
 *     aimed at the other side, which takes the new words where its holder's power is still a party and is dealt again where it is not.
 *
 * REFUSALS: `unknown_entry`, `no_seed`, `not_an_option`.
 * @enforced-by tests/domain/townEdit/setQuarrel.test.js
 */
import { QUARREL_KINDS, issueAsNow, quarrelKindOf } from '../../data/readyLines/quarrels.js';
import { createPRNG } from '../../kernel/prng.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { sameJson } from '../../kernel/sameJson.js';
import { withQuarrel, withoutQuarrel } from '../../generators/factionDynamics.js';
import { createGenerationWorldLaw } from '../../generators/generationContext.js';
import { getStressFlags } from '../../generators/helpers.js';
import { onStream } from '../../generators/people/representatives.js';
import { buildConflictPlotHooks, GUARD_TALLY_HOOK_ROTA_TWIN, issueTemplatesOf, issuesOpenTo, quarrelFlagsOf, quarrelPowersOf, quarrelSentence, UNPAID_GUARD_HOOK_PAID_TWIN, UNPAID_GUARD_HOOK_ROTA_TWIN } from '../../generators/power/conflicts.js';
import { CARD_KINDS } from '../display/galleryVeil.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { drawDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { guardPayOf } from '../facts/guardPay.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { nameOf } from '../rulingPower.js';
import { GRID_POWER_OF_ROW } from '../seat/majorPowers.js';
import { newNamesOf } from './newNames.js';
import { dealGoalPart } from './personAttribute.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {{ name: string, category?: string, isGoverning?: boolean, council?: boolean }} Power */

export const SET_QUARREL = 'set-quarrel';

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const refused = (/** @type {string} */ code) => ({ ok: /** @type {const} */ (false), code });
/** An issue as a sentence goes on with it (`people/goals.js :: issueFill`, `factionDynamics.js`). @param {unknown} issue */
const small = (issue) => { const t = String(issue ?? '').trim(); return t.charAt(0).toLowerCase() + t.slice(1); };

/** The settlement's conflicts by home: its own list, and the powers'. @param {Rec} settlement */
const homesOf = (settlement) => [list(settlement.conflicts), list(settlement.powerStructure?.conflicts)];
/** Whether one of these conflicts is between these two. @param {Rec[]} quarrels @param {string} a @param {string} b */
const paired = (quarrels, a, b) => quarrels.some((c) => Array.isArray(c.parties) && c.parties.includes(a) && c.parties.includes(b));

/**
 * THE NAME A KEPT POWER BEARS TODAY, for each power some kept conflicts name that is no power of the place under that name: the name its
 * maker gave it since (newNames.js :: newNamesOf); else the name of the row that is the same power at another size, where one stands
 * (the Elders of a village are the Officials of a town; the Manor, the Gentry, the Nobility: seat/majorPowers.js). A change of size
 * renames only the powers that stand (placeChange.js, which lays those names on the memory itself: `quarrelsRenamed`); a power that is
 * away has no row to be renamed by, and comes back under whichever of its names the place gives it. One that is away under every name
 * keeps the name it was kept by. @param {Rec | null | undefined} settlement @param {Rec[]} quarrels @returns {Map<string, string>}
 */
export function todaysNames(settlement, quarrels) {
  const [renamed, stands] = [newNamesOf(settlement ?? {}), new Set(list(settlement?.powerStructure?.factions).map((f) => String(nameOf(f))))];
  /** @type {Map<string, string>} */
  const sameAt = new Map();
  for (const name of stands) if (Object.hasOwn(GRID_POWER_OF_ROW, name) && !sameAt.has(GRID_POWER_OF_ROW[name])) sameAt.set(GRID_POWER_OF_ROW[name], name);
  /** @type {Map<string, string>} */
  const out = new Map();
  for (const name of new Set(quarrels.flatMap((c) => (Array.isArray(c?.parties) ? c.parties.map(String) : [])))) {
    if (stands.has(name)) continue;
    const now = renamed.get(name) ?? (Object.hasOwn(GRID_POWER_OF_ROW, name) ? sameAt.get(GRID_POWER_OF_ROW[name]) : undefined);
    if (now !== undefined && now !== name) out.set(name, now);
  }
  return out;
}

/**
 * A CONFLICT ITS MAKER CHOSE IS THEIRS: the record remembers it beside the ties its maker chose (`townPlaces.madeQuarrels`, as
 * `townPlaces.made` for a tie: placesMade.js), by its two powers, whichever is named first and by their names of today, and its issue: a
 * crisis may bring two others a conflict over the same issue, and that one is the crisis's. A mark of an older save holds the issue alone
 * and is read by it. No page prints the mark and it is on no face a reader is given. Peace never ends such a conflict (peaceEnds.js).
 * @param {Rec | null | undefined} settlement @returns {(quarrel: Rec) => boolean}
 */
export const isMakersQuarrel = (settlement) => {
  const marks = marksOf(settlement);
  if (!marks.length) return () => false;
  return (quarrel) => marks.some((mark) => markIsOf(settlement, mark, quarrel));
};
/** Is this mark the one of this conflict? @param {Rec | null | undefined} s @param {Rec} mark @param {Rec | null | undefined} quarrel @returns {boolean} */
function markIsOf(s, mark, quarrel) {
  if (String(mark.issue) !== String(quarrel?.issue)) return false;
  if (!Array.isArray(mark.parties)) return true;
  const names = todaysNames(s, [mark, quarrel ?? {}]);
  // a power that is away is one power under each size's name for it, too
  const known = (/** @type {string} */ name) => (Object.hasOwn(GRID_POWER_OF_ROW, name) ? `\u0002${GRID_POWER_OF_ROW[name]}` : name);
  const two = (/** @type {unknown} */ parties) => (Array.isArray(parties) ? parties.map((name) => known(names.get(String(name)) ?? String(name))).sort().join('\u0000') : '');
  return two(mark.parties) === two(quarrel?.parties);
}
/** The marks as the record keeps them (the memory's own readers spell it so: seatKept.js, houseKept.js). @param {Rec | null | undefined} s @returns {Rec[]} */
const marksOf = (s) => list(s?.townPlaces?.madeQuarrels);
/**
 * The mark of a conflict its maker deletes goes with it (removeEntry.js): one left behind would make a later conflict of the site's own
 * between the same two over the same issue the maker's. @param {Rec} settlement written in place @param {Rec} quarrel
 * @returns {boolean} whether a mark went
 */
export function makersMarkGone(settlement, quarrel) {
  const marks = marksOf(settlement);
  const kept = marks.filter((m) => !markIsOf(settlement, m, quarrel));
  if (kept.length === marks.length) return false;
  const { madeQuarrels: _was, ...rest } = rec(settlement.townPlaces);
  const next = kept.length ? { ...rest, madeQuarrels: kept } : rest;
  if (Object.keys(next).length) settlement.townPlaces = next; else delete settlement.townPlaces;
  return true;
}
/** The mark written: the conflict as it stands now, for the one it was; a mark of a conflict that stands no more goes. @param {Rec} settlement written in place @param {Rec} old @param {Rec} next @param {Rec[]} others */
function makersQuarrel(settlement, old, next, others) {
  const places = rec(settlement.townPlaces);
  const kept = marksOf(settlement).filter((m) => !markIsOf(settlement, m, old) && !markIsOf(settlement, m, next) && others.some((c) => markIsOf(settlement, m, c)));
  settlement.townPlaces = { ...places, madeQuarrels: [...kept, { parties: next.parties.map(String), issue: String(next.issue) }] };
}

/**
 * The one conflict a card's id names, and the others that stand, or null. @param {Rec} settlement @param {unknown} id
 * @returns {null | { row: Rec, others: Rec[], isIt: (c: Rec) => boolean }}
 */
function quarrelAt(settlement, id) {
  const isIt = (/** @type {Rec} */ c) => CARD_KINDS.conflict.idOf(c) === String(id ?? '');
  const homes = homesOf(settlement);
  const row = homes.flat().find(isIt);
  if (!id || !row || !Array.isArray(row.parties) || row.parties.length !== 2 || homes.some((home) => home.filter(isIt).length > 1)) return null;
  return { row, others: (homes[0].length ? homes[0] : homes[1]).filter((c) => !isIt(c)), isIt };
}

/** What the forge reads of a settlement when it gives two powers a conflict (`power/conflicts.js :: generateConflicts`). @param {Rec} settlement */
export function quarrelGround(settlement) {
  const config = rec(settlement.config);
  const institutions = liveInstitutions(settlement);
  const seat = settlement.powerStructure?.seat ?? null;
  return {
    seed: String(settlement._seed ?? settlement.id ?? ''),
    powers: /** @type {Power[]} */ (quarrelPowersOf(settlement.powerStructure?.factions, seat)),
    issueTemplates: issueTemplatesOf(config.stressTypes || (config.stressType ? [config.stressType] : [])),
    stressFlags: getStressFlags(config, institutions),
    worldLaw: createGenerationWorldLaw(config, { tradeRoute: config.tradeRouteAccess, terrainType: config.terrainType }),
    instFlags: quarrelFlagsOf(config, institutions, seat),
    facts: factsOf({ ...settlement, institutions }),
    pay: guardPayOf({ institutions, defenseProfile: settlement.defenseProfile }),
  };
}
/** @typedef {ReturnType<typeof quarrelGround>} Ground */

/** The issues the forge could give these two here, but those held already. @param {Ground} ground @param {Power} a @param {Power} b @param {ReadonlySet<string>} held @returns {any[]} */
export const openIssues = (ground, a, b, held) => issuesOpenTo(a, b, ground).offered.filter((row) => !held.has(row.issue) && admits(ground, a, b, row));
/** Whether the facts of the place admit an issue. @param {Ground} ground @param {Power} a @param {Power} b @param {any} row @returns {boolean} */
const admits = (ground, a, b, row) => drawDeclared([row], { facts: ground.facts, key: `${ground.seed}::${a.name}>${b.name}::set-quarrel`, poolId: 'conflicts:ISSUES', surface: 'power', draw: () => row, drawKind: 'H' }).line === row;

/**
 * The hook an issue has between these two: always the same one, on this page and among its ready texts, but where another is asked for by a key.
 * @param {Ground} ground @param {Power} a @param {Power} b @param {any} row an issue of the forge's, or a line of the house's own @param {string} [key] @returns {string[]}
 */
export const quarrelHooks = (ground, a, b, row, key = `${ground.seed}::quarrel-hook`) => (row.hook ? [row.hook]
  : onStream(createPRNG(key), () => buildConflictPlotHooks(a, b, row, /** @type {any} */ (ground.instFlags), ground.stressFlags, /** @type {any} */ (ground.facts), /** @type {any} */ (ground.pay))));

/**
 * DOES THE PLACE BEAR THIS CONFLICT AS IT STANDS (its walls, its water, its magic, the crisis it is in)? The forge's own filter, asked of its
 * issue. Not which kinds of power may have it: the two have it already, and one of them may hold the seat no more. A line of the house's
 * own is true of any two, and an issue no table knows any more (an older save's) is left be.
 * @param {Ground} ground @param {Rec} quarrel its two powers stand @returns {boolean}
 */
export function quarrelBorne(ground, quarrel) {
  const issue = issueAsNow(quarrel.issue);
  const about = quarrelKindOf(issue);
  if (about === null || !Array.isArray(quarrel.parties) || QUARREL_KINDS[about].lines.some((line) => line.issue === issue)) return true;
  const [a, b] = quarrel.parties.map((/** @type {unknown} */ name) => powerAt(ground, String(name)));
  return issuesOpenTo(a, b, ground).applicableTemplates.some((row) => row.issue === issue && admits(ground, a, b, row));
}

/** The guard's hooks as its pay lets them stand (power/conflicts.js): lines of an issue's own, though its row spells another. */
const GUARD_TWINS = new Set([UNPAID_GUARD_HOOK_PAID_TWIN, UNPAID_GUARD_HOOK_ROTA_TWIN, GUARD_TALLY_HOOK_ROTA_TWIN]);
/**
 * A conflict that comes back, with a hook that is so today: a hook of its issue's own that the place does not bear any more (a boat at the
 * quay of a siege that is over) gives way to the one the forge would give it here; every other stays.
 * @param {Ground} ground @param {Rec} quarrel @returns {Rec} the same object where its hooks stay
 */
export function hooksAsBorne(ground, quarrel) {
  const row = ground.issueTemplates.find((r) => r.issue === issueAsNow(quarrel.issue));
  const own = Array.isArray(row?.hooks) ? row.hooks : [];
  if (!own.length || !Array.isArray(quarrel.plotHooks) || !Array.isArray(quarrel.parties)) return quarrel;
  const [a, b] = quarrel.parties.map((/** @type {unknown} */ name) => powerAt(ground, String(name)));
  // each hook of the issue asked alone, with no hook of the settlement's flags beside it
  const bare = { ...ground, stressFlags: {}, instFlags: { ...ground.instFlags, criminalEffective: 0 } };
  const borne = new Set(own.flatMap((/** @type {any} */ line) => quarrelHooks(/** @type {any} */ (bare), a, b, { ...row, hooks: [line] })));
  const texts = new Set(own.map((/** @type {any} */ line) => String(lineText(line))));
  if (!quarrel.plotHooks.some((hook) => (texts.has(String(hook)) || GUARD_TWINS.has(String(hook))) && !borne.has(String(hook)))) return quarrel;
  return { ...quarrel, plotHooks: quarrelHooks(ground, a, b, row) };
}

/** A power as the roster has it; one that has left it, by its name alone. @param {Ground} ground @param {unknown} name @returns {Power} */
const powerAt = (ground, name) => ground.powers.find((p) => p.name === name) ?? { name: String(name ?? '') };

/**
 * THE LISTER: what a maker may choose on a conflict's page. The powers for each place are those that stand, but those that already are in
 * another conflict with the other of the two; the other of the two is among them, for the two may change places. A power nobody here knows of is
 * not among them. Drawing nothing.
 * @param {Rec} settlement @param {unknown} id the card's id @param {{ from?: unknown, to?: unknown, about?: unknown, take?: unknown }} [now] what is chosen so far
 * @returns {null | { from: string, to: string, about: string | null, take: string, first: string[], second: string[], kinds: Array<{ key: string, label: string, fits: boolean }> }}
 */
export function quarrelChoices(settlement, id, now = {}) {
  const found = quarrelAt(settlement, id);
  if (!found) return null;
  const { row, others } = found;
  const ground = quarrelGround(settlement);
  const [from, to] = [now.from ?? row.parties[0], now.to ?? row.parties[1]].map((name) => powerAt(ground, name));
  const unknown = new Set(list(settlement.powerStructure?.factions).filter((f) => f.hidden === true).map((f) => nameOf(f)));
  const names = [...new Set(ground.powers.map((p) => p.name))].filter((name) => !unknown.has(name));
  const open = new Set(openIssues(ground, from, to, new Set(others.map((c) => issueAsNow(c.issue)))).map((issue) => quarrelKindOf(issue.issue)));
  const standing = now.about === undefined ? quarrelKindOf(row.issue) : now.about;
  return {
    from: from.name, to: to.name, take: String(now.take ?? row.issue),
    about: typeof standing === 'string' && Object.hasOwn(QUARREL_KINDS, standing) ? standing : null,
    first: names.filter((name) => name === to.name || !paired(others, name, to.name)),
    second: names.filter((name) => name === from.name || !paired(others, from.name, name)),
    kinds: Object.entries(QUARREL_KINDS).map(([key, { label }]) => ({ key, label, fits: open.has(key) })),
  };
}

/**
 * What these two fight over: the issue's row, and whether the conflict's own words stay.
 * @param {Ground} ground @param {Rec} old @param {string | null} about @param {unknown} take @param {Power} a @param {Power} b @param {ReadonlySet<string>} held
 * @returns {{ row: any, stays: boolean }}
 */
function termsFor(ground, old, about, take, a, b, held) {
  const open = openIssues(ground, a, b, held);
  const own = about === null ? [] : QUARREL_KINDS[about].lines.filter((line) => !held.has(line.issue));
  const among = [...open.filter((row) => quarrelKindOf(row.issue) === about), ...own];
  const asked = take == null ? null : among.find((row) => row.issue === take);
  if (asked && asked.issue !== issueAsNow(old.issue)) return { row: asked, stays: false };
  const stands = about === null || among.some((row) => row.issue === issueAsNow(old.issue));
  if (stands) return { row: { ...ground.issueTemplates.find((row) => row.issue === issueAsNow(old.issue)), issue: String(old.issue), stakes: String(old.stakes ?? '') }, stays: true };
  const rows = among.filter((row) => !own.includes(row));
  const [first] = (rows.length ? rows : own).map((row) => ({ row, rank: fnv1a32(`${ground.seed}::${a.name}>${b.name}::${row.id ?? row.issue}`) })).sort((x, y) => y.rank - x.rank);
  return { row: first.row, stays: false };
}

/** @param {string} words */
const escaped = (words) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** One phrase of a sentence exchanged for another, where it stands whole. @param {string} text @param {string} was @param {string} now */
const exchanged = (text, was, now) => text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped(was)}(?![\\p{L}\\p{N}])`, 'gu'), () => now);

/**
 * The matters one crisis opens, by their issue, from the forge's own table (`power/conflicts.js :: issueTemplatesOf`): what a town in that
 * crisis may draw and a town without it may not. @param {string} type @returns {Set<string>}
 */
export const issuesOfCrisis = (type) => {
  const always = new Set(issueTemplatesOf([]).map((row) => String(row.issue)));
  return new Set(issueTemplatesOf([type]).map((row) => String(row.issue)).filter((issue) => !always.has(issue)));
};

/** What a goal part is aimed at: the power it names, and whether it was written of a conflict (`people/goals.js`, the family POWER). @param {Rec} intent */
const aimOf = (intent) => ({ rival: rec(intent.target).kind === 'power' ? String(rec(intent.target).id) : null, ofQuarrel: intent.family === 'POWER' && intent.kind === 'conflict' });

/**
 * Does a goal speak of a conflict that stands no more? A part written of a conflict names the other power and the issue; it holds while a
 * conflict with that power in it and that issue stands (houseKept.js asks it of a goal that comes back with its person).
 * @param {Rec | null | undefined} goal @param {Rec} settlement @returns {boolean}
 */
export function goalOfQuarrelGone(goal, settlement) {
  const standing = homesOf(settlement).flat();
  return ['short', 'long'].some((part) => {
    const { rival, ofQuarrel } = aimOf(rec(rec(rec(goal).intent)[part]));
    if (!ofQuarrel || rival === null) return false;
    const words = String(rec(goal)[part] ?? '').toLowerCase();
    return !standing.some((c) => Array.isArray(c.parties) && c.parties.includes(rival) && String(c.issue ?? '').trim() !== '' && words.includes(String(c.issue).trim().toLowerCase()));
  });
}

/**
 * Does a goal speak of this conflict: a part of it written of a conflict, which names one of its two powers as the other side, and its
 * issue. @param {Rec | null | undefined} goal @param {Rec} quarrel @returns {boolean}
 */
export function goalOfQuarrel(goal, quarrel) {
  const said = small(quarrel?.issue).toLowerCase();
  const parties = Array.isArray(quarrel?.parties) ? quarrel.parties.map(String) : [];
  return said !== '' && ['short', 'long'].some((part) => {
    const { rival, ofQuarrel } = aimOf(rec(rec(rec(goal).intent)[part]));
    return ofQuarrel && rival !== null && parties.includes(rival) && String(rec(goal)[part] ?? '').toLowerCase().includes(said);
  });
}

/**
 * THE GOALS THAT SPEAK OF THE CONFLICT (`people/goals.js`, the family POWER: `{power}`, `{rival}` and `{issue}`). Where the holder's power is still a
 * party, the sentence keeps its form and takes the new rival's name and the new issue; where it is not, that part is dealt again from its own
 * options, and a long that then shares the short's family after it. A goal in a maker's own words stays, and is told.
 * @param {Rec} settlement written in place @param {Rec} old @param {Rec} next @param {any} stream
 * @returns {{ delta: DeltaLine[], left: LeftLine[] }}
 */
function goalsFollow(settlement, old, next, stream) {
  /** @type {DeltaLine[]} */ const delta = [];
  /** @type {LeftLine[]} */ const left = [];
  const said = small(old.issue);
  for (const card of list(settlement.npcs)) {
    let dealt = false;
    let moved = false;
    const thing = { kind: 'person', id: String(card.id) };
    for (const part of /** @type {const} */ (['short', 'long'])) {
      const goal = rec(card.goal);
      const words = String(goal[part] ?? '');
      const intent = rec(rec(goal.intent)[part]);
      const { rival, ofQuarrel } = aimOf(intent);
      const names = said !== '' && words.toLowerCase().includes(said.toLowerCase());
      const ofIt = names && ofQuarrel && rival !== null && old.parties.includes(rival);
      const clash = part === 'long' && dealt && intent.family != null && intent.family === rec(rec(goal.intent).short).family;
      if (!ofIt && !clash) {
        if (names && !Object.keys(intent).length) left.push({ thing, cause: 'words_name_gone' });
        continue;
      }
      const mine = old.parties.find((/** @type {string} */ name) => name !== rival);
      const facing = next.parties.includes(mine) ? next.parties.find((/** @type {string} */ name) => name !== mine) : null;
      if (ofIt && facing && words.includes(said)) {
        const now = exchanged(exchanged(words, powerNameWithArticle(String(rival)), powerNameWithArticle(facing)), said, small(next.issue));
        if (now === words) continue;
        card.goal = { ...goal, [part]: now, intent: { ...rec(goal.intent), [part]: { ...intent, target: { ...rec(intent.target), id: facing } } } };
        moved = true;
        continue;
      }
      if (dealGoalPart(settlement, card, part, stream.fork(`goal-${String(card.id)}-${part}`))) { dealt = true; moved = true; }
      else left.push({ thing, cause: 'goal_unfit' });
    }
    if (moved) delta.push({ op: 'change', thing, field: 'goal', cause: 'quarrel_goal_follows' });
  }
  return { delta, left };
}

/**
 * A CONFLICT GONE FROM THE RECORD BY ITSELF (peaceEnds.js): the note between its two powers as it stood without it, then both its homes,
 * then the goals that spoke of it, each such part dealt again from its own options, as where its holder's power is no longer a party.
 * @param {Rec} settlement written: its lists are new lists, its people must be copies @param {Rec} old the conflict that goes
 * @param {Parameters<typeof goalsFollow>[3]} stream @returns {{ delta: DeltaLine[], left: LeftLine[] }}
 */
export function quarrelGone(settlement, old, stream) {
  const id = CARD_KINDS.conflict.idOf(old);
  const gone = (/** @type {Rec} */ c) => !!c && typeof c === 'object' && CARD_KINDS.conflict.idOf(c) === id;
  const [ours, theirs] = homesOf(settlement);
  const stand = [...ours, ...theirs.filter((c) => !ours.some((x) => CARD_KINDS.conflict.idOf(x) === CARD_KINDS.conflict.idOf(c)))].filter((c) => !gone(c));
  if (settlement.powerStructure) settlement.powerStructure = withoutQuarrel(settlement.powerStructure, old, stand);
  if (Array.isArray(settlement.conflicts)) settlement.conflicts = settlement.conflicts.filter((/** @type {Rec} */ c) => !gone(c));
  if (Array.isArray(settlement.powerStructure?.conflicts)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: settlement.powerStructure.conflicts.filter((/** @type {Rec} */ c) => !gone(c)) };
  return goalsFollow(settlement, old, { parties: [], issue: '' }, stream);
}

/**
 * A CONFLICT PASSES WITH THE SEAT (the chair's word on R82, 2026-12-25): the power that held the seat is a power of the place no more, and
 * the conflict it stood in goes on with the power that holds the seat now, where no conflict stands between that power and the other
 * party and the matter is one the forge could give these two here (or one of the house's own, true of any two). Its sentence is the
 * forge's for the two; its issue, its stakes, its gravity and its hook stay; the note between the powers and the goals follow as where a
 * maker gives a conflict another power. It is not the maker's: no mark is left.
 * @param {Rec} settlement written in place: its lists are new lists, its people must be copies @param {Rec} old the conflict as it stands
 * @param {string} lost its party that is gone @param {string} holder who holds the seat now @param {Parameters<typeof goalsFollow>[3]} stream
 * @returns {{ next: Rec, delta: DeltaLine[], left: LeftLine[] } | null} null where it cannot pass: nothing is written then
 */
export function quarrelPassed(settlement, old, lost, holder, stream) {
  const found = quarrelAt(settlement, CARD_KINDS.conflict.idOf(old));
  if (!found) return null;
  const { row, others } = found;
  const other = String(row.parties.find((/** @type {unknown} */ name) => name !== lost) ?? '');
  const ground = quarrelGround(settlement);
  const stands = (/** @type {string} */ name) => ground.powers.some((p) => p.name === name);
  if (!row.parties.includes(lost) || !other || holder === other || holder === lost || !stands(holder) || !stands(other) || paired(others, holder, other)) return null;
  const parties = row.parties.map((/** @type {unknown} */ name) => (name === lost ? holder : String(name)));
  const [a, b] = parties.map((/** @type {string} */ name) => powerAt(ground, name));
  const about = quarrelKindOf(row.issue);
  const fits = openIssues(ground, a, b, new Set(others.map((c) => String(c.issue)))).some((r) => r.issue === row.issue)
    || (about !== null && QUARREL_KINDS[about].lines.some((line) => line.issue === row.issue));
  if (!fits) return null;
  const terms = { ...ground.issueTemplates.find((r) => r.issue === row.issue), issue: String(row.issue), stakes: String(row.stakes ?? '') };
  const told = 'description' in row && !('desc' in row) ? 'description' : 'desc';
  /** @type {Rec} */
  const next = { ...row, parties, [told]: quarrelSentence(ground.powers, a, b, terms, String(row.intensity || 'moderate')) };
  return { next, ...quarrelBecomes(settlement, row, next, stream) };
}

/**
 * One conflict of the record becomes another, in both its homes, with the note between the powers (the old pair's as it stood without it,
 * the new pair's with it) and the goals that spoke of it, as where a maker gives a conflict another power. No mark is left.
 * @param {Rec} settlement written in place: its lists are new lists, its people must be copies @param {Rec} old as it stands @param {Rec} next
 * @param {Parameters<typeof goalsFollow>[3]} stream @returns {{ delta: DeltaLine[], left: LeftLine[] }}
 */
export function quarrelBecomes(settlement, old, next, stream) {
  const id = CARD_KINDS.conflict.idOf(old);
  const isIt = (/** @type {Rec} */ c) => CARD_KINDS.conflict.idOf(c) === id;
  const [ours, theirs] = homesOf(settlement);
  const others = (ours.length ? ours : theirs).filter((c) => !isIt(c));
  if (ours.some(isIt)) settlement.conflicts = ours.map((c) => (isIt(c) ? { ...next } : c));
  if (theirs.some(isIt)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: theirs.map((c) => (isIt(c) ? { ...next } : c)) };
  if (settlement.powerStructure) settlement.powerStructure = withQuarrel(withoutQuarrel(settlement.powerStructure, old, others), next, [...others, next]);
  return goalsFollow(settlement, old, next, stream);
}

/**
 * A conflict that stood once stands again, in both homes, at its old place where the list is long enough, with its note between the two
 * powers. @param {Rec} settlement written in place: its lists are new lists @param {Rec} next @param {number} at
 */
export function quarrelStandsAgain(settlement, next, at) {
  const laid = (/** @type {unknown} */ home) => { const rows = Array.isArray(home) ? [...home] : []; rows.splice(Math.min(Math.max(0, at), rows.length), 0, { ...next }); return rows; };
  const both = Array.isArray(settlement.conflicts) || !Array.isArray(settlement.powerStructure?.conflicts);
  if (both) settlement.conflicts = laid(settlement.conflicts);
  if (settlement.powerStructure && (Array.isArray(settlement.powerStructure.conflicts) || both)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: laid(settlement.powerStructure.conflicts) };
  if (settlement.powerStructure) settlement.powerStructure = withQuarrel(settlement.powerStructure, next, homesOf(settlement)[0]);
}

/** @param {Rec} settlement @param {Rec} change */
function apply(settlement, change) {
  const found = quarrelAt(settlement, change.id);
  if (!found) return refused('unknown_entry');
  if (String(settlement._seed ?? settlement.id ?? '') === '') return refused('no_seed');
  const { row: old, others, isIt } = found;
  const id = String(change.id);
  const ground = quarrelGround(settlement);
  const [a, b] = [change.from, change.to].map((name) => (ground.powers.some((p) => p.name === name) || old.parties.includes(name) ? powerAt(ground, name) : null));
  const was = quarrelKindOf(old.issue);
  const about = change.about == null ? null : String(change.about);
  if (!a || !b || a.name === b.name || (about === null ? was !== null : !Object.hasOwn(QUARREL_KINDS, about)) || paired(others, a.name, b.name)) return refused('not_an_option');
  const { row, stays } = termsFor(ground, old, about, change.take, a, b, new Set(others.map((c) => issueAsNow(c.issue))));
  if (stays && old.parties[0] === a.name && old.parties[1] === b.name) return refused('not_an_option');

  const told = 'description' in old && !('desc' in old) ? 'description' : 'desc';
  /** @type {Rec} */
  const next = {
    ...old, parties: [a.name, b.name], issue: row.issue, stakes: stays ? old.stakes : row.stakes,
    [told]: quarrelSentence(ground.powers, a, b, row, String(old.intensity || 'moderate')),
    plotHooks: stays ? old.plotHooks : quarrelHooks(ground, a, b, row),
  };
  const nextId = CARD_KINDS.conflict.idOf(next);
  /** @type {DeltaLine[]} */
  const delta = nextId === id ? [{ op: 'change', thing: { kind: 'quarrel', id }, cause: 'attribute_set' }]
    : [{ op: 'remove', thing: { kind: 'quarrel', id }, cause: 'attribute_set' }, { op: 'add', thing: { kind: 'quarrel', id: nextId }, cause: 'attribute_set' }];
  const [ours, theirs] = homesOf(settlement);
  if (ours.some(isIt)) {
    settlement.conflicts = ours.map((c) => (isIt(c) ? { ...next } : c));
    delta.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause: 'attribute_set' });
  }
  const powers = /** @type {(field: string) => DeltaLine} */ ((field) => ({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field, cause: 'attribute_set' }));
  if (theirs.some(isIt)) {
    settlement.powerStructure = { ...settlement.powerStructure, conflicts: theirs.map((c) => (isIt(c) ? { ...next } : c)) };
    delta.push(powers('conflicts'));
  }
  const noted = withQuarrel(withoutQuarrel(settlement.powerStructure, old, others), next, [...others, next]);
  if (!sameJson(noted?.factionRelationships, settlement.powerStructure?.factionRelationships)) {
    settlement.powerStructure = noted;
    delta.push(powers('factionRelationships'));
  }
  const remembered = settlement.townPlaces ?? null;
  makersQuarrel(settlement, old, next, others);
  if (!sameJson(remembered, settlement.townPlaces)) delta.push({ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'attribute_set' });
  const stream = createPRNG(ground.seed).fork('town-edit').fork(SET_QUARREL).fork(id).fork(`${a.name}>${b.name}`).fork(String(row.issue));
  const goals = goalsFollow(settlement, old, next, stream);
  return { ok: /** @type {const} */ (true), settlement, delta: [...delta, ...goals.delta], left: goals.left };
}

export default Object.freeze({ kind: SET_QUARREL, apply });

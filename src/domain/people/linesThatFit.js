/**
 * domain/people/linesThatFit.js: WHAT IS SAID OF A PERSON, AND OF TWO PEOPLE, IS TRUE OF THEM. A tie's sentences, a secret, a
 * hook, a want and a look are each drawn from a list by its kind alone. This is the one place that lays each drawn line beside
 * the people it speaks of (their work and post, their years, where they come from and when, whom they are married to, whether they
 * rule) and, where the line cannot be true of them, says the next line of the same list that can. No draw: the people, the
 * ties, their kinds and strengths and every number stand; which text of its own list is said follows the facts.
 *
 *   peopleLinesThatFit(settlement, { narrated })   the settlement with every such line true of its people; the same object
 *                                                  where nothing moves. A birth ends with it.
 *   withPeopleShown(settlement, { narrated })      the same, memoised: every page, the print and every export read a stored
 *                                                  settlement through it, so that one saved before is said right without a
 *                                                  word of its record written anew.
 *
 * A LINE A MAKER WROTE IS NEVER TOUCHED: it is no list's line, or the record says it is theirs (`display/makersWords.js`,
 * `userEdits.js`). `narrated`: a copy whose words were told anew; only a line of a list, letter for letter, is read there.
 * A FACT THE RECORD DOES NOT STATE REFUSES NOTHING: a reader's copy carries nobody's age, so no line is judged by it.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/people/linesThatFit.test.js
 * @enforced-by tests/domain/coherence/slipsPeople.test.js
 */
import {
  HANDLER_TIE_ARCHETYPES, NPC_CRIMINAL_SECRETS_BY_HOLDER, NPC_FACTION_LOYALTY, NPC_FEATURES, NPC_PLOT_HOOKS, NPC_PRESENTATION_MODES, REVERSED_TIE,
  SECRETS_DENIED_BY_TEMPERAMENT, STRESS_ECONOMIC_EFFECTS, tieIndexOf, votersOf,
} from '../../data/npcData.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../data/stressInstitutionEffects.js';
import { GOAL_SECRET_REFUSAL_ROWS } from '../../data/people/goalSecretRefusals.js';
import { contraryToAny } from '../../data/people/contraryTraits.js';
import { NPC_DEALING_LINES } from '../../data/people/dealingLines.js';
import { DEALING_SHOWS } from '../../data/people/dealingsShow.js';
import { traitWords } from '../../data/people/traitWords.js';
import { TITLE_LINE_DECLARATIONS, TITLE_LINE_TWINS, TITLE_PRESENTATIONS, TITLE_SECRET_INSTEAD, TITLE_SECRETS } from '../../data/people/titleSecretsPresentations.js';
import { hasCustomers, holdsPost, isOfWork, leastYearsOf, makesThings, sellsWares, servesOffice, workKnown, yearsBetween } from '../../data/people/workOf.js';
import { LINES_SAID_BEFORE } from '../../data/people/linesSaidBefore.js';
import { boundReflexives, heldCardLine } from '../../data/people/personMention.js';
import { tiePairPool } from '../../data/people/tiePairPool.js';
import { splitTitleShown } from '../crisis/speakerOfTheSplit.js';
import { defenseFactsOf, forceWordsOf } from '../defense/defenseFacts.js';
import { powerNameWithArticle, powerVerb } from '../display/powerSentenceName.js';
import { titleShownIn } from '../display/churchLinesElsewhere.js';
import { isMakersWords } from '../display/makersWords.js';
import { lineText } from '../facts/drawDeclared.js';
import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { rulingBodyOf } from '../facts/rulingBody.js';
import { sharesPower } from '../facts/sharedPower.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { seatPowerOf, wayOf } from '../seat/governmentRecord.js';
import { personShownOf, rulerTitleOn } from '../seat/rulerTitleShown.js';
import { isEdited } from '../userEdits.js';
import { besideFactsOf, besideTheRest } from './tieBesideTheRest.js';
import { lineOfATieAlone } from './tieToldAlone.js';
import { wantsThatFit } from './wantsThatFit.js';
import { bondsOf, secretIsOfHeart } from '../voices/bonds.js';
import { familyNameOf, headsOldFamily, rootsOf, secretIsPast } from '../voices/roots.js';

/** @typedef {Record<string, any>} Rec */
const list = (/** @type {unknown} */ v) => /** @type {Rec[]} */ (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim() : '');
/** Whether the record bears what a row of a list declares: asked of one row, nothing is drawn. @param {any} row @param {() => any} facts @param {Rec} [ctx] */
const admits = (row, facts, ctx) => !row?.twinOf && declarationAdmits(declarationOf(row), facts(), ctx ? { ctx } : {}).admitted;

// ── THE FACTS OF A PERSON ────────────────────────────────────────────────────────────────────────────────────────────
/** @typedef {ReturnType<typeof readersOf>} Facts */
/** @param {Rec} s the settlement */
function readersOf(s) {
  const roots = rootsOf(s);
  const bonds = bondsOf(s);
  const governing = seatPowerOf(s);
  const kindOfPower = new Map(list(s.powerStructure?.factions).flatMap((f) => [f.faction, f.name].filter((n) => typeof n === 'string').map((n) => [n, text(f.category)])));
  const names = list(liveInstitutions(s)).map((i) => `${text(i.name)} ${text(i.family)}`);
  const memberships = (/** @type {Rec} */ c) => list(c?.memberships);
  const came = (/** @type {Rec} */ c) => { const r = roots.get(String(c?.id)); return r && /^came-(?:grown|young)$/.test(r.kind) ? Number(r.years) : null; };
  const rules = (/** @type {Rec} */ c) => rulerTitleOn(s, c) !== null || (governing !== '' && memberships(c).some((m) => m.power === governing && m.rank === 1));
  // a vote is cast where a council or an assembly holds the seat; an old record that names no way is asked whether a body rules
  const way = wayOf(s);
  const votesHere = way ? way === 'council' || way === 'assembly' : rulingBodyOf(s) === true;
  /** @type {Map<string, number>} the ties between each two */ const tiesOfPair = new Map();
  const pairOf = (/** @type {unknown} */ a, /** @type {unknown} */ b) => [String(a), String(b)].sort().join('\u0000');
  for (const t of list(s.relationships)) tiesOfPair.set(pairOf(t.from, t.to), (tiesOfPair.get(pairOf(t.from, t.to)) || 0) + 1);
  return {
    rules,
    /** a line its maker chose on the person's page, by its kind (townEdit/linesToday.js) */
    chose: (/** @type {Rec} */ c, /** @type {string} */ kind) => list(s.townPlaces?.chosen).some((x) => x.part === kind && x.id === String(c?.id)),
    /** holds the seat in their own right, and serves nobody in it */
    ownsTheSeat: (/** @type {Rec} */ c) => s.powerStructure?.seat?.way === 'crown' && rules(c),
    beside: besideFactsOf(s, rules),
    /** sits where votes are cast: of the power in the seat, and the seat a council or an assembly; null where the card names no power of its own */
    castsVote: (/** @type {Rec} */ c) => (Array.isArray(c?.memberships) && governing !== '' ? votesHere && memberships(c).some((m) => m.power === governing) : null),
    /** spends the place's own money; null where the card names no power of its own */
    holdsPurse: (/** @type {Rec} */ c) => (Array.isArray(c?.memberships) && governing !== '' ? rules(c) : null),
    /** the two have no other tie */
    loneTie: (/** @type {Rec} */ a, /** @type {Rec} */ b) => (tiesOfPair.get(pairOf(a?.id, b?.id)) || 0) <= 1,
    /** of one power, or of one house */
    together: (/** @type {Rec} */ a, /** @type {Rec} */ b) => sharesPower(a, b) || (a?.institution?.kind === 'house' && b?.institution?.kind === 'house' && a.institution.key === b.institution.key),
    /** the best place a person holds openly in any power, 1 the first; past every place where they hold none */
    bestPlace: (/** @type {Rec} */ c) => Math.min(Number.MAX_SAFE_INTEGER, ...memberships(c).filter((m) => m.veiled !== true && typeof m.rank === 'number').map((m) => m.rank)),
    /** came so lately that their card says "not long ago" */
    isNew: (/** @type {Rec} */ c) => { const y = came(c); return y !== null && y <= 2; },
    /** has been here for so many years, as far as the record says */
    hereFor: (/** @type {Rec} */ c, /** @type {number} */ years) => { const y = came(c); return y === null || y >= years; },
    /** from here: born here, or brought as a child */
    fromHere: (/** @type {Rec} */ c) => { const r = roots.get(String(c?.id)); return r ? !/^came-(?:grown|young)$|^withheld$/.test(r.kind) : null; },
    /** at least so many years old; true where the record holds no age */
    aged: (/** @type {Rec} */ c, /** @type {number} */ years) => { const y = leastYearsOf(c); return y === null || y >= years; },
    under: (/** @type {Rec} */ c, /** @type {number} */ years) => { const y = leastYearsOf(c); return y === null || y < years; },
    knowsBonds: (/** @type {Rec} */ c) => leastYearsOf(c) !== null,
    wed: (/** @type {Rec} */ c) => bonds.get(String(c?.id))?.present?.kind === 'wed',
    everWed: (/** @type {Rec} */ c) => { const b = bonds.get(String(c?.id)); return b?.present?.kind === 'wed' || b?.past?.kind === 'late'; },
    bound: (/** @type {Rec} */ c) => Boolean(bonds.get(String(c?.id))?.present),
    /** born to their place: a lord, a lady, one who wears a crown, the head of an old family */
    bornToIt: (/** @type {Rec} */ c) => headsOldFamily(c) || /^the (?:lord|lady|monarch)$/.test(text(c?.title)),
    /** an office of the place, a post, the first of a power, or one of the first three of the power in the seat */
    inOffice: (/** @type {Rec} */ c) => servesOffice(c) || holdsPost(c) || rules(c) || memberships(c).some((m) => m.rank === 1 || (m.power === governing && typeof m.rank === 'number')),
    /** answers for public money or public orders */
    inPublicOffice: (/** @type {Rec} */ c) => servesOffice(c) || rules(c) || memberships(c).some((m) => m.power === governing && typeof m.rank === 'number'),
    /** the power of trade a person belongs to openly, or '' */
    tradePower: (/** @type {Rec} */ c) => text(memberships(c).find((m) => m.veiled !== true && /^(?:economy|crafts)$/.test(kindOfPower.get(m.power) || ''))?.power),
    guildStands: names.some((n) => /\bguilds?\b/i.test(n)),
  };
}

// ── WHAT THE LINES OF A TIE ASK OF THE TWO ───────────────────────────────────────────────────────────────────────────
/** @typedef {(r: Rec, s: Rec, f: Facts, line: { kind: string, at: number }) => boolean} Ask true where the line can stand; `r` the one the line names first, `line` its kind and its number */
const elder = (/** @type {number} */ by) => /** @type {Ask} */ ((r, s) => (yearsBetween(r, s) ?? by) >= by);
/** @type {Ask} neither came lately: the line looks back over years the two have shared */
const bothLongHere = (r, s, f) => !f.isNew(r) && !f.isNew(s);
/** @type {(...asks: Ask[]) => Ask} */
const all = (...asks) => (r, s, f, line) => asks.every((ask) => ask(r, s, f, line));
/** @type {Ask} not of one father's or one house's name */
const namesApart = (r, s) => { const [a, b] = [familyNameOf(text(r.name)), familyNameOf(text(s.name))]; return a === '' || a !== b; };
/** @type {Ask} the power both sit in has somebody above the first of the two */
const placeAbove = (r, s, f) => !f.rules(r) && !f.rules(s) && list(r.memberships).some((m) => typeof m.rank === 'number' && m.rank > 1 && list(s.memberships).some((n) => n.power === m.power));
/** @type {Ask} the two stand in no power and no house together */
const apart = (r, s, f) => !f.together(r, s);
/** @type {Ask} */
const loneTie = (r, s, f) => f.loneTie(r, s);
/** What a card says of one whose word does not hold: how they deal, and what is wrong with them. */
const BREAKS_WORD = /\busually late\b|misses the date|as little as the deal allows|the least that the bargain requires|turns up late|hard to find afterwards|turns out a little different/;
const FALSE_BY_NATURE = new Set(['deceitful', 'mendacious', 'dishonest', 'unreliable', 'hypocritical', 'manipulative', 'corrupt']);
/** The card does not deny that this person keeps their word. @param {Rec} c */
const keepsWord = (c) => !BREAKS_WORD.test(text(c.presentation?.behaviour)) && !traitWords(c.personality?.flaw).some((/** @type {string} */ w) => FALSE_BY_NATURE.has(w))
  && !(!/^Knows\b/.test(text(c.secret?.what)) && SECRETS_DENIED_BY_TEMPERAMENT.honest.test(text(c.secret?.what)));
/** @type {Ask} a place that a person of this place could have been given in the other's stead */
const placeExpected = (r, s, f) => !f.bornToIt(r) && !f.rules(s) && !f.isNew(s);

/**
 * BY KIND AND BY THE NUMBER OF THE LINE (a number picks the sentence and what follows it, together). A line that asks one work
 * or a post of the two has a second saying of its own, which the line's own row chooses (`npcData.js :: tieAskRefused`);
 * here stands what a row cannot read: when they came, their marriages, their years, who rules.
 * @type {Readonly<Record<string, Readonly<Record<number, Ask>>>>}
 */
export const TIE_LINE_ASKS = Object.freeze({
  peer_rivalry: Object.freeze({ 4: bothLongHere, 9: bothLongHere }),
  mentor_legacy: Object.freeze({
    0: all(bothLongHere, elder(0), (_r, s, f) => !f.bornToIt(s)), 1: all(bothLongHere, elder(0)), 2: all(bothLongHere, elder(4)), 3: all(bothLongHere, elder(4)),
    4: all(bothLongHere, elder(4)), 5: all(bothLongHere, elder(0), (_r, s, f) => !f.bornToIt(s)), 6: all(bothLongHere, elder(4)), 7: all(bothLongHere, elder(4)), 9: all(bothLongHere, elder(4)),
  }),
  old_debt: Object.freeze({
    1: all(bothLongHere, (r, _s, f) => f.aged(r, 24)), 4: bothLongHere, 5: bothLongHere, 6: bothLongHere, 7: all((r, _s, f) => !f.bornToIt(r)), 9: all(bothLongHere, (r) => keepsWord(r)),
  }),
  family_complication: Object.freeze({
    0: namesApart,
    3: all(namesApart, (r, s, f) => !f.knowsBonds(r) || (f.everWed(r) && (yearsBetween(r, s) ?? 0) <= 10)), 4: all(namesApart, apart),
    5: all((r, s, f) => Math.abs(yearsBetween(r, s) ?? 0) <= 18 && (f.fromHere(r) === null || f.fromHere(s) === null || f.fromHere(r) === f.fromHere(s))),
    6: namesApart, 7: all(bothLongHere, apart, (r, s, f) => f.aged(s, 27) && f.aged(r, 24)),
  }),
  bitter_history: Object.freeze({
    0: all(bothLongHere, (r, s, f) => f.aged(r, 24) && f.aged(s, 24)), 1: bothLongHere, 2: all(bothLongHere, (r, s, f) => f.aged(r, 40) && f.aged(s, 40)), 5: bothLongHere,
  }),
  mutual_leverage: Object.freeze({ 5: all((r, s) => keepsWord(r) && keepsWord(s)) }),
  wary_alliance: Object.freeze({ 1: loneTie, 9: loneTie, 2: bothLongHere, 5: bothLongHere, 6: all((r, s, f) => !f.rules(r) && !f.rules(s) && r.category !== 'criminal' && s.category !== 'criminal') }),
  genuine_respect: Object.freeze({ 2: all((r, s) => keepsWord(r) && keepsWord(s)), 4: bothLongHere, 7: all((_r, s) => keepsWord(s)) }),
  patron_favour: Object.freeze({ 1: all(bothLongHere, elder(0), (_r, s, f) => !f.bornToIt(s)), 5: bothLongHere }),
  elder_counsel: Object.freeze({ 0: all((r) => keepsWord(r)), 1: all(elder(4), bothLongHere), 3: all((r) => keepsWord(r)), 4: all((r, _s, f) => !f.isNew(r)), 7: all((r, s, f) => f.bestPlace(r) < f.bestPlace(s)) }),
  shared_allegiance: Object.freeze({ 4: bothLongHere }),
  precedence_rivals: Object.freeze({ 6: all(placeExpected, placeAbove) }),
  long_acquaintance: Object.freeze({ 0: bothLongHere, 1: all(bothLongHere, (r, s) => Math.abs(yearsBetween(r, s) ?? 0) <= 8), 3: bothLongHere, 4: bothLongHere, 7: bothLongHere }),
  conscience_counsel: Object.freeze({ 3: bothLongHere, 4: loneTie, 6: bothLongHere, 7: all((r) => keepsWord(r)) }),
  money_on_account: Object.freeze({ 0: bothLongHere, 3: bothLongHere }),
  mil_crim_corruption: Object.freeze({ 4: bothLongHere }),
  mil_crim_suppression: Object.freeze({ 7: bothLongHere }),
  gov_mil_friction: Object.freeze({ 0: bothLongHere }),
  econ_mil_contract: Object.freeze({ 0: bothLongHere }),
  handler_partnership: Object.freeze({ 1: bothLongHere, 3: all((r, _s, f) => !f.bornToIt(r)) }),
  handler_patron: Object.freeze({ 1: all(bothLongHere, (r, s) => (yearsBetween(s, r) ?? 0) >= 0, (r, _s, f) => !f.bornToIt(r)), 2: all(bothLongHere, (r, s) => (yearsBetween(s, r) ?? 0) >= 0, (r, _s, f) => !f.bornToIt(r)), 5: all(bothLongHere, (r, s) => (yearsBetween(s, r) ?? 0) >= 0, (r, _s, f) => !f.bornToIt(r)) }),
  handler_cause: Object.freeze({ 1: bothLongHere }),
  handler_leverage_debt: Object.freeze({ 2: all((r, _s, f) => !f.knowsBonds(r) || f.wed(r)) }),
  handler_leverage_crime: Object.freeze({ 0: all(bothLongHere, (r, _s, f) => f.aged(r, 24)), 2: all(bothLongHere, (r, _s, f) => f.aged(r, 24)), 3: all(bothLongHere, (r, _s, f) => f.aged(r, 24)) }),
  handler_leverage_loved: Object.freeze({ 0: all((r, _s, f) => f.aged(r, 34)) }),
  // R2 PERSONS: asked of every line of every kind, beside who rules, who hunts whom and whose money has run out (tieBesideTheRest.js)
  '*': Object.freeze({ 0: besideTheRest }),
});

/** @type {Readonly<Record<string, any>>} */
const KINDS = Object.freeze({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS });

/**
 * The ties, each saying a line its two can bear. @param {Rec} s @param {Facts} f @param {() => any} facts @param {boolean} narrated
 * @returns {{ ties: Rec[], said: Map<string, string> }} the ties (the same list where none moves) and what each old sentence became
 */
function tiesThatFit(s, f, facts, narrated) {
  const ties = Array.isArray(s.relationships) ? s.relationships : [];
  /** @type {Map<string, string>} */ const said = new Map();
  const people = new Map(list(s.npcs).map((c) => [String(c.id), c]));
  const force = forceWordsOf(defenseFactsOf({ institutions: liveInstitutions(s) }));
  const usedOf = (/** @type {string} */ key) => new Set(ties.filter((t) => t?.archetypeKey === key).map((t) => tieIndexOf(Number(t.proseVariant) || 0)));
  /** @type {Map<string, Set<number>>} */ const used = new Map();
  // the ties the record remembers another kind of (`generators/people/tiesFollow.js`): their line is one that says nothing of a place
  const remembered = new Set(list(s.townPlaces?.ties).map((was) => String(was.id)));
  /** @type {Map<string, Set<string>>} the lines each person's ties say so far: nobody has one and the same thing happen with two people */ const told = new Map();
  const toldAt = (/** @type {Rec} */ card, /** @type {string} */ line) => told.get(String(card.id))?.has(line) === true;
  const tell = (/** @type {Rec} */ card, /** @type {string} */ line) => { const id = String(card.id); told.set(id, (told.get(id) ?? new Set()).add(line)); };
  let moved = false;
  const next = ties.map((/** @type {Rec} */ tie) => {
    const kind = tie && Object.hasOwn(KINDS, String(tie.archetypeKey)) ? KINDS[tie.archetypeKey] : null;
    const [from, to] = [people.get(String(tie?.from)), people.get(String(tie?.to))];
    if (!kind || !from || !to || typeof tie.proseVariant !== 'number') return tie;
    const own = (/** @type {string} */ field) => !text(tie[field]) || isMakersWords(s, tie[field]) || isEdited(/** @type {never} */ (tie), field);
    if (own('description') || own('tension')) return tie;
    const shown = [from, to].map((card) => personShownOf(/** @type {any} */ (s), card));
    // what a row asks of the two and cannot read off a card: who casts a vote, and who spends the place's money (`npcData.js`, `votes` and `asks: 'purse'`)
    const [one, two] = shown.map((card, i) => ({ ...card, castsVote: f.castsVote([from, to][i]), holdsPurse: f.holdsPurse([from, to][i]) }));
    const say = (/** @type {number} */ v) => ({ description: kind.desc(one, two, v, force), tension: kind.tension(one, two, v, force) });
    const key = String(tie.archetypeKey);
    const pool = tiePairPool(kind);
    const stored = Number(tie.proseVariant);
    const at = tieIndexOf(stored) % pool.length;
    // a mentor is the elder of the two, and so is the one whose advice is asked, whichever of them holds the tie
    const by = key === 'mentor_legacy' || key === 'elder_counsel' ? yearsBetween(from, to) ?? 0 : 0;
    const turned = Math.abs(by) >= (key === 'elder_counsel' ? 1 : 4) ? (by < 0 ? REVERSED_TIE : 0) : stored - tieIndexOf(stored);
    const [r, t] = kind.desc.ends(from, to, turned);
    const rowBears = (/** @type {any} */ row) => typeof row?.twin === 'function' || !((row?.votes && votersOf(row, r, t).some((c) => f.castsVote(c) === false || c.category === 'criminal')) || (row?.asks === 'purse' && f.holdsPurse(r) === false));
    const bears = (/** @type {number} */ i) => [TIE_LINE_ASKS[key]?.[i], TIE_LINE_ASKS['*'][0]].every((ask) => !ask || ask(r, t, f, { kind: key, at: i })) && [kind.desc, kind.tension].every(({ lines }) => rowBears(lines[i % lines.length]));
    const fresh = (/** @type {number} */ i) => !toldAt(from, `${key}:${i}`) && !toldAt(to, `${key}:${i}`);
    let index = at;
    if (!bears(at) || !fresh(at)) {
      if (!used.has(key)) used.set(key, usedOf(key));
      const taken = /** @type {Set<number>} */ (used.get(key));
      const admitted = (/** @type {number} */ i) => admits(pool[i], facts, { pair: [from, to] });
      const others = Array.from({ length: pool.length - 1 }, (_, k) => (at + 1 + k) % pool.length).filter((i) => pool[i].trust === pool[at].trust && bears(i) && (!remembered.has(String(tie.id)) || (!pool[i].needs.length && !pool[i].excludes.length)));
      // where no line that trusts as much, or as little, can be said, one that says nothing of trust
      const plain = () => pool.map((_, i) => i).filter((i) => i !== at && !pool[i].trust && bears(i) && admitted(i));
      const pick = others.find((i) => !taken.has(i) && admitted(i)) ?? others.find((i) => fresh(i) && admitted(i))
        ?? (bears(at) ? undefined : others.find((i) => admitted(i)) ?? plain().find((i) => !taken.has(i)) ?? plain()[0]);
      if (pick !== undefined) { index = pick; taken.add(pick); }
    }
    for (const card of [from, to]) tell(card, `${key}:${index}`);
    const variant = turned + index;
    const now = say(variant);
    if (variant !== stored) {
      const [a, b] = shown;
      if (narrated && (tie.description !== kind.desc(a, b, stored, force) || tie.tension !== kind.tension(a, b, stored, force))) return tie;
    } else {
      // the same line; its words are laid anew only where the row has a second saying, or was itself said anew
      const again = (/** @type {'desc' | 'tension'} */ side, /** @type {'description' | 'tension'} */ field) => {
        if (tie[field] === now[field]) return false;
        const row = kind[side].lines[at % kind[side].lines.length];
        const before = LINES_SAID_BEFORE.ties[key]?.[side]?.includes(at) === true;
        return !narrated && (before || typeof row?.twin === 'function');
      };
      const [d, h] = [again('desc', 'description'), again('tension', 'tension')];
      if (!d && !h) return tie;
      if (!d) now.description = tie.description;
      if (!h) now.tension = tie.tension;
    }
    if (tie.description !== now.description) said.set(tie.description, now.description);
    if (tie.tension !== now.tension) said.set(tie.tension, now.tension);
    moved = true;
    return { ...tie, proseVariant: variant, ...now };
  });
  return { ties: moved ? next : ties, said };
}

// ── WHAT A HOOK ASKS OF ITS PERSON ───────────────────────────────────────────────────────────────────────────────────
/** @typedef {(c: Rec, f: Facts) => boolean} OwnAsk true where the line can stand on this card */
const FAITH_WORDS = /shrine|parishioner|congregation|novice|relic|ceremony|offerings|preach|married a couple|lead the prayers|confess|\bgrave\b|blessed|\brites?\b|greater charge|prayers|of the same faith|a new roof|bury someone the faith|claims to hear the god|\bgift on conditions|order from above|healed someone|baptis/;
/** the lines of the list of crime that are true of anybody */
const OF_ANYBODY = /^Three different parties have asked|^Someone who knew the work picked their lock|^The hiding place only they knew|^Someone is running up debts under/;
/** @type {ReadonlyArray<readonly [RegExp, OwnAsk]>} by the words of a hook; the first that matches is asked */
const HOOK_ASKS = Object.freeze([
  // the house's own trade
  [/^There is a shipment in their warehouse|^One of their most reliable suppliers|^A valuable cargo|^A buyer has paid them in advance|^Two buyers are coming|^Their scales were found|^A buyer who always haggled|^Someone they cannot afford to refuse wants them to price|^They cannot work out why a rival has started praising their goods|keep the neighbour's tally|^Half the street bought on credit|^Both their price lists|^A supplier is providing|^They have quietly stopped paying a supplier/, (c, f) => sellsWares(c) && !f.rules(c)],
  [/their master craftsman|^Customers are blaming them|offered their apprentice|brought back a piece of their work|^They have made something flawed|^They have had an order that only they|^Someone is paying their workers to say|^Their apprentice talked/, (c) => makesThings(c)],
  [/whole business|the business was only ever lent/, (c, f) => hasCustomers(c) && !holdsPost(c) && !f.rules(c) && !f.bornToIt(c)],
  [/^A business rival has offered|^They can prove that prices|^A new trader keeps|^A competitor has not noticed|^For years their bookkeeper|^A customer who fell sick|^A rival has hired away|^A lender has bought the note on their shop|^A family they put out of business|^For a month a rival|^A hand they took on|old customer's will|^Two of their oldest customers|^The child of a rival|^They were paid in false coin|^They hold a pledge|^The family of a customer|^Their best customer|^A customer paid them|^A regular customer/, (c, f) => hasCustomers(c) && !f.bornToIt(c) && !f.rules(c)],
  // an office
  [/judgement they have not yet given|has paid a fine they set|^A mistaken old ruling|^Every side in a quarrel wants them/, (c, f) => (isOfWork(c, 'law') && c.title !== 'the investigator') || isOfWork(c, 'ruling') || f.rules(c)],
  [/^One of their staff|^Nobody has seen their closest adviser|left in their office|a clerk in their office|ruined by an order they signed|a petition they set aside|collects fees in their name|to their deputy|promised the same post|a ledger they swore|people who need their signature|A rule they wrote|copy of their seal|counted it and signed the tally|promised the same strip|kept a name off a list|have settled by splitting|^Someone they turned away last year|a file on them/, (c, f) => f.inOffice(c)],
  [/got them their post|held their duty before them|offered a higher place/, (c, f) => holdsPost(c) && !f.rules(c)],
  // a household
  [/^Their spouse has been/, (c, f) => !f.knowsBonds(c) || f.wed(c)],
  [/^Their son has been seen/, (c, f) => f.aged(c, 34)],
  [/^A promise of marriage made for them/, (c, f) => f.under(c, 34) && !f.bound(c)],
  [/^An old sweetheart, now married/, (c, f) => f.aged(c, 24)],
  [/^Their landlord has doubled/, (c, f) => !f.rules(c) && !f.bornToIt(c)],
  [/^Years ago they buried|^They buried a keepsake in the wrong place years ago|what they did years ago|^For years they have paid|^For years their/, (c, f) => f.aged(c, 24) && !f.isNew(c)],
]);
/** The list a hook stands in, by its text. @type {Map<string, string>} */
const HOOK_HOME = new Map(Object.entries(NPC_FACTION_LOYALTY).flatMap(([pool, lines]) => /** @type {ReadonlyArray<unknown>} */ (lines).map((l) => /** @type {[string, string]} */ ([String(lineText(l)), pool]))));

/** @param {string} line @param {Rec} card @param {Facts} f @returns {boolean} the hook can be true of this person */
export function hookFits(line, card, f) {
  const home = HOOK_HOME.get(line);
  if (!home || !workKnown(card)) return true;
  if (home === 'criminal' && card.category !== 'criminal' && !OF_ANYBODY.test(line)) return false;
  if (home === 'religious' && FAITH_WORDS.test(line) && !isOfWork(card, 'faith')) return false;
  const row = HOOK_ASKS.find(([re]) => re.test(line));
  return row ? row[1](card, f) : true;
}

/**
 * Each person's hook, true of them; else the next line, from its place on, of their own kind's list, then of the list for
 * anybody. @param {Rec} s @param {Rec[]} stored @param {Facts} f @param {() => any} facts @returns {Rec[]}
 */
function hooksThatFit(s, stored, f, facts) {
  const cards = stored.map((card) => (Array.isArray(card.plotHooks) && card.plotHooks.some((/** @type {unknown} */ h) => LINES_SAID_BEFORE.hooks[String(h)])
    ? { ...card, plotHooks: card.plotHooks.map((/** @type {unknown} */ h) => (typeof h === 'string' && LINES_SAID_BEFORE.hooks[h] && !isMakersWords(s, h) && !isEdited(/** @type {never} */ (card), 'plotHooks') ? LINES_SAID_BEFORE.hooks[h] : h)) } : card));
  const homes = /** @type {Readonly<Record<string, ReadonlyArray<any>>>} */ (NPC_FACTION_LOYALTY);
  const held = new Set(cards.flatMap((c) => (Array.isArray(c.plotHooks) ? c.plotHooks : [])).filter((h) => typeof h === 'string'));
  return cards.map((card) => {
    if (!Array.isArray(card.plotHooks)) return card;
    let moved = false;
    const hooks = card.plotHooks.map((/** @type {unknown} */ hook) => {
      if (typeof hook !== 'string' || (hookFits(hook, card, f) && stillBorne('hook', hook, card, f, facts)) || isMakersWords(s, hook) || isEdited(/** @type {never} */ (card), 'plotHooks')) return hook;
      const home = String(HOOK_HOME.get(hook));
      const at = homes[home].findIndex((l) => lineText(l) === hook);
      for (const pool of new Set([Object.hasOwn(homes, card.category) ? card.category : 'other', 'other'])) {
        const lines = homes[pool];
        for (let k = 1; k <= lines.length; k += 1) {
          const row = lines[(at + k) % lines.length];
          const line = String(lineText(row));
          if (held.has(line) || !hookFits(line, card, f) || !admits(row, facts)) continue;
          held.add(line);
          moved = true;
          return line;
        }
      }
      return hook;
    });
    return moved ? { ...card, plotHooks: hooks } : card;
  });
}

// ── A SECRET, A LOOK, A WANT, A PLACE ────────────────────────────────────────────────────────────────────────────────
/** A secret that rests on public money or public orders. */
const OF_PUBLIC_OFFICE = /embezzling civic funds|taxes they collect|enforcing the rationing order|emergency stores three months ago|false harvest figures|They falsified the count|They signed alone under pressure|side payments to the creditor|a default they will have to answer for|Enforces the quarantine order|Falsified the first count|closed the settlement to new arrivals|selling residency papers|^Diverted the (?:relief|coin)|under-declaring the settlement|conscription rolls|^Authorized (?:the seizure|an illegal sortie)|contact inside the council|in exchange for opening a gate|governing power has refused to authorize|work they authorized six months ago|^Sent out the band|surrender terms|supplies they declared destroyed|falsified the reports to record|defence they organize|quartermasters and their own|Owes their position under the occupation/;
/** A secret of the old faith's own people. */
const OF_THE_FAITH = /deeds and endowments of the old religious|senior figure in the old faith|^Staged the 'miracle'/;
/** @type {ReadonlyArray<readonly [RegExp, OwnAsk]>} */
const SECRET_ASKS = Object.freeze([
  [/^Has embezzled for three years from the place they run/, (c, f) => f.hereFor(c, 3) && f.aged(c, 23)],
  [OF_PUBLIC_OFFICE, (c, f) => f.inPublicOffice(c)],
  [OF_THE_FAITH, (c) => isOfWork(c, 'faith')],
  [/^Is themselves a newcomer/, (c, f) => f.aged(c, 26)],
  [/for decades$/, (c, f) => f.aged(c, 40)],
]);
/** A secret told with the name of a power that its person is not of: which power is it? */
const TRADE_NEWS = /^Sold commercial information that .+? considers? confidential to a foreign merchant house, to cover an interest payment$/;
const VENAL = /** @type {Set<string>} */ (new Set(Object.values(GOAL_SECRET_REFUSAL_ROWS)));
/** The lists a secret may stand in, each row `{ secret, stakes }`. */
const SECRET_LISTS = Object.freeze([...Object.values(STRESS_INSTITUTION_EFFECTS), ...Object.values(NPC_CRIMINAL_SECRETS_BY_HOLDER).flatMap((h) => Object.values(h))]);

/** @param {string} what @param {Rec} card @param {Facts} f */
export const secretFits = (what, card, f) => { const row = workKnown(card) ? SECRET_ASKS.find(([re]) => re.test(what)) : null; return row ? row[1](card, f) : true; };

/** @param {Readonly<{ needs?: readonly string[], excludes?: readonly string[], topic?: unknown }> | undefined} d @param {() => any} facts */
const declared = (d, facts) => !d || (!d.topic && declarationAdmits(declarationOf({ needs: d.needs || [], excludes: d.excludes || [] }), facts()).admitted);

/** A secret stored in words of its list that were since said anew, in the new ones. @param {Rec} s @param {Rec} card @returns {Rec} */
function secretSaidAnew(s, card) {
  const [what, stakes] = [heldCardLine(text(card.secret?.what)), heldCardLine(text(card.secret?.stakes))];
  const said = { what: LINES_SAID_BEFORE.secrets[what] || card.secret?.what, stakes: LINES_SAID_BEFORE.stakes[stakes] || card.secret?.stakes };
  if ((said.what === card.secret?.what && said.stakes === card.secret?.stakes) || isMakersWords(s, card.secret.what) || isEdited(/** @type {never} */ (card), 'secret')) return card;
  return boundReflexives({ ...card, secret: { ...card.secret, ...said } });
}

/**
 * A person's secret, true of them; else the next of its own list, then of their trade's, then of the common one: one no
 * other card holds, that rests on nothing it does not name, and as silent as the first on the person's past and heart.
 * @param {Rec} s @param {Rec[]} stored @param {Facts} f @param {() => any} facts @returns {Rec[]}
 */
function secretsThatFit(s, stored, f, facts) {
  const cards = stored.map((c) => secretSaidAnew(s, c));
  const held = new Set(cards.map((c) => heldCardLine(text(c.secret?.what))).filter(Boolean));
  return cards.map((card) => {
    const what = heldCardLine(text(card.secret?.what)); // as its list has it: a final card says "herself" where the list says "themselves"
    if (!what || isMakersWords(s, card.secret.what) || isEdited(/** @type {never} */ (card), 'secret')) return card;
    // the trade's own list goes by the title its house gives; the card may say it in the words of the place ("the keeper of the sick")
    const title = [text(card.title), text(card.institution?.title)].find((t) => Object.hasOwn(TITLE_SECRETS, t)) ?? '';
    const trade = TITLE_SECRETS[/** @type {keyof typeof TITLE_SECRETS} */ (title)] || [];
    const tradeAt = trade.findIndex((/** @type {any} */ r) => r.secret === what);
    // the miller's stakes name the bakers: asked again where the bakery has gone since (`poolMap.js :: settleTitleLines` asks it at the birth)
    const sTwin = TITLE_LINE_TWINS.secret[/** @type {keyof typeof TITLE_LINE_TWINS.secret} */ (what)];
    if (sTwin && tradeAt >= 0 && text(card.secret?.stakes) === trade[tradeAt].stakes && !declared(sTwin, facts)) return { ...card, secret: { ...card.secret, stakes: sTwin.stakes } };
    const refusedByTown = !stillBorne('secret', what, card, f, facts);
    if (TRADE_NEWS.test(what)) {
      const power = f.tradePower(card);
      const own = power ? `Sold commercial information that ${powerNameWithArticle(power)} ${powerVerb(power, 'considers', 'consider')} confidential to a foreign merchant house, to cover an interest payment` : '';
      if (own === what) return card;
      if (own && !held.has(own)) { held.add(own); return { ...card, secret: { ...card.secret, what: own } }; }
    }
    if (!TRADE_NEWS.test(what) && !refusedByTown && secretFits(what, card, f)) return card;
    const home = SECRET_LISTS.find((rows) => rows.some((/** @type {any} */ r) => r.secret === what || (TRADE_NEWS.test(what) && /^Sold commercial information/.test(r.secret))));
    if (!home && tradeAt < 0) return card;
    const at = home ? home.findIndex((/** @type {any} */ r) => r.secret === what || /^Sold commercial information/.test(r.secret)) : -1;
    const after = (/** @type {readonly any[]} */ rows, /** @type {number} */ from) => rows.map((_, k) => rows[(from + 1 + k) % rows.length]);
    const chain = [...(refusedByTown && Object.hasOwn(TITLE_SECRET_INSTEAD, what) ? [TITLE_SECRET_INSTEAD[what]] : []), ...(home ? after(home, at) : []), ...after(trade, tradeAt), ...NPC_CRIMINAL_SECRETS_BY_HOLDER.any.personal, ...NPC_CRIMINAL_SECRETS_BY_HOLDER.any.historical];
    const kindOf = (/** @type {Rec} */ secret) => `${secretIsPast(/** @type {any} */ ({ secret }))}|${secretIsOfHeart(/** @type {any} */ ({ secret }))}`;
    const was = kindOf(card.secret);
    /** @type {RegExp[]} what the person's temper denies of any secret of theirs */
    const denied = traitWords(card.personality?.dominant).flatMap((/** @type {string} */ w) => SECRETS_DENIED_BY_TEMPERAMENT[/** @type {keyof typeof SECRETS_DENIED_BY_TEMPERAMENT} */ (w === 'principled' ? 'incorruptible' : w)] || []);
    const next = chain.find((row) => row.secret !== what && !held.has(row.secret) && !/[{}]/.test(`${row.secret}${row.stakes}`) && !/thieves|guild/i.test(`${row.secret} ${row.stakes}`)
      && secretFits(row.secret, card, f) && !TRADE_NEWS.test(row.secret) && (!VENAL.has(row.secret) || VENAL.has(what)) && !denied.some((re) => re.test(row.secret))
      && kindOf({ what: row.secret, stakes: row.stakes }) === was && declared(TITLE_LINE_DECLARATIONS.secret[/** @type {never} */ (row.secret)], facts)
      && (!row.direction || row.needs) && !row.twinOf && admits(row, facts, { npc: cards.indexOf(card) }) && stillBorne('secret', row.secret, card, f, facts));
    if (!next) return card;
    held.add(next.secret);
    return boundReflexives({ ...card, secret: { ...card.secret, what: next.secret, stakes: next.stakes } });
  });
}

/** A person's features, true of them. @param {Rec} card @param {Set<string>} features the features the settlement holds @returns {Rec} */
function looksThatFit(card, features) {
  const feature = text(card.physical?.feature);
  const untrue = (/** @type {string} */ x) => (card.gender === 'female' && /\bbeard\b|moustache/.test(x)) || (/^Lost a finger/.test(text(card.secret?.what)) && /\bfalse hand\b/.test(x));
  if (!feature || !untrue(feature)) return card;
  const at = NPC_FEATURES.indexOf(feature);
  const after = NPC_FEATURES.map((_, k) => NPC_FEATURES[(at + 1 + k) % NPC_FEATURES.length]).filter((x) => !untrue(x));
  const next = after.find((x) => !features.has(x)) ?? after[0]; // in the largest places every one is taken: a look two people share before one that cannot be hers
  if (!next) return card;
  features.add(next);
  return { ...card, physical: { ...card.physical, feature: next } };
}

/** The first looks a person may have by their kind of work, each with its kind and its manner (`npcData.js :: NPC_PLOT_HOOKS`). */
const FIRST_LOOKS = Object.entries(NPC_PLOT_HOOKS).flatMap(([kind, rows]) => rows.map((r) => ({ kind, manner: r.disposition, line: r.impression, row: r })));
/** Those that are said of a kind of work, and so of nobody else: an office, a trade, people who deal with strangers, a crime. */
const LOOKS_OF_A_WORK = /their office suggests|good for business|doing sums|as their work requires|deal with strangers all day|not to be noticed|what they want for it|where you're from|^Looks much like everybody/;
/**
 * The first looks given out in turn: a look that somebody before them has already is said as the next of the same manner, of
 * their own kind of work and then of anybody's, so that one stands on two cards only where every other true one is used.
 * @param {Rec} s @param {Rec[]} cards @returns {Rec[]}
 */
function looksInTurn(s, cards) {
  const ownLook = (/** @type {Rec} */ card) => heldCardLine(text(card.presentation?.impression));
  /** @type {Map<string, number>} on how many cards each stands */ const said = new Map();
  const times = (/** @type {string} */ line) => said.get(line) || 0;
  for (const card of cards) said.set(ownLook(card), times(ownLook(card)) + 1);
  const first = new Set();
  return cards.map((card) => {
    const stored = card.presentation?.impression;
    const own = ownLook(card);
    const at = FIRST_LOOKS.findIndex((r) => r.line === own);
    let line = own;
    if (at >= 0 && first.has(own) && !isMakersWords(s, stored) && !isEdited(/** @type {never} */ (card), 'presentation')) {
      const { kind, manner } = FIRST_LOOKS[at];
      const next = [...FIRST_LOOKS.slice(at), ...FIRST_LOOKS.slice(0, at)].filter((r) => r.manner === manner);
      const fitting = [...next.filter((r) => r.kind === kind), ...next.filter((r) => r.kind !== kind && !LOOKS_OF_A_WORK.test(r.line))].map((r) => r.line);
      const least = Math.min(...fitting.map(times));
      if (times(own) > least + 1) line = /** @type {string} */ (fitting.find((x) => times(x) === least));
    }
    if (line !== own) { said.set(own, times(own) - 1); said.set(line, times(line) + 1); }
    first.add(line);
    return line === own ? card : boundReflexives({ ...card, presentation: { ...card.presentation, impression: line } });
  });
}

/** Whether a way of dealing goes with a person's flaw and temperament, by the one table of contraries. @param {string} way @param {Rec} card */
export function dealingFits(way, card) {
  const shows = DEALING_SHOWS.get(way);
  return !shows || !contraryToAny(shows, [card.personality?.flaw, card.personality?.dominant].flatMap(traitWords).filter(Boolean));
}
/** The rows for a person whose secret is a danger or a hold on them, or who is more than they seem. @type {ReadonlyArray<ReadonlyArray<Rec>>} */
const MODES = Object.values(NPC_PRESENTATION_MODES);
/**
 * How each person deals, held against their own flaw and temperament: a way that the one or the other rules out gives way to the next row of
 * its own pool. A title's row is taken whole, its first look with it, as a birth takes it (`generators/people/poolMap.js :: settleTitleLines`);
 * of the other pools the way alone. One that nobody else on the page has goes first.
 * @param {Rec} s @param {Rec[]} cards @param {Facts} f @param {Parameters<typeof declared>[1]} facts @returns {Rec[]}
 */
function dealingsThatFit(s, cards, f, facts) {
  const way = (/** @type {Rec} */ card) => heldCardLine(text(card.presentation?.behaviour));
  const held = new Set(cards.map(way).filter(Boolean));
  return cards.map((card) => {
    const own = way(card);
    if (!own || dealingFits(own, card) || isMakersWords(s, card.presentation.behaviour) || isEdited(/** @type {never} */ (card), 'presentation')) return card;
    const next = (/** @type {ReadonlyArray<Rec>} */ rows) => {
      const at = rows.findIndex((r) => r.behaviour === own);
      const after = rows.map((_, k) => rows[(at + 1 + k) % rows.length]).filter((r) => r.behaviour !== own && dealingFits(r.behaviour, card));
      return after.find((r) => !held.has(r.behaviour)) ?? after[0];
    };
    const title = [card.institution?.title, card.title, card.role].map(text).find((t) => TITLE_PRESENTATIONS[/** @type {never} */ (t)]?.some((/** @type {Rec} */ r) => r.behaviour === own));
    const titled = title ? next(TITLE_PRESENTATIONS[/** @type {never} */ (title)].filter((/** @type {Rec} */ r) => r.behaviour === own || (stillBorne('way', r.impression, card, f, facts) && (!twinOf(r) || declared(twinOf(r), facts))))) : null;
    const manner = text(card.presentation.disposition);
    const row = titled ?? (title ? null : next(MODES.find((rows) => rows.some((r) => r.behaviour === own)) ?? Object.values(NPC_DEALING_LINES[manner] ?? {}).flat().map((behaviour) => ({ behaviour }))));
    if (!row) return card;
    held.add(row.behaviour);
    return boundReflexives({ ...card, presentation: titled ? { ...card.presentation, ...titled } : { ...card.presentation, behaviour: row.behaviour } });
  });
}

/** The wants that name somebody or something, each as the words it is found by. */
const WANTS_BEFORE = LINES_SAID_BEFORE.wantsOfSomebody.map(([was, now]) => ({
  found: new RegExp(`^${was.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, '(?<$1>.+?)')}$`), now,
}));
/** @param {string} was @returns {string} a want that names somebody, in the words its list has now, or '' */
function wantSaidAnew(was) {
  for (const { found, now } of WANTS_BEFORE) {
    const names = found.exec(was)?.groups;
    if (names) return now.replace(/\{(\w+)\}/g, (_, name) => names[name]);
  }
  return '';
}

/** A card's own sentences that were said anew, and those that speak of a guild where none stands. @param {Rec} s @param {Rec} card @param {Facts} f @returns {Rec} */
function wordsSaidAnew(s, card, f) {
  /** @type {Rec} */ let out = card;
  for (const end of ['short', 'long']) {
    const was = heldCardLine(text(card.goal?.[end]));
    const own = LINES_SAID_BEFORE.wantsOfThePriest.find(([line]) => was === line.replace('{own}', () => text(card.name)));
    const said = own ? own[1] : LINES_SAID_BEFORE.wants[was] || wantSaidAnew(was);
    if (said && !isMakersWords(s, card.goal[end]) && !isEdited(/** @type {never} */ (card), 'goal')) out = { ...out, goal: { ...out.goal, [end]: said } };
  }
  const deals = LINES_SAID_BEFORE.dealings[heldCardLine(text(card.presentation?.behaviour))];
  if (deals) out = { ...out, presentation: { ...out.presentation, behaviour: deals } };
  const look = LINES_SAID_BEFORE.looks[heldCardLine(text(card.presentation?.impression))];
  if (look) out = { ...out, presentation: { ...out.presentation, impression: look } };
  for (const key of ['title', 'role']) { // the speaker of a bloc that does not stand (crisis/speakerOfTheSplit.js)
    const said = splitTitleShown(card[key], s, card);
    if (said !== card[key] && !isEdited(/** @type {never} */ (card), key)) out = { ...out, [key]: said };
  }
  if (!f.guildStands) {
    for (const key of ['structuralPosition', 'activeConstraint']) {
      const said = LINES_SAID_BEFORE.withoutAGuild[text(card[key])];
      if (said && !isEdited(/** @type {never} */ (card), key)) out = { ...out, [key]: said };
    }
  }
  return out === card ? card : boundReflexives(out);
}

// ── THE DOOR ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** @type {WeakMap<object, { told: boolean, out: any }>} */
const MEMO = new WeakMap();

/** A sentence that repeats a tie's words, with those words as the tie now says them. @param {unknown} v @param {Map<string, string>} said */
const repeated = (v, said) => { if (typeof v !== 'string') return v; let out = v; for (const [was, now] of said) if (was && out.includes(was)) out = out.replace(was, () => now); return out; };

/**
 * @template T @param {T} settlement the record a birth ends with, or one a page or a document prints from
 * @param {{ narrated?: boolean }} [options] @returns {T}
 */
export function peopleLinesThatFit(settlement, options = {}) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  if (!s || typeof s !== 'object' || !Array.isArray(s.npcs) || !s.npcs.length) return settlement;
  const narrated = options.narrated === true;
  const f = readersOf(s);
  /** @type {any} */ let known = null;
  const facts = () => (known ??= factsOf(/** @type {any} */ (s)));
  const { ties, said } = tiesThatFit(s, f, facts, narrated);
  const features = new Set(s.npcs.map((/** @type {Rec} */ c) => text(c?.physical?.feature)));
  const whole = s.npcs.every((/** @type {unknown} */ c) => c && typeof c === 'object');
  const fitted = whole ? looksInTurn(s, dealingsThatFit(s, waysStillBorne(s, hooksThatFit(s, secretsThatFit(s, s.npcs, f, facts), f, facts).map((c) => wordsSaidAnew(s, looksThatFit(c, features), f)), f, facts), f, facts)) : s.npcs;
  // last, what each wants, beside the ties as they are said now
  const npcs = whole ? wantsThatFit(ties === s.relationships ? s : { ...s, relationships: ties }, fitted, facts).map((c, i) => (c === fitted[i] ? c : boundReflexives(c))) : fitted;
  const peopleMoved = npcs.some((/** @type {Rec} */ c, /** @type {number} */ i) => c !== s.npcs[i]);
  /** @type {any} */ let out = s;
  if (peopleMoved || ties !== s.relationships) {
    out = { ...s, ...(peopleMoved ? { npcs } : {}), ...(ties !== s.relationships ? { relationships: ties } : {}) };
    // what the record remembers a tie as follows the line the tie now says
    if (ties !== s.relationships && list(s.townPlaces?.ties).length) {
      const lineOf = (/** @type {Rec} */ t) => `${t?.archetypeKey}:${t?.proseVariant}`;
      const now = new Map(ties.map((/** @type {Rec} */ t, /** @type {number} */ i) => [`${t?.id} ${lineOf(s.relationships[i])}`, t]));
      out.townPlaces = { ...s.townPlaces, ties: s.townPlaces.ties.map((/** @type {Rec} */ was) => {
        const tie = now.get(`${was.id} ${was.now}`);
        if (!tie || lineOf(tie) === was.now) return was;
        // one that is of its first kind still, and was only written the other way round, is made as the same line
        const first = tie.archetypeKey === was.archetypeKey ? { proseVariant: was.proseVariant - tieIndexOf(was.proseVariant) + tieIndexOf(tie.proseVariant) } : {};
        return { ...was, ...first, now: lineOf(tie) };
      }) };
    }
    const told = s.prominentRelationship;
    if (said.size && told && typeof told === 'object') out.prominentRelationship = Object.fromEntries(Object.entries(told).map(([k, v]) => [k, isMakersWords(s, v) ? v : repeated(v, said)]));
    if (said.size && typeof s.pressureSentence === 'string' && !isMakersWords(s, s.pressureSentence)) out.pressureSentence = repeated(s.pressureSentence, said);
  }
  // a tie told away from its card says its first sentence too, unless the second stands alone (tieToldAlone.js)
  const alone = (/** @type {unknown} */ v) => (typeof v === 'string' && !isMakersWords(s, v) ? lineOfATieAlone(v, list(out.relationships)) : v);
  const [pressing, notable] = [alone(out.pressureSentence), alone(out.prominentRelationship?.phrasing)];
  if (pressing !== out.pressureSentence) out = { ...out, pressureSentence: pressing };
  if (notable !== out.prominentRelationship?.phrasing) out = { ...out, prominentRelationship: { ...out.prominentRelationship, phrasing: notable } };
  return /** @type {T} */ (out);
}

/**
 * ONE PERSON, ONE TITLE: a tie's sentence names a person a second time by their work ("the chief magistrate"), and the page
 * calls them by the word of the settlement's own culture ("the chief judge"). Where the two differ the sentence says the page's.
 * @template T @param {T} settlement @returns {T}
 */
function withRolesOfTheCulture(settlement) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  if (!Array.isArray(s.relationships) || !Array.isArray(s.npcs)) return settlement;
  const people = new Map(list(s.npcs).map((c) => [String(c.id), c]));
  let moved = false;
  /** @type {Map<string, string>} what each sentence of a tie became, for the lines of the Overview that repeat it */ const said = new Map();
  const relationships = s.relationships.map((/** @type {Rec} */ tie) => {
    let out = tie;
    for (const card of [people.get(String(tie?.from)), people.get(String(tie?.to))]) {
      const role = text(card?.role);
      if (!/^the /.test(role) || !['description', 'tension'].some((k) => text(tie[k]).includes(role))) continue;
      const shown = titleShownIn(role, /** @type {any} */ (s), card?.gender);
      if (typeof shown !== 'string' || shown === role) continue;
      for (const k of ['description', 'tension']) {
        if (!text(out[k]).includes(role) || isMakersWords(s, tie[k])) continue;
        out = { ...out, [k]: out[k].split(new RegExp(`\\b${role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)).join(shown) };
        said.set(tie[k], out[k]);
        moved = true;
      }
    }
    return out;
  });
  if (!moved) return settlement;
  const again = (/** @type {unknown} */ v) => (isMakersWords(s, v) ? v : repeated(v, said));
  const told = s.prominentRelationship;
  return /** @type {T} */ (/** @type {unknown} */ ({ ...s, relationships, ...(typeof s.pressureSentence === 'string' ? { pressureSentence: again(s.pressureSentence) } : {}),
    ...(told && typeof told === 'object' ? { prominentRelationship: Object.fromEntries(Object.entries(told).map(([k, v]) => [k, again(v)])) } : {}) }));
}

/** @template T @param {T} settlement the record a page or a document prints from @param {{ narrated?: boolean }} [options] @returns {T} */
export function withPeopleShown(settlement, options = {}) {
  if (!settlement || typeof settlement !== 'object') return settlement;
  const told = options.narrated === true;
  const memo = MEMO.get(settlement);
  if (memo && memo.told === told) return /** @type {T} */ (memo.out);
  const out = withRolesOfTheCulture(peopleLinesThatFit(settlement, options));
  MEMO.set(settlement, { told, out });
  if (out !== settlement) MEMO.set(/** @type {object} */ (/** @type {unknown} */ (out)), { told, out });
  return out;
}

// ── ASKED AGAIN AFTER A CHANGE (round 2, the lane "after", classes 3 and 4) ─────────────────────────────────────────────────────
/** The rows of the lists by their line: a hook, a secret, a first look. @type {Readonly<Record<string, Map<string, any>>>} */
const ROWS = Object.freeze({
  hook: new Map(Object.values(NPC_FACTION_LOYALTY).flatMap((lines) => /** @type {ReadonlyArray<any>} */ (lines).map((l) => /** @type {[string, any]} */ ([String(lineText(l)), l])))),
  secret: new Map([...Object.entries(TITLE_LINE_DECLARATIONS.secret), ...SECRET_LISTS.flat().filter((r) => typeof r?.secret === 'string').map((r) => /** @type {[string, any]} */ ([r.secret, r]))]),
  way: new Map([...FIRST_LOOKS.map((r) => /** @type {[string, any]} */ ([r.line, r.row])), ...Object.entries(TITLE_LINE_DECLARATIONS.presentation)]),
});
/** A row's second saying, or none. @param {Rec} r @returns {any} */
const twinOf = (r) => TITLE_LINE_TWINS.presentation[/** @type {never} */ (r.impression)];
/** What is said of one who serves the seat, and is false of one who owns it (class 4). */
const OF_A_SERVANT = new Set([...(TITLE_SECRETS['the steward'] || []).map((r) => r.secret), 'Busy and short with anyone who is not a tenant or a master.']);

/**
 * Whether the settlement as it stands still bears a line by its own row's declaration, which a birth asked when it dealt it. A birth lets no
 * refused line through; a crisis laid, a road cut or another seat may make one false afterwards.
 * @param {'hook' | 'secret' | 'way'} kind @param {string} line as its list has it @param {Rec} card @param {Facts} f @param {() => any} facts @returns {boolean}
 */
function stillBorne(kind, line, card, f, facts) {
  if (f.chose(card, kind)) return true;
  if (kind !== 'hook' && OF_A_SERVANT.has(line) && f.ownsTheSeat(card)) return false;
  const row = ROWS[kind].get(line);
  if (!row || (!row.needs?.length && !row.excludes?.length)) return true;
  return declarationAdmits(declarationOf({ needs: row.needs || [], excludes: row.excludes || [] }), facts(), { ctx: { npc: card } }).admitted;
}

/**
 * Each person's way of dealing, borne by the settlement as it stands (the keeper of a house whose trade is at a stand among them: ROUND 2, trade 15);
 * else the next of their trade's own that is, from its place on, else the next first look of the same manner. Their temper stays as it was dealt. A line with a second saying for a settlement that refuses the first is said the way that is true now.
 * @param {Rec} s @param {Rec[]} cards @param {Facts} f @param {() => any} facts @returns {Rec[]}
 */
function waysStillBorne(s, cards, f, facts) {
  const deals = new Set(cards.map((c) => heldCardLine(text(c.presentation?.behaviour))).filter(Boolean));
  const next = cards.map((card) => {
    const [look, deal] = [heldCardLine(text(card.presentation?.impression)), heldCardLine(text(card.presentation?.behaviour))];
    if (!look || isMakersWords(s, card.presentation.impression) || isMakersWords(s, card.presentation.behaviour) || isEdited(/** @type {never} */ (card), 'presentation')) return card;
    const rows = Object.values(TITLE_PRESENTATIONS).find((all) => all.some((r) => r.impression === look && [r.behaviour, twinOf(r)?.behaviour].includes(deal))) || [];
    /** @type {(r: Rec) => string} */ const saidNow = (r) => { const twin = twinOf(r); return twin && !declared(twin, facts) ? twin.behaviour : r.behaviour; };
    const at = rows.findIndex((r) => r.impression === look);
    if (stillBorne('way', look, card, f, facts)) {
      const now = at < 0 ? deal : saidNow(rows[at]);
      return now === deal ? card : boundReflexives({ ...card, presentation: { ...card.presentation, behaviour: now } });
    }
    const after = rows.map((_, k) => rows[(at + 1 + k) % rows.length]).filter((r) => r.impression !== look && dealingFits(r.behaviour, card) && !(/** @type {Record<string, any>} */ (TITLE_LINE_DECLARATIONS.presentation)[r.impression]?.topic) && stillBorne('way', r.impression, card, f, facts));
    const row = after.find((r) => !deals.has(saidNow(r))) ?? after[0];
    if (row) { deals.add(saidNow(row)); return boundReflexives({ ...card, presentation: { ...card.presentation, impression: row.impression, behaviour: saidNow(row) } }); }
    const from = FIRST_LOOKS.findIndex((r) => r.line === look);
    const mine = FIRST_LOOKS[from];
    const other = mine && [...FIRST_LOOKS.slice(from + 1), ...FIRST_LOOKS.slice(0, from)].find((r) => r.kind === mine.kind && r.manner === mine.manner && stillBorne('way', r.line, card, f, facts));
    return other ? boundReflexives({ ...card, presentation: { ...card.presentation, impression: other.line } }) : card;
  });
  return next.some((c, i) => c !== cards[i]) ? next : cards;
}

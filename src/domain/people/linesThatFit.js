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
  HANDLER_TIE_ARCHETYPES, NPC_CRIMINAL_SECRETS_BY_HOLDER, NPC_FACTION_LOYALTY, NPC_FEATURES, NPC_PLOT_HOOKS, REVERSED_TIE,
  SECRETS_DENIED_BY_TEMPERAMENT, STRESS_ECONOMIC_EFFECTS, tieIndexOf, votersOf,
} from '../../data/npcData.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../data/stressInstitutionEffects.js';
import { GOAL_SECRET_REFUSAL_ROWS } from '../../data/people/goalSecretRefusals.js';
import { traitWords } from '../../data/people/traitWords.js';
import { TITLE_LINE_DECLARATIONS, TITLE_PRESENTATIONS, TITLE_SECRET_INSTEAD, TITLE_SECRETS } from '../../data/people/titleSecretsPresentations.js';
import { hasCustomers, holdsPost, isOfWork, leastYearsOf, makesThings, sellsWares, servesOffice, workKnown, yearsBetween } from '../../data/people/workOf.js';
import { titleWordKey } from '../../data/holderTitleForms.js';
import { LINES_SAID_BEFORE } from '../../data/people/linesSaidBefore.js';
import { boundReflexives, heldCardLine } from '../../data/people/personMention.js';
import { tiePairPool } from '../../data/people/tiePairPool.js';
import { defenseFactsOf, forceWordsOf } from '../defense/defenseFacts.js';
import { powerNameWithArticle, powerVerb } from '../display/powerSentenceName.js';
import { burnsItsDead, riteLineShown, titleShownIn } from '../display/churchLinesElsewhere.js';
import { isMakersWords } from '../display/makersWords.js';
import { lineText } from '../facts/drawDeclared.js';
import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { isArcaneInstitution } from '../arcaneInstitutionIdentity.js'; import { isPractisingNpc } from '../magicReliance.js';
import { rulingBodyOf } from '../facts/rulingBody.js';
import { sharesPower } from '../facts/sharedPower.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { seatPowerOf, wayOf } from '../seat/governmentRecord.js';
import { personShownOf, rulerTitleOn } from '../seat/rulerTitleShown.js';
import { isEdited } from '../userEdits.js';
import { madeFrom } from '../display/storedRecord.js';
import { isChosen, withChosenKept } from './chosenLines.js';
import { wantsThatFit } from './wantsThatFit.js';
import { bondsOf, secretIsOfHeart } from '../voices/bonds.js';
import { familyNameOf, headsOldFamily, rootsOf, secretIsPast } from '../voices/roots.js';

/** @typedef {Record<string, any>} Rec */
const list = (/** @type {unknown} */ v) => /** @type {Rec[]} */ (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim() : '');
/** The title of a person as a rule reads it: through the title door (`data/holderTitleForms.js`), never printed. */
const titleKeyOf = (/** @type {Rec} */ c) => titleWordKey(text(c?.title));
/** A secret and what it would cost are one: a maker's own either way (`chosenLines.js`, the one mark of a maker's line). @param {Rec} card */
const secretIsChosen = (card) => isChosen(card, 'secret.what') || isChosen(card, 'secret.stakes');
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
    bornToIt: (/** @type {Rec} */ c) => headsOldFamily(c) || /^the (?:lord|lady|monarch)$/.test(titleKeyOf(c)),
    /** an office of the place, a post, the first of a power, or one of the first three of the power in the seat */
    inOffice: (/** @type {Rec} */ c) => servesOffice(c) || holdsPost(c) || rules(c) || memberships(c).some((m) => m.rank === 1 || (m.power === governing && typeof m.rank === 'number')),
    /** answers for public money or public orders */
    inPublicOffice: (/** @type {Rec} */ c) => servesOffice(c) || rules(c) || memberships(c).some((m) => m.power === governing && typeof m.rank === 'number'),
    /** the power of trade a person belongs to openly, or '' */
    tradePower: (/** @type {Rec} */ c) => text(memberships(c).find((m) => m.veiled !== true && /^(?:economy|crafts)$/.test(kindOfPower.get(m.power) || ''))?.power),
    /** the first of a power that a crisis raised over what is scarce or forbidden: the food, the ways in and out */
    holdsTheScarce: (/** @type {Rec} */ c) => /\bgrain factor\b/.test(text(c?.institution?.title)) || memberships(c).some((m) => m.rank === 1 && /\b(?:grain holders|quarantine|occupiers|occupation)\b/i.test(text(m.power))),
    guildStands: names.some((n) => /\bguilds?\b/i.test(n)),
  };
}

// ── WHAT THE LINES OF A TIE ASK OF THE TWO ───────────────────────────────────────────────────────────────────────────
/** @typedef {(r: Rec, s: Rec, f: Facts) => boolean} Ask true where the line can stand; `r` the one the line names first */
const elder = (/** @type {number} */ by) => /** @type {Ask} */ ((r, s) => (yearsBetween(r, s) ?? by) >= by);
/** @type {Ask} neither came lately: the line looks back over years the two have shared */
const bothLongHere = (r, s, f) => !f.isNew(r) && !f.isNew(s);
/** @type {(...asks: Ask[]) => Ask} */
const all = (...asks) => (r, s, f) => asks.every((ask) => ask(r, s, f));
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
  // the ties whose person or kind its maker chose (`townEdit/placesMade.js`)
  const chosen = new Set(list(s.townPlaces?.made).map((m) => `${m.id}|${m.to}|${m.kind}`));
  /** @type {Map<string, Set<string>>} the lines each person's ties say so far: nobody has one and the same thing happen with two people */ const told = new Map();
  const toldAt = (/** @type {Rec} */ card, /** @type {string} */ line) => told.get(String(card.id))?.has(line) === true;
  const tell = (/** @type {Rec} */ card, /** @type {string} */ line) => { const id = String(card.id); told.set(id, (told.get(id) ?? new Set()).add(line)); };
  let moved = false;
  const next = ties.map((/** @type {Rec} */ tie) => {
    const kind = tie && Object.hasOwn(KINDS, String(tie.archetypeKey)) ? KINDS[tie.archetypeKey] : null;
    const [from, to] = [people.get(String(tie?.from)), people.get(String(tie?.to))];
    if (!kind || !from || !to || typeof tie.proseVariant !== 'number') return tie;
    const own = (/** @type {string} */ field) => !text(tie[field]) || isMakersWords(s, tie[field]) || isEdited(/** @type {never} */ (tie), field);
    if (own('description') || own('tension') || /^tie_made_\d+$/.test(String(tie.id)) || chosen.has(`${tie.id}|${tie.to}|${tie.archetypeKey}`)) return tie;
    const shown = [from, to].map((card) => personShownOf(/** @type {any} */ (s), card));
    // what a row asks of the two and cannot read off a card: who casts a vote, and who spends the place's money (`npcData.js`, `votes` and `asks: 'purse'`)
    const [one, two] = /** @type {Rec[]} */ (shown.map((card, i) => ({ ...card, castsVote: f.castsVote([from, to][i]), holdsPurse: f.holdsPurse([from, to][i]) })));
    const say = (/** @type {number} */ v) => ({ description: kind.desc(one, two, v, force), tension: kind.tension(one, two, v, force) });
    // a reader's copy says nobody's sex: a sentence that would need one is not made anew there, and the served one stands
    const sexless = [from, to].some((card) => !text(card.gender));
    const needsASex = (/** @type {number} */ v) => sexless && new Set([['male', 'male'], ['male', 'female'], ['female', 'male']].map((sexes) => {
      const [x, y] = [one, two].map((card, i) => ({ ...card, gender: card.gender || sexes[i] }));
      return `${kind.desc(x, y, v, force)} ${kind.tension(x, y, v, force)}`;
    })).size > 1;
    const key = String(tie.archetypeKey);
    const pool = tiePairPool(kind);
    const stored = Number(tie.proseVariant);
    const at = tieIndexOf(stored) % pool.length;
    // a mentor is the elder of the two, and so is the one whose advice is asked, whichever of them holds the tie
    const by = key === 'mentor_legacy' || key === 'elder_counsel' ? yearsBetween(from, to) ?? 0 : 0;
    const turned = Math.abs(by) >= (key === 'elder_counsel' ? 1 : 4) ? (by < 0 ? REVERSED_TIE : 0) : stored - tieIndexOf(stored);
    const [r, t] = kind.desc.ends(from, to, turned);
    const rowBears = (/** @type {Rec | undefined} */ row) => typeof row?.twin === 'function' || !((row?.votes && votersOf(row, r, t).some((c) => f.castsVote(c) === false || c.category === 'criminal')) || (row?.asks === 'purse' && f.holdsPurse(r) === false));
    const bears = (/** @type {number} */ i) => (!TIE_LINE_ASKS[key]?.[i] || TIE_LINE_ASKS[key][i](r, t, f)) && [kind.desc, kind.tension].every(({ lines }) => rowBears(lines[i % lines.length]));
    const fresh = (/** @type {number} */ i) => !toldAt(from, `${key}:${i}`) && !toldAt(to, `${key}:${i}`);
    let index = at;
    // nor does it say all that a line asks (a place, a year), so no line gives way there
    if (!sexless && (!bears(at) || !fresh(at))) {
      if (!used.has(key)) used.set(key, usedOf(key));
      const taken = /** @type {Set<number>} */ (used.get(key));
      const admitted = (/** @type {number} */ i) => admits(pool[i], facts, { pair: [from, to] });
      const others = Array.from({ length: pool.length - 1 }, (_, k) => (at + 1 + k) % pool.length).filter((i) => pool[i].trust === pool[at].trust && bears(i) && (!remembered.has(String(tie.id)) || (!pool[i].needs.length && !pool[i].excludes.length)));
      const pick = others.find((i) => !taken.has(i) && admitted(i)) ?? others.find((i) => fresh(i) && admitted(i)) ?? (bears(at) ? undefined : others.find((i) => admitted(i)));
      if (pick !== undefined) { index = pick; taken.add(pick); }
    }
    for (const card of [from, to]) tell(card, `${key}:${index}`);
    const variant = turned + index;
    if (needsASex(variant)) return tie;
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
        // a reader's copy cannot tell who votes, or who spends: a sentence that is one of the row's own sayings stands
        if (sexless && typeof row?.twin === 'function' && [[true, true], [true, false], [false, true], [false, false]].some(([x, y]) => tie[field] === kind[side]({ ...one, memberships: one.memberships ?? [], castsVote: x, holdsPurse: x }, { ...two, memberships: two.memberships ?? [], castsVote: y, holdsPurse: y }, variant, force))) return false;
        return !narrated && (before || (!sexless && typeof row?.twin === 'function')); // a reader's copy does not say all that a second saying asks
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
  [/^A business rival has offered|^They can prove that prices|^A new trader keeps|^A competitor has not noticed|^For years their bookkeeper|^A rival has hired away|^A lender has bought the note on their shop|^A family they put out of business|^For a month a rival|^A hand they took on|old customer's will|^Two of their oldest customers|^The child of a rival|^They were paid in false coin|^They hold a pledge|^The family of a customer|^Their best customer|^A customer paid them|^A regular customer/, (c, f) => hasCustomers(c) && !f.bornToIt(c) && !f.rules(c)],
  // a tower's or a school's strongroom, a front, a punishment
  [/^Someone got past the ward on their vaults/, (c) => /\b(?:tower|academy|college|guild|chancellor)\b/i.test(`${titleKeyOf(c)} ${text(c.institution?.key)}`)],
  [/^A measurement they have taken|^Each time they measure|^An instrument they built/, (c) => !/^the scroll scribe$/.test(titleKeyOf(c))],
  [/one of their fronts by name/, (c) => isOfWork(c, 'gangs') || isOfWork(c, 'smuggling') || /network|guild.s master/.test(titleKeyOf(c))],
  [/^Someone they once punished/, (c, f) => isOfWork(c, 'law') || isOfWork(c, 'gaol') || isOfWork(c, 'ruling') || COMMANDS.test(titleKeyOf(c)) || f.rules(c)],
  // a batch that made somebody sick: food, drink or a remedy, from one who sells it
  [/^A customer who fell sick/, (c, f) => hasCustomers(c) && !f.bornToIt(c) && !f.rules(c) && SELLS_WHAT_IS_TAKEN.test(text(c.title) || text(c.institution?.title))],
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
/** Those who command people under arms. */
const COMMANDS = /^the (?:garrison commander|watch commander|watch captain|watch sergeant|castellan|militia captain|company captain|blade captain|warden)$/;
/** The soldiers' lines that ask no command: an old comrade, a wager, a life saved. */
const OF_ANY_SOLDIER = /^They.ve noticed the same group|^An old comrade|^They signed for supplies|^To settle a wager|^They owe their life|^Someone they trained now|^Someone has been drilling men|^One of their best people|^One of their people came back|^Two of their people swear/;
/** A hook or a secret that looks back over years, or to last year, in this place: never one who came not long ago, nor the very young. */
const YEARS_HERE = /\bfor (?:years|decades)\b|\byears (?:ago|past)\b|\bever since\b|\bevery (?:spring|month)\b|\beach (?:year|season)\b|\blast (?:year|winter|season|spring)\b|\bfor (?:a|two|three) years?\b|\ba year ago\b|\beighteen months\b|\boldest customers\b|\bold customer.s\b|\bold master\b|\bThis year there was no gift|^A mistaken old ruling|^Half the street bought on credit|^An auditor is coming|^Records lower duties|^Cuts stone beyond|\ba year.s takings\b/i;
/** Such lines of a life before this place, or of what somebody else has long done: true of a newcomer too. */
const OF_A_LIFE_BEFORE = /disowned relative|sibling.s serious crime|an atrocity|^Took the identity|^Took the money to kill|^Ran from a fight|arrived a decade ago|dead traveller.s purse|deep water years ago|to someone who died years ago|someone else.s debts|^A debt they paid off|^Someone is running up debts|^After years away|^A colleague who was declared dead|^Their spouse has been|^The only other person alive|^One of their staff|Collects the pensions of veterans/;
/** A hook that supposes an open rival in the same goods. */
const OPEN_RIVAL = /^A business rival has offered|^They can prove that prices|^A new trader keeps|^A competitor has not noticed|^A rival has hired away|^For a month a rival|^A family they put out of business|^They cannot work out why a rival|^A rival has offered their apprentice|^The child of a rival/;
/** Those whose wares are eaten, drunk or taken as a remedy. */
const SELLS_WHAT_IS_TAKEN = /baker|butcher|fishmonger|brew|alewife|maltster|vintner|innkeeper|inn keeper|tavern|waystation|apothecary|healer|dairy|miller|grain factor|granar|salt master|beekeeper/;
const YEARS_BY_THEN = 24;
/** Whether a line that looks back over years here can be this person's. @param {string} line @param {Rec} c @param {Facts} f */
const yearsAllow = (line, c, f) => !YEARS_HERE.test(line) || OF_A_LIFE_BEFORE.test(line) || (!f.isNew(c) && f.aged(c, YEARS_BY_THEN));
/** The list a hook stands in, by its text. @type {Map<string, string>} */
const HOOK_HOME = new Map(Object.entries(NPC_FACTION_LOYALTY).flatMap(([pool, lines]) => /** @type {ReadonlyArray<unknown>} */ (lines).map((l) => /** @type {[string, string]} */ ([String(lineText(l)), pool]))));

/** @param {string} line @param {Rec} card @param {Facts} f @returns {boolean} the hook can be true of this person */
export function hookFits(line, card, f) {
  const home = HOOK_HOME.get(line);
  if (!home || !workKnown(card)) return true;
  if (home === 'criminal' && card.category !== 'criminal' && !OF_ANYBODY.test(line)) return false;
  if (home === 'military' && !COMMANDS.test(text(card.title) || text(card.institution?.title)) && !OF_ANY_SOLDIER.test(line)) return false;
  if (!yearsAllow(line, card, f)) return false;
  if (OPEN_RIVAL.test(line) && f.holdsTheScarce(card)) return false;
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
    ? { ...card, plotHooks: card.plotHooks.map((/** @type {unknown} */ h, /** @type {number} */ i) => (typeof h === 'string' && LINES_SAID_BEFORE.hooks[h] && !isMakersWords(s, h) && !isChosen(card, `plotHooks.${i}`) ? LINES_SAID_BEFORE.hooks[h] : h)) } : card));
  const homes = /** @type {Readonly<Record<string, ReadonlyArray<any>>>} */ (NPC_FACTION_LOYALTY);
  const held = new Set(cards.flatMap((c) => (Array.isArray(c.plotHooks) ? c.plotHooks : [])).filter((h) => typeof h === 'string'));
  return cards.map((card) => {
    if (!Array.isArray(card.plotHooks)) return card;
    let moved = false;
    const hooks = card.plotHooks.map((/** @type {unknown} */ hook, /** @type {number} */ i) => {
      if (typeof hook !== 'string' || hookFits(hook, card, f) || isMakersWords(s, hook) || isChosen(card, `plotHooks.${i}`)) return hook;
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
  // a secret that hides what the holder's own post does openly
  [/^Has a gift for magic that they have always hidden|^Studies forbidden magic|^Uses magic to change what people remember/, (c) => c.category !== 'magic' && !isOfWork(c, 'magic')],
  [/^Their business is a front for moving contraband|payroll of the thieves|^Runs a trade in stolen goods|^Bribes several officials/, (c) => c.category !== 'criminal'],
  [/^Is themselves a newcomer/, (c, f) => f.aged(c, 26)],
  [/for decades$/, (c, f) => f.aged(c, 40)],
  [/^Has a gift for magic that they have always hidden/, (c) => !isPractisingNpc(c) && !(c.institution?.kind === 'house' && isArcaneInstitution({ name: c.institution.key }))], // who lives by magic hides no gift for it
]);
/** A secret told with the name of a power that its person is not of: which power is it? */
const TRADE_NEWS = /^Sold commercial information that .+? considers? confidential to a foreign merchant house, to cover an interest payment$/;
const VENAL = /** @type {Set<string>} */ (new Set(Object.values(GOAL_SECRET_REFUSAL_ROWS)));
/** The lists a secret may stand in, each row `{ secret, stakes }`. */
const SECRET_LISTS = Object.freeze([...Object.values(STRESS_INSTITUTION_EFFECTS), ...Object.values(NPC_CRIMINAL_SECRETS_BY_HOLDER).flatMap((h) => Object.values(h))]);

/** @param {string} what @param {Rec} card @param {Facts} f */
export const secretFits = (what, card, f) => { const row = workKnown(card) ? SECRET_ASKS.find(([re]) => re.test(what)) : null; return (row ? row[1](card, f) : true) && (!workKnown(card) || yearsAllow(what, card, f)); };

/** Whether the person's temper denies the secret as theirs; one they only know of is no deed of their own. @param {string} what @param {Rec} card */
const deniedByTemper = (what, card) => !/^Knows\b/.test(what) && traitWords(card.personality?.dominant).some((/** @type {string} */ w) => {
  const words = Object.hasOwn(SECRETS_DENIED_BY_TEMPERAMENT, w) ? SECRETS_DENIED_BY_TEMPERAMENT[/** @type {keyof typeof SECRETS_DENIED_BY_TEMPERAMENT} */ (w)] : null;
  return !!words && words.test(what);
});

/** @param {Readonly<{ needs?: readonly string[], excludes?: readonly string[], topic?: unknown }> | undefined} d @param {() => any} facts */
const declared = (d, facts) => !d || (!d.topic && declarationAdmits(declarationOf({ needs: d.needs || [], excludes: d.excludes || [] }), facts()).admitted);

/** A secret stored in words of its list that were since said anew, in the new ones. @param {Rec} s @param {Rec} card @returns {Rec} */
function secretSaidAnew(s, card) {
  const [what, stakes] = [heldCardLine(text(card.secret?.what)), heldCardLine(text(card.secret?.stakes))];
  const said = { what: LINES_SAID_BEFORE.secrets[what] || card.secret?.what, stakes: LINES_SAID_BEFORE.stakes[stakes] || card.secret?.stakes };
  if ((said.what === card.secret?.what && said.stakes === card.secret?.stakes) || isMakersWords(s, card.secret.what) || secretIsChosen(card)) return card;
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
    if (!what || isMakersWords(s, card.secret.what) || secretIsChosen(card)) return card;
    const title = text(card.title);
    const trade = TITLE_SECRETS[/** @type {keyof typeof TITLE_SECRETS} */ (title)] || [];
    const tradeAt = trade.findIndex((/** @type {any} */ r) => r.secret === what);
    const refusedByTown = tradeAt >= 0 && LINES_SAID_BEFORE.newlyDeclared.includes(trade[tradeAt].secret) && !declared(/** @type {Record<string, any>} */ (TITLE_LINE_DECLARATIONS.secret)[trade[tradeAt].secret], facts);
    if (TRADE_NEWS.test(what)) {
      const power = f.tradePower(card);
      const own = power ? `Sold commercial information that ${powerNameWithArticle(power)} ${powerVerb(power, 'considers', 'consider')} confidential to a foreign merchant house, to cover an interest payment` : '';
      if (own === what) return card;
      if (own && !held.has(own)) { held.add(own); return { ...card, secret: { ...card.secret, what: own } }; }
    }
    if (!TRADE_NEWS.test(what) && !refusedByTown && secretFits(what, card, f) && !deniedByTemper(what, card)) return card;
    const rare = /^Has (?:kept a thumb on the scale|watered the ale) for years|^Was sent here years ago to kill|^Has watched over .+ for years without a word/.test(what); // the very rare ones that ask years here
    const home = SECRET_LISTS.find((rows) => rows.some((/** @type {any} */ r) => r.secret === what || (TRADE_NEWS.test(what) && /^Sold commercial information/.test(r.secret))));
    if (!home && tradeAt < 0 && !rare) return card;
    const at = home ? home.findIndex((/** @type {any} */ r) => r.secret === what || /^Sold commercial information/.test(r.secret)) : -1;
    const after = (/** @type {readonly any[]} */ rows, /** @type {number} */ from) => rows.map((_, k) => rows[(from + 1 + k) % rows.length]);
    const chain = [...(refusedByTown && Object.hasOwn(TITLE_SECRET_INSTEAD, what) ? [TITLE_SECRET_INSTEAD[what]] : []), ...(home ? after(home, at) : []), ...after(trade, tradeAt), ...NPC_CRIMINAL_SECRETS_BY_HOLDER.any.personal, ...NPC_CRIMINAL_SECRETS_BY_HOLDER.any.historical];
    const kindOf = (/** @type {Rec} */ secret) => `${secretIsPast(/** @type {any} */ ({ secret }))}|${secretIsOfHeart(/** @type {any} */ ({ secret }))}`;
    const was = kindOf(card.secret);
    const next = chain.find((row) => row.secret !== what && !held.has(row.secret) && !/[{}]/.test(`${row.secret}${row.stakes}`) && !/thieves|guild/i.test(`${row.secret} ${row.stakes}`)
      && secretFits(row.secret, card, f) && !TRADE_NEWS.test(row.secret) && (!VENAL.has(row.secret) || VENAL.has(what)) && !deniedByTemper(row.secret, card)
      && kindOf({ what: row.secret, stakes: row.stakes }) === was && declared(TITLE_LINE_DECLARATIONS.secret[/** @type {never} */ (row.secret)], facts)
      && (!row.direction || row.needs) && !row.twinOf && admits(row, facts, { npc: cards.indexOf(card) }));
    if (!next) return card;
    held.add(next.secret);
    return withChosenKept(card, boundReflexives({ ...card, secret: { ...card.secret, what: next.secret, stakes: next.stakes } }));
  });
}

/** What a way of dealing presumes that a finished record alone can say: that the trade isn't at a stand. */
const AT_A_STAND = /^trade at a stand\b/;
/**
 * A keeper's way of dealing beside their trade (ROUND 2, trade 15): a line that tells of work under way is no line where every house of the trade is
 * stopped, which the record says only once its account is worked; the title's next line that can stand is said. The person's temper stays as it was dealt.
 * @param {Rec} s @param {Rec} card @param {() => any} facts @returns {Rec}
 */
function dealingThatFits(s, card, facts) {
  const rows = /** @type {readonly any[]} */ (/** @type {Record<string, any>} */ (TITLE_PRESENTATIONS)[text(card.title)] || []);
  const own = heldCardLine(text(card.presentation?.impression));
  const at = rows.findIndex((r) => r.impression === own);
  const rule = (/** @type {any} */ row) => /** @type {Record<string, any>} */ (TITLE_LINE_DECLARATIONS.presentation)[row.impression];
  if (at < 0 || !rule(rows[at])?.excludes?.some((/** @type {string} */ atom) => AT_A_STAND.test(atom)) || declared(rule(rows[at]), facts)) return card;
  if (isMakersWords(s, card.presentation.impression) || isMakersWords(s, card.presentation.behaviour) || isChosen(card, 'presentation.impression') || isChosen(card, 'presentation.behaviour')) return card;
  const next = rows.map((_, k) => rows[(at + 1 + k) % rows.length]).find((row) => row !== rows[at] && declared(rule(row), facts));
  return next ? boundReflexives({ ...card, presentation: { ...card.presentation, impression: next.impression, behaviour: next.behaviour } }) : card;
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
const FIRST_LOOKS = Object.entries(NPC_PLOT_HOOKS).flatMap(([kind, rows]) => rows.map((r) => ({ kind, manner: r.disposition, line: r.impression })));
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
    if (at >= 0 && first.has(own) && !isMakersWords(s, stored) && !isChosen(card, 'presentation.impression')) {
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
    if (isChosen(card, `goal.${end}`)) continue;
    const was = heldCardLine(text(card.goal?.[end]));
    const own = LINES_SAID_BEFORE.wantsOfThePriest.find(([line]) => was === line.replace('{own}', () => text(card.name)));
    const said = own ? own[1] : LINES_SAID_BEFORE.wants[was] || wantSaidAnew(was);
    if (said && !isMakersWords(s, card.goal[end])) out = { ...out, goal: { ...out.goal, [end]: said } };
  }
  const deals = LINES_SAID_BEFORE.dealings[heldCardLine(text(card.presentation?.behaviour))];
  if (deals && !isMakersWords(s, card.presentation.behaviour) && !isChosen(card, 'presentation.behaviour')) out = { ...out, presentation: { ...out.presentation, behaviour: deals } };
  const look = LINES_SAID_BEFORE.looks[heldCardLine(text(card.presentation?.impression))];
  if (look && !isMakersWords(s, card.presentation.impression) && !isChosen(card, 'presentation.impression')) out = { ...out, presentation: { ...out.presentation, impression: look } };
  if (!f.guildStands) {
    for (const key of ['structuralPosition', 'activeConstraint']) {
      const said = LINES_SAID_BEFORE.withoutAGuild[text(card[key])];
      if (said && !isMakersWords(s, card[key]) && !isChosen(card, key)) out = { ...out, [key]: said };
    }
  }
  return out === card ? card : withChosenKept(card, boundReflexives(out));
}

// ── WHAT A MAKER IS OFFERED ───────────────────────────────────────────────────────────────────────────────────────────
/**
 * WHAT A MAKER IS OFFERED PASSES THE SAME FIT: a line that a page would say otherwise on this card is not on the list of the page that offers
 * them (`townEdit/personAttribute.js`). @param {unknown} settlement
 */
export function linesOffered(settlement) {
  const s = /** @type {Rec} */ (settlement && typeof settlement === 'object' ? settlement : {});
  const f = readersOf(s);
  /** @type {any} */ let known = null;
  const facts = () => (known ??= factsOf(/** @type {any} */ (s)));
  const others = (/** @type {Rec} */ card) => list(s.npcs).filter((c) => String(c.id) !== String(card.id));
  return {
    hook: (/** @type {string} */ line, /** @type {Rec} */ card) => hookFits(line, card, f),
    secret: (/** @type {{ what: string, stakes?: unknown }} */ row, /** @type {Rec} */ card) => {
      const { _userEdits: _own, ...bare } = card;
      const trial = { ...bare, secret: { what: row.what, stakes: row.stakes } };
      return secretFits(heldCardLine(text(row.what)), trial, f) && secretsThatFit(s, [trial], f, facts)[0] === trial;
    },
    /** a first look nobody else has */
    look: (/** @type {string} */ line, /** @type {Rec} */ card) => { const held = heldCardLine(text(line)); return !others(card).some((c) => heldCardLine(text(c.presentation?.impression)) === held); },
    want: (/** @type {string} */ line, /** @type {Rec} */ card) => { const goal = { short: line, long: '' }; return wordsSaidAnew({}, { name: card.name, gender: card.gender, goal }, f).goal === goal; },
    limit: (/** @type {string} */ line) => f.guildStands || !LINES_SAID_BEFORE.withoutAGuild[text(line)],
  };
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
  let out = laidOnce(settlement, options);
  // a line that one card or tie gives up may be the one another asks after: laid again until nothing moves, so that a second reading says the same
  for (let turn = 0, last = settlement; turn < 4 && out !== last; turn += 1) { last = out; out = laidOnce(last, options); }
  return out;
}
/** One laying of the lines. @template T @param {T} settlement @param {{ narrated?: boolean }} options @returns {T} */
function laidOnce(settlement, options) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  if (!s || typeof s !== 'object' || !Array.isArray(s.npcs) || !s.npcs.length) return settlement;
  const narrated = options.narrated === true;
  const f = readersOf(s);
  /** @type {any} */ let known = null;
  const facts = () => (known ??= factsOf(/** @type {any} */ (s)));
  const { ties, said } = tiesThatFit(s, f, facts, narrated);
  const features = new Set(s.npcs.map((/** @type {Rec} */ c) => text(c?.physical?.feature)));
  const whole = s.npcs.every((/** @type {unknown} */ c) => c && typeof c === 'object');
  const fitted = whole ? looksInTurn(s, hooksThatFit(s, secretsThatFit(s, s.npcs, f, facts), f, facts).map((c) => wordsSaidAnew(s, dealingThatFits(s, looksThatFit(c, features), facts), f))) : s.npcs;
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
  const relationships = s.relationships.map((/** @type {Rec} */ tie) => {
    let out = tie;
    for (const card of [people.get(String(tie?.from)), people.get(String(tie?.to))]) {
      const role = text(card?.role);
      if (!/^the /.test(titleWordKey(role)) || !['description', 'tension'].some((k) => text(tie[k]).includes(role))) continue;
      const shown = titleShownIn(role, /** @type {any} */ (s), card?.gender);
      if (typeof shown !== 'string' || shown === role) continue;
      for (const k of ['description', 'tension']) {
        if (!text(out[k]).includes(role) || isMakersWords(s, tie[k])) continue;
        out = { ...out, [k]: out[k].split(new RegExp(`\\b${role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)).join(shown) };
        moved = true;
      }
    }
    return out;
  });
  return moved ? /** @type {T} */ (/** @type {unknown} */ ({ ...s, relationships })) : settlement;
}

/**
 * A CARD'S SECRET, WANT AND POST IN A PLACE THAT BURNS ITS DEAD (`data/riteLines.js`): no coffin and no grave where the pyre stands. Said where a page
 * reads the record, never at the birth, so the record holds the list's own line; what a maker wrote stands.
 * @template T @param {T} settlement @returns {T}
 */
function withTheRiteOfThePlace(settlement) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  if (!Array.isArray(s.npcs) || !burnsItsDead(s)) return settlement;
  let moved = false;
  const said = (/** @type {Rec} */ holder, /** @type {string} */ key, /** @type {Rec} */ card, /** @type {string} */ field) => {
    const was = holder?.[key];
    if (typeof was !== 'string' || isMakersWords(s, was) || isChosen(card, field)) return was;
    return riteLineShown(was, s);
  };
  const npcs = s.npcs.map((/** @type {Rec} */ card) => {
    if (!card || typeof card !== 'object') return card;
    const { secret, goal } = card;
    const next = {
      ...(secret && typeof secret === 'object' ? { secret: { ...secret, what: said(secret, 'what', card, 'secret.what'), stakes: said(secret, 'stakes', card, 'secret.stakes') } } : {}),
      ...(goal && typeof goal === 'object' ? { goal: { ...goal, short: said(goal, 'short', card, 'goal.short'), long: said(goal, 'long', card, 'goal.long') } } : {}),
      ...(typeof card.structuralPosition === 'string' ? { structuralPosition: said(card, 'structuralPosition', card, 'structuralPosition') } : {}),
    };
    const changed = (next.secret && (next.secret.what !== secret.what || next.secret.stakes !== secret.stakes)) || (next.goal && (next.goal.short !== goal.short || next.goal.long !== goal.long))
      || (next.structuralPosition !== undefined && next.structuralPosition !== card.structuralPosition);
    if (!changed) return card;
    moved = true;
    return { ...card, ...next };
  });
  return moved ? /** @type {T} */ (/** @type {unknown} */ ({ ...s, npcs })) : settlement;
}

/** @template T @param {T} settlement the record a page or a document prints from @param {{ narrated?: boolean }} [options] @returns {T} */
export function withPeopleShown(settlement, options = {}) {
  if (!settlement || typeof settlement !== 'object') return settlement;
  const told = options.narrated === true;
  const memo = MEMO.get(settlement);
  if (memo && memo.told === told) return /** @type {T} */ (memo.out);
  const out = madeFrom(withTheRiteOfThePlace(withRolesOfTheCulture(peopleLinesThatFit(settlement, options))), settlement);
  MEMO.set(settlement, { told, out });
  if (out !== settlement) MEMO.set(/** @type {object} */ (/** @type {unknown} */ (out)), { told, out });
  return out;
}

/**
 * THE READER'S FACE SAYS THE SAME TIE: the record a copy for readers is cut from, with every tie, and the two lines that repeat one, as the maker's own
 * page says them. @template T @param {T} settlement @returns {T}
 */
export function withTiesLaid(settlement) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  if (!s || typeof s !== 'object' || !Array.isArray(s.relationships)) return settlement;
  const shown = /** @type {Rec} */ (withPeopleShown(s));
  const keys = ['relationships', 'prominentRelationship', 'pressureSentence'].filter((key) => shown[key] !== s[key]);
  return keys.length ? /** @type {T} */ (/** @type {unknown} */ ({ ...s, ...Object.fromEntries(keys.map((key) => [key, shown[key]])) })) : settlement;
}

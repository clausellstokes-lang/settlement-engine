/**
 * domain/people/wantsThatFit.js: WHAT A PERSON WANTS, BESIDE WHAT THE REST OF THE SETTLEMENT SAYS (R1 TIES). A want is dealt by its kind
 * alone: any house may want to be out of debt, any power at odds may answer the next move. Here each dealt want is laid beside the house, the
 * tie and the powers it speaks of, and where it cannot stand there the next line of the same list that can is said in its place.
 *
 *   wantsThatFit(s, cards, reads)   the cards, each want true beside the record; the same objects where nothing moves
 *
 * WHAT IS ASKED
 *   a house's money    a custom without a till keeps no books; a house of crime shows none; in a place that does well a house is not said to be
 *                      short of money, unless its own page says so
 *   a house's road     one whose own road or water is gone wants no good times, no new hands and no growth (`institutions/ownRoute.js`)
 *   a debt             whose want is the debtor's and whose the creditor's is read as the tie's sentence says it (`data/people/debtorOf.js`)
 *   a tie              nobody wants what the pair's own sentence says has happened already, or has been refused
 *   a truce            where the seat leaves the ring alone, and the ring keeps its head down, nobody waits for the next blow
 *   a dispute          the one who speaks for a power in an open conflict does not want to speak for it once
 *   a hearing          one who is first in another power does not want to be heard in this one
 *   the line itself    one that says what it needs or bears not (`goalFamilies.js`: no siege, a market) is asked it at every print, as the deal asked it
 *
 * NO DRAW: the deal stands (`generators/people/goals.js`), and only which line is said follows the facts. A line a maker picked or typed
 * (`chosenLines.js`), one of a crisis, or one that is no list's line is left as it is. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1TiesWants.test.js
 */
import { debtorOf } from '../../data/people/debtorOf.js';
import { GOAL_FAMILY_LINES, GOAL_LINE_NOT_ON_TIES, GOAL_RESERVE_LINES, PERSONALITY_CLUSTER_OF, TIE_TYPE_TO_GOAL_SUBKIND } from '../../data/people/goalFamilies.js';
import { GOAL_SECRET_REFUSED_CLUSTERS } from '../../data/people/goalSecretRefusals.js';
import { heldCardLine } from '../../data/people/personMention.js';
import { traitWords } from '../../data/people/traitWords.js';
import { isMakersWords } from '../display/makersWords.js';
import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { ownRouteGone } from '../institutions/ownRoute.js';
import { criminalHousesOf } from './allegiance.js';
import { isChosen } from './chosenLines.js';
import { pointPeopleOf } from './pointPeople.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {string | Readonly<{ line: string, needs?: readonly string[], excludes?: readonly string[] }>} Row a line of a list */
/** @typedef {() => Parameters<typeof declarationAdmits>[1]} Facts */
/** @typedef {'short' | 'long'} Vantage */
/** @typedef {{ family: string, kind: string, line: string, words: string[], card: Rec, target: Rec | null }} Want a dealt want: its cell, its line as the list has it, and what fills the line's slots, in their order */
const list = (/** @type {unknown} */ v) => /** @type {Rec[]} */ (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim() : '');
const rec = (/** @type {unknown} */ v) => /** @type {Rec} */ (v && typeof v === 'object' ? v : {});
const at = (/** @type {unknown} */ table, /** @type {string[]} */ ...keys) => keys.reduce((/** @type {unknown} */ o, k) => (Object.hasOwn(rec(o), k) ? rec(o)[k] : undefined), table);
const lineOf = (/** @type {Row} */ row) => (typeof row === 'string' ? row : row.line);

// ── A LINE READ BACK TO ITS LIST ─────────────────────────────────────────────────────────────────────────────────────
const SLOT = /\{(\w+)(?:\|([^}|]*)\|([^}]*))?\}/g;
/** @type {Map<string, { re: RegExp, slots: string[] }>} */
const PATTERNS = new Map();
/** A list's line as a pattern of the sentence it makes. @param {string} line */
function patternOf(line) {
  const known = PATTERNS.get(line);
  if (known) return known;
  const escaped = (/** @type {string} */ x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** @type {string[]} */ const slots = [];
  let [source, from] = ['', 0];
  for (const m of line.matchAll(SLOT)) {
    source += escaped(line.slice(from, m.index));
    from = Number(m.index) + m[0].length;
    if (m[2] !== undefined) source += `(?:${escaped(m[2])}|${escaped(m[3])})`;
    else { source += '(.+?)'; slots.push(m[1]); }
  }
  const out = { re: new RegExp(`^${source}${escaped(line.slice(from))}$`), slots };
  PATTERNS.set(line, out);
  return out;
}
/** The rows of a cell, the drawn ones and then the reserve. @param {string} family @param {string} kind @param {Vantage} v @returns {Row[]} */
const cellOf = (family, kind, v) => [GOAL_FAMILY_LINES, GOAL_RESERVE_LINES].flatMap((table) => /** @type {ReadonlyArray<Row>} */ (at(table, family, kind, v) ?? []));
/** Whether these words are a line of the list their intent names, in the form a list holds or the person's own. @param {unknown} words @param {unknown} intent @param {Vantage} v */
export const isLineOfIntent = (words, intent, v) => { const [was, it] = [heldCardLine(text(words)), rec(intent)]; return !!was && cellOf(text(it.family), text(it.kind), v).some((row) => patternOf(lineOf(row)).re.test(was)); };
/**
 * What a want names by some of its slots (a good, the matter of a conflict), read back by the line of the list its intent names; null where it is no line of it.
 * @param {unknown} words @param {unknown} intent @param {Vantage} v @param {readonly string[]} slots @returns {string[] | null}
 */
export function namedInWant(words, intent, v, slots) {
  const [was, it] = [heldCardLine(text(words)), rec(intent)];
  for (const row of cellOf(text(it.family), text(it.kind), v)) {
    const form = patternOf(lineOf(row)), m = form.re.exec(was);
    if (m) return form.slots.flatMap((slot, i) => (slots.includes(slot) ? [m[i + 1]] : []));
  }
  return null;
}
/** A line with its slots filled; null where one has no words or takes its power's number, which is not known here. @param {string} line @param {Rec} slots */
function filled(line, slots) {
  if (line.includes('|')) return null;
  let whole = true;
  const said = line.replace(SLOT, (_m, k) => { if (!text(slots[k])) whole = false; return text(slots[k]); });
  return whole ? said[0].toUpperCase() + said.slice(1) : null;
}

// ── WHAT A HOUSE'S MONEY ALLOWS ──────────────────────────────────────────────────────────────────────────────────────
/** The customs of a small place, and the ground it shares: nobody is paid there and nothing is owed. By the name the catalogue gives. */
const NO_TILL = /^(?:informal elder consensus|head-of-household (?:consensus|council)|household (?:elder|levy)|village (?:elder|watch)|citizen militia|burial grounds?|graveyard|parish burial grounds|common grazing land|wayside shrine|access to .+|dwellings .+|(?:multiple )?water sources?|druid circle|elder grove council)\b/i;
/** The work of those who draw no wage. */
const NO_WAGES = /^(?:undead labou?r|golem workforce)\b/i;
/** The shelves on which a house the maker made keeps a till; on any other shelf nothing says that it does. */
const TILL_SHELVES = new Set(['economy', 'crafts', 'entertainment', 'infrastructure']);
/** The lines that say, or suppose, that a house is short of money. */
const SHORT_OF_MONEY = new Set([
  'Get {house} through the season without borrowing.', 'Cut the spending at {house} by a tenth, and keep the work going.', 'Find {house} one more source of money.',
  'Pay every hand at {house} in full and on time.', 'See {house} out of debt for good, with money set aside for bad years.',
]);
const PAYS_HANDS = 'Pay every hand at {house} in full and on time.';
/** The lines of open and honest books, which no house of crime keeps for anyone who asks. */
const OPEN_BOOKS = new Set([
  'Keep the accounts of {house} balanced, and show them to anyone who asks.', 'Hand on {house} with full stores, honest accounts and nothing owed.', 'Leave the accounts of {house} so plain that whoever comes next could take them up.',
  'Make {house} known to every supplier as a house that pays on the day.', 'Be trusted by everyone who deals with {house}, in good years and bad.',
]);
/** The months of food a store of grain may hold and its keeper still be said to want money. */
const DEEP_STORES = 6;
const STORES = /\bgranar|\broot cellar\b/i;

/** @param {Rec} s @param {Facts} facts @param {Rec} card @returns {(line: string) => boolean} whether a line of a house's money can stand for this person's house */
function moneyAsks(s, facts, card) {
  const key = text(rec(card.institution).key);
  const economy = rec(s.economicState);
  const house = list(liveInstitutions(s)).find((i) => i.name === key);
  const ofMaker = house?.isCustom === true || house?.source === 'custom';
  if (NO_TILL.test(key) || (ofMaker && !TILL_SHELVES.has(text(house?.category).toLowerCase()))) return () => false;
  const crooked = list(criminalHousesOf(s)).some((i) => i.name === key);
  // a house in trouble of its own may well be short of money in a place that does well
  const lacking = ownRouteGone(s, key) || list(economy.supplyMarks).some((m) => m.house === key && m.state !== 'bought');
  const indebted = [s.stressors, s.stress].flat().some((x) => /debt/.test(String(rec(x).type ?? x ?? '')));
  const wellOff = (rec(rec(s.defenseProfile).economicGates).economic === 1 && !indebted && declarationAdmits(declarationOf({ needs: ['prosperity: \u2265 comfortable'], excludes: [] }), facts()).admitted)
    || (STORES.test(key) && Number(rec(economy.foodSecurity).storageMonths) >= DEEP_STORES);
  return (line) => !(crooked && OPEN_BOOKS.has(line)) && !(line === PAYS_HANDS && NO_WAGES.test(key)) && !(wellOff && !lacking && SHORT_OF_MONEY.has(line));
}

// ── WHAT A TIE HAS SAID ALREADY ──────────────────────────────────────────────────────────────────────────────────────
const FULL_TRUST = /trust each other completely|trust each other's judgement|never broken (?:it|their word)|ask each other's advice before any decision/;
/** A want of a tie, by the words the pair's own ties say that deny it. @type {Readonly<Record<string, RegExp>>} */
export const WANTS_DENIED_BY_TIE = Object.freeze({
  'Do {other} a useful favour before they ask for one.': /\bhas (?:now )?asked\b/,
  'Keep the friendship with {other} quiet, because it is more use that way.': /praised each other after every one|back each other in public|speaks well of the other to anyone|has publicly backed/,
  'Never give {other} a reason to doubt them.': /has found out about a precaution/,
  'Turn the bargain with {other} into real trust over the years.': FULL_TRUST,
  'Keep {other} from calling in the debt this season.': /is calling in\b/,
  'Make sure no one else learns how much is owed to {other}.': /Someone else has learned what favour|spoke of the debt in front of|written down before witnesses/,
  'Clear the debt to {other} without anyone ever learning there was one.': /Someone else has learned what favour|spoke of the debt in front of|written down before witnesses/,
  'Find out whether {other} can still pay.': /has offered to clear what is left/,
  'Make {other} pay back part of the debt this season.': /has offered to clear what is left/,
  'Keep the family trouble with {other} from reaching anyone outside the family.': /rivals have started asking/,
  'Give {below} a task that will show whether they can be trusted.': FULL_TRUST,
});
/** What a want of these two families is called where it is counted: the forge's own words (`generators/people/goals.js :: GOAL_INTENT_KEYS`), for the wants this file hands out in another's place. @type {Readonly<Record<string, Readonly<Record<string, string>>>>} */
export const KEY_OF_WANT = Object.freeze({
  TIES: Object.freeze({ rival_enemy: 'settle_rivalry', debtor: 'repay_debt', creditor: 'collect_debt', ally: 'protect_ally', family: 'protect_ally', mentor_student: 'protect_ally' }),
  PERSONALITY: Object.freeze(Object.fromEntries(Object.keys(GOAL_FAMILY_LINES.PERSONALITY).map((k) => [k, 'indulge_trait']))),
});
/** The lists of wants that see a house grow: its own work, and the house beside it. @type {Readonly<Record<string, string>>} */
const GROWTH = Object.freeze({ SUPPLY: 'expansion', INSTITUTION: 'takeover' });
const SPEAKS_ONCE = 'Speak for {power} in one dispute this season where {above} would usually speak.';

// ── A TRUCE ──────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The seat and the ring that leave each other alone, as their stored tie says it (`generators/factionDynamics.js :: govCriminalRelation`). */
const TRUCE = /alone because stamping it out would cost more than it saves\b(?!.*\bat odds over\b)/;
/** The lines of two powers at odds that a truce bears. */
const TRUCE_LINES = new Set([
  'Keep the quarrel between {power} and {rival} from turning into open trouble.', 'Find out how many members of {power} are still friendly with {rival}.', 'Make peace between {power} and {rival} on terms {power} can live with.',
  'Find something {power} and {rival} can agree on.', 'Give {rival} no fair cause for complaint against {power} this season.', 'Be the one person in {power} that {rival} will always agree to hear.', 'Keep {power} out of every quarrel with {rival} that is not {power|its|their} own.',
]);

/**
 * What a want is asked, over one settlement: whether a line of a list can stand for a person, and what the tie of two makes each to the other.
 * @param {Rec} s the settlement, its ties as they are said now @param {Rec[]} cards its people @param {Facts} facts
 */
function asksOf(s, cards, facts) {
  const byId = new Map(cards.map((c) => [String(c.id), c]));
  const cardOf = (/** @type {string} */ id) => byId.get(id);
  const ties = list(s.relationships).filter((t) => t.covert !== true && t.handler !== true);
  const tiesOf = (/** @type {Rec} */ a, /** @type {unknown} */ b) => ties.filter((t) => (String(t.from) === String(a.id) && String(t.to) === String(b)) || (String(t.to) === String(a.id) && String(t.from) === String(b)));
  const kindOnTie = (/** @type {Rec} */ t, /** @type {Rec} */ card) => (t.type === 'debtor_creditor' ? (debtorOf(t, cardOf) === String(card.id) ? 'debtor' : 'creditor')
    : String(at(TIE_TYPE_TO_GOAL_SUBKIND, String(t.type), String(t.from) === String(card.id) ? 'from' : 'to') ?? ''));
  const powersOf = (/** @type {Rec} */ card) => new Set(list(card.memberships).map((m) => text(m.power)));
  const truces = list(rec(s.powerStructure).factionRelationships).filter((r) => TRUCE.test(text(r.narrative))).map((r) => (Array.isArray(r.pair) ? r.pair.map(String) : []));
  /** @type {Set<string> | null} */ let speakers = null;
  const speaks = (/** @type {Rec} */ card) => (speakers ??= new Set(list(s.conflicts).flatMap((c) => pointPeopleOf(s, c).people).map(String))).has(String(card.id));
  /** @type {Map<string, (line: string) => boolean>} */ const money = new Map();
  const moneyOf = (/** @type {Rec} */ card) => { const id = String(card.id); const known = money.get(id); if (known) return known; const ask = moneyAsks(s, facts, card); money.set(id, ask); return ask; };

  /** @param {Rec} card @param {string} family @param {string} kind @param {string} line @param {Rec | null} target @returns {boolean} */
  const stands = (card, family, kind, line, target) => {
    if (family === 'INSTITUTION' && kind === 'solvency') return moneyOf(card)(line);
    if (GROWTH[family] === kind) return !ownRouteGone(s, text(rec(card.institution).key));
    if (family === 'POWER' && kind === 'tense') return TRUCE_LINES.has(line) || !truces.some((pair) => pair.includes(String(target?.id)) && pair.some((/** @type {string} */ p) => p !== String(target?.id) && powersOf(card).has(p)));
    if (family === 'RANK' && line === SPEAKS_ONCE) return !speaks(card);
    // R2 PERSONS, class 9: one who is first in another power, the ruling one among them, asks nobody here to be heard (at a birth `generators/people/goals.js` refuses it)
    if (family === 'RANK' && kind === 'enter') return !list(card.memberships).some((m) => text(m.power) !== String(target?.id) && Number(m.rank) === 1);
    const denied = Object.hasOwn(WANTS_DENIED_BY_TIE, line) ? WANTS_DENIED_BY_TIE[line] : null;
    if (denied && target?.kind === 'npc' && tiesOf(card, target.id).some((t) => denied.test(`${text(t.description)} ${text(t.tension)}`))) return false;
    if (family === 'TIES' && (kind === 'debtor' || kind === 'creditor')) { const debts = tiesOf(card, target?.id).filter((t) => t.type === 'debtor_creditor'); return !debts.length || debts.some((t) => kindOnTie(t, card) === kind); }
    return true;
  };
  return { stands, ties, cardOf, kindOnTie };
}

/**
 * Whether a want offered to a maker would stand on the page as it is offered: asked before it is offered, so that what is chosen is what is said.
 * @param {Rec} s @param {Rec[]} cards @param {Facts} facts @returns {(card: Rec, v: Vantage, want: string, intent: Rec) => boolean}
 */
export function wantStandsOn(s, cards, facts) {
  const { stands } = asksOf(s, cards, facts);
  return (card, v, want, intent) => {
    const row = cellOf(text(intent.family), text(intent.kind), v).find((r) => patternOf(lineOf(r)).re.test(heldCardLine(want)));
    return !row || stands(card, text(intent.family), text(intent.kind), lineOf(row), intent.target ? rec(intent.target) : null);
  };
}

/**
 * Each person's wants, true beside the record.
 * @param {Rec} s the settlement, its ties as they are said now @param {Rec[]} cards its people @param {Facts} facts @returns {Rec[]}
 */
export function wantsThatFit(s, cards, facts) {
  const { stands, ties, cardOf, kindOnTie } = asksOf(s, cards, facts);
  const admitted = (/** @type {Row} */ row) => typeof row === 'string' || declarationAdmits(declarationOf({ needs: [...row.needs ?? []], excludes: [...row.excludes ?? []] }), facts()).admitted;
  /** The list's line a stored want is, by its intent. @param {Rec} c @param {Vantage} v */
  const lineHeld = (c, v) => { const goal = rec(c.goal); const [was, it] = [heldCardLine(text(goal[v])), rec(rec(goal.intent)[v])]; return was && it.family ? cellOf(text(it.family), text(it.kind), v).map(lineOf).find((line) => patternOf(line).re.test(was)) ?? null : null; };
  /** @type {{ said: Set<string>, lines: Set<string> } | null} every want the settlement holds, and the lines they are, so that nothing is said twice where the list has another */ let held = null;

  return cards.map((card) => {
    const goal = rec(card.goal);
    if (!goal.intent) return card;
    /** @type {Rec | null} */ let next = null;
    for (const v of /** @type {const} */ (['short', 'long'])) {
      const was = heldCardLine(text(goal[v]));
      const intent = rec(rec(goal.intent)[v]);
      if (!was || !intent.family || isMakersWords(s, goal[v]) || isChosen(card, `goal.${v}`)) continue;
      const [family, kind] = [text(intent.family), text(intent.kind)];
      const target = intent.target ? rec(intent.target) : null;
      const rows = cellOf(family, kind, v);
      const here = rows.findIndex((row) => patternOf(lineOf(row)).re.test(was));
      if (here < 0 || (stands(card, family, kind, lineOf(rows[here]), target) && admitted(rows[here]))) continue;
      const { re, slots } = patternOf(lineOf(rows[here]));
      const words = /** @type {string[]} */ ((re.exec(was) ?? []).slice(1));
      /** @type {Rec} */ const fill = {};
      slots.forEach((k, i) => { fill[k] ??= i === 0 && was.startsWith(words[i]) && /^The /.test(words[i]) ? `the ${words[i].slice(4)}` : words[i]; });
      const taken = (held ??= {
        said: new Set(cards.flatMap((c) => [rec(c.goal).short, rec(c.goal).long]).map((x) => heldCardLine(text(x))).filter(Boolean)),
        lines: new Set(cards.flatMap((c) => [lineHeld(c, 'short'), lineHeld(c, 'long')]).filter((x) => x !== null)),
      });
      /** the first line of a cell, from a place on, that stands for this person and that nobody holds @param {string} f @param {string} k @param {number} from @param {Rec} fills @param {Rec | null} aim */
      const firstOf = (f, k, from, fills, aim) => {
        const cell = cellOf(f, k, v);
        const free = cell.map((_, i) => cell[(from + i) % cell.length]).flatMap((row) => {
          const line = lineOf(row);
          const said = stands(card, f, k, line, aim) && admitted(row) ? filled(line, fills) : null;
          return said && !taken.said.has(said) ? [{ family: f, kind: k, line, said, target: aim }] : [];
        });
        return free.find(({ line }) => !taken.lines.has(line)) ?? free[0] ?? null;
      };
      const ofTies = () => {
        for (const t of ties.filter((x) => [String(x.from), String(x.to)].includes(String(card.id)))) {
          const other = cardOf(String(t.from) === String(card.id) ? String(t.to) : String(t.from));
          const k = kindOnTie(t, card);
          if (!other || !k) continue;
          const got = firstOf('TIES', k, 0, { other: text(other.name) }, { kind: 'npc', id: String(other.id) });
          if (got && !Object.entries(GOAL_LINE_NOT_ON_TIES).some(([line, on]) => patternOf(line).re.test(got.said) && /** @type {ReadonlyArray<string>} */ (at(on, String(t.type)) ?? []).includes(String(t.strength)))) return got;
        }
        return null;
      };
      const ofSelf = () => {
        const p = rec(card.personality);
        const cluster = [p.flaw, p.dominant, p.modifier].flatMap(traitWords).map((w) => text(at(PERSONALITY_CLUSTER_OF, String(w)))).find((c) => c && !GOAL_SECRET_REFUSED_CLUSTERS.includes(c)) ?? 'caution';
        return firstOf('PERSONALITY', cluster, 0, {}, null) ?? firstOf('PERSONALITY', 'caution', 0, {}, null);
      };
      // a want of a debt told from the wrong end is the same line of the other end's list; every other gives way to the next of its own, then to
      // one of the person's ties or their own nature, whichever their other want is not of
      const otherEnd = family === 'TIES' && (kind === 'debtor' || kind === 'creditor') && stands(card, family, kind === 'debtor' ? 'creditor' : 'debtor', '', target) ? (kind === 'debtor' ? 'creditor' : 'debtor') : null;
      const beside = text(rec(rec((next ?? goal).intent)[v === 'short' ? 'long' : 'short']).family);
      const own = otherEnd ? firstOf(family, otherEnd, here, fill, target) : firstOf(family, kind, here + 1, fill, target);
      // a house that cannot grow has its work to keep alive
      const mending = GROWTH[family] === kind && beside !== 'INSTITUTION' ? firstOf('INSTITUTION', 'rebuilding', v === 'short' ? 2 : 1, { house: fill.house }, { kind: 'house', id: text(rec(card.institution).key) }) : null;
      const got = own ?? mending ?? (beside === 'PERSONALITY' ? ofTies() ?? ofSelf() : ofSelf() ?? ofTies());
      if (!got) continue;
      taken.said.add(got.said);
      taken.lines.add(got.line);
      const base = /** @type {Rec} */ (next ?? goal);
      next = { ...base, [v]: got.said, intent: { ...rec(base.intent), [v]: { ...intent, family: got.family, kind: got.kind, key: at(KEY_OF_WANT, got.family, got.kind) ?? intent.key, target: got.target } } };
    }
    return next ? { ...card, goal: next } : card;
  });
}

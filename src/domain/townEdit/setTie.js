/**
 * domain/townEdit/setTie.js: A TIE'S TWO PEOPLE AND ITS KIND, CHOSEN BY THE MAKER (R115; the owner's word of about 16:01 UTC on 2026-12-22,
 * of a tie's own page: "they want to edit which NPCs have what kind of relationship with who"), a kind of the one door, with the lister the
 * page reads.
 *
 * THE CHANGE: `{ kind: 'set-tie', id, from, to, tie }`: `id` the tie's card as its page prints it (`galleryVeil.js :: CARD_KINDS`), `from`
 * and `to` two different people of the settlement by id, `tie` the key of one of the engine's own kinds (`npcData.js ::
 * STRESS_ECONOMIC_EFFECTS`). Any of them may be chosen for any two people: what is not normally forged between them is told, never refused.
 *
 *   - THE ROW is written as the tie writer writes it (`ties.js :: drawTies`), where the old one stood: the strength keeps its rung in the new
 *     kind's list; the words are one of the kind's own lines that is true of these two and of the place, that no other tie here says, and
 *     that agrees with what a tie back between the two says of their trust. No number of any stream is drawn for it.
 *   - ITS ID stays while the first of the two stays: a person's own tie is named by the person. Another first person takes an id of a count of
 *     its own (`townEditCounters.tie`), never used twice; such an id stays from then on.
 *   - WHAT RESTS ON A TIE follows as on a person's own page (`personAttribute.js :: belowTheTie`): a goal aimed as the old tie's goal is
 *     dealt again, the Overview's two lines that repeat its words are said again, a rare secret that no longer holds is told.
 *
 * NOT OFFERED (`tieChoices` answers null, the change is refused `not_an_option`): a tie that answers to somebody in secret, and the tie of a
 * power's own face, as on a person's own page.
 * REFUSALS: `unknown_entry`, `no_seed`, `not_an_option`.
 * @enforced-by tests/domain/townEdit/setTie.test.js
 */
import { CARD_KINDS } from '../display/galleryVeil.js';
import { createPRNG } from '../../kernel/prng.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { HANDLER_TIE_ARCHETYPES, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, tieIndexOf } from '../../data/npcData.js';
import { createTieProseDraw, tiePairPool } from '../../generators/power/relationshipArchetypes.js';
import { RELATIONSHIP_STRENGTHS, isFlagDriven, kindBesideTie, tieRoleOf } from '../../generators/people/ties.js';
import { WIDENED_TIE_FACTS } from '../../generators/npc/tieWiden.js';
import { tieArchetype } from '../../generators/npc/tieKind.js';
import { rareRowOf, rareRowsStandingFor } from '../../generators/people/rareSecrets.js';
import { resolveGenerationWorldLaw } from '../../generators/generationContext.js';
import { defenseFactsOf, forceWordsOf } from '../defense/defenseFacts.js';
import { filterDeclared } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { personShownOf } from '../seat/rulerTitleShown.js';
import { COUNTERS_KEY } from './addPerson.js';
import { NO_TIE, belowTheTie, tieIsOpen } from './personAttribute.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

export const SET_TIE = 'set-tie';
/** The ids of ties whose first person a maker chose. */
const MADE = /^tie_made_\d+$/;

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => a != null && b != null && String(a) === String(b);
const refused = (/** @type {string} */ code) => ({ ok: /** @type {const} */ (false), code });

/** The engine's own kinds, by key. @type {Record<string, any>} */
const KINDS = /** @type {any} */ (STRESS_ECONOMIC_EFFECTS);
/** The work of the two people a kind is made for, in either order; a kind not named here is made for any two. */
const BETWEEN = Object.freeze(/** @type {Record<string, [string, string]>} */ ({
  econ_crim_blur: ['economy', 'criminal'], econ_crim_exploitation: ['economy', 'criminal'],
  mil_crim_corruption: ['military', 'criminal'], mil_crim_suppression: ['military', 'criminal'],
  econ_mil_contract: ['economy', 'military'], rel_mil_crusader: ['religious', 'military'], rel_crim_fraud: ['religious', 'criminal'],
  mag_crim_market: ['magic', 'criminal'], gov_econ_dependence: ['government', 'economy'], gov_mil_friction: ['government', 'military'],
}));

/** The one tie a card's id names, or null. @param {Rec} settlement @param {unknown} id */
function tieOf(settlement, id) {
  const found = list(settlement.relationships).filter((t) => CARD_KINDS.relationship.idOf(t) === String(id ?? ''));
  return id && found.length === 1 ? found[0] : null;
}
/** @param {Rec} settlement @param {unknown} id */
const personOf = (settlement, id) => list(settlement.npcs).find((p) => same(p.id, id)) ?? null;
/** Whether the settlement's other ties already hold one from the one to the other. @param {Rec[]} others @param {unknown} a @param {unknown} b */
const holds = (others, a, b) => others.some((t) => same(t.from, a) && same(t.to, b));
/** May a maker choose this tie's people and kind? @param {Rec} settlement @param {Rec} tie */
const isOpen = (settlement, tie) => {
  const first = personOf(settlement, tie.from);
  return tie.covert !== true && tie.handler !== true && first !== null && personOf(settlement, tie.to) !== null && tieIsOpen(settlement, first);
};
/** @param {Rec} tie a tie's kind in either table */
const kindOf = (tie) => (Object.hasOwn(KINDS, String(tie.archetypeKey)) ? KINDS[tie.archetypeKey] : /** @type {Record<string, any>} */ (HANDLER_TIE_ARCHETYPES)[tie.archetypeKey]) ?? null;

/** The old strength's rung in another kind's list. @param {Rec} old @param {any} archetype @returns {string} */
function strengthOf(old, archetype) {
  const lists = /** @type {Record<string, readonly string[]>} */ (RELATIONSHIP_STRENGTHS);
  const rung = Math.max(0, (lists[old.type] || []).indexOf(old.strength));
  return (lists[archetype.type] || lists.respect)[rung];
}

/**
 * Whether the forge would make this kind between these two: their work, the kind's own fact, the tie rule on their two roles, and the sense of a
 * tie back between them. @param {string} key @param {Rec} from @param {Rec} to @param {Rec | null} back @param {string} strength
 */
function fits(key, from, to, back, strength) {
  const between = BETWEEN[key];
  if (between && !(from.category === between[0] && to.category === between[1]) && !(from.category === between[1] && to.category === between[0])) return false;
  const fact = Object.hasOwn(WIDENED_TIE_FACTS, key) ? WIDENED_TIE_FACTS[key] : null;
  if (fact && !fact.holds(from, to)) return false;
  if (tieArchetype(KINDS[key], from, to) !== KINDS[key]) return false;
  return !(back && kindOf(back)) || kindBesideTie(back, kindOf(back), KINDS[key], strength).archetype === KINDS[key];
}

/**
 * THE LISTER: what a maker may choose on a tie's page. The people for the first place are everyone but those who already hold another tie to
 * the second, and for the second everyone but those the first already holds another tie to; the other of the two is among them where the
 * two may change places. Drawing nothing.
 * @param {Rec} settlement @param {unknown} id the card's id @param {{ from?: unknown, to?: unknown, tie?: unknown }} [now] what is chosen so far
 * @returns {null | { from: string, to: string, tie: string | null, first: string[], second: string[], kinds: Array<{ key: string, label: string, fits: boolean }> }}
 */
export function tieChoices(settlement, id, now = {}) {
  const row = tieOf(settlement, id);
  if (!row || !isOpen(settlement, row)) return null;
  const others = list(settlement.relationships).filter((t) => t !== row);
  const from = personOf(settlement, now.from ?? row.from) ?? personOf(settlement, row.from);
  const to = personOf(settlement, now.to ?? row.to) ?? personOf(settlement, row.to);
  if (!from || !to) return null;
  const people = list(settlement.npcs).filter((p) => p.id != null);
  const turns = !holds(others, to.id, from.id);
  const back = others.find((t) => same(t.from, to.id) && same(t.to, from.id)) ?? null;
  const standing = String(now.tie ?? row.archetypeKey ?? '');
  return {
    from: String(from.id), to: String(to.id), tie: Object.hasOwn(KINDS, standing) ? standing : null,
    first: people.filter((p) => (same(p.id, to.id) ? turns : !holds(others, p.id, to.id))).map((p) => String(p.id)),
    second: people.filter((p) => (same(p.id, from.id) ? turns : !holds(others, from.id, p.id))).map((p) => String(p.id)),
    kinds: Object.entries(KINDS).map(([key, kind]) => ({ key, label: String(kind.label), fits: fits(key, from, to, back, strengthOf(row, kind)) })),
  };
}

/**
 * The kind's words for these two: the line the tie writer would open with, or, where another tie here says it or it belies what a tie back says
 * of their trust, another of the kind's lines that is as true. A tie back of the same kind keeps its order of the two names.
 * @param {Rec} laid the settlement with the row laid @param {Rec} row @param {string} key @param {Rec} from @param {Rec} to @param {string} seed
 */
function wordsFor(laid, row, key, from, to, seed) {
  const archetype = KINDS[key];
  const others = list(laid.relationships).filter((t) => t !== row);
  const force = forceWordsOf(defenseFactsOf({ institutions: liveInstitutions(laid) }));
  const [one, two] = [from, to].map((card) => personShownOf(laid, card));
  const drawn = Number(createTieProseDraw(force, () => factsOf(laid))(archetype, one, two).proseVariant);
  const pool = tiePairPool(archetype);
  const back = others.find((t) => same(t.from, to.id) && same(t.to, from.id)) ?? null;
  const backKind = back ? kindOf(back) : null;
  const trust = back && backKind ? tiePairPool(backKind)[tieIndexOf(Number(back.proseVariant))]?.trust : undefined;
  const said = new Set(others.filter((t) => t.archetypeKey === key).map((t) => tieIndexOf(Number(t.proseVariant))));
  const agrees = (/** @type {number} */ i) => !trust || !pool[i]?.trust || pool[i].trust === trust;
  let index = tieIndexOf(drawn);
  if (said.has(index) || !agrees(index)) {
    const true_ = filterDeclared(pool, { facts: factsOf(laid), ctx: { pair: [from, to] }, poolId: `set-tie:${key}`, surface: 'relationships', drawKind: 'A' }).map((/** @type {any} */ line) => Number(line.id));
    const agreeing = true_.filter(agrees);
    const among = agreeing.some((i) => !said.has(i)) ? agreeing.filter((i) => !said.has(i)) : agreeing;
    if (among.length) index = among[fnv1a32(`${seed}::${String(from.id)}>${String(to.id)}::${key}`) % among.length];
  }
  const turned = back && back.archetypeKey === key ? Number(back.proseVariant) < REVERSED_TIE : drawn >= REVERSED_TIE;
  const proseVariant = turned ? REVERSED_TIE + index : index;
  return { proseVariant, description: archetype.desc(one, two, proseVariant, force), tension: archetype.tension(one, two, proseVariant, force) };
}

/** @param {Rec} settlement @param {Rec} change */
function apply(settlement, change) {
  const id = String(change.id ?? '');
  const old = tieOf(settlement, id);
  if (!old) return refused('unknown_entry');
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return refused('no_seed');
  const [from, to] = [change.from, change.to].map((who) => personOf(settlement, who));
  const key = String(change.tie ?? '');
  const ties = list(settlement.relationships);
  const others = ties.filter((t) => t !== old);
  if (!isOpen(settlement, old) || !from || !to || from === to || !Object.hasOwn(KINDS, key) || holds(others, from.id, to.id)
    || (same(old.from, from.id) && same(old.to, to.id) && old.archetypeKey === key)) return refused('not_an_option');
  const [was, wasTo] = [old.from, old.to].map((who) => /** @type {Rec} */ (personOf(settlement, who)));
  const archetype = KINDS[key];
  const back = others.find((t) => same(t.from, to.id) && same(t.to, from.id)) ?? null;
  const strength = strengthOf(old, archetype);
  const beside = back && kindOf(back) ? kindBesideTie(back, kindOf(back), archetype, strength) : null;

  /** @type {DeltaLine[]} */
  const delta = [];
  const keeps = typeof old.id === 'string' && old.id === id && (same(old.from, from.id) || MADE.test(old.id));
  let nextId = id;
  if (!keeps) {
    const counted = Number(rec(settlement[COUNTERS_KEY]).tie);
    let n = Number.isInteger(counted) && counted > 0 ? counted : 1;
    while (ties.some((t) => t.id === `tie_made_${n}`)) n += 1;
    nextId = `tie_made_${n}`;
    settlement[COUNTERS_KEY] = { ...rec(settlement[COUNTERS_KEY]), tie: n + 1 };
    delta.push({ op: 'remove', thing: { kind: 'tie', id }, cause: 'attribute_set' }, { op: 'add', thing: { kind: 'tie', id: nextId }, cause: 'attribute_set' },
      { op: 'change', thing: { kind: 'part', name: COUNTERS_KEY }, cause: 'counter' });
  } else delta.push({ op: 'change', thing: { kind: 'tie', id }, cause: 'attribute_set' });

  /** @type {Rec} */
  const row = {
    id: nextId, from: from.id, to: to.id, type: archetype.type, typeName: archetype.label, description: '', tension: '',
    strength: beside && beside.archetype === archetype ? beside.strength : strength,
    npc1Name: from.name, npc2Name: to.name, npc1Role: tieRoleOf(from), npc2Role: tieRoleOf(to), archetypeKey: key, proseVariant: 0,
    flagDriven: isFlagDriven(archetype, rec(settlement.config), liveInstitutions(settlement)),
  };
  const relationships = ties.map((t) => (t === old ? row : t));
  Object.assign(row, wordsFor({ ...settlement, relationships }, row, key, from, to, String(seed)));
  settlement.relationships = relationships;
  delta.push(...makersTie(settlement, row));

  const stream = createPRNG(String(seed)).fork('town-edit').fork(SET_TIE).fork(id).fork(`${String(from.id)}>${String(to.id)}`).fork(String(key));
  const told = belowTheTie(settlement, was, wasTo, NO_TIE, stream, old);
  /** @type {LeftLine[]} */
  const left = [...told.left];
  for (const person of new Set([from, to, was, wasTo])) {
    const held = rareRowOf(person.secret);
    if (!held) continue;
    const standing = rareRowsStandingFor(settlement, list(settlement.npcs), relationships, String(person.id), { seed: String(seed), worldLaw: resolveGenerationWorldLaw(null, rec(settlement.config)) });
    if (!standing[held.family].some((r) => r.key === held.row.key)) left.push({ thing: { kind: 'person', id: String(person.id) }, cause: 'secret_unfit' });
  }
  return { ok: /** @type {const} */ (true), settlement, delta: [...delta, ...told.delta], left };
}

export default Object.freeze({ kind: SET_TIE, apply });
import { makersTie } from './placesMade.js'; // the maker's own tie stays as they made it; at the end, so no cited line moves

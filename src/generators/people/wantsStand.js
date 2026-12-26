/**
 * people/wantsStand.js: WHETHER A WANT STILL COMES FROM THE FACT IT WAS DEALT FROM (round 2, class 2). A want carries that fact in its intent (its
 * family, kind and target); the one rule that knows which intents a settlement gives a person is the deal's own (goals.js :: familyCandidates),
 * so a want stands while the deal could still give one of its intent. Nothing is drawn.
 *
 * NOT ASKED HERE: a want its maker wrote (it carries no intent); one of a person's own temper, or of the uncanny, which lean on no fact that moves; a want a crisis gave
 * for a part in it is asked of that crisis's own cast.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { createPRNG } from '../../kernel/prng.js';
import { boundReflexives } from '../../data/people/personMention.js';
import { namedInWant } from '../../domain/people/wantsThatFit.js';
import { partsInCrisis } from './crisisWants.js';
import { dealGoals, familyCandidates, goalContextOf, pursuitTargetsOf, refuseWantsBesideSecrets } from './goals.js';

/** @typedef {Record<string, any>} Rec */
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** What a line of supply or of a quarrel names beside its target. */
const NAMED = Object.freeze(['resource', 'chain', 'import', 'issue']);
/** Families that lean on the person alone, or on nothing that moves. */
const LEANS_ON_NOTHING = Object.freeze(['UNCANNY', 'PERSONALITY']);
const PURSUITS = Object.freeze(['warrant', 'suspicion']);

/** The deal's candidates of one want's own intent on a record. @param {Rec} s @returns {(card: Rec, vantage: 'short' | 'long', intent: Rec) => Rec[]} */
function dealtOn(s) {
  const [cards, ties] = [list(s?.npcs), list(s?.relationships)];
  /** @type {any} */ let ctx = null;
  /** @type {Map<string, Rec>} */ const memo = new Map();
  return (card, vantage, intent) => {
    ctx ??= goalContextOf(s, cards, ties);
    const pursued = PURSUITS.includes(intent.kind) ? pursuitTargetsOf(card, cards, ctx, intent.kind).find((/** @type {any} */ t) => String(t.card.id) === String(intent.target?.id)) : null;
    const key = `${card.id} ${vantage} ${pursued ? `${intent.kind} ${String(intent.target?.id)}` : ''}`;
    if (!memo.has(key)) memo.set(key, familyCandidates(card, cards, ctx, vantage, new Map(), { pursuit: pursued ? { kind: intent.kind, target: pursued.card } : null }));
    return list(memo.get(key)?.[intent.family]).filter((c) => !c.refused && c.kind === intent.kind && sameJson(c.target ?? null, intent.target ?? null));
  };
}

/**
 * @param {Rec} s the record as it stands @param {Rec | null} [before] the record before the step: what a want named there and could not name now is gone
 * @returns {(card: Rec, vantage: 'short' | 'long', want: { line: unknown, intent: Rec | null }, remembered?: boolean) => boolean} `remembered`: a want of an
 *   earlier day that would come back: the good, or the matter of a conflict, that it names is asked for by its own name
 */
export function wantsStandOn(s, before = null) {
  const now = dealtOn(s);
  const then = before ? dealtOn(before) : null;
  const cardThen = new Map(list(before?.npcs).map((p) => [String(p.id), p]));
  const crises = new Map([s?.stress].flat().filter(Boolean).map((/** @type {any} */ e) => [String(e.type), e]));
  /** Has this person still the part in a standing crisis that gave the want? @param {Rec} card @param {string} kind */
  const hasPart = (card, kind) => {
    const [type, part] = kind.split(':');
    const parts = crises.has(type) ? partsInCrisis(s, crises.get(type)).filter((p) => p.id === String(card.id)).map((p) => p.part) : [];
    return part === 'guilty' ? parts.length > 0 : parts.includes(part); // the guilty one hides behind whatever part they have
  };
  return (card, vantage, { line, intent }, remembered = false) => {
    if (!intent?.family || LEANS_ON_NOTHING.includes(intent.family)) return true;
    if (intent.family === 'CRISIS' && String(intent.kind).includes(':')) return hasPart(card, String(intent.kind));
    const mine = now(card, vantage, intent);
    if (!mine.length) return false;
    if (!['SUPPLY', 'POWER'].includes(intent.family)) return true;
    const names = (/** @type {Rec[]} */ rows) => new Set(rows.flatMap((c) => NAMED.map((slot) => String(c.slots?.[slot] ?? '')).filter(Boolean)));
    if (remembered) {
      const [said, holds] = [namedInWant(line, intent, vantage, NAMED), [...names(mine)].map((name) => name.toLowerCase())];
      if (said) return said.every((name) => holds.includes(name.toLowerCase()));
    }
    const old = then && cardThen.get(String(card.id));
    if (!old) return true;
    const [held, holds] = [names(then(old, vantage, intent)), names(mine)];
    return ![...held].some((name) => !holds.has(name) && String(line).includes(name)) || [...holds].some((name) => String(line).includes(name));
  };
}

/** @typedef {'short' | 'long'} Vantage */
/** @type {readonly Vantage[]} */
const VANTAGES = Object.freeze(['short', 'long']);

/** One want of a card, whole: its line, its intent and the crisis's note beside it. @param {Rec} card @param {Vantage} vantage @returns {any} */
export function wantOf(card, vantage) {
  const line = card.goal?.[vantage];
  return line === undefined ? null : { line, intent: card.goal.intent?.[vantage] ?? null, ...(vantage === 'short' && card.stressNote !== undefined ? { stressNote: card.stressNote } : {}) };
}

/** The card with that want laid on it. @param {Rec} card @param {Vantage} vantage @param {any} was @returns {Rec} */
export function withWant(card, vantage, was) {
  if (!was) return card;
  /** @type {Rec} */ const next = { ...card, goal: { ...card.goal, [vantage]: was.line, intent: { ...(card.goal?.intent ?? { short: null, long: null }), [vantage]: was.intent } } };
  if (vantage === 'short') { if (was.stressNote === undefined) delete next.stressNote; else next.stressNote = was.stressNote; }
  return next;
}

/** How often the wants are dealt before a short and a long of one family, or one sentence of two people, are let stand. */
const TRIES = 4;
/**
 * The refused wants dealt again by the deal itself, whole cards at a time; the other want of the same person stays as it was.
 * @param {Rec} s its `npcs` are written @param {ReadonlyMap<string, ReadonlySet<string>>} refused which wants, by the person's id @param {any} stream
 * @param {(s: Rec, ids: ReadonlySet<string>, stream: any) => void} deal writes both wants of these people anew on the record it is handed
 */
export function dealtOverTheRefused(s, refused, stream, deal) {
  let open = new Set([...refused].filter(([, parts]) => VANTAGES.some((v) => parts.has(v))).map(([id]) => id));
  const stood = new Map(s.npcs.map((/** @type {Rec} */ p) => [String(p.id), p]));
  for (let n = 0; n < TRIES && open.size; n += 1) {
    const scratch = { ...s, npcs: s.npcs.map((/** @type {Rec} */ p) => ({ ...p })) };
    deal(scratch, open, stream.fork(String(n)));
    const dealt = new Map(scratch.npcs.map((/** @type {Rec} */ p) => [String(p.id), p]));
    const next = new Set();
    s.npcs = s.npcs.map((/** @type {Rec} */ p) => {
      const id = String(p.id);
      if (!open.has(id)) return p;
      const parts = /** @type {ReadonlySet<string>} */ (refused.get(id));
      const card = VANTAGES.reduce((c, v) => withWant(c, v, wantOf(/** @type {Rec} */ ((parts.has(v) ? dealt : stood).get(id)), v)), p);
      const [short, long] = VANTAGES.map((v) => card.goal?.intent?.[v]?.family);
      if (short && short === long) next.add(id); // two wants, two families, as at a birth
      return card;
    });
    // no sentence twice in one settlement: the deal did not know the other want of whoever kept it
    const heldBy = new Map();
    for (const p of s.npcs) for (const v of VANTAGES) if (p.goal?.[v]) heldBy.set(p.goal[v], (heldBy.get(p.goal[v]) ?? 0) + 1);
    for (const p of s.npcs) if (open.has(String(p.id)) && VANTAGES.some((v) => refused.get(String(p.id))?.has(v) && heldBy.get(p.goal?.[v]) > 1)) next.add(String(p.id));
    open = next;
  }
}

/**
 * A BIRTH'S WANTS ON ITS FINISHED RECORD: they are dealt before the ties between the powers are written for the last time, so a few come from a tie the
 * settlement does not have. Those alone are dealt again, on a stream of their own: no other draw of the birth moves. In place.
 * @param {Rec} settlement
 */
export function settleWantsToRecord(settlement) {
  const seed = settlement?._seed ?? settlement?.config?._seed;
  if (!list(settlement?.npcs).length || seed == null || seed === '') return;
  const stands = wantsStandOn(settlement);
  /** @type {Map<string, Set<string>>} */ const refused = new Map();
  for (const card of settlement.npcs) for (const v of VANTAGES) {
    const want = wantOf(card, v);
    if (want && !stands(card, v, want)) refused.set(String(card.id), (refused.get(String(card.id)) ?? new Set()).add(v));
  }
  if (!refused.size) return;
  dealtOverTheRefused(settlement, refused, createPRNG(String(seed)).fork('wants-on-the-finished-record'), (s, ids, stream) => {
    const keep = new Set(s.npcs.map((/** @type {Rec} */ p) => String(p.id)).filter((/** @type {string} */ id) => !ids.has(id)));
    const dealt = dealGoals(s, s.npcs, list(s.relationships), stream, { keep });
    s.npcs = refuseWantsBesideSecrets(s, dealt, list(s.relationships), { keep, receiptsOf: dealt }).map((p) => (ids.has(String(p.id)) ? boundReflexives(p) : p));
  });
}

/**
 * domain/townEdit/wordsAnew.js: A PERSON'S GOAL OR SECRET WRITTEN AGAIN BY ITS OWN WRITER, every other card kept (moved out of
 * removePerson.js's R-1 by REMOVING 1, so that a crisis's removal and an institution's use the same two). Each writes on the record it is
 * handed, on the stream it is handed; nothing else of the record moves.
 *   goals     people/goals.js :: dealGoals with every other card kept, then the post-passes the forge runs after it, for those cards
 *   secrets   a rare secret by people/rareSecrets.js :: dealRareSecrets (every card kept: it names the row again); any other by
 *             npcGenerator.js :: generateCrimeLevel, asked a few times, then the rows the person's birth draws from (personAttribute.js ::
 *             secretRows); a secret none of them has is emptied
 */
import { onStream } from '../../generators/people/representatives.js';
import { dealGoals, refuseWantsBesideSecrets } from '../../generators/people/goals.js';
import { dealRareSecrets, rareRowOf } from '../../generators/people/rareSecrets.js';
import { layCrisisWants } from '../../generators/people/crisisWants.js';
import { boundReflexives } from '../../data/people/personMention.js';
import { generateCrimeLevel } from '../../generators/npcGenerator.js';
import { genSettSummary } from '../../generators/narrativeGenerator.js';
import { factsOf } from '../facts/factsOf.js';
import { nameOf } from '../rulingPower.js';
import { secretRows } from './personAttribute.js';
import { isChosen, isPicked, unmark } from '../people/chosenLines.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {{ fork: (label: string) => any }} Stream */

/** How many times a secret's writer is asked before the secret is emptied. */
const SECRET_TRIES = 8;

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v : '');

/** A card whose lines at these paths the engine wrote again: no choice of its maker's stands on them. @param {Rec} card @param {string[]} paths @returns {Rec} */
const unchosen = (card, paths) => { const own = { ...card }; for (const path of paths) unmark(own, path); return own; };

/**
 * The record as a goal is dealt on: a conflict keeps a power that left the list, by its name alone, and gives nobody a goal of it.
 * @param {Rec} settlement @returns {Rec} the same object where every conflict stands between powers of the list
 */
function onWhoStands(settlement) {
  const powerStructure = rec(settlement.powerStructure);
  const here = new Set(list(powerStructure.factions).map((row) => String(nameOf(row))));
  const stands = (/** @type {Rec} */ quarrel) => !Array.isArray(quarrel.parties) || quarrel.parties.every((party) => here.has(String(party)));
  if (list(settlement.conflicts).every(stands) && list(powerStructure.conflicts).every(stands)) return settlement;
  const between = (/** @type {unknown} */ quarrels) => (Array.isArray(quarrels) ? list(quarrels).filter(stands) : quarrels);
  return { ...settlement, conflicts: between(settlement.conflicts), powerStructure: { ...powerStructure, conflicts: between(powerStructure.conflicts) } };
}

/**
 * The goals of these people dealt again.
 * @param {Rec} settlement @param {ReadonlySet<string>} ids @param {any} stream
 */
export function goalsAnew(settlement, ids, stream) {
  if (!ids.size) return;
  const people = list(settlement.npcs);
  const relationships = list(settlement.relationships);
  const keep = new Set(people.map((p) => String(p.id)).filter((pid) => !ids.has(pid)));
  const view = onWhoStands(settlement);
  const dealt = list(dealGoals(view, people, relationships, stream, { keep }));
  const refused = list(refuseWantsBesideSecrets(view, dealt, relationships, { keep, receiptsOf: dealt }));
  settlement.npcs = refused.map((p) => (ids.has(String(p.id)) ? unchosen(rec(boundReflexives(p)), ['goal.short', 'goal.long']) : p));
  layCrisisWants(settlement, { may: (id) => ids.has(id) }); // whoever has a part in a crisis that stands wants something because of it still
}

/**
 * The secrets that say what is no longer so, written again. A maker's own stands (`people/chosenLines.js`): a typed one always, and one they chose
 * from the list but where its words name what is gone.
 * @param {Rec} settlement @param {(secret: Rec) => boolean} stale does the secret say it? @param {Stream} root the stream's root, one label a person
 * @param {(secret: Rec) => boolean} [names] does it name somebody or something that is gone? The same question, unless it says more
 * @returns {{ touched: string[], emptied: string[] }} the people whose secret was asked for again, and those left with none
 */
export function secretsAnew(settlement, stale, root, names = stale) {
  let people = list(settlement.npcs);
  const seed = String(settlement._seed ?? settlement.id);
  const goes = (/** @type {Rec} */ p) => (['secret.what', 'secret.stakes'].some((path) => isChosen(p, path)) ? isPicked(p, 'secret.what') && names(rec(p.secret)) : stale(rec(p.secret)));
  const asked = people.filter((p) => p.secret && goes(p));
  /** @type {string[]} */
  const touched = [];
  /** @type {string[]} */
  const emptied = [];
  if (!asked.length) return { touched, emptied };
  const rare = asked.filter((p) => rareRowOf(p.secret));
  if (rare.length) {
    people = list(dealRareSecrets(settlement, people, list(settlement.relationships), { seed, keep: new Set(people.map((p) => String(p.id))) }));
    for (const { id } of rare) { const at = people.findIndex((p) => p.id === id); people[at] = unchosen(people[at], ['secret.what', 'secret.stakes']); }
    settlement.npcs = people;
    touched.push(...rare.map((p) => String(p.id)));
  }
  const summary = { ...genSettSummary(settlement), facts: () => factsOf(settlement) };
  for (const was of asked.filter((p) => !rareRowOf(p.secret))) {
    const at = people.findIndex((p) => p.id === was.id);
    const card = people[at];
    if (!goes(card)) continue;
    const held = new Set(people.filter((p) => p !== card).map((p) => text(rec(p.secret).what)).filter(Boolean));
    let secret = null;
    for (let n = 0; n < SECRET_TRIES && !secret; n += 1) {
      secret = onStream(root.fork(String(card.id)).fork(String(n)), () => generateCrimeLevel(card, at, summary, people, /** @type {never} */ (held)));
    }
    // the overlay's writer often has none where no crisis stands: then one of the rows the person's birth draws from
    if (!secret) {
      const rows = secretRows(settlement, card).rows.filter((r) => !stale(r) && !held.has(r.what));
      if (rows.length) secret = { ...root.fork(String(card.id)).fork('birth').pick(rows) };
    }
    people[at] = unchosen({ ...card, secret: secret || null }, ['secret.what', 'secret.stakes']);
    touched.push(String(card.id));
    if (!secret) emptied.push(String(card.id));
  }
  settlement.npcs = people;
  return { touched, emptied };
}

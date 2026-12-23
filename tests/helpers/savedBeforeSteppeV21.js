/**
 * tests/helpers/savedBeforeSteppeV21.js: V dp-city-21 AS SAVED BEFORE THE STEPPE-INSPIRED ROW (2026-12-14, NAME FORMS C 5; N-137
 * point 3 (a); the form of `personRenameReachesSentences.test.js :: savedBeforeNorseM98`). The seat holder of V dp-city-21 was
 * "Senggum Chagatai (the senior guild master)", told apart by the bracket from the cobbler of the same name; the row draws no whole
 * name twice in a town, so no bracket stands on the tree. NO RE-PICK STANDS (measured by NAME FORMS C 4 over dp-city 0 to 119; again
 * on 2026-12-23 by RUN 20 over dp-city and dp-town 0 to 199 at `V_CONFIG`: no seat holder bears a bracketed name).
 * RE-KEYED BY IDENTITY 2026-12-23 (RUN 20; the forge's figures set for the opening): the helper named seven cards and five ties by id,
 * and the forge deals this seed other houses and other ties (no red-light card, the Craft Guilds hold the seat). A town saved before
 * the row is therefore made of today's birth by WHO the two are: the seat's person and the cobbler share the one name, each told
 * apart by their role in brackets, in every stored sentence as the generator wrote it then: the full name; its possessive stripped
 * of the brackets ("Senggum Chagatai the cobbler's"); and the bare name in a goal keyed to the person by id. One tie of the cobbler
 * holds the saved birth's own lines, word for word, for the stripped possessive. One helper for the five cases that read the birth:
 * `nameHoldsItsRole.test.js` (the seat and the PDF's headline) and `personRenameReachesSentences.test.js` (four).
 */
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';

const BASE = 'Senggum Chagatai';
/** the seat's person, as the saved town names them */ export const V21_HOLDER = `${BASE} (the senior craft-guild master)`;
/** the person of the same name */ export const V21_NAMESAKE = `${BASE} (the cobbler)`;

/** @param {any} born the birth of V dp-city-21 on the tree @returns {any} the same record as saved before the row */
export function savedBeforeSteppeV21(born) {
  const seated = rulingChainOf(born)?.npc?.name;
  const holder = (born.npcs || []).find((/** @type {any} */ n) => n.name === seated);
  const cobbler = (born.npcs || []).find((/** @type {any} */ n) => n.role === 'the cobbler');
  if (!holder || !cobbler || holder === cobbler) throw new Error('savedBeforeSteppeV21: premise: a seat holder and a cobbler stand');
  if (`${BASE} (${holder.role})` !== V21_HOLDER) throw new Error(`savedBeforeSteppeV21: premise: the seat's person is ${holder.role}`);
  let text = JSON.stringify(born);
  for (const [card, saved] of [[holder, V21_HOLDER], [cobbler, V21_NAMESAKE]]) {
    if ((born.npcs || []).some((/** @type {any} */ n) => n !== card && String(n.name).includes(card.name))) throw new Error(`savedBeforeSteppeV21: premise: ${card.name} is one person's name`);
    text = text.split(`${card.name}'s`).join(`${saved.replace(/[()]/g, '')}'s`).split(card.name).join(saved);
  }
  const t = JSON.parse(text);
  let keyed = 0;
  for (const card of t.npcs) for (const which of /** @type {const} */ (['short', 'long'])) {
    const target = card.goal?.intent?.[which]?.target;
    if (target?.kind !== 'npc' || (target.id !== holder.id && target.id !== cobbler.id)) continue;
    card.goal[which] = card.goal[which].split(V21_HOLDER).join(BASE).split(V21_NAMESAKE).join(BASE);
    keyed += 1;
  }
  if (!keyed) throw new Error('savedBeforeSteppeV21: premise: a goal is keyed to one of the two');
  const tie = (t.relationships || []).find((/** @type {any} */ r) => r.npc1Name === V21_NAMESAKE);
  if (!tie) throw new Error('savedBeforeSteppeV21: premise: a tie of the cobbler stands');
  tie.description = `${V21_NAMESAKE} and ${tie.npc2Name} deal with each other slowly and politely, each knowing one slip could ruin them both.`;
  tie.tension = `${tie.npc2Name} has recently secured something that makes ${BASE} the cobbler's hold obsolete. The politeness continues, for now.`;
  return t;
}

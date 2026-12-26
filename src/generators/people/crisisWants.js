/**
 * people/crisisWants.js: A CRISIS IN WHAT ITS PEOPLE WANT (the owner's yes of 2026-12-23).
 *
 * The few people a crisis hits hardest, or who stand to gain by it, want something because of it. Each takes a line of their part
 * (domain/crisis/castWants.js) as what they want now; what they want in life stays their own, and so does everyone else's want. They are
 * three a crisis at most, in the order of `PARTS`, those counted whom the deal gave such a want already (goals.js); whoever the crisis
 * itself brought has one in any case. Laid on the finished record, where the powers' names, the seat and the cast no longer move. No roll.
 *
 * The parts are the crisis's cast, and two the cast does not name: the first of the rebels (`leader`) and the outsiders' agent (`agent`).
 *
 * A person keeps the want they have where the maker wrote it, and where it already speaks of a crisis or of a master they serve in
 * secret. One who should help the place through it, and whose secret betrays it, wants not to be found out (`guilty`: whoever is selling
 * the gate does not want to hold the line). Nobody wants something because of two crises, and no two want the same.
 *
 * The want is marked with its crisis (`goal.intent.short`: family CRISIS, kind `<crisis>:<part>`), and leaves with it
 * (domain/townEdit/goneWords.js).
 * @enforced-by tests/generators/people/crisisWants.test.js
 */
import { bornNameOf } from '../../data/basePowerNames.js';
import { CRISIS_ROWS } from '../../data/governmentGrid.js';
import { reflexiveOf } from '../../data/people/personMention.js';
import { castWantFactsOf, castWantOf } from '../../domain/crisis/castWants.js';
import { veiledCardIdFor } from '../../domain/people/cardVeil.js';
import { isChosen } from '../../domain/people/chosenLines.js';
import { firstRankMembershipOf, membershipsOf, powerOrderOf } from '../../domain/people/membership.js';
import { seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { crisisSecretTestOf, intentKeyOf } from './goals.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ part: string, id: string }} Part */

/** The parts that want something because of a crisis, the one it means most to first. */
const PARTS = Object.freeze(['leader', 'voice', 'target', 'face', 'agent', 'brunt', 'lever', 'defender', 'instigator', 'treater', 'collaborator', 'exploiter', 'profiteer']);
const MOST_A_CRISIS = 3;
/** The parts of the people a crisis brought. */
const ITS_OWN = new Set(['leader', 'voice', 'agent']);
/** The parts a betrayal would belie. */
const UPRIGHT = new Set(['target', 'brunt', 'lever', 'defender', 'treater']);
/** The families of a want that stays whatever comes. */
const STAYS = new Set(['CRISIS', 'ALLEGIANCE']);
/** Whose rebels are whose, by the names the crisis step pushes. */
const REVOLT = 'Revolt Leadership';
const REBELS_OF = Object.freeze(/** @type {Record<string, (born: string) => boolean>} */ ({
  slave_revolt: (born) => born === REVOLT,
  insurgency: (born) => born !== REVOLT && CRISIS_ROWS.rebels.includes(born),
}));

/**
 * The maker's own: a want for now they chose or typed (`domain/people/chosenLines.js`), or one without the mark of a deal. Whoever only stepped in for the crisis was dealt none.
 * @param {Rec} card
 */
const makersOwn = (card) => (card.goal ? !card.goal.intent?.short : !card.temporary)
  || isChosen(card, 'goal.short');

/**
 * Who has a part in this crisis; a power that holds one has its first person speak for it.
 * @param {Rec} settlement @param {Rec} entry @returns {Part[]}
 */
export function partsInCrisis(settlement, entry) {
  const crisis = String(entry.type);
  const firstOf = (/** @type {unknown} */ power) => settlement.npcs.find((/** @type {Rec} */ p) => membershipsOf(p).some((m) => m.power === power && m.rank === 1))?.id;
  /** @type {Part[]} */
  const parts = (Array.isArray(entry.cast?.roles) ? entry.cast.roles : [])
    .map((/** @type {Rec} */ row) => ({ part: String(row?.role), id: String(row?.kind === 'npc' ? row.id : (row?.kind === 'faction' && firstOf(row.id)) || '') }));
  const rebels = REBELS_OF[crisis];
  const cause = rebels && (settlement.powerStructure?.factions ?? []).find((/** @type {Rec} */ f) => rebels(String(bornNameOf(String(f?.faction ?? '')))));
  if (cause) parts.push({ part: 'leader', id: String(firstOf(cause.faction) ?? '') });
  if (crisis === 'infiltrated') parts.push({ part: 'agent', id: veiledCardIdFor(String(settlement._seed ?? ''), 'crisis_infiltrated_1') });
  return parts.filter((p) => p.id && PARTS.includes(p.part)).sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
}

/**
 * The wants of the crises' people, laid on the record.
 * @param {Rec | null | undefined} settlement the finished record; its list of people is written anew where a want moves
 * @param {{ crisis?: string, may?: (id: string) => boolean }} [only] `crisis`: this one alone; `may`: whose want may move (everyone's)
 * @returns {string[]} the ids of the people whose want is another now
 */
export function layCrisisWants(settlement, { crisis: one, may = () => true } = {}) {
  const entries = [settlement?.stress].flat().filter((e) => e?.type && (!one || e.type === one));
  if (!settlement || !entries.length || !Array.isArray(settlement.npcs)) return [];
  const order = powerOrderOf(/** @type {never} */ (settlement));
  const facts = castWantFactsOf(settlement);
  const seated = seatPowerOf(/** @type {never} */ (settlement));
  const betrays = crisisSecretTestOf(settlement);
  const people = new Map(settlement.npcs.map((/** @type {Rec} */ p) => [String(p?.id ?? ''), p]));
  const dealt = settlement.npcs.filter((/** @type {Rec} */ p) => { const i = p?.goal?.intent?.short; return i?.family === 'CRISIS' && !String(i.kind ?? '').includes(':'); }).map((/** @type {Rec} */ p) => String(p.id));
  const wanted = new Set(settlement.npcs.map((/** @type {Rec} */ p) => p?.goal?.short));
  /** @type {string[]} */
  const moved = [];
  for (const entry of entries) {
    const crisis = String(entry.type);
    const told = new Set(dealt);
    let own = 0;
    for (const { part, id } of partsInCrisis(settlement, entry)) {
      const card = people.get(id);
      if (!card || (ITS_OWN.has(part) ? own : told.size) >= MOST_A_CRISIS || told.has(id) || !may(id)) continue;
      const family = card.goal?.intent?.short?.family;
      if (family === 'CRISIS') told.add(id);
      if (STAYS.has(family) || makersOwn(card)) continue;
      const house = String(firstRankMembershipOf(card, order)?.power ?? '');
      const ofTheSeat = !!seated && membershipsOf(card).some((m) => m.power === seated);
      const as = UPRIGHT.has(part) && betrays(card) ? 'guilty' : part;
      const said = (/** @type {string} */ text) => (text[0].toUpperCase() + text.slice(1)).replace(/\bthemselves\b/, reflexiveOf(card));
      const line = castWantOf(as, `${id}|${card.name}|${settlement._seed ?? ''}`, crisis, '', house, { ...facts, ofTheSeat, taken: (text) => wanted.has(said(text)) });
      if (!line) continue;
      const kind = `${crisis}:${as}`;
      const short = said(line);
      const intent = { ...card.goal?.intent, short: { family: 'CRISIS', kind, key: intentKeyOf('CRISIS', kind), target: null } };
      people.set(id, { ...card, goal: { ...card.goal, short, intent } });
      wanted.add(short);
      told.add(id);
      if (ITS_OWN.has(part)) own += 1;
      moved.push(id);
    }
  }
  if (moved.length) settlement.npcs = settlement.npcs.map((/** @type {Rec} */ p) => people.get(String(p?.id ?? '')) ?? p);
  return moved;
}

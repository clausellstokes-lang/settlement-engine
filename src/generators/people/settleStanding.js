/**
 * generators/people/settleStanding.js: THE ONE FUNCTION THAT PUTS EVERYBODY IN THEIR PLACE, at a birth, when the people are made again and
 * after every change of a settlement: the places by the sum (standing.js), the speaker a crisis finds in another house, the band each
 * moved place gives, and the ties that lean on a place (tiesFollow.js). It reads the record and draws nothing; run again over its own
 * record it moves nothing.
 * @enforced-by tests/generators/people/standing.test.js
 */
import { FACE_SEAT, faceOfInstitution, isFabricInstitution } from '../../data/institutionalCatalog.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { isHideableHouse, isVeiledPower } from '../../domain/people/cardVeil.js';
import { powerOrderOf, structuralStandingOf } from '../../domain/people/membership.js';
import { stressPowerRowOf } from '../../domain/people/stressPowerFaces.js';
import { nameOf } from '../../domain/rulingPower.js';
import { houseKindOf } from './representatives.js';
import { importanceOf, layPlaces } from './standing.js';
import { tiesFollow } from './tiesFollow.js';

/** @typedef {Record<string, any>} Rec */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

/**
 * THE POWER A CRISIS BRINGS WITH NO ONE ON THE PAGE (the rule in data/stressPowerFaces.js): it takes, as its first, the face of (0) the
 * heaviest house of the town it sits in by its nature, else (a) of the crisis's own cast's houses; in each case the next house where that
 * face already leads another power. That face joins at share 0 and keeps its own powers. Where none stands, the power keeps no one and
 * the page prints its declared line. An appointed power and a claimant have their mint. Draw-free. A clandestine power's place is veiled.
 * @param {Rec} settlement @param {Rec[]} people @returns {string[]} the ids of the speakers it found
 */
export function seatStressPowers(settlement, people) {
  const institutions = list(settlement?.institutions);
  const leads = (/** @type {Rec} */ card) => list(card.memberships).some((m) => m.rank === 1);
  /** @param {(house: Rec) => boolean} fits */
  const faceFrom = (fits) => institutions
    .map((house, at) => ({ house, at, weight: backingRowFor(house?.name)?.weight ?? 1 }))
    .filter(({ house }) => !isFabricInstitution(house) && !isHideableHouse(house)
      && typeof faceOfInstitution(house) === 'string' && faceOfInstitution(house) !== FACE_SEAT && fits(house))
    .sort((x, y) => (y.weight - x.weight) || (x.at - y.at))
    .map(({ house }) => people.find((c) => c?.institution?.kind === 'house' && c.institution.key === house.name && Array.isArray(c.memberships)))
    .find((card) => card && !leads(card)) || null;
  /** @type {string[]} */
  const found = [];
  for (const f of list(settlement?.powerStructure?.factions)) {
    const power = nameOf(/** @type {any} */ (f));
    const row = stressPowerRowOf(settlement, f);
    if (!row || row.appointed || row.claimant || people.some((c) => list(c?.memberships).some((m) => m.power === power))) continue;
    const byHouse = row.house ? faceFrom((house) => (row.house?.kinds || []).includes(String(houseKindOf(house)))
      || !!row.house?.names?.test(String(house.name || ''))) : null;
    const card = byHouse || (row.cast ? faceFrom((house) => /** @type {RegExp} */ (row.cast).test(String(house.name || ''))) : null);
    if (!card) continue;
    card.memberships = [...card.memberships, { power, rank: 1, share: 0, veiled: row.veiled === true || isVeiledPower(f) }];
    found.push(String(card.id));
  }
  return found;
}

/**
 * @param {Rec} settlement the record: its powers, conflicts and institutions are read, and its `townPlaces` is written
 * @param {Rec[]} people the cards, written in place @param {Rec[]} ties
 * @param {{ own?: ReadonlySet<string>, bands?: boolean | ((card: Rec) => boolean), follow?: boolean, speakers?: boolean }} [opts] `own`: the ties the maker wrote words on; `bands`:
 *   whose band follows their place here (a birth lays its own); `follow` false: the ties are held, or asked later, and none is asked here; `speakers` false: a crisis's power
 *   with nobody of its own is left so, its own face still to come
 * @returns {{ ties: Rec[], places: Set<string>, tied: Set<string> }} the ties; the ids of the people whose place moved; the ids of the ties that did
 */
export function settleStanding(settlement, people, ties, { own, bands = true, follow = true, speakers = true } = {}) {
  const wasOf = new Map(people.map((card) => [card, importanceOf(card, settlement?.tier)]));
  const places = layPlaces(settlement, people, ties);
  if (speakers) for (const id of seatStressPowers(settlement, people)) places.add(id);
  if (bands) {
    const order = powerOrderOf(settlement);
    for (const card of people) {
      if (!places.has(String(card?.id)) || (typeof bands === 'function' && !bands(card))) continue;
      // a band the maker chose, or an older record's own, stands
      const band = importanceOf(card, settlement?.tier);
      if (card.importance === wasOf.get(card) && !card._userEdits?.importance) card.importance = band;
      if (Object.hasOwn(card, 'structuralRank')) card.structuralRank = structuralStandingOf(card, order).standing;
    }
  }
  const followed = follow ? tiesFollow(settlement, people, ties, { own }) : { ties, moved: new Set() };
  return { ties: followed.ties, places, tied: /** @type {Set<string>} */ (followed.moved) };
}

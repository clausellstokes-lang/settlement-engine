/**
 * placesHold.js: WHAT IS TRUE OF EVERYBODY'S PLACE in a finished record, whatever made it: a birth, the people made again, or a change of the
 * settlement (the owner's word of 2026-12-24). Every fault is a line of its own; a sound record gives none.
 */
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { isOfficeApart } from '../../src/generators/people/standing.js';
import { REVERSED_TIE } from '../../src/data/npcData.js';
import { settleStanding } from '../../src/generators/people/settleStanding.js';
import { LEANS, isMakersTie } from '../../src/generators/people/tiesFollow.js';
import { layUnity, UNITY_TUNING, withoutUnity } from '../../src/generators/people/unity.js';

const placesOf = (card) => (Array.isArray(card.memberships) ? card.memberships : []);
export const membersOf = (s, power) => s.npcs.filter((c) => placesOf(c).some((m) => m.power === power));
export const firstOf = (s, power) => s.npcs.find((c) => placesOf(c).some((m) => m.power === power && m.rank === 1)) ?? null;
/** Everybody's places, by person. */
export const placesByPerson = (s) => Object.fromEntries(s.npcs.map((c) => [c.id, placesOf(c).map((m) => [m.power, m.rank])]));
export const figuresOf = (s) => Object.fromEntries(s.powerStructure.factions.map((f) => [nameOf(f), f.power]));

/** Does the tie's kind lean on a place the two do not hold? */
export function leansFalsely(s, tie) {
  const fact = Object.hasOwn(LEANS, tie.archetypeKey) ? LEANS[tie.archetypeKey] : null;
  const [from, to] = [tie.from, tie.to].map((id) => s.npcs.find((c) => c.id === id));
  if (!fact || !from || !to || tie.covert) return false;
  const turned = tie.archetypeKey.startsWith('econ_') && tie.proseVariant >= REVERSED_TIE;
  return !(turned ? fact(to, from) : fact(from, to));
}

/** @param {any} s @param {{ own?: Set<string> }} [opts] @returns {string[]} */
export function placeFaults(s, { own } = {}) {
  const faults = [];
  const ruling = nameOf(governingFactionOf(s));
  if (membersOf(s, ruling).length && !firstOf(s, ruling)) faults.push(`nobody holds ${ruling}, which rules`);
  for (const c of s.npcs) {
    // a record of an older law keeps the office apart: whoever holds it leads the power behind it too
    const leads = placesOf(c).filter((m) => m.rank === 1 && !(m.power === ruling && isOfficeApart(s))).map((m) => m.power);
    if (leads.length > 1) faults.push(`${c.name} leads ${leads.join(' and ')}`);
  }
  for (const f of s.powerStructure.factions) {
    const members = membersOf(s, nameOf(f));
    if (members.length && !firstOf(s, nameOf(f)) && !members.every((c) => placesOf(c).some((m) => m.rank === 1))) faults.push(`${nameOf(f)} has somebody free and no first`);
  }
  const makers = isMakersTie(s, own);
  for (const t of s.relationships ?? []) if (!makers(t) && leansFalsely(s, t)) faults.push(`a tie leans on a place not held: ${t.archetypeKey}: ${t.description}`);
  // the same function run again over the finished record moves nobody and nothing
  const again = structuredClone(s);
  const run = settleStanding(again, again.npcs, again.relationships ?? [], { own });
  if (run.places.size || run.tied.size) faults.push(`run again, it moves ${[...run.places, ...run.tied].join(', ')}`);
  const laid = layUnity(structuredClone(withoutUnity(s)));
  if (JSON.stringify(figuresOf(laid)) !== JSON.stringify(figuresOf(s))) faults.push('the unity laid again gives other figures');
  for (const { power, by } of s.townPlaces?.unity ?? []) {
    const now = figuresOf(s)[power];
    if (!(Math.abs(by) <= (now - by) * UNITY_TUNING.most + 1e-9)) faults.push(`the unity moves ${power} by ${by} to ${now}`);
  }
  return faults;
}

/** What a record says of its powers, but for the figures the unity of their people moves and the words those figures give. */
export function butFigures(s) {
  const { publicLegitimacy: _l, stability: _s, ...ps } = s.powerStructure;
  const pairs = Array.isArray(ps.factionRelationships) ? { factionRelationships: ps.factionRelationships.map((r) => ({ ...r, ratio: null })) } : {};
  return { ...ps, ...pairs, factions: ps.factions.map(({ power: _p, powerLabel: _w, rawPower: _r, ...f }) => f), ...(ps.seat ? { seat: { ...ps.seat, part: null, share: null, why: null } } : {}) };
}

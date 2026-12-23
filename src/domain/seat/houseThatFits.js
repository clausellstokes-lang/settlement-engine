/**
 * domain/seat/houseThatFits.js: THE HOUSE THAT FITS THE GOVERNMENT (GOVERNMENT TWO 8; ruling R-12). A government house stands
 * on the Institutions page beside the government that a birth decided. It gives way ONLY where its own words deny that
 * government; then the house that speaks for the government takes its place, else the plain house of the size; a thorp and a
 * hamlet have no plain house, and there it leaves. A house the maker forced is never changed, and where no government house
 * stands none is added.
 *
 * Pure: it answers with names and changes nothing.
 * @enforced-by tests/domain/seat/houseThatFits.test.js
 */
import { GOVERNMENT_BOXES, GOVERNMENT_HOUSES, gridPowerOf } from '../../data/governmentGrid.js';

/** The plain house of a size: its words fit any ruler, and it is never moved. @type {Readonly<Record<string, string>>} */
const PLAIN_HOUSE = Object.freeze({ village: 'Village reeve', town: 'Town council', city: 'City administration', metropolis: 'City administration' });
const NEVER_MOVED = Object.freeze(['Village reeve', 'Village elder', 'Town council', 'Mayor and council', 'City administration']);

/**
 * WHAT ELSE A HOUSE'S OWN WORDS ALLOW, beside the governments that name it as theirs (`houses` of the grid), as "power.way" or
 * ".way" for any power: a lord's agent serves the lord who sits there as well as the one who lives elsewhere; a crown's own
 * seat may be held by a governor; elders who settle things among themselves may do it by a vote; the richest families hold
 * a city through the governor they name; a city-state denies only a ruler over it.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
const ALSO_FITS = Object.freeze({
  "Lord's steward": Object.freeze(['nobility.crown']),
  "Lord's appointee": Object.freeze(['nobility.steward']),
  'Noble governor': Object.freeze(['nobility.steward']),
  'Royal seat': Object.freeze(['nobility.office']),
  'Informal elder consensus': Object.freeze(['folk.assembly', 'crime.assembly']),
  'Head-of-household consensus': Object.freeze(['folk.council', 'crime.council']),
  'Merchant oligarchy': Object.freeze(['merchants.office']),
  'City-state government': Object.freeze(['.council', '.assembly', '.office', '.crown']),
});

/** @param {string} house @param {{ name: string, way: string, kind: string }} government @returns {boolean} */
export function houseFits(house, { name, way, kind }) {
  if (!Object.hasOwn(GOVERNMENT_HOUSES, house) || NEVER_MOVED.includes(house)) return true;
  const power = gridPowerOf(kind);
  if (GOVERNMENT_BOXES.some((b) => b.power === power && b.way === way && (b.name === name || b.femaleName === name) && b.houses?.includes(house))) return true;
  const also = ALSO_FITS[house] ?? [];
  if (house === 'City-state government' && power === 'nobility' && way === 'office') return false; // a lord's appointee: a higher lord
  return also.includes(`${power}.${way}`) || also.includes(`.${way}`);
}

/**
 * What changes on the roster for the STANDING government, or null where nothing does.
 * @param {ReadonlyArray<{ name: string, forced?: boolean }>} houses the houses that stand
 * @param {{ name: string, way: string|null, kind: string }} government @param {string} tier
 * @param {(house: string) => boolean} [excluded] whether the maker keeps a house out: another of the size that fits comes in its
 *   place, and where none does the house that stands stays
 * @returns {{ leaves: string, comes: string|null } | null}
 */
export function houseThatGivesWay(houses, government, tier, excluded = () => false) {
  const { way } = government;
  if (!way) return null;
  const denied = houses.find((h) => !h.forced && !houseFits(h.name, { ...government, way }));
  if (!denied) return null;
  const power = gridPowerOf(government.kind);
  const speaks = GOVERNMENT_BOXES.filter((b) => b.power === power && b.way === way && (b.name === government.name || b.femaleName === government.name))
    .flatMap((b) => b.houses ?? []).find((h) => GOVERNMENT_HOUSES[h]?.tiers.includes(tier));
  const first = speaks ?? PLAIN_HOUSE[tier] ?? null;
  const comes = first === null || !excluded(first) ? first
    : [PLAIN_HOUSE[tier], ...Object.keys(GOVERNMENT_HOUSES)].find((h) => h && GOVERNMENT_HOUSES[h].tiers.includes(tier) && !excluded(h) && houseFits(h, { ...government, way })) ?? null;
  if (first !== null && comes === null && !excluded(denied.name)) return null;
  return { leaves: denied.name, comes: comes !== null && houses.some((h) => h.name === comes) ? null : comes };
}

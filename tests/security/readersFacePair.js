/**
 * tests/security/readersFacePair.js: one place forged twice under the law of the governments, alike but for the name of the power in
 * the seat. The honest one stands as it is forged; in the other the whole making hears the holder's name from its first step.
 */
import { vi } from 'vitest';

const H = vi.hoisted(() => ({ holder: '' }));
vi.mock('../../src/generators/power/seatedRoster.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  const folk = (/** @type {string} */ tier) => real.rowNameOf('folk', tier);
  return {
    ...real,
    rowNameOf: (/** @type {string} */ power, /** @type {string} */ tier) => (H.holder && power === 'folk' ? H.holder : real.rowNameOf(power, tier)),
    officeRowOf: (/** @type {string} */ tier) => ({ ...real.officeRowOf(tier), ...(H.holder ? { faction: H.holder } : {}) }),
    seatTheRoster: (/** @type {any[]} */ factions, /** @type {any} */ at) => {
      if (!H.holder) return real.seatTheRoster(factions, at);
      const told = real.seatTheRoster(factions, { ...at, seat: at.seat && at.seat.power === H.holder ? { ...at.seat, power: folk(at.tier) } : at.seat });
      for (const f of factions) if (f.faction === folk(at.tier)) f.faction = H.holder;
      return told;
    },
  };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
const { boxFor, governmentOfBox } = await import('../../src/data/governmentGrid.js');
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));

/** One place as it is forged. @param {string} seed @param {string} settType @param {string} [holder] @param {Record<string, number>} [dials] */
function forged(seed, settType, holder = '', dials = {}) {
  H.holder = holder;
  try { return clone(generateSettlementPipeline({ ...DEFAULT_CONFIG, _seatLawVersion: 3, settType, selectedStressesRandom: false, ...dials }, null, { seed, customContent: {} })); } finally { H.holder = ''; }
}

/** The honest place, and its twin with the other holder in the seat; null where the folk do not hold it. @param {string} seed @param {string} settType @param {{ holder: string, kind: string, category: string }} by */
export function pairOf(seed, settType, by) {
  const honest = forged(seed, settType);
  if (honest.powerStructure.seat?.kind !== 'government' || honest.powerStructure.factions.some((/** @type {any} */ f) => f.faction === by.holder)) return null;
  const held = forged(seed, settType, by.holder);
  const ps = held.powerStructure;
  const row = ps.factions.find((/** @type {any} */ f) => f.isGoverning);
  row.category = by.category;
  if (by.category !== 'criminal') row.hidden = true;
  const own = governmentOfBox(/** @type {any} */ (boxFor({ kind: by.kind, tier: held.tier, way: ps.seat.way }) ?? boxFor({ kind: by.kind, tier: held.tier, way: 'council' })), { sex: ps.seat.sex });
  if (!ps.seat.crisis) ps.government = own.name;
  Object.assign(ps.seat, { kind: by.kind, name: own.name, title: own.title, desc: own.desc, box: own.box });
  const veil = (/** @type {any} */ v) => {
    if (Array.isArray(v)) v.forEach(veil);
    else if (v && typeof v === 'object') { if (v.power === by.holder && 'rank' in v) v.veiled = true; if (v.kind === 'power' && v.key === by.holder) v.veiled = true; Object.values(v).forEach(veil); }
  };
  veil(held.npcs);
  // who else belongs to the holder is the veil's own matter: beside the ruler nobody of it stands in either
  for (const [s, power] of [[honest, honest.powerStructure.governingName], [held, by.holder]]) {
    for (const c of s.npcs) if (Array.isArray(c.memberships)) c.memberships = c.memberships.filter((/** @type {any} */ m) => m.power !== power || m.rank === 1);
  }
  return { honest, held };
}

/** One place born with another power than the folk in the seat, which the maker then hides. @param {string} seed @param {string} settType @param {Record<string, number>} [dials] */
export function hiddenHolder(seed, settType, dials = {}) {
  const s = forged(seed, settType, '', dials);
  if (s.powerStructure.seat.kind === 'government') throw new Error(`${seed}: the folk hold this seat`);
  s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).hidden = true;
  return s;
}

/** Places born with another power than the folk in the seat, which the maker then hides. @param {number} many */
export function hiddenHolders(many) {
  /** @type {any[]} */ const found = [];
  const dials = [{}, { priorityMilitary: 95 }, { priorityReligion: 95 }, { priorityMagic: 95 }];
  const sizes = ['village', 'town', 'city', 'metropolis', 'hamlet'];
  for (let i = 0; found.length < many && i < many * 8; i += 1) {
    const s = forged(`hidden-holder-${i}`, sizes[i % sizes.length], '', dials[i % dials.length]);
    if (!s.powerStructure.seat || s.powerStructure.seat.kind === 'government' || found.filter((x) => x.powerStructure.seat.kind === s.powerStructure.seat.kind).length > 3) continue;
    s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).hidden = true;
    found.push(s);
  }
  return found;
}

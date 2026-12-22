/**
 * tests/security/readersFaceTowns.js: the places the reader's-face cases read (forged on the real road), each in the two shapes a
 * record stands in: as it was forged, and laid by `layGovernment` with one power in the seat. The honest twin of a laid place is
 * the same place with the folk truly in the seat: the same figure and the same other powers.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { folkBoxFor, governmentOfBox, boxFor } from '../../src/data/governmentGrid.js';
import { layGovernment } from '../../src/domain/seat/governmentRecord.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';

export const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const WAYS = ['crown', 'office', 'council', 'assembly', 'steward'];
const clone = (v) => JSON.parse(JSON.stringify(v));
export const isSmall = (tier) => ['thorp', 'hamlet', 'village'].includes(tier);
export const folkName = (tier) => (isSmall(tier) ? 'Elders' : 'Officials');

/** One forged place: the size and the crime of its number. @param {number} i */
export function forged(i) {
  const settType = TIERS[i % TIERS.length];
  const high = Math.floor(i / TIERS.length) % 2 === 0;
  return clone(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType, ...(high ? { priorityCriminal: 95 } : {}) }, null, { seed: `readers-face-${i}`, customContent: {} }));
}

export const seatRow = (s) => s.powerStructure.factions.find((f) => f.isGoverning);

/** The verdicts a government of the grid carries, told by its way alone. */
const verdictsOf = (way) => ({ ruler: way === 'crown' ? 'lord' : 'civic', body: way === 'council' || way === 'assembly', office: null, form: {} });
const withVerdicts = (g) => ({ ...g, verdicts: verdictsOf(g.way) });

/**
 * The place with one power in the seat, laid as a record holds it. `holder` is the row's name; null seats the folk.
 * @param {any} town @param {string|null} holder @param {{ way?: string, from?: string }} [at]
 */
export function laid(town, holder, { way = 'council', from = 'folded' } = {}) {
  const s = clone(town);
  const ps = s.powerStructure;
  const council = seatRow(s).faction;
  const row = holder ? ps.factions.find((f) => f.faction === holder) : null;
  const kind = row ? (String(row.category).toLowerCase() === 'criminal' ? 'criminal' : factionArchetype(row)) : 'government';
  const folk = withVerdicts(governmentOfBox(folkBoxFor({ tier: s.tier, way })));
  const box = kind === 'government' || kind === 'criminal' ? null : boxFor({ kind, tier: s.tier, way });
  const own = box ? withVerdicts(governmentOfBox(box)) : folk;
  const power = holder ?? folkName(s.tier);
  const total = (row?.power ?? 0) + seatRow(s).power;
  const decision = { ...own, ...(from === 'folded' ? { name: council } : {}), from: 'folded', power, kind, sex: null, officePart: total ? seatRow(s).power / total : 1,
    crisis: null, standing: null, folk, why: from === 'folded' ? null : { seat: holder ? 'strongest' : 'old_order_over', way: [] }, vacant: false, captureState: ps.criminalCaptureState ?? null };
  s.powerStructure = layGovernment(ps, decision);
  if (from === 'born') { // a born place: the office adds nothing to the figure, and the folk's row has the birth's own line
    const { born: _born, ...seat } = s.powerStructure.seat;
    // the one government of the folk's with two forms says the ruler's sex, as a birth lays it (seatDecision.js); a folded place says none
    s.powerStructure.seat = { ...seat, from: 'born', officePart: 0, sex: kind === 'government' ? { "Headman's Authority": 'male', "Headwoman's Authority": 'female' }[own.name] ?? null : null };
    if (!holder) seatRow(s).desc = 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.';
  }
  if (from === 'folded' && holder) seatRow(s).formerNames = [council];
  // the names that follow the fold (ONE 3): a membership, a quarrel's side, a tension's side, a stake, a cast's row
  const to = (n) => (n === council ? power : n);
  for (const c of s.npcs) {
    if (!Array.isArray(c.memberships)) continue;
    const held = new Map();
    for (const m of c.memberships) {
      const name = to(m.power);
      const was = held.get(name);
      const next = { ...m, power: name, veiled: kind === 'criminal' || (row?.hidden === true) ? (name === power ? true : m.veiled) : m.veiled };
      if (!was || (next.rank ?? 9) < (was.rank ?? 9)) held.set(name, next);
    }
    c.memberships = [...held.values()];
    if (c.institution?.kind === 'power') c.institution.key = to(c.institution.key);
  }
  // one first in a power: the council's own first member rules
  let first = false;
  for (const c of [...s.npcs].sort((a, b) => Number(b.memberships?.some((m) => m.power === power && m.rank === 1 && b.role)) - Number(a.memberships?.some((m) => m.power === power && m.rank === 1 && a.role)))) {
    const m = (c.memberships || []).find((x) => x.power === power && x.rank === 1);
    if (m && first) m.rank = 2; else if (m) first = true;
  }
  if (Array.isArray(s.conflicts)) s.conflicts = clone(s.powerStructure.conflicts ?? []);
  for (const t of s.history?.currentTensions ?? []) if (Array.isArray(t.factions)) t.factions = t.factions.map(to);
  for (const k of ['stress', 'stressors']) {
    for (const e of [s[k]].flat()) {
      for (const st of e?.cast?.stakes ?? []) st.factionId = to(st.factionId);
      for (const r of e?.cast?.roles ?? []) { r.id = to(r.id); r.name = to(r.name); }
    }
  }
  return s;
}

/** The honest twin of a laid place. @param {any} town @param {string} holder @param {{ way?: string, from?: string }} [at] */
export function twin(town, holder, at = {}) {
  const s = clone(town);
  const ps = s.powerStructure;
  const row = ps.factions.find((f) => f.faction === holder);
  const seat = seatRow(s);
  for (const k of ['power', 'rawPower']) if (typeof row[k] === 'number' && typeof seat[k] === 'number') seat[k] += row[k];
  seat.category = 'government';
  const gone = (names) => Array.isArray(names) && names.includes(holder);
  ps.factions = ps.factions.filter((f) => f !== row).map((f) => { if (f.contestsNiche === holder) { const { contestsNiche: _c, ...rest } = f; return rest; } return f; });
  ps.factionRelationships = (ps.factionRelationships ?? []).filter((r) => !gone(r.pair));
  ps.conflicts = (ps.conflicts ?? []).filter((c) => !gone(c.parties));
  for (const c of s.npcs) {
    if (Array.isArray(c.memberships)) c.memberships = c.memberships.filter((m) => m.power !== holder);
    if (c.institution?.kind === 'power' && c.institution.key === holder) c.institution.veiled = true;
  }
  return laid(s, null, at);
}

/** The power this place's case puts in the seat. @param {any} town @returns {{ name: string, crime: boolean }|null} */
export function holderFor(town) {
  const others = town.powerStructure.factions.filter((f) => !f.isGoverning && typeof f.power === 'number');
  const crime = others.find((f) => f.category === 'criminal');
  if (crime) return { name: crime.faction, crime: true };
  const best = [...others].sort((a, b) => b.power - a.power)[0];
  return best ? { name: best.faction, crime: false } : null;
}

/** The way a place's number puts on. @param {number} i */
export const wayAt = (i) => WAYS[i % WAYS.length];

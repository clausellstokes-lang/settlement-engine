/**
 * data/entryMakingHouses.js: THE HOUSES THAT MAKE, WIN OR GIVE AN EXPORT ENTRY'S GOOD, entry by entry, by catalogue id
 * (ENGINE STEP 11; N-29 point 7 (d) as amended by the chair's ruling of 12:37 UTC on 2026-12-13, to go on the record as
 * N-38). An export entry holds the chain of each house of the town named here for it, each house once across every
 * entry naming the good, unless a chain of that house already counts for it (`domain/worldPulse/supplyKernel.js ::
 * countMakingHouses`). By catalogue id: no word is matched by its letters. THE CUSTOM HOUSE IS NEVER COUNTED; a native
 * house is read by its id or, where its birth left it unstamped, by its exact catalogue name (the chair, 12:51 UTC). It holds the houses of the five signed entries and nothing else; it grows only by the chair's ruling,
 * pair by pair. Every pair is tied to the export writer by execution: that house alone, with the entry's ground at
 * hand where the land gives it, makes the writer write the entry (`tests/joins/listEntryGoodsKeyed.test.js`).
 */
/** @type {Readonly<Record<string, readonly string[]>>} */
export const ENTRY_MAKING_HOUSES = Object.freeze({
  'Alchemical reagents': Object.freeze(['alchemist_quarter', 'alchemist_shop']),
  'Planar trade access': Object.freeze(['planar_traders', 'planar_embassy']),
  'Rare texts': Object.freeze(['sage_s_quarter']),
  'Precious metals': Object.freeze(['mine', 'mine_open_cast', 'smelter']),
  'Raw gemstones': Object.freeze(['mine', 'mine_open_cast']),
});

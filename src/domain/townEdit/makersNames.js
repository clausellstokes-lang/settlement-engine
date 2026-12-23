/**
 * domain/townEdit/makersNames.js: A WORKING KNOWS A POWER BY THE NAME THE FORGE GAVE IT, THE RECORD BY ITS MAKER'S. The simulator works a
 * settlement over from its settings (houseWorking.js :: workTown) and names every power itself, so a power its maker has renamed is handed
 * to the working under the forge's name and handed back under the maker's, by the site's one cascade (`factionRename.js`). Everything
 * that hangs on the name goes with it: the seat, the pairs, the conflicts, the cast of a crisis, the sentences. The government's name
 * likewise. Pure; nothing is drawn.
 * @enforced-by tests/domain/townEdit/renamedPowersWork.test.js
 */
import { BASE_POWER_RENAMES, basePowerWordsOf, bornNameOf } from '../../data/basePowerNames.js';
import { boxOfOldName, isPowerOfACrisis } from '../../data/governmentGrid.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';

/** @typedef {import('./heldSeat.js').Rec} Rec */
/** @typedef {import('../seat/governmentRecord.js').SeatDecision} SeatDecision */
/** @typedef {{ forge: string, own: string, row: Rec }} MakersName */

/** @param {Rec | null | undefined} s @returns {Rec[]} */
const rowsOf = (s) => (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions.filter(Boolean) : []);

/** Is this a name the forge writes on such a row? @param {string} name @param {Rec} row */
const forged = (name, row) => name === row.institution || basePowerWordsOf(name) !== null || Object.hasOwn(BASE_POWER_RENAMES, name)
  || bornNameOf(name) !== name || isPowerOfACrisis(name);

/** The powers of a record that go by another name than the forge's. @param {Rec} settlement @returns {MakersName[]} */
export function makersNamesOf(settlement) {
  return rowsOf(settlement).flatMap((row) => {
    const own = String(row.faction ?? '');
    const before = (Array.isArray(row.formerNames) ? row.formerNames : []).map(String);
    if (!own || !before.length || forged(own, row)) return [];
    return [{ forge: before.find((name) => forged(name, row)) ?? before[0], own, row }];
  });
}

/**
 * A working says the government by the name its maker gave it, where it is the record's own: the same box of the grid, or the council of
 * the same crisis. Written in place. @param {Rec} working @param {Rec} settlement @returns {Rec}
 */
export function underMakersGovernment(working, settlement) {
  const [own, now] = [settlement, working].map((s) => s.powerStructure?.seat);
  if (!own || !now) return working;
  for (const [mine, theirs] of [[own, own.box && own.box === now.box ? now : null], [own.crisis?.government, own.crisis && own.crisis.kind === now.crisis?.kind ? now.crisis.government : null]]) {
    if (mine?.name && theirs?.name && mine.name !== theirs.name && boxOfOldName(mine.name) === null) applyFactionRenameToSettlement(working, theirs.name, mine.name);
  }
  return working;
}

/** A copy of the record as the forge would name its powers. @param {Rec} settlement @param {MakersName[]} names @returns {Rec} */
export function underForgeNames(settlement, names) {
  const copy = structuredClone(settlement);
  for (const { forge, own } of names) applyFactionRenameToSettlement(copy, own, forge);
  for (const row of rowsOf(copy)) delete row.formerNames;
  return copy;
}

/** The seat's decision under the forge's names. @param {SeatDecision} held @param {MakersName[]} names @returns {SeatDecision} */
export function decisionUnderForgeNames(held, names) {
  const forgeNameOf = (/** @type {string} */ power) => names.find((n) => n.own === power)?.forge ?? power;
  return { ...held, power: forgeNameOf(held.power), ...(held.standing ? { standing: { ...held.standing, power: forgeNameOf(held.standing.power) } } : {}) };
}

/** A working under the maker's names, written in place: each renamed row keeps the kind and the former names it has on the record. @param {Rec} working @param {MakersName[]} names @returns {Rec} */
export function underMakersNames(working, names) {
  for (const { forge, own, row } of names) {
    applyFactionRenameToSettlement(working, forge, own);
    for (const now of rowsOf(working)) {
      if (now.faction !== own) continue;
      if ('kind' in row) now.kind = structuredClone(row.kind);
      now.formerNames = [...row.formerNames];
    }
  }
  return working;
}

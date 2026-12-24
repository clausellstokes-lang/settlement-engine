/**
 * domain/townEdit/makersNames.js: A WORKING KNOWS A POWER BY THE NAME THE FORGE GAVE IT, THE RECORD BY ITS MAKER'S. The simulator works a
 * settlement over from its settings (houseWorking.js :: workTown) and names every power itself, so a power its maker has renamed is handed
 * to the working under the forge's name and handed back under the maker's, by the site's one cascade (`factionRename.js`). Everything
 * that hangs on the name goes with it: the seat, the pairs, the conflicts, the cast of a crisis, the sentences. The government's name
 * likewise. Pure; nothing is drawn.
 *
 * A POWER GOES BY ANOTHER NAME AT EACH SIZE (the Manor, the Gentry, the Nobility; the Elders, the Officials): a row that has the forge's name
 * for another size is the same power, so a working at the new size hands it back as the row it was (placeChange.js then names it).
 *
 * A NAME THE MAKER GAVE STAYS THEIRS WHILE THE POWER IS AWAY. A power leaves the list with the seat, its weight, a crisis or a slider, and a
 * later step brings it back. What its maker called it, the kind it had and what they wrote on its row are kept meanwhile
 * (`townPlaces.powers`, one entry for each, laid at the step's end by gonePowers.js), and it stands again so by every road: a working, the
 * choice of ruler (rulerChoose.js), a slider (pushedPowers.js). Never where the name is another's by now. No reader is given `townPlaces`.
 * @enforced-by tests/domain/townEdit/renamedPowersWork.test.js
 */
import { BASE_POWER_RENAMES, basePowerWordsOf, bornNameOf } from '../../data/basePowerNames.js';
import { boxOfOldName, isPowerOfACrisis } from '../../data/governmentGrid.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { nameAtSize } from '../seat/majorPowers.js';

/** @typedef {import('./heldSeat.js').Rec} Rec */
/** @typedef {import('../seat/governmentRecord.js').SeatDecision} SeatDecision */
/** @typedef {{ forge: string, own: string, row: Rec }} MakersName `row`: the row on the record; of a power that is away, what its maker gave it */

/** @param {Rec | null | undefined} s @returns {Rec[]} */
const rowsOf = (s) => (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions.filter(Boolean) : []);

/** Is this a name the forge writes on such a row? @param {string} name @param {Rec} row */
const forged = (name, row) => name === row.institution || basePowerWordsOf(name) !== null || Object.hasOwn(BASE_POWER_RENAMES, name)
  || bornNameOf(name) !== name || isPowerOfACrisis(name);

/** Whether a power, a person or an institution goes by a name today. @param {Rec} s @param {string} name @returns {boolean} */
const goesBy = (s, name) => [...rowsOf(s).map((row) => row.faction), ...[s.npcs, s.institutions].flatMap((list) => (Array.isArray(list) ? list : [])).map((one) => one?.name)]
  .some((one) => String(one ?? '').toLowerCase() === name.toLowerCase());

/** The powers of a record that go by another name than the forge's at its size, those of a maker first. @param {Rec} settlement @returns {MakersName[]} */
export function makersNamesOf(settlement) {
  const rows = rowsOf(settlement);
  const here = (/** @type {string} */ name) => nameAtSize(name, settlement.tier);
  const makers = rows.flatMap((row) => {
    const own = String(row.faction ?? '');
    const before = (Array.isArray(row.formerNames) ? row.formerNames : []).map(String);
    if (!own || !before.length || forged(own, row)) return [];
    return [{ forge: here(before.find((name) => forged(name, row)) ?? before[0]), own, row }];
  });
  const taken = new Set([...rows.map((row) => String(row.faction ?? '')), ...makers.map((n) => n.forge)]);
  return [...makers, ...rows.map((row) => ({ forge: here(String(row.faction ?? '')), own: String(row.faction ?? ''), row })).filter(({ forge, own }) => forge !== own && !taken.has(forge))];
}

/** What a maker gave a power's row: its name with its former ones and its kind, and every field they wrote. @param {Rec} row @returns {Rec} */
export function givenTo(row) {
  const written = Object.keys(row._userEdits ?? {}).map((path) => path.split('.')[0]);
  const fields = ['faction', ...(Array.isArray(row.formerNames) ? ['formerNames', 'kind'] : []), ...(written.length ? ['_userEdits', '_authored', ...written] : [])];
  return structuredClone(Object.fromEntries(fields.filter((field) => row[field] !== undefined).map((field) => [field, row[field]])));
}

/**
 * The powers that are away and would stand again as their maker left them, by the forge's name for them here.
 * @param {Rec} settlement @returns {MakersName[]}
 */
export function namesAway(settlement) {
  const kept = Array.isArray(settlement?.townPlaces?.powers) ? settlement.townPlaces.powers : [];
  if (!kept.length) return [];
  const stands = new Set([...rowsOf(settlement).map((row) => String(row.faction ?? '')), ...makersNamesOf(settlement).map((n) => n.forge)]);
  return kept.map((/** @type {Rec} */ { forge, row }) => {
    const here = nameAtSize(String(forge), settlement.tier);
    // one its maker only wrote on is called as the forge calls it here
    return { forge: here, own: row.formerNames ? String(row.faction) : here, row: { ...row, faction: row.formerNames ? row.faction : here } };
  }).filter((/** @type {MakersName} */ { forge, own }) => !stands.has(forge) && (own === forge || !goesBy(settlement, own)));
}

/**
 * The memory of the powers that left in a step, laid on the record it leaves; one that stands again is remembered no more.
 * @param {Rec} before the record before the step @param {Rec} s written in place
 */
export function rememberNames(before, s) {
  const stands = new Set(rowsOf(s).map((row) => String(row.faction ?? '')));
  const names = new Map(makersNamesOf(before).map((n) => [n.own, n.forge]));
  const left = rowsOf(before).filter((row) => !stands.has(String(row.faction ?? '')) && (Array.isArray(row.formerNames) || Object.keys(row._userEdits ?? {}).length))
    .map((row) => ({ forge: names.get(String(row.faction)) ?? String(row.faction), row: givenTo(row) }));
  const { powers: was = [], ...rest } = s.townPlaces ?? {};
  const powers = [...was.filter((/** @type {Rec} */ e) => !stands.has(String(e.row.faction)) && !left.some((n) => n.row.faction === e.row.faction || n.forge === e.forge)), ...left];
  if (!was.length && !powers.length) return;
  const next = { ...rest, ...(powers.length ? { powers } : {}) };
  if (Object.keys(next).length) s.townPlaces = next; else delete s.townPlaces;
}

/** A power that stands under the forge's name stands as its maker left it: the name through the whole record, and what they gave its row. Written in place. @param {Rec} s @param {MakersName} away @returns {Rec} */
export function standsAgain(s, { forge, own, row }) {
  applyFactionRenameToSettlement(s, forge, own);
  for (const now of rowsOf(s)) if (now.faction === own) Object.assign(now, structuredClone(row));
  return s;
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

/** A copy of the record as the forge would name its powers, with no memory of the ones that are away. @param {Rec} settlement @param {MakersName[]} names @returns {Rec} */
export function underForgeNames(settlement, names) {
  const copy = structuredClone(settlement);
  for (const { forge, own } of names) applyFactionRenameToSettlement(copy, own, forge);
  for (const row of rowsOf(copy)) delete row.formerNames;
  delete copy.townPlaces?.powers;
  return copy;
}

/** The seat's decision under the forge's names. @param {SeatDecision} held @param {MakersName[]} names @returns {SeatDecision} */
export function decisionUnderForgeNames(held, names) {
  const forgeNameOf = (/** @type {string} */ power) => names.find((n) => n.own === power)?.forge ?? power;
  return { ...held, power: forgeNameOf(held.power), ...(held.standing ? { standing: { ...held.standing, power: forgeNameOf(held.standing.power) } } : {}) };
}

/** A working under the maker's names, written in place: each renamed row keeps the kind and the former names it has on the record. @param {Rec} working @param {MakersName[]} names @returns {Rec} */
export function underMakersNames(working, names) {
  for (const { forge, own, row } of [...names].reverse()) {
    applyFactionRenameToSettlement(working, forge, own);
    for (const now of rowsOf(working)) {
      if (now.faction !== own) continue;
      if ('kind' in row) now.kind = structuredClone(row.kind);
      if (row.formerNames) now.formerNames = [...row.formerNames];
    }
  }
  return working;
}

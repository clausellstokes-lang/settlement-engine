/**
 * domain/dossier/powerSupport.js — the Power tab's institution-support web.
 *
 * Owner order (2026-07-22): "in the power tab, there should show when you click a
 * power all of the institutions that support that power for the DM to understand
 * the web."
 *
 * Derives, READ-ONLY in the display layer, which of a settlement's institutions
 * stand behind each power (faction). No generation change; no store write; pure
 * and deterministic over the settlement it is handed.
 *
 * THE DATA REALITY (probed from the FULL pipeline, 2026-07-22): the generator
 * emits NO per-institution controlling-faction field and NO per-faction
 * institution list. The only join between an institution and a faction is the
 * faction DISPLAY-NAME STRING. Two honest signals exist:
 *   - factionSource  — a sparse (~1 institution/settlement) EXACT marker naming
 *     the faction that raised a landmark (Great cathedral -> Religious Authorities,
 *     Citadel -> Military/Guard). Strong but rare.
 *   - category alignment — an institution's `priorityCategory` maps to a faction
 *     `category`; the leading faction of that category is its backer. This is the
 *     SAME relation the InstitutionCard "Backed by" row shows: we reuse its exact
 *     helper (institutionBackingFactionName) so the two never diverge. Coarse by
 *     nature (category-level, disambiguated to the dominant faction of the
 *     category) because that is the strongest BROAD signal the data carries.
 *
 * The basis vocabulary is a FROZEN, FINITE enum (the finite-semantics law): every
 * "why this institution backs this power" line is one of a fixed set of typed
 * phrases keyed by the signal + the backing faction's canonical archetype — never
 * a free-composed reason. No dashes / no apostrophes (F24 copy law).
 *
 * X-45 (the owner, 2026-11-02: "every institution backs powers, some inherently back multiple
 * where appropriate, and we need to also just make sure that it still balances out to the
 * power ranking and influences … make sure that we balance it on our end and it doesn't end
 * up becoming redundant or a double counting … catalog every institution and make those
 * judgment calls individually"): the broad signal is no longer the economy tag. It is THE
 * BACKING CATALOGUE (`data/institutionBacking.js`): one hand-written row per house family,
 * shares over power archetypes that sum to one, a weight, a fallback. A share lands on the
 * leading faction of its archetype in this settlement; the government share lands on the
 * seat whatever the seat's own tag says; a share with nobody to land on lapses (never
 * inflating another power), unless the row names a fallback. A house whose every share
 * lapsed answers to the ruling power at NO weight (the `default` basis). The exact mark
 * (`factionSource`) still takes a house whole, and the DM's own list (the house's `backs`
 * edit record, domain/userEdits.js) replaces every derived reason, an empty list included,
 * with the house's weight split equally. `houseBacksOf` is the one per-house truth; the
 * Power tab's web (`deriveFactionSupport`), the Institutions card's line
 * (`institutionBackers`) and the balance ledger (`backingLedger`, the measurement the owner
 * reads before letting the catalogue feed the power figures) are all read off it.
 */

import { institutionBackingFactionName } from '../display/institutionBackingFaction.js';
import { factionArchetype, FACTION_ARCHETYPES as A } from '../factionArchetypes.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { walkUserEdits } from '../userEdits.js';
import { isCriminalInstitution } from '../corruption.js'; import { partitionDefenseInstitutions } from '../institutions/defenseInstitutionBuckets.js'; // which institutions defend the place
import { editedValueOf } from '../servedEditRecords.js';
import { BACKS_SEPARATOR, backsNamesOf, formatBacksValue, parseBacksPush, parseBacksValue } from '../userEditLines.js';
import { orderByName } from '../display/nameOrder.js'; // the editing page's order of the powers, A to Z (TOWN SECOND 5)
import { backingRowFor } from '../../data/institutionBacking.js'; import { baseContextOf, baseReaderOf } from '../institutions/backingBase.js'; // POWER LAW (unit 5): the base of a house's support, in layers
import { powerOfCrisis, sharesAfterMove } from '../institutions/crisisMoves.js'; import { raisedByCrisis } from '../../data/blocNames.js'; // R128: what a house moves in a crisis
import { FACE_SEAT, faceOfInstitution, familyOfInstitution, isFabricInstitution } from '../../data/institutionalCatalog.js';
import { powerKindOf } from '../facts/powerKind.js'; // POINT 124b K3-2 (4): the stored craft verdict
import { markIsThePower } from '../seat/governmentRecord.js'; import { fnv1a32 } from '../../kernel/proseHash.js';

/**
 * The five reasons a house stands behind a power:
 *   founded   the exact `factionSource` mark, this power raised the house;
 *   aligned   the house's category names this power's domain (the broad signal);
 *   crisis    the house moved a part of its backing there while a crisis stands (R128);
 *   default   none holds, so the house answers to the ruling power;
 *   authored  the DM named the powers (the `backs` edit), replacing every derived reason.
 * @typedef {'founded'|'aligned'|'crisis'|'default'|'authored'} SupportBasisKind
 */

/**
 * The loose settlement fields this derivation reads (structurally typed, no
 * `any`, so the domain any-cast ratchet stays flat).
 * @typedef {{ faction?: string, name?: string, category?: string, power?: number, hidden?: boolean }} SupportFaction
 * @typedef {{ name?: string, priorityCategory?: string, category?: string, factionSource?: string }} SupportInstitution
 * @typedef {{ powerStructure?: { factions?: SupportFaction[] }, institutions?: SupportInstitution[] }} SupportSettlement
 */

/**
 * @typedef {Object} SupportEdge
 * @property {SupportInstitution} institution  The raw settlement institution object.
 * @property {string} name          The institution display name.
 * @property {SupportBasisKind} basis
 * @property {string} why           The typed one-line basis phrase (finite set).
 */

// The `aligned` basis phrase, keyed by the backing faction's canonical archetype
// so the line names the shared domain. Frozen: a typo key reads `undefined` and
// falls to OTHER, never a silent miss.
/** @type {Readonly<Record<string, string>>} */
export const ALIGNED_BASIS = Object.freeze({
  [A.MERCHANT]:   'A commercial house of this power',
  [A.MILITARY]:   'In the service of this command',
  [A.RELIGIOUS]:  'A house of this faith',
  [A.ARCANE]:     'Under this arcane power',
  [A.CRIMINAL]:   'A front under this influence',
  [A.NOBLE]:      'Beholden to this line',
  [A.GOVERNMENT]: 'Held under this authority',
  [A.CIVIC]:      'Held under this authority',
  [A.CRAFT]:      'A trade under this craft power',
  [A.LABOR]:      'A workshop of this commons',
  [A.OUTSIDER]:   'Aligned with this outside power',
  [A.OCCUPATION]: 'Held under this occupying power',
  [A.OTHER]:      'Aligned with this power',
});

// The `founded` basis phrase (the exact factionSource signal).
const FOUNDED_BASIS = 'Founded by this power';
// The `crisis` basis has no phrase (`why` is empty): no page says how long a house stands behind a power (the owner, 2026-12-24).
// The `default` basis phrase (X-45): a house of no power's own kind answers to the ruler.
const DEFAULT_BASIS = 'Under the ruling power, with no power of its own kind here';
// The `authored` basis phrase (X-45): the DM named the powers.
const AUTHORED_BASIS = 'Chosen by you';

/** The finite basis vocabulary, exported so the drift pin can enumerate it. */
export const SUPPORT_BASIS = Object.freeze({
  founded: FOUNDED_BASIS,
  aligned: ALIGNED_BASIS,
  default: DEFAULT_BASIS,
  authored: AUTHORED_BASIS,
});

/** The rank a reason sorts by inside a power's bucket: the DM's word, then the exact mark,
 *  then the broad signal, then what moved in a crisis, then the default. */
const BASIS_RANK = Object.freeze({ authored: 0, founded: 1, aligned: 2, crisis: 3, default: 4 });

/**
 * THE `backs` EDIT'S SPELLING (X-45). The DM's list lives in the house's own edit record
 * (`domain/userEdits.js`, path `backs`) as ONE line of power names parted by a middle dot,
 * a string, because every reader of an edit record (the AI overlay's verbatim pass, the
 * export, the Edited count) reads prose. These two helpers are the only spellers.
 */
// RUNG1B-F8: the spelling lives in the leaf the faction rename re-keys it through
// (domain/userEditLines.js), so a renamed power keeps the house the DM put behind it.
export { BACKS_SEPARATOR, parseBacksValue, formatBacksValue };

/**
 * @typedef {Object} HouseBack
 * @property {string} faction          The power's display name, the roster's spelling.
 * @property {SupportBasisKind} basis
 * @property {string} why              The typed one-line phrase (finite set).
 * @property {number} share            The part of the house that stands behind this power, 0 to 1.
 * @property {number} weight           The house's political weight, 0 to 3 (the catalogue's).
 */

/** @param {string} arch @returns {string} */
const alignedWhy = (arch) => ALIGNED_BASIS[arch] || ALIGNED_BASIS[A.OTHER];

/**
 * The archetype a share lands on. Two corrections to the canonical detector, for the
 * arithmetic only: the Craft Guilds carry the generator's `economy` tag and would otherwise
 * hand every craft house to the merchants; and a civic faction is the seat for backing.
 * @param {SupportFaction} faction @returns {string}
 */
export function backingArchetypeOf(faction) {
  if (powerKindOf(faction)?.craftPower ?? /craft|artisan/i.test(nameOf(faction) || '')) return A.CRAFT; // K3-2 (4): the stored verdict first
  const arch = factionArchetype(faction);
  return arch === A.CIVIC ? A.GOVERNMENT : arch;
}

/** Whether a row of the roster is a bloc or a movement, which leans on a power (`blocRows.js`). @param {unknown} f @returns {boolean} */
function isBloc(f) {
  const of = /** @type {{ of?: unknown } | null | undefined} */ (f)?.of;
  return typeof of === 'string' && of !== '';
}

/**
 * The roster read for the arithmetic: who leads each archetype, and who the seat is. The
 * seat takes the government share whatever its own tag says (with no seat marked, the leading
 * civic faction does), and competes for its own
 * archetype's share only when no other faction of that archetype is seated, so a merchant
 * council does not hoover up both halves of every market.
 * @param {SupportSettlement} settlement
 */
function powerIndex(settlement) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const ruler = nameOf(governingFactionOf(settlement)) || null;
  const seatKind = /** @type {{ seat?: { kind?: string } } | undefined} */ (settlement?.powerStructure)?.seat?.kind || null;
  /** @type {Map<string, string>} lower-cased display name -> the roster's spelling */
  const roster = new Map();
  /** @type {Map<string, string>} */
  const archByName = new Map();
  /** @type {Map<string, { name: string, power: number, bloc: boolean }>} */
  const leaders = new Map();
  for (const f of factions) {
    const name = nameOf(f);
    if (!name) continue;
    if (!roster.has(name.toLowerCase())) roster.set(name.toLowerCase(), name);
    const arch = seatKind && name === ruler ? (seatKind === A.CIVIC ? A.GOVERNMENT : seatKind) : backingArchetypeOf(f); // the seat's own kind for the power in it (GOVERNMENT ONE 8)
    if (!archByName.has(name)) archByName.set(name, arch);
    if (name === ruler) continue;
    const power = Number(f.power) || 0;
    const cur = leaders.get(arch);
    const bloc = isBloc(f);
    if (!cur || (cur.bloc && !bloc) || (cur.bloc === bloc && power > cur.power)) leaders.set(arch, { name, power, bloc });
  }
  const rulerArch = ruler ? archByName.get(ruler) : undefined;
  /** @param {string} arch @returns {string | null} */
  const leaderOf = (arch) => {
    // the seat takes the government share; with no seat marked, the leading civic faction does
    if (arch === A.GOVERNMENT) return ruler || leaders.get(arch)?.name || null;
    const led = leaders.get(arch);
    if (led && !led.bloc) return led.name;
    return ruler && rulerArch === arch ? ruler : led?.name ?? null;
  };
  /** @param {string} name @returns {string} */
  const archOf = (name) => archByName.get(name) || A.OTHER;
  /** The power a crisis's move of this kind lands on: one that works in secret is never named by it. @param {string} arch @returns {string | null} */
  const openLeaderOf = (arch) => {
    const led = leaderOf(arch);
    if (!led || !factions.some((f) => f.hidden === true && nameOf(f) === led)) return led;
    return nameOf(factions.filter((f) => f.hidden !== true && archByName.get(String(nameOf(f))) === arch).sort((x, y) => (Number(y.power) || 0) - (Number(x.power) || 0))[0]) || null;
  };
  return { roster, ruler, leaderOf, openLeaderOf, archOf };
}

/**
 * THE POWERS EACH HOUSE STANDS BEHIND, house by house (X-45): the catalogue's shares landed
 * on this settlement's roster, the exact mark, the DM's own list. Keyed by the house's raw
 * roster name, in the roster's order, each list strongest share first. A list is empty only
 * for a house the DM cleared, or in a settlement with no ruling power to answer to.
 *
 * A MAKER'S PUSH (TOWN SECOND 5): a house whose line carries a push (userEditLines.js :: parseBacksPush) reads its BASE, the
 * town's own reckoning of it with every push set aside (`houseBaseOf`), and lays the push on it (`houseBackPointsOf`): each
 * power the editing page lists at its split's points of a hundred, the basis `authored`; a tie the town gives it to a power it
 * keeps hidden stands beside that hundred as the base has it, and the listed parts take the rest of the house, never more. A
 * town that holds no push reads exactly as the base does.
 * @param {SupportSettlement} settlement
 * @returns {Map<string, HouseBack[]>}
 */
export function houseBacksOf(settlement) {
  return readBacks(settlement, true);
}

/**
 * THE BASE (TOWN SECOND 5): `houseBacksOf` with every maker's push set aside, so the town's own reckoning of each house; an old
 * line of names alone stands as it does there. Never stored: read fresh, so it changes with the situation.
 * @param {SupportSettlement} settlement
 * @returns {Map<string, HouseBack[]>}
 */
export function houseBaseOf(settlement) {
  return readBacks(settlement, false);
}

/**
 * WHO IS A MEMBER (the powers chair's ruling of 2026-12-21): each house's backs by ITS OWN ROW, read before the base of support
 * and before any maker's push: the part owed the ruling seat, a crisis's lean and a push move influence and make no member. An
 * old line of names alone, a founding mark and the default stand as in `houseBacksOf`. Read for membership alone, by the cast
 * (`generators/people/castPowers.js`) and its three twins (`townEdit/addPerson.js`, `townEdit/houseCrisis.js`,
 * `generators/power/rulerKin.js`); influence, the feed and every page read `houseBacksOf`.
 * ONE THING OF A CRISIS IS READ HERE TOO (R128): a power that no house's own row stands behind, and that stands because houses moved
 * to it, is made of those houses while the crisis lasts (a besieged thorp's Military is its shepherds and farmers), so they are its
 * members, and the one that gave it most speaks for it. A power the crisis raised of its own brings its own speaker and needs none.
 * @param {SupportSettlement} settlement
 * @returns {Map<string, HouseBack[]>}
 */
export function houseOwnBacksOf(settlement) {
  const own = readBacks(settlement, false, false);
  if (!/** @type {{ stress?: unknown }} */ (settlement)?.stress) return own;
  const { moves } = baseContextOf(settlement, backingArchetypeOf);
  if (!moves?.size) return own;
  const { ruler, openLeaderOf } = powerIndex(settlement);
  const housed = new Set([...own.values()].flat().filter((b) => b.share * b.weight > 0).map((b) => b.faction));
  for (const [house, move] of moves) {
    const row = backingRowFor(house);
    const power = move.to === 'own' ? null : openLeaderOf(move.to);
    if (!row || !power || power === ruler || housed.has(power)) continue;
    const { given } = sharesAfterMove(row.shares, move);
    if (given > 0) own.set(house, [...(own.get(house) || []), { faction: power, basis: 'crisis', why: '', share: given, weight: row.weight }]);
  }
  return own;
}

/**
 * WHOLE POINTS OF A HUNDRED by the largest remainder, ties by the order handed: all nought where nothing is above nought.
 * @param {readonly number[]} values each at nought or above @returns {number[]}
 */
export function wholePoints(values) {
  const total = values.reduce((acc, v) => acc + Math.max(0, v), 0);
  if (!(total > 0)) return values.map(() => 0);
  const exact = values.map((v) => (Math.max(0, v) / total) * 100);
  const out = exact.map(Math.floor);
  let left = 100 - out.reduce((acc, v) => acc + v, 0);
  const order = exact.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((x, y) => y.r - x.r || x.i - y.i);
  for (const { i } of order) { if (left <= 0) break; out[i] += 1; left -= 1; }
  return out;
}

/**
 * THE SPLIT: each power's base points plus its push, held at nought or above, brought to one hundred by the largest remainder.
 * @param {readonly number[]} base @param {readonly number[]} push @returns {number[]}
 */
export function splitPoints(base, push) {
  return wholePoints(base.map((v, i) => Math.max(0, v + (push[i] || 0))));
}

/**
 * The powers the editing page lists, A to Z as it prints them: the roster's, a power stamped hidden left out.
 * @param {SupportSettlement} settlement @returns {string[]}
 */
export function listedPowersOf(settlement) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  return orderByName([...new Set(factions.filter((f) => f && /** @type {{ hidden?: unknown }} */ (f).hidden !== true && nameOf(f)).map((f) => /** @type {string} */ (nameOf(f))))], (n) => n);
}

/**
 * A house's base points from its base list, over the listed powers: the base's shares on them, scaled to a hundred; a house that
 * answers to the ruling power at no weight has that power at a hundred.
 * @param {HouseBack[]} baseList @param {string[]} listed @returns {number[]}
 */
export function basePointsFrom(baseList, listed) {
  const shares = listed.map((n) => baseList.filter((b) => b.faction === n).reduce((acc, b) => acc + b.share, 0));
  if (shares.some((v) => v > 0)) return wholePoints(shares);
  const owed = baseList.find((b) => b.basis === 'default');
  return listed.map((n) => (owed && owed.faction === n ? 100 : 0));
}

/**
 * ONE HOUSE'S POINTS (TOWN SECOND 5): the powers the page lists, the base points (the town's own reckoning of the house), the
 * push the house's line carries (nought where it carries none) and the split as it is read now, each in the page's order. Null where the town has no such house.
 * @param {SupportSettlement} settlement @param {string} house the house's raw roster name
 * @returns {{ listed: string[], base: number[], push: number[], split: number[] } | null}
 */
export function houseBackPointsOf(settlement, house) {
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const index = institutions.findIndex((i) => String(i?.name || '') === house);
  if (index < 0) return null;
  const listed = listedPowersOf(settlement);
  // the base is the town's own reckoning of the house, as for a house no maker touched (an old line of names is no base)
  const base = basePointsFrom(houseBaseOf(withoutBacksEdits(settlement)).get(house) || [], listed);
  const pushed = pushOfHouse(settlement, index);
  const push = listed.map((n) => pushed?.get(n.toLowerCase()) || 0);
  // the split as it is read now: base plus push for a pushed house; an old line's equal split, or the base, otherwise
  return { listed, base, push, split: pushed ? splitPoints(base, push) : basePointsFrom(houseBacksOf(settlement).get(house) || [], listed) };
}

/**
 * The push a house's line carries, keyed by the power's name folded to lower case, or null.
 * @param {SupportSettlement} settlement @param {number} index
 */
function pushOfHouse(settlement, index) {
  return housePushesOf(settlement).get(index) || null;
}

/**
 * EVERY HOUSE'S PUSH, read once for the town (TOWN SECOND 5): by the house's index on the roster, each push keyed by the power's
 * name folded to lower case. Empty where no house holds one.
 * @param {SupportSettlement} settlement @returns {Map<number, Map<string, number>>}
 */
export function housePushesOf(settlement) {
  /** @type {Map<number, Map<string, number>>} */
  const out = new Map();
  if (!Array.isArray(settlement?.institutions)) return out;
  const { roster } = powerIndex(settlement);
  for (const edit of walkUserEdits(/** @type {import('../userEdits.js').EditableEntity} */ (settlement))) {
    if (edit.kind !== 'institution' || edit.path !== 'backs' || !edit.record) continue;
    const push = parseBacksPush(editedValueOf(edit.entity, edit.path), (n) => roster.has(n.toLowerCase()));
    if (push) out.set(edit.entityIndex, new Map([...push].map(([n, v]) => [n.toLowerCase(), v])));
  }
  return out;
}

/**
 * @param {SupportSettlement} settlement
 * @param {boolean} withPush false: every maker's push set aside (the base)
 * @param {boolean} [withBase] false: each house's own row, the base of support not laid on it (`houseOwnBacksOf`)
 * @returns {Map<string, HouseBack[]>}
 */
function readBacks(settlement, withPush, withBase = true) {
  /** @type {Map<string, HouseBack[]>} */
  const byHouse = new Map();
  const factions = settlement?.powerStructure?.factions;
  const institutions = settlement?.institutions;
  if (!Array.isArray(factions) || !Array.isArray(institutions)) return byHouse;
  const { roster, ruler, leaderOf, openLeaderOf, archOf } = powerIndex(settlement);
  // THE DM'S WORD, read once through the settlement-level walk of the edit records (the
  // one read of `_userEdits` the observed-shape register banks), keyed by roster index.
  /** @type {Map<number, unknown>} */
  const authoredBacks = new Map();
  for (const edit of walkUserEdits(/** @type {import('../userEdits.js').EditableEntity} */ (settlement))) {
    if (edit.kind === 'institution' && edit.path === 'backs' && edit.record) authoredBacks.set(edit.entityIndex, editedValueOf(edit.entity, edit.path));
  }
  // A maker's list of whom a house backs never holds a power the town keeps hidden; the town's own hidden ties stay as the town
  // made them (TOWN SECOND 4, STEP 6, the chair's ruling of 11:19 UTC on 2026-12-20, 4 (c)): the town's ties, read once without
  // the makers' lists, where a house the maker spoke for is tied to a hidden power
  const hidden = hiddenPowerFolds(settlement);
  const townTies = hidden.size && authoredBacks.size ? readBacks(withoutBacksEdits(settlement), true, withBase) : null;
  const baseRow = withBase ? baseReaderOf(settlement, backingArchetypeOf) : null;
  /** @type {Map<string, HouseBack[]> | null} the base, read once where a house carries a push */
  let base = null;

  for (let index = 0; index < institutions.length; index += 1) {
    const inst = institutions[index];
    const key = String(inst?.name || '');
    if (!key) continue;
    const row = baseRow ? baseRow(backingRowFor(key), inst) : backingRowFor(key); // POWER LAW (unit 5; the chair's ruling of 20:24 UTC on 2026-12-20): the row's nature, the form of rule, the crises standing
    const moved = /** @type {import('../institutions/backingBase.js').BaseRow | null} */ (row)?.moved;
    const weight = row ? row.weight : 1;
    /** @type {HouseBack[]} */
    const list = [];
    /** Land `share` of the house on a named power; a power the roster lacks is refused.
     * @param {string} faction @param {SupportBasisKind} basis @param {string} why @param {number} share */
    const add = (faction, basis, why, share) => {
      const spelled = roster.get(String(faction).toLowerCase());
      if (!spelled) return false;
      const have = list.find((b) => b.faction === spelled);
      if (have) have.share += share; // the first landing keeps its phrase (the larger share lands first)
      else list.push({ faction: spelled, basis, why, share, weight });
      return true;
    };
    /** What the house moved in a crisis (R128), landed after its own shares: a power it backs anyway keeps its own phrase. @param {number} share */
    const addMoved = (share) => {
      const to = moved && (moved.to === 'own' ? nameOf(/** @type {never} */ (powerOfCrisis(factions, moved.crisis))) : openLeaderOf(moved.to));
      if (!moved || !to) return;
      // the tenth every house owes whoever rules is no reason of its own: a house that turned to them says so
      const owes = list.find((b) => b.faction === roster.get(to.toLowerCase()) && b.why === alignedWhy('government') && b.share <= OFFICE_TENTH);
      if (owes) Object.assign(owes, { basis: 'crisis', why: '', share: owes.share + share });
      else add(to, 'crisis', '', share);
    };
    // A MAKER'S PUSH (TOWN SECOND 5) is laid on the house's base; with the pushes set aside the house reads as one no maker touched
    const push = authoredBacks.has(index) ? parseBacksPush(authoredBacks.get(index), (n) => roster.has(n.toLowerCase())) : null;
    if (push && withPush) {
      base = base || houseBaseOf(settlement);
      const baseList = base.get(key) || [];
      const listed = listedPowersOf(settlement);
      const folded = new Map([...push].map(([n, v]) => [n.toLowerCase(), v]));
      const split = splitPoints(basePointsFrom(baseList, listed), listed.map((n) => folded.get(n.toLowerCase()) || 0));
      const tied = baseList.filter((b) => hidden.has(b.faction.toLowerCase()));
      const rest = Math.max(0, 1 - tied.reduce((acc, b) => acc + b.share, 0));
      listed.forEach((n, i) => { if (split[i] > 0) list.push({ faction: n, basis: 'authored', why: AUTHORED_BASIS, share: (split[i] / 100) * rest, weight }); });
      for (const b of tied) list.push({ ...b });
      list.sort((x, y) => y.share - x.share || BASIS_RANK[x.basis] - BASIS_RANK[y.basis]);
      byHouse.set(key, list);
      continue;
    }
    // THE DM'S WORD REPLACES EVERY DERIVED REASON, an empty word included: a house the DM
    // cleared stands behind nobody. The weight splits equally.
    if (authoredBacks.has(index) && !push) {
      const names = parseBacksValue(authoredBacks.get(index)).filter((n) => roster.has(n.toLowerCase()) && !hidden.has(n.toLowerCase()));
      for (const n of names) add(n, 'authored', AUTHORED_BASIS, 1 / names.length);
      for (const b of (townTies && townTies.get(key)) || []) if (hidden.has(b.faction.toLowerCase()) && !list.some((x) => x.faction === b.faction)) list.push({ ...b });
      byHouse.set(key, list);
      continue;
    }
    // THE EXACT MARK: factionSource names the power that raised the house, which takes it whole.
    if (inst.factionSource && add(String(inst.factionSource), 'founded', FOUNDED_BASIS, 1 - (moved?.part || 0))) {
      if (moved) addMoved(moved.part);
      list.sort((x, y) => y.share - x.share);
      byHouse.set(key, list);
      continue;
    }
    if (row) {
      // THE CATALOGUE: each share lands on its archetype's leader; a lapsed share goes to
      // the row's fallback, or nowhere.
      let lapsed = 0;
      const shares = Object.entries(row.shares).sort((x, y) => y[1] - x[1]);
      for (const [arch, share] of shares) {
        const target = leaderOf(arch);
        if (target) add(target, 'aligned', alignedWhy(arch), share);
        else lapsed += share;
      }
      if (lapsed > 0 && row.fallback) {
        const target = leaderOf(row.fallback);
        if (target) add(target, 'aligned', alignedWhy(row.fallback), lapsed);
      }
      if (moved) addMoved(moved.share);
    } else {
      // A house the catalogue does not place (custom content, a stranger): the economy tag's
      // category alignment, whole, as before.
      const backer = institutionBackingFactionName(inst, settlement);
      if (backer) add(backer, 'aligned', alignedWhy(archOf(backer)), 1);
    }
    // THE DEFAULT: nothing landed, so the house answers to the seat at no weight. COHERENCE-POWERS-7 (cold list
    // REVIEW-W2A-3 #636): never a criminal house (corruption.js's one detector) — with no criminal power to land on it
    // works outside the seat's law, not under it (a criminal ruler takes its houses above, as its kind's leader).
    if (list.length === 0 && ruler && !isCriminalInstitution(inst)) list.push({ faction: ruler, basis: 'default', why: DEFAULT_BASIS, share: 0, weight });
    list.sort((x, y) => y.share - x.share || BASIS_RANK[x.basis] - BASIS_RANK[y.basis]);
    byHouse.set(key, list);
  }
  return byHouse;
}

/**
 * THE POWERS THE TOWN KEEPS HIDDEN, as a backs line's names are read (TOWN SECOND 4, STEP 6; the chair's ruling of 11:19 UTC on
 * 2026-12-20, point 4): each row stamped `hidden: true`, its name folded to lower case, and again with '_' read as ' '. Empty where
 * the town hides none (a shared copy, whose hidden rows are not sent). A maker's list of whom a house backs never holds a power
 * the town keeps hidden; the town's own hidden ties stay as the town made them.
 * @param {SupportSettlement} settlement @returns {Set<string>}
 */
export function hiddenPowerFolds(settlement) {
  /** @type {Set<string>} */
  const out = new Set();
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  for (const f of factions) {
    if (!f || /** @type {any} */ (f).hidden !== true) continue;
    const name = nameOf(f);
    if (name) { out.add(name.toLowerCase()); out.add(name.toLowerCase().replaceAll('_', ' ')); }
  }
  return out;
}

/**
 * Whether a backs line names a power the town keeps hidden, in any letter case or spelt form the reading accepts: the one test
 * every write of a house's `backs` line passes (the door's `set-backs`; the old inline editors' write, InstitutionsTab.jsx).
 * @param {SupportSettlement} settlement @param {unknown} value @returns {boolean}
 */
export function backsLineHoldsHidden(settlement, value) {
  const hidden = hiddenPowerFolds(settlement);
  if (!hidden.size) return false;
  return backsNamesOf(value).some((n) => hidden.has(n.toLowerCase()) || hidden.has(n.toLowerCase().replaceAll('_', ' ')));
}

/** The record with each house's `backs` edit left out (the town's own ties, read beside a maker's list). @param {any} settlement */
function withoutBacksEdits(settlement) {
  return { ...settlement, institutions: settlement.institutions.map((/** @type {any} */ inst) => {
    if (!inst || typeof inst !== 'object' || !inst._userEdits || !('backs' in inst._userEdits)) return inst;
    const { backs: _gone, ...rest } = inst._userEdits;
    const { _userEdits: _all, ...bare } = inst;
    return Object.keys(rest).length ? { ...bare, _userEdits: rest } : bare;
  }) };
}

/**
 * THE POWERS EACH HOUSE STANDS BEHIND, AS THE PAGE PRINTS THEM (BAR6-POWERS, LAW 10f-backs, the audit's C102099; the brief
 * BAR6's fact (d), a reading at print, NARROWED by the chair's ruling of 2026-11-16 to the fault it counted): `houseBacksOf`
 * with ONE reading more, THE RULER'S OWN SEAT DOES NOT BACK THE RULER'S HIGH RIVAL. The seat's house (`seatHouseName`, the
 * Government shelf's first) lands its catalogue shares on the ruler AND on the leader of each other archetype its row
 * names, so the page printed "Backs · Craft Guilds · Grand Guild Consortium" beside the two powers' HIGH quarrel (28 towns
 * of the census's 720 at 600b7683a). Here a power the ruler is in high conflict with (`powerStructure.conflicts`, the
 * quarrel the page prints) leaves the seat's list, its share to the ruler's own landing. A second power with NO such quarrel
 * stays (a hall partly in another's pocket is true, and the line's interest); the DM's word and a founding mark stand.
 * Since the base of support (POWER LAW, the chair's ruling of 2026-12-21) the same reading holds for EVERY Government-shelf
 * house, as the law names the seat: in a crisis a government house's line shows the ruler alone; its lean stays in the
 * arithmetic.
 * ⛔ PRINT ONLY. `houseBacksOf` stays the birth's arithmetic, and `houseOwnBacksOf` the cast's: `generators/people/castPowers.js`
 * (the memberships) and `generators/power/rulerKin.js` deal the cast from the houses' own rows, so a change there re-draws
 * people and ties (measured on the wide read's 150: 50 towns moved). The page's readers read this one.
 * @param {SupportSettlement} settlement
 * @returns {Map<string, HouseBack[]>}
 */
export function houseBacksShownOf(settlement) {
  const byHouse = houseBacksOf(settlement);
  const institutions = settlement?.institutions;
  const ruler = Array.isArray(settlement?.powerStructure?.factions) ? powerIndex(settlement).ruler : null;
  if (!ruler || !Array.isArray(institutions)) return byHouse;
  const seat = seatHouseName(institutions);
  const conflicts = /** @type {{ powerStructure?: { conflicts?: unknown } }} */ (settlement).powerStructure?.conflicts;
  const rivals = new Set((Array.isArray(conflicts) ? conflicts : [])
    .filter((c) => !!c && String(c.intensity).toLowerCase() === 'high' && Array.isArray(c.parties) && c.parties.includes(ruler))
    .flatMap((c) => c.parties.filter((/** @type {unknown} */ p) => p !== ruler)));
  if (!rivals.size) return byHouse;
  // POWER LAW (the chair's ruling of 2026-12-21, in the law's own words): the law calls a house the ruler's own seat when its
  // shelf is Government, so the guard reads every Government-shelf house beside the seat's own (under a crisis the base leans
  // a government house toward the kinds the crisis raises; the lean stays in the arithmetic, the printed line shows the ruler)
  for (const inst of institutions) {
    const key = String(inst?.name || '');
    if (!key || (key !== seat && familyOfInstitution(inst)?.shelf !== 'Government')) continue;
    const list = byHouse.get(key);
    const own = list ? list.find((b) => b.faction === ruler) : undefined;
    if (!list || !own || list.some((b) => b.basis === 'authored' || b.basis === 'founded')) continue;
    const refused = list.filter((b) => rivals.has(b.faction));
    if (!refused.length) continue;
    const moved = refused.reduce((sum, b) => sum + b.share, 0);
    byHouse.set(key, list.filter((b) => !rivals.has(b.faction)).map((b) => (b === own ? { ...b, share: b.share + moved } : b)));
  }
  return byHouse;
}

/**
 * The seat's own house on a roster: the highest-weight Government-shelf house (the crier
 * excluded), else the first hall or palace — the roster read people/representatives.js ::
 * seatHouseOf makes, repeated here on the registry alone so this domain module imports no
 * generator. Null where no house carries the seat (the minted seat's case).
 * @param {SupportInstitution[]} institutions
 * @returns {string | null}
 */
export function seatHouseName(institutions) {
  let government = null;
  let hall = null;
  for (const inst of institutions) {
    if (!inst || isFabricInstitution(inst)) continue;
    const face = faceOfInstitution(inst);
    const family = familyOfInstitution(inst);
    if (face === FACE_SEAT) { if (!hall) hall = String(inst.name || ''); continue; }
    if (!face || !family || family.shelf !== 'Government' || family.key === 'Town crier') continue;
    const weight = backingRowFor(inst.name)?.weight ?? 1;
    if (!government || weight > government.weight) government = { name: String(inst.name || ''), weight };
  }
  return government ? government.name : hall;
}

/**
 * THE KINDS A RULER CLAIMS (COHERENCE-POWERS, rule A; the chair's ruling of 2026-11-11 on the owner's
 * word "they come from an institution, and are elevated yet still tied to an institution"): a ruler
 * of one of these kinds is that kind's first claimant in the deal below, beside any power of its kind.
 * A criminal ruler is not (the veil: its houses are hidden). The raw landing (`houseBacksOf`) is
 * unchanged: a ruler still takes its own kind's share whole only where no other power of it is seated.
 */
export const RULER_KINDS = /** @type {readonly string[]} */ (Object.freeze([A.RELIGIOUS, A.MILITARY, A.MERCHANT, A.ARCANE, A.NOBLE, A.CRAFT]));

/**
 * THE SNAKE DEAL FOR A DOUBLED NICHE (the people car, PEOPLE-1 CAST, 2026-11-07; the chair's
 * ruling R-P3 in docs/chair/2026-11-07/PEOPLE-RULINGS-2026-11-07.md §1). The arithmetic above
 * lands a share on the LEADING power of its archetype, so a doubled archetype's second claimant
 * (the density law's `doubledNiches` at city and metropolis, or any roster that seats two
 * powers of one archetype) backs nothing — PEOPLE-0 measured 264 of 313 zero-face powers in
 * cities and 307 of 381 in metropolises as the second of their archetype. The ruling: the houses
 * whose LARGEST share is the archetype are dealt between the claimants (`dealtTo`), the heaviest to
 * the higher figure, the others by name, not in turn: a house taken out moved every lighter one
 * over, and its people stayed behind (COHERENCE, 2026-12-24). The whole landing the leader
 * held for that house moves to the dealt claimant: no share is counted twice, a house lands on
 * exactly one claimant, and every other landing (a founded mark, the DM's word, a fallback
 * share on another archetype) is untouched. Borrowing is refused by construction: a claimant
 * with no dealt house keeps nothing.
 *
 * Pure: reads the settlement's powers and the per-house map `houseBacksOf` built, returns a NEW
 * map with new list objects for the houses it moved (the input is never mutated), no draw.
 * THE RULER IS A CLAIMANT OF THE GOVERNMENT ARCHETYPE: the government share lands on the seat
 * by rule, so a second government-archetype power (a People's Council, a Quarantine Council,
 * the stress-born civic blocs — measured 49 of the 1,000's zero-face powers) is the second
 * claimant of a doubled niche with the ruler first, and the government houses are dealt
 * between them — except the SEAT'S OWN HOUSE, which is the ruler's whatever the deal says
 * (floor 1: the governing power's first is the seat's face). For every other archetype the
 * ruler is not a claimant: it competes for its own kind only when no other power of it is
 * seated, which is not a doubling.
 *
 * @param {SupportSettlement} settlement
 * @param {Map<string, HouseBack[]>} byHouse the map `houseBacksOf` built for this settlement
 * @returns {Map<string, HouseBack[]>}
 */

export function dealDoubledNiches(settlement, byHouse) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  const rulerEntry = governingFactionOf(settlement);
  const ruler = nameOf(rulerEntry) || null;
  /** @type {Map<string, Array<{ name: string, born: string, power: number, at: number }>>} archetype -> the claimants */
  const claimantsByArch = new Map();
  factions.forEach((f, at) => {
    const name = nameOf(f);
    if (!name) return;
    // the ruler claims the government archetype (its share lands on the seat by rule) and its OWN KIND
    // (COHERENCE-POWERS, rule A), first in both; a criminal ruler claims no kind (the veil)
    const own = backingArchetypeOf(f);
    const archs = name === ruler ? [A.GOVERNMENT, ...(RULER_KINDS.includes(own) ? [own] : [])] : [own];
    for (const arch of archs) {
      const list = claimantsByArch.get(arch) || [];
      if (!list.some((c) => c.name === name)) list.push({ name, born: String(/** @type {any} */ (f).formerNames?.[0] ?? name), power: name === ruler ? Infinity : (Number(f.power) || 0), at });
      claimantsByArch.set(arch, list);
    }
  });
  const seatHouse = seatHouseName(institutions);
  /** @type {Map<string, HouseBack[]>} */
  const out = new Map(byHouse);
  for (const [arch, claimants] of claimantsByArch) {
    if (claimants.length < 2) continue;
    claimants.sort((x, y) => (y.power - x.power) || (x.at - y.at));
    // the claimant the arithmetic above landed the archetype on: the ruler for the government; for
    // any other archetype its strongest non-ruling power (powerIndex), even where the ruler deals first
    const leader = arch === A.GOVERNMENT ? claimants[0].name : (claimants.find((c) => c.name !== ruler) || claimants[0]).name;
    // the houses whose largest share is this archetype and whose landing sits on the leader
    /** @type {Array<{ key: string, weight: number, at: number, list: HouseBack[], landing: HouseBack }>} */
    const dealt = [];
    institutions.forEach((inst, at) => {
      const key = String(inst?.name || '');
      const row = key ? backingRowFor(key) : null;
      if (!row || key === seatHouse) return;
      const largest = Object.entries(row.shares).sort((x, y) => y[1] - x[1])[0];
      if (!largest || largest[0] !== arch) return;
      const list = out.get(key);
      const landing = list?.find((b) => b.faction === leader && b.basis === 'aligned');
      if (!landing) return;
      // `landing` was found IN `list`, so `list` is present here (the guard above).
      dealt.push({ key, weight: row.weight, at, list: /** @type {HouseBack[]} */ (list), landing });
    });
    dealt.sort((x, y) => (y.weight - x.weight) || (x.at - y.at));
    const goes = dealtTo(dealt.map((house) => house.key), claimants.map((c) => c.born));
    dealt.forEach((house, i) => {
      const to = claimants[goes[i]].name;
      if (to === leader) return;
      // a house the ruler already holds a share of (the seat's government share beside the kind's) merges
      // the dealt share into that one landing, the larger keeping its phrase, as `houseBacksOf` merges
      const held = house.list.find((b) => b !== house.landing && b.faction === to);
      out.set(house.key, held
        ? house.list.filter((b) => b !== house.landing).map((b) => (b === held ? { ...(held.share >= house.landing.share ? b : { ...house.landing, faction: to }), share: b.share + house.landing.share } : b))
          .sort((x, y) => y.share - x.share)
        : house.list.map((b) => (b === house.landing ? { ...b, faction: to } : b)));
    });
  }
  return out;
}

/**
 * @typedef {Object} LedgerRow
 * @property {string} faction
 * @property {string} archetype
 * @property {boolean} governing
 * @property {number} generated   The generated power figure, a percentage of the roster.
 * @property {number} backed      Weight landed on this power by the houses (share × weight, summed).
 * @property {number} implied     `backed` as a percentage of all landed weight.
 */
/**
 * @typedef {Object} BackingLedger
 * @property {LedgerRow[]} rows
 * @property {number} distance    Half the summed absolute gap between implied and generated, 0 to 100.
 * @property {number | null} rank The rank agreement of the two orderings (Spearman), null under three powers.
 * @property {number} houses      Houses read.
 * @property {number} weighed     Their summed weight.
 * @property {number} lapsed      The part of that weight that found no power to land on.
 */

/** @param {number[]} xs @returns {number[]} average ranks, ties shared */
function ranksOf(xs) {
  const order = xs.map((v, i) => ({ v, i })).sort((p, q) => p.v - q.v);
  const out = new Array(xs.length).fill(0);
  let i = 0;
  while (i < order.length) {
    let j = i;
    while (j + 1 < order.length && order[j + 1].v === order[i].v) j += 1;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k += 1) out[order[k].i] = avg;
    i = j + 1;
  }
  return out;
}

/** @param {number[]} xs @param {number[]} ys @returns {number | null} */
function spearman(xs, ys) {
  const n = xs.length;
  if (n < 3) return null;
  const rx = ranksOf(xs), ry = ranksOf(ys);
  const mx = rx.reduce((acc, v) => acc + v, 0) / n, my = ry.reduce((acc, v) => acc + v, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i += 1) {
    const ex = rx[i] - mx, ey = ry[i] - my;
    num += ex * ey; dx += ex * ex; dy += ey * ey;
  }
  return dx > 0 && dy > 0 ? num / Math.sqrt(dx * dy) : null;
}

/**
 * THE BALANCE LEDGER (X-45): what the catalogue implies for each power against what
 * generation decided, so the owner can read how far the two sit before deciding whether the
 * catalogue feeds the power figures. Pure; reads `houseBacksOf` and the roster, nothing else.
 * @param {SupportSettlement} settlement
 * @returns {BackingLedger}
 */
export function backingLedger(settlement) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const { ruler, archOf } = powerIndex(settlement);
  /** @type {Map<string, number>} */
  const backed = new Map();
  let houses = 0, weighed = 0, lapsed = 0;
  for (const list of houseBacksOf(settlement).values()) {
    houses += 1;
    const weight = list[0]?.weight ?? 0;
    let spent = 0;
    for (const b of list) {
      spent += b.share;
      backed.set(b.faction, (backed.get(b.faction) || 0) + b.share * weight);
    }
    weighed += weight;
    lapsed += Math.max(0, 1 - spent) * weight;
  }
  const total = [...backed.values()].reduce((acc, v) => acc + v, 0);
  /** @type {LedgerRow[]} */
  const rows = [];
  for (const f of factions) {
    const name = nameOf(f);
    if (!name || rows.some((r) => r.faction === name)) continue;
    const landed = backed.get(name) || 0;
    rows.push({
      // the seat is read as the government whatever its own tag, since that is the share it takes
      faction: name, archetype: name === ruler ? A.GOVERNMENT : archOf(name), governing: name === ruler,
      generated: Number(f.power) || 0, backed: landed, implied: total > 0 ? (landed / total) * 100 : 0,
    });
  }
  const distance = rows.reduce((acc, r) => acc + Math.abs(r.implied - r.generated), 0) / 2;
  return { rows, distance, rank: spearman(rows.map((r) => r.generated), rows.map((r) => r.implied)), houses, weighed, lapsed };
}


/** The share of its backing that a house of every trade owes whoever governs. */
const OFFICE_SHARE = 0.1;
/** The same with a hair over it, for the comparison. */
const OFFICE_TENTH = OFFICE_SHARE + 1e-9;

/**
 * Map each power faction (by display name) to the institutions that stand behind it. Returns
 * a Map keyed by the faction display name; each value is an ordered list of SupportEdge, the
 * DM's word first, then the exact mark, then the broad signal, then the default, each in the
 * settlement's own institution order (deterministic). A house appears under EVERY power it
 * backs (X-45: "where appropriate an institution may back multiple powers"); the per-house
 * truth is `houseBacksOnPageOf`, so this web and the Institutions card can never disagree.
 *
 * @param {SupportSettlement} settlement
 * @returns {Map<string, SupportEdge[]>}
 */
export function deriveFactionSupport(settlement) {
  /** @type {Map<string, SupportEdge[]>} */
  const byFaction = new Map();
  const factions = settlement?.powerStructure?.factions;
  const institutions = settlement?.institutions;
  if (!Array.isArray(factions) || !Array.isArray(institutions)) return byFaction;

  // Seed a bucket for every faction (by display name).
  for (const f of factions) {
    const key = nameOf(f);
    if (key && !byFaction.has(key)) byFaction.set(key, []);
  }
  const listed = houseBacksOnPageOf(settlement);
  for (const inst of institutions) {
    const name = String(inst?.name || '');
    for (const back of listed.get(name) || []) {
      const bucket = byFaction.get(back.faction);
      if (bucket) bucket.push({ institution: inst, name, basis: back.basis, why: back.why });
    }
  }
  for (const bucket of byFaction.values()) {
    bucket.sort((a, b) => BASIS_RANK[a.basis] - BASIS_RANK[b.basis]); // stable: roster order within a rank
  }
  return byFaction;
}

/**
 * THE NAMES ALONE (X-40, the owner 2026-11-01: on an institution "mention which power(s) they
 * support. A simple line underneath that just lists who they contribute to"): for each house
 * (by its raw roster name) the display names of the powers it stands behind, strongest reason
 * first. Read off `houseBacksOf`, the one per-house truth the Power tab's web is built from.
 * A house that backs no power is absent (the card reads `houseBacksOf` itself, where a list
 * the DM cleared is present and empty).
 * @param {SupportSettlement} settlement
 * @returns {Map<string, string[]>}
 */
export function institutionBackers(settlement) {
  /** @type {Map<string, string[]>} */
  const byInstitution = new Map();
  for (const [name, list] of houseBacksOnPageOf(settlement)) {
    if (list.length) byInstitution.set(name, list.map((b) => b.faction));
  }
  return byInstitution;
}

/**
 * ONE READING FOR THE TWO LISTS (SLIPS POWER, 2026-12-25): the powers each house is printed behind, in the house's own order. The Institutions page and
 * the book print this list; the Power page's own (`deriveFactionSupport`) is the same one turned round, so neither can hold a pair that the other
 * lacks. A house its maker emptied keeps its empty list.
 * @param {SupportSettlement} settlement @returns {Map<string, HouseBack[]>}
 */
export function houseBacksOnPageOf(settlement) {
  if (!Array.isArray(settlement?.powerStructure?.factions) || !Array.isArray(settlement?.institutions)) return new Map();
  const seated = governingFactionOf(/** @type {any} */ (settlement));
  const oweOfficeOnly = markIsThePower(/** @type {any} */ (settlement).powerStructure) && /** @type {any} */ (settlement).powerStructure.seat.kind !== 'government' ? alignedWhy('government') : null;
  const backs = houseBacksShownOf(settlement); // BAR6-POWERS (10f-backs): the page's reading
  // in a place born before the law of the governments a crisis leans a part of every house's backing toward the powers it raises
  // (`CRISIS_LEANS`): that part alone puts no house behind them (an almshouse is not the Military's because the city is besieged), and the
  // town read without its crises says who stands there. Under that law a house that moved chose to (R128), and stands on the list.
  const { stress } = /** @type {{ stress?: unknown }} */ (settlement);
  const calm = (Array.isArray(stress) ? stress.length : stress) && !baseContextOf(settlement, backingArchetypeOf).moves ? houseBacksShownOf(/** @type {SupportSettlement} */ ({ ...settlement, stress: null })) : backs;
  /** Does this back put the house on the power's list? @param {HouseBack} back */
  const counts = (back) => {
    // a share at nought backs nobody (the powers chair's ruling of 2026-12-21): the list and its count read only backs above
    // nought; a house nothing landed on still answers to the seat (the default, at no weight)
    if (!(back.share > 0) && back.basis !== 'default') return false;
    // the tenth that every house owes whoever governs is the office's, and stood behind the old council's own row; it puts no house
    // behind the power in the seat (the Mages' guild is not the Merchants' because the Merchants rule). No share moves.
    return !(oweOfficeOnly && back.why === oweOfficeOnly && back.share <= OFFICE_TENTH && nameOf(seated) === back.faction);
  };
  /** @type {Map<string, HouseBack[]>} */ const listed = new Map();
  // what a crisis moved of a house puts it on another power's list only where no power has more of it; and an institution of the seat or of the faith is
  // never told as a crisis power's own, however much of it moved (a palisade is not the grain holders', nor the parish church the newcomers'). No share moves
  const OF_SEAT_OR_FAITH = /^(?:government|civic|religio(?:us|n))$/i;
  const ofSeatOrFaith = (/** @type {any[]} */ (settlement.institutions)).filter((inst) => OF_SEAT_OR_FAITH.test(String(inst?.category ?? inst?.priorityCategory ?? '')));
  const { walls } = partitionDefenseInstitutions(settlement.institutions);
  const heldBy = new Set([...ofSeatOrFaith, ...walls].map((inst) => String(inst?.name || '')));
  // the seat's own houses and the faith's by the catalogue too: a palace is the seat's, whatever list it stands in
  const ofTheirs = (/** @type {string} */ name) => heldBy.has(name) || ['government', 'religious'].includes(Object.entries(backingRowFor(name)?.shares ?? {}).sort((x, y) => y[1] - x[1])[0]?.[0] ?? '');
  // a power that a crisis raised is known by every name it has borne, so a new name moves no house
  const raised = new Set(/** @type {any[]} */ (settlement.powerStructure?.factions ?? []).filter((f) => [nameOf(f), ...(Array.isArray(f?.formerNames) ? f.formerNames : [])].some((n) => raisedByCrisis(n))).map((f) => nameOf(f)));
  const led = (/** @type {string} */ name, /** @type {HouseBack} */ back, /** @type {HouseBack[]} */ all) => back.basis !== 'crisis' || (all.every((b) => b.share <= back.share) && !(ofTheirs(name) && raised.has(back.faction)));
  for (const name of backs.keys()) {
    const standing = (calm.get(name) || []).filter((back, _i, all) => counts(back) && led(name, back, all));
    const kept = calm === backs ? standing : (backs.get(name) || []).filter((back) => counts(back) && standing.some((b) => b.faction === back.faction));
    // a house the crises lean wholly away stands behind nobody; one the crisis alone leaned anywhere answers to whoever it does without it
    const onlyOwed = !kept.length && standing.every((b) => b.basis === 'default');
    listed.set(name, onlyOwed ? standing : kept);
  }
  return listed;
}

/** What a power of the crafts is named by, where no verdict is stored. */
export const CRAFT_SAID = /artisan|craft|maker/i;
/**
 * A power's kind as the Power page says it: a power of the crafts is a Craft and never a Merchant (row 1080), by its name, and, on the
 * maker's own page alone, by the row's stored verdict.
 * @param {string} name as printed @param {string} chip the archetype the page reads @param {SupportFaction | null} [row] the row, on the maker's own page
 * @returns {string}
 */
export const kindOnPageOf = (name, chip, row = null) => (chip === 'merchant' && (CRAFT_SAID.test(name) || (!!row && backingArchetypeOf(row) === 'craft')) ? 'craft' : chip);

/**
 * Which claimant each house of a doubled niche goes to: the heaviest to the first, every other to the one its own name falls to, so that a
 * house that comes or goes moves no other. A claimant that would have none takes the house that leans to it most from one that has more.
 * @param {string[]} houses the heaviest first @param {string[]} claimants by the names the forge gave them, the first claimant first
 * @returns {number[]} a claimant's place for each house
 */
export function dealtTo(houses, claimants) {
  const lean = (/** @type {number} */ house, /** @type {number} */ claimant) => fnv1a32(`${houses[house]}|${claimants[claimant]}`);
  const places = claimants.map((_c, claimant) => claimant);
  const to = houses.map((_h, house) => (house === 0 ? 0 : places.reduce((best, claimant) => (lean(house, claimant) > lean(house, best) ? claimant : best), 0)));
  for (const claimant of places.slice(1)) {
    if (to.includes(claimant)) continue;
    const spare = houses.map((_h, house) => house).filter((house) => house > 0 && to.filter((c) => c === to[house]).length > 1);
    if (spare.length) to[spare.reduce((best, house) => (lean(house, claimant) > lean(best, claimant) ? house : best))] = claimant;
  }
  return to;
}

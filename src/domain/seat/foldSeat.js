/**
 * domain/seat/foldSeat.js: A PLACE SAVED WHILE ITS GOVERNMENT STOOD ON THE LIST OF POWERS COMES IN FOLDED. The council's row goes, its
 * figure joins the power that holds the seat, and the government stands beside it with the name it was born with (`governmentRecord.js`).
 *
 * `foldSeat(settlement)` is pure and gives a NEW settlement; one that already carries a `seat`, or that has no marked row, is handed
 * back as it is, the same object. Nothing is rolled and no sentence is rewritten: only KEYS by name follow (`rekey`, below).
 *
 * WHO HOLDS THE SEAT is read once, before anything moves, by the one reader of an old record (`holderOfSeat.js :: holderOf`, the
 * owner's audience). Where no power holds it the office held itself: the Elders in a thorp, a hamlet or a village, the Officials in a
 * town or larger. A criminal office that no power holds is Organized Crime's, so that no veil is ever lifted by the fold.
 *
 * A CRISIS'S COUNCIL (War Council, Quarantine Council) and an occupier's authority stood on the list as powers. The first is the
 * crisis's government over the same power (`seat.crisis`); the second makes the Occupiers the power in the seat, with the town's own
 * power and government kept beneath (`seat.standing`), as at a birth under the grid.
 *
 * What a figure is reckoned from is kept on `seat.born` (`weighedRows`, `weighedRecord`): the opening of a saved place moves none.
 *
 * @guarded-by tests/domain/seat/foldSeat.test.js
 * @guarded-by tests/domain/seat/savedTownKeepsItsFigures.test.js
 */

import { CRISIS_GOVERNMENTS, boxOfOldName, folkBoxFor, governmentOfBox, governmentOfCrisis, gridBandOf, gridPowerOf, boxFor } from '../../data/governmentGrid.js';
import { basePowerWordsOf } from '../../data/basePowerNames.js';
import { FACTION_ARCHETYPES as A } from '../factionArchetypes.js';
import { powerKindOf } from '../facts/powerKind.js';
import { rulerKindOfLabel } from '../facts/rulerKindLabel.js';
import { ruledByBodyOfLabel } from '../facts/rulingBody.js';
import { officeKeysOfForm } from '../facts/officeForms.js';
import { BACKS_PATH, rekeyBacksLine } from '../userEditLines.js';
import { rekeyUserEdit } from '../userEdits.js';
import { rekeyCastEditsOfKind } from '../factionRename.js';
import { formVerdicts } from './formVerdicts.js';
import { holderOf } from './holderOfSeat.js';
import { isVeiledRow, ownKindOf } from './seatTable.js';
import { bornFiguresOf, bornRowOf, layGovernment } from './governmentRecord.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./governmentRecord.js').Government} Government */
/** @typedef {import('./governmentRecord.js').SeatDecision} SeatDecision */
/** @typedef {import('./governmentRecord.js').BornRow} BornRow */

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {any[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} row @returns {string} */
const nameOf = (row) => (isRec(row) ? String(row.faction || row.name || '').trim() : '');
/** @param {unknown} v @returns {number} */
const figure = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

export const OCCUPIERS = 'The Occupiers';

/** The plain name of a power of the grid at a size. @param {string | null} power @param {unknown} tier @returns {string} */
export function plainPowerName(power, tier) {
  const band = gridBandOf(tier);
  if (power === 'nobility') return band === 'small' ? 'Manor' : band === 'town' ? 'Gentry' : 'Nobility';
  if (power === 'occupiers') return OCCUPIERS;
  if (power === 'crime') return 'Organized Crime';
  if (power && power !== 'folk') return /** @type {Record<string, string>} */ ({ merchants: 'Merchants', religion: 'Religion', military: 'Military', mages: 'Arcane', artisans: 'Artisans' })[power] || 'Officials';
  return band === 'small' ? 'Elders' : 'Officials';
}

/** A record copied whole, an alias kept an alias (the crisis stands under two keys). @template T @param {T} value @param {Map<object, any>} [seen] @returns {T} */
function copied(value, seen = new Map()) {
  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  /** @type {any} */
  const next = Array.isArray(value) ? [] : {};
  seen.set(value, next);
  if (Array.isArray(value)) for (const each of value) next.push(copied(each, seen));
  else for (const key of Object.keys(value)) next[key] = copied(/** @type {Rec} */ (value)[key], seen);
  return next;
}

/** The four governing words of a government: those its row stored at a maker's rename, else those its name tells. @param {Rec} row @param {string} name @returns {Government['verdicts']} */
function verdictsOf(row, name) {
  const kind = /** @type {Rec} */ (powerKindOf(row) || {});
  return /** @type {Government['verdicts']} */ ({
    ruler: 'ruler' in kind ? kind.ruler : rulerKindOfLabel(name),
    body: 'body' in kind ? kind.body : ruledByBodyOfLabel(name),
    office: 'office' in kind ? kind.office : officeKeysOfForm(name),
    form: 'form' in kind ? kind.form : formVerdicts(name, name),
  });
}

/**
 * The government an old name tells. Its title is null: the ruler's own card says what they were called, and no box was rolled.
 * @param {Rec} row the row it stood as @param {string} name @param {unknown} tier @returns {Government}
 */
function oldGovernment(row, name, tier) {
  const told = boxOfOldName(name, { tier });
  return {
    way: told?.way ?? null, box: told?.box?.name === name ? told.box.key : null, name, title: null,
    desc: typeof row.desc === 'string' ? row.desc : null, modifier: typeof row.modifier === 'string' ? row.modifier : null,
    modifiers: listOf(row.modifiers).map(String), verdicts: verdictsOf(row, name),
  };
}

/** Is this row the occupier's authority over the place? @param {Rec} row */
const isAuthority = (row) => boxOfOldName(nameOf(row))?.power === 'occupiers' || powerKindOf(row)?.occupier === true
  || String(row.category || '').toLowerCase() === A.OCCUPATION || nameOf(row) === OCCUPIERS;

/** The types of the crises that stand on a record. @param {Rec} s @returns {string[]} */
function crisisTypesOf(s) {
  const entries = [s.stress, s.stressors].flatMap((held) => (Array.isArray(held) ? held : [held])).filter(isRec);
  return entries.map((entry) => String(entry.type || entry.key || entry.id || ''));
}

/** The rank a line sorts by: first, second, third, then unranked. @param {any} m */
const rankKey = (m) => (Number.isInteger(m?.rank) ? m.rank : Number.MAX_SAFE_INTEGER);

/**
 * ONE PERSON, ONE LINE IN A POWER. The people of the rows that went belong to the power that took them; a person in both keeps the
 * better rank. The first of the government stays the first, and those of the power stand after: a power has one first, one second and
 * one third.
 * @param {Rec} s @param {Map<string, string>} names the old name of each row that went, and the power it went into
 */
function mergeMemberships(s, names) {
  const cards = listOf(s.npcs).filter(isRec);
  const veiled = new Map(listOf(s.powerStructure?.factions).map((row) => [nameOf(row), isVeiledRow(row)]));
  /** @type {Map<string, Array<{ line: Rec, order: number, at: number }>>} */
  const ranked = new Map();
  cards.forEach((card, at) => {
    if (!Array.isArray(card.memberships) || !card.memberships.some((m) => isRec(m) && names.has(m.power))) return;
    /** @type {Rec[]} */
    const lines = [];
    for (const m of card.memberships) {
      const power = isRec(m) ? names.get(m.power) ?? m.power : null;
      const line = power === null || power === m.power ? m : { ...m, power, ...('veiled' in m ? { veiled: veiled.get(power) ?? true } : {}) };
      const held = lines.findIndex((each) => isRec(each) && isRec(line) && each.power === line.power);
      if (held < 0) lines.push(line);
      else if (rankKey(line) < rankKey(lines[held])) lines[held] = line;
    }
    // whose rank a line carries: the government's people before the power's own, a crisis's council last
    const order = (/** @type {string} */ power) => [...names].findIndex(([from, to]) => to === power && card.memberships.some((/** @type {any} */ m) => isRec(m) && m.power === from));
    for (const line of lines) if (isRec(line) && Number.isInteger(line.rank)) {
      const first = order(line.power);
      const list = ranked.get(line.power) || [];
      ranked.set(line.power, [...list, { line, order: first === 0 ? 0 : first < 0 ? 1 : 1 + first, at }]);
    }
    card.memberships = lines;
  });
  for (const power of new Set(names.values())) {
    const list = [...(ranked.get(power) || [])];
    const held = new Set(list.map((each) => each.line));
    cards.forEach((card, at) => { for (const line of listOf(card.memberships)) if (isRec(line) && line.power === power && Number.isInteger(line.rank) && !held.has(line)) list.push({ line, order: 1, at }); });
    list.sort((a, b) => rankKey(a.line) - rankKey(b.line) || a.order - b.order || a.at - b.at);
    list.forEach((each, i) => { each.line.rank = i < 3 ? i + 1 : null; });
  }
}

/**
 * EVERY KEY BY NAME FOLLOWS. The fields that hold a power's exact name; a sentence that names the government stays as it was born, and
 * a house that bears the same name ("Merchant oligarchy") is a house.
 * @param {Rec} s @param {Map<string, string>} names
 * @returns {{ town: Rec[], powers: Rec[] }} the quarrels of a power with itself, which go, as they were born
 */
function rekey(s, names) {
  /** @param {any} holder @param {string} key */
  const one = (holder, key) => { if (isRec(holder) && names.has(holder[key])) holder[key] = names.get(holder[key]); };
  /** @param {any} holder @param {string} key @returns {boolean} whether the list still says something: not one name against itself */
  const list = (holder, key) => {
    if (!isRec(holder) || !Array.isArray(holder[key]) || !holder[key].some((name) => names.has(name))) return true;
    const many = holder[key].length > 1;
    holder[key] = [...new Set(holder[key].map((name) => names.get(name) ?? name))];
    return !many || holder[key].length > 1;
  };
  for (const row of listOf(s.powerStructure?.factions)) one(row, 'contestsNiche');
  /** @param {any} holder @returns {Rec[]} */
  const quarrels = (holder) => {
    /** @type {Rec[]} */
    const dropped = [];
    if (Array.isArray(holder?.conflicts)) holder.conflicts = holder.conflicts.filter((/** @type {Rec} */ each) => { const parties = each?.parties; if (list(each, 'parties')) return true; dropped.push({ ...each, parties }); return false; });
    return dropped;
  };
  const dropped = { town: quarrels(s), powers: quarrels(s.powerStructure) };
  for (const each of listOf(s.history?.currentTensions)) list(each, 'factions');
  for (const house of listOf(s.institutions)) {
    one(house, 'factionSource');
    for (const [from, to] of names) rekeyUserEdit(house, BACKS_PATH, (value) => rekeyBacksLine(/** @type {any} */ (value), from, to));
  }
  for (const houses of Object.values(isRec(s.defenseProfile?.institutions) ? s.defenseProfile.institutions : {})) for (const house of listOf(houses)) one(house, 'factionSource');
  for (const link of listOf(s.interSettlementRelationships)) one(link, 'factionName');
  for (const card of listOf(s.npcs)) {
    for (const term of ['short', 'long']) { const target = card?.goal?.intent?.[term]?.target; if (target?.kind === 'power') one(target, 'id'); }
    if (isRec(card?.institution) && card.institution.kind === 'power') one(card.institution, 'key');
    one(card?.allegiance, 'power');
  }
  for (const held of [s.stress, s.stressors]) for (const entry of Array.isArray(held) ? held : [held]) {
    if (!isRec(entry?.cast)) continue;
    for (const stake of listOf(entry.cast.stakes)) one(stake, 'factionId');
    for (const role of listOf(entry.cast.roles)) if (role?.kind === 'faction') { one(role, 'id'); one(role, 'name'); }
  }
  for (const [from, to] of names) rekeyCastEditsOfKind(s, 'faction', from, to);
  return dropped;
}

/** The names a row carried before, with those of the rows it took in. @param {Rec} row @param {Rec[]} taken */
function formerNamesOf(row, taken) {
  const now = nameOf(row);
  const all = [...listOf(row.formerNames), ...taken.flatMap((each) => [...listOf(each.formerNames), nameOf(each)])].map(String);
  return [...new Set(all)].filter((name) => name && name !== now);
}

/**
 * THE FOLD.
 * @template T @param {T} settlement
 * @param {{ audience?: 'owner' | 'reader', twin?: unknown }} [options]
 *   `audience`: 'reader' for a page that was served (whose list may lack a power it may not name; then nobody is named as the holder);
 *   `twin`: a folded copy of the same place (the record beside its narrated copy, or beside a list an undo brings back): where the row
 *   that stood as its government bears the same name here, the same power takes it
 * @returns {T}
 */
export function foldSeat(settlement, { audience = 'owner', twin: folded = null } = {}) {
  const from = /** @type {Rec | null} */ (isRec(settlement) ? settlement : null);
  const born = isRec(from?.powerStructure) ? /** @type {Rec} */ (from).powerStructure : null;
  if (!from || !born || isRec(born.seat) || !Array.isArray(born.factions)) return settlement;
  const rows = born.factions.filter(isRec);
  const marked = rows.find((/** @type {Rec} */ row) => row.isGoverning) || rows.find((/** @type {Rec} */ row) => !!nameOf(row) && nameOf(row) === String(born.governingName || ''));
  if (!marked || !nameOf(marked)) return settlement;

  const tier = from.tier;
  const markedName = nameOf(marked);
  const label = typeof born.government === 'string' ? born.government.trim() : '';
  // an older shape still: the marked row is a power, and the government a word beside it that no row bears
  const isPower = (!!label && label !== markedName && !rows.some((/** @type {Rec} */ row) => nameOf(row) === label)) || (!label && basePowerWordsOf(markedName) !== null);
  const known = isPower ? null : holderInTwin(folded, markedName, rows);
  const held = isPower ? null : known || holderOf(/** @type {any} */ (from), { audience });
  const criminal = !isPower && !held?.holder && (isVeiledRow(marked) && marked.hidden !== true ? true : held?.kind === A.CRIMINAL);
  const holder = isPower ? marked : held?.holder || (criminal ? rows.filter((/** @type {Rec} */ row) => row !== marked && ownKindOf(row) === A.CRIMINAL).sort((/** @type {Rec} */ a, /** @type {Rec} */ b) => figure(b.power) - figure(a.power))[0] : null) || null;
  const council = isPower ? null : marked;

  const s = copied(from);
  const ps = s.powerStructure;
  /** @param {Rec | null | undefined} row @returns {Rec | null} */
  const twin = (row) => (row ? ps.factions[born.factions.indexOf(row)] : null);
  /** @type {Rec[]} */
  const crises = rows.filter((/** @type {Rec} */ row) => row !== marked && row !== holder && boxOfOldName(nameOf(row))?.crisis);
  const authority = rows.find((/** @type {Rec} */ row) => row !== marked && row !== holder && isAuthority(row)) || null;

  // 1. the power that holds the seat, and its government
  const unsaid = isPower && !label ? governmentOfBox(boxFor({ kind: ownKindOf(marked), tier, way: 'council' }) || folkBoxFor({ tier })) : null;
  const officeName = isPower ? unsaid?.name || label : markedName;
  const government = { ...oldGovernment(isPower ? {} : marked, officeName, tier), ...(unsaid ? { desc: unsaid.desc } : {}) };
  const folkName = plainPowerName('folk', tier);
  const ownRow = holder || rows.find((/** @type {Rec} */ row) => row !== marked && nameOf(row) === (criminal ? 'Organized Crime' : folkName)) || null;
  const heldByOccupier = !!ownRow && isAuthority(ownRow);
  const power = ownRow ? (heldByOccupier ? OCCUPIERS : nameOf(ownRow)) : criminal ? 'Organized Crime' : isAuthority(marked) ? OCCUPIERS : folkName;
  const kind = ownRow ? (heldByOccupier ? A.OCCUPATION : ownKindOf(ownRow)) : criminal ? A.CRIMINAL : isAuthority(marked) ? A.OCCUPATION : A.GOVERNMENT;

  const office = figure(council?.power);
  const own = figure(ownRow?.power);
  /** @param {number} points @param {number} whole */
  const partOf = (points, whole) => (whole > 0 ? points / whole : 0);

  // 2. the crisis's government and the occupiers', which stood on the list
  const types = crisisTypesOf(from);
  const pressing = crises.length ? (CRISIS_GOVERNMENTS.find((c) => c.way && types.includes(c.kind) && crises.some((row) => nameOf(row).startsWith(c.name)))
    || CRISIS_GOVERNMENTS.find((c) => c.name === nameOf(crises[0]))) : null;
  const over = authority && !heldByOccupier && kind !== A.OCCUPATION ? authority : null;
  const seatPower = over ? OCCUPIERS : power;
  // A CRISIS'S COUNCIL OVER ANOTHER POWER'S SEAT IS NO GOVERNMENT (R89): its points go to the power it expresses where that power is on
  // the list, else to the seat's, and either way its row stands on `born`
  const governs = !!pressing && governmentOfCrisis([pressing.kind], /** @type {any} */ (government), over ? A.OCCUPATION : kind) !== null;
  const expressed = pressing && !governs ? rows.find((/** @type {Rec} */ row) => row !== marked && !crises.includes(row) && row !== ownRow && gridPowerOf(ownKindOf(row)) === pressing.power) || null : null;
  const councils = crises.reduce((sum, row) => sum + figure(row.power), 0);
  const pressed = expressed ? 0 : councils;
  const seatOwn = over ? figure(over.power) : own;
  // an office that held itself keeps its row and its figure under the occupation: its people belong to it
  const stays = !!over && !ownRow && !!council;
  const whole = seatOwn + (stays ? 0 : office) + pressed;

  // 3. the list without the rows that are governments
  const gone = [council, ...crises].filter(isRec);
  /** @type {Map<string, string>} the government's row first: its people stand before a crisis council's */
  const names = new Map();
  if (council) names.set(markedName, power);
  for (const row of crises) names.set(nameOf(row), expressed ? nameOf(expressed) : seatPower);
  const renamed = over || (heldByOccupier ? ownRow : null);
  if (renamed && nameOf(renamed) !== OCCUPIERS) names.set(nameOf(renamed), OCCUPIERS);
  for (const [name, to] of [...names]) if (name === to) names.delete(name);
  const seatRow = twin(over || ownRow);
  const standsIn = over ? twin(ownRow) : seatRow;
  if (seatRow && renamed) { const was = nameOf(seatRow); seatRow.faction = OCCUPIERS; if ('name' in seatRow) seatRow.name = OCCUPIERS; if (was !== OCCUPIERS) seatRow.formerNames = formerNamesOf({ ...seatRow }, [{ faction: was }]); }
  if (stays) { const row = twin(council) || {}; Object.assign(row, { faction: power, ...('name' in row ? { name: power } : {}), desc: '', formerNames: formerNamesOf({ ...row, faction: power }, [/** @type {Rec} */ (council)]) }); for (const word of ['kind', 'modifier', 'modifiers', 'vacant', 'captureState', 'legitimacyCrisis', 'crisisNote']) delete row[word]; }
  const goneTwins = gone.filter((row) => !(stays && row === council)).map(twin);
  /** @param {Rec} row the council's row @returns {Partial<BornRow>} whose figure its points are a part of, and what part */
  const leantOf = (row) => (expressed ? { on: nameOf(expressed), part: partOf(figure(row.power), figure(expressed.power) + councils) } : { on: seatPower, part: partOf(figure(row.power), whole) });
  /** @type {BornRow[]} */
  const bornRows = gone.map((row) => ({ by: /** @type {'office' | 'crisis'} */ (row === council ? 'office' : 'crisis'), at: born.factions.indexOf(row), ...(stays && row === council ? { on: power } : {}), ...(row === council || governs ? {} : leantOf(row)), row: bornRowOf(row) }));
  const crisisSeat = pressing && governs ? {
    kind: pressing.kind, part: partOf(pressed, whole),
    government: { ...oldGovernment(crises.find((row) => nameOf(row) === pressing.name) || crises[0], pressing.name, tier), title: pressing.ruler },
  } : null;

  /** @type {Rec} the row the office is laid on: the seat's own, or a new one in the old row's place */
  const target = seatRow || {
    faction: power, power: 0, desc: '', category: kind === A.CRIMINAL ? 'criminal' : kind === A.OCCUPATION ? 'military' : 'government',
    ...('rawPower' in marked ? { rawPower: 0 } : {}), ...('powerLabel' in marked ? { powerLabel: marked.powerLabel } : {}),
  };
  const ownBefore = seatRow ? { ...bornFiguresOf(/** @type {Rec} */ (over || ownRow)), ...(renamed ? { faction: nameOf(renamed), ...('name' in renamed ? { name: renamed.name } : {}) } : {}) } : null;
  // a power with no weight of its own stands with the office's points; the leaf puts the rest beside a power that has some; a
  // standing given as a word stays the word, and no figure is made of it (powerBands.js :: isOldPowerShape)
  target.power = typeof marked.power !== 'number' && (isPower || !whole) ? marked.power : seatOwn > 0 ? seatOwn : whole;
  const taken = gone.filter((row) => !(stays && row === council));
  for (const field of ['rawPower', 'backsShift']) if (taken.some((row) => field in row)) target[field] = figure(seatRow?.[field]) + taken.reduce((sum, row) => sum + figure(row[field]), 0);
  if (expressed) { const row = twin(expressed); if (row) row.power = figure(row.power) + councils; }
  if (council) {
    // the veil of either is the veil of both: the fold never opens a card
    if (council.hidden === true) target.hidden = true;
    if ((over ? standsIn : target)) { const keeps = over && standsIn ? standsIn : target; const former = formerNamesOf(keeps, [council]); if (former.length) keeps.formerNames = former; }
    for (const word of ['legitimacyCrisis', 'crisisNote']) if (word in council) target[word] = council[word];
  }
  for (const row of ps.factions) if (isRec(row) && row.isGoverning) delete row.isGoverning;
  target.isGoverning = true;
  const place = seatRow ? -1 : ps.factions.indexOf(twin(council));
  ps.factions = ps.factions.flatMap((/** @type {any} */ row, /** @type {number} */ i) => (i === place ? [target] : goneTwins.includes(row) ? [] : [row]));
  ps.governingName = nameOf(target);

  const folk = { ...governmentOfBox(folkBoxFor({ tier, way: government.way })), verdicts: null };
  folk.verdicts = /** @type {any} */ (verdictsOf({}, folk.name));
  /** @type {SeatDecision} */
  const decision = {
    ...(over ? oldGovernment(over, nameOf(over), tier) : government),
    from: 'folded', power: nameOf(target), kind: over ? A.OCCUPATION : kind, sex: null,
    // a council that governs nothing here and expresses no power on the list leaves its points beside the office's
    officePart: seatOwn > 0 || !whole ? partOf((stays ? 0 : office) + (governs ? 0 : pressed), whole) : 1 - (crisisSeat?.part || 0),
    crisis: crisisSeat,
    standing: over ? { power, kind, sex: null, officePart: partOf(office, own + office), government } : null,
    folk: /** @type {Government} */ (folk), why: null,
    // the forge writes the word among the governing row's modifiers (stressFactions.js), and nothing else does
    vacant: council?.vacant === true || listOf(marked.modifiers).includes('vacant'), captureState: council?.captureState ?? null,
    .../** @type {any} */ ({ born: { rows: bornRows, own: ownBefore, ...(born.governingName === markedName && born.government === markedName ? {} : { names: { ...('governingName' in born ? { governingName: born.governingName } : {}), ...('government' in born ? { government: born.government } : {}) } }) } }),
  };
  const ties = ps.factionRelationships;
  if (Array.isArray(ties)) {
    // the government's tie with a power that its own power has one with goes; a power has none with itself
    const said = new Set(ties.filter((tie) => Array.isArray(tie?.pair) && !tie.pair.some((/** @type {any} */ name) => names.has(name))).map((tie) => pairKey(tie.pair)));
    ps.factionRelationships = ties.filter((tie) => {
      if (!Array.isArray(tie?.pair) || !tie.pair.some((/** @type {any} */ name) => names.has(name))) return true;
      tie.pair = tie.pair.map((/** @type {any} */ name) => names.get(name) ?? name);
      const key = pairKey(tie.pair);
      if (tie.pair.every((/** @type {any} */ name) => name === tie.pair[0]) || said.has(key)) return false;
      said.add(key);
      return true;
    });
  }
  s.powerStructure = layGovernment(ps, decision);
  const dropped = rekey(s, names);
  const kept = s.powerStructure.seat.born;
  if (dropped.powers.length) kept.quarrels = dropped.powers;
  if (dropped.town.length) kept.townQuarrels = dropped.town;
  mergeMemberships(s, names);
  return /** @type {T} */ (/** @type {unknown} */ (s));
}

/**
 * Whom a folded copy of the same place seated, where its government is the row that is marked here.
 * @param {unknown} folded @param {string} markedName @param {Rec[]} rows
 * @returns {{ holder: Rec | null, kind: string } | null}
 */
function holderInTwin(folded, markedName, rows) {
  const ps = isRec(folded) ? folded.powerStructure : null;
  const seat = ps?.seat;
  if (seat?.from !== 'folded') return null;
  const beneath = seat.standing;
  if ((beneath ? beneath.government.name : seat.name) !== markedName) return null;
  const power = beneath ? beneath.power : ps.governingName;
  return { holder: rows.find((row) => nameOf(row) === power || (power === OCCUPIERS && isAuthority(row))) || null, kind: beneath ? beneath.kind : seat.kind };
}

/** @param {unknown[]} pair */
const pairKey = (pair) => JSON.stringify([...pair].map(String).sort());

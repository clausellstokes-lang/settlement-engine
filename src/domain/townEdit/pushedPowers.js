/**
 * domain/townEdit/pushedPowers.js: A POWER THE SLIDERS RAISE (the owner, 2026-12-23: "to every settlement all major powers should be
 * available", and the Power page lists the ones something here contributes to).
 *
 * The page "Backs" of a house has a slider for every major power, those that stand and those that do not (`offeredPointsOf`). A slider
 * above nought on a power that does not stand raises it at the step's end (`raisePushed`, before the feed gives it its share), and it
 * leaves again with the last slider that named it (`settlePushed`, after the feed took its share back). It is told by its share, which is
 * its carried shift whole; nothing more is stored. It brings no person: a slider moves influence and makes no member.
 *
 * A power that the forge raised stays when the sliders take its last support, at one point: it has people and quarrels of its own. The forge's
 * row tells itself by its `rawPower`, which no slider writes. ONE BORN WITH A SHARE OF NOUGHT stays too, at nought: no step gives it a point.
 * Pure: the record handed in is never changed.
 */
import { houseBackPointsOf, housePushesOf, listedPowersOf } from '../dossier/powerSupport.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { keepOneDominant, powerLabelOf } from '../factions/powerBands.js';
import { isLiveInstitution } from '../institutions/institutionRoster.js';
import { nameOf } from '../rulingPower.js';
import { withEveryPower } from '../seat/majorPowers.js';
import { namesAway } from './makersNames.js';

/** @typedef {import('./backsFeed.js').Rec} Rec */
/** @typedef {import('./backsFeed.js').FeedRow} FeedRow */

/** @param {Rec | undefined} s @returns {FeedRow[]} */
const rowsOf = (s) => (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions : []);
/** @param {unknown} v */
const fold = (v) => String(v ?? '').toLowerCase();
/** @template {Rec} T @param {T} s @param {FeedRow[]} factions @returns {T} */
const withRows = (s, factions) => /** @type {T} */ ({ ...s, powerStructure: { ...s.powerStructure, factions } });

/** The rows the major powers that do not stand would stand as, by their names; one its maker renamed and that left since, by theirs. @param {Rec} settlement @returns {FeedRow[]} */
function lackingRows(settlement) {
  const taken = new Set(rowsOf(settlement).map((f) => fold(nameOf(/** @type {never} */ (f)))));
  const away = new Map(namesAway(settlement).map((n) => [n.forge, n.row]));
  return [...withEveryPower(settlement).lacking.values()].map((row) => (away.has(row.faction) ? { ...row, ...structuredClone(away.get(row.faction)) } : row)).filter((row) => !taken.has(fold(row.faction)));
}

/**
 * The sliders of a house's page: every power the list has and every major power beside them, A to Z, each at its point of a hundred.
 * @param {Rec} settlement @param {string} house @returns {{ listed: string[], split: number[] } | null}
 */
export function offeredPointsOf(settlement, house) {
  const points = houseBackPointsOf(/** @type {never} */ (settlement), house);
  if (!points) return null;
  const listed = listedPowersOf(/** @type {never} */ (withRows(settlement, [...rowsOf(settlement), ...lackingRows(settlement)])));
  const at = new Map(points.listed.map((name, i) => [name, points.split[i]]));
  return { listed, split: listed.map((name) => at.get(name) || 0) };
}

/** The record with a row at nought for each of these major powers that does not stand. @template {Rec} T @param {T} settlement @param {ReadonlySet<string>} names lower case @returns {T} */
export function withPowersNamed(settlement, names) {
  const joined = lackingRows(settlement).filter((row) => names.has(fold(row.faction)));
  if (!joined.length) return settlement;
  const labelled = rowsOf(settlement).some((f) => f && 'powerLabel' in f);
  return withRows(settlement, [...rowsOf(settlement), ...joined.map((row) => ({ ...row, ...(labelled ? { powerLabel: powerLabelOf(0) } : {}) }))]);
}

/** The powers some live house's sliders stand above their base for, in lower case. @param {Rec} settlement @returns {Set<string>} */
function namesPushed(settlement) {
  const wide = withRows(settlement, [...rowsOf(settlement), ...lackingRows(settlement)]);
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  /** @type {Set<string>} */
  const names = new Set();
  for (const [index, push] of housePushesOf(/** @type {never} */ (wide))) {
    const house = institutions[index];
    if (!house || !isLiveInstitution(/** @type {never} */ (house)) || !((backingRowFor(String(house.name || ''))?.weight ?? 1) > 0)) continue;
    for (const [name, by] of push) if (by > 0) names.add(name);
  }
  return names;
}

/** Before the feed: a row at nought for every major power a slider names and the list lacks. @template {Rec} T @param {T} settlement @param {Rec} before the record before the step @returns {T} */
export function raisePushed(settlement, before) {
  // one its maker renamed comes back as the record held it: its forge's name would be another power's
  const pushed = namesPushed(before);
  const stands = new Set(rowsOf(settlement).map((f) => fold(nameOf(/** @type {never} */ (f)))));
  const renamed = rowsOf(before).map((f) => ({ name: fold(nameOf(/** @type {never} */ (f))), f })).filter(({ name, f }) => pushed.has(name) && !stands.has(name)
    && Array.isArray(f.formerNames) && f.isGoverning !== true && Number(f.backsShift) > 0 && Number(f.power) === Number(f.backsShift)).map(({ f }) => f);
  if (renamed.length) return raisePushed(withRows(settlement, [...rowsOf(settlement), ...renamed.map((f) => { const { backsShift: _shift, ...row } = f; return { ...row, power: 0, ...('powerLabel' in row ? { powerLabel: powerLabelOf(0) } : {}) }; })]), settlement);
  if (!rowsOf(settlement).length || !Array.isArray(settlement.institutions) || !housePushesOf(/** @type {never} */ (withRows(settlement, [...rowsOf(settlement), ...lackingRows(settlement)]))).size) return settlement;
  return withPowersNamed(settlement, namesPushed(settlement));
}

/**
 * After the feed: a power that stood by sliders alone (its share was its shift whole, in `before`, and the forge gave it none) leaves where none
 * names it any more; every other listed power of a record that names its seat, whose own share is above nought, holds one point at least, given by the strongest.
 * @template {Rec} T
 * @param {Rec} before the record before the step @param {T} settlement the record the feed returned @returns {T}
 */
export function settlePushed(before, settlement) {
  const was = new Map(rowsOf(before).map((f) => [nameOf(/** @type {never} */ (f)), f]));
  const forged = (/** @type {FeedRow | undefined} */ f) => !!f && 'rawPower' in f;
  const byShift = (/** @type {FeedRow | undefined} */ f) => !forged(f) && Number(f?.backsShift) > 0 && Number(f?.power) === Number(f?.backsShift);
  const bornSo = (/** @type {FeedRow | undefined} */ f) => forged(f) && !(Number(f?.power || 0) - (Number(f?.backsShift) || 0) > 0);
  const nought = (/** @type {FeedRow} */ f) => f && f.hidden !== true && f.isGoverning !== true && !(Number(f.power) > 0);
  if (!rowsOf(settlement).some(nought)) return settlement;
  const named = namesPushed(settlement);
  const kept = rowsOf(settlement).filter((f) => !(nought(f) && byShift(was.get(nameOf(/** @type {never} */ (f)))) && !named.has(fold(nameOf(/** @type {never} */ (f))))));
  if (!(/** @type {{ seat?: unknown }} */ (settlement.powerStructure)?.seat)) return kept.length === rowsOf(settlement).length ? settlement : withRows(settlement, kept);
  const next = kept.map((f) => ({ ...f }));
  for (const f of next.filter((row) => nought(row) && !bornSo(was.get(nameOf(/** @type {never} */ (row)))))) {
    const first = next.reduce((top, g) => (g.hidden !== true && Number(g.power) > Number(top.power) ? g : top), f);
    if (Number(first.power) < 2) continue;
    for (const [row, by] of /** @type {Array<[FeedRow, number]>} */ ([[f, 1], [first, -1]])) {
      row.power = Number(row.power || 0) + by;
      const shift = (Number(row.backsShift) || 0) + by;
      if (shift) row.backsShift = shift; else delete row.backsShift;
      if ('powerLabel' in row) row.powerLabel = powerLabelOf(row.power);
    }
  }
  keepOneDominant(/** @type {never} */ (next.filter((f) => f.hidden !== true)));
  return withRows(settlement, next);
}

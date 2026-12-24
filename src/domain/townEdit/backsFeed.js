/**
 * domain/townEdit/backsFeed.js: THE FEED, A MAKER'S PUSH MOVES INFLUENCE (TOWN SECOND 5, unit 4; the owner's words of 2026-12-20,
 * 13:24 and 13:28 UTC: backing feeds the powers' strength, and it "changes who has the most influence", not who rules; the chair's
 * ruling of 16:27 UTC).
 *
 * THE TWO SUMS. The support the powers the page lists hold, read twice: WITHOUT the pushes and WITH them. A house that holds no push
 * is read the same in both (its shares on the listed powers, times its weight). A house that holds a push is read at its base points
 * in the sum without and at its split in the sum with, both laid over the same part of the house (its weight times the share of it
 * that lands on the listed powers), so a push of nought moves nothing and a share that lapsed nowhere does not come back by a push.
 * Each house's weight is scaled in both sums by how far it works (`houseStateFactor`) and by nothing else. The feed reads the powers
 * the page lists alone.
 *
 * THE SHIFT. A listed power's part of each sum, in points of a hundred; its shift is the difference times THE COUPLING. Its share is
 * the share it would hold with no shift (its share less the shift it carries) plus its shift, held at nought or above, brought back
 * by the largest remainder (ties to the earlier row) to the total the listed powers held before. The shift each power then carries is
 * kept on its row as `backsShift`, a whole number, absent at nought: it travels and dies with its row, so the same push saved twice
 * changes nothing, every push taken back returns every share to the point, and a step that lays the powers afresh starts clean.
 *
 * WHAT IT KEEPS TRUE: each moved row's share, its word and the one Dominant, by the ladder the transfer of the seat ends in
 * (`rulingPower.js :: transferRulingPower`: `powerLabelOf`, then `keepOneDominant`), and the listed total. Nothing else: the seat,
 * the form of rule, a person, a tie, a stored sentence, the roster's order, a row the page does not list. Legitimacy is not written
 * here: the pass of the ruler's place (`factions/legitimacyPlace.js`) runs after it at the step's end (door.js).
 *
 * PURE. The town handed in is never changed; where nothing is pushed and no row carries a shift it is handed back as it came.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { basePointsFrom, houseBacksOf, houseBaseOf, housePushesOf, listedPowersOf, splitPoints } from '../dossier/powerSupport.js';
import { houseStateFactor } from '../institutions/houseState.js';
import { isLiveInstitution } from '../institutions/institutionRoster.js';
import { keepOneDominant, powerLabelOf } from '../factions/powerBands.js';
import { nameOf } from '../rulingPower.js';
import { withOwnMoved } from '../seat/governmentRecord.js';
import { GRID_POWER_OF_ROW } from '../seat/majorPowers.js';
import { applyFactionRenameToSettlement } from '../factionRename.js'; // TOWN SECOND 7: a step's own renames, read through
import { PLACE_BREAKDOWN_KEY, withRulerPlaceCut, withoutPlaceRow } from '../factions/legitimacyPlace.js';
import { raisePushed, settlePushed } from './pushedPowers.js'; // a major power the sliders raise
import { withoutGonePowers } from './gonePowers.js';

/** THE COUPLING: a house's part of the town's support moves the shares point for point. The owner may say softer or stronger. */
export const BACKS_COUPLING = 1;

/** The legitimacy a town with no fare for or against has (generators/factionDynamics.js, whose producer keeps it inline). */
const neutralLegitimacyScore = 50;

/** The field a listed power's row carries its shift in. */
export const BACKS_SHIFT = 'backsShift';

/**
 * The record's parts the feed reads and writes, field by field (structurally typed: a row keeps every other field it holds).
 * @typedef {{ faction?: string, name?: string, power?: number, powerLabel?: string, hidden?: boolean, isGoverning?: boolean, backsShift?: number, [key: string]: unknown }} FeedRow
 * @typedef {{ score?: number, breakdown?: Record<string, unknown>, [key: string]: unknown }} FeedLegitimacy
 * @typedef {{ powerStructure?: { factions?: FeedRow[], publicLegitimacy?: FeedLegitimacy, [key: string]: unknown }, institutions?: Array<{ name?: string, [key: string]: unknown }>, [key: string]: unknown }} Rec
 */

/** A roster's rows. @param {unknown} v @returns {FeedRow[]} */
const rows = (v) => (Array.isArray(v) ? v : []);
/** A roster's houses. @param {unknown} v @returns {Array<{ name?: string, [key: string]: unknown }>} */
const houses = (v) => (Array.isArray(v) ? v : []);

/**
 * `total` whole points shared in proportion to `weights` by the largest remainder, ties to the earlier row; nought where none weighs.
 * @param {number[]} weights @param {number} total @returns {number[]}
 */
function apportion(weights, total) {
  const sum = weights.reduce((acc, w) => acc + w, 0);
  if (!(sum > 0)) return weights.map(() => 0);
  const exact = weights.map((w) => (w / sum) * total);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((acc, v) => acc + v, 0);
  const order = exact.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((x, y) => y.r - x.r || x.i - y.i);
  for (const { i } of order) { if (left <= 0) break; out[i] += 1; left -= 1; }
  return out;
}

/**
 * Each listed power's part of the support, in points of a hundred, under the two readings.
 * @param {Rec} view the town with the rows the page does not list left out
 * @returns {{ listed: string[], without: Map<string, number>, withPush: Map<string, number> }}
 */
export function backsParts(view) {
  const listed = listedPowersOf(view);
  const institutions = houses(view.institutions);
  const pushes = housePushesOf(view);
  const read = houseBacksOf(view);
  const base = pushes.size ? houseBaseOf(view) : read; // the base read once for the town
  const without = new Map(listed.map((n) => [n, 0]));
  const withPush = new Map(listed.map((n) => [n, 0]));
  const listedSet = new Set(listed);
  institutions.forEach((inst, index) => {
    const name = String(inst?.name || '');
    if (!name || !isLiveInstitution(inst)) return; // a house that is not live backs no one (its factor is nought besides)
    const factor = houseStateFactor(inst, view);
    const push = pushes.get(index);
    if (!push) {
      for (const b of read.get(name) || []) {
        if (!listedSet.has(b.faction)) continue;
        const v = b.share * b.weight * factor;
        without.set(b.faction, /** @type {number} */ (without.get(b.faction)) + v);
        withPush.set(b.faction, /** @type {number} */ (withPush.get(b.faction)) + v);
      }
      return;
    }
    const baseList = base.get(name) || [];
    const landed = baseList.filter((b) => listedSet.has(b.faction)).reduce((acc, b) => acc + b.share, 0);
    const part = (baseList[0]?.weight ?? 0) * landed * factor;
    const points = basePointsFrom(baseList, listed);
    const split = splitPoints(points, listed.map((n) => push.get(n.toLowerCase()) || 0));
    listed.forEach((n, i) => {
      without.set(n, /** @type {number} */ (without.get(n)) + part * points[i] / 100);
      withPush.set(n, /** @type {number} */ (withPush.get(n)) + part * split[i] / 100);
    });
  });
  /** @param {Map<string, number>} sums */
  const inPoints = (sums) => {
    const total = [...sums.values()].reduce((acc, v) => acc + v, 0);
    return new Map([...sums].map(([n, v]) => [n, total > 0 ? (v / total) * 100 : 0]));
  };
  return { listed, without: inPoints(without), withPush: inPoints(withPush) };
}

/**
 * THE FEED over a town: its listed powers' shares moved by the makers' pushes, the shift each carries kept on its row.
 * @template {Rec} T
 * @param {T} settlement
 * @param {number} [coupling]
 * @returns {T}
 */
export function feedBacks(settlement, coupling = BACKS_COUPLING) {
  const ps = settlement?.powerStructure;
  const factions = rows(ps?.factions);
  if (!factions.length || !Array.isArray(settlement?.institutions)) return settlement;
  const carrying = factions.some((f) => f && f.hidden !== true && Number(f[BACKS_SHIFT]));
  if (!carrying && !housePushesOf(settlement).size) return settlement;
  const view = { ...settlement, powerStructure: { ...ps, factions: factions.filter((f) => f && f.hidden !== true) } };
  const { listed, without, withPush } = backsParts(view);
  const at = factions.map((f, i) => ({ f, i })).filter(({ f }) => f && f.hidden !== true && listed.includes(String(nameOf(f))) && Number.isFinite(Number(f.power)));
  if (!at.length) return settlement;
  const total = at.reduce((acc, { f }) => acc + Number(f.power), 0);
  const clean = at.map(({ f }) => Number(f.power) - (Number(f[BACKS_SHIFT]) || 0));
  const shift = at.map(({ f }) => coupling * ((withPush.get(String(nameOf(f))) || 0) - (without.get(String(nameOf(f))) || 0)));
  const shares = apportion(clean.map((c, k) => Math.max(0, c + shift[k])), total);
  /** @type {FeedRow[]} */
  const next = factions.map((f) => (f && f.hidden !== true ? { ...f } : f)); // copies: the one Dominant writes in place
  at.forEach(({ f, i }, k) => {
    const carried = shares[k] - clean[k];
    const { [BACKS_SHIFT]: _was, ...rest } = f;
    /** @type {FeedRow} */
    const row = { ...rest, power: shares[k], ...(carried ? { [BACKS_SHIFT]: carried } : {}) };
    if ('powerLabel' in f) row.powerLabel = powerLabelOf(shares[k]);
    next[i] = row;
  });
  // the one Dominant among the rows the page lists, as the transfer keeps it
  const shown = next.filter((f) => f && f.hidden !== true);
  keepOneDominant(shown);
  const settled = next.map((f, i) => {
    const before = factions[i];
    return sameJson(f, before) ? before : f;
  });
  if (settled.every((f, i) => f === factions[i])) return settlement;
  // a push moves the power's OWN strength: where an older record's seat holds a part of its row, the part is set anew and the points it
  // stands for stay (`seat/governmentRecord.js :: withOwnMoved`; GOVERNMENT ONE 8)
  const marked = factions.findIndex((f) => f && f.isGoverning === true);
  const by = marked < 0 ? 0 : Number(settled[marked].power) - Number(factions[marked].power);
  const seat = by ? withOwnMoved(/** @type {Parameters<typeof withOwnMoved>[0]} */ (ps), by).seat : null;
  return /** @type {T} */ ({ ...settlement, powerStructure: { ...ps, factions: settled, ...(seat ? { seat } : {}) } });
}

/**
 * Whether a step moved what the pass reads: a listed power's share, the governing row, or public legitimacy.
 * @param {Rec} before @param {Rec} after @returns {boolean}
 */
function powerMoved(before, after) {
  /** @param {Rec} s */
  const read = (s) => {
    const fs = rows(s?.powerStructure?.factions);
    return [
      fs.filter((f) => f && f.hidden !== true).map((f) => [nameOf(f), f.power]),
      fs.find((f) => f && f.isGoverning) ?? null,
      s?.powerStructure?.publicLegitimacy ?? null,
    ];
  };
  return !sameJson(read(before), read(after));
}

/**
 * A RE-LAY STARTS CLEAN (the chair's ruling of 16:27 UTC, point 4): a kind of the town editor that writes a listed power's share writes
 * the roster's shares afresh from the simulator's own working (the seam of weight; the crisis and institution steps), so where any
 * listed share moved in the kind, no row keeps the shift it carried before.
 * @template {Rec} T
 * @param {Rec} before @param {T} after @returns {T}
 */
function freshShares(before, after) {
  const was = new Map(rows(before?.powerStructure?.factions).filter((f) => f && f.hidden !== true).map((f) => [nameOf(f), f.power]));
  const now = rows(after?.powerStructure?.factions);
  const moved = now.some((f) => f && f.hidden !== true && was.has(nameOf(f)) && was.get(nameOf(f)) !== f.power);
  if (!moved || !now.some((f) => f && Object.hasOwn(f, BACKS_SHIFT))) return after;
  const factions = now.map((f) => { if (!f || !Object.hasOwn(f, BACKS_SHIFT)) return f; const { [BACKS_SHIFT]: _gone, ...rest } = f; return rest; });
  return /** @type {T} */ ({ ...after, powerStructure: { ...after.powerStructure, factions } });
}

/**
 * THE PASS'S PRECONDITION (the chair's word of 15:35 UTC on 2026-12-20, point 3): a step that derives the score afresh writes the
 * breakdown afresh, with no `place` row carried over. The town editor's steps that lay legitimacy lay it from the simulator's own
 * working (the crisis and institution steps), which knows no `place` row; where such a step changed the score and left the row the
 * record held, the row is taken out here, before the pass lays it again. A row the new score itself counts stays (REMOVING 1).
 * @template {Rec} T
 * @param {Rec} before @param {T} after @returns {T}
 */
function freshScore(before, after) {
  const was = before?.powerStructure?.publicLegitimacy;
  const now = after?.powerStructure?.publicLegitimacy;
  if (!now || !was || now === was || now.score === was.score) return after;
  const breakdown = now.breakdown && typeof now.breakdown === 'object' ? now.breakdown : null;
  if (!breakdown || !Object.hasOwn(breakdown, PLACE_BREAKDOWN_KEY)) return after;
  // the simulator's working lays the cut itself since POWER LAW 1: a row its own score counts is that score's, and goes with it
  const fares = Object.entries(breakdown).reduce((n, [key, v]) => (key === PLACE_BREAKDOWN_KEY ? n : n + (Number(v) || 0)), neutralLegitimacyScore);
  const cut = Number(breakdown[PLACE_BREAKDOWN_KEY]) || 0;
  if (now.score === Math.max(0, Math.max(0, Math.min(2 * neutralLegitimacyScore, fares)) + cut)) return after;
  return /** @type {T} */ ({ ...after, powerStructure: { ...after.powerStructure, publicLegitimacy: { ...now, breakdown: withoutPlaceRow(breakdown) } } });
}

/**
 * THE RECORD BEFORE A STEP, READ THROUGH THE STEP'S OWN RENAMES (`rename-powers`, its `[from, to]` pairs in order): a copy of it with
 * each pair laid by the cascade the step ran (`factionRename.js :: applyFactionRenameToSettlement`, the stored kind and the former name;
 * neither where a new size alone calls the power otherwise, placeChange.js).
 * @param {Rec} before @param {Array<[string, string]>} renamed @returns {Rec}
 */
export function throughRenames(before, renamed) {
  const was = structuredClone(before);
  for (const [from, to] of renamed) applyFactionRenameToSettlement(was, from, to, GRID_POWER_OF_ROW[from] && GRID_POWER_OF_ROW[from] === GRID_POWER_OF_ROW[to] ? {} : { storeKind: true, keepFormer: true });
  return was;
}

/**
 * THE END OF A STEP IN EDIT MODE, ONE ORDER AT ONE CALL SITE (the chair's ruling of 16:27 UTC on 2026-12-20; the door calls it after a
 * kind succeeds): the kind has run (the seam of weight inside its kinds); THE FEED, always, with a major power the sliders name raised
 * before it and one they name no more gone after it (`pushedPowers.js`); THE PASS of the ruler's place
 * (`withRulerPlaceCut`) where and only where the step moved a listed power's share, the governing row or public legitimacy; then
 * INCOME SHARES 1's reckoner.
 * @template {Rec} T
 * @param {Rec} before the record at the step's start @param {T} after the record the kind returned
 * @param {Array<[string, string]> | null} [renamed] the step's own renames, where the kind handed any
 * @returns {T}
 */
export function stepEnd(before, after, renamed = null) {
  // A STEP'S OWN RENAMES (TOWN SECOND 7; the chair's ruling of 19:41 UTC, point 2): `before` is read through them, by the same cascade
  // the step ran, so an old name in it reads as its new name and a rename alone moves nothing here; a step with no renames reads `before`
  const was = Array.isArray(renamed) && renamed.length ? throughRenames(before, renamed) : before;
  const clean = freshShares(was, freshScore(was, after));
  const fed = settlePushed(clean, feedBacks(raisePushed(clean, was)));
  const passed = powerMoved(was, fed) ? withRulerPlaceCut(fed) : fed;
  // INCOME SHARES 1's reckoner, its one pure function, is laid here when it exists (the chair's ruling): no call yet.
  // what no step leaves behind: a power that left the list, named as one of the place (gonePowers.js)
  return withoutGonePowers(was, passed);
}

/**
 * THE RECEIPT OF THE STEP'S END (the town editor's R1: every difference a step makes is listed): what `stepEnd` changed of the record
 * the kind returned, as delta lines: each power's row by the field that moved (its share, its word, its carried shift), a power the
 * sliders raised or let go, and public legitimacy as a part of the powers' record.
 * @param {Rec} kindMade the record the kind returned @param {Rec} ended the record `stepEnd` returned
 * @returns {Array<{ op: 'change' | 'add' | 'remove', thing: { kind: string, name: string }, field?: string, cause: string }>}
 */
export function stepEndLines(kindMade, ended) {
  if (kindMade === ended) return [];
  /** @type {Array<{ op: 'change' | 'add' | 'remove', thing: { kind: string, name: string }, field?: string, cause: string }>} */
  const out = [];
  const was = new Map(rows(kindMade?.powerStructure?.factions).map((f) => [String(nameOf(f)), f]));
  for (const f of rows(ended?.powerStructure?.factions)) {
    const name = String(nameOf(f));
    const g = was.get(name);
    if (!g) { out.push({ op: 'add', thing: { kind: 'power', name }, cause: 'maker_backs' }); continue; }
    if (g === f) continue;
    for (const field of ['power', 'powerLabel', BACKS_SHIFT]) {
      if (!sameJson(f[field], g[field])) out.push({ op: 'change', thing: { kind: 'power', name }, field, cause: 'maker_backs' });
    }
  }
  const stands = new Set(rows(ended?.powerStructure?.factions).map((f) => String(nameOf(f))));
  for (const name of was.keys()) if (!stands.has(name)) out.push({ op: 'remove', thing: { kind: 'power', name }, cause: 'maker_backs' });
  if (!sameJson(kindMade?.powerStructure?.publicLegitimacy, ended?.powerStructure?.publicLegitimacy)) {
    out.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'publicLegitimacy', cause: 'ruler_place' });
  }
  return out;
}

/**
 * A POWER THAT STOOD BEFORE A STEP AND STANDS AFTER IT NEITHER LEFT NOR CAME (SAMPLE CURES S3): one the sliders hold up is taken out by the
 * simulator's own working and raised again at the step's end. In place of the two lines it is listed by each field that moved.
 * @param {Rec} before the record at the step's start @param {Rec} ended the record `stepEnd` returned @param {import('./delta.js').DeltaLine[]} lines
 * @returns {import('./delta.js').DeltaLine[]}
 */
export function powersThatStayed(before, ended, lines) {
  const rowNamed = (/** @type {Rec} */ s, /** @type {string} */ name) => rows(s?.powerStructure?.factions).find((f) => String(nameOf(f)) === name);
  const cameOrLeft = (/** @type {import('./delta.js').DeltaLine} */ l) => l.thing.kind === 'power' && l.op !== 'change';
  const stayed = new Set(lines.filter(cameOrLeft).map((l) => String(l.thing.name)).filter((name) => rowNamed(before, name) && rowNamed(ended, name)));
  if (!stayed.size) return lines;
  const out = lines.filter((l) => !(cameOrLeft(l) && stayed.has(String(l.thing.name))));
  for (const name of stayed) {
    const [was, now] = [rowNamed(before, name), rowNamed(ended, name)].map((f) => /** @type {Record<string, unknown>} */ (f));
    for (const field of new Set([...Object.keys(was), ...Object.keys(now)])) {
      if (sameJson(was[field], now[field]) || out.some((l) => l.op === 'change' && l.thing.kind === 'power' && l.thing.name === name && l.field === field)) continue;
      out.push({ op: 'change', thing: { kind: 'power', name }, field, cause: 'maker_backs' });
    }
  }
  return out;
}

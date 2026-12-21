/**
 * domain/display/rumorLift.js: THE LIFT IN A SHARE'S VEIL (LIFT 1; N-145): a maker may show readers the town's own
 * rumours one at a time, by the maker's own choice.
 *
 *   liftedRumorIdsOf(memberOverrides)          the ids of the rumours a share lifts
 *   toggleShareEye(deltas, address, defaults)  the eye of "Choose what's hidden": a rumour's lifts it or takes it back
 *   curateModelWithRumors(copy, deltas, rows)  the screen's model, with a row a liftable rumour in the Rumours section
 *   overridesAfterLift(save, address)          a row's overrides after one rumour's eye, and whether it took one back
 *   withLiftOf(from, to)                       `to` with every rumour `from` shows written shown again
 *
 * A share lifts a rumour by one stored row, `card:rumor:<id>` written shown; every rumour is hidden by default, and a
 * share that is not marked lifts none. The row is inert to the veil's cut (`galleryVeil.js :: resolveVeil` admits no such
 * card): what a reader is served of a lifted rumour is the stamp's one site, composed at the save
 * (`components/new/publicProseCompose.js`), its telling and where it is heard alone, judged there by `rumorLiftable`.
 * @enforced-by tests/domain/display/rumorLift.test.js
 */
import { readShareVeil, clampVeilDeltas, writeShareVeil, toggleVeilDelta, curateModelFor, CURATE_SECTIONS, clampHeldSnapshot } from './galleryVeil.js';

/** The address of a rumour of the town's own set in a share's veil. */
export const RUMOR_ADDRESS_PREFIX = 'card:rumor:';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * The ids of the rumours a share lifts: each written shown in a marked share's veil, the last row for an address winning.
 * @param {unknown} memberOverrides the share's gallery_member_overrides @returns {Set<string>}
 */
export function liftedRumorIdsOf(memberOverrides) {
  const { marked, deltas } = readShareVeil(memberOverrides);
  /** @type {Set<string>} */
  const out = new Set();
  if (!marked) return out;
  for (const d of clampVeilDeltas(deltas)) {
    if (!d.address.startsWith(RUMOR_ADDRESS_PREFIX)) continue;
    const id = d.address.slice(RUMOR_ADDRESS_PREFIX.length);
    if (d.hidden === false) out.add(id); else out.delete(id);
  }
  return out;
}

/**
 * Flip one eye. A rumour's eye lifts it (one row written shown) or takes it back (the row dropped, so a list with nothing
 * lifted is empty again); every other eye is the veil's own.
 * @param {ReadonlyArray<{ address: string, hidden: boolean }>|null|undefined} deltas @param {string} address
 * @param {ReadonlyArray<any>} defaults @returns {Array<{ address: string, hidden: boolean }>}
 */
export function toggleShareEye(deltas, address, defaults) {
  if (typeof address !== 'string' || !address.startsWith(RUMOR_ADDRESS_PREFIX)) return toggleVeilDelta(deltas, address, defaults);
  const all = clampVeilDeltas(deltas);
  const rest = all.filter((d) => d.address !== address);
  return all.some((d) => d.address === address && d.hidden === false) ? rest : [...rest, { address, hidden: false }];
}

/**
 * The curate screen's model (`galleryVeil.js :: curateModelFor`) with one row a liftable rumour in the Rumours section:
 * its telling over where it is heard, hidden by default; a hidden row is said in the hidden list by its telling, in the
 * section's place.
 * @param {unknown} publicSettlement the visitor's copy @param {ReadonlyArray<{ address: string, hidden: boolean }>|null|undefined} deltas
 * @param {ReadonlyArray<{ id: string, telling: string, heard?: string }>|null|undefined} rumors the liftable rumours of the
 *   maker's own record, told (the visitor's copy holds no seed to tell them)
 */
export function curateModelWithRumors(publicSettlement, deltas, rumors) {
  const model = curateModelFor(publicSettlement, deltas);
  const lifted = liftedRumorIdsOf(writeShareVeil({}, clampVeilDeltas(deltas)));
  const rows = (Array.isArray(rumors) ? rumors : []).filter((r) => r && str(r.id) && str(r.telling)).map((r) => ({
    address: `${RUMOR_ADDRESS_PREFIX}${str(r.id)}`, hidden: !lifted.has(str(r.id)), defaultHidden: true, label: str(r.telling), text: str(r.heard),
  }));
  if (!rows.length) return model;
  const sections = model.sections.map((sec) => (sec.id === 'rumors' ? { ...sec, groupings: [...sec.groupings, ...rows] } : sec));
  // the hidden list keeps the sections' order: the rumours' lines go before the first line of a later section
  const later = new Set(CURATE_SECTIONS.slice(CURATE_SECTIONS.findIndex((sec) => sec.id === 'rumors') + 1).flatMap((sec) => sec.groupings.map(([a]) => a)));
  const at = model.lines.findIndex((l) => later.has(l.address));
  const mine = rows.filter((e) => e.hidden).map((e) => ({ address: e.address, text: e.label, byDefault: true }));
  const lines = at < 0 ? [...model.lines, ...mine] : [...model.lines.slice(0, at), ...mine, ...model.lines.slice(at)];
  return { ...model, sections, lines, count: lines.length };
}

/**
 * One rumour's eye pressed on a saved row (the Sharing page): the row's overrides after it, written as the curate screen's
 * Done writes them (the held copy clamped to the row's own switch), and whether the press took a lifted rumour back.
 * @param {any} save the saved row @param {string} address a rumour's address
 * @returns {{ overrides: unknown, closing: boolean }}
 */
export function overridesAfterLift(save, address) {
  const held = save && typeof save === 'object' ? save.gallery_member_overrides : null;
  const before = liftedRumorIdsOf(held);
  const next = toggleShareEye(readShareVeil(held).deltas, address, []);
  const now = liftedRumorIdsOf(writeShareVeil({}, next));
  return {
    overrides: clampHeldSnapshot(writeShareVeil(held, next), save?.gallery_share_dm === true),
    closing: [...before].some((id) => !now.has(id)),
  };
}

/**
 * R's write-back: the overrides `to` with every rumour `from` shows written shown again (a switch's Yes whose save was refused
 * leaves the stamp as it was, so the rows it took out go back and the switch draws No).
 * @param {unknown} from @param {unknown} to @returns {unknown}
 */
export function withLiftOf(from, to) {
  const back = [...liftedRumorIdsOf(from)].map((id) => ({ address: `${RUMOR_ADDRESS_PREFIX}${id}`, hidden: false }));
  return back.length ? writeShareVeil(to, [...readShareVeil(to).deltas, ...back]) : to;
}

/**
 * L1e (READER 3): the overrides a page writes, `next`, made from its own copy `before`, with every hide the row holds as it
 * stands (`row`, read just before the write) that this page did not open: an explicit hide the row holds and `next` does not
 * is kept unless this page's copy held it hidden and `next` opens it; a rumour the row does not lift is not lifted by `next`
 * unless this page lifts it now (its copy did not lift it). Nothing to keep, `next` comes back as it was.
 * @param {unknown} row @param {unknown} before @param {unknown} next @returns {unknown}
 */
export function keepRowHides(row, before, next) {
  const last = (/** @type {unknown} */ o) => new Map(clampVeilDeltas(readShareVeil(o).deltas).map((d) => [d.address, d.hidden]));
  const R = last(row);
  const B = last(before);
  const N = last(next);
  const liftedRow = liftedRumorIdsOf(row);
  const liftedBefore = liftedRumorIdsOf(before);
  const all = readShareVeil(next).deltas;
  const deltas = all.filter((d) => {
    if (!d.address.startsWith(RUMOR_ADDRESS_PREFIX) || d.hidden) return true;
    const id = d.address.slice(RUMOR_ADDRESS_PREFIX.length);
    return liftedRow.has(id) || !liftedBefore.has(id);
  });
  const keep = [];
  for (const [address, hidden] of R) {
    if (address.startsWith(RUMOR_ADDRESS_PREFIX) || hidden !== true || N.get(address) === true) continue;
    if (B.get(address) === true) continue; // this page held it hidden and `next` opens it: this page opened it
    keep.push({ address, hidden: true });
  }
  if (!keep.length && deltas.length === all.length) return next;
  return writeShareVeil(next, [...deltas, ...keep]);
}

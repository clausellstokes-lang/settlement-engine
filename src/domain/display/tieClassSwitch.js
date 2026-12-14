/**
 * domain/display/tieClassSwitch.js : THE ONE SWITCH FOR THE TIES OF DEBT AND OF LEVERAGE (PLAYERS GAIN BUILD 2, unit 1b;
 * the owner's order of 2026-12-14, N-145 point 3; T-1 point 3 (b)).
 *
 * THE GUARANTEE: ONE CONTROL OF THE MAKER'S LIFTS EVERY TIE OF DEBT OR OF LEVERAGE AT ONCE AND HIDES THEM ALL AGAIN. It is a
 * control over the veil's own grammar: it writes, or clears, only each such tie's own address (`card:relationship:<id>`,
 * the card form the stored share already holds), so NO NEW STORED SETTING AND NO NEW STORED SHAPE; the control's own key
 * below is never stored. ROW T OUTRANKS IT (a tie with a withheld end stays withheld whole, on the chain and on its client
 * twin, whatever its address says). THE DEFAULT STAYS HIDDEN (no delta). THE MAKER'S EYE STILL WORKS TIE BY TIE AFTER IT.
 * A named limit: it lifts the ties the town holds when pressed; a tie born later stays hidden by default.
 * Guarded by tests/security/tieClassSwitch.pglite.test.jsx.
 */
import { CARD_KINDS, clampVeilDeltas, defaultVeilFor, isAddressHidden, isHideableTie, resolveVeil } from './galleryVeil.js';

/** The control's key on the curate screen: not an address, never written into a share. */
export const TIE_CLASS_SWITCH = 'switch:ties-debt-leverage';

/** @param {unknown} payload @returns {string[]} the address of every tie of the class the visitor's copy carries */
function classAddressesOf(payload) {
  const ties = payload && typeof payload === 'object' && Array.isArray(/** @type {any} */ (payload).relationships) ? /** @type {any} */ (payload).relationships : [];
  return [...new Set(ties.filter(isHideableTie).map((/** @type {Record<string, unknown>} */ t) => `card:relationship:${CARD_KINDS.relationship.idOf(t)}`))];
}

/**
 * The control as the curate screen draws it, or null where the copy carries no tie of the class. It never says more than
 * is true (T-2 point 4 (b)): its state is read from the ties themselves each time it is drawn, never from a mark of its own:
 * `hidden` where every such tie is hidden, `mixed` where some are lifted and some not. Only where every one is hidden does a
 * press lift every one; from the third state, as where every one is shown, a press hides them all again (the chair's ruling
 * of 2026-12-14 17:56 UTC, unit 1c: the safer side).
 * @param {unknown} payload galleryPayloadFor's output (before the veil)
 * @param {ReadonlyArray<{ address: string, hidden: boolean }>|null|undefined} deltas
 */
export function tieClassSwitchOf(payload, deltas) {
  const addresses = classAddressesOf(payload);
  if (!addresses.length) return null;
  const now = resolveVeil(defaultVeilFor(payload), deltas);
  const shut = addresses.filter((a) => isAddressHidden(now, a)).length;
  return { address: TIE_CLASS_SWITCH, label: 'Debts and leverage', hidden: shut === addresses.length, mixed: shut > 0 && shut < addresses.length, defaultHidden: true };
}

/**
 * Press the control: where every tie of the class is hidden, every one is lifted by its own address; otherwise every such
 * address is cleared, and the default hides them all again. Every other delta is kept as it was.
 * @param {ReadonlyArray<{ address: string, hidden: boolean }>|null|undefined} deltas
 * @param {unknown} payload galleryPayloadFor's output (before the veil)
 * @returns {Array<{ address: string, hidden: boolean }>}
 */
export function toggleTieClass(deltas, payload) {
  const addresses = new Set(classAddressesOf(payload));
  const rest = clampVeilDeltas(deltas).filter((d) => !addresses.has(d.address));
  return tieClassSwitchOf(payload, deltas)?.hidden ? [...rest, ...[...addresses].map((address) => ({ address, hidden: false }))] : rest;
}

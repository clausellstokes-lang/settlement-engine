/**
 * store/enhanceDesk.js: THE DESK OF THE ENHANCEMENT (the owner's orders of 2026-12-26). What the page "Enhancement", its two pop-ups and the
 * bookmark's line share: the price of each choice for each settlement as it stands, the choice this browser last made, which pop-up is open,
 * the enhancements kept for each settlement, and the one road an enhancement is asked for on (`pressEnhance`).
 *
 * A lazy leaf with a small store of its own, as notesDraft.js: nothing of the first paint loads it. The prices, the credits and the run are the
 * server's; a price is asked for once for each settlement as it stands and never worked out here. A change of account empties the desk.
 */
import { create } from 'zustand';
import { heldStore, whenStoreHeld } from './heldStore.js';
import { settlementFingerprint } from '../lib/settlementFingerprint.js';
import { withoutAges } from '../domain/people/ageStaysHere.js';
import { FIRST_CHOICE, enhanceChoiceOf } from '../config/enhanceChoices.js';

const CHOICE_KEY = 'sf:enhance:choice';
const rememberedChoice = () => {
  try { return enhanceChoiceOf(window.localStorage.getItem(CHOICE_KEY))?.key ?? FIRST_CHOICE; } catch { return FIRST_CHOICE; }
};

/** @typedef {{ of: string, status: 'working' | 'ready' | 'failed', choices: Record<string, number>, free: string | null }} Price */
/** @typedef {import('../lib/enhanceServer.js').KeptRow} KeptRow */
/** @typedef {{ madeAt: string, copy: any }} LooseCopy an enhancement whose copy the server could not keep: the page's own, for this visit */
/** @typedef {{ saveId: string, price: string | null, ready: boolean, press: () => void }} DeskLine what the page tells the bookmark's line */

const EMPTY = Object.freeze({
  /** @type {Record<string, Price>} */ prices: {},
  /** @type {null | 'order' | 'credits'} the pop-up that stands open */ open: null,
  /** the order was pressed and the server has not begun yet */ pressing: false,
  /** the price rose since it was shown: the order says the new one and waits for a second press */ risen: false,
  /** @type {Record<string, { status: 'ready' | 'failed', rows: KeptRow[] }>} */ kept: {},
  /** @type {Record<string, LooseCopy>} */ loose: {},
  /** @type {Record<string, { choice: string, madeAt: string }>} what was finished in this visit */ finished: {},
  /** @type {null | { had: number | null }} back from the checkout, its credits not here yet */ paid: null,
  /** @type {null | DeskLine} */ line: null,
});

export const useEnhanceDesk = create(() => ({ ...EMPTY, choice: rememberedChoice() }));
const desk = () => useEnhanceDesk.getState();
const lay = (/** @type {any} */ next) => useEnhanceDesk.setState(next);

/** @param {string} key */
export function chooseCare(key) {
  if (!enhanceChoiceOf(key)) return;
  lay({ choice: key, risen: false });
  try { window.localStorage.setItem(CHOICE_KEY, key); } catch { /* a browser that keeps nothing holds it for the visit */ }
}

// ── THE PRICE ────────────────────────────────────────────────────────────────
/** A settlement as it stands, in a few letters: its record is far too long to be kept as a key. @param {any} settlement */
export function standOf(settlement) {
  const text = settlementFingerprint(settlement) || '';
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return `${text.length.toString(36)}.${(hash >>> 0).toString(36)}`;
}

/** Asks for the price of a settlement as it stands: once, and again only where it failed and is asked for `anew`. @param {string} saveId @param {any} settlement */
export function askPrice(saveId, settlement, { anew = false } = {}) {
  const of = standOf(settlement);
  const held = desk().prices[saveId];
  if (held?.of === of && !(anew && held.status === 'failed')) return;
  const put = (/** @type {Partial<Price>} */ price) => lay((/** @type {any} */ s) => ({ prices: { ...s.prices, [saveId]: { of, choices: {}, free: null, ...price } } }));
  put({ status: 'working' });
  const stands = () => desk().prices[saveId]?.of === of && desk().prices[saveId]?.status === 'working';
  import('../lib/enhanceServer.js').then((server) => server.quoteEnhancement(settlement))
    .then((quote) => { if (stands()) put({ status: 'ready', ...quote }); })
    .catch((error) => { console.warn('[enhancement] the price', error); if (stands()) put({ status: 'failed' }); });
}
/** The free one has been used, or given back: the price is asked for again. @param {string} saveId */
const forgetPrice = (saveId) => lay((/** @type {any} */ s) => { const prices = { ...s.prices }; delete prices[saveId]; return { prices }; });

/**
 * What a choice costs now: `credits` (null while no price stands) and whether it is the account's free one.
 * @param {Price | undefined} price @param {string} choice
 */
export function costOf(price, choice) {
  const credits = price?.status === 'ready' ? price.choices[choice] ?? null : null;
  return { credits, free: credits != null && price?.free === choice };
}

// ── THE KEPT DOSSIERS ────────────────────────────────────────────────────────
/** Reads the list of a settlement's enhancements, once a visit; `anew` after a reading that failed. @param {string} saveId */
export function readKept(saveId, { anew = false } = {}) {
  if (desk().kept[saveId] && !anew) return;
  import('../lib/enhanceServer.js').then((server) => server.listEnhancements(saveId))
    .then((rows) => lay((/** @type {any} */ s) => {
      const newer = (s.kept[saveId]?.rows || []).filter((/** @type {KeptRow} */ r) => !rows.some((o) => o.id === r.id)); // one that landed while the list was read
      return { kept: { ...s.kept, [saveId]: { status: 'ready', rows: [...newer, ...rows] } } };
    }))
    .catch((error) => {
      console.warn('[enhancement] the kept dossiers', error);
      lay((/** @type {any} */ s) => ({ kept: { ...s.kept, [saveId]: { status: 'failed', rows: s.kept[saveId]?.rows || [] } } }));
    });
}

// ── THE POP-UPS ──────────────────────────────────────────────────────────────
export const openOrder = () => lay({ open: 'order', risen: false });
export const openCredits = () => lay({ open: 'credits' });
export const closeSheet = () => { if (!desk().pressing) lay({ open: null, risen: false, paid: null }); };
/** The page says what stands beside "Enhance" in the bookmark while it is open; null when it closes. @param {DeskLine | null} line */
export const tellLine = (line) => lay({ line });

/** @type {null | (() => void)} */
let toPage = null;
/** The dossier that is open says how its page "Enhancement" is reached. @param {() => void} open @returns {() => void} */
export function holdEnhancementPage(open) {
  toPage = open;
  return () => { if (toPage === open) toPage = null; };
}
/** Every press that asks for an enhancement leads here, so that credits are spent in one place, where the price stands. */
export const openEnhancementPage = () => toPage?.();

// ── THE PRESS ────────────────────────────────────────────────────────────────
/**
 * The order's gold press, and the only one that spends. The order stands until the server has begun; a price that rose is shown in it and asks
 * for a second press, with nothing charged. The free one is sent as 0 credits, so that it can never be charged for unseen.
 * @param {string} saveId
 */
export async function pressEnhance(saveId) {
  const store = heldStore();
  const { choice, prices, pressing } = desk();
  const { credits, free } = costOf(prices[saveId], choice);
  if (!store || pressing || credits == null) return;
  lay({ pressing: true, risen: false });
  const begun = () => { if (desk().pressing) lay({ pressing: false, open: null, paid: null }); };
  const row = store.getState().savedSettlements?.find((/** @type {any} */ s) => String(s.id) === saveId);
  const sent = store.getState().settlement;
  /** @type {any} */
  let end = null;
  try {
    end = await store.getState().requestNarrative(row?.id ?? saveId, { choice, quotedCredits: free ? 0 : credits, free, onBegun: begun });
  } finally {
    if (end?.priceNow == null) begun();
  }
  if (end?.priceNow != null) {
    lay((/** @type {any} */ s) => ({
      pressing: false, risen: true,
      prices: { ...s.prices, [saveId]: { ...s.prices[saveId], free: free ? null : s.prices[saveId].free, choices: { ...s.prices[saveId].choices, [choice]: end.priceNow } } },
    }));
    return;
  }
  if (free) forgetPrice(saveId);
  if (!end) return;
  if (end.enhancement?.id != null) {
    const kept = { id: String(end.enhancement.id), madeAt: String(end.enhancement.made_at), choice: String(end.enhancement.choice ?? choice), credits: Number(end.enhancement.credits) || 0 };
    lay((/** @type {any} */ s) => ({
      kept: { ...s.kept, [saveId]: { status: s.kept[saveId]?.status ?? 'ready', rows: [kept, ...(s.kept[saveId]?.rows || []).filter((/** @type {KeptRow} */ r) => r.id !== kept.id)] } },
      ...(end.result ? { finished: { ...s.finished, [saveId]: { choice: kept.choice, madeAt: kept.madeAt } } } : null),
    }));
  } else if (end.kept === false && end.result) {
    const madeAt = new Date().toISOString();
    const copy = { name: sent?.name, tier: sent?.tier, data: withoutAges(sent), dossier_edits: row?.dossier_edits || [], narration: { aiSettlement: end.result, aiDailyLife: null } };
    lay((/** @type {any} */ s) => ({ loose: { ...s.loose, [saveId]: { madeAt, copy } }, finished: { ...s.finished, [saveId]: { choice, madeAt } } }));
  }
}

whenStoreHeld((store) => store.subscribe((state, before) => {
  const was = before.auth?.user?.id ?? null;
  if (was !== null && (state.auth?.user?.id ?? null) !== was) lay({ ...EMPTY });
}));

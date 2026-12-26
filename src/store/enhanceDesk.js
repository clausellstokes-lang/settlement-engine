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
import { loadOnce } from '../lib/loadOnce.js';
import { tellBroken } from '../lib/brokenDossier.js';
import { standOf } from '../lib/settlementStand.js';
import { withoutAges } from '../domain/people/ageStaysHere.js';
import { FIRST_CHOICE, enhanceChoiceOf } from '../config/enhanceChoices.js';
import { creditsOpen } from '../lib/launchGate.js';
import { ordered, priceMoved, quoted } from '../lib/enhanceEvents.js';
import './enhancedFollows.js';

/** What the server is asked with, loaded once for every question. */
const server = loadOnce(() => import('../lib/enhanceServer.js'));

const CHOICE_KEY = 'sf:enhance:choice';
const rememberedChoice = () => {
  try { return enhanceChoiceOf(window.localStorage.getItem(CHOICE_KEY))?.key ?? FIRST_CHOICE; } catch { return FIRST_CHOICE; }
};

/** @typedef {{ of: string, status: 'working' | 'ready' | 'failed', choices: Record<string, number> }} Price */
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
  /** @type {Record<string, { choice: string, madeAt: string, creditsBack?: number }>} what was finished in this visit */ finished: {},
  /** @type {null | { had: number | null }} back from the checkout, its credits not here yet */ paid: null,
  /** @type {Record<string, string | null>} the earlier enhancement each settlement's next one goes on from */ from: {},
  /** the earlier one was gone when it was asked for: the order says so once */ fromGone: false,
  /** what the last press was refused with, in the page's words @type {string | null} */ refusal: null,
  /** this account may buy and enhance before everybody else (the server's word in the quote) */ openToMe: false,
  /** @type {Record<string, boolean>} a run that goes on with the server while no page here receives it */ away: {},
  /** @type {null | DeskLine} */ line: null,
});

export const useEnhanceDesk = create(() => ({ ...EMPTY, choice: rememberedChoice() }));
/** Whether credits are bought and spent here: for everybody, or for this account before everybody else (the server's word). */
export const useCreditsOpen = () => useEnhanceDesk((s) => s.openToMe) || creditsOpen();
const desk = () => useEnhanceDesk.getState();
const lay = (/** @type {any} */ next) => useEnhanceDesk.setState(next);

/** @param {string} key */
export function chooseCare(key) {
  if (!enhanceChoiceOf(key)) return;
  lay({ choice: key, risen: false, refusal: null });
  try { window.localStorage.setItem(CHOICE_KEY, key); } catch { /* a browser that keeps nothing holds it for the visit */ }
}

// ── THE PRICE ────────────────────────────────────────────────────────────────
/** The earlier enhancement this settlement's next one goes on from, or null. @param {string} saveId @returns {string | null} */
export const continuesFrom = (saveId) => desk().from[saveId] ?? null;
const FROM_KEY = 'sf:enhance:from:';
/** Chosen on the page, and kept in this browser until the enhancement is ordered. @param {string} saveId @param {string | null} id */
export function chooseFrom(saveId, id) {
  lay((/** @type {any} */ s) => ({ from: { ...s.from, [saveId]: id }, risen: false, refusal: null, fromGone: false }));
  try { if (id) window.localStorage.setItem(FROM_KEY + saveId, id); else window.localStorage.removeItem(FROM_KEY + saveId); } catch { /* held for the visit */ }
}
/** What this browser remembers of it, read once as the page opens. @param {string} saveId */
export function rememberFrom(saveId) {
  if (saveId in desk().from) return;
  let id = null;
  try { id = window.localStorage.getItem(FROM_KEY + saveId); } catch { /* none */ }
  lay((/** @type {any} */ s) => ({ from: { ...s.from, [saveId]: id } }));
}
/** The earlier one is gone: none is chosen, and the price is asked for anew. @param {string} saveId @param {any} settlement */
function letFromGo(saveId, settlement) {
  chooseFrom(saveId, null);
  lay({ fromGone: true });
  askPrice(saveId, settlement);
}

/** Asks for the price of a settlement as it stands: once, and again only where it failed and is asked for `anew`. @param {string} saveId @param {any} settlement */
export function askPrice(saveId, settlement, { anew = false } = {}) {
  const from = continuesFrom(saveId);
  const of = `${standOf(settlement)}|${from ?? ''}`;
  const held = desk().prices[saveId];
  if (held?.of === of && !(anew && held.status === 'failed')) return;
  const put = (/** @type {Partial<Price>} */ price) => lay((/** @type {any} */ s) => ({ prices: { ...s.prices, [saveId]: { of, choices: {}, ...price } } }));
  put({ status: 'working' });
  const stands = () => desk().prices[saveId]?.of === of && desk().prices[saveId]?.status === 'working';
  const asked = Date.now();
  const told = (/** @type {boolean} */ ok) => quoted(ok, settlement?.tier, Date.now() - asked);
  server().then((ask) => ask.quoteEnhancement(saveId, settlement, from))
    .then((quote) => { told(true); if (!stands()) return; put({ status: 'ready', choices: quote.choices }); if (quote.open) lay({ openToMe: true }); })
    .catch((error) => {
      if (!stands()) return;
      if (from && error?.code === 'continues_unknown') { letFromGo(saveId, settlement); return; }
      console.warn('[enhancement] the price', error);
      told(false);
      put({ status: 'failed' });
    });
}

/** What a choice costs now, in credits; null while no price stands. @param {Price | undefined} price @param {string} choice @returns {number | null} */
export const costOf = (price, choice) => (price?.status === 'ready' ? price.choices[choice] ?? null : null);

// ── THE KEPT DOSSIERS ────────────────────────────────────────────────────────
/** Reads the list of a settlement's enhancements, once a visit; `anew` after a reading that failed. @param {string} saveId */
export function readKept(saveId, { anew = false } = {}) {
  if (desk().kept[saveId] && !anew) return;
  server().then((ask) => ask.listEnhancements(saveId))
    .then((rows) => {
      lay((/** @type {any} */ s) => {
        const newer = (s.kept[saveId]?.rows || []).filter((/** @type {KeptRow} */ r) => !rows.some((o) => o.id === r.id)); // one that landed while the list was read
        return { kept: { ...s.kept, [saveId]: { status: 'ready', rows: [...newer, ...rows] } } };
      });
      if (rows[0]?.laid === false) void layMissed(saveId, rows[0]);
    })
    .catch((error) => {
      console.warn('[enhancement] the kept dossiers', error);
      lay((/** @type {any} */ s) => ({ kept: { ...s.kept, [saveId]: { status: 'failed', rows: s.kept[saveId]?.rows || [] } } }));
    });
}

// ── A RUN WHOSE READER WAS NOT THERE ─────────────────────────────────────────
const RUN_KEY = 'sf:enhance:run:';
/** This browser remembers that a run was begun here, until its end is known. @param {string} saveId @param {boolean} on */
const remembersRun = (saveId, on) => { try { if (on) window.localStorage.setItem(RUN_KEY + saveId, '1'); else window.localStorage.removeItem(RUN_KEY + saveId); } catch { /* the server knows */ } };
const beganHere = (/** @type {string} */ saveId) => { try { return window.localStorage.getItem(RUN_KEY + saveId) === '1'; } catch { return false; } };
/** How often the server is asked how a run goes. */
const ASK_MS = 5000;
/** @type {Record<string, number>} by enhancement: the credits that came back for what could not be written */
const back = {};
/** @type {Set<string>} being laid now */
const laying = new Set();

/** A finished text that no page received, laid by itself, once. @param {string} saveId @param {KeptRow} row */
async function layMissed(saveId, row) {
  const store = heldStore();
  const saved = store?.getState().savedSettlements?.find((/** @type {any} */ s) => String(s.id) === saveId);
  if (!store || !saved || laying.has(row.id) || store.getState().aiLoading) return;
  laying.add(row.id);
  try {
    const [ask, run] = await Promise.all([server(), import('./enhanceRun.js')]);
    const held = saved.aiData?.enhancement;
    if (held?.id === row.id || (held && String(held.made_at) > row.madeAt)) { await ask.markLaid(row.id); return; }
    const { narration } = await ask.readEnhancementCopy(row.id);
    if (!narration?.aiSettlement) return;
    await run.layEnhancement(store.getState, /** @type {any} */ (store.setState), saveId, { result: narration.aiSettlement, enhancement: narration.enhancement, madeAt: row.madeAt });
    lay((/** @type {any} */ s) => ({ finished: { ...s.finished, [saveId]: { choice: row.choice, madeAt: row.madeAt, creditsBack: back[row.id] } } }));
  } catch (error) {
    console.warn('[enhancement] the finished text was not laid', error); tellBroken('edit.enhanced', error);
  } finally { laying.delete(row.id); }
}

/** @type {Set<string>} asked for now */
const asking = new Set();
/**
 * How a run of this settlement stands with the server: one at work is shown as working, one that finished is laid, one given back is said once.
 * @param {string} saveId
 */
export async function takeUpRun(saveId) {
  const store = heldStore();
  if (!store || asking.has(saveId) || store.getState().aiLoading) return;
  asking.add(saveId);
  const away = (/** @type {boolean} */ on) => { if (!!desk().away[saveId] !== on) lay((/** @type {any} */ s) => ({ away: { ...s.away, [saveId]: on } })); };
  try {
    const ask = await server();
    for (;;) {
      const watched = !!desk().away[saveId] || beganHere(saveId);
      const { state, enhancement, creditsBack } = await ask.askRun(saveId);
      if (state === 'working') {
        away(true);
        await new Promise((resolve) => { setTimeout(resolve, ASK_MS); });
        if (String(store.getState().activeSaveId) !== saveId) return; // nobody looks: the next visit asks again
        continue;
      }
      away(false);
      remembersRun(saveId, false);
      if (!watched) return;
      if (enhancement && creditsBack) back[String(enhancement.id)] = creditsBack;
      if (state === 'finished' && enhancement) readKept(saveId, { anew: true });
      if (state === 'given_back') {
        const [{ NOT_FINISHED }, { rereadCreditBalance }] = await Promise.all([import('../lib/narrationWords.js'), import('./aiRequestLifecycle.js')]);
        store.getState().setAiError(NOT_FINISHED);
        rereadCreditBalance(store.getState);
      }
      return;
    }
  } catch (error) {
    console.warn('[enhancement] how the run stands', error);
  } finally { asking.delete(saveId); }
}
/** A saved settlement is opened by its maker: what finished while they were away is laid, and a run begun here is looked after. @param {string} saveId */
export function lookAfterRun(saveId) {
  readKept(saveId);
  if (beganHere(saveId)) void takeUpRun(saveId);
}

/** Whether the page "Exports" stands: wherever credits are open, and otherwise where an enhancement was made, whose PDFs stay its maker's. @param {string | null} saveId */
export const useExportsStand = (saveId) => { const any = useEnhanceDesk((s) => !!(saveId && s.kept[saveId]?.rows.length)); return useCreditsOpen() || any; };
/** While credits are closed, the maker's own GM’s Tab asks once whether they are open to this account, and which enhancements stand. @param {string} saveId @param {any} settlement */
export function askWhileClosed(saveId, settlement) {
  if (creditsOpen()) return;
  readKept(saveId);
  if (!desk().prices[saveId]) askPrice(saveId, settlement);
}

// ── THE POP-UPS ──────────────────────────────────────────────────────────────
export const openOrder = () => lay({ open: 'order', risen: false, refusal: null });
export const openCredits = () => lay({ open: 'credits' });
export const closeSheet = () => { if (!desk().pressing) lay({ open: null, risen: false, refusal: null, fromGone: false, paid: null }); };
/** The page says what stands beside "Enhance" in the bookmark while it is open; null when it closes. @param {DeskLine | null} line */
export const tellLine = (line) => lay({ line });

/** @type {null | ((tab: 'ai_notes' | 'exports') => void)} */
let toPage = null;
/** @type {null | 'bookmark' | 'page'} which press led to the page */
let cameBy = null;
/** The dossier that is open says how its pages "Enhancement" and "Exports" are reached. @param {(tab: 'ai_notes' | 'exports') => void} open @returns {() => void} */
export function holdEnhancementPage(open) {
  toPage = open;
  return () => { if (toPage === open) toPage = null; };
}
/** Every press that asks for an enhancement leads here, so that credits are spent in one place, where the price stands. */
export const openEnhancementPage = () => { cameBy = 'bookmark'; toPage?.('ai_notes'); };
/** The same press where it stands on a page. */
export const openEnhancementFromPage = () => { cameBy = 'page'; toPage?.('ai_notes'); };
/** Asked once by the page as it opens: which press led to it; none did where its name was pressed at the head. */
export const arrivedBy = () => { const by = cameBy ?? 'head'; cameBy = null; return by; };
export const openExportsPage = () => toPage?.('exports');

// ── THE PRESS ────────────────────────────────────────────────────────────────
/**
 * The order's gold press, and the only one that spends. The order stands until the server has begun; a price that rose is shown in it and asks
 * for a second press, with nothing charged. What is sent is what the server holds: while a change of the settlement is on its way there, the
 * press waits for it, as a snapshot does.
 * @param {string} saveId
 */
export async function pressEnhance(saveId) {
  const store = heldStore();
  const { choice, prices, pressing } = desk();
  const credits = costOf(prices[saveId], choice);
  if (!store || pressing || credits == null) return;
  lay({ pressing: true, risen: false, refusal: null });
  const [{ changeOnItsWay }, { VERSION_REFUSALS }] = await Promise.all([import('./wholeStateWrite.js'), import('../copy/versions.js')]);
  if (changeOnItsWay(store.getState(), saveId)) { lay({ pressing: false, refusal: VERSION_REFUSALS.waiting }); return; }
  const from = continuesFrom(saveId);
  const begun = () => { if (desk().pressing) lay({ pressing: false, open: null, paid: null }); };
  const row = store.getState().savedSettlements?.find((/** @type {any} */ s) => String(s.id) === saveId);
  const sent = store.getState().settlement;
  /** @type {any} */
  let end = null;
  let counted = false;
  const count = () => {
    if (counted) return;
    counted = true;
    ordered({ choice, credits, again: !!row?.aiData?.enhancement, words: row?.aiData?.dossierNotes?.aiGuidance, own: row?.dossier_edits?.length ?? 0 });
  };
  try {
    end = await store.getState().requestNarrative(row?.id ?? saveId, { choice, quotedCredits: credits, ...(from ? { continuesFrom: from } : {}), onBegun: () => { begun(); count(); remembersRun(saveId, true); if (from && continuesFrom(saveId) === from) chooseFrom(saveId, null); } });
  } finally {
    if (end?.priceNow == null && !end?.fromGone) begun();
  }
  if (end?.fromGone) { lay({ pressing: false }); letFromGo(saveId, sent); return; }
  if (end?.priceNow != null) {
    priceMoved(choice, end.priceNow);
    lay((/** @type {any} */ s) => ({
      pressing: false, risen: true,
      prices: { ...s.prices, [saveId]: { ...s.prices[saveId], choices: { ...s.prices[saveId].choices, [choice]: end.priceNow } } },
    }));
    return;
  }
  if (end?.away) { lay((/** @type {any} */ s) => ({ away: { ...s.away, [saveId]: true } })); void takeUpRun(saveId); return; }
  remembersRun(saveId, false);
  if (!end) return;
  if (end.enhancement?.id != null) {
    const kept = { id: String(end.enhancement.id), madeAt: String(end.enhancement.made_at), choice: String(end.enhancement.choice ?? choice), credits: Number(end.enhancement.credits) || 0, laid: true };
    lay((/** @type {any} */ s) => ({
      kept: { ...s.kept, [saveId]: { status: s.kept[saveId]?.status ?? 'ready', rows: [kept, ...(s.kept[saveId]?.rows || []).filter((/** @type {KeptRow} */ r) => r.id !== kept.id)] } },
      ...(end.result ? { finished: { ...s.finished, [saveId]: { choice: kept.choice, madeAt: kept.madeAt, creditsBack: end.creditsBack } } } : null),
    }));
  } else if (end.kept === false && end.result) {
    const madeAt = new Date().toISOString();
    const copy = { name: sent?.name, tier: sent?.tier, data: withoutAges(sent), dossier_edits: row?.dossier_edits || [], narration: { aiSettlement: end.result, aiDailyLife: null } };
    lay((/** @type {any} */ s) => ({ loose: { ...s.loose, [saveId]: { madeAt, copy } }, finished: { ...s.finished, [saveId]: { choice, madeAt, creditsBack: end.creditsBack } } }));
  }
}

whenStoreHeld((store) => store.subscribe((state, before) => {
  const was = before.auth?.user?.id ?? null;
  if (was !== null && (state.auth?.user?.id ?? null) !== was) lay({ ...EMPTY });
}));

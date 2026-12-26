/**
 * generateSettlementPDF — entry point that builds and downloads the dossier PDF.
 *
 * Replaces the legacy hand-painted jsPDF generator with a thin wrapper around
 * @react-pdf/renderer. The actual layout lives in src/pdf/SettlementPDF.jsx
 * and its supporting primitives / sections under src/pdf/.
 *
 * Signature is backward-compatible — existing callers may invoke
 *   generateSettlementPDF(settlement)
 * and get a clean dossier. To export the AI narrative edition, callers should
 * pass:
 *   generateSettlementPDF(settlement, { aiSettlement, narrativeMode: true })
 *
 * The function is async and resolves once the browser download has been
 * triggered.
 *
 * THE PLAYERS' PDF is a second entry of this module, `generatePlayersPDF(opened, { now, creationDate, fileName })`: it takes the opened answer
 * of the private link and refuses any other record; the entry above prints the maker's own and refuses the players' variant.
 *
 * ── F41: rendering happens in a Web Worker ──────────────────────────────────
 * @react-pdf's toBlob() runs its reconcile + layout + serialization
 * synchronously — a multi-second MAIN-THREAD freeze on a large dossier. The
 * render now lives in src/utils/pdfRender.worker.js: this module normalizes the
 * settlement, posts the (plain-data) props to the worker, and receives the
 * finished Blob back. The page stays interactive; the caller's existing
 * `exporting` spinner state paints and animates normally throughout.
 *
 * The original blocker — @react-pdf's browser build reads `window.*`
 * unguarded, and `window` is undefined in a worker — is solved by
 * src/utils/pdfWorkerShim.js (aliases `window` to the worker global before the
 * vendor bundle evaluates).
 *
 * Fallback doctrine: the main-thread path survives ONLY for environments where
 * the worker cannot be CONSTRUCTED (no Worker global, CSP worker-src block,
 * script-level load/eval failure, non-cloneable props), or where a constructed
 * worker goes SILENT past its deadline (PDF_WORKER_TIMEOUT_MS — a worker that
 * neither answers nor errors is unusable in exactly the same sense, and was the
 * one failure mode with no handler: its pending render never settled and the
 * export kept a spinner forever). That is feature detection, not user-agent
 * sniffing. A render error INSIDE a healthy worker propagates as an export
 * failure — the same document would fail identically on the main thread, so
 * retrying there would just freeze the page before showing the same error.
 *
 * Lazy-chunk contract (tests/build/vendorPdfLazy.test.js): this module has NO
 * static import of @react-pdf/renderer. The worker carries its own bundle of
 * the PDF stack (fetched when the worker is constructed, i.e. on first
 * export); the main-thread fallback reaches vendor-pdf via dynamic import()
 * only. Nothing here can drag PDF vendor bytes into first paint.
 */
import React from 'react';
import { foldSeat, openSettlement } from '../domain/openSettlement.js';
// ⭐ THE MOUNTED STATE PROSE, BUILT HERE AND NOT IN THE DOCUMENT (owner order "impliment
// every fix", 2026-09-18). `src/pdf/**` renders INSIDE the worker, whose bundle is fetched
// during the export the user is already waiting on; the corpus leaves behind this builder are
// ~300 kB and have no business in it. Building on the caller's thread and posting STRINGS
// keeps the worker bundle exactly the size it was, keeps the props structured-cloneable, and
// keeps the first-paint closure that tests/build/vendorPdfLazy.test.js prices untouched —
// this module is only ever reached by dynamic import().
import { buildPrintProse } from '../domain/display/stateProse/printProse.js';
// THE CARDS' QUOTES (S-G1, G1-5), the same: the voices' plan and its lines load with this module (itself reached only by
// dynamic import, so never on the first paint: tests/build/voicesLinesLazy.test.js), and the worker gets strings.
import { printedQuotesOf, rootsLineOf, bondLineOf } from '../domain/voices/voicePlan.js'; import { personCardId } from '../domain/voices/cardIds.js'; import { townRumorWordsOf } from '../domain/rumors/rumorWords.js'; // PRINTED MEASURE 1: the two lines and the rumors
import { withOwnWords } from '../domain/editKit/ownWords.js'; import { printRecordOf } from '../domain/display/printRecord.js'; // SURVEY S-A-2
import { printedSaysOf } from '../lib/powerSays.js';
import { saysOf } from '../lib/powerSaysRead.js';
// THE SHEET, THE PICTURES AND THE TWO COMPOSED PAGES (2026-12-26): the choice kept on this device, read here so that no caller hands it
// over; the pictures fetched on this thread, before the worker is asked; Magic and Traditions as the maker's own pages show them.
import { useStore } from '../store/index.js';
import { printSheetNow } from '../lib/printSheet.js';
import { printArtFor } from '../lib/printArt.js';
import { printedMagicOf, printedTiesOf, printedTraditionsOf } from '../lib/printedPages.js';
import { playersPagesOf } from './playersPages.js';
import { governanceStressTypesOf } from '../domain/display/governanceAccount.js';
import { resolvePrimaryStress } from '../generators/stressPriority.js';
import { slugify } from '../kernel/slugify.js';
import { track, EVENTS } from '../lib/analytics.js';
import { captureFingerprint } from '../lib/researchCapture.js';
import { searchLetters } from '../lib/searchLetters.js'; // a file's name stands in plain letters (R92)

/** duration_band vocabulary (taxonomy §Banding): lt_5s · 5_15s · 15_60s · 1_5m · 5_30m · gt_30m */
function durationBand(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n < 0) return 'unknown';
  if (n < 5000) return 'lt_5s';
  if (n < 15000) return '5_15s';
  if (n < 60000) return '15_60s';
  if (n < 300000) return '1_5m';
  if (n < 1800000) return '5_30m';
  return 'gt_30m';
}

// ── Worker lifecycle ─────────────────────────────────────────────────────────
// ONE WORKER, ONE DOCUMENT (2026-12-26). The worker used to live on between two exports to save the second one its start. But the
// renderer's fonts remember what the first document drew: after a short document the next one lost full stops from its text and broke
// lines inside a word. So each export takes a worker that has drawn nothing, and ends it when its file, its failure or its deadline
// has come. The bundle and the font files come from the browser's own cache the second time.
// While the panel "Export dossier" is open one worker may stand ready, started and idle, so that a press does not wait for the start
// (`readyPdfWorker`, `dropIdlePdfWorker`); there is never more than that one.
// `workerBroken` latches construction/script-level failure so we don't re-pay a doomed construction attempt on every export.
let idleWorker = null;
let workerBroken = false;

/**
 * The worker's DEADLINE. Every way the worker can FAIL is already handled — a
 * rejected message, a construction failure, a script-level `onerror` — but the one
 * thing it could not fail at was SILENCE: a worker that never answers left
 * the caller's await unsettled forever, so the export
 * kept its spinner with no error and no fallback.
 *
 * Sized against a MEASURED render, not a guess: tests/pdf/fullDocByteRender.test.js
 * records a real full-document byte render at 30,013 ms under full-suite CPU
 * contention. Four times that is generous for a slow device on a large dossier while
 * still bounding the hang. Exported so a pin can assert the deadline without
 * hard-coding a number that would drift away from this one.
 */
export const PDF_WORKER_TIMEOUT_MS = 120_000;

// Marker for "the worker path is unusable in this environment" — routes the
// caller to the main-thread fallback, as distinct from a real render error
// (which propagates to the user).
const workerUnavailable = (err) => Object.assign(err, { pdfWorkerUnavailable: true });

const endWorker = (worker) => { try { worker.terminate(); } catch { /* already gone */ } };

/** A worker that has drawn nothing, or null where none can be had. */
function startPdfWorker() {
  if (workerBroken) return null;
  if (typeof Worker !== 'function') {
    workerBroken = true;
    return null;
  }
  try {
    // Vite worker syntax — the URL is statically analyzable, so the worker
    // (and the PDF stack inside it) is emitted as its own lazily-fetched
    // asset, never part of the first-paint graph.
    return new Worker(
      new URL('./pdfRender.worker.js', import.meta.url),
      { type: 'module' },
    );
  } catch (err) {
    console.warn('[PDF export] worker construction failed; falling back to main thread:', err);
    workerBroken = true;
    return null;
  }
}

// 'error' fires for SCRIPT-LEVEL failures — the worker module failed to
// load or evaluate (CSP, a bundling regression, a global-scope crash the
// shim didn't cover). That is "construction failed" in spirit: tear the
// worker down and latch broken; a render it held falls back.
function workerScriptFailed(worker, event) {
  console.warn('[PDF export] worker script failure; falling back to main thread:', event?.message);
  workerBroken = true;
  endWorker(worker);
}

/** The panel is open: a worker stands ready for the press. Nothing where one stands already or none can be had. */
export function readyPdfWorker() {
  if (idleWorker) return;
  const worker = startPdfWorker();
  if (!worker) return;
  idleWorker = worker;
  worker.onerror = (event) => { idleWorker = null; workerScriptFailed(worker, event); };
}

/** The panel is gone: the worker nobody asked anything of is ended. One that draws is not idle and draws on. */
export function dropIdlePdfWorker() {
  if (idleWorker) endWorker(idleWorker);
  idleWorker = null;
}

/**
 * Render in a worker of its own. Resolves to the PDF Blob, or rejects:
 *   - with `err.pdfWorkerUnavailable` set → caller should use the fallback
 *   - otherwise → a real render failure; propagate to the user.
 * Returns null (without a Promise) when the worker path is already known to
 * be unusable, so the caller goes straight to the fallback.
 */
function renderPdfBlobInWorker(props) {
  const worker = idleWorker || startPdfWorker();
  idleWorker = null;
  if (!worker) return null;
  return new Promise((resolve, reject) => {
    // The render's clock. A silent worker is treated EXACTLY as `onerror`
    // treats a script-level failure — tear it down, latch it broken — so the
    // caller takes the SAME main-thread fallback it already takes and the user
    // gets their dossier instead of a spinner. Latching matters: a wedged
    // worker costs the deadline ONCE, not once per export for the session.
    const timer = setTimeout(() => {
      console.warn(`[PDF export] worker exceeded ${PDF_WORKER_TIMEOUT_MS}ms; falling back to main thread`);
      workerBroken = true;
      endWorker(worker);
      reject(workerUnavailable(new Error(`PDF render exceeded ${PDF_WORKER_TIMEOUT_MS}ms in the worker`)));
    }, PDF_WORKER_TIMEOUT_MS);
    worker.onmessage = (event) => {
      const { ok, blob, error, name, stack } = event.data || {};
      clearTimeout(timer);
      endWorker(worker); // it has drawn: it draws nothing more
      if (ok) resolve(blob);
      else reject(Object.assign(new Error(error || 'PDF render failed in worker'), name && { name }, stack && { stack }));
    };
    worker.onerror = (event) => {
      clearTimeout(timer);
      workerScriptFailed(worker, event);
      reject(workerUnavailable(new Error(event?.message || 'PDF worker script failed')));
    };
    try {
      worker.postMessage({ props });
    } catch (err) {
      // DataCloneError — a caller smuggled something non-serializable into
      // the options. The main-thread path can still render it (no clone
      // boundary there), so treat as worker-unavailable for this export.
      clearTimeout(timer);
      endWorker(worker);
      reject(workerUnavailable(err));
    }
  });
}

/**
 * Main-thread fallback — the pre-F41 render path, kept ONLY for environments
 * where the worker cannot be constructed. Everything heavy arrives via
 * dynamic import() so vendor-pdf stays lazy (and is simply never fetched on
 * the main thread when the worker path works).
 */
async function renderPdfBlobOnMainThread(props) {
  // The caller flips its `exporting` spinner state synchronously on click,
  // but React hasn't committed/painted that yet when this async fn runs;
  // yield two animation frames so the browser paints the spinner BEFORE the
  // render freezes the main thread. No-op in non-DOM test envs.
  await new Promise(resolve => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    } else {
      setTimeout(resolve, 0);
    }
  });
  // ⛔ THE VENDOR GLOBALS, ON THIS PATH TOO. The worker imports pdfWorkerShim first
  // for `window`; the `Buffer` half of that shim is NOT worker-specific — the missing
  // global is read by @react-pdf/layout's image path wherever it runs, so the main
  // thread needs it exactly as much (see the shim's docblock). Dynamic, and awaited
  // BEFORE the renderer resolves, so the eager first-paint closure is untouched and
  // the global is in place before any render reads it.
  await import('./pdfWorkerShim.js');
  const [{ pdf }, { SettlementPDF }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('../pdf/SettlementPDF.jsx'),
  ]);
  return pdf(React.createElement(SettlementPDF, props)).toBlob();
}

/**
 * The DM's authored rites as the PDF document reads them (POINT 128 U3 (b)): only the authored fields, as plain strings, so
 * the worker's structured clone carries them; null when the library is absent or empty.
 * @param {unknown} customTraditions @returns {Array<{ id?: string, name?: string, motifElement?: string, motifAct?: string, epithet?: string }>|null}
 */
function customRitesForPrint(customTraditions) {
  if (!Array.isArray(customTraditions)) return null;
  // id and name stay absent when absent: adaptCustomTradition keys the row `custom:${id ?? name}`, as the quotes' plan does
  const str = (v) => (v == null ? undefined : String(v));
  const rows = customTraditions.filter((c) => c && typeof c === 'object').map((c) => ({
    id: str(c.id), name: str(c.name), motifElement: str(c.motifElement), motifAct: str(c.motifAct), epithet: str(c.epithet),
  }));
  return rows.length ? rows : null;
}

/**
 * THE PERSON CARDS' TWO LINES, as the maker's page prints them (`CardRoots`): the person card's id to its roots' line and its
 * bond's line, each a string or null; a person with neither has no entry. Plain data for the worker.
 * @param {any} s the record the document prints @returns {Record<string, { roots: string | null, bond: string | null }>}
 */
function printedCardLinesOf(s) {
  /** @type {Record<string, { roots: string | null, bond: string | null }>} */ const out = {};
  for (const npc of Array.isArray(s?.npcs) ? s.npcs : []) {
    const id = personCardId(npc);
    if (!id || !npc || typeof npc !== 'object') continue;
    const roots = rootsLineOf(s, npc) || null;
    const bond = bondLineOf(s, npc) || null;
    if (roots || bond) out[id] = { roots, bond };
  }
  return out;
}

/** The sheet this device keeps, else the region's on vellum; a store that cannot be read is a device that keeps none. */
function keptSheet() {
  let prefs = null;
  try { prefs = useStore.getState().displayPrefs; } catch { /* no store here */ }
  return printSheetNow(prefs);
}

/** The document drawn: in a worker of its own, or here where none can be had. */
async function renderedBlob(props) {
  let blob;
  try {
    blob = await renderPdfBlobInWorker(props);
  } catch (err) {
    if (!err?.pdfWorkerUnavailable) throw err; // real render failure — surface it
    blob = null;
  }
  return blob || renderPdfBlobOnMainThread(props);
}

/** The file into the browser's hands, under its name. */
function handOver(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * THE PLAYERS' PDF: what a reader of the private link sees, on paper. `opened` is that link's answer, opened by the page's own door
 * (`lib/gallery.js :: fetchPartyLinkDossier`) and handed on whole: no store, no maker's record, no campaign is asked for a word. Anything else is
 * refused with a `NotAReadersCopyError` before a picture is fetched. The device's store gives the size of the sheet and the paper, and no more.
 * @param {any} opened
 * @param {{ now?: string | null, creationDate?: Date | null, fileName?: string | null }} [options] the day printed on the cover, the same day as a
 *   date, the file's whole name
 */
export async function generatePlayersPDF(opened, { now = null, creationDate = null, fileName = null } = {}) {
  const pages = playersPagesOf(opened);
  const startedAt = Date.now();
  const { sheetSize, paper } = keptSheet();
  const art = await printArtFor({ paper, tier: pages.settlement.tier });
  const blob = await renderedBlob({ ...pages, variant: 'players', sheetSize, paper, art, now, creationDate });
  handOver(blob, fileName || 'Settlement, for the players.pdf');
  try {
    track(EVENTS.PDF_EXPORT_COMPLETED, { scope: 'settlement', narrative_mode: !!pages.settlement.thesis, canon_phase: 'draft', duration_band: durationBand(Date.now() - startedAt) });
  } catch { /* analytics never breaks export */ }
}

export async function generateSettlementPDF(settlement, options = {}) {
  const {
    aiSettlement = null,
    aiDailyLife = null,
    narrativeMode = false,
    // Campaign-state engine extras — when present, the PDF emits the
    // SystemStateSnapshot chapter (always) and the Timeline chapter
    // (canon mode only). Optional; PDFs from before this feature still
    // render cleanly without them.
    systemState = null,
    eventLog = [],
    phase = 'draft',
    // The LIVE campaign world ({ worldState, regionalGraph, settlements?,
    // nameById? } — PLAIN, structured-cloneable data so the worker path (F41) is
    // preserved; never a nameFor function). Threaded ONLY for premium exports;
    // null ⇒ no live-campaign Faith & War chapter.
    campaign = null,
    // The faith premium seam (mirrors the screen's FaithSection). Only a
    // premium / elevated export unlocks the Faith & War chapter. Default false ⇒
    // free / lapsed / anon exports never carry deity names.
    faithUnlocked = false,
    // Audit recommendation: export variants. Default preserves the previous
    // behavior so any pre-existing caller gets the same PDF it always got.
    variant = 'canon_dossier',
    // Founder Lifetime exporters get a "Founder Edition" badge on the
    // cover. The flag is read at export time so revoking founder status
    // (refund, etc.) immediately stops the badge appearing on new
    // exports. Existing exported PDFs are obviously unchanged.
    isFounder = false,
    // Anonymous / unauthenticated exporters get a small parchment-stripe
    // watermark in the cover footer. Used by the single-dossier success
    // page (no account) and any other unauthenticated PDF path. Real
    // accounts (even Wanderer/free) get clean exports. The watermark
    // discourages bulk scraping of the anonymous homepage hero for
    // resale and signals "free preview" without being obnoxious.
    isAnonymous = false,
    // ⚠ THE REPRODUCIBILITY SEAM. SettlementPDF has accepted an injectable `now`
    // (the printed cover label) since the export-date seam landed, but this
    // function — the one every export surface actually calls — never accepted or
    // forwarded it, so the seam was reachable ONLY from tests that construct
    // SettlementPDF directly. `creationDate` is the document-metadata half:
    // react-pdf defaults it to `new Date()`, so two exports of ONE unchanged
    // settlement differed in bytes with no way for a caller to hold them still.
    // Both default to null ⇒ wall clock, exactly as before.
    now = null,
    creationDate = null,
    // ONE PLAN ON EVERY SURFACE (S-G1 V-4 (F), R3-6): the store's `customContent.traditions` the screen plans with. The
    // FROZEN card passes it too, and nothing else live (POINT 128 U5, the owner's decision (5): the DM's authored rites
    // are what they made). Null ⇒ the born traditions alone.
    customTraditions = null,
    // row 1223: the maker's own words (the row's `dossier_edits`), laid last over the record and the narrated one, in plain words
    dossierEdits = null,
    // the whole name of the file, where the caller has one (the two PDFs of an enhancement, utils/enhancementPdf.js)
    fileName = null,
    // THE SHEET: 'A4' or 'LETTER', 'vellum' or 'plain'. No caller hands either: without them the export takes what the panel
    // "Export dossier" keeps on this device, and where nothing was chosen the size of the region on vellum (lib/printSheet.js).
    sheetSize = null,
    paper = null,
  } = options;

  if (variant === 'players') throw new Error('The players\' PDF is made by generatePlayersPDF, from a reader\'s copy.');
  const startedAt = Date.now();

  const kept = keptSheet();
  const sheet = { sheetSize: sheetSize || kept.sheetSize, paper: paper || kept.paper };
  // asked for first, so that they come while the words are read; it never throws and gives null for a picture that does not come
  const artComing = printArtFor({ paper: sheet.paper, tier: settlement?.tier, notes: phase === 'canon' || !!narrativeMode });

  // Run the canonical-shape adapter at the export boundary. Saves loaded
  // from before Phase 6 don't yet carry version stamps; normalizing here
  // means every PDF chapter can rely on the canonical contract without
  // each section adding its own defensive guards. It also keeps the props
  // posted to the worker plain, structured-cloneable data.
  // SURVEY S-A-2: the stored lines re-answered on the final record HERE, on the caller's thread (display/printRecord.js),
  // so the worker is handed the gated record and carries no table.
  const normalizedSettlement = printRecordOf(openSettlement(settlement), { audience: 'owner' });

  // ⭐ THE CARDS' QUOTES, BUILT HERE AND NOT IN THE DOCUMENT (S-G1; the chair's G1-5: the PDF worker carries no lines),
  // as `stateProse` is: the plan runs on THIS thread and the worker is handed the quotes it prints as plain strings,
  // never a liar's line. A plan that throws prints no quote; the export itself never fails for it.
  let voiceQuotes;
  try {
    voiceQuotes = printedQuotesOf(normalizedSettlement, { customTraditions });
  } catch {
    voiceQuotes = null;
  }
  // WHAT EACH POWER SAYS, chosen here as the quotes are, by the page's own reading; a reading that fails prints none.
  let powerSays;
  try {
    powerSays = printedSaysOf(normalizedSettlement, saysOf(normalizedSettlement));
  } catch {
    powerSays = null;
  }

  // THE PERSON CARDS' TWO LINES (the owner's order of 2026-12-14, N-145 point 5 (a); PRINTED MEASURE 1): the roots' line
  // and the bond's line the maker's page prints for each person, built HERE with the page's own functions and handed to
  // the worker as plain strings, as the quotes are. A line that throws is not printed; the export never fails for it.
  let cardLines;
  try {
    cardLines = printedCardLinesOf(normalizedSettlement);
  } catch {
    cardLines = null;
  }
  // THE TOWN'S OWN RUMORS (N-145 point 5 (a)): every rumor the maker's tab shows, as it words it, with the tab's fold (its
  // kind, what is so, the card), as plain strings for the worker. A throw prints no chapter.
  let townRumors;
  try {
    townRumors = townRumorWordsOf(normalizedSettlement).map((w) => ({
      telling: w.telling, heard: w.heard, kind: w.kind, so: w.so, card: { tab: w.card.tab, name: w.card.name },
    }));
  } catch {
    townRumors = null;
  }

  const printed = withOwnWords(normalizedSettlement, dossierEdits);
  // the narrated copy goes through the same step (row 1454)
  const printedNarrated = aiSettlement
    ? withOwnWords(printRecordOf(foldSeat(aiSettlement, { twin: normalizedSettlement }), { audience: 'owner', narrated: true }), dossierEdits)
    : aiSettlement;
  // THE PAGES "MAGIC" AND "TRADITIONS" (lib/printedPages.js), read off the record the site would show: the narrated copy where the export is
  // narrated and the copy is a whole settlement (OutputContainer.jsx :: aiIsFullSettlement). A page that throws is not printed.
  const shown = narrativeMode && (printedNarrated?.name || printedNarrated?.npcs || printedNarrated?.institutions) ? printedNarrated : printed;
  let magic;
  try {
    magic = printedMagicOf(shown, { faithUnlocked });
  } catch {
    magic = null;
  }
  let traditions;
  try {
    traditions = printedTraditionsOf(shown, { customTraditions, nameById: campaign?.nameById });
  } catch {
    traditions = null;
  }

  // THE TIES BETWEEN THE POWERS, as the page Power lists them: an enhancement writes them, and so may the maker. A reading that fails prints none.
  let ties;
  try {
    ties = printedTiesOf(shown);
  } catch {
    ties = null;
  }

  const props = {
    ...sheet,
    art: await artComing,
    magic,
    ties,
    traditions,
    settlement: printed,
    aiSettlement: printedNarrated,
    aiDailyLife,
    narrativeMode,
    systemState,
    eventLog,
    phase,
    campaign,
    faithUnlocked,
    variant,
    isFounder,
    isAnonymous,
    // Both are structured-cloneable (a string and a Date), so the worker path
    // carries them exactly as the main-thread fallback does.
    now,
    creationDate,
    // The screen's fifty-one sentence-rung positions, woven, as `{ tab: { mount: paragraph } }`.
    // Built from the NORMALIZED record so the export and the screen read one shape, and fed
    // the campaign's world state when the export carries one — absent, the two world-fed
    // lenses (DS-STR-2's lifecycle and origin) fall silent, which is what an unplayed world
    // honestly is. Plain strings only, so the worker's structured clone is untouched and the
    // main-thread fallback receives the identical props object.
    // The governance paragraph's primary stress, ranked here (src/pdf may not reach the generators' ranking).
    primaryStress: resolvePrimaryStress(governanceStressTypesOf(normalizedSettlement)),
    voiceQuotes,
    powerSays,
    cardLines,
    townRumors,
    // THE DM'S RITES FOR THE TRADITIONS CHAPTER (POINT 128 U3 (b)): in an unlit town the chapter prints ONLY these, the
    // same library the quotes plan with above. Plain rows (structured-cloneable for the worker); null when none.
    customTraditions: customRitesForPrint(customTraditions),
    stateProse: buildPrintProse(normalizedSettlement, {
      worldState: campaign?.worldState || null,
      // The premium faith seam, so the builder withholds the two deity-naming positions on a
      // free / lapsed / anonymous export exactly as the Faith & War chapter withholds itself.
      faithUnlocked,
    }),
  };

  const blob = await renderedBlob(props);

  // ⚠ CAPPED, AND THROUGH THE ONE PRIMITIVE. This was a ninth hand-inlined copy of
  // the slug idiom (the class tests/lint/slugifyIdiomBaseline.test.js exists to
  // shrink) and the only exporter whose filename was UNCAPPED — a long settlement
  // name became a filename of that length, while generateWorldBook.js:490 caps at
  // 40 through this same primitive and generateCampaignPDF.js caps at 40 by hand.
  //
  // ONE-TIME SHIFT, deliberate: the inline copy STRIPPED THEN LOWERED (`/gi`),
  // while the kernel LOWERS THEN STRIPS. Identical for ASCII; on the exotic cases
  // where they diverge the kernel keeps MORE of the name (U+0130 'İ' lowercases to
  // 'i' + a combining mark and survives as 'i', where strip-first discarded it).
  // The filename is a download label, not a persisted identity, so no join or id
  // depends on the difference.
  //
  // ⚠ THE CAP CAN LAND MID-SEPARATOR. The kernel edge-trims BEFORE applying `max`
  // (its documented contract, and NOT changeable here — several call sites mint
  // PERSISTED ids through the same primitive), so slicing at 40 can leave a
  // trailing '_' and the file would download as `..._cliffs__dossier.pdf`. The
  // re-trim is therefore this caller's business. Both siblings carry the same
  // latent flaw (generateWorldBook.js:490 via `max: 40`, generateCampaignPDF.js
  // via `.slice(0, 40)`); they are OUT OF SCOPE here and recorded for the chair.
  const safeName = slugify(searchLetters(settlement?.name), {
    sep: '_', max: 40, empty: 'settlement', fallback: 'settlement',
  }).replace(/_+$/, '') || 'settlement';
  const suffix = narrativeMode ? '_enhanced' : '_dossier';
  handOver(blob, fileName || `${safeName}${suffix}.pdf`);

  // Export succeeded (download triggered) — emit the success event + structural
  // snapshot. Both are fire-and-forget; a fault here must never surface as an
  // export failure to the caller. captureFingerprint silently skips when no
  // stable uuid is available (anonymous exports).
  try {
    track(EVENTS.PDF_EXPORT_COMPLETED, {
      scope: 'settlement',
      narrative_mode: !!narrativeMode,
      canon_phase: typeof phase === 'string' ? phase : 'draft',
      duration_band: durationBand(Date.now() - startedAt),
    });
    captureFingerprint('exported', settlement, { settlementUuid: options.settlementUuid });
  } catch { /* analytics never breaks export */ }
}

export default generateSettlementPDF;

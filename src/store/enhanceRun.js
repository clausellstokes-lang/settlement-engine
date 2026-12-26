/**
 * store/enhanceRun.js: ONE ENHANCEMENT, FROM ITS PRESS TO THE PAGE (the owner's orders of 2026-12-26). The server makes it whole or gives its credits back,
 * and goes on without its reader; so three things hold here:
 *   - while it works, the page keeps the text it has. Nothing of a run is laid but its finished whole.
 *   - a reader who left, or whose connection broke, has lost nothing: the finished text is kept with the server and laid at the next look, once. A row
 *     that is `laid` is never laid again by itself, so a removed enhancement stays removed.
 *   - what is laid is today's settlement with the new texts (domain/enhancement/enhancedRecord.js), whatever changed while the server wrote.
 *
 * Loaded with the press or with the page, never with the first page.
 */
import {
  aiRequestDisposition, creditsShortWords, FIRST_AI_PROGRESS, LAST_AI_PROGRESS, rereadCreditBalance, resyncCreditBalanceAfterFailure, WRITING_AI_PROGRESS,
} from './aiRequestLifecycle.js';
import { canonPhaseOf, durationBand, errorKindFromError, loadOverlayVerifier, logHardViolations, reportVerifier, runOverlayVerifier } from './aiOverlayLifecycle.js';
import { buildAiDataBlob } from './aiPersistenceEnvelope.js';
import { buildChronicleContextFromSave } from './aiChronicleContext.js';
import { persistSaveUpdate } from './campaignSliceShared.js';
import { layNarration } from './narrationLine.js';
import { CREDITS_UNREAD } from './creditsSlice.js';
import { enhancedRecord, keptEnhancement } from '../domain/enhancement/enhancedRecord.js';
import { settlementFingerprint } from '../lib/settlementFingerprint.js';
import { standOf } from '../lib/settlementStand.js';
import { generateNarrative } from '../lib/ai.js';
import { creditsNotReturnedWords, failureWords, NOT_FINISHED } from '../lib/narrationWords.js';
import { track, EVENTS } from '../lib/analytics.js';
import { endedAction } from '../lib/usage.js';
import { narrationReason } from '../lib/usageReasons.js';

const rowOf = (/** @type {any} */ state, /** @type {unknown} */ saveId) => state.savedSettlements?.find((/** @type {any} */ s) => String(s.id) === String(saveId));

/** The owning campaign's world and the saves beside it, for the short account of what has happened that goes with the settlement. @param {any} state @param {unknown} saveId */
const chronicleWorldFor = (state, saveId) => ({ campaignWorldState: state.getCampaignForSettlement?.(saveId)?.worldState || null, savedSettlements: state.savedSettlements || [] });

/**
 * THE ONE PLACE AN ENHANCEMENT IS LAID: on the row, on the page where it is the settlement that stands open, and in the account.
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {unknown} saveId
 * @param {{ result: any, enhancement: any, madeAt?: string }} made @returns {Promise<any>} the settlement as it was laid, or null where its row has gone
 */
export async function layEnhancement(get, set, saveId, { result, enhancement, madeAt }) {
  const row = rowOf(get(), saveId);
  if (!row?.settlement) return null;
  const kept = keptEnhancement(enhancement);
  const held = row.aiData?.enhancement;
  if (kept && held && held.id !== kept.id && String(held.made_at) > String(kept.made_at)) return null; // a newer one stands already: another page of this account laid it
  const { publicProse: _stamp, ...text } = result;
  const aiSettlement = kept ? enhancedRecord(row.settlement, kept, text) : text;
  const checker = await loadOverlayVerifier();
  const verification = runOverlayVerifier(checker, row.settlement, aiSettlement);
  logHardViolations(verification, 'enhancement');
  const at = madeAt || kept?.made_at || new Date().toISOString();
  const sourceFingerprint = settlementFingerprint(row.settlement);
  if (String(get().activeSaveId) === String(saveId)) {
    set((state) => {
      state.aiSettlement = aiSettlement;
      state.aiDataVersion = new Date(at).getTime();
      state.aiSourceFingerprint = sourceFingerprint;
      state.showNarrative = true;
      state.aiPartialFailure = null;
      state.aiViolations = verification;
    });
  }
  reportVerifier('narrative', verification);
  // the row first and the account after it: what was paid for is on the page in one frame, and an unanswered write is sent again
  const aiData = buildAiDataBlob(rowOf(get(), saveId)?.aiData, { aiSettlement, narrativeMode: 'narrated', narrativeGeneratedAt: at, narrativeSourceFingerprint: sourceFingerprint, enhancement: kept });
  layNarration(get, row.id, aiData);
  const landed = await persistSaveUpdate(row.id, { aiData });
  if (!landed && String(get().activeSaveId) === String(saveId)) set((state) => { state.aiError = 'The enhancement is written, but it is not in your account yet. This browser keeps it and tries again.'; });
  // only once it stands in the account: until then another look may lay it
  if (landed && kept) import('../lib/enhanceServer.js').then((server) => server.markLaid(kept.id)).catch((error) => { console.warn('[enhancement] not marked as laid', error); });
  return aiSettlement;
}

/**
 * The press of the order (store/enhanceDesk.js :: pressEnhance), by the slice's key `requestNarrative`.
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {any} saveId
 * @param {{ choice?: string, quotedCredits?: number, continuesFrom?: string, onBegun?: () => void }} order
 * @returns {Promise<undefined | { priceNow: number } | { fromGone: true } | { away: true } | { result: any, enhancement: any, kept?: boolean, creditsBack: number }>} `away`: it goes on
 *   with the server, or one went on already; nothing is lost and the next look finds it
 */
export async function runEnhancement(get, set, saveId, { choice, quotedCredits, continuesFrom, onBegun } = {}) {
  const { settlement, creditBalance, aiSettlement } = get();
  const saveEntry = rowOf(get(), saveId);
  const aiGuidance = typeof saveEntry?.aiData?.dossierNotes?.aiGuidance === 'string' ? saveEntry.aiData.dossierNotes.aiGuidance.trim() : '';
  const again = !!aiSettlement;
  const cost = quotedCredits ?? 0;
  if (!get().isElevated() && (creditBalance == null || creditBalance < cost)) {
    set((state) => { state.aiError = creditBalance == null ? CREDITS_UNREAD : creditsShortWords(cost, creditBalance); });
    track(EVENTS.AI_GENERATION_FAILED, { type: 'narrative', error_kind: 'credits', choice }); endedAction('narration', 'refused', { reason: 'credits' });
    return undefined;
  }
  track(EVENTS.AI_GENERATION_STARTED, { type: 'narrative', choice, credits_cost: cost, is_regeneration: again, canon_phase: canonPhaseOf(saveEntry) });
  const startedAt = Date.now();
  // a run writes on the page only while it is this page's own: another settlement, another run or a cancel takes its place (F18, F19)
  const controller = new AbortController();
  const mine = (get().aiRequestId || 0) + 1;
  const standing = () => aiRequestDisposition(get, mine, saveId);
  const says = (/** @type {string} */ words) => { if (standing() === 'commit') set((state) => { state.aiProgress = words; }); };
  set((state) => {
    state.aiRequestId = mine; state.aiAbortController = controller; state.aiRefundNotice = null; state.aiLoading = true; state.aiRegenerating = again;
    state.aiError = null; state.aiProgress = FIRST_AI_PROGRESS; state.aiPartialFailure = null;
  });
  const release = (/** @type {string | null} */ words = null) => {
    if (standing() === 'abandon') return;
    const here = standing() === 'commit';
    set((state) => { state.aiLoading = false; state.aiRegenerating = false; state.aiProgress = ''; state.aiAbortController = null; if (here) state.aiError = words; });
  };
  let begun = false;
  /** @type {any} the server's word that this run's credits could not be given back */
  let owed = null;
  const begins = () => { begun = true; onBegun?.(); };
  const failed = (/** @type {string} */ kind, whole = false) => { track(EVENTS.AI_GENERATION_FAILED, { type: 'narrative', error_kind: kind, choice }); endedAction('narration', 'failed', { reason: whole ? 'incomplete' : narrationReason(kind), ms: Date.now() - startedAt }); };
  try {
    const answer = await generateNarrative('narrative', settlement, saveId, {
      aiGuidance, choice, quotedCredits, continuesFrom, sourceFingerprint: standOf(settlement), signal: controller.signal,
      chronicleContext: buildChronicleContextFromSave(saveEntry, settlement, chronicleWorldFor(get(), saveId)),
      onRefundFailure(notice) { owed = notice; set((state) => { state.aiRefundNotice = notice; }); }, // the reader's money: said wherever they are
      onStatus(msg) { begins(); if (/** @type {any} */ (msg).phase === 'reading') says(LAST_AI_PROGRESS); },
      onField() { begins(); says(WRITING_AI_PROGRESS); },
    });
    if (answer.refunded) { // given back whole: nothing of it is laid
      release(NOT_FINISHED);
      failed('server', true);
      rereadCreditBalance(get);
      return undefined;
    }
    const here = standing() === 'commit';
    release();
    await layEnhancement(get, set, saveId, { result: answer.result, enhancement: answer.enhancement });
    if (typeof answer.creditsRemaining === 'number') get().setCreditBalance(answer.creditsRemaining); else rereadCreditBalance(get);
    if (!here) { endedAction('narration', 'stopped', { reason: 'moved_on', ms: Date.now() - startedAt }); return { result: answer.result, enhancement: answer.enhancement, kept: answer.kept, creditsBack: answer.creditsBack ?? 0 }; }
    get().bumpLifetimeNarrate?.();
    endedAction('narration', 'done', { ms: Date.now() - startedAt });
    track(EVENTS.AI_GENERATION_COMPLETED, { type: 'narrative', choice, duration_band: durationBand(Date.now() - startedAt), partial_failure: !!answer.partialFailure, failed_field_count: answer.failedFields?.length ?? 0 });
    const row = rowOf(get(), saveId);
    // best effort, each with its own consent: the shape of the settlement at this moment, and the milestone of its generation
    import('../lib/researchCapture.js').then(({ captureFingerprint }) => captureFingerprint('ai_polished', answer.result, { settlementUuid: saveId, save: row || undefined })).catch(() => {});
    import('../lib/generationTelemetry.js').then(({ recordGenerationMilestone }) => recordGenerationMilestone('narrate', settlement, { generationId: get().generationId, seed: get().lastSeed, stampIso: get().generatedAt })).catch(() => {});
    // the AI's own history of the settlement; the text itself is kept already
    await get()._appendChronicleEntry(saveId, { reason: again ? 'regenerate' : 'initial', aiSettlement: answer.result, aiDailyLife: get().aiDailyLife ?? null }).catch((/** @type {unknown} */ error) => console.error('Chronicle append failed:', error));
    return { result: answer.result, enhancement: answer.enhancement, kept: answer.kept, creditsBack: answer.creditsBack ?? 0 };
  } catch (error) {
    const e = /** @type {any} */ (error);
    // THE CONNECTION WENT, NOT THE RUN: the server finishes it, or gives its credits back
    if (e?.code === 'running' || e?.code === 'repeated' || (begun && e?.refunded !== true && !e?.told)) {
      release();
      if (standing() !== 'commit') endedAction('narration', 'stopped', { reason: 'moved_on', ms: Date.now() - startedAt });
      return { away: true };
    }
    if (e?.code === 'price_changed' || e?.code === 'continues_unknown') { release(); return e.code === 'price_changed' ? { priceNow: e.credits } : { fromGone: true }; }
    release(`${failureWords(e)}${owed?.spendId ? ` ${creditsNotReturnedWords(owed.spendId)}` : ''}`);
    failed(errorKindFromError(e?.cause ?? e));
    resyncCreditBalanceAfterFailure(get, mine, saveId);
    return undefined;
  }
}

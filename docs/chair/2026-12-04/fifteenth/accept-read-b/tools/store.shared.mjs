/**
 * ACCEPT READ B (2026-12-04) — the owner's store for a rendered page. `storeFor` is
 * tests/components/pageCensusWalk.shared.mjs :: storeFor at 9ef2cdc3a, copied VERBATIM, so the same store
 * shape is handed to the page on BOTH trees (production's master 813e14228 has no such shared file).
 */
export function storeFor(town, fn) {
  return { settlement: town, aiSettlement: null, setAiSettlement: fn(), clearAiSettlement: fn(), regenSection: fn(), requestNarrative: fn(), getCost: () => 0, creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: fn(), lastRegenerationDelta: null, clearLastRegenerationDelta: fn(), showNarrative: false, setShowNarrative: fn(), savedSettlements: [{ id: 'save-1', settlement: town }], campaigns: [], eventLog: [], systemState: null, pinNpc: fn(), unpinNpc: fn(), queueEdit: fn(), applyUserEditAction: fn(), revertUserEditAction: fn(), focusEntity: fn(), editMode: false, phase: 'draft', auth: { tier: 'premium' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: fn() };
}

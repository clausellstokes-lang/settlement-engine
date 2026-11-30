/**
 * customFounding.js — merges a DM's authored custom traditions into the founding
 * set AT THE VIEW CONSUMER (WB-j genesis consumption).
 *
 * The pure leaf `deriveFoundingTraditions` is golden-pinned (traditionsDormancyGolden)
 * and stays byte-identical: this wrapper NEVER touches it — it appends adapted custom
 * records AFTER it. With no custom traditions it returns the base set UNCHANGED, so a
 * settlement with no homebrew is byte-identical to the leaf's own output.
 *
 * SCOPE — view only. This is wired into the dossier's Traditions tab (the preview
 * consumer), NOT the tick-time mover (traditionsKernel, worldPulse): custom content
 * is not a deterministic tick input, and worldPulse is owned by a parallel lane.
 * Tick-time consumption of custom traditions is a deferred coordination seam.
 *
 * PURITY (the genesis leaf discipline): a true leaf — no store/React/Date/
 * Math.random.
 *
 * NO WINDOW (POINT 128 U3 (a), the chair's ruling of 2026-11-30 06:42 UTC): the authoring
 * form has no date field, so the DM never gave the rite a season. It once got one seeded
 * off its id, and the card printed "Kept in Thaw, the third week." for it: a season the DM
 * never set. The adapted row carries `window: null`; a row with no window prints no calendar
 * line and takes no part in the same-window plan (shownTraditions.js).
 */

/**
 * Adapt one authored custom tradition ({ id, name, motifElement?, motifAct?,
 * epithet? }) into a founding TraditionRec, matching genesis's assembleRec key
 * order and null campaign-time fields (ownership/outcomes exist only where time
 * exists). `window` is null: the form has no date, and no season is invented for it.
 * @typedef {{ id?: string, name?: string, motifElement?: string, motifAct?: string, epithet?: string }} CustomTraditionInput
 * @param {CustomTraditionInput} custom
 */
export function adaptCustomTradition(custom) {
  const id = `custom:${custom?.id ?? custom?.name ?? 'unnamed'}`;
  return {
    id,
    coreMotif: { element: custom?.motifElement || null, act: custom?.motifAct || null },
    name: custom?.name || 'Custom tradition',
    foundedYear: 1,
    window: null,
    scaleBand: 0,
    ownerKey: null,
    ownerKind: null,
    ownerLabel: null,
    deityRef: null,
    expression: { trappings: [], epithet: custom?.epithet || '' },
    mutationLog: [],
    lastHeldYear: null,
    lastOutcome: null,
    suppressedBy: null,
    adoptedFrom: null,
    custom: true,
  };
}

/**
 * Return the founding set with authored custom traditions appended. An empty/absent
 * custom list ⇒ `baseRecs` returned UNCHANGED (byte-identical), preserving the golden.
 * @param {import('./genesis.js').TraditionRec[]} baseRecs   the output of deriveFoundingTraditions(settlement)
 * @param {CustomTraditionInput[]} customTraditions   customContent.traditions (may be undefined)
 * @returns {Array<import('./genesis.js').TraditionRec | ReturnType<typeof adaptCustomTradition>>}
 */
export function mergeCustomFoundingTraditions(baseRecs, customTraditions) {
  const base = Array.isArray(baseRecs) ? baseRecs : [];
  if (!Array.isArray(customTraditions) || customTraditions.length === 0) return base;
  return [...base, ...customTraditions.map(adaptCustomTradition)];
}

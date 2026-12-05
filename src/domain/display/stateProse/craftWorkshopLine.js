/**
 * craftWorkshopLine.js — PDF-CURE AR-14e (the fifteenth chair's ruling (D), 2026-12-05; VETOABLE by the owner).
 *
 * ONE LINE OF DS-GEN-18's STALLED POOL SPEAKS OF A WORKSHOP: "A visitor at {settlement} may find a workshop ready to work
 * and waiting on goods that no trade in the place makes." (vid 5). The STALLED reading takes any stalled chain, and a
 * stalled garrison, fortification, caravan or fur-trade chain is no workshop: 16 of 600 births printed the sentence over
 * one (garrison 7, fortification 4, caravan_trade 3, furs_north 2). The pool's other seven lines speak of the town's
 * WORK waiting on goods, which is true of those chains too, so they stay.
 *
 * The cure sits on the SENTENCE, not on the reading: where the chain the STALLED reading is about is not a craft chain
 * (its own `needLabel` is not Manufacturing & Crafts or Raw Materials & Fuel), the composer is handed the pool without
 * the workshop line. The draw is rendezvous hashing over each line's stable vid (`stateProseKernel.js :: drawVariant`),
 * so taking one line out moves ONLY the births that drew it, each to the pool's next line by its own hash: no new draw
 * and no new words; every other birth draws byte for byte what it drew before.
 */

/** The need families of a craft chain, in the chain model's own `needLabel` words. */
export const CRAFT_NEED_LABELS = Object.freeze(['Manufacturing & Crafts', 'Raw Materials & Fuel']);
/** The STALLED pool's workshop line, by its block, pool and stable vid (the annex row; a vid is never renumbered). */
export const WORKSHOP_LINE = Object.freeze({ blockId: 'DS-GEN-18', poolKey: 'STALLED', vid: 5 });

/** @type {WeakMap<object, object>} */
const WITHOUT_WORKSHOP = new WeakMap();

/**
 * The corpus DS-GEN-18 is composed from for this chain: the corpus itself, or, for a stalled chain that is not a craft
 * chain, the same corpus with the workshop line out of the STALLED pool.
 * @template {Record<string, any>} C
 * @param {C} corpus the dossier corpus (`DOSSIER_STATE_PROSE_GENERAL`)
 * @param {{needLabel?: unknown}|null|undefined} stalledRow the chain row the STALLED reading is about, or null
 * @returns {C}
 */
export function craftReasonCorpus(corpus, stalledRow) {
  if (!stalledRow || CRAFT_NEED_LABELS.includes(String(stalledRow.needLabel ?? ''))) return corpus;
  const block = corpus?.[WORKSHOP_LINE.blockId];
  const pool = block?.pools?.[WORKSHOP_LINE.poolKey];
  if (!Array.isArray(pool)) return corpus;
  let cut = WITHOUT_WORKSHOP.get(corpus);
  if (!cut) {
    const pools = { ...block.pools, [WORKSHOP_LINE.poolKey]: Object.freeze(pool.filter((v) => v?.vid !== WORKSHOP_LINE.vid)) };
    cut = Object.freeze({ ...corpus, [WORKSHOP_LINE.blockId]: Object.freeze({ ...block, pools: Object.freeze(pools) }) });
    WITHOUT_WORKSHOP.set(corpus, cut);
  }
  return /** @type {C} */ (cut);
}

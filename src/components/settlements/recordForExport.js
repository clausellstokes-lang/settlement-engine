/**
 * settlements/recordForExport.js: THE RECORD A FILE IS MADE FROM, for the maker's PDF and the Foundry module: a rumour that the row's share shows its
 * readers stays the one it was there too (`domain/rumors/rumoursKept.js`), as on the page Rumours. With none shown it is the record itself.
 * What reads the rumours is asked for at the press, so no page carries it.
 * @enforced-by tests/domain/coherence/round1VoicesNarrated.test.js
 */
/** @template T @param {T} settlement @param {unknown} overrides the row's `gallery_member_overrides` @returns {Promise<T>} */
export async function recordForExport(settlement, overrides) {
  if (!overrides) return settlement;
  const [{ withRumoursKept }, { liftedRumorIdsOf }] = await Promise.all([import('../../domain/rumors/rumoursKept.js'), import('../../domain/display/rumorLift.js')]);
  return withRumoursKept(settlement, liftedRumorIdsOf(overrides));
}

/**
 * tabs/faithView.js: THE FAITH TAB'S AND ITS PANEL'S READINGS, MOVED UNCHANGED (LOOK WORLD B 1, 2026-12-15; the owner's
 * order of 2026-12-14, "new look please"). The tab (FaithTab.jsx) and its panel (settlement/FaithSection.jsx, which the
 * session's screen also mounts) are drawn in the kit's devices at their own paths; what they read, they read here,
 * through the same helpers, field by field: the panel's trend words, its niche words and its meters' per-cent, and the
 * tab's finding of the realm's campaign.
 *
 * NO GATE IS DECIDED HERE. The panel's mode (`faithPanelModel(...).hasEmbed`), the viewer's tier, the realm's door and
 * the purchases' gate stay in FaithSection.jsx, the realm's wall in FaithTab.jsx, each read there by its own helper.
 */

/** FaithSection.jsx :: TREND, its words (its colours left with the old look). */
export const TREND_WORD = Object.freeze({
  rising: 'rising',
  falling: 'fading',
  steady: 'steady',
});

/** FaithSection.jsx :: nicheWords: a `temper:alignment` niche token in plain words ('warlike:good' → 'warlike · good'). */
export function nicheWords(niche) {
  return String(niche).split(':').filter(Boolean).join(' · ');
}

/** FaithSection.jsx :: Meter's per-cent: a 0..1 reading, clamped, as a whole per-cent. */
export function meterPct(value) {
  return Math.round(Math.max(0, Math.min(1, value)) * 100);
}

/** FaithSection.jsx :: the standings' bar width: an adherent share, clamped to 0..100. */
export function shareLevel(share) {
  return Math.max(0, Math.min(100, share));
}

/**
 * FaithTab.jsx :: pantheonCampaign, its finding: the campaign that holds this save and has a pantheon, else null. The
 * wall (`dmRealmView`) is decided by the tab before this is called.
 * @param {ReadonlyArray<any>|null|undefined} campaigns @param {string|null} sid @param {(c: any) => boolean} hasPantheon
 */
export function realmPantheonCampaign(campaigns, sid, hasPantheon) {
  if (!sid || !Array.isArray(campaigns)) return null;
  const campaign = campaigns.find(c => (c.settlementIds || []).map(String).includes(sid));
  return campaign && hasPantheon(campaign) ? campaign : null;
}

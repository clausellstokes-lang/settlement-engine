/**
 * tabs/faithView.js: THE FAITH TAB'S READINGS, MOVED UNCHANGED (LOOK WORLD B 1, 2026-12-15; the owner's order of
 * 2026-12-14, "new look please"). The tab is drawn in the kit's devices at its own path (FaithTab.jsx); what it reads,
 * it reads here, through the same helpers, field by field. The panel's words are FaithSection.jsx's own (its `TREND`,
 * its `nicheWords` and its meters' per-cent), copied letter for letter: that file is also mounted by the session's
 * screen, so it stays as it is and the tab draws its blocks from the kit (LOOK WORLD B 1's start file).
 *
 * NO GATE IS DECIDED HERE. The panel's mode (`faithPanelModel(...).hasEmbed`), the viewer's tier, the realm's door and
 * the purchases' gate stay in FaithTab.jsx, read there by their own helpers, as FaithSection.jsx reads them.
 */

/** FaithSection.jsx :: TREND, its words (the colours are the old tab's and stay with it). */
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

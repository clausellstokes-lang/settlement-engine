/**
 * joinChosenCampaign.js: THE CAMPAIGN CHOSEN ON THE FORGE PAGE (MEND 1, unit (E); the twenty-fifth chair's order of 2026-12-21).
 * "Place in region" stores its choice in the config a settlement is forged with (`config.targetCampaignId`,
 * generate/PlaceInRegionCard.jsx). When that settlement is FIRST saved, it joins that campaign by the act the Library's own menu
 * uses (`addToCampaign`, store/campaignSlice.js), once. Loaded lazily by the two places that first save a forged settlement
 * for a plan that may hold a campaign (generate/SaveToLibraryButton.jsx, the save after signing in in store/index.js), after the save has landed
 * and never awaited by it: whatever happens here, the save stands.
 */
import { preloadCampaignRuntimeForStore } from './campaignRuntimeBridge.js';

const ownerOf = (state) => String(state?.auth?.user?.id ?? '');

/**
 * @param {{ saveId: string|number|null|undefined, config: any, store: any }} opts `config` is the one the settlement was forged with
 * @returns {Promise<{ ok: boolean, reason?: string } | null>} the act's own answer; null where nothing was asked. Never rejects.
 */
export async function joinChosenCampaign({ saveId, config, store }) {
  const campaignId = config?.targetCampaignId;
  if (!campaignId || saveId == null) return null;
  // The plans that may: the question the card itself asks before it offers the choice.
  if (store.getState().canUseCustomContent?.() !== true) return null;
  const owner = ownerOf(store.getState());
  try {
    await preloadCampaignRuntimeForStore(store);
    if (store.getState().campaignsLoaded !== true) await store.getState().loadCampaigns();
    if (ownerOf(store.getState()) !== owner) return { ok: false, reason: 'owner_changed' };
    return store.getState().addToCampaign(campaignId, saveId);
  } catch (e) {
    console.warn('[joinChosenCampaign] the saved settlement was not added to its campaign:', e);
    return { ok: false, reason: 'failed' };
  }
}

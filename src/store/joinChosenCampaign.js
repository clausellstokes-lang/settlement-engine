/**
 * joinChosenCampaign.js: THE CAMPAIGN CHOSEN ON THE FORGE PAGE (MEND 1, unit (E); the twenty-fifth chair's order of 2026-12-21).
 * "Place in region" stores its choice in the config a settlement is forged with (`config.targetCampaignId`,
 * generate/PlaceInRegionCard.jsx). When that settlement is FIRST saved, it joins that campaign by the act the Library's own menu
 * uses (`addToCampaign`, store/campaignSlice.js), once. Loaded lazily by the two places that first save a forged settlement
 * for a plan that may hold a campaign (generate/SaveToLibraryButton.jsx, the save after signing in in store/index.js), after the save has landed
 * and never awaited by it: whatever happens here, the save stands. Where the campaign is gone, or refuses, the save's own line
 * (`onboardingNudge`) says so once that line has been raised (`after`).
 */
import { t } from '../copy/index.js';
import { realmNameOf } from '../domain/display/realmName.js';
import { preloadCampaignRuntimeForStore } from './campaignRuntimeBridge.js';

const ownerOf = (state) => String(state?.auth?.user?.id ?? '');

/** The chair's sentence, by the campaign's name while the store still holds it. */
function notJoinedWords(store, campaignId, name) {
  const campaign = realmNameOf((store.getState().campaigns || []).find((c) => String(c?.id) === String(campaignId)));
  return campaign ? t('save.notJoined', { name, campaign }) : t('save.notJoinedGone', { name });
}

/**
 * @param {{ saveId: string|number|null|undefined, config: any, store: any, name?: string, after?: Promise<any> }} opts
 *   `config` is the one the settlement was forged with; `after` settles once the save has raised its own line
 * @returns {Promise<{ ok: boolean, reason?: string } | null>} the act's own answer; null where nothing was asked. Never rejects.
 */
export async function joinChosenCampaign({ saveId, config, store, name = 'Untitled settlement', after }) {
  const campaignId = config?.targetCampaignId;
  if (!campaignId || saveId == null) return null;
  // The plans that may: the question the card itself asks before it offers the choice.
  if (store.getState().canUseCustomContent?.() !== true) return null;
  const owner = ownerOf(store.getState());
  let answer;
  try {
    await preloadCampaignRuntimeForStore(store);
    if (store.getState().campaignsLoaded !== true) await store.getState().loadCampaigns();
    if (ownerOf(store.getState()) !== owner) return { ok: false, reason: 'owner_changed' };
    answer = store.getState().addToCampaign(campaignId, saveId);
  } catch (e) {
    console.warn('[joinChosenCampaign] the saved settlement was not added to its campaign:', e);
    answer = { ok: false, reason: 'failed' };
  }
  if (answer?.ok === false) {
    await Promise.resolve(after).catch(() => {});
    if (ownerOf(store.getState()) === owner) store.getState().setOnboardingNudge?.(notJoinedWords(store, campaignId, name));
  }
  return answer;
}

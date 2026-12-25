/**
 * The envelope every campaign is born in (campaignSlice.js :: createCampaign).
 *
 * The file keeps its name, for proofs and records cite it: it also held the creation lane of a campaign that came in from
 * an account's file, which went with that file (the owner's word of 2026-12-25).
 */

import {
  ensureRegionalGraph,
  ensureWizardNewsFeed,
} from '../domain/region/index.js';
import { createNewCampaignWorldState } from '../domain/worldPulse/worldState.js';
import { accountRuntimeBinding } from './campaignContentBindingModel.js';
import { newCampaignId } from './campaignSliceShared.js';

export function buildNewCampaign(current, name) {
  const id = newCampaignId();
  const campaignName = String(name || '').trim() || 'Untitled campaign';
  const contentCutoff = accountRuntimeBinding(current, 'account-environment');
  // ONE ACTION, ONE INSTANT. This minted THREE separate wall-clock reads — `createdAt`,
  // `updatedAt`, and a third inside `ensureWizardNewsFeed()`'s own fallthrough below — so a
  // creation that straddled a millisecond boundary produced a campaign whose three stamps
  // disagreed. Creating a campaign IS a wall-clock event (this is the store boundary, where
  // the estate's temporal law says the clock legitimately enters); taking the instant more
  // than once is what was wrong.
  const now = new Date().toISOString();
  return {
    id,
    name: campaignName,
    createdAt: now,
    updatedAt: now,
    settlementIds: [],
    mapState: null,
    regionalGraph: ensureRegionalGraph(undefined, { now }),
    wizardNews: ensureWizardNewsFeed(undefined, { now }),
    // BIRTH, through the ONE birth door. This read `ensureWorldState(null, …)`,
    // which made "which preset does a fresh campaign start in?" an emergent
    // property of a no-arg normalize three modules away — invisible here, and
    // unaddressable from the preset table. `createNewCampaignWorldState` is the
    // named seam; it resolves NEW_CAMPAIGN_SIMULATION_PRESET_ID, which is null
    // today and therefore byte-identical to the call it replaces.
    worldState: createNewCampaignWorldState({ id, name: campaignName }),
    collapsed: false,
    accessState: 'active',
    lastReadTick: 0,
    flagsSeen: null,
    contentBinding: contentCutoff.binding,
    contentBindingHistory: [],
    contentBindingStatus: contentCutoff.failedClosed ? 'environment-failed-closed' : 'pinned',
    // The optimistic/offline marker: cleared once the cloud has it.
    pendingSync: true,
  };
}

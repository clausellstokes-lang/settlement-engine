/** domain/content/campaignBindingCheck.js: the check of a campaign's content binding, laid at `campaignBindingDoor.js` as this file loads. Imported by late roads that read campaigns. */
import { admitCampaignContentBinding } from './campaignContentBinding.js';
import { admitCampaignContentBindingHistory } from './campaignContentBindingHistory.js';
import { layCampaignBindingCheck } from './campaignBindingDoor.js';

layCampaignBindingCheck({ admitBinding: admitCampaignContentBinding, admitHistory: admitCampaignContentBindingHistory });

import { customContentMayDraw } from '../lib/customContentDraw.js';
import { emptyCustomContentGroups } from '../lib/customContentEmpty.js';
import { VANILLA_CONTENT_ENVIRONMENT } from '../domain/content/contentEnvironmentDefaults.js';

/**
 * The runtime the store projects for an account with no content environment and no
 * custom content (`customContentSlice.js :: getActiveCustomContentRuntime`, vanilla).
 */
function vanillaRuntime() {
  return {
    customContent: emptyCustomContentGroups(),
    tunables: VANILLA_CONTENT_ENVIRONMENT.tunables || {},
    environment: VANILLA_CONTENT_ENVIRONMENT,
  };
}

/**
 * Resolve the extension inputs for one settlement-generation transaction.
 *
 * Standalone generation reads the reviewed account environment. An active
 * campaign reads only its pinned binding, never the moving account library.
 * The projector is injected so settlementSlice can keep the comparatively
 * heavy content-environment module behind its generation-time lazy boundary.
 *
 * While the custom content page is closed (src/lib/customContentDraw.js), every
 * account with the switch on or unset answers as an account with no custom content and
 * the switch at its default: the vanilla environment's stamp, no content, no tunables.
 * An account with the switch off answers as it does today (nothing drawn, no stamp). The switch's stored value,
 * the account's library and any campaign's pin are read by nothing here and left as
 * they are.
 */
export function settlementContentRuntimeOptions(
  state,
  projectCampaignBinding,
  eligibleCustomContent,
) {
  // A switch set off already draws nothing and stamps nothing; that answer stands, so the
  // edge function's mirror (`storeVanillaContentRuntime`) keeps reading the same rule.
  // The switch is read once, here, for both answers below.
  const enabled = state.config?.useCustomContent !== false;
  if (!customContentMayDraw() && enabled) {
    const vanilla = vanillaRuntime();
    return {
      customContent: eligibleCustomContent(vanilla.customContent, {
        tier: state.config?.settType,
      }),
      contentTunables: vanilla.tunables,
      explicitConfigFields: state.configExplicitFields || {},
      contentProvenance: {
        scope: 'standalone',
        environment: vanilla.environment,
        bindingHash: null,
      },
    };
  }
  const activeCampaign = state.activeCampaignId == null
    ? null
    : (state.campaigns || []).find(campaign => (
      String(campaign?.id) === String(state.activeCampaignId)
    )) || null;
  const runtime = activeCampaign
    ? projectCampaignBinding(activeCampaign.contentBinding)
    : state.getActiveCustomContentRuntime?.() || {
        customContent: state.customContent || {},
        tunables: {},
      };
  return {
    customContent: enabled
      ? eligibleCustomContent(runtime.customContent, {
          tier: state.config?.settType,
        })
      : {},
    contentTunables: enabled ? runtime.tunables : {},
    explicitConfigFields: state.configExplicitFields || {},
    contentProvenance: enabled
      ? {
          scope: activeCampaign ? 'campaign' : 'standalone',
          environment: runtime.environment || null,
          bindingHash: activeCampaign?.contentBinding?.bindingHash || null,
        }
      : null,
  };
}

/**
 * Load the two content-domain dependencies only when generation begins. This
 * keeps both the manifest compiler and environment projector out of first paint.
 */
export async function loadSettlementContentRuntimeOptions(state) {
  const [schema, environment] = await Promise.all([
    import('../domain/customContentSchema.js'),
    import('../domain/content/contentEnvironment.js'),
  ]);
  return settlementContentRuntimeOptions(
    state,
    environment.contentRuntimeFromCampaignBinding,
    schema.eligibleCustomContent,
  );
}

/**
 * What a curated forge (a sample, the exact settlement) reads of the content: its own config and nothing of the reader's
 * library, campaign or authored fields (MEND 2 (B)).
 * @param {any} state @param {object} config @param {Record<string, boolean>} configExplicitFields
 */
export function curatedForgeContentState(state, config, configExplicitFields) {
  return { ...state, config, configExplicitFields, activeCampaignId: null, getActiveCustomContentRuntime: undefined, customContent: {} };
}

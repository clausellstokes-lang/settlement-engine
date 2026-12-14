/**
 * customContentDrawRuntime.test.js — PATH A UNDER THE CUSTOM CONTENT DOOR
 * (src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * Guarantees, by a table of account states run through the store's own loader
 * (`settlementContentRuntime.js :: loadSettlementContentRuntimeOptions`):
 *   CLOSED — every state (library held or not; the switch on, off or missing; tunables
 *            present or not; a reviewed account environment or not; an active campaign
 *            pinned to content or not) draws nothing. With the switch on or missing it
 *            answers DEEP-EQUAL to the answer for an account that holds nothing with the
 *            switch at its default: the vanilla stamp, no content, no tunables. With the
 *            switch off it answers as today: nothing drawn, no stamp (the engine
 *            service's mirror reads the same rule). Nothing in the state is written.
 *   OPENED — with the door opened by the shared helper (tests/helpers/openDoors.js),
 *            each state answers what it answers with no door at all.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

import { useStore } from '../../src/store/index.js';
import { loadSettlementContentRuntimeOptions } from '../../src/store/settlementContentRuntime.js';
import { customContentMayDraw } from '../../src/lib/customContentDraw.js';
import { makeContentEnvironmentRevision } from '../../src/domain/content/contentEnvironment.js';
import { makeCampaignContentBinding } from '../../src/domain/content/campaignContentBinding.js';
import { VANILLA_CONTENT_ENVIRONMENT } from '../../src/domain/content/contentEnvironmentDefaults.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';

const INSTITUTION = Object.freeze({ id: 'cc-inst-1', name: 'The Lantern House', category: 'Civic' });
const DEITY = Object.freeze({ id: 'cc-deity-1', name: 'Oru of the Ford' });
const LIBRARY = Object.freeze({ ...emptyCustomContentGroups(), institutions: [INSTITUTION], deities: [DEITY] });
const ENVIRONMENT = makeContentEnvironmentRevision({
  environmentId: 'env-account',
  environmentRevisionId: 'env-account:v1',
  tunables: { priorityEconomy: 87 },
});
const ENVIRONMENT_NO_TUNABLES = makeContentEnvironmentRevision({
  environmentId: 'env-account-plain',
  environmentRevisionId: 'env-account-plain:v1',
});
const CAMPAIGN_ENVIRONMENT = makeContentEnvironmentRevision({
  environmentId: 'campaign-setting',
  environmentRevisionId: 'campaign-setting:v1',
  tunables: { priorityEconomy: 73 },
});

const pristine = useStore.getState();

/** Put one account state on the real store. */
function put({ library = false, environment = null, useCustomContent, campaign = false }) {
  useStore.setState((state) => {
    state.customContent = library ? { ...LIBRARY } : emptyCustomContentGroups();
    state.activeContentEnvironment = environment || VANILLA_CONTENT_ENVIRONMENT;
    state.activeContentEnvironmentContent = environment ? { ...LIBRARY } : emptyCustomContentGroups();
    if (useCustomContent === undefined) delete state.config.useCustomContent;
    else state.config.useCustomContent = useCustomContent;
    state.activeCampaignId = campaign ? 'campaign-1' : null;
    state.campaigns = campaign ? [{
      id: 'campaign-1',
      accessState: 'active',
      contentBinding: makeCampaignContentBinding({ institutions: [INSTITUTION] }, { source: 'campaign-test', environment: CAMPAIGN_ENVIRONMENT }),
    }] : [];
  });
}

const STATES = [];
for (const library of [false, true]) {
  for (const environment of [null, ENVIRONMENT, ENVIRONMENT_NO_TUNABLES]) {
    for (const useCustomContent of [undefined, true, false]) {
      for (const campaign of [false, true]) {
        STATES.push({
          label: `library ${library ? 'held' : 'none'} · environment ${environment ? environment.environmentId : 'none'} · switch ${String(useCustomContent)} · campaign ${campaign ? 'pinned' : 'none'}`,
          library, environment, useCustomContent, campaign,
        });
      }
    }
  }
}

/**
 * The answer with no door: `settlementContentRuntimeOptions` as it stood at the lane's
 * parent (1cdf61283be4), line for line.
 */
function answerWithNoDoor(state, projectCampaignBinding, eligibleCustomContent) {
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
  const enabled = state.config?.useCustomContent !== false;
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

/** The answer for an account that holds nothing, the switch at its default, no campaign. */
async function nothingHeldAnswer() {
  put({});
  return loadSettlementContentRuntimeOptions(useStore.getState());
}

/** Label a throw inside a table row with the row, as the `it.each` title once did. */
const named = (at, error) => {
  if (error instanceof Error && !error.message.startsWith(at)) error.message = `${at}: ${error.message}`;
  return error;
};

beforeEach(() => { doors.open = false; });
afterEach(() => { useStore.setState(pristine, true); doors.open = false; });

describe('path A while the custom content page is closed', () => {
  it('the helper answers from the registry: no draw while the page is closed, a draw once opened', () => {
    expect(customContentMayDraw()).toBe(false);
    doors.open = true;
    expect(customContentMayDraw()).toBe(true);
  });

  it(`the table covers ${STATES.length} account states`, () => {
    expect(STATES.length).toBe(36);
  });

  // ONE PLAIN TEST PER TABLE, LOOPING OVER THE ROWS IN ITS BODY (the sovereignty walker's
  // prescription for an `each` park): every row runs as it ran under `it.each`, in turn, each
  // from the pristine store with the door closed (what the afterEach gave each row before),
  // and every assertion carries its row's label, so a red names the row; a throw that is not
  // an assertion of its own (a property read of a null answer) is labelled by `named` above.
  it('closed: every account state draws nothing: the switch on or unset answers what an account holding nothing answers, vanilla stamp included', async () => {
    for (const row of STATES) {
      const at = `closed: ${row.label}`;
      try {
        useStore.setState(pristine, true);
        doors.open = true;
        const baseline = await nothingHeldAnswer();
        doors.open = false;
        put(row);
        const before = JSON.stringify({
          customContent: useStore.getState().customContent,
          config: useStore.getState().config,
          campaigns: useStore.getState().campaigns,
        });
        const answer = await loadSettlementContentRuntimeOptions(useStore.getState());
        if (row.useCustomContent === false) {
          // The switch off draws nothing and stamps nothing today; that answer stands.
          expect(answer, at).toStrictEqual({
            customContent: {}, contentTunables: {}, explicitConfigFields: baseline.explicitConfigFields, contentProvenance: null,
          });
          continue;
        }
        expect(answer, at).toStrictEqual(baseline);
        expect(answer.contentProvenance, at).toStrictEqual({
          scope: 'standalone', environment: VANILLA_CONTENT_ENVIRONMENT, bindingHash: null,
        });
        // Nothing stored is written: the library, the switch and the campaign pin stand.
        expect(JSON.stringify({
          customContent: useStore.getState().customContent,
          config: useStore.getState().config,
          campaigns: useStore.getState().campaigns,
        }), at).toBe(before);
      } catch (error) { throw named(at, error); }
    }
  });

  it('opened: every account state answers what it answers with no door', async () => {
    for (const row of STATES) {
      const at = `opened: ${row.label}`;
      try {
        useStore.setState(pristine, true);
        doors.open = true;
        put(row);
        const state = useStore.getState();
        const answer = await loadSettlementContentRuntimeOptions(state);
        const [schema, environment] = await Promise.all([
          import('../../src/domain/customContentSchema.js'),
          import('../../src/domain/content/contentEnvironment.js'),
        ]);
        expect(answer, at).toStrictEqual(answerWithNoDoor(
          state, environment.contentRuntimeFromCampaignBinding, schema.eligibleCustomContent,
        ));
        // And the draw is real where the state holds one: the door changed nothing here.
        if (row.useCustomContent === false) {
          expect(answer.contentProvenance, at).toBeNull();
        } else if (row.campaign) {
          expect(answer.contentProvenance.scope, at).toBe('campaign');
          expect(answer.contentTunables, at).toEqual({ priorityEconomy: 73 });
          expect(answer.customContent.institutions.map((i) => i.name), at).toEqual([INSTITUTION.name]);
        } else if (row.environment) {
          expect(answer.contentProvenance.environment, at).toEqual(row.environment);
          expect(answer.customContent.deities, at).toEqual([DEITY]);
        } else {
          expect(answer.contentProvenance.environment, at).toEqual(VANILLA_CONTENT_ENVIRONMENT);
          expect(answer.customContent, at).toEqual(emptyCustomContentGroups());
        }
      } catch (error) { throw named(at, error); }
    }
  });
});

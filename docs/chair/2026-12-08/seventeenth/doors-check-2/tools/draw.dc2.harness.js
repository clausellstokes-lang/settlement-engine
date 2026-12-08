/**
 * DOORS CHECK 2 — guarantee 2 (the draw), by execution through the REAL store.
 * Mode by env DC2_MODE: 'closed' (the registry as it stands), 'opened' (custom-content
 * opened by tests/helpers/openDoors.js), 'base' (the doors' base tree: no registry).
 * Writes { mode, runs: [{ state, seed, kind, town, storedBefore, storedAfter }] } to DC2_OUT.
 */
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, it, vi } from 'vitest';

const MODE = process.env.DC2_MODE || 'closed';
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  if ((process.env.DC2_MODE || 'closed') !== 'opened') return actual;
  return (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
});

import { useStore } from '../../src/store/index.js';
import { makeContentEnvironmentRevision, makeCampaignContentBinding } from '../../src/domain/content/contentEnvironment.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';

const INST = { id: 'dc2-inst-1', name: 'The Salt Exchequer', category: 'Economy' };
const DEITY = { id: 'dc2-deity-1', localUid: 'dc2-deity-1', name: 'Vessa of the Weir', alignmentAxis: 'neutral', rankAxis: 'greater', domain: 'harvest' };
const LIB = () => ({ ...emptyCustomContentGroups(), institutions: [{ ...INST }], deities: [{ ...DEITY }] });
const ENV = makeContentEnvironmentRevision({ environmentId: 'dc2-env', environmentRevisionId: 'dc2-env:v3', tunables: { priorityEconomy: 91, priorityMilitary: 12 } });
const CENV = makeContentEnvironmentRevision({ environmentId: 'dc2-camp', environmentRevisionId: 'dc2-camp:v1', tunables: { priorityReligion: 88 } });
const PATRON = { _deityRef: 'deity:dc2-deity-1:vessa-of-the-weir', name: 'Vessa of the Weir', alignmentAxis: 'neutral', rankAxis: 'greater', domain: 'harvest' };

const pristine = useStore.getState();
const STATES = {
  'empty·unset': { lib: false, sw: undefined },
  'empty·on': { lib: false, sw: true },
  'empty·off': { lib: false, sw: false },
  'lib·on': { lib: true, sw: true },
  'lib·unset': { lib: true, sw: undefined },
  'lib·off': { lib: true, sw: false },
  'lib·on·patron': { lib: true, sw: true, patron: true },
  'lib·unset·patron': { lib: true, sw: undefined, patron: true },
  'lib·on·campaign': { lib: true, sw: true, campaign: true },
};
const SEEDS = ['dc2-weir-0417', 'dc2-ashford-88'];
const TIERS = ['city', 'village'];

function put(s, tier) {
  useStore.setState(pristine, true);
  useStore.setState((st) => {
    st.customContent = s.lib ? LIB() : emptyCustomContentGroups();
    st.activeContentEnvironment = s.lib ? ENV : st.activeContentEnvironment;
    st.activeContentEnvironmentContent = s.lib ? LIB() : emptyCustomContentGroups();
    if (s.sw === undefined) delete st.config.useCustomContent; else st.config.useCustomContent = s.sw;
    if (s.patron) { st.config.primaryDeityRef = PATRON._deityRef; st.config.primaryDeitySnapshot = { ...PATRON }; }
    st.activeCampaignId = s.campaign ? 'dc2-c1' : null;
    st.campaigns = s.campaign ? [{ id: 'dc2-c1', accessState: 'active', contentBinding: makeCampaignContentBinding({ institutions: [{ ...INST }] }, { source: 'dc2', environment: CENV }) }] : [];
    st.randomSliderMode = false;
    st.config.settType = tier;
    st.canCustomizePreGeneration = () => true;
    st.isTierAllowed = () => true;
  });
}
const stored = () => {
  const st = useStore.getState();
  return JSON.stringify({
    hasSwitch: Object.prototype.hasOwnProperty.call(st.config, 'useCustomContent'), sw: st.config.useCustomContent,
    lib: st.customContent, env: st.activeContentEnvironment?.environmentRevisionId, envContent: st.activeContentEnvironmentContent,
    pins: (st.campaigns || []).map((c) => c.contentBinding),
    patron: [st.config.primaryDeityRef, st.config.primaryDeitySnapshot, st.config.cultDeitySnapshots],
  });
};
const h = (x) => createHash('sha256').update(x).digest('hex');

describe(`dc2 draw (${MODE})`, () => {
  it('runs every state, seed and tier, a birth then a whole-town re-roll, twice for the control', async () => {
    const runs = [];
    for (const tier of TIERS) for (const seed of SEEDS) for (const [name, s] of Object.entries(STATES)) {
      for (const rep of (name === 'empty·unset' || name === 'lib·on') ? [0, 1] : [0]) {
        put(s, tier);
        const before = stored();
        const birth = await useStore.getState().generateSettlement(seed);
        const reroll = await useStore.getState().generateSettlement(`${seed}-reroll`);
        const after = stored();
        for (const [kind, town] of [['birth', birth], ['reroll', reroll]]) {
          const json = JSON.stringify(town);
          runs.push({ state: name, tier, seed, kind, rep, json, sha: h(json), storedEqual: before === after, stamp: town?.customContentProvenance ?? town?._customContentProvenance ?? null });
        }
      }
    }
    writeFileSync(process.env.DC2_OUT, JSON.stringify({ mode: MODE, runs }));
  }, 900000);
});

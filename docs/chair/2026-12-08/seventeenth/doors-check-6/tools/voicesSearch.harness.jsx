/** @vitest-environment jsdom */
/**
 * DC6 (C), the search: towns made by the store's own generation, each seed ONCE in this process, with a library holding
 * one custom tradition and the door opened by the one helper; for each, whether the voice plan quotes the tradition's
 * card (the unlit town, the library appended) and whether a town whose own record holds it quotes it. Candidates only:
 * each is verified in a process of its own by the cell harness. Copied into a scratch tree for one run and removed.
 */
import { writeFileSync } from 'node:fs';
import { describe, it, vi } from 'vitest';

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  if ((process.env.DC6_MODE || 'closed') !== 'opened') return actual;
  return (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
});
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, Funnel: { track: () => {} }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { useStore } from '../../src/store/index.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';
import { shownTraditionsOf } from '../../src/domain/traditions/shownTraditions.js';
import { voicePlanOf } from '../../src/domain/voices/voicePlan.js';

const RITE = Object.freeze({ id: 'dc6-rite', name: 'The Riverlamp Vigil', motifElement: 'river', motifAct: 'vigil', epithet: 'kept at the ford' });
const pristine = useStore.getState();
const put = (lib, tier) => {
  useStore.setState(pristine, true);
  useStore.setState((st) => {
    st.customContent = lib ? { ...emptyCustomContentGroups(), traditions: [{ ...RITE }] } : emptyCustomContentGroups();
    st.config.settType = tier; st.randomSliderMode = false;
    st.canCustomizePreGeneration = () => true; st.isTierAllowed = () => true; st.isElevated = () => true; st.canExport = () => true;
  });
};
const riteCard = (plan) => plan.cards.find((c) => c.kind === 'tradition' && c.label === RITE.name) || null;
const read = (plan) => { const c = riteCard(plan); const k = c ? `${c.kind}:${c.id}` : null; return { card: k, outcome: k ? plan.outcome.get(k) : null, quote: k ? (plan.quotes.get(k)?.text || null) : null, tradQuotes: [...plan.quotes.keys()].filter((q) => q.startsWith('tradition:')), kinds: [...new Set([...plan.quotes.keys()].map((q) => q.split(':')[0]))] }; };
describe('dc6 c search', () => {
  it('searches', async () => {
    const rows = [];
    const tiers = (process.env.DC6_TIERS || 'town').split(',');
    const n = Number(process.env.DC6_N || 20);
    for (const tier of tiers) for (let i = 0; i < n; i++) {
      const seed = `dc6-${tier}-${i}`;
      put(true, tier);
      let town;
      // the anonymous daily cap counts in this process's storage; each seed is a first generation
      try { localStorage.removeItem('sf.anon.gens'); } catch {}
      try { town = await useStore.getState().generateSettlement(seed); } catch (e) { rows.push({ seed, tier, err: String(e).slice(0, 120) }); continue; }
      if (!town) { rows.push({ seed, tier, err: 'no town: ' + JSON.stringify(useStore.getState().lastRefusal || null).slice(0, 120) }); continue; }
      const lib = [{ ...RITE }];
      const unlit = read(voicePlanOf(town, { audience: 'owner', customTraditions: lib }));
      const mirrored = { ...town, traditions: shownTraditionsOf(town, lib).recs };
      const record = read(voicePlanOf(mirrored, { audience: 'owner', customTraditions: [] }));
      rows.push({ seed, tier, mirror: Array.isArray(town.traditions) ? town.traditions.length : null, unlit, record });
    }
    writeFileSync(process.env.DC6_OUT, JSON.stringify(rows));
  }, 1200000);
});

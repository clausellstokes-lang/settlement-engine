/** @vitest-environment jsdom */
/**
 * DC6 (C), one cell a process: a town made by the store's own generation ONCE (env DC6_SEED, DC6_TIER), with no library or
 * a library holding one custom tradition (DC6_LIB 0|1), the door closed or opened by the one helper (DC6_MODE); read by
 * the voices as the dossier reads them: the tree's own selector as its OutputContainer takes it, the real voice plan,
 * and the Traditions tab rendered inside the voices' provider with its quotes awaited. With a library, also a town whose
 * own record holds the tradition (its lit mirror set from the shown set), read with the library absent and present.
 * Copied into a scratch tree for one run and removed.
 */
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, it, vi } from 'vitest';
import { render, waitFor, cleanup } from '@testing-library/react';

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  if ((process.env.DC6_MODE || 'closed') !== 'opened') return actual;
  return (await import('../helpers/openDoors.js')).openDoors(actual, ['custom-content']);
});
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, Funnel: { track: () => {} }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { useStore } from '../../src/store/index.js';
import { emptyCustomContentGroups } from '../../src/lib/customContentEmpty.js';
import * as Draw from '../../src/lib/customContentDraw.js';
import { shownTraditionsOf } from '../../src/domain/traditions/shownTraditions.js';
import { voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';

const RITE = Object.freeze({ id: 'dc6-rite', name: 'The Riverlamp Vigil', motifElement: 'river', motifAct: 'vigil', epithet: 'kept at the ford' });
// The tree's own reading for its voices' provider (OutputContainer): the one selector where the tree has it, else the store's own value.
const SEL = typeof Draw.shownCustomTraditions === 'function' ? Draw.shownCustomTraditions : (s) => s.customContent?.traditions;
const pristine = useStore.getState();
const put = (lib, tier) => {
  useStore.setState(pristine, true);
  useStore.setState((st) => {
    st.customContent = lib ? { ...emptyCustomContentGroups(), traditions: [{ ...RITE }] } : emptyCustomContentGroups();
    st.config.settType = tier; st.randomSliderMode = false;
    st.canCustomizePreGeneration = () => true; st.isTierAllowed = () => true; st.isElevated = () => true; st.canExport = () => true;
  });
};
function Provided({ town, children }) {
  const customTraditions = useStore(SEL);
  return <VoicesAudience value={{ audience: 'owner', settlement: town, customTraditions }}>{children}</VoicesAudience>;
}
const fp = (t) => createHash('sha256').update(JSON.stringify({ n: t.name, p: t.population, npcs: (t.npcs || []).map((x) => [x.id, x.name]), inst: (t.institutions || []).map((x) => x.name), tr: t.traditions ?? null })).digest('hex').slice(0, 16);
async function readVoices(town) {
  const ct = SEL(useStore.getState());
  const plan = voicePlanOf(town, { audience: 'owner', customTraditions: ct });
  const card = plan.cards.find((c) => c.kind === 'tradition' && c.label === RITE.name) || null;
  const key = card ? `${card.kind}:${card.id}` : null;
  const riteQuote = key ? plan.quotes.get(key) || null : null;
  await loadVoices();
  const { container } = render(<Provided town={town}><TraditionsTab settlement={town} /></Provided>);
  const planned = [...plan.quotes.values()].filter((q) => q.kind === 'tradition').length;
  try { await waitFor(() => { if (container.querySelectorAll('[data-testid="card-voice"]').length < planned) throw new Error('wait'); }, { timeout: 4000 }); } catch {}
  const voices = [...container.querySelectorAll('[data-testid="card-voice"]')].map((v) => ({ kind: v.getAttribute('data-voice-kind'), line: v.getAttribute('data-voice-line'), text: v.textContent.replace(/\s+/g, ' ').trim() }));
  const tabText = container.textContent;
  cleanup();
  return {
    selector: Array.isArray(ct) ? ct.map((r) => r.name) : ct ?? null,
    planTradQuotes: [...plan.quotes.keys()].filter((k) => k.startsWith('tradition:')),
    planKinds: [...new Set([...plan.quotes.keys()].map((k) => k.split(':')[0]))],
    riteCard: key, riteOutcome: key ? plan.outcome.get(key) : null, riteQuote: riteQuote ? riteQuote.text : null,
    tabNamesRite: tabText.includes(RITE.name),
    voicesOnTab: voices,
    riteQuoteShown: riteQuote ? voices.some((v) => v.text.includes(riteQuote.text)) : false,
  };
}
describe(`dc6 c cell ${process.env.DC6_MODE} lib=${process.env.DC6_LIB}`, () => {
  it('reads the voices', async () => {
    const lib = process.env.DC6_LIB === '1';
    const seed = process.env.DC6_SEED; const tier = process.env.DC6_TIER;
    put(lib, tier);
    const town = await useStore.getState().generateSettlement(seed);
    const out = { mode: process.env.DC6_MODE, lib, seed, tier, fp: fp(town), mirror: Array.isArray(town.traditions) ? town.traditions.length : null };
    out.made = await readVoices(town);
    if (process.env.DC6_RECORD === '1') {
      const mirrored = { ...town, traditions: shownTraditionsOf(town, [{ ...RITE }]).recs };
      out.recordMirror = mirrored.traditions.map((r) => r.id);
      out.record = {};
      for (const libNow of [false, true]) { put(libNow, tier); out.record[libNow ? 'lib' : 'none'] = await readVoices(mirrored); }
    }
    writeFileSync(process.env.DC6_OUT, JSON.stringify(out, null, 1));
  }, 600000);
});

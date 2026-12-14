/** @vitest-environment jsdom */
/**
 * tests/components/cardVoiceSessionPlan.test.jsx — THE SESSION'S PLAN IS THE SCREEN'S (S-G1; the chair's ruling V-4 (F), and its
 * word of 17:59 UTC: "the session still plans with the screen's inputs, and a case pins that the session's plan equals the
 * screen's").
 *
 * No person quote moves under a custom tradition in 120 towns searched, so a quote comparison cannot red when the session
 * drops the screen's inputs. This case reads the INPUTS instead: every card slot the session renders is handed, by its
 * provider, the value it plans with; the probe records it, and the plan made from it must equal the screen's plan
 * (`OutputContainer.jsx :: voicesAudience`: the owner's audience, the record, the store's `customContent.traditions`),
 * card for card, including the tradition cards the session never shows.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { cleanup, render } from '@testing-library/react';
import React from 'react';

const CUSTOM = [{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }];

vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
    phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [],
    customContent: { traditions: [{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }] } };
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  useStore.subscribe = () => () => {};
  return { useStore, default: useStore };
});

/** @type {any[]} */ const seen = [];
vi.mock('../../src/components/primitives/CardVoice.jsx', async () => {
  const actual = /** @type {any} */ (await vi.importActual('../../src/components/primitives/CardVoice.jsx'));
  const { useContext } = await import('react');
  function Probe() { seen.push(useContext(actual.VoicesAudienceContext)); return null; }
  return { ...actual, default: Probe };
});

import SessionMode from '../../src/components/session/SessionMode.jsx';
import { voicePlanOf } from '../../src/domain/voices/voicePlan.js';

afterEach(cleanup);

describe('the session plans with the screen\'s inputs (V-4 (F))', () => {
  // V-4 (F)'s premise RE-POINTED at the join with the line (READER VOICES 3 FINAL (2), the chair's 00:10 UTC 2026-11-30): the
  // line's K1b founds each town's rites keyed on its id, so dp-city-59 founds other rites and the DM's added rite is no longer
  // drawn there (its card 'not-drawn': the plan is the same with and without it). On C dp-city-4 the DM's rite still moves the
  // plan for the plainest reason: its OWN card draws a quote (the builder's probe on the join: 146 of C's 900 towns move)
  it('dp-city-4 with one custom tradition: every slot\'s plan equals the screen\'s, card for card', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    await dens.loadGenerationLawPayloads();
    const s = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    seen.length = 0;
    render(<SessionMode settlement={s} onClose={() => {}} />);
    expect(seen.length, 'the session renders card slots (the test has teeth)').toBeGreaterThan(0);
    const screen = voicePlanOf(structuredClone(s), { audience: 'owner', customTraditions: CUSTOM });
    const without = voicePlanOf(structuredClone(s), { audience: 'owner' });
    const flat = (/** @type {any} */ p) => [...p.quotes].map(([k, q]) => `${k} ${q.lineId} ${q.speaker.id} ${q.text}`).sort();
    expect(flat(screen), 'the custom tradition moves this town\'s plan (so a dropped input reds)').not.toEqual(flat(without));
    const lantern = screen.cards.find((c) => c.kind === 'tradition' && c.label === 'Lantern Night');
    expect(screen.quotes.has(`tradition:${lantern?.id}`), 'why: the DM\'s rite\'s own card speaks').toBe(true);
    for (const v of seen) {
      expect(v.audience).toBe('owner');
      expect(v.customTraditions, 'the store\'s custom traditions reach the slot').toEqual(CUSTOM);
      expect(flat(voicePlanOf(structuredClone(v.settlement), { audience: v.audience, customTraditions: v.customTraditions }))).toEqual(flat(screen));
    }
  }, 120_000);
});

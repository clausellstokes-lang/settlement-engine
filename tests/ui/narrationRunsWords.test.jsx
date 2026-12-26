/** @vitest-environment jsdom */
/**
 * MEND 2 (Q): while a narration runs, its own line on the bookmark says what leaving costs; and the line of a narration that broke
 * off, which speaks of its credits, is no shortage of credits, so it draws no press that sells them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', async () => ({ ...(await import('./lookPatternGuard.js')).supabaseStub(), isConfigured: true }));

import DossierRail from '../../src/components/organic/DossierRail.jsx';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import { useStore } from '../../src/store/index.js';

const LEAVING = 'If you leave this page, or your connection is lost, before it is done, its credits are spent.';
const TOWN = { id: 't1', name: 'Hand', tier: 'village', population: 300 };
const SAVE = { id: 'save-t1', name: 'Hand', settlement: TOWN, aiData: {} };
const HANDLERS = Object.fromEntries(['onEdit', 'onPolishAi', 'onRegenerateAi', 'onExport', 'onShare'].map((k) => [k, () => {}]));
const rail = (running) => render(
  <DossierRail name="Overview" settlement={TOWN} save={SAVE} handlers={HANDLERS} canEdit aiLoading={running} displayProgress={running ? 'Writing' : null}>
    <div />
  </DossierRail>,
);

beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  window.matchMedia = vi.fn((media) => ({ media, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); useStore.setState({ aiError: null, aiSettlement: null, showNarrative: false }); });

describe('the words of a running narration', () => {
  it('says what leaving costs under its line while it runs, and nothing of it at rest', () => {
    useStore.setState({ phase: 'draft', aiSettlement: null, aiDailyLife: null });
    rail(false);
    expect(screen.queryByText(LEAVING)).toBeNull();
    cleanup();
    rail(true);
    const said = screen.getAllByText(LEAVING);
    expect(said.length).toBeGreaterThan(0);
    expect(said[0].closest('.lk-act').textContent).toMatch(/Enhance/);
  });

  it('no other line of a narration sells any, whatever it says of credits (row 1184)', () => {
    for (const aiError of ['Narration is unavailable for now. No credits were charged. Try again later.',
      'You have reached today\u2019s limit for narrations. No credits were charged. Try again tomorrow.',
      'The enhancement broke off. What had arrived is kept. The credits for this enhancement were not returned. Write to Support and give this code: row-7.']) {
      useStore.setState({ aiError });
      render(<OutputContainer settlement={TOWN} />);
      expect(screen.queryAllByText(aiError).length).toBeGreaterThan(0);
      expect(screen.queryByRole('button', { name: /View plans/ })).toBeNull();
      cleanup();
    }
  });

  it('a narration that broke off sells no credits; a shortage still opens the plans', () => {
    const words = 'The enhancement broke off. What had arrived is kept, and its credits are back.';
    useStore.setState({ aiError: words });
    render(<OutputContainer settlement={TOWN} />);
    expect(screen.queryAllByText(words).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /View plans/ })).toBeNull();
    cleanup();
    useStore.setState({ aiError: 'You need 5 credits for this. You have 1.' });
    render(<OutputContainer settlement={TOWN} />);
    expect(screen.queryByRole('button', { name: /View plans/ })).not.toBeNull();
  });

  it('what was added since the narration (row 1182): said on the narrated page alone', () => {
    const line = 'What you added since the enhancement stands under \u201cSimulated\u201d only. \u201cEnhance again\u201d brings it in.';
    const now = { ...TOWN, npcs: [{ id: 'npc_added_1', name: 'Ada' }], institutions: [], config: {} };
    const then = { ...TOWN, npcs: [], institutions: [], config: {}, thesis: 'A town.' };
    useStore.setState({ aiError: null, aiSettlement: then, showNarrative: true });
    render(<OutputContainer settlement={now} />);
    expect(screen.queryAllByText(line)).toHaveLength(1);
    act(() => { useStore.setState({ showNarrative: false }); });
    expect(screen.queryAllByText(line)).toHaveLength(0);
    act(() => { useStore.setState({ showNarrative: true, aiSettlement: { ...then, npcs: now.npcs } }); });
    expect(screen.queryAllByText(line)).toHaveLength(0);
  });
});

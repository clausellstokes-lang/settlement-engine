/** @vitest-environment jsdom */

/**
 * tests/ui/spineRecordOnPaper.test.jsx: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The spine of "How it was
 * made" (`PipelineRail.jsx`'s `SimulationSpine`; the rail reads the public dossier's served record and names the exports that
 * page prints) is a record: its white ground, its box and its gold side bar leave, and it takes the page's own entry form (the
 * kit's hairline above and the kit's `.lk-entry` padding), as the chronicle's entry does. Not one word, row or order changes.
 * The rail's own plate around it is the pop-up's and is not touched.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { gen } from '../simulation/simHelpers.js';

const H = vi.hoisted(() => ({ state: null }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/store/index.js', () => { const useStore = (sel) => sel(H.state); useStore.getState = () => H.state; return { useStore }; });
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

const { default: PipelineRail } = await import('../../src/components/PipelineRail.jsx');

afterEach(() => { cleanup(); H.state = null; });

describe("the rail's spine is written on the paper as the page's own record", () => {
  test('no ground, no box, no side bar; the kit\'s hairline above and the entry\'s padding; its rows stay', () => {
    const settlement = gen({ settType: 'town' }, 'cards4-spine');
    H.state = { settlement, pipelineHistory: [{ id: 'resolveConfig', ts: 1, summary: 'Config resolved' }] };
    const { container } = render(<PipelineRail />);
    const card = container.querySelector('section[aria-label="Simulation spine"]');
    expect(card, 'the spine draws (positive control)').toBeTruthy();
    const s = card.style;
    expect(s.borderLeft || '', 'no side bar').toBe('');
    expect(s.border || '', 'no box').toBe('');
    expect(s.background || s.backgroundColor || '', 'no ground').toBe('');
    expect(s.borderTop, 'the kit\'s hairline above').toBe('1px solid rgb(200, 184, 154)');
    expect(s.padding, 'the kit\'s entry padding').toBe('0.7rem 0px 0.75rem');
    expect(card.textContent.startsWith('Spine'), 'its head stays').toBe(true);
    expect(card.querySelectorAll('dl > div').length, 'its rows stay').toBeGreaterThanOrEqual(6);
  });
});

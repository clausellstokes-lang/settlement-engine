/** @vitest-environment jsdom */
/**
 * guidanceLook.test.jsx: GUIDANCE IN THE NEW LOOK (LOOK SUMMARY 3, 2026-12-15; T-21 point 3, LOOK-ALL-COMMON point F; the
 * chair's ruling of 03:09 UTC). Guidance stands on two faces: the maker's page, and the shared page whose owner opted to
 * show the maker's content (mounted here as the shared page mounts it). On both it draws in the kit's devices: the kit's
 * page; each panel a block whose title is a section head the floating list reads (an `h2.lk-sechead__text` with an
 * address, T-34 point 3 (e)); the compass's groups under group labels; and none of the old tab's own boxes (an inline
 * border or background). ONE PLANT: an old box set into the drawn page is found by the same detector.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import DMCompassTab from '../../src/components/new/tabs/DMCompassTab.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { headsIn } from '../../src/components/organic/SectionList.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(() => cleanup());

const BORN = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'guidance-look', customContent: {} });
/** The narrative layer's four fields, as a narrated record carries them. */
const TOWN = {
  ...BORN,
  dmCompass: { hooks: ['A hook line.', 'A second hook line.'], redFlags: ['A red flag line.'], twist: 'A twist line.' },
  identityMarkers: ['A marker line.'],
  frictionPoints: [{ who: 'Who one', what: 'What one.' }],
  connectionsMap: [{ from: 'From one', nature: 'owes', via: 'Via one', to: 'To one' }, { from: 'From two', nature: 'fears', to: 'To two' }],
};
const ADDRESSES = ['guidance-compass', 'guidance-identity-markers', 'guidance-friction-points', 'guidance-connections-map'];

function oldBoxes(root) {
  return [...root.querySelectorAll('[style]')].filter((el) => {
    const s = el.style;
    return !!(s.border || s.borderLeft || s.borderTop || s.borderBottom || s.background || s.backgroundColor);
  });
}

function expectTheKit(page) {
  expect(page, 'the page is the kit\'s page').not.toBeNull();
  expect(page.matches('article.lk-page')).toBe(true);
  expect(headsIn(page).map((h) => h.id), 'one addressed head a panel, the frame\'s door reads them').toEqual(ADDRESSES);
  expect(headsIn(page).map((h) => h.words)).toEqual(['Guidance', 'Identity Markers', 'Friction Points', 'Connections Map']);
  expect(page.querySelectorAll('h3.lk-group').length, 'the compass\'s three groups').toBe(3);
  expect(page.querySelectorAll('.lk-entry').length, 'a friction point is an entry').toBe(1);
  expect(oldBoxes(page), 'no old box').toEqual([]);
}

describe('Guidance is drawn in the kit\'s devices on both its faces', () => {
  it('the maker\'s page', () => {
    const { container } = render(<DMCompassTab settlement={TOWN} />);
    expectTheKit(container.querySelector('[data-testid="dm-compass-tab"]'));
  });

  it('the shared page whose owner opted to show the maker\'s content, mounted as the shared page mounts it', async () => {
    render(<PublicDossierView dossier={{ settlement: TOWN, name: TOWN.name, tier: TOWN.tier, shareDm: true }} showHeader={false} />);
    fireEvent.click(document.querySelector('#sf-tab-dm_compass'));
    expectTheKit(await screen.findByTestId('dm-compass-tab', {}, { timeout: 30000 }));
  }, 120000);

  it('the empty state is a line of the kit\'s page', () => {
    const { container } = render(<DMCompassTab settlement={{ name: 'Bare' }} />);
    const page = container.querySelector('article.lk-page');
    expect(page).not.toBeNull();
    expect(page.textContent).toBe('No guidance yet. Run the Narrative Layer to draw it out.');
    expect(oldBoxes(container)).toEqual([]);
  });

  it('THE PLANT: an old box set into the drawn page is found', () => {
    const { container } = render(<DMCompassTab settlement={TOWN} />);
    const planted = document.createElement('div');
    planted.setAttribute('style', 'background: #faf8f4; border: 1px solid #d8c090');
    (container.querySelector('article.lk-page') || container.firstElementChild).appendChild(planted);
    expect(oldBoxes(container)).toContain(planted);
  });
});

/** @vitest-environment jsdom */
/**
 * firstDossierNoTeachingCard.test.jsx — A FIRST DOSSIER OPENS WITH NO TEACHING CARD.
 *
 * The sixteenth chair's site-defects lane, section B, row T (decided by the chair under the
 * owner's deferral, 2026-12-06): the three first-visit teaching cards are removed. They printed
 * one fixed example on every new account's first dossier, whatever the town held ("The captain
 * is corrupt because the wall fund is short.", "If the salt road closes, this town runs out in
 * 11 days.", "This hook came from the tension above"), so a town with no captain and no salt
 * road was told it had both.
 *
 * Measured before the cure (the lane's STATE-B row T): a free account with no saved town,
 * /create, one forge, at 1440 and at 390 wide, printed the region "First-dossier teaching
 * callouts" with all three cards over the Overview.
 *
 * What is proved here, on the account the cards were shown to (signed in, free, nothing saved,
 * on the page the town was forged on): the dossier's Overview renders (the anchor), and no
 * teaching card and none of their words print beside it. The cards' words are gone from the
 * copy file too, so they cannot come back through another host.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const mocks = vi.hoisted(() => ({ state: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  useStore.setState = (next) => Object.assign(mocks.state, typeof next === 'function' ? next(mocks.state) : next);
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));

import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { en } from '../../src/copy/en.js';

/** The three cards' own eyebrows and the band's label, as the parent printed them. */
const CARD_WORDS = [
  'Why this town hangs together',
  'Why this is a session',
  'Where hooks come from',
];

afterEach(() => cleanup());

describe('a new account\'s first dossier prints no teaching card', () => {
  it('signed in, free, nothing saved, on /create: the Overview renders and no card prints', async () => {
    await ensureLaws();
    const settlement = normalizeSettlement(birth(0).settlement);
    window.history.replaceState({}, '', '/create');
    window.matchMedia = vi.fn((query) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
    for (const k of Object.keys(mocks.state)) delete mocks.state[k];
    Object.assign(mocks.state, {
      auth: { tier: 'free', user: { id: 'u-new' } },
      settlement,
      savedSettlements: [],
      isElevated: () => false,
      setPurchaseModalOpen: () => {},
      setActivePricingMoment: () => {},
      campaigns: [],
      userPrefs: {},
      editMode: false,
      applyUserEditAction: () => {},
      revertUserEditAction: () => {},
    });
    const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
    const { container } = render(React.createElement(OutputContainer, { settlement }));
    // The anchor: the Overview tab's panel is on the page with the town in it.
    await screen.findAllByRole('tab', { name: /Overview/ });
    const panel = await waitFor(() => {
      const p = container.querySelector('#sf-panel-overview');
      if (!p || !p.textContent.includes(settlement.name)) throw new Error('the Overview panel has not rendered the town yet');
      return p;
    }, { timeout: 20000 });
    // Every lazy chunk the Overview asks for has had its turn before the absence is read.
    await new Promise((r) => setTimeout(r, 300));
    const regions = [...container.querySelectorAll('[role="region"]')].map((n) => n.getAttribute('aria-label'));
    regions.push('the Overview panel');
    expectAbsentWithAnchor(regions, 'First-dossier teaching callouts', 'the Overview panel',
      'a teaching band printed on a new account\'s first dossier');
    const text = panel.textContent;
    const shown = CARD_WORDS.filter((w) => text.includes(w));
    expect(text).toContain(settlement.name);
    expect(shown, 'a teaching card\'s words printed on the first dossier').toEqual([]);
  }, 60000);

  it('the cards\' words are gone from the copy file', () => {
    const copyText = JSON.stringify(en);
    const left = CARD_WORDS.filter((w) => copyText.includes(w));
    expect(copyText).toContain('This section of the dossier could not be displayed.'); // the anchor: the copy file is the one the dossier reads (`OutputContainer.jsx`: t('errors.dossierSection'))
    expect(left).toEqual([]);
    expectAbsentWithAnchor(Object.keys(en), 'firstDossierCallouts', 'common',
      'the teaching cards\' copy block is still in the copy file');
  });
});

/** @vitest-environment jsdom */
/**
 * lookSiteHomePopulation.test.jsx (LOOK SITE 4, find (b); the chair's T-44 point 1 (c) (vii)): HOME'S FIRST
 * DEMONSTRATION PRINTS THE POPULATION AS THE KIT'S PLAIN LABEL.
 *
 * The brief's card (`home/LandingArtifacts.jsx :: MiniDossierCard`) printed "Population <n>" in the shared badge, a
 * rounded gold pill. It is the kit's capitals label (the form of `.lk-entry__label`, as the Library's "Sample" mark
 * draws it: sans, 700, spaced capitals, the secondary ink), with no ground, edge, padding or corner. Its words are
 * unchanged.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MiniDossierCard, BAR_INK } from '../../src/components/home/LandingArtifacts.jsx';
import { tl } from '../../src/copy/landing.js';
import { fixture } from '../../src/components/home/landingFixture.js';

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: {}, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

afterEach(() => cleanup());

const asDrawn = (colour) => { const el = document.createElement('i'); el.style.color = colour; return el.style.color; };

describe('the brief\'s population is the kit\'s plain label', () => {
  test('its words unchanged; no ground, edge, padding or corner; spaced capitals in the secondary ink', () => {
    render(<MiniDossierCard onNavigate={() => {}} />);
    const words = tl('brief.population', { n: fixture.town.population });
    const label = screen.getByText(words, { exact: true });
    expect(label.textContent).toBe(words);
    const st = label.style;
    expect(st.background || st.backgroundColor, 'no ground').toBe('');
    expect(st.border, 'no edge').toBe('');
    expect(st.borderRadius, 'no corner').toBe('');
    expect(st.padding, 'no padding').toBe('');
    expect(st.textTransform).toBe('uppercase');
    expect(st.fontWeight).toBe('700');
    // RE-AIMED by CURES LOOK 4 (h1)(b): the label stands on the miniature's dark name bar, in the bar's light ink (#E6DBC6).
    expect(st.color, 'the bar\'s light ink').toBe(asDrawn(BAR_INK));
  });
});

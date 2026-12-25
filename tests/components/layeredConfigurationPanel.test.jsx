/** @vitest-environment jsdom */
/**
 * layeredConfigurationPanel.test.jsx — the Create reorg (UX overhaul Phase 6).
 * Pins:
 *   • Foundations renders ALWAYS; Fine-tune / Deep-constraints are collapsibles.
 *   • The 17-archetype "Character" preset is a top-level Tier-1 card (out of
 *     SliderPanel).
 *   • Each Deep-constraints section keeps its wizard STEP ID and fires
 *     wizard_step_viewed when opened (funnel analytics continuity).
 *   • The premium "Place in Region" close-out card renders.
 *   • ONE HOST (owner, 2026-10-30: "you repeat some blocks twice"): with the REAL
 *     ConfigurationPanel mounted, the Character card and the Place in Region card
 *     each appear once, and Basic carries no priority sliders.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const trackMock = vi.fn();
vi.mock('../../src/lib/analytics.js', () => ({
  track: (...a) => trackMock(...a),
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// Stub the heavy content panels to bare markers. ConfigurationPanel echoes its
// showFineTune prop so the Basic/Advanced gating is assertable.
// `__realInner` swaps the stubs for the REAL ConfigurationPanel + CharacterPresetCard
// so the one-card-per-panel pin below sees every mount the real tree makes.
let __realInner = false;
vi.mock('../../src/components/ConfigurationPanel.jsx', async (importOriginal) => {
  const Real = (await importOriginal()).default;
  return { default: (props) => (__realInner
    ? <Real {...props} />
    : <div data-testid="configuration-panel" data-fine-tune={String(props.showFineTune)}>foundations</div>) };
});
vi.mock('../../src/components/InstitutionalGrid.jsx', () => ({ useInstitutionsMatchCount: () => 0, useInstitutionsRelatedCount: () => 0, default: () => <div data-testid="institutions-panel" /> }));
vi.mock('../../src/components/ServicesTogglePanel.jsx', () => ({ useServicesMatchCount: () => 0, useServicesRelatedCount: () => 0, default: () => <div data-testid="services-panel" /> }));
vi.mock('../../src/components/TradeDynamicsPanel.jsx', () => ({ useGoodsMatchCount: () => 0, useGoodsRelatedCount: () => 0, default: () => <div data-testid="trade-panel" /> }));
// CharacterPresetCard + PlaceInRegionCard read the store; render real wrappers
// over a store mock so the cards mount. CharacterPresetCard echoes its `advanced`
// prop so the mobile-defer (Advanced chips/sliders -> Basic chip-only) is assertable.
vi.mock('../../src/components/generate/CharacterPresetCard.jsx', async (importOriginal) => {
  const Real = (await importOriginal()).default;
  return { default: (props) => (__realInner
    ? <div data-testid="character-preset-card" data-advanced={String(props.advanced)}><Real {...props} /></div>
    : <div data-testid="character-preset-card" data-advanced={String(props.advanced)} />) };
});
vi.mock('../../src/components/generate/PlaceInRegionCard.jsx', () => ({ default: () => <div data-testid="place-in-region-card" /> }));

// useIsMobile is a controllable mock: __mobileFlag drives the reactive flag so a
// single suite can exercise both the desktop (default false) and mobile branches.
let __mobileFlag = false;
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => __mobileFlag }));

import LayeredConfigurationPanel from '../../src/components/generate/LayeredConfigurationPanel.jsx';
import { FORK_SEED_MAX, forkIdentity } from '../../src/lib/anonForkSalt.js';
import { SAMPLE_SETTLEMENTS, forkSeedFor } from '../../src/data/sampleSettlements.js';
import { generateSeed, SEED_ENTROPY_LEN, SEED_SEQUENCE_LEN } from '../../src/kernel/prng.js';

describe('LayeredConfigurationPanel — Create reorg', () => {
  beforeEach(() => { trackMock.mockClear(); __mobileFlag = false; });
  afterEach(cleanup);

  it('renders Foundations always, the Character card top-level, and Place in Region', () => {
    render(<LayeredConfigurationPanel />);
    expect(screen.getByTestId('layered-configuration-panel')).toBeTruthy();
    // Foundations (the ConfigurationPanel) is always mounted.
    expect(screen.getByTestId('configuration-panel')).toBeTruthy();
    // Character preset promoted to a top-level card.
    expect(screen.getByTestId('character-preset-card')).toBeTruthy();
    // Place in Region close-out.
    expect(screen.getByTestId('place-in-region-card')).toBeTruthy();
  });

  it('Deep-constraints panels are collapsed by default, expand on click', () => {
    render(<LayeredConfigurationPanel />);
    // Not rendered until opened.
    expect(screen.queryByTestId('institutions-panel')).toBeNull();
    fireEvent.click(screen.getByText('Institutions'));
    expect(screen.getByTestId('institutions-panel')).toBeTruthy();
  });

  it('reports config step on mount and the deep section step ids on open', () => {
    render(<LayeredConfigurationPanel />);
    const stepViews = () => trackMock.mock.calls.filter(([ev]) => ev === 'WIZARD_STEP_VIEWED');
    expect(stepViews().some(([, p]) => p.step_id === 'config')).toBe(true);

    fireEvent.click(screen.getByText('Services'));
    expect(stepViews().some(([, p]) => p.step_id === 'services')).toBe(true);

    fireEvent.click(screen.getByText('Exports'));
    expect(stepViews().some(([, p]) => p.step_id === 'trade')).toBe(true);
  });

  // POINT 129 (the owner, 2026-12-01): the product gives no person a way to type a
  // seed in to generate. The exact-seed field that stood at the top of the Advanced
  // panel is removed with its "Current draft seed" line and its Copy button; a new
  // town mints its seed exactly as an untyped one always did.
  it('the Advanced panel offers no field to type a seed and prints no seed', () => {
    render(<LayeredConfigurationPanel mode="advanced" />);
    expect(screen.queryByLabelText(/seed/i), 'a seed field is offered').toBeNull();
    expect(screen.queryByPlaceholderText(/seed/i), 'a seed placeholder is offered').toBeNull();
    expect(screen.queryByRole('button', { name: /forge seed/i }), 'a seed forge button is offered').toBeNull();
    expect(screen.queryByText(/seed/i), 'the panel prints the word seed').toBeNull();
    // anchored: the Advanced panel did render (its Foundations band is drawn).
    expect(screen.getByText('Foundations')).toBeTruthy();
  });

  it('the fork address ceiling admits every seed the product forks, and a minted seed is its own declared width', () => {
    // ODQ §934.72's declared length outlives the field it was first read by: a minted
    // or forked seed may never exceed the address ceiling lib/anonForkSalt.js derives.
    for (const sample of SAMPLE_SETTLEMENTS) {
      for (const who of [null, '7c9e6679-7425-40de-944b-e07fc1f90ae7']) {
        const seed = forkSeedFor(sample, forkIdentity(who));
        expect(seed.length, `${sample.id} would be clipped by the field`)
          .toBeLessThanOrEqual(FORK_SEED_MAX);
      }
    }
    // RE-AIMED 2026-12-22 (RUN 2, the chair's ruling THE MINT'S LENGTH, kernel/prng.js :: SEED_ENTROPY_LEN 26): a minted seed is
    // longer than a fork's on purpose; its width is the clock's (eight or nine digits), the sequence and the entropy, no more.
    const minted = generateSeed();
    expect(minted.length).toBe(Date.now().toString(36).length + SEED_SEQUENCE_LEN + SEED_ENTROPY_LEN);
  });

  it('can suppress the Place in Region card', () => {
    render(<LayeredConfigurationPanel showPlaceInRegion={false} />);
    expect(screen.queryByTestId('place-in-region-card')).toBeNull();
  });

  it('advanced mode (default) exposes Fine-tune, Deep constraints, and Place in Region', () => {
    render(<LayeredConfigurationPanel mode="advanced" />);
    expect(screen.getByTestId('configuration-panel').getAttribute('data-fine-tune')).toBe('true');
    // Deep-constraints group now leads with a keyword-first scent header (P1),
    // not the muted "Deep constraints" micro-cap.
    expect(screen.getByText(/Institutions, services and exports/)).toBeTruthy();
    expect(screen.getByText('Institutions')).toBeTruthy();
    expect(screen.getByText('Services')).toBeTruthy();
    expect(screen.getByText('Exports')).toBeTruthy();
    expect(screen.getByTestId('place-in-region-card')).toBeTruthy();
  });

  it('basic mode stops at Character + Foundations — no Fine-tune, Deep constraints, or Place in Region', () => {
    render(<LayeredConfigurationPanel mode="basic" />);
    // Character + Foundations still present.
    expect(screen.getByTestId('character-preset-card')).toBeTruthy();
    expect(screen.getByTestId('configuration-panel')).toBeTruthy();
    // Foundations renders WITHOUT the Fine-tune block.
    expect(screen.getByTestId('configuration-panel').getAttribute('data-fine-tune')).toBe('false');
    // No Deep constraints (Institutions/Services/Trade) and no Place in Region.
    expect(screen.queryByText('Deep constraints')).toBeNull();
    expect(screen.queryByText('Institutions')).toBeNull();
    expect(screen.queryByText('Services')).toBeNull();
    expect(screen.queryByText('Exports')).toBeNull();
    expect(screen.queryByTestId('place-in-region-card')).toBeNull();
  });

  // ── ONE HOST (owner, 2026-10-30) ───────────────────────────────────────
  // ConfigurationPanel used to mount its OWN CharacterPresetCard (always the
  // Advanced form) and its OWN PlaceInRegionCard beneath Foundations, so Create
  // showed both cards twice and Basic leaked the Advanced priority sliders. The
  // layered panel is the one host; the real inner panel must add neither card.
  describe('one host: each card mounts once (real ConfigurationPanel)', () => {
    beforeEach(() => { __realInner = true; });
    afterEach(() => { __realInner = false; });

    it('Basic: one Character card in its chip-only form, no sliders, no Place in Region', () => {
      render(<LayeredConfigurationPanel mode="basic" />);
      // anchored: the real Foundations controls are on the page.
      expect(screen.getByLabelText('Name')).toBeTruthy();
      const cards = screen.getAllByTestId('character-preset-card');
      expect(cards.map((c) => c.getAttribute('data-advanced'))).toEqual(['false']);
      expect(screen.getAllByText('Devout community')).toHaveLength(1);
      expect(screen.queryByLabelText('Economy'), 'Basic leaked the Advanced priority sliders').toBeNull();
      expect(screen.queryByTestId('place-in-region-card')).toBeNull();
    });

    it('Advanced: one Character card with its sliders, one Place in Region card', () => {
      render(<LayeredConfigurationPanel mode="advanced" />);
      expect(screen.getByLabelText('Name')).toBeTruthy();
      const cards = screen.getAllByTestId('character-preset-card');
      expect(cards.map((c) => c.getAttribute('data-advanced'))).toEqual(['true']);
      expect(screen.getAllByLabelText('Economy')).toHaveLength(1);
      expect(screen.getAllByTestId('place-in-region-card')).toHaveLength(1);
    });
  });

  // ── Mobile pass (Phase 5) ────────────────────────────────────────────────
  // On a phone, Advanced is a desktop authoring console: the hard-constraint
  // editors (Institutions / Services / Trade), the Fine-tune dials, the Advanced
  // slider/Custom character surface, and Place in Region all defer to desktop.
  // The Basic authoring path stays fully usable (Character chips + Foundations +
  // name + Generate). Desktop must stay byte-identical — the assertions above run
  // with the flag off and are untouched.
  describe('mobile defers the Advanced console (keeps Basic authoring)', () => {
    beforeEach(() => { __mobileFlag = true; });

    it('gates Deep constraints behind a calm desktop notice and drops the raw editors', () => {
      render(<LayeredConfigurationPanel mode="advanced" />);
      // The "best on desktop" gate stands in for the constraint console.
      expect(screen.getByTestId('deep-constraints-mobile-gate')).toBeTruthy();
      expect(screen.getByText('Open on a wider screen to force or exclude institutions, services and exports.')).toBeTruthy();
      // The raw constraint editors and their disclosure headers are gone.
      expect(screen.queryByText('Institutions')).toBeNull();
      expect(screen.queryByText('Services')).toBeNull();
      expect(screen.queryByText('Exports')).toBeNull();
      expect(screen.queryByTestId('place-in-region-card')).toBeNull();
    });

    it('keeps the Basic authoring path: Character chips + Foundations without Fine-tune', () => {
      render(<LayeredConfigurationPanel mode="advanced" />);
      // Character + Foundations still mount so the phone can author + generate.
      expect(screen.getByTestId('character-preset-card')).toBeTruthy();
      expect(screen.getByTestId('configuration-panel')).toBeTruthy();
      // Advanced slider/Custom character surface and the Fine-tune dials defer:
      // both fall back to the Basic (non-advanced) shape on mobile.
      expect(screen.getByTestId('character-preset-card').getAttribute('data-advanced')).toBe('false');
      expect(screen.getByTestId('configuration-panel').getAttribute('data-fine-tune')).toBe('false');
    });

    it('Basic mode on mobile is unchanged — no gate, since there is nothing deferred', () => {
      render(<LayeredConfigurationPanel mode="basic" />);
      expect(screen.queryByTestId('deep-constraints-mobile-gate')).toBeNull();
      expect(screen.getByTestId('character-preset-card').getAttribute('data-advanced')).toBe('false');
      expect(screen.getByTestId('configuration-panel').getAttribute('data-fine-tune')).toBe('false');
    });
  });
});

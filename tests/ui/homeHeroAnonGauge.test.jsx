/** @vitest-environment jsdom */
/**
 * homeHeroAnonGauge.test.jsx — THE ANON GAUGE LAW (owner veto, cluster 1a).
 *
 * The HomeHero gauge must render ONLY the viewer's entitlement:
 *   • Anonymous  → ONE fixed station, Town (the owner, 2026-10-30). Every other
 *     size is ABSENT (not merely faint-and-disabled).
 *   • Signed-in  → all six stations (thorp → metropolis).
 *
 * The gauge stations are real <button data-settlement-size> nodes (the e2e
 * locator contract), so the assertion reads them straight off the DOM.
 *
 * It also pins THE FREE-TODAY LINE, which sits under the same CTA and is read
 * off the same counter: the anon allowance is 1 full generation + 2 rerolls
 * (lib/anonGenCounter.js), and the line used to render their SUM against the sum
 * cap — '3 of 3 free today' to a visitor who had one settlement coming. The
 * three states below are the three the counter can actually be in.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, waitFor } from '@testing-library/react';
import { t } from '../../src/copy/index.js';
import {
  ANON_SIZES, SIZE_LABEL, signInUnlocksClause, signInUnlocksSizes,
} from '../../src/config/tierFacts.js';

// WelcomeBackCard + AnonTierTeaser are out of scope (they self-gate and never
// render in these scenarios); stub them to null so their service-layer import
// chains stay out of the test.
vi.mock('../../src/components/home/WelcomeBackCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/AnonTierTeaser.jsx', () => ({ default: () => null }));

// Anon cap: never at cap, so the gauge + CTA render (not the unlock block).
// The two buckets are MUTABLE so the free-today line can be read in each state
// (vi.hoisted, because the factory runs before the module body's consts).
const anonLeft = vi.hoisted(() => ({ full: 1, reroll: 2 }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({
  // At cap is DERIVED from the same two buckets, exactly as the real module
  // derives it (both spent), so the at-cap arm below cannot disagree with the
  // counting arms above about what state the reader is in.
  anonAtCap: () => anonLeft.full === 0 && anonLeft.reroll === 0,
  anonFullRemaining: () => anonLeft.full,
  anonRerollRemaining: () => anonLeft.reroll,
}));

// Analytics is fire-and-forget; stub the Funnel the hero calls on mount.
vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { homepageView: vi.fn(), anonGenerationCompleted: vi.fn() },
}));

// Mutable store singleton — set `storeState.auth.tier` per test.
const storeState = {
  generateSettlement: vi.fn(),
  updateConfig: vi.fn(),
  setWizardMode: vi.fn(),
  setSelectedSettlementId: vi.fn(),
  auth: { tier: 'anon', displayName: null },
};
vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector(storeState),
}));

import HomeHero from '../../src/components/HomeHero.jsx';

const sizeValues = (container) =>
  Array.from(container.querySelectorAll('[data-settlement-size]'))
    .map(n => n.getAttribute('data-settlement-size'));

describe('HomeHero — the anon gauge law', () => {
  afterEach(cleanup);

  // ⛔ THE ANONYMOUS HERO FORGES A TOWN (the owner, 2026-10-30: "if you don't sign in the
  // only option, you have is a town"). MOVED BY CURES LOOK 3, unit (27) (the owner's word of about 10:07 UTC on 2026-12-16:
  // "for anonymous users, remove both buttons ... Turn that larger title ... into a larger button with gold ink"): no size
  // button and no "Forge a town"; the title is the one button, the gold blot inside the page's one heading, and its press
  // asks for a town as the removed button did.
  it('anonymous: no size, no "Forge a town"; the title is the gold button and it asks for a town', async () => {
    storeState.auth = { tier: 'anon', displayName: null };
    storeState.updateConfig = vi.fn();
    storeState.generateSettlement = vi.fn(async () => null);
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const heading = screen.getByRole('heading', { level: 1, name: t('hero.v2.headline') });
    const cta = screen.getByRole('button', { name: t('hero.v2.headline') });
    // anchored: the heading and its button are proven on this render, so the absences below are real.
    expect(heading.contains(cta)).toBe(true);
    expect(cta.classList.contains('sf-blot')).toBe(true);
    expect(cta.querySelector('svg'), 'the title button draws no icon').toBeNull();
    expect(sizeValues(container)).toEqual([]);
    expect(screen.queryByRole('button', { name: /^Forge a town/ })).toBeNull();
    expect(screen.getAllByRole('button').filter((b) => /^Forge a /.test(b.textContent))).toHaveLength(1);
    fireEvent.click(cta);
    await waitFor(() => expect(storeState.updateConfig).toHaveBeenCalledWith({ settType: 'town' }));
    expect(storeState.generateSettlement).toHaveBeenCalledTimes(1);
  });

  it('signed-in: renders the full six-station ladder (thorp → metropolis)', () => {
    storeState.auth = { tier: 'free', displayName: null };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const values = sizeValues(container);

    for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      expect(values).toContain(size);
    }
    expect(values).toHaveLength(6);
  });
});

describe('HomeHero — the free-today line tells the truth about the two buckets', () => {
  afterEach(() => { cleanup(); anonLeft.full = 1; anonLeft.reroll = 2; });

  const renderAnon = () => {
    storeState.auth = { tier: 'anon', displayName: null };
    return render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
  };

  // The line is read straight off the rendered node, so every arm below is the
  // sentence a visitor actually gets, not a registry lookup agreeing with itself.
  const renderedLine = (container) => {
    const hit = [...container.querySelectorAll('span')]
      .map((el) => el.textContent)
      .find((txt) => /^\(.*\)$/.test(txt || ''));
    return hit || '';
  };

  it('a fresh visitor is told one settlement and two rerolls, never "3 of 3"', () => {
    const { container } = renderAnon();
    expect(renderedLine(container)).toBe('(1 free settlement today, plus 2 rerolls)');
    // ⛔ THE DEFECT: the sum of the two caps, rendered as one interchangeable
    // allowance. Anchored by the live assertion above, which reads the same node.
    expect(screen.queryByText(/3 of 3 free today/)).toBeNull();
  });

  it('one reroll left reads in the singular', () => {
    anonLeft.reroll = 1;
    const { container } = renderAnon();
    expect(renderedLine(container)).toBe('(1 free settlement today, plus 1 reroll)');
  });

  // ⛔ THE CAP-RAISE GUARD. The first cut hardcoded the singular noun and the
  // reroll count into the sentence, so raising DEFAULT_DAILY_FULL_CAP would have
  // rendered "2 free settlement today" on the funnel's hottest line. Both nouns now
  // inflect off their own live count, which is what this arm holds: a bucket count
  // this product has never shipped, rendering correctly anyway.
  it('a raised full cap inflects BOTH nouns, never "2 free settlement"', () => {
    anonLeft.full = 2;
    anonLeft.reroll = 1;
    const { container } = renderAnon();
    expect(renderedLine(container)).toBe('(2 free settlements today, plus 1 reroll)');
  });

  it('no rerolls left drops the clause rather than saying "0 rerolls"', () => {
    anonLeft.reroll = 0;
    const { container } = renderAnon();
    expect(renderedLine(container)).toBe('(1 free settlement today)');
  });

  it('the full run spent, rerolls left: the line switches to the rerolls', () => {
    anonLeft.full = 0;
    anonLeft.reroll = 2;
    const { container } = renderAnon();
    expect(renderedLine(container)).toBe(`(${t('hero.v2.sublineRerolls', { rerolls: 2 })})`);
    expect(screen.queryByText(/free settlement today/)).toBeNull();
  });

  // ⛔ BOTH BUCKETS SPENT: the at-cap unlock block renders, and it named the sizes
  // the reader had ALREADY SPENT. TIER_GATE.anon.maxTier is 'town', and the spent
  // line directly above it says "You've explored hamlet, village, town" — so
  // "unlock thorp through metropolis" sold three of them back. This is the sentence
  // that actually renders; the registry twin (hero.anonCap.unlockTpl) is unrendered.
  //
  // ⚠ AND THEN IT SOLD TWO OF THREE (the owner, 2026-09-19). The correction above
  // over-corrected: the anonymous sizes are hamlet, village and town, so a THORPE is
  // ALSO something signing in unlocks, and the replacement list — "city and metropolis"
  // — was short by one. Hand-typed lists is the class; the sentence now interpolates
  // `signInUnlocksSizes()` (config/tierFacts.js: the ladder minus the anonymous set,
  // Oxford-joined), and THIS ARM READS THE SAME DERIVATION rather than a third copy of
  // the words, so a ceiling that moves cannot leave the pin behind.
  it('at cap, the unlock names the sizes signing in ADDS', () => {
    anonLeft.full = 0;
    anonLeft.reroll = 0;
    const { container } = renderAnon();
    const text = container.textContent;
    expect(text, 'the at-cap block did not render').toContain(t('hero.anonCap.spent'));
    expect(signInUnlocksSizes(), 'the derivation lost the thorpe').toContain('thorpe');
    // ⚠ THE CLAUSE GREW A THIRD PART (the owner, §934.34): pre-generation configuration
    // is a sign-in unlock too, so the sentence is composed from THREE facts rather than
    // two. This arm reads the composition, not a copy of the words.
    expect(signInUnlocksClause(), 'the clause lost the customize promise').toContain('to customize');
    expect(text).toContain(`to unlock ${signInUnlocksClause()}.`);
    // anchored: the spent line and the unlock sentence are both asserted PRESENT on this same render above, so a block that failed to render reds there first
    expect(text).not.toMatch(/thorp through metropolis/);
    // …and the sizes the reader already spent are not sold back to them.
    for (const key of ANON_SIZES) {
      // anchored: signInUnlocksSizes() is the derived unlock list this file proves non-empty and thorpe-bearing above.
      expect(signInUnlocksSizes(), `the unlock sentence offers ${key}, which an anonymous visitor already had`).not.toContain(SIZE_LABEL[key].toLowerCase());
    }
  });
});

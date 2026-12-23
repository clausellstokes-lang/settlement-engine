/**
 * @vitest-environment jsdom
 *
 * welcomeJourney.test.jsx — STILLS ARE THE FLOOR on the WELCOME (Slice C2 law #1).
 *
 * The test-level equivalent of the network-blocked walk: with no fine pointer and
 * no matchMedia (jsdom default) the scroll film never mounts, yet the COMPLETE
 * travel-and-stop journey still renders — the desk/stop stills paint (the floor),
 * the six travel legs exist, the film backdrop mints its lazy-ratchet fingerprint,
 * and EVERY re-vehicled section + CTA is present and functional before one video
 * byte arrives. The film is a progressive enhancement, never a dependency.
 *
 * (The full section/CTA retention contract is pinned by homeLanding.test.jsx; this
 * file adds the journey-floor half — legs, stills, fingerprint, film-absent.)
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import HomeLanding from '../../src/components/HomeLanding.jsx';
import { landing } from '../../src/copy/landing.js';
import { WELCOME_JOURNEY_FINGERPRINT } from '../../src/components/home/WelcomeJourneyBackdrop.jsx';

// Analytics is fire-and-forget (landing_funnel_used via the lazy helper); stub it
// so the mount path stays quiet — mirrors homeLanding.test.jsx.
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { homepageView: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double. The landing's
// See Cartographer is withheld while the Realm's door is closed (src/lib/underDevelopment.js,
// the owner's order of 2026-12-06; the closed arm is tests/components/sellingDoors.test.jsx), so
// this file opens that door and holds every assertion.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));

afterEach(cleanup);

function renderLanding(props = {}) {
  return render(
    <HomeLanding isMobile={false} signedIn={false} onNavigate={() => {}} onSignIn={() => {}} {...props} />,
  );
}

describe('THE WELCOME FLOOR — the journey renders from stills, film absent', () => {
  test('mounts the film backdrop with its lazy-ratchet fingerprint', async () => {
    const { container } = renderLanding();
    // Wait for the lazy below-fold (the backdrop rides that chunk).
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const backdrop = container.querySelector('[data-welcome-journey]');
    expect(backdrop, 'the Welcome film backdrop must mount').not.toBeNull();
    expect(backdrop.getAttribute('data-welcome-journey')).toBe(WELCOME_JOURNEY_FINGERPRINT);
  });

  test('paints a journey stop still (the floor) with no fine pointer / no film', async () => {
    const { container } = renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    // The floor is a crisp stop still under the (absent) video.
    const still = container.querySelector('img[src*="/media/journey-legs/"]');
    expect(still, 'the stop still floor must render film-independently').not.toBeNull();
    expect(still.getAttribute('src')).toMatch(/\/media\/journey-legs\/bg\/still-\d+-[a-z]+\.jpg$/);
    // Progressive enhancement only: jsdom has no matchMedia → no <video> anywhere.
    expect(container.querySelector('video'), 'no film byte without a fine pointer').toBeNull();
  });

  test('interleaves exactly six travel legs between the stops', async () => {
    const { container } = renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const legs = container.querySelectorAll('[data-welcome-leg]');
    expect(legs).toHaveLength(6);
    // The legs mark their 0-based index so the DOM order and index never disagree.
    expect([...legs].map((l) => l.getAttribute('data-welcome-leg'))).toEqual(['0', '1', '2', '3', '4', '5']);
  });

  // The town-stop caption pin was RETIRED 2026-08-01 by owner order ("remove
  // 'You have just watched this town grow.'") — the ruling that added it (THE
  // FILM RULING's stop-4 line) is superseded; copy + render + pin removed together.

  // ⛔ THIS ARM WOULD HAVE GONE VACUOUS RATHER THAN RED, WHICH IS WHY IT IS
  // REWRITTEN AND NOT JUST REPOINTED. It read `landing.forge.cta` and
  // `landing.commons.cta`, and the one-narrative rewrite (ODQ §934.30 item 3,
  // approved 2026-09-19) DELETED both keys: the three middle section asks became
  // read-on links so the page carries one ask at the top and one at the end.
  // A deleted key is `undefined`, and `getByRole('button', { name: undefined })`
  // matches EVERY button on the page — so this test would have gone on passing
  // while measuring nothing at all. The controls are named explicitly below and
  // the keys are asserted non-empty first, so an `undefined` name cannot happen
  // again silently.
  test('the page\'s two asks and its hand-offs are real controls before any video byte', async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });

    // ANTI-VACUITY: every name below must be a real string, or the queries that
    // follow would match indiscriminately.
    const named = {
      hero: landing.hero.cta,
      closer: landing.closer.cta,
      realm: landing.realm.cta,
    };
    for (const [role, name] of Object.entries(named)) {
      expect(typeof name === 'string' && name.length > 0, `landing copy key for "${role}" is missing`).toBe(true);
    }

    // THE TWO ASKS: the hero's and the closer's, both forging, both real buttons.
    expect(screen.getAllByRole('button', { name: named.hero }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('button', { name: named.closer }).length).toBeGreaterThanOrEqual(1);
    // THE HAND-OFFS ARE CUT: RULED-1 L7 took both "Read on" signposts ("Read on: the voice",
    // "Read on: set out") and their controls with them (d68591937d; the chair's ruling T-40).
    // The arm held that each was a real button; it now holds that the landing shows none.
    expect(landing.forge.readOn).toBeUndefined();
    expect(landing.commons.readOn).toBeUndefined();
    expect(screen.queryAllByRole('button', { name: /^Read on/ })).toHaveLength(0);
    // The one middle ask that survived: it is launch-locked, so it renders as a
    // DISABLED button until purchases open — present, and deliberately inert.
    // RE-AIMED (FIX 1): a control carrying the launch pill is not drawn at all while the launch switch is off (the owner,
    // 2026-12-18, "For now we can hide the purple buttons because that's for launch"; primitives/Button.jsx ::
    // launchControlsShown). Was: at least one such button drawn, disabled.
    expect(screen.queryAllByRole('button', { name: new RegExp(named.realm) })).toHaveLength(0);
  });
});

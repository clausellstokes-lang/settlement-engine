/**
 * @vitest-environment jsdom
 *
 * tests/ui/homeLanding.test.jsx — pins the scrollable Welcome page (the
 * salt-road landing) and its W-L2 derived-artifact contract.
 *
 * Contract locked here (landing spec §9 + owner amendments W-L2/1..5):
 *   - exactly ONE <h1> on the page (the hero), carrying the registry copy;
 *   - all five section headings render (from the copy registry, not literals);
 *   - the anon ceiling string appears EXACTLY once across the page;
 *   - decorative chips (Save to Library / Fork / Advance time) stay plain
 *     spans, never buttons (§3.8) — while the ONE interactive artifact control
 *     ("Visit Cnocby") renders as a real link to the village's page;
 *   - the hero primary CTA label equals landing.hero.cta for an anon visitor;
 *   - FIXTURE SHAPE: the frozen module carries non-empty derived artifacts
 *     (brief town + hooks, voice receipts + narration, why-trace deltas, the
 *     town's own advance events, chronicle, pins), an anon-ceiling settType, and
 *     engine version markers (the regen-policy drift signal). The fixture's
 *     FRESHNESS — that those facts are the ones the engine still derives — is a
 *     different question, and tests/build/landingFixtureFreshness.test.js asks
 *     it: a stale fixture has a perfect shape;
 *   - the mono provenance tag renders the world's age, and no seed (point 129);
 *   - COMMONS FALLBACK: with the gallery unreachable (jsdom → supabase
 *     unconfigured) the strip renders the Create page's three curated Founding
 *     Worlds with their real 'Fork this sample' buttons, and NOTHING on the page
 *     is labelled '(placeholder)' — the six decorative cards (invented names,
 *     invented authors, a 'City' of 412) were deleted on 2026-09-18.
 *
 * Copy is asserted against the `landing` registry object and the frozen
 * fixture, so a copy/fixture change is a data change here, never a literal edit.
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, waitFor, within } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import HomeLanding from '../../src/components/HomeLanding.jsx';
import { NAV } from '../../src/lib/routes.js';
import { landing, tl } from '../../src/copy/landing.js';
import { fixture } from '../../src/components/home/landingFixture.js';
import { SAMPLE_SIZE_WORD } from '../../src/components/home/LandingArtifacts.jsx';
import { forgeCeiling } from '../../src/components/home/LandingBelowFold.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { paperOffsets } from '../../src/design/paperNumber.js';
import { sampleNamed } from '../../src/lib/sampleAddress.js';
import { curly } from '../../src/domain/display/townText.js';
import { BOTTOM_NAV_H, FOOTER_INSET, FS, SP } from '../../src/components/theme.js';

/** A sample card's way there on the road, a link in the button's look since SAMPLE WORDS I (2026-12-25). The page's own "Visit Cnocby" stands in the brief (RE-AIMED 2026-12-25: both say "Visit" now), so the cards' are read in their section. */
const SAMPLE_BUTTON = /^Visit /;
const sampleButtons = async () => within(await screen.findByRole('region', { name: 'Sample settlements' }, { timeout: 10_000 })).getAllByRole('link', { name: SAMPLE_BUTTON });

// Analytics is fire-and-forget (landing_funnel_used via the SM-5-pattern lazy
// helper — lib/landingFunnelAnalytics.js imports track + EVENTS from this
// module); stub it so the mount path stays quiet.
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { homepageView: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// THE COMMONS STRIP fetches the public gallery on below-fold mount. jsdom has no
// Supabase config, so the REAL module resolves empty — the fallback state every
// other test in this file reads. This mock KEEPS that default (items: []) and lets
// the real-rows arm below hand the strip three published towns, which is the other
// half of the rule: three or more real rows and the real rows render.
// `gate`, when set, HOLDS the fetch unsettled so the in-flight state can be read.
const galleryRows = vi.hoisted(() => ({ items: [], gate: null, asked: [] }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchPublicGallery: async (given) => {
    galleryRows.asked.push(given);
    if (galleryRows.gate) await galleryRows.gate;
    return { items: galleryRows.items, hasMore: false, total: galleryRows.items.length };
  },
}));

afterEach(() => { cleanup(); galleryRows.items = []; galleryRows.gate = null; });

function renderLanding(props = {}) {
  return render(
    <HomeLanding
      isMobile={false}
      signedIn={false}
      onNavigate={() => {}}
      onSignIn={() => {}}
      {...props}
    />,
  );
}

describe('HomeLanding — scrollable landing', () => {
  test('renders exactly one h1 (the hero) carrying the registry copy', async () => {
    const { container } = renderLanding();
    // Wait for the lazy below-fold so any stray heading would have surfaced.
    // Generous timeout: the FIRST mount pays the store/gallery/fixture module
    // compile for the whole file (later tests hit the module cache).
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const h1s = container.querySelectorAll('h1');
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toBe(landing.hero.h1a);
  });

  // Owner walk orders 10/11 (2026-07-22) put the map card in the 02 slot (retitled
  // "The visual"), so brief.h2 renders nowhere. TE-STRIP-1 (owner ruling, ODQ §725)
  // then removed that slot entirely — it WAS the drawn settlement map — leaving FIVE
  // sections. The `map` copy block is gone with it.
  test('all five section headings render from the copy registry', async () => {
    renderLanding();
    // The voice's heading names the sample's own size (the strict pass, ruled line 16).
    const headings = [
      landing.forge.h2, tl('voice.h2', { size: SAMPLE_SIZE_WORD }),
      landing.realm.h2, landing.commons.h2, landing.closer.h2,
    ];
    // Step 7 (site-page landing, 2026-12-08) sets the Forge and Realm headings' sentences in their own
    // blocks, so each heading is found by its role and its name, which is the key's text.
    for (const h2 of headings) {
      expect(await screen.findByRole('heading', { name: h2 })).toBeTruthy();
    }
    // The removed section leaves no copy behind to render by accident — and BOTH
    // absences are anchored on a live sibling that travels the same registry path,
    // so neither can pass because the registry drifted away entirely.
    expectAbsentWithAnchor(Object.keys(landing), 'map', 'commons', 'landing copy registry');
    expectAbsentWithAnchor(Object.keys(landing.brief), 'waypoint', 'h2', 'landing.brief copy block');
  });

  test('visible waypoints stay contiguous after the map section was removed', async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });

    // 01..05 with no gap and no stale 06 — the five survivors renumbered in the
    // same act that removed "02 · The visual". The strict pass (ruled lines 15 and 28) renamed two:
    // "The voice" is "Narrate" and "The commons" is "The Gallery". A pill is read inside the road's
    // own marker (aria-hidden), since "Narrate" is also the voice's button.
    for (const pill of ['Forge', 'Narrate', 'The Realm',
      'The Gallery', 'Set out']) {
      const pills = screen.getAllByText(pill).filter((el) => el.closest('[aria-hidden="true"]'));
      expect(pills, `waypoint pill missing: ${pill}`).toHaveLength(1);
    }
    // The strict pass, unit A, row D2: the Realm's door's mark is heard, not hidden with the road's marker.
    const realmMarks = document.querySelectorAll('#realm [data-under-development-mark]');
    expect(realmMarks.length).toBeGreaterThan(0);
    for (const mark of realmMarks) expect(mark.closest('[aria-hidden="true"]')).toBeNull();
    expect(screen.queryByText('The voice')).toBeNull();
    expect(screen.queryByText('The commons')).toBeNull();
    // anchored: the loop immediately above asserts all FIVE surviving pills are present,
    // so a landing page that failed to render its waypoints at all reds there first — these
    // two queries can only be measuring the removed section and the retired sixth number.
    expect(screen.queryByText('02 · The visual')).toBeNull();
    expect(screen.queryByText('06 · Set out')).toBeNull();
  });

  // ⚠ THIS PIN WAS INVERTED, AND THE HISTORY IS THE POINT.
  // Owner walk order 10 (2026-07-22) removed the Instant Draft widget — the
  // ceiling string's only landing carrier — and this pin was written to hold
  // the landing CLEAR of it. What that silently also removed was the anon
  // SIZE-CEILING DISCLOSURE from the page an anonymous visitor actually enters
  // through; the copy key and its claims-parity binding stayed green the whole
  // time (§320.3, the rendered-surface vacuity).
  // §363.1 SUPERSEDES walk order 10 on exactly this point: "the anonymous size
  // ceiling appears in one sentence at the landing's anonymous entry point."
  // So the assertion flips from 0 to EXACTLY ONE — which is also what this
  // file's own docblock has claimed all along. Exactly one, not ≥1: two copies
  // of a disclosure is a design defect, and the §01 panel is its one home.
  // THE FADED TAIL + THE CAPPED TRACK (owner orders 2026-09-17, "Fix the small visual
  // defects"). The header is transparent, so a cream stop's empty bottom band read as a
  // plain strip under the arrow; each translucent-cream stop now fades that band into
  // the film over exactly its own height (the dark closer keeps its scene). The two-column
  // grid's track minimum is capped at the column, so a 390px phone no longer scrolls
  // sideways. jsdom has no layout and its CSSOM drops mask declarations, so these read
  // the style props React rendered; e2e/visual-polish.spec.js measures both in Chromium.
  // ⚠ THIS ARM USED TO RUN AT BOTH WIDTHS, AND NOW RUNS AT ONE. At phone width the
  // below-fold chunk is NOT MOUNTED (ODQ §934.27, pinned in its own block at the end of
  // this file), so there are no cream stops there to measure and the mobile pass would
  // wait out its timeout on a page behaving exactly as ordered. ⛔ THE CONSEQUENCE,
  // RECORDED RATHER THAN HIDDEN: LandingBelowFold's own `isMobile` branches — this tail
  // height among them — are now unreachable in production, because its ONE mount is
  // gated on `!isMobile`. Retiring them is a separate, larger edit in a file other lanes
  // hold work in; it is deliberately deferred and written down, not a bug to re-find.
  test('cream stops fade their empty tails into the film, and the two-column track never exceeds its column', async () => {
    const renderedStyle = (el) => {
      const key = Object.keys(el).find((k) => k.startsWith('__reactProps$'));
      return (key && el[key].style) || {};
    };
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const tailPx = 84;
    const cream = [...container.querySelectorAll('section.sf-landing-scene-cream')];
    expect(cream.map((section) => section.id)).toEqual(['forge', 'voice', 'realm', 'commons']);
    for (const section of cream) {
      expect(section.style.paddingBottom, `${section.id} tail height`).toBe(`${tailPx}px`);
      const style = renderedStyle(section);
      // RE-AIMED (LANDING FOG 1, the owner's order of 2026-12-19): the tail no longer fades by a straight mask on the
      // scene; the scene hands its tail's height to its fog bank (siteLate.css, THE LANDING'S FOG), whose foot thins
      // from the tail's top through the scene's outline. e2e/landing-fog.spec.js measures what the browser paints.
      expect(style['--sf-tail'], `${section.id} hands its tail to the fog`).toBe(`${tailPx}px`);
      expect(style.maskImage, `${section.id} draws no straight mask of its own`).toBeUndefined();
      expect(style.WebkitMaskImage, `${section.id} draws no prefixed straight mask`).toBeUndefined();
    }
    const closer = container.querySelector('#closer');
    expect(renderedStyle(closer).maskImage).toBeUndefined();
    expect(renderedStyle(closer)['--sf-tail']).toBeUndefined();
    const grids = [...container.querySelectorAll('#forge > .sf-home-sheet > div, #realm > .sf-home-sheet > div')].filter((el) => /380px/.test(el.style.gridTemplateColumns));
    expect(grids.length).toBe(2);
    for (const grid of grids) {
      expect(grid.style.gridTemplateColumns).toBe('repeat(auto-fit, minmax(min(380px, 100%), 1fr))');
    }
  });

  test('the anon ceiling string appears exactly once on the landing (§363.1)', async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 }); // page settled
    expect(screen.queryAllByText(forgeCeiling())).toHaveLength(1);
  });

  // RE-AIMED by CURES LOOK 4 (h1)(c): the samples' dummy buttons ("Save to Library" with "Free account", "Advance time") are gone,
  // so no control-shaped thing on the road does nothing; the real controls stay real buttons.
  test('the samples carry no dummy button; "Visit Cnocby" is a real link', async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    expect(screen.queryByText(landing.brief.save)).toBeNull();
    expect(screen.queryByText('Free account')).toBeNull();
    expect(screen.queryByText('Advance time')).toBeNull();

    // The commons fallback's fork controls are the OPPOSITE case and belong in
    // the same pin: they are REAL controls: each leads to its sample's page (RE-AIMED 2026-12-25,
    // SAMPLE WORDS I; they were buttons that forged). §3.8 forbids decorative chips that look like controls,
    // not controls that work.
    // Every sample has its one control, and a visitor is asked for no account (RE-AIMED 2026-12-25, the owner; from 2026-12-22 the city asked for one).
    const forks = await sampleButtons();
    expect(forks.map((b) => b.textContent)).toEqual(SAMPLE_SETTLEMENTS.map((x) => `Visit ${x.name}`));

    // The ONE interactive artifact control (owner addition W-L2/5).
    // RE-AIMED 2026-12-25 (the owner: "it should be a visit cnocby instead"): was "Forge this exact village".
    const [visit, ...others] = screen.getAllByRole('link', { name: 'Visit Cnocby' }).filter((b) => !forks.includes(b));
    expect(others).toEqual([]);
    expect(visit.getAttribute('href')).toBe('/gallery/cnocby');
    expect(visit.textContent).toBe(`Visit ${fixture.town.name}`);
  });

  test('the hero primary CTA label matches landing.hero.cta for anon', () => {
    const { container } = renderLanding({ signedIn: false });
    const hero = container.querySelector('section[aria-labelledby="sf-hero-title"]');
    expect(hero).toBeTruthy();
    const cta = within(hero).getByRole('button', { name: landing.hero.cta });
    expect(cta.tagName).toBe('BUTTON');
  });

  // ⛔ P29 (SITE-DEFECTS B, the sixteenth chair, measured 2026-12-06): a free account at
  // `/` and `/home`, 1440 and 390, met the first-visit hero with "Forge your first
  // settlement" and nothing that led to what it had already kept.
  // RE-AIMED (the strict pass, unit A, part two, rows M1 and M2): the hero's second button left for both faces (T-49
  // point 5: an act the header already offers). The way to the Library is the header's own "Library" station, at
  // 1,440 and at 390 (measured on the built page); and a member is not told to forge a "first" settlement. Was: "the
  // hero offers one way to the Library (P29)".
  for (const isMobile of [false, true]) {
    test(`signed in, ${isMobile ? 'phone' : 'desktop'}: the hero offers one button, "Go to Forge"; the Library is the header's (P29)`, () => {
      const library = NAV.find(n => n.id === 'settlements').label;
      expect(library).toBe('Library');
      const onNavigate = vi.fn();
      const { container } = renderLanding({ signedIn: true, isMobile, onNavigate });
      const hero = container.querySelector('section[aria-labelledby="sf-hero-title"]');
      expect(within(hero).getAllByRole('button').map((b) => b.textContent)).toEqual([landing.hero.ctaMember]);
      expect(landing.hero.ctaMember).toBe('Go to Forge'); // RE-AIMED: the owner's words of 2026-12-21 for the signed-in button
      within(hero).getByRole('button', { name: landing.hero.ctaMember }).click();
      expect(onNavigate).toHaveBeenCalledWith('generate');
      expect(within(hero).queryByRole('button', { name: library })).toBeNull();
      expect(within(hero).queryByRole('button', { name: /^Sign in$/ })).toBeNull();
    });
  }

  // RE-AIMED (the strict pass, unit A, ruled line 4): the visitor's second button, "Sign in", is gone; the
  // header offers it. Was: "signed out: the hero keeps Sign in and offers no Library door (P29 control)".
  test('signed out: the hero offers one button, to forge: no Sign in and no Library door (P29 control)', () => {
    const library = NAV.find(n => n.id === 'settlements').label;
    const { container } = renderLanding({ signedIn: false });
    const hero = container.querySelector('section[aria-labelledby="sf-hero-title"]');
    expect(within(hero).getAllByRole('button').map((b) => b.textContent)).toEqual([landing.hero.cta]);
    expect(within(hero).queryByRole('button', { name: /^Sign in$/ })).toBeNull();
    expect(within(hero).queryByRole('button', { name: library })).toBeNull();
    expect(landing.hero.signin).toBeUndefined();
  });

  // ── W-L2/1 + W-L2/5 — the frozen fixture's shape contract ─────────────────
  test('fixture module carries non-empty derived artifacts within the anon ceiling', () => {
    // Provenance + determinism promise.
    expect(fixture.seed).toBeTruthy();
    expect(fixture.weeks).toBeGreaterThan(0);
    // Engine version markers — the regen-policy drift signal.
    expect(fixture.engine.generatorVersion).toBeTruthy();
    expect(fixture.engine.simulationVersion).not.toBeNull();
    // The forge-exact replay inputs: full config recorded, anon-ceiling tier.
    expect(['hamlet', 'village', 'town']).toContain(fixture.forge.config.settType);
    expect(fixture.forge.mode).toBeTruthy();
    // Brief artifact.
    expect(fixture.town.name).toBeTruthy();
    expect(fixture.town.population).toBeGreaterThan(0);
    expect(fixture.town.prose).toBeTruthy();
    expect(fixture.town.pressure).toBeTruthy();
    expect(fixture.town.hooks.length).toBeGreaterThanOrEqual(2);
    for (const hook of fixture.town.hooks) {
      expect(hook.kind).toBeTruthy();
      expect(hook.tag).toMatch(/^derived · /);
      expect((hook.text || hook.rest || '').length).toBeGreaterThan(0);
    }
    expect(fixture.town.hooksMore).toBeGreaterThan(0);
    // Voice artifact: real receipts + the sanctioned stock narration.
    expect(fixture.voice.receipts.length).toBeGreaterThanOrEqual(3);
    for (const r of fixture.voice.receipts) {
      expect(r.label).toBeTruthy();
      expect(r.text).toBeTruthy();
    }
    expect(fixture.voice.narrated.length).toBeGreaterThan(100);
    // Why-trace: real band deltas with real causes.
    expect(fixture.realm.whyTrace.length).toBeGreaterThanOrEqual(3);
    for (const d of fixture.realm.whyTrace) {
      expect(d.axis).toBeTruthy();
      expect(d.from).toBeTruthy();
      expect(d.to).toBeTruthy();
      expect(d.from).not.toBe(d.to);
      expect(d.reason).toBeTruthy();
    }
    // The advance timeline: the town's OWN applied pulse events (ODQ §934.30
    // item 4). Week labels are the reader's unit; the season frame is the
    // advance report's chapter idiom.
    expect(fixture.realm.advance.length).toBeGreaterThanOrEqual(3);
    for (const e of fixture.realm.advance) {
      expect(e.week).toMatch(/^Week \d+$/);
      expect(e.season).toMatch(/^the \w+ of year \d+$/);
      expect(e.headline).toBeTruthy();
      expect(e.text).toBeTruthy();
    }
    // Chronicle + pins: real applied events, real generated names.
    expect(fixture.realm.chronicle.length).toBeGreaterThanOrEqual(3);
    for (const c of fixture.realm.chronicle) {
      expect(c.text).toBeTruthy();
      expect(c.week).toMatch(/^Week \d+$/);
    }
    expect(fixture.realm.pins.length).toBeGreaterThanOrEqual(2);
    expect(fixture.realm.pins[0].name).toBe(fixture.town.name);
  });

  // ── ODQ §934.30 item 4 — THE ADVANCE-TIME CARD SHOWS EVENTS, NOT DELTAS ────
  // The owner: "the advance time shouldn't describe deltas but should describe
  // actual events that have happened as we have designed." The card rendered
  // fixture.realm.whyTrace — three causal BAND crossings headed by an internal
  // axis name ("Trade connectivity: adequate → critical") whose reason lines read
  // "Pressure increased". It now renders fixture.realm.advance: the town's own
  // APPLIED pulse events, the records the in-app Chronicle and advance report
  // show. Both halves are pinned here, because "it stopped showing deltas" and
  // "it shows the events" are different regressions.
  test("the advance-time card renders the town's real events with their weeks, and no band delta", async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });

    const entries = fixture.realm.advance;
    // ANTI-VACUITY: the fixture must actually carry events, or every assertion
    // below is a loop over nothing and a negative over an empty card.
    expect(entries.length, 'the fixture carries no advance events — regenerate it').toBeGreaterThanOrEqual(3);

    // The card is the one headed by the advance-time title; its footer line is
    // the sibling that proves we grabbed the card and not a stray wrapper.
    const card = screen.getByText(tl('realm.whyTraceTitle', { week: fixture.weeks })).closest('div').parentElement;
    expect(card.textContent, 'the advance-time card was not found').toContain(landing.realm.derivedLine);

    // POSITIVE, FIRST: every event the run produced is on the card, with the week
    // it happened in and the sentence the engine wrote for it.
    // 2026-11-04 (REGISTERS-6 ruling E3): two events may share a week label. The coherence window's world
    // moved the fixture's year (FOOD-2 re-timed lf-033's advance: Nuada Walsh's deed AND the broken routes both in
    // Week 8), so a unique-label lookup threw "Found multiple elements". The card must print each week
    // label exactly as many times as the fixture carries events in that week.
    for (const entry of entries) {
      const sameWeek = entries.filter((e) => e.week === entry.week).length;
      expect(within(card).getAllByText(entry.week), `week label ${entry.week} is not printed once per event in that week`)
        .toHaveLength(sameWeek);
      expect(card.textContent, `missing event headline: ${entry.headline}`).toContain(entry.headline);
      expect(card.textContent, `missing event text: ${entry.text}`).toContain(curly(entry.text)); // printed with curly quotes, as every page prints
    }
    // The season frame (AdvanceReport's chapter idiom), from the emitter's use of
    // tickCalendarLabel — not a literal spelled here.
    expect(card.textContent, 'the season frame is missing').toContain(entries[0].season);

    // NEGATIVE, ANCHORED on an event headline that travels the same render path:
    // the delta vocabulary is gone from this card. `whyTrace` is still emitted, so
    // the axis name below is a member the fixture really can produce — this pins
    // that it is not rendered HERE, not that it stopped existing.
    const text = card.textContent;
    expectAbsentWithAnchor(text, 'increased', entries[0].headline, 'advance-time card copy');
    expectAbsentWithAnchor(text, 'decreased', entries[0].headline, 'advance-time card copy');
    expectAbsentWithAnchor(text, fixture.realm.whyTrace[0].axis, entries[0].headline, 'advance-time card copy');
    expectAbsentWithAnchor(text, fixture.realm.whyTrace[0].reason, entries[0].headline, 'advance-time card copy');
  });

  // ── ODQ §934.24 addendum — AN INVITATION-ONLY TIER LEAVES THE PUBLIC PATH ──
  // The Founders' Hall is given and never sold, so a logged-out visitor was being
  // shown an offer they cannot accept on the page whose job is to get them
  // forging. The row stays in the registry (the tier exists) and the STRIP stops
  // listing it, keyed on the tier's own `invitationOnly` flag rather than on the
  // spelling 'Founder' — the same flag lane 31's `isInvitationOnly` predicate
  // reads, so a second invitation-only tier is covered the day it is added.
  // THE OWNER'S WORD OF ABOUT 12:58 UTC ON 2026-12-16, "Hide surveyor card from the home where it shows plans" (the chair's order
  // of 12:58 UTC to CURES LOOK 4): Home's plan strip names Wanderer and Cartographer, two across, and not Surveyor; the Surveyor's
  // entry stays in the registry, hidden by its own flag. Pricing keeps its Surveyor section (the control, in
  // tests/ui/pricingPageBands.test.jsx, "the Surveyor's section stays on Pricing").
  test("Home's plan strip shows Wanderer and Cartographer, not Surveyor", async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const closer = container.querySelector('#closer');
    const names = [...closer.querySelectorAll('span')].map((el) => el.textContent);
    expect(names).toContain('Wanderer');
    expect(names).toContain('Cartographer');
    expectAbsentWithAnchor(names, 'Surveyor', 'Wanderer', 'Home\'s plan strip');
    expect(landing.closer.tiers.find((t) => t.name === 'Surveyor')?.onHome).toBe(false);
  });
  test('the closer strip lists public tiers only', async () => {
    renderLanding();
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });

    const all = landing.closer.tiers;
    // RE-AIMED (the owner's word of about 12:58 UTC on 2026-12-16, "Hide surveyor card from the home where it shows plans"; CURES
    // LOOK 4): a tier marked `onHome: false` leaves Home's strip as an invitation-only one does, by its own property.
    const publicTiers = all.filter((tier) => !tier.invitationOnly && tier.onHome !== false);
    const invited = all.filter((tier) => tier.invitationOnly || tier.onHome === false);
    // ANTI-VACUITY, BOTH WAYS: the registry must still carry an invitation-only
    // tier (or this test proves nothing) and must still carry public ones (or the
    // strip rendering nothing would pass).
    expect(invited.length, 'no invitation-only tier remains — this pin has no subject').toBeGreaterThanOrEqual(1);
    expect(publicTiers.length, 'the closer strip has no public tiers left').toBeGreaterThanOrEqual(2);

    // getAllByText, not getByText: 'Cartographer' is ALSO the realm section's
    // gold waypoint pill (landing.realm.waypointPill), so the tier name is
    // legitimately on the page twice and a singular query throws on the page
    // being correct.
    const names = screen.getAllByText(/./).map((el) => el.textContent);
    for (const tier of publicTiers) {
      expect(screen.getAllByText(tier.name).length, `missing public tier: ${tier.name}`).toBeGreaterThanOrEqual(1);
    }
    for (const tier of invited) {
      // The anchor is a PUBLIC tier name that travels the same registry array and
      // the same renderer, so this absence cannot pass because the strip vanished.
      expectAbsentWithAnchor(names, tier.name, publicTiers[0].name, 'the landing closer tier strip');
    }
  });

  // RE-AIMED (the strict pass, unit A, part two, row R3): the span is said once, in the advance card's head ("The first
  // 12 weeks"); the quiet stamp "12 weeks in" said it again and left. Was: "the mono provenance tag renders the
  // world's age".
  test('the advance card\'s head names the world\'s age once, and the page prints no seed', async () => {
    const { container } = renderLanding();
    await screen.findByText(landing.closer.h2);
    // §69.3 (DA-A1): the landing page is the PUBLIC surface, so the span reads as elapsed weeks.
    expect(screen.getByText(`The first ${fixture.weeks} weeks`)).toBeTruthy();
    expect(screen.queryByText(`${fixture.weeks} weeks in`)).toBeNull();
    // Point 129: the seed is shown to no one, the product's own fixture seed included.
    expect(container.textContent).not.toContain(fixture.seed);  // anchored: the age tag is asserted rendered just above
    expect(container.textContent).not.toMatch(/seed · /);  // anchored: the age tag is asserted rendered just above
  });

  // ── W-DOC — THE MAP ARTIFACT: RETIRED BY TE-STRIP-1 (owner ruling, ODQ §725) ──
  // Two arms lived here: the lens-flip control over the frozen cnocby plates, and the
  // plate DRIFT CONTRACT that read public/landing-maps/<town>.<lens>.svg off disk and
  // pinned each plate's seed + style + town stamp. Both the plates and the section that
  // showed them are removed, so neither arm has a subject. The realm-map preview plates
  // in the same directory are a DIFFERENT surface and still ship.

  // ⛔ THE LAZY SEAM ONLY PAYS IF NOTHING MOUNTS BEFORE THE FETCH SETTLES. `tiles`
  // starts null, and treating null as "no rows yet" made the fallback branch true on
  // the FIRST render: React.lazy mounts, requests its chunk, and every landing visit
  // paid a second serial round-trip for a strip that real rows were about to replace.
  // React.lazy imports on MOUNT, so "the strip has not mounted" is "the chunk has not
  // been requested" — which is what these three absences read, against a positive
  // control (the reserve) that proves the section rendered at all.
  test('the fallback chunk is not requested until the gallery fetch settles', async () => {
    let release;
    galleryRows.gate = new Promise((resolve) => { release = resolve; });
    renderLanding();
    await screen.findByText(landing.commons.h2);

    // In flight: the section mounts nothing and holds the footprint of the state
    // this path ENDS in. jsdom has no gallery backend, so fetchPublicGallery cannot
    // return a row and the curated strip is certain — holding the row grid's box
    // here would only move the jump from the Suspense swap to the settle moment,
    // which is the defect this arm pins shut. The attribute IS the choice.
    const reserve = screen.getByTestId('commons-awaiting-gallery');
    expect(reserve.getAttribute('data-reserve')).toBe('curated');
    expect(screen.queryByRole('heading', { name: 'Sample settlements' })).toBeNull();
    // The curated strip's own buttons are the one text unique to the strip; a sample's
    // NAME is not (the owner's 2026-10-30 reorder put Cnocby first, and the fixture town
    // is named elsewhere on the landing), so the absence is read on the buttons.
    expect(within(document.getElementById('commons')).queryAllByRole('button', { name: SAMPLE_BUTTON })).toHaveLength(0);

    // Settled (empty) — now, and only now, the curated strip is reached for.
    release();
    galleryRows.gate = null;
    expect(await screen.findByRole('heading', { name: 'Sample settlements' })).toBeTruthy();
    expect(screen.queryByTestId('commons-awaiting-gallery')).toBeNull();
  });

  test('three or more real published rows: the strip renders the real towns', async () => {
    galleryRows.items = [
      { slug: 'ashford-9f2',    name: 'Ashford-on-Vell', tier: 'town',    population: 1840, netVotes: 12, imageUrl: '' },
      { slug: 'harrowgate-3a1', name: 'Harrowgate',      tier: 'city',    population: 9200, netVotes: 7,  imageUrl: '' },
      { slug: 'pellmoor-77c',   name: 'Pellmoor',        tier: 'village', population: 610,  netVotes: 1,  imageUrl: '' },
    ];
    renderLanding();
    await screen.findByText(landing.commons.h2);

    for (const row of galleryRows.items) {
      expect(await screen.findByText(row.name), `missing real row: ${row.name}`).toBeTruthy();
    }
    // Each real row carries its vote count (registry copy) and a REAL route out.
    expect(screen.getByText(tl('commons.votes', { n: 12 }))).toBeTruthy();
    // The strict pass, unit A: one vote reads as the Gallery prints it (row E5); the figure carries its
    // label (row E6); each row's button names its row (row E7).
    expect(screen.getByText('1 like')).toBeTruthy();
    expect(screen.queryByText('1 likes')).toBeNull();
    expect(screen.getByText('Population: 1,840')).toBeTruthy();
    // The row's word is "Visit", the word of every door into a settlement (docs/BRAND_AND_STYLE.md, 16): the three rows; the page's own sample is a link since SAMPLE WORDS I.
    expect(screen.getAllByRole('button', { name: /^Visit / })).toHaveLength(3);
    expect(screen.getAllByRole('link', { name: /^Visit / }).map((a) => a.textContent)).toEqual([`Visit ${fixture.town.name}`]);
    expect(screen.queryByRole('button', { name: /^Open / })).toBeNull();
    for (const row of galleryRows.items) {
      expect(screen.getByRole('button', { name: `Visit ${row.name}` })).toBeTruthy();
    }
    // ...and the curated trio yields to them: the samples are the FALLBACK, not a
    // permanent strip. (queryByRole returns null, so this negative carries its own
    // liveness — the three row names above are asserted present on the same render.)
    expect(screen.queryByRole('heading', { name: 'Sample settlements' })).toBeNull();
  });

  test('the site\'s own samples in the Gallery are no part of the strip: they neither fill it nor stand in it', async () => {
    const row = (/** @type {string} */ name, /** @type {number} */ votes) => ({ slug: name.toLowerCase(), name, tier: 'town', population: 900, netVotes: votes, imageUrl: '' });
    const own = SAMPLE_NAMES.map(({ name, slug }, i) => ({ ...row(name, 90 - i), slug }));
    // a stranger's Mossgate, at an address by lot, is a settlement like any other: only the examples' own addresses are left out
    const others = ['Ashford', 'Mossgate', 'Pellmoor', 'Dunmere', 'Eastwick', 'Farrow', 'Gorse'].map((n, i) => ({ ...row(n, 7 - i), slug: `a1b2c3d4e5f${i}` }));
    // two of other people's: the strip stays the three cards
    galleryRows.items = [...own, ...others.slice(0, 2)];
    const { unmount } = renderLanding();
    expect(await sampleButtons()).toHaveLength(3);
    expect(screen.queryAllByRole('button', { name: /^Visit / })).toHaveLength(0);
    unmount();
    // three of them: those three stand, and none of the site's own beside them; of seven, six
    for (const [there, stand] of /** @type {const} */ ([[3, 3], [7, 6]])) {
      galleryRows.items = [...own, ...others.slice(0, there)];
      const view = renderLanding();
      await screen.findByText('Ashford');
      expect(screen.getAllByRole('button', { name: /^Visit / }).map((b) => b.textContent)).toEqual(others.slice(0, stand).map((r) => `Visit ${r.name}`));
      view.unmount();
    }
    expect(galleryRows.asked.at(-1).pageSize, 'as many rows more as there are samples').toBe(6 + SAMPLE_SETTLEMENTS.length);
  });

  test('commons fallback renders the curated Founding Worlds, never invented towns', async () => {
    const { container } = renderLanding();
    await screen.findByText(landing.commons.h2);
    // The Create page's own heading + lead-in travel with the strip (one source).
    expect(await screen.findByRole('heading', { name: 'Sample settlements' })).toBeTruthy();
    // jsdom has no Supabase config → fetchPublicGallery resolves empty → fewer
    // than three real rows → the Create page's curated trio renders instead of
    // the deleted decorative cards. Names come from the DATA module, so this is a
    // data assertion, never a literal edit.
    //
    // ⚠ SCOPED TO §04 SINCE 2026-09-19, AND THAT MAKES IT STRONGER. This read
    // `findByText(sample.name)` across the whole page, which threw the moment
    // Cnocby became a curated sample (ODQ §934.30 item 5): the fixture town's
    // name is now on the landing several times over — the brief card, the copy,
    // and the strip. `within` the commons section asserts what the arm always
    // MEANT, which is that the trio renders HERE, not merely somewhere.
    const commons = container.querySelector('#commons');
    expect(commons, 'the commons section did not render').toBeTruthy();
    for (const sample of SAMPLE_SETTLEMENTS) {
      expect(within(commons).getAllByText(sample.name).length, `missing curated sample: ${sample.name}`).toBeGreaterThanOrEqual(1);
    }

    // ⛔ THE REGRESSION THIS PIN EXISTS FOR: the label the decorative cards wore.
    // anchored: the three curated sample names and the Founding Worlds heading are asserted PRESENT on this same render above, so a landing that rendered nothing reds there first
    expect(container.textContent).not.toMatch(/\(placeholder\)/);
    // And the fixtures themselves are gone from the registry, not merely unused.
    expectAbsentWithAnchor(Object.keys(landing.commons), 'cards', 'votes', 'landing.commons copy block');
    expectAbsentWithAnchor(Object.keys(landing.commons), 'fork', 'open', 'landing.commons copy block');
  });
});

/**
 * ⛔ THE PHONE LANDING IS THE HERO AND ONE PAPER WITH THE THREE SAMPLE SETTLEMENTS (the owner, 2026-12-26; RE-AIMED: until then
 * ODQ §934.27 left the hero alone there). The rest of the desk's page stays off the phone.
 *
 * NOT HIDDEN, NOT MOUNTED. React.lazy requests its chunk on MOUNT, so a `display:none` or
 * a CSS media query would still make the phone fetch the below-fold chunk, the scroll
 * film and every painting the five scenes name. That is the difference these arms measure,
 * and it is measurable in jsdom precisely because it is a MOUNT question and not a layout
 * one: the below-fold's root is either in the tree or it is not.
 */
describe('HomeLanding: at phone width the page is the hero and the three sample settlements, nothing else of the desk\'s', () => {
  /** The four texts the owner named, read from the registry rather than as literals. */
  const HERO_TEXTS = () => [landing.hero.h1a, landing.hero.sub, landing.hero.reassure];

  test("the hero's four texts are all there", () => {
    const { container } = renderLanding({ isMobile: true });
    const h1 = container.querySelectorAll('h1');
    expect(h1).toHaveLength(1);
    expect(h1[0].textContent).toBe(landing.hero.h1a);
    expect(screen.getByText(landing.hero.sub)).toBeTruthy();
    expect(screen.getByText(landing.hero.reassure)).toBeTruthy();
    // The two actions: the forge CTA and Sign in (the latter only while signed out).
    expect(screen.getByRole('button', { name: landing.hero.cta })).toBeTruthy();
    // RE-AIMED (ruled line 4): the second action, Sign in, is gone from the hero; the header offers it.
    expect(screen.queryByRole('button', { name: /^Sign in$/ })).toBeNull();
    for (const text of HERO_TEXTS()) {
      expect(container.textContent, `the hero lost: ${text}`).toContain(text);
    }
  });

  test('under the picture stand the three samples, each with its "Visit", and the picture\'s last line leads to them', async () => {
    const { container } = renderLanding({ isMobile: true });
    const cue = container.querySelector('.sf-landing-hero .sf-landing-cue--light');
    expect(cue.textContent).toBe(landing.scrollCue.samples);
    expect(cue.getAttribute('href')).toBe('#samples');
    const paper = await waitFor(() => { const el = container.querySelector('#samples'); expect(el).not.toBeNull(); return el; });
    expect(paper.getAttribute('data-skin'), 'a sheet of the same skin as every paper').toMatch(/^(hair|flesh)$/);
    expect(paper.style.getPropertyValue('--paper-ot'), 'its torn head by its own number').toBe(`${paperOffsets('/home#samples').t}px`);
    const names = SAMPLE_SETTLEMENTS.map((s) => s.name);
    expect(within(paper).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(names);
    const doors = within(paper).getAllByRole('link', { name: /^Visit / });
    expect(doors.map((a) => a.textContent)).toEqual(names.map((n) => `Visit ${n}`));
    expect(doors.map((a) => a.getAttribute('href'))).toEqual(names.map((n) => `/gallery/${sampleNamed(n).slug}`));
    // the hero comes first in the page, the samples after it, and nothing follows them
    expect(container.querySelector('.sf-landing-hero').compareDocumentPosition(paper) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(paper.nextElementSibling).toBeNull();
  });

  test('the desk\'s below-fold root is ABSENT — its chunk is never reached for', async () => {
    const { container } = renderLanding({ isMobile: true });
    // ⛔ ANTI-VACUITY, and it is the whole arm: the negative is anchored on the hero,
    // which is asserted present on THIS render, so "the closer heading is missing"
    // cannot pass because the page failed to render.
    const rendered = [...container.querySelectorAll('h1, h2')].map((h) => h.textContent);
    expectAbsentWithAnchor(
      rendered,
      landing.closer.h2,
      landing.hero.h1a,
      'the phone landing renders the hero and nothing of the desk\'s below-fold',
    );
    for (const id of ['forge', 'voice', 'realm', 'commons', 'closer']) {
      expect(container.querySelector(`#${id}`), `the below-fold section #${id} mounted on a phone`).toBeNull();
    }
    expect(container.querySelectorAll('section.sf-landing-scene-cream')).toHaveLength(0);
    // A microtask turn: React.lazy resolves on mount, so if anything had mounted the
    // chunk its content would arrive by now rather than after this assertion.
    await Promise.resolve();
    expect(container.querySelector('#closer'), 'the below-fold arrived a tick later').toBeNull();
  });

  test('the hero\'s painting is the only ground; the samples\' own three pictures wait until they are near', async () => {
    const { container } = renderLanding({ isMobile: true });
    const pictures = await waitFor(() => { const all = [...container.querySelectorAll('img')]; expect(all.length).toBe(SAMPLE_SETTLEMENTS.length); return all; });
    expect(pictures.every((img) => img.getAttribute('loading') === 'lazy' && img.closest('#samples'))).toBe(true);
    // ⚠ READ THE STYLE REACT RENDERED, NOT THE CSSOM. The hero's scene is a CUSTOM
    // PROPERTY (`--sf-scene`), and jsdom's CSSOM is lossy about those exactly as it is
    // about the mask declarations the cream-stop arm above reads this way; a CSSOM read
    // could return nothing and call an unchecked page clean. This is the same
    // `__reactProps$` idiom, applied to every element rather than to one.
    const urls = [...container.querySelectorAll('*')].flatMap((el) => {
      const key = Object.keys(el).find((k) => k.startsWith('__reactProps$'));
      const style = (key && el[key].style) || {};
      return Object.values(style)
        .filter((v) => typeof v === 'string')
        .flatMap((v) => [...v.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((m) => m[2]));
    });
    expect(urls.length, 'the phone landing paints no image at all — is the hero scene gone?').toBe(1);
    expect(urls[0]).toMatch(/still-0-desk/);
    expect(container.querySelectorAll('picture, video')).toHaveLength(0); // anchored: the one painting is found above
  });

  // RE-AIMED (2026-12-24): the painting ended the bar's height above the foot and the page's bare ground showed between them;
  // it is the whole window high now, and the bar's height is room beneath the words, which stay in the middle of the band
  // between the header and the bar.
  test('the painting reaches the foot; its words stand between the header and the bar', () => {
    const { container } = renderLanding({ isMobile: true });
    const hero = container.querySelector('section[aria-labelledby="sf-hero-title"]');
    expect(hero.style.minHeight, 'the window while the phone browser\'s own bars show').toBe('100svh');
    expect(hero.style.paddingBottom, 'room for the line that names the paper below').toBe(`calc(68px + ${BOTTOM_NAV_H})`);
    cleanup();
    const desk = renderLanding({ isMobile: false }).container.querySelector('section[aria-labelledby="sf-hero-title"]');
    expect([desk.style.minHeight, desk.style.paddingBottom], 'a tablet and a desk: the foot\'s room holds the line "Scroll down to see Forge" (48px until 2026-12-25)').toEqual([`calc(100vh - ${FOOTER_INSET} - ${BOTTOM_NAV_H})`, '84px']);
  });

  test('TABLET AND DESKTOP ARE UNCHANGED: the below fold still mounts', async () => {
    const { container } = renderLanding({ isMobile: false });
    expect(await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 })).toBeTruthy();
    expect(container.querySelector('#forge'), 'the below fold stopped mounting above the phone').not.toBeNull();
  });
});

// RE-AIMED (the strict pass, unit A, ruled line 5): the free line is "Free. No account needed." and the pointer
// to prices beside it ("Credit pricing") is gone. The page's one way to the plans is the closer's "Compare plans".
// Was: "one "Credit pricing" control, in the free line, routing to pricing; none below the fold".
describe('HomeLanding: the free line is its sentence alone; the way to the plans is the closer\'s (the strict pass, ruled line 5)', () => {
  for (const isMobile of [false, true]) {
    test(`${isMobile ? 'phone' : 'desk'}: no control in the free line; ${isMobile ? 'no pointer to prices' : 'one "Compare plans", at the closer, routing to pricing'}`, async () => {
      const onNavigate = vi.fn();
      const { container } = renderLanding({ isMobile, onNavigate });
      const free = screen.getByText(landing.hero.reassure);
      expect(free.textContent).toBe('Free. No account needed.');
      expect(within(free).queryAllByRole('button')).toHaveLength(0);
      expect(landing.voice.pricingLink).toBeUndefined();
      expect(container.querySelector('.sf-landing-hero').textContent, 'positive control: the hero holds its reassurance').toContain(landing.hero.reassure);
      // anchored: the line above proves the hero's text was read
      expect(container.querySelector('.sf-landing-hero').textContent).not.toMatch(/pricing/i);
      if (isMobile) return;
      await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
      const plans = screen.getAllByRole('button', { name: landing.closer.fullPricing });
      expect(plans).toHaveLength(1);
      expect(container.querySelector('#closer').contains(plans[0])).toBe(true);
      plans[0].click();
      expect(onNavigate).toHaveBeenCalledWith('pricing');
    });
  }
});

// THE OWNER'S VETO (2026-12-09): the owner struck the paper plates on the closer, and nothing more.
// The closer goes back to its base drawing (6fbd84e61): the three tier cards are the dark translucent
// rounded cards with their own tinted edges and light type, and its road marker is the round pill
// with its round dot and fading segment. The four stops before the closer stay square plates.
describe('HomeLanding: the journey is square plates in hairline frames (site-page landing step 3, 2026-12-08)', () => {
  const STOPS = '#forge, #voice, #realm, #commons';
  const inButton = (el) => Boolean(el.closest('button'));
  // The realm map's own pins are dots on the map plate: round by what they mark.
  const isMapDot = (el) => el.parentElement?.hasAttribute('data-realm-pin') && el.style.width === '10px';
  const rounded = (el) => el.style.borderRadius && !/^0(px)?$/.test(el.style.borderRadius);
  const shadowed = (el) => el.style.boxShadow && el.style.boxShadow !== 'none';
  test('desk: no element of the four stops before the closer, outside a button, carries a radius or a shadow', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const els = [...container.querySelectorAll(STOPS)].flatMap((s) => [s, ...s.querySelectorAll('*')]);
    expect(container.querySelectorAll(STOPS)).toHaveLength(4);
    expect(els.length).toBeGreaterThan(100);
    const offenders = els.filter((el) => !inButton(el) && ((rounded(el) && !isMapDot(el)) || shadowed(el)))
      .map((el) => `${el.tagName} ${el.style.borderRadius || ''} ${el.style.boxShadow || ''} "${el.textContent.slice(0, 30)}"`);
    expect(offenders).toEqual([]);
  });
  // The base's own values (6fbd84e61), as the landing lane measured them at 1440 by 900 (SITE-PAGE LANDING 6, unit 1).
  // RE-AIMED (CURES REDS 2, the chair's ruling of 02:56 UTC on 2026-12-16, for its signature): the owner's order of
  // 2026-12-14 (LOOK SITE 1 unit 4) is newer than his veto of 2026-12-09, which struck the paper plates on the closer and
  // kept no shadow or rounded corner for their own sake. Was: the dot's shadow `0 1px 3px rgba(27,20,8,0.08)`, the label's
  // corner 999px, each card's corner 8px. Now: the dot round without its shadow; no rounded box and no shadow; and still
  // no paper plate on the closer (the cards' own translucent grounds and edges).
  test("desk: the closer's tier cards and its marker: the base's drawing, no line and no point over it, no rounded box", async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const closer = container.querySelector('#closer');
    // RE-AIMED (the owner, 2026-12-25: "remove these lines and dots"): the marker is its label alone. Was: the road's line,
    // its round point, then the label.
    expect(closer.firstElementChild.children, 'the marker is its label alone').toHaveLength(1);
    const pill = closer.firstElementChild.firstElementChild.firstElementChild;
    expect(pill.textContent).toBe(tl('closer.waypoint'));
    expect(pill.style.color).toBe('rgba(244, 234, 208, 0.85)');
    expect(pill.style.background).toBe('transparent');
    expect(pill.style.border).toBe('1px solid rgba(244, 234, 208, 0.35)');
    expect(['', '0', '0px'], 'the label is no rounded box').toContain(pill.style.borderRadius);
    // The strict pass (ruled lines 37 to 39): only Wanderer carries a word beside its name ("Free"); Cartographer's
    // "Premium" and Surveyor's "AI" are gone. Was: a badge on each of the three.
    // RE-AIMED by CURES LOOK 4 (h1)(g): the plans stand on the dark with no plate and no frame (Surveyor's purple frame gone);
    // light-gold hairlines between them, Cartographer's at its left, Surveyor's at its top. Was: a translucent plate and a
    // frame on each (Wanderer's pale, Cartographer's gold, Surveyor's purple).
    const GOLD_LINE = '1px solid var(--oc-field-entry)';
    const CARDS = {
      Wanderer: { left: '', top: '', badge: 'rgba(244, 234, 208, 0.7)' },
      Cartographer: { left: GOLD_LINE, top: '', badge: null },
    };
    const names = (tl('closer.tiers') || []).map((t) => t.name);
    const cards = [...closer.querySelectorAll('div')].filter((d) => names.includes(d.firstElementChild?.firstElementChild?.textContent));
    expect(cards.map((c) => c.firstElementChild.firstElementChild.textContent)).toEqual(Object.keys(CARDS));
    for (const card of cards) {
      const [head, body] = card.children;
      const name = head.firstElementChild;
      const want = CARDS[name.textContent];
      expect(card.style.background, `${name.textContent}: no plate`).toBe('');
      expect(card.style.border, `${name.textContent}: no frame`).toBe('');
      expect(card.style.borderLeft, name.textContent).toBe(want.left);
      expect(card.style.borderTop, name.textContent).toBe(want.top);
      expect(['', '0', '0px'], `${name.textContent}: no rounded box`).toContain(card.style.borderRadius);
      expect(card.style.boxShadow || 'none', `${name.textContent}: no shadow`).toBe('none');
      expect(name.style.color, name.textContent).toBe('rgb(251, 245, 230)');
      if (want.badge) expect(head.children[1].firstElementChild.lastElementChild.style.color, name.textContent).toBe(want.badge);
      // while purchases are shut the plan that waits says so beside its name
      else expect([...head.children].slice(1).map((c) => c.textContent), name.textContent).toEqual(['Available at launch']);
      expect(body.style.color, name.textContent).toBe('rgba(251, 245, 230, 0.85)');
    }
    const mark = cards[1].children[1].firstElementChild;
    expect(mark.textContent).toBe('Under development');
    expect(cards[1].children[1].textContent).toBe('Unlimited saved settlements and exports. Import from the Gallery. The Realm:Under development');
    expect(mark.style.color).toBe('rgb(217, 181, 102)');
  });
});

describe('HomeLanding: one gold action a screen (site-page landing step 4, 2026-12-08)', () => {
  // A Button carries its fill in --sf-btn-bg (the class paints it); a span carries it inline.
  // RE-AIMED (CURES AFTER 14, item (27), the chair's ruling of 08:55 UTC on 2026-12-19): f06cdb496 (BLOT EACH 1 (B1)) moved a blot
  // button's colour from --sf-btn-bg to --blot-ink; the helper reads --blot-ink first, then --sf-btn-bg, then the inline background,
  // so gold carried in any of the three is still caught. Before, it read --sf-btn-bg, then the inline background.
  const fill = (el) => el.style.getPropertyValue('--blot-ink') || el.style.getPropertyValue('--sf-btn-bg') || el.style.background;
  // the main action's ink by its token (CURES LOOK B 1, unit (18): today's gold on the landing's painting and dark scene)
  const goldFilled = (el) => /^(#C9A24C|rgb\(201, 162, 76\)|var\(--oc-btn-blotgold\))$/i.test(fill(el));
  // RE-AIMED (CURES AFTER 14, item (27)): reads the fill through the helper above (--blot-ink first, since f06cdb496, BLOT EACH 1
  // (B1)); the set asserted is letter for letter. Before, the helper read --sf-btn-bg first.
  test('desk, signed out: the gold fill is on the two "Forge your first settlement" buttons and nothing else', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    await sampleButtons();
    const gold = [...container.querySelectorAll('*')].filter((el) => el.textContent.trim() && goldFilled(el));
    expect(gold.map((el) => el.textContent)).toEqual([landing.hero.cta, landing.closer.cta]);
  });
  test('desk: the three samples\' buttons (was "Visit") wear the plain face ("Advance time" left with (h1)(c))', async () => {
    renderLanding({ isMobile: false });
    const visits = await sampleButtons();
    expect(visits).toHaveLength(3);
    // RE-AIMED (CURES AFTER 14, item (27), the chair's ruling of 08:55 UTC on 2026-12-19): f06cdb496 (BLOT EACH 1 (B1)) carries a blot
    // button's colour in --blot-ink; the case reads --blot-ink, the token letter for letter. Before, it read --sf-btn-bg.
    for (const v of visits) expect(v.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)'); // THE INK BLOTS (LOOK BUTTONS 1): the plain face is the sepia ink
    expect(screen.queryByText('Advance time')).toBeNull();
  });
});

describe('HomeLanding: pale text on paper takes the secondary ink (site-page landing step 5, 2026-12-08)', () => {
  test('desk: no text of the road is set in the chrome-only MUTED (#9C8068); the notes are the secondary ink', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    await sampleButtons();
    const els = [...container.querySelectorAll('#forge, #voice, #realm, #commons, #closer')].flatMap((s) => [...s.querySelectorAll('*')]);
    const muted = els.filter((el) => /^(#9c8068|rgb\(156, 128, 104\))$/i.test(el.style.color)).map((el) => el.textContent.slice(0, 30));
    expect(muted).toEqual([]);
    expect(screen.getByText(landing.realm.derivedLine).style.color).toBe('var(--oc-ink-secondary)');
  });
});

describe('HomeLanding: nothing under 14 px at a desk, nothing under 12 on the phone (site-page landing step 6, 2026-12-08)', () => {
  const px = (el) => { const m = /^([\d.]+)px$/.exec(el.style.fontSize || ''); return m ? Number(m[1]) : null; };
  // A door's mark keeps the face its lane built (the doors' marks stay): its own wrapper is not the landing's type.
  const isMarkWrapper = (el) => el.matches('[data-under-development-mark]') || (el.children.length === 1 && el.firstElementChild.matches('[data-under-development-mark]'));
  // RE-AIMED TO THE RULED FLOOR (the chair's ruling of 12:54 UTC on 2026-12-16 to CURES LOOK 4, the floor of X-8): 14 px for every
  // inline size on the landing, EXCEPT a label drawn with the landing's label words (marked `data-label-words`, set in spaced
  // capitals at weight 700 or more), which holds 12 px or more; nothing is under 12. A running line at 12 px still fails (the
  // control below). Was: 14 px for every inline size.
  const isLabel = (el) => el.matches('[data-label-words]') && el.style.textTransform === 'uppercase' && Number(el.style.fontWeight) >= 700;
  const underFloor = (el) => px(el) !== null && !isMarkWrapper(el) && (px(el) < 12 || (px(el) < 14 && !isLabel(el)));
  test('desk: every inline size on the landing is 14 px or more, a label 12 or more', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    await sampleButtons();
    const small = [...container.querySelectorAll('*')].filter(underFloor)
      .map((el) => `${el.style.fontSize} "${el.textContent.slice(0, 30)}"`);
    expect(small).toEqual([]);
    // anchored: the labels were seen, so the exception is live on this render
    expect([...container.querySelectorAll('[data-label-words]')].filter(isLabel).length).toBeGreaterThanOrEqual(5);
  });
  test('desk, the control: a plain line at 12 px fails the floor; a marked label at 12 px that is not in capitals fails it too', () => {
    const { container } = render(
      <div>
        <span data-probe="plain" style={{ fontSize: FS.sm, fontWeight: 700, textTransform: 'uppercase' }}>a running line</span>
        <span data-probe="lower" data-label-words="" style={{ fontSize: FS.sm, fontWeight: 700 }}>a label in lower case</span>
        <span data-probe="label" data-label-words="" style={{ fontSize: FS.sm, fontWeight: 700, textTransform: 'uppercase' }}>a label</span>
        <span data-probe="tiny" data-label-words="" style={{ fontSize: FS.xs, fontWeight: 700, textTransform: 'uppercase' }}>a tiny label</span>
      </div>,
    );
    const flagged = [...container.querySelectorAll('[data-probe]')].filter(underFloor).map((el) => el.dataset.probe);
    expect(flagged).toEqual(['plain', 'lower', 'tiny']);
  });
  test('phone: the first screen keeps its sizes, none under 12', () => {
    const { container } = renderLanding({ isMobile: true });
    const sizes = [...container.querySelectorAll('*')].map(px).filter((n) => n !== null);
    expect(sizes.length).toBeGreaterThan(3);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
    // RE-AIMED (the strict pass's floor of letters, part two, row F2): the free line is a sentence, so 14 (was 12).
    expect(screen.getByText(landing.hero.reassure).style.fontSize).toBe('14px');
  });
});

describe('HomeLanding: a heading\'s sentences each start their own line (site-page landing step 7, 2026-12-08)', () => {
  // RE-CAST (SITE-PAGE LANDING 7, 2026-12-09): the closing heading is no longer here. The owner's
  // veto put the closing stop back to today's drawing, its heading with it (the arm below).
  test('desk: the Forge heading breaks once, after the first sentence; the Realm\'s one sentence stands whole; each reads as its key', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const h2 = container.querySelector('#sf-forge-title');
    expect(h2.textContent).toBe(landing.forge.h2);
    expect(h2.querySelectorAll(':scope > span')).toHaveLength(2);
    const first = h2.firstChild.textContent;
    expect(first).toMatch(/[.!?] $/);
    expect(landing.forge.h2.startsWith(first)).toBe(true);
    // RE-AIMED (NEW WORDS 2, row 7): the Realm's heading is one sentence now, so nothing in it breaks
    const realm = container.querySelector('#sf-realm-title');
    expect(realm.textContent).toBe('Then let the world happen to it.');
    expect(realm.children).toHaveLength(0);
    expect(container.querySelector('#sf-voice-title br')).toBeNull();
    expect(container.querySelector('#sf-commons-title br')).toBeNull();
  });
});

describe("HomeLanding: the closing heading is today's (the owner's veto of 2026-12-09; SITE-PAGE LANDING 7)", () => {
  test('desk: one text node, the copy key\'s, no line break, no sentence block, and the base\'s style without the balance', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const h2 = container.querySelector('#sf-closer-title');
    expect(h2.querySelector('br')).toBeNull();
    expect(h2.children).toHaveLength(0);
    expect(h2.childNodes).toHaveLength(1);
    expect(h2.firstChild.nodeType).toBe(3);
    expect(h2.textContent).toBe(landing.closer.h2);
    // The base 6fbd84e61's style, and nothing more: no text-wrap of step 7.
    // anchored: the same heading's style is asserted on the next line, size, weight and leading
    expect(h2.getAttribute('style')).not.toMatch(/text-wrap/);
    expect([h2.style.fontSize, h2.style.fontWeight, h2.style.lineHeight]).toEqual(['max(44px, calc(2.6 * var(--sg-text)))', '600', '1.15']); // 44 px as it was, growing with a wide window (the owner, 2026-12-25)
  });
});

// RE-AIMED (the strict pass, unit A, ruled line 24): the Realm's two paragraphs are one line. Was: "desk: the
// paragraph prints the ruled 61 words, to the character" (realm.body2, now gone; the card beside it prints the weeks).
describe("HomeLanding: the Realm's paragraph is the ruled line (the strict pass, unit A, ruled line 24)", () => {
  test('desk: the paragraph prints the ruled line, to the character, and the second paragraph is gone', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const ruled = 'Advance time, and its Chronicle says what changed.';
    expect(landing.realm.body1).toBe(ruled);
    expect(screen.getByText(ruled).tagName).toBe('P');
    expect(landing.realm.body2).toBeUndefined();
    const panel = screen.getByText(ruled).parentElement;
    expect([...panel.querySelectorAll('p')].map((p) => p.textContent)).toEqual([ruled]);
    expect(container.querySelector('#realm').textContent, 'positive control: the realm prints the ruled line').toContain(ruled);
    // anchored: the line above proves the realm's text was read
    expect(container.querySelector('#realm').textContent).not.toContain('Then advance time.');
  });
});

// RE-AIMED (the strict pass, unit A, ruled line 5): the link whose tap target ruling 4 sized is gone with the pointer
// to prices. Was: "phone: "Credit pricing" carries 14 px of padding..." and "desk: the link is as step 2 built it".
// What stays of the ruling: the free line moves no line and keeps its size and place.
describe("HomeLanding: the free line after its link left (ruling 4, site-page landing, 2026-12-08; the strict pass, ruled line 5)", () => {
  test('phone: the free line is at 14 px (the floor, part two, row F2), holds no control, and stands under the buttons', () => {
    const { container } = renderLanding({ isMobile: true });
    const free = screen.getByText(landing.hero.reassure);
    expect(free.style.fontSize).toBe('14px');
    expect(free.querySelectorAll('button')).toHaveLength(0);
    expect(free.previousElementSibling.contains(screen.getByRole('button', { name: landing.hero.cta }))).toBe(true);
    expect(container.querySelectorAll('.sf-landing-hero button')).toHaveLength(1);
  });
  test('desk: the free line is at 14 px and holds no control', () => {
    renderLanding({ isMobile: false });
    const free = screen.getByText(landing.hero.reassure);
    expect(free.style.fontSize).toBe('14px');
    expect(free.querySelectorAll('button')).toHaveLength(0);
  });
});

// ── THE EXACT VILLAGE, FROM THE LANDING AND FROM ABOUT (the chair's ruling of 10:24 UTC on 2026-12-14) ──
// The promise under the frozen sample, "Visit Cnocby": FOR A VISITOR WITH NO ACCOUNT AND FOR A SIGNED-IN READER ALIKE, WHAT IT OPENS EQUALS THE FROZEN
// ARTIFACT. RE-AIMED 2026-12-25 (SAMPLE WORDS I8): OLD the button replayed the artifact's seed through the forge; NEW it leads to the village's page, so the
// page's settlement is compared with the artifact, with the words written for the village, which both wear.
describe('the exact village, from the landing and from About: the frozen artifact for every reader', () => {
  const lowered = (/** @type {string} */ text) => text.replace(/\.$/, '').replace(/^./, (ch) => ch.toLowerCase());
  const SURFACES = [
    ['the landing\'s own', async () => (await import('../../src/components/home/LandingArtifacts.jsx')).MiniDossierCard],
    ['About\'s, at its foot', async () => (await import('../../src/components/howto/ForgeExactDemo.jsx')).default],
  ];
  for (const [surface, load] of SURFACES) {
    test(`${surface}: a visitor with no account and a signed-in reader are each shown the frozen artifact`, async () => {
      const { fireEvent } = await import('@testing-library/react');
      const { useStore } = await import('../../src/store/index.js');
      const { sampleAt } = await import('../../src/lib/sampleAddress.js');
      const { fetchSampleRecord } = await import('../../src/lib/sampleRecord.js');
      const { narratedSample } = await import('../../src/lib/sampleWords.js');
      const { default: words } = await import('../../src/data/samples/cnocby.words.json');
      const Surface = await load();
      const people = fixture.town.hooks.filter((h) => h.kind === 'NPC').map((h) => `${h.lead.split(', ')[0]}${h.rest}`);
      expect(people.length, 'the artifact names no one').toBeGreaterThan(0);
      window.scrollTo = () => {};
      for (const tier of ['anon', 'free']) {
        useStore.setState((s) => { s.auth.tier = tier; s.settlement = null; s.lastRefusal = null; });
        window.history.replaceState(null, '', '/somewhere');
        render(<Surface />);
        fireEvent.click(screen.getByRole('link', { name: `Visit ${fixture.town.name}` }));
        const sample = sampleAt(window.location.pathname.replace('/gallery/', ''));
        const record = await fetchSampleRecord(sample.slug);
        const town = narratedSample(record, words) ?? record; // nothing written yet: the record alone
        expect({ name: town.name, tier: town.tier, population: town.population }, `${surface}, ${tier}`)
          .toEqual({ name: fixture.town.name, tier: fixture.town.tier, population: fixture.town.population });
        const told = town.npcs.map((n) => `${n.name} · goal: ${lowered(n.goal?.short ?? '')}.`);
        for (const person of people) expect(told, `${surface}, ${tier}`).toContain(person);
        expect(useStore.getState().settlement, 'something was forged').toBeNull();
        cleanup();
      }
      useStore.setState((s) => { s.auth.tier = 'anon'; });
    });
  }
});

// ── THE TWO RULED CUTS (T-45 point 2 (d); SITE-PAGE LANDING 9, unit 4, 2026-12-15) ──
// The drawn chevron under "Follow the road" leaves (no icon that is not a logo): the cue is its words alone.
// The signed-in face does not say "No account needed" (untrue of a member): the free line's sentence is not
// drawn for one, no word added; the pointer to prices beside it stays.
// RE-AIMED (the strict pass, unit A): the cue to scroll is gone whole (ruled line 6), the pointer to prices with
// the free line's link (ruled line 5), and the forge stop's "No account needed" (ruled line 11). Was: "the scroll cue
// is its words alone", "signed in ... the pointer to prices stays", "signed out, both lines are drawn".
// RE-AIMED (the owner, 2026-12-25): a cue stands again at the foot of the opening picture, with its arrow
// (home/ScrollCue.jsx; every paper's is held below). Was: "no cue to scroll and no drawn mark in the hero".
describe('HomeLanding: the two ruled cuts (site-page landing 9, unit 4), as the strict pass leaves them', () => {
  test('desk: one cue in the hero, with its arrow, and no other drawn mark', () => {
    const { container } = renderLanding({ isMobile: false });
    expect(within(container.querySelector('.sf-landing-hero')).getByRole('button', { name: landing.hero.cta })).toBeTruthy();
    const cue = container.querySelector('.sf-landing-hero a[href="#forge"]');
    expect(cue.textContent).toBe(landing.scrollCue.forge);
    // anchored: the hero's button is asserted in the same hero two lines above
    expect(container.querySelector('.sf-landing-hero').textContent).not.toMatch(/follow the road/i);
    expect(landing.hero.scrollCue).toBeUndefined();
    const drawn = [...container.querySelectorAll('.sf-landing-hero svg')];
    expect(drawn).toHaveLength(1);
    expect(cue.contains(drawn[0]), 'the arrow is the cue\'s own').toBe(true);
    expect(drawn[0].getAttribute('aria-hidden')).toBe('true');
  });
  for (const isMobile of [false, true]) {
    test(`${isMobile ? 'phone' : 'desk'}: signed in, "No account needed" is not drawn and the pointer to prices stays`, async () => {
      const onNavigate = vi.fn();
      const { container } = renderLanding({ signedIn: true, isMobile, onNavigate });
      // At a desk the below fold mounts: its "No account needed" is a line of the signed-in face too.
      if (!isMobile) await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
      // anchored: the hero's member button is asserted on this same render below
      expect(container.textContent).not.toContain(landing.hero.reassure);
      // anchored: the hero's member button is asserted on this same render below
      expect(container.textContent).not.toMatch(/No account needed/);
      // anchored: the hero's first button is drawn on the same render, in the member's words (part two, row M1).
      expect(within(container.querySelector('.sf-landing-hero')).getByRole('button', { name: landing.hero.ctaMember })).toBeTruthy();
      // The visitor's limit is not drawn for a member (part two, row M3), nor the closer's "first".
      // anchored: the hero's member button is asserted on this same render above
      expect(container.textContent).not.toContain(forgeCeiling());
      // anchored: the hero's member button is asserted on this same render above
      expect(container.textContent).not.toContain(landing.hero.cta);
      expect(within(container.querySelector('.sf-landing-hero')).queryByText(/pricing/i)).toBeNull();
    });
    test(`${isMobile ? 'phone' : 'desk'}: signed out, the free line is drawn once${isMobile ? '' : ' and the forge stop says the limit'}`, async () => {
      const { container } = renderLanding({ signedIn: false, isMobile });
      expect(screen.getByText(landing.hero.reassure)).toBeTruthy();
      if (isMobile) return;
      expect(await screen.findByText(forgeCeiling(), {}, { timeout: 10_000 })).toBeTruthy();
      expect(landing.forge.micro).toBeUndefined();
      expect(container.textContent.match(/No account needed/g)).toHaveLength(1);
    });
  }
});

// X-3 4 (a) (i), 2026-12-15: the Gallery's line on importing prints ONLY above the
// published rows (three or more in the Gallery); over the curated strip no paragraph. A case for each state.
describe('HomeLanding: the Gallery\'s copy line stands over the published rows alone (X-3 4 (a) (i))', () => {
  const line = 'With Cartographer, import into your Library a settlement whose maker allows it.';
  const three = () => {
    galleryRows.items = [
      { slug: 'ashford-9f2',    name: 'Ashford-on-Vell', tier: 'town',    population: 1840, netVotes: 12, imageUrl: '' },
      { slug: 'harrowgate-3a1', name: 'Harrowgate',      tier: 'city',    population: 9200, netVotes: 7,  imageUrl: '' },
      { slug: 'pellmoor-77c',   name: 'Pellmoor',        tier: 'village', population: 610,  netVotes: 3,  imageUrl: '' },
    ];
  };

  test('three or more published rows, purchases shut: importing waits with them, and so does its line', async () => {
    three();
    const { container } = renderLanding();
    expect(await screen.findByText('Pellmoor')).toBeTruthy();
    // anchored: the rows are asserted on this same render
    expect(container.querySelector('#commons').textContent).not.toContain(line);
  });

  test('three or more published rows, purchases open: the line prints once, above the rows', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    three();
    const { container } = renderLanding();
    expect(await screen.findByText('Pellmoor')).toBeTruthy();
    expect(landing.commons.body).toBe(line);
    const commons = container.querySelector('#commons');
    const said = within(commons).getAllByText(line);
    expect(said).toHaveLength(1);
    expect(said[0].tagName).toBe('P');
    // above the rows: the line comes before the first row's name in the document's order
    const row = within(commons).getByText('Ashford-on-Vell');
    expect(said[0].compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    vi.unstubAllEnvs();
  });

  test('the curated strip: no paragraph over it', async () => {
    const { container } = renderLanding();
    // anchored: the curated strip is asserted present on this same render
    expect(await screen.findByRole('heading', { name: 'Sample settlements' })).toBeTruthy();
    const commons = container.querySelector('#commons');
    // anchored: the strip's heading is asserted above on this same render
    expect(commons.textContent).not.toContain(line);
    // the strip's own teasers stand inside its own section; nothing of the app's stands between the heading and it
    const lead = [...commons.querySelectorAll('p')].filter((p) => !p.closest('section section'));
    expect(lead.map((p) => p.textContent)).toEqual([]);
  });
});

// LANDING 9's unit 5, built by SITE-PAGE LANDING 11: the sizes one pixel apart that do one job become the one the kit
// names (FS.lg 15, FS.xl 17). Was: the advance card's and the Chronicle's event lines at 14.5 beside the sample's prose
// at 15; the narrated passage at 16 beside the sample's italic prose at 15; the hero's line at 18 beside the sections'
// prose at 17.
describe('HomeLanding: one size for one job (the kit\'s steps)', () => {
  // RE-AIMED to the owner's order of 2026-12-25 (the words grow with the paper): 17 and 15 px at 1440, by `--sg-text` (styles/siteLate.css).
  test('desk: no line at 14.5; the hero\'s line at 17 as the sections\' prose; the event lines at 15', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    const sizes = [...container.querySelectorAll('*')].map((el) => el.style.fontSize).filter(Boolean);
    expect(sizes.length).toBeGreaterThan(10);
    // anchored: sizes is asserted above to hold more than ten
    expect(sizes).not.toContain('14.5px');
    // anchored: sizes is asserted above to hold more than ten
    expect(sizes, 'the narrated passage is card prose, as the sample\'s').not.toContain('16px');
    expect(screen.getByText(landing.hero.sub).style.fontSize).toBe('17px');
    expect(screen.getByText(landing.forge.body).style.fontSize).toBe('var(--sg-text)');
    const events = [...container.querySelectorAll('#realm span')].filter((el) => el.style.fontFamily && el.children.length === 0 && el.style.lineHeight === '1.5');
    expect(events.length).toBeGreaterThan(3);
    for (const el of events) expect(el.style.fontSize, el.textContent.slice(0, 30)).toBe('calc(0.9 * var(--sg-text))');
  });
});

// ── EVERY PAPER BUT THE LAST SAYS WHAT COMES NEXT (the owner, 2026-12-25; home/ScrollCue.jsx) ──
// Its boxes, its press and its lettering are read in a browser: e2e/home-scroll-cue.spec.js.
describe('HomeLanding: every paper but the last ends with "Scroll down" and the name of the next', () => {
  test('desk: five lines in the papers\' own order, each to the paper that follows, each the last thing on its paper', async () => {
    const { container } = renderLanding({ isMobile: false });
    await screen.findByText(landing.closer.h2, {}, { timeout: 10_000 });
    // the opening picture, then the stops (the Gallery's strip draws a section of its own, with no id)
    const papers = [container.querySelector('.sf-landing-hero'), ...container.querySelectorAll('section[id]')];
    const ids = ['forge', 'voice', 'realm', 'commons', 'closer'];
    expect(papers.map((p) => p.id).slice(1), 'the papers after the opening picture').toEqual(ids);
    papers.slice(0, -1).forEach((paper, i) => {
      const cues = [...paper.querySelectorAll('.sf-landing-cue')];
      expect(cues, `one line on paper ${i + 1}`).toHaveLength(1);
      expect(cues[0].getAttribute('href')).toBe(`#${ids[i]}`);
      expect(cues[0].textContent).toBe(landing.scrollCue[ids[i]]);
      expect(cues[0].parentElement.lastElementChild, 'the last thing on its paper').toBe(cues[0]);
      // one lettering: the name of the next paper is no element of its own
      expect([...cues[0].children].map((c) => c.tagName.toLowerCase())).toEqual(['svg']);
    });
    expect(papers.at(-1).querySelectorAll('.sf-landing-cue'), 'the last paper has none').toHaveLength(0);
    // the name a line gives is the next paper's own label
    for (const id of ids.slice(0, 4)) {
      expect(landing.scrollCue[id].toLowerCase().endsWith(landing[id].waypoint.toLowerCase()), id).toBe(true);
    }
    expect(landing.scrollCue.closer.toLowerCase()).toContain(landing.closer.waypoint.toLowerCase());
  });
  test('phone: one such line, on the opening picture, to the one paper under it', async () => {
    const { container } = renderLanding({ isMobile: true });
    const paper = await waitFor(() => { const el = container.querySelector('#samples'); expect(el).not.toBeNull(); return el; });
    const cues = [...container.querySelectorAll('.sf-landing-cue')];
    expect(cues.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([[landing.scrollCue.samples, '#samples']]);
    expect(landing.scrollCue.samples.toLowerCase(), 'it names the paper by its own heading').toContain(within(paper).getByRole('heading', { level: 2 }).textContent.toLowerCase());
  });
});

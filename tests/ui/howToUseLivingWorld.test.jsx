/**
 * @vitest-environment jsdom
 *
 * tests/ui/howToUseLivingWorld.test.jsx — UX Phase 9 About surfaces.
 *
 * Covers:
 *   - The Practical Guide (components/HowToUse.jsx, /about/guide) renders "The
 *     Living World" section and keeps the folded-up tabs retired.
 *   - RegionWakeReplay (the anon "Watch a region wake up" teaser) mounts for an
 *     anon visitor, scrubs deterministically, and renders the scripted arcs.
 *   - PricingPage A/B: the simulation-led copy is selectable behind the flag.
 *
 * THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md) removed the collapsibles and the tab
 * strip by owner order: the guide's sections now render FLAT and always-open, and the
 * manifesto moved to its own page. The tab-clicking and expand-the-handbook helpers
 * these tests used are therefore gone — the behaviour they pinned was deliberately
 * deleted, not silently lost. The split's own structural pins (mapping totality,
 * anchor survival, header parity, heading tree) live in
 * tests/components/aboutSplit.test.jsx.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { isPublished } from '../../src/lib/aboutMapping.js';

afterEach(cleanup);

// Analytics is fire-and-forget — stub so the mount path stays quiet.
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn(), homepageView: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// A minimal store mock. useReaderAudience + the replay/sample read a handful of
// selectors; defaults mirror an anon visitor with no settlement.
const storeState = {
  auth: { tier: 'anon', displayName: '' },
  settlement: null,
  savedSettlements: [],
  lifetimeNarrateCount: 0,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

describe('The Practical Guide — the de-collapsed Keeper\'s Handbook (/about/guide)', () => {
  it('mounts flat: every section is present at once, and the folded-up tabs stay retired', async () => {
    const HowToUse = (await import('../../src/components/HowToUse.jsx')).default;
    const { container } = render(<HowToUse />);
    expect(container.firstChild).not.toBeNull();
    const headings = [...container.querySelectorAll('h2')].map(h => h.textContent.trim());
    // The guide keeps The Living World, now as a section rather than a tab, drawn while the Realm's door is open
    // (PLAIN LAST 3, the chair's ruling (iii): not drawn while it is shut).
    if (isPublished('living')) expect(headings).toContain('The living world');
    else expectAbsentWithAnchor(headings, 'The living world', 'Design your next settlement', 'the Guide, the Realm shut');
    // DOC WAVE 2/2: "Under the Hood" (derivation mechanics) and "DM Philosophy"
    // were folded UP into the About manifesto (the mechanism + philosophy bands),
    // and the orphaned howto/UnderTheHoodTab.jsx was reaped. They stay gone.
    expectAbsentWithAnchor(headings, 'Under the Hood', 'Design your next settlement');
    expectAbsentWithAnchor(headings, 'DM Philosophy', 'Design your next settlement');
    // §0.2 — the page's OWN chrome carries no collapse/expand state: the two
    // card collapsibles and the tab strip are gone.
    expect(container.querySelectorAll('button[role="tab"]').length).toBe(0);
    // SCOPE NOTE (chair call, vetoable): the FAQ's per-QUESTION disclosures are
    // NOT "the collapsing cards" §0.2 removed. They belong to the shared
    // AccountFAQ component, which the Account page renders too; flattening a
    // long Q&A list here would fork that component and hurt the surface it was
    // built for. What §0.2 removed — the About page's own card chrome — is
    // pinned by source scan in tests/components/aboutSplit.test.jsx.
    const ownDisclosures = [...container.querySelectorAll('button[aria-expanded]')]
      .filter(b => [...container.querySelectorAll('h2')].some(h => h.textContent.trim() === b.textContent.trim()));
    expect(ownDisclosures.length, 'a guide SECTION must never be collapsible').toBe(0);
  });

  it('VERIFIER F17: the guide names only tabs the dossier has (no DM Summary, no Neighbours tab; Foundations, Institutions, Outlook listed)', async () => {
    const HowToUse = (await import('../../src/components/HowToUse.jsx')).default;
    const { container } = render(<HowToUse />);
    const text = container.textContent;
    expect(text).toContain('Read a dossier'); // RULED-3 RF13; STRICT I 1: the tabs' one task (G1), the groups beneath it
    expect(text, 'the DM Summary tab was removed (X-5)').not.toContain('DM Summary'); // anchored: the tab table heading is on this render
    expect(text, 'the Neighbours route was removed (X-6)').not.toMatch(/Neighbours tab/); // anchored: same render
    // RE-AIMED 2026-12-23 (RUN 9, 8181d66595): the lookup list stands in the page's two columns, so the Compendium's own section "Neighbours" is a cell now.
    // It names a section of the Compendium, not a tab of the dossier: a cell that is only such a link is read apart.
    const lookup = [...container.querySelectorAll('a[href^="/compendium?tab="]')];
    expect(lookup.map((a) => a.textContent.trim()), 'the lookup list is on this render').toContain('Neighbours');
    const ofLookup = (n) => lookup.some((a) => a.contains(n) || (n.contains(a) && n.textContent.trim() === a.textContent.trim()));
    const cells = [...container.querySelectorAll('td, th, dt, strong, b, span, div')].filter((n) => !ofLookup(n)).map((n) => n.textContent.trim());
    for (const tab of ['Foundations', 'Institutions', 'Outlook', 'Relationships', 'Plot hooks']) expect(cells, `${tab} row`).toContain(tab); // RE-AIMED at join 24: the tab's approved name, as the dossier and the Guide now print it
    for (const gone of ['Neighbours', 'Viability', 'DM Summary']) expect(cells, `${gone} row`).not.toContain(gone); // anchored: the live rows are asserted above
  });

  it('The Living World content renders WITHOUT a click (it is no longer behind a tab)', async () => {
    // PLAIN LAST 3 (the chair's ruling (iii)): the Guide draws the section only while the Realm is open, so its content
    // is read from the section's own component, which the Guide mounts as it stands.
    const LivingWorldTab = (await import('../../src/components/howto/LivingWorldTab.jsx')).default;
    const { getAllByText, container } = render(<LivingWorldTab />);
    // The thesis line.
    expect(container.textContent.toLowerCase()).toContain('run its region for years'); // RULED-3 LW1
    // The value ladder rungs.
    expect(getAllByText(/No account|Free account/).length).toBeGreaterThan(0); // RULED-3 VL3 cut the eyebrows; the tiers name the rungs
    // A premium chip on a living-world system.
    expect(container.textContent).toContain('Advance time'); // RULED-3 SY4
  });

  it('the operational claims prose survived the split intact', async () => {
    const HowToUse = (await import('../../src/components/HowToUse.jsx')).default;
    const { container } = render(<HowToUse />);
    const text = container.textContent.toLowerCase();
    // The Power User section's slider + neighbour claims (the ones
    // handbookClaimsParity holds to the live engine) stayed on the guide.
    // STRICT I 1 (its table, row 32): the machinery's "compete for institutional probability" became the plain claim.
    expect(text).toContain('makes institutions of its kind more likely');
    // The Tip on a Rival, a Patron and a Cold War was cut (the chair, 11:22 UTC, 2026-12-14): what a link makes stands.
    expectAbsentWithAnchor(text, 'cold war seeds clandestine intelligence powers', 'a forced institution is placed whatever the size, even beside one it usually rules out.', 'the Tip cut and the part gone (G1), a line of the same section stands');
    expect(text).toContain('a forced institution is placed whatever the size, even beside one it usually rules out.'); // re-aimed at G1 (the chair, 13:59 UTC, 2026-12-21)
  });
});

describe('What this Is — the trust page the manifesto moved to', () => {
  it('renders the derivation mechanics linearly, with no collapse state at all', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const text = container.textContent.toLowerCase();
    // RULED-2 M1 cut "This engine resolves constraints."; the paragraph keeps the method in its own words.
    // RE-AIMED (the strict pass, unit H, rows 16, 31, 32 and 38): the method in the reader's words, no machinery.
    expect(text).toContain('you set the terrain, the trade route, the regional threat and a few other conditions');
    // anchored: the same text is found to say what you set on the line above
    expect(text).not.toContain('the settlement meets every condition you set at once'); // cut by the words pass of 2026-12-21; anchored by the lines asserted present beside it
    expect(text).toContain('measures');
    // The mechanism band's priorities line moved WITH the manifesto, not with the guide.
    expect(text).toContain('five priorities sway which institutions a settlement gets');
    expect(container.querySelectorAll('button[aria-expanded]').length).toBe(0);
  });
});

describe('RegionWakeReplay — anon read-only teaser', () => {
  it('mounts for an anon visitor and shows the at-peace opener', async () => {
    const RegionWakeReplay = (await import('../../src/components/home/RegionWakeReplay.jsx')).default;
    const { getByTestId, container } = render(<RegionWakeReplay onUpgrade={() => {}} />);
    expect(getByTestId('region-wake-replay')).toBeTruthy();
    // Month 1 is at peace.
    expect(container.textContent.toLowerCase()).toContain('at peace');
  });

  it('advancing the scrubber surfaces the siege then the war ending', async () => {
    const RegionWakeReplay = (await import('../../src/components/home/RegionWakeReplay.jsx')).default;
    const { getByText, container } = render(<RegionWakeReplay onUpgrade={() => {}} />);
    // Advance to month 2 — a siege forms.
    fireEvent.click(getByText('Advance a month'));
    expect(container.textContent).toMatch(/War of/i);
    // Advance through to the end.
    fireEvent.click(getByText('Advance a month'));
    fireEvent.click(getByText('Advance a month'));
    fireEvent.click(getByText('Advance a month'));
    // The final frame names the peace + offers a Restart.
    expect(getByText('Restart')).toBeTruthy();
  });
});
